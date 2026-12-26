#!/usr/bin/env python3
"""
Attorney names from the firm's own bio pages — step 3 of the per-firm pipeline.

These names are the input to gates G1 and G2 against the state bar registry, so a wrong one is
worse than a missing one. That is why nothing here reads prose. The method is structural:

    firm home page  ->  attorney index (a whole path segment: /attorneys/, /our-team/)
                    ->  individual bio pages (one segment deeper)
                    ->  the <h1> of that page

A bio page's <h1> is the firm's own heading for that person. Every name is then checked against
`looks_like_a_person`, which rejects anything carrying practice-area or marketing vocabulary, and
is stored with the bio URL so a reviewer can open it and confirm in one click. A page whose
heading does not survive that check is reported, not guessed at.

Also records any bar registration number found on the bio page, which feeds D1's
"attorney bios with bar admission numbers" point.

Writes `attorneys_found` into the .crawl/ staging record. It does NOT write into
src/data/firms/: the names still want a human glance before they drive a registry lookup.

Usage:
    python scripts/crawl_attorneys.py
    python scripts/crawl_attorneys.py --domains perecman.com --verbose
"""
import argparse
import datetime
import glob
import html as html_entities
import io
import json
import pathlib
import re
import sys
import time
import urllib.parse

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from crawl_public import (LINK_KINDS, UA, fetch, https_origin, robots_for, strip_tags,  # noqa: E402
                          meta, unescape, json_ld_blocks)
from _survive import Survive  # noqa: E402

ROOT = pathlib.Path(__file__).resolve().parents[1]
DELAY = 1.5
# Four firms hit a cap of 25 with names still on the page, so this is the number of bios a
# large firm plausibly publishes rather than a number that quietly truncates the result.
# Raised from 60 once the sitemap started finding real rosters: one firm publishes 64 bios,
# and a cap below the roster size truncates silently, which is how this went wrong at 25.
# Hitting the cap is now reported rather than absorbed.
MAX_BIOS = 200

ATTORNEY_PATTERN = next(p for k, p in LINK_KINDS if k == "attorneys")

# A section of a site that never holds a person, however much the link to it reads like a name.
# A roster page links the rest of the site, and the anchor text is the whole signal for a bio
# whose own page names nobody: "St. Albans", "Throgs Neck", "Nassau County", "Press Releases"
# and "Ceiling Collapse" are all two capitalised words, and all of them are pages about a
# neighbourhood, a practice or a press release. The address of the page is what separates them.
NOT_A_BIO_PATH = re.compile(
    r"/(?:practice[-_]areas?|practice|services?|areas?[-_]we[-_](?:serve|service)|"
    r"areas?[-_](?:served|serving)|locations?|[a-z]{2,4}[-_]locations?|cities|neighborhoods?|"
    r"blog|news|press([-_]releases?)?|articles?|recent[-_]articles?|resources?|author|"
    r"category|tag|courses?|contact([-_]us)?|why[-_]choose[-_]us|reviews?|testimonials?|"
    r"faq|videos?|lawsuits?|case[-_]results?)(?:/|$)", re.I)
# "profiles" is deliberately absent: Rosenberg & Rodriguez publishes every one of its ten
# lawyers at /profiles/<name>/, and a blacklist that reads like a list of sections has to be
# checked against where firms actually put their people.

# Vocabulary that means the heading is a page title, not a person. "Personal Injury Lawyer" and
# "Meet Our Attorneys" are headings; "Daniel Perecman" is a name.
NOT_A_PERSON = re.compile(
    # The Spanish half, which opening Miami and Houston made necessary. Abogado Javier Marcos
    # publishes a practice menu whose links read "Abogado de Accidentes de Bicicleta" and
    # "Abogado de Accidente de Uber Eats", and with only the English words here the crawler
    # collected eight of them as members of the firm's roster. A name that survives this filter
    # gets published as a person who works there, so a practice area promoted to an attorney is
    # among the worst things this directory can print.
    r"\b(accidentes?|lesion|lesiones|choque|caida|caída|resbal|muerte|negligencia|indemnizaci|"
    r"bicicleta|peaton|peatón|autobus|autobús|camion|camión|carro|moto|"
    # And the English terms that got through the first pass on three thousand new names:
    # "Negligent Security", "Defective Products", "Defective Tires", "Semi Truck".
    r"negligent|defective|security|products?|devices?|tires?|semi|truck|vehicle|rideshare|"
    r"premises|liability|wrongful|dog\s*bite|slip|nursing|"
    r"lawyer|attorney|law|firm|injury|accident|malpractice|compensation|team|staff|our|meet|"
    r"about|profile|practice|areas|contact|free|consultation|home|welcome|results|verdict|"
    r"settlement|case|client|review|blog|news|español|abogado|"
    # Utility links. A roster page also links to its privacy policy and its site map, and
    # "Privacy Policy" is two capitalised words with nothing in it to say it is not a person.
    r"privacy|policy|terms|disclaimer|sitemap|map|assistant|menu|search|espanol|english|"
    r"payment|careers|scholarship|faq|video|testimonial|"
    # Words that only ever belong to a practice-page title. These reached the name only because
    # the role peel had already taken "Lawyer" or "Attorneys" off the end of them, which is how
    # "New York Premises Liability Lawyer" was stored as a person called
    # "New York Premises Liability La".
    r"premises|liability|wrongful|death|brutality|subway|disease|union|worker|workers|"
    r"negligence|abuse|harassment|discrimination|bankruptcy|immigration|divorce|"
    # A general practice firm's roster page links to the rest of its menu, and none of these
    # words had a plural here. "Car Accidents" and "Truck Accidents" were stored as people at a
    # Portage firm, because \baccident\b does not match "Accidents", and "Social Security
    # Disability" was stored because disability was missing altogether.
    r"disability|criminal|crime|defense|felony|misdemeanor|dui|owi|expungement|molesting|"
    r"pornography|custody|adoption|probate|estate|guardianship|mediation|appeal|theft|"
    # The plural of a word ending in y is not that word plus an s, and the optional s below
    # therefore missed every one of them. A Buffalo roster published "Railroad Injuries" and
    # "Traumatic Brain Injuries" as members of staff, and a Lakeland one published "Asset
    # Protection", each of them a link on the roster page to a practice page.
    r"injuries|liabilities|disabilities|policies|protection|planning|railroad|asset|"
    # Menu items on a roster page that are neither a practice nor a person. A Fort Worth
    # firm's team page linked "Community Involvement" and "Social Media" beside its
    # lawyers, and both were stored as people.
    # "press" is left off for the same reason as "trust": Press is somebody's surname.
    r"community|involvement|social|media|event|award|podcast|newsletter|"
    # A roster page's own headings can be its addresses. Seitelman Law Offices heads its team
    # page with "Broadway Office", "Grand Street Office" and "Gracie Terrace Office", and the
    # fallback that reads those headings stored all three as people.
    r"office|location|"
    # The kinds of collision a firm lists on its menu. "Motorcycle Collisions", "Animal
    # Attacks" and "Slip And Fall" were each published as a member of staff, at a Portland
    # firm and a Dallas one, because the list held the practice-area nouns and not these.
    # Bare "fall", "bite" and "hazard" are left off: Fall, Bite and Hazard are all
    # surnames, and the phrases are what a menu actually prints.
    # "slip" and not "fall": a firm that writes "Slip & Falls" in its menu defeats the phrase
    # below, and Slip is nobody's surname while Fall is somebody's.
    r"motorcycle|collision|crash|rollover|pedestrian|bicycle|animal|attack|slip|"
    r"slip[-\s]and[-\s]fall|dog[-\s]bite|nursing|toxic|asbestos|mesothelioma|"
    # "trust" is deliberately not on this list even though "Trusts & Estates" is a practice,
    # because Trust is a given name and dropping a real attorney is the worse mistake: a practice
    # title on a roster is visible on the page, a missing lawyer is not. "Estates" catches the
    # practice anyway.
    r"assault|battery|drug|traffic|"
    # What a roster page's menu links besides its people, found when the crawler began reading
    # both the seeded bio list and the roster's own links: one Manhattan firm's team page put
    # "Referral Program", "Life Insurance Claims", "Tree Root Sidewalk Heaves" and "Read More"
    # among its sixteen lawyers and staff, every one of them a link whose text is two or three
    # capitalised words.
    #
    # "Bronx" and "Staten Island" are here as the boroughs a firm links its local pages by.
    # Neither is a surname anybody in this directory carries, and a firm that does employ a
    # Ms Island will be caught by a human reading the roster, which is what the drop lists in
    # the publish scripts are for.
    # Brooklyn, Queens and Manhattan are deliberately absent: Brooklyn is a given name, and the
    # rule of this list is that a practice title on a roster is visible to anybody reading the
    # page while a dropped lawyer is invisible.
    r"referral|program|insurance|claim|sidewalk|read[-\s]more|bronx|staten[-\s]island|"
    # More of the same, from the same reading: a link to a city page, a defective-product page
    # or an advertising-disclosure page, each of which is two capitalised words.
    r"lawsuit|uninsured|commercial|advertisement|collapse|new[-\s]york|view[-\s]all|"
    # Re-reading the fifty-seven firms that name nobody put twelve rosters in front of a person
    # again, and only two of them held a person. The other ten were the same menu problem in a
    # practice this list had never been tested against: Jeffrey B. Peltz was stored alongside
    # "Green Cards", "Fiancee Visa" and "Consumer Credit Counseling Companies", and Robert S.
    # Gershon's roster came back as fourteen matrimonial and criminal practice pages.
    #
    # Family and matrimonial pages. "Support" is the word that carries most of them, and it is
    # not a surname; "separation", "prenuptial", "postnuptial" and "paternity" only ever title a
    # practice page.
    r"support|separation|prenuptial|postnuptial|paternity|neglect|"
    # Immigration sub-pages. The list held "immigration" and none of what a firm files under it.
    r"visa|visas|green[-\s]card|citizenship|deportation|asylum|naturalization|"
    # Criminal sub-pages, and the tickets and sealings a defence firm lists beside them.
    r"violence|violation|misconduct|conduct|sealing|ticket|expunction|arraignment|"
    # Money and property pages: a bankruptcy firm's menu, and a closing.
    r"debt|credit|counseling|foreclosure|mortgage|refinanc\w*|probat\w*|deed|escrow|"
    # Disability vocabulary, from a social security practice's own menu.
    r"impairment|functional|capacity|vocational|"
    # The rest of a menu. "Victim" and "tort" title a page and name nobody; "personal" reaches
    # "Queens Personal", which is what a role peel leaves of "Queens Personal Injury Attorney".
    r"victim|tort|torts|form|forms|vehicle|personal|fee|contingency|"
    # Page furniture in the first person. No person's name contains "we" or "us" as a word, and
    # a roster page headed "Who We Are", "What We Do" or "Who We Help" was giving all three.
    r"\bwe\b|\bus\b|mobile|pop[-\s]up|"
    # The last of them, each a word no person in this directory carries. "Court" is left off
    # because Court is a surname and "family" catches "Family Court" on its own, and "new" is
    # here as the first word of a city rather than of a name: New Britain and New Haven are two
    # of the towns a Connecticut firm links from its about page.
    r"family|property|division|enforcement|systemic|failure|patient|safety|new|"
    # Site furniture on the Spanish half of a bilingual site. The list above learned the Spanish
    # words for a practice area and never the Spanish words for an about page, so nine rosters
    # across five markets published ten of them as the names of people who work there: "Acerca
    # de Nosotros", "Nuestro Equipo", "Sobre Nosotros", "Nuestra Historia", "Servicios Legales",
    # "Conocer Al Equipo". Each is two or three capitalised words with a lowercase particle in
    # the middle, which is exactly the shape of "Maria de la Cruz", so nothing about the shape
    # separates them and only the vocabulary can.
    #
    # None of these is a Spanish surname. "Nosotros", "quienes" and "somos" cannot be anybody's
    # name at all, and the rule for the rest is the one this list already follows: a heading on
    # the page is visible to anyone reading it, a dropped lawyer is not.
    r"acerca|nosotros|nuestro|nuestra|sobre|historia|equipo|conoce|conozca|quienes|somos|"
    r"contacto|inicio|bienvenido|servicio)s?\b",
    re.I)

# A two-letter capitalised word at the end is a state, not a surname: "Brooklyn NY" came off a
# roster page as a person because a borough and a state code are two capitalised words.
STATE_TAIL = re.compile(r"^[A-Z]{2}$")

# The four shapes that got through everything above and were published as people, found by
# reading all 136 names the directory carried that are not persons. 114 of them were removed
# from live profiles; this is the half that stops the next market arriving with more.
#
# Each is a category rather than a guess about one word, because the guesses are what went
# wrong: "a name with no Latin letters is a heading" would have deleted thirty seven attorneys
# whose Russian-language bios spell them in Cyrillic, and "council" in an institution pattern
# deleted Lashonda Council Rogers, who is an attorney at Council & Associates.

# A city on its own. Location pages are the single biggest source: eight Californian cities were
# published as the attorneys of an Arizona firm, because that is what its /locations/ pages are.
# Named rather than matched, since a surname can be a city and these are the ones that appeared.
PLACE_ALONE = {
    "san diego", "los angeles", "chula vista", "long beach", "san francisco", "san bernardino",
    "san jose", "college park", "huntington beach", "santa monica", "costa mesa",
    "newport beach", "santa ana", "santa barbara", "the woodlands", "san luis obispo",
    "santa maria", "bakersfield", "fresno", "sacramento", "oakland", "riverside", "modesto",
    "stockton", "anaheim", "irvine", "glendale", "pasadena", "torrance", "inglewood",
    # Offered as attorneys of Florida firms by their own location pages.
    "coral gables", "coconut grove", "west palm beach", "palm beach", "boca raton",
    "fort lauderdale", "key west", "north carolina", "south carolina", "new jersey",
    "staten island", "san antonio", "fort worth", "las vegas", "north las vegas",
    # The towns and neighbourhoods of the location pages published as attorneys today. Four
    # Florida firms between them name eighteen of these, and one Arizona firm names fourteen.
    #
    # Every entry is a full place name of two words or more, and that is a rule rather than a
    # coincidence. The single words that belong here on the face of it are the ones left out:
    # "orlando", "augusta", "charleston" and "columbia" are all the first word of a page title
    # a firm published, and Orlando De Castroverde and Orlando Marra are two lawyers this
    # directory publishes with their bios under /attorneys/ and /attorney/. A list holding
    # "orlando" deletes both of them. Their pages are caught by `sits_outside_the_roster`
    # instead, which reads the section rather than the words.
    "apache junction", "bayshore gardens", "bonita springs", "bullhead city", "cape coral",
    "casa grande", "cave creek", "charlotte harbor", "charlotte park", "cherry hill",
    "corpus christi", "crystal lake", "culver city", "cypress gardens", "daytona beach",
    "east valley", "echo park", "el mirage", "everglades city", "fort meade", "fort myers",
    "fort myers beach", "fountain hills", "four corners", "fuller heights", "fussels corner",
    "green valley", "haines city", "lake havasu city", "las cruces", "litchfield park",
    "miami gardens", "myrtle beach", "paradise valley", "peachtree corners", "port charlotte",
    "san tan valley", "santa rosa", "show low", "sierra vista", "silver lake", "solana beach",
    "st. cloud", "st. petersburg", "sugar land", "sun city west", "sun lakes", "upper darby",
    "west los angeles", "west phoenix", "west valley", "winter haven", "winter park",
}

# A place at the front of a longer heading, which is a location or practice page rather than a
# person. The May Firm publishes eight of them as its attorneys, each the start of a page title
# the crawler truncated: "Long Beach Car" is "Long Beach Car Accident Lawyer", "California Bus"
# is "California Bus Accident Lawyer". They are the reason that firm reads "5 of 13 attorneys
# verified" and loses points for it.
#
# The city has to be the whole of the opening, and something has to follow it, so a person whose
# surname is also a city keeps their name: "Fresno" alone is not matched here, and neither is
# anybody called Diego or Monica, because the match is on the full place name.
STATE_NAMES = {
    "california", "texas", "florida", "arizona", "nevada", "georgia", "illinois", "maryland",
    "pennsylvania", "massachusetts", "oregon", "new york", "new jersey",
}


def _opens_with_a_place(name):
    low = " ".join((name or "").split()).lower()
    for place in PLACE_ALONE | STATE_NAMES:
        if low.startswith(place + " "):
            return True
    return False

# A university, a hospital, a bar association, a foundation. These arrive from the education and
# admissions lines of a bio: "UC San Diego", "St. John's University", "Mount Sinai Medical
# Center", "San Diego County Bar Association". "council" is deliberately absent.
AN_INSTITUTION = re.compile(
    r"\b(universit(y|ies)|college|hospital|medical\s+cent(er|re)|clinic|"
    r"bar\s+association|association|foundation|institute|academy)\b", re.I)

# A section heading the crawler read as the name of a person.
# A campus by its initials, which carries no word the pattern above knows. "UC San Diego" is
# published as an attorney of a San Diego firm today and reads as three ordinary words.
CAMPUS_INITIALS = re.compile(r"^(uc|ucla|usc|csu|suny|cuny)\s+\S", re.I)

# An accessibility overlay's own menu, which several firms embed and which puts a dozen
# capitalised two-word labels into the page where a roster's headings go. accessiBe and UserWay
# ship the same vocabulary, so this is a fixed list rather than a pattern: sandiegoaccidentlawcenter.com
# handed us "Readable Experience", "Visually Pleasing Experience", "Easy Orientation" and
# "Accessibility Statement" as attorneys, and grlawfirm.net handed us nothing but the last one.
#
# Exact phrases, because the words in them are ordinary and a rule made of the words would reach
# a real name. There is no attorney called "Accessibility Statement" and there is one called
# Lashonda Council Rogers, which is the mistake this file has already made once.
AN_ACCESSIBILITY_WIDGET = {
    "accessibility statement", "accessibility menu", "accessibility adjustments",
    "readable experience", "visually pleasing experience", "easy orientation",
    "content scaling", "readable font", "highlight titles", "highlight links",
    "text magnifier", "adjust font sizing", "align center", "adjust line height",
    "align left", "adjust letter spacing", "align right", "dark contrast",
    "light contrast", "monochrome", "high saturation", "adjust text colors",
    "low saturation", "adjust title colors", "mute sounds", "hide images",
    "virtual keyboard", "reading guide", "stop animations", "reading mask",
    "highlight hover", "highlight focus", "big black cursor", "big white cursor",
    "cognitive reading", "online dictionary", "screen reader", "keyboard navigation",
    "useful links", "choose the right accessibility profile for you",
    "epilepsy safe mode", "visually impaired mode", "adhd friendly mode", "blindness mode",
    "seizure safe profile", "vision impaired profile", "cognitive disability profile",
    "keyboard navigation (motor)", "blind users (screen reader)",
}


A_SECTION = {
    "recent posts", "recent post", "bar admissions", "court admissions", "admissions",
    # Revealed once a trailing colon stops hiding them. Each one was published as an attorney.
    "medical treatment", "working hours", "after hours", "posts tagged", "office hours",
    "free consultation", "contact us", "follow us", "quick links", "opening hours",
    # Page-builder placeholders a firm never filled in. shultzlegal.com published the Elementor
    # one as an attorney, which is the clearest possible sign that nobody has read that page.
    "add your heading text here", "your heading text here", "lorem ipsum",
    "insert your content here", "click here to edit", "edit this text",
    "professional association memberships", "post-conviction relief", "practice areas",
    "case results", "our attorneys", "our team", "testimonials", "awards", "publications",
}

# A line of marketing. It always reads as a sentence, and a sentence opens with a verb or a
# possessive where a name opens with a given name.
A_SLOGAN = re.compile(r"^(why\s|don'?t\s|your\s|we\s|our\s|get\s|call\s|free\s|"
                      r"experienced\s|no\s+fee|hire\s|choose\s)", re.I)

# A statute or a practice topic, off a practice page: "National Electronic Fund Transfer Act",
# "Camp Lejeune Water Contamination".
A_TOPIC = re.compile(r"\b(act|contamination|litigation|lawsuits?|settlements?|claims?|"
                     r"hazing|fraud|error)$", re.I)

# The thing that happened to somebody, or the part of the body it happened to. A practice page
# is headed with one of these and the heading is two capitalised words, which is the shape of a
# name, so nothing above this line has ever caught them: "Food Poisoning", "Hurricane Damage"
# and "Anesthesia Errors" are published as attorneys of real firms today.
#
# Unlike A_TOPIC this one reads at two words, which is the length almost all of them are. That
# is only safe because every word in it is a noun no American surname ends in. The words left
# out are the proof of how narrow the margin is: "burns", "strain" and "sprain" all belong here
# on the face of it, and all three are struck out, because Andrea J. Burns, Erica G. Burns,
# Jill Cantor-Burns, Rory Burns and Christine Strain are lawyers this directory publishes. The
# four pages those words would have caught are in NOT_A_PERSON_PHRASE below instead.
AN_INJURY_OR_A_CONDITION = re.compile(
    r"\b(amputation|asphyxia|bites?|cancer|collisions?|concussions?|crashes|damage|denials?|"
    r"disease|disorders?|electrocutions?|exposure|fatalities|fractures?|injur(y|ies)|"
    r"lacerations?|malpractice|mistreatment|negligence|neglect|palsy|paralysis|poisoning|"
    r"sores|syndrome|trauma|ulcers?|wrecks?)$", re.I)

# The same shape again, for the kind of claim rather than the injury: a stage of a case, an
# offence, a benefit. "Removal Proceedings", "Unpaid Overtime", "Severance Agreement".
A_LEGAL_TOPIC = re.compile(
    r"\b(agreements?|benefits?|charges?|compensation|custody|discrimination|disputes?|"
    r"divorce|harassment|hearings?|holds?|offen[cs]es?|overtime|petitions?|proceedings?|"
    r"retaliation|rights?|trafficking|violations?|visitation|wages?|waivers?)$", re.I)

# A menu item, a resource shelf, a call to action. Exact phrases for the same reason
# AN_ACCESSIBILITY_WIDGET is a list of them: the words are ordinary and a rule made of the
# words would reach a real name. "Chemical Burns" is here rather than in the pattern above
# because of the five lawyers named Burns.
NOT_A_PERSON_PHRASE = {
    "all services", "chemical burns", "common questions", "employment opportunities",
    "expert witness", "first time", "free consultation", "get help", "how it works",
    "knowledge base", "legal advice", "legal articles", "legal insights", "legal resources",
    "our results", "serious burns", "severe burns", "speaking engagements", "third party",
    "what is",
}


def is_a_thing_not_a_person(name):
    """The category this name falls in, or None. Conservative: ambiguous names stay."""
    n = " ".join((name or "").split()).rstrip(":.")
    low = n.lower()
    if low in PLACE_ALONE:
        return "a place"
    if _opens_with_a_place(n):
        return "a location or practice page"
    if low in A_SECTION:
        return "a section heading"
    if low in NOT_A_PERSON_PHRASE:
        return "a menu item or a resource shelf"
    if low in AN_ACCESSIBILITY_WIDGET:
        return "an accessibility widget's menu"
    if AN_INSTITUTION.search(n) or CAMPUS_INITIALS.match(n):
        return "an institution"
    # A heading a firm wrote as a question is a page about the answer. No roster heading is one.
    if n.endswith("?"):
        return "a question a practice page answers"
    words = n.split()
    if len(words) > 2 and A_SLOGAN.match(n):
        return "a line of marketing"
    if len(words) > 2 and A_TOPIC.search(n):
        return "a topic or a statute"
    core = n.rstrip("?!.")
    if AN_INJURY_OR_A_CONDITION.search(core):
        return "an injury or a condition"
    if A_LEGAL_TOPIC.search(core):
        return "a legal topic"
    return None


# Where on a firm's site the page sits, which is the only thing that gives away a heading made
# of two ordinary capitalised words. "Fort Myers" and "Bonita Springs" read as people by every
# test above and are location pages; the firms publishing them have a real roster elsewhere.
#
# A section has to carry a practice word and no roster word, and the roster side is written in
# the plural for the reason ROSTER_PLURAL is: "attorneys" and "lawyers", never the singular.
# /car-accident-attorney/ is one practice page and its children are the forty towns it serves,
# which is how Hogan Smith came to publish "Lehigh Acres" and "Punta Gorda"; /our-attorneys/ is
# a roster. Reading the singular as a roster word kept 111 page titles under 36 such sections.
#
# When a section carries both, the roster wins and the page is kept. That is deliberate and it
# is the reason "Food Poisoning" under nejamelaw.com/personal-injury-attorneys/ is caught by
# A_LEGAL_TOPIC rather than here: a plural practice section cannot be told from
# /houston-personal-injury-trial-lawyers/, which is a real roster of 25 people, or
# /texas-trial-lawyers/, which is 19 more. Losing 44 lawyers to catch a page is the wrong
# trade, so this rule declines the ones it cannot separate and the vocabulary takes them.
NOT_A_ROSTER_SECTION = re.compile(
    r"accident|injur|malpractice|negligence|defect|compensation|insurance|claim|denial|"
    r"immigration|visa|criminal|divorce|custody|employment|practice-area|service-area|"
    r"location|cities|resources|blog|news|articles|faq|birth|abuse|death|damage|crash|bite|"
    r"fall|burn|cancer|disease|disorder", re.I)
A_ROSTER_SECTION = re.compile(
    r"team|staff|attorneys|lawyers|abogados|people|profile|bio|personnel|professional|"
    r"who-?we-?are|our-firm|the-firm|about|leadership|member|my-practice", re.I)


def sits_outside_the_roster(url_or_path):
    """Is this bio's parent section a practice area, a place, or a shelf of resources?

    Read on the parent segment only. The bio's own slug is no use here: a location page is
    /fort-myers/ and a lawyer is /jane-doe/, and both are two name-shaped tokens.

    A page at the root of a site answers False, because the root is not a section and there is
    nothing to judge. That is deliberate: a one-lawyer firm publishing its one bio at the root
    is a real case, and `slug_declares_an_attorney` is what reads those.
    """
    segs = [s for s in urllib.parse.urlparse(url_or_path or "").path.split("/") if s]
    if len(segs) < 2:
        return False
    parent = re.sub(r"-\d+$", "", segs[-2])
    return bool(NOT_A_ROSTER_SECTION.search(parent)
                and not A_ROSTER_SECTION.search(parent))



# Words a roster puts in front of a name rather than after it. Kept apart from ROLE_WORDS
# because that set is wide enough to include "of" and "and", which must never lead a peel.
LEADING_TITLES = {"attorney", "attorneys", "atty", "lawyer", "abogado", "abogada"}

# Words a firm puts in front of a name, as its own statement of rank. Kept apart from
# ROLE_WORDS because that set carries "the", "and", "name" and "client", which read as a title
# at the end of a heading and would swallow the start of one.
LEADING_ROLE_WORDS = {
    "of", "counsel", "partner", "partners", "managing", "founding", "senior", "associate",
    "associates", "founder", "co-founder", "shareholder", "principal", "president", "equity",
    "socio", "socia", "asociado", "asociada", "fundador", "fundadora",
    # A rank in front of the name is as often a staff rank as a lawyer's one, and the two are
    # told apart downstream by src/lib/roster.ts. Leaving "Case Manager" inside a name would
    # publish the job as part of a real person's name on their own profile line.
    "attorney", "attorneys", "lawyer", "lawyers", "trial", "supervising", "staff", "case",
    "manager", "paralegal", "intake", "specialist", "legal", "assistant", "clerk", "chief",
    "director", "coordinator", "investigator", "nurse",
}

SUFFIXES = re.compile(r"\s*[,|–—-]\s*(esq\.?|esquire|jd|j\.d\.|llp|llc|p\.?c\.?|pllc|"
                      r"attorney at law).*$", re.I)

# A word a roster puts after a name to say the link goes to their page. Vernon Litigation links
# "Chris Vernon Bio" and "John J. Truitt Bio", and both were stored with the word inside the
# name. Stripped only where it is the last word and the name survives without it.
LINK_WORD = re.compile(r"\s+(?:bio|biography|profile|vcard|v[- ]card|page)\s*$", re.I)

# Several firms put the person and their title in one heading, and the title can run to several
# words: "Alex Shulman FOUNDING PARTNER AND GENERAL COUNSEL", "Ari R. Lieberman SENIOR ASSOCIATE
# ATTORNEY". The reliable signal is case — these firms set the name in title case and the title
# in capitals — so trailing words are peeled off while they are either all-caps or a known role
# word. Stripping a single token left "Senior Associate" inside one name and threw another
# heading out entirely.
#
# The title is worth keeping: it is the firm's own published statement of the role.
ROLE_WORDS = {
    "founding", "managing", "senior", "seniour", "equity", "name", "supervising", "appellate",
    "general", "and", "of", "the", "associate", "partner", "counsel", "attorney", "attorneys",
    "paralegal", "founder", "co-founder", "shareholder", "trial", "litigation", "esq",
    # Titles that are not "partner" or "associate". A firm published "Steven Dorfman Managing
    # Legal Officer" as its bio heading, and because "officer" was missing the peel stopped on
    # the first word and the whole title stayed in the name.
    "officer", "legal", "chief", "executive", "director", "president", "vice", "chair",
    "chairman", "chairwoman", "principal", "member", "head", "lead", "practice", "department",
    "operations", "intake", "emeritus", "advocate", "clerk",
    # Roles a firm publishes that are not lawyers. src/lib/roster.ts already knows an
    # investigator is staff; without the word here the peel left it inside the name and a Dallas
    # firm's in-house investigator was stored as a person called "Mike Foster Private
    # Investigator".
    "investigator", "private", "nurse", "bookkeeper", "receptionist", "translator",
    "interpreter", "coordinator", "specialist", "analyst",
    # Adjectives that only ever sit inside a job title. None is a plausible surname, which is the
    # test for adding one here: the peel walks right to left and stops at the first word it does
    # not know, so a missing adjective leaves everything to its left stuck in the name.
    "operating", "operational", "financial", "administrative", "marketing", "technology",
    "information", "revenue", "strategy", "strategic", "business", "development", "relations",
    "services", "support", "compliance", "risk", "human", "resources", "client", "clients",
    # The practice in front of the job, which is how a firm writes a bio's page title:
    # "Cornelius Redmond Personal Injury Attorney". The peel stopped at "Injury", left it
    # inside the name, and the vocabulary that rejects a heading then threw the whole thing
    # out, so a Brooklyn firm with 820 reviews read as naming nobody. None of these is a
    # surname, and the two-word floor means a name can never be eaten down to nothing.
    "personal", "injury", "injuries", "accident", "accidents", "malpractice", "compensation",
    "comp", "criminal", "defense", "immigration", "employment", "bankruptcy",
    # Spanish, on the Spanish-language versions of these same sites.
    "abogado", "abogada", "abogados", "abogadas", "asociado", "asociada", "socio", "socia",
    "fundador", "fundadora", "gerente", "director", "directora", "principal", "consejero",
    # Korean and Chinese for "attorney", which appear as a suffix on a bio heading.
    "\ubcc0\ud638\uc0ac", "\u5f8b\u5e2b", "\u5f8b\u5e08",
}

# The peel is vocabulary-based, so a title word we do not know leaves everything to its left
# stuck in the name. Five words was already the ceiling for a person, but a four-word "name" that
# is really two names plus two title words looked fine. A residual title word after the second
# word is the tell, and it sends the heading to `rejected` for a human rather than publishing a
# job description as somebody's name.
TITLE_RESIDUE = re.compile(r"\b(" + "|".join(sorted(ROLE_WORDS)) + r")\b", re.I)

# New York registration numbers are seven digits; the label varies by firm.
#
# The jurisdiction is allowed to sit between the two halves, because that is how most of the
# country writes it: "State Bar of California No. 309643", "State Bar of Texas No. 24087..."
# The first version required the two halves to touch, so it read a New York bio and missed a
# Californian one. A firm wrote in on 17 November saying its bios now carry the numbers, and
# they did, in that form, on every bio we had just read.
#
# This is not cosmetic. score.py gives D1 a point for bar_numbers_on_bios and, where the key
# is present and false, prints "no bar numbers on bios" on the firm's public page. A pattern
# that cannot see the common form makes that sentence a statement about our regex.
#
# The gap is words only, up to three of them, with no digits or punctuation in it. A loose
# `.{0,40}` would reach across "Attorney at Law, 1880 Century Park East, Suite No. 1101" and
# file a street address as a registration.
BAR_NUMBER = re.compile(
    r"(?:bar|attorney|registration)\b(?:\s+of)?(?:\s+[A-Za-z]+){0,3}\s*"
    r"(?:no\.?|number|#|id|sbn)\s*:?\s*(\d{5,8})", re.I)


# Prefixes that carry a capital inside them. A blanket title-case turns McDonald into Mcdonald
# and O'Hagan into O'hagan, which is somebody's name spelled wrong.
#
# Only these four. The first draft also listed the lowercase particles, de, di, la, le, van and
# von, and those do not take an inner capital at all: they made DELGADO come back as DeLgado and
# LEONARD as LeOnard. A particle is a separate word when it is one.
INNER_CAPS = re.compile(r"^(mc|mac|o'|d')(.+)$", re.I)


def normalise_case(name):
    """Title-case a name the firm published in capitals, and leave every other name alone.

    Frekhtman & Associates sets its roster in capitals, so its attorneys arrived as
    "ARKADY FREKHTMAN" and would have sat in a list beside "Melisande Hill" shouting. Only a
    wholly uppercase name is touched: a firm that writes "deGeneres" or "MacIntyre" is spelling
    it deliberately and knows better than we do.
    """
    letters = re.sub(r"[^A-Za-z]", "", name or "")
    if len(letters) < 4 or not letters.isupper():
        return name

    def fix(word):
        m = INNER_CAPS.match(word)
        if m and len(m.group(2)) > 1:
            head, tail = m.group(1), m.group(2)
            return head.capitalize() + tail[0].upper() + tail[1:].lower()
        return "-".join(part.capitalize() for part in word.split("-"))

    return " ".join(fix(w) for w in name.split())


# The words that join two nouns into a phrase. A person's name does not contain one, and a
# page title very often does. Read only between the first and last word: "For The People" is a
# firm and "Van Der Berg" is a family, and neither is decided here.
PHRASE_CONNECTORS = frozenset((
    "for", "and", "of", "the", "with", "to", "in", "on", "at", "by", "from", "your", "our",
))


def looks_like_a_person(name):
    if not name or len(name) > 60:
        return False
    # The same trailing punctuation is_a_thing_not_a_person ignores comes off the stored name
    # too. Without this, checkmatelawgroup.com published "Shayan Kohanteb" and
    # "Shayan Kohanteb." as two attorneys, and the firm has one.
    name = name.strip().rstrip(":.")
    if any(ch.isdigit() for ch in name):
        return False
    # Tested with the full stops taken out as well as with them in. An acronym a site writes as
    # "SSD F.A.Q’s" hides its own word from a boundary test, and that heading was read as a
    # person at a Staten Island firm because "faq" is on the list and "F.A.Q" is not the word.
    if NOT_A_PERSON.search(name) or NOT_A_PERSON.search(name.replace(".", "")):
        return False
    words = [w for w in re.split(r"\s+", name) if w]
    # A name written in a script without cases or spaces between given and family name is
    # still a name. Two to five Latin words is the right test for Latin script and the wrong
    # one for Korean, Chinese or Japanese, where a full name is one short block.
    # Hangul syllables sit at U+AC00-D7AF, above the CJK block, so a single range stopping at
    # U+9FFF matched nothing Korean at all. Three blocks: the Japanese syllabaries, CJK, and
    # Hangul.
    if any("\u3040" <= ch <= "\u30ff" or "\u4e00" <= ch <= "\u9fff"
           or "\uac00" <= ch <= "\ud7af" for ch in name):
        return 2 <= len(name.replace(" ", "")) <= 12
    if not 2 <= len(words) <= 5:
        return False
    # Nobody is called The. A firm's own pages are, and thirteen of them were published as people
    # on twelve rosters across six markets: "The Fine Print", "The Battle Born Difference", "The
    # RUMBO Approach", "The Cerebral Palsy Toolkit", "The Ed Bernstein Show", "The Woodlands".
    # Each is two to four capitalised words and the vocabulary above holds none of them, because
    # what they have in common is not a practice or a place but the article.
    #
    # The article only ever arrives at the front of a name by mistake, so this is safe in a way
    # a vocabulary is not: it needs no guess about whether Difference or Toolkit is somebody's
    # surname. "Meet the Jane Doe" is handled before this, by HEADING_PREFIX, and "The Honorable
    # Jane Doe" by HONORIFIC_PREFIX, so neither reaches here still carrying one.
    if words[0].casefold().strip(".,") == "the":
        return False
    # And the same article in the middle of a phrase, with the other words that join two nouns
    # together. "Bikes For Kids", "Know Your Rights", "Path To Recovery", "Fall From Heights"
    # and "Tylenol Linked To Autism" are each two to five capitalised words that no vocabulary
    # of practices or places holds, and every one was published as an attorney.
    #
    # The single-letter initial is why "a" and "an" are not in this list. Lowercased, a middle
    # initial is the word "a", and putting it here would have taken Rachel A. Moss, Lee A.
    # Ciccarelli and three hundred other lawyers off their own rosters. Requiring two letters
    # and no full stop keeps an initial out of the test a second way.
    #
    # Name particles are deliberately absent too: "de", "del", "van", "von", "bin" and "al"
    # join the parts of a person's name rather than two nouns, and belong to the people who
    # carry them.
    for w in words[1:-1]:
        bare = w.strip('.,"')
        if len(bare) >= 2 and bare.isalpha() and bare.casefold() in PHRASE_CONNECTORS:
            return False
    # A given name and an initial, which is how a page prints somebody it is not naming in
    # full. Gelbstein & Associates publishes its client reviews on its about page as "Isaac H."
    # and "Sara S.", and reading that page as a roster stored five of its clients as the firm's
    # people. Shalom Law does print its staff that way, so this drops real names too: the
    # firm's attorney is published under his full name and the rest of that staff list is not
    # ours to complete. Publishing a client as an employee is the worse of the two errors.
    if len(words) == 2 and len(words[1].strip(".")) == 1:
        return False
    if STATE_TAIL.match(words[-1]):
        return False
    # A place, an institution, a section heading, a slogan or a statute. Rejected rather than
    # dropped: the caller files it under `rejected` with its URL, so a heading we misjudged is
    # recoverable by a person reading that list.
    if is_a_thing_not_a_person(name):
        return False
    # A title word past the given name and surname means the peel stopped early.
    if len(words) > 2 and TITLE_RESIDUE.search(" ".join(words[2:])):
        return False
    # Nothing but title words. The peel takes a role off the end of a name and leaves a bare
    # role alone, so "Founding Partner" and "Of Counsel" arrived here as people: a roster that
    # links each title to an archive of titles publishes both as plain two-word links. No
    # surname collision to worry about, because this fires only when every word is a title.
    if all(w.strip(".,").casefold() in ROLE_WORDS for w in words):
        return False

    def cased_like_a_name(w):
        if w[0].isupper():
            return True
        # A lowercase particle: de la Cruz, van der Berg.
        if w.lower() in ("de", "la", "del", "van", "von", "der", "di", "da", "dos", "el"):
            return True
        # A surname that carries its capital inside it. Requiring a leading capital cost
        # Cellino Law its attorney Joseph deGeneres.
        return any(ch.isupper() for ch in w[1:])

    return all(cased_like_a_name(w) for w in words)


# A heading that introduces the person rather than just naming them. Davidoff Law titles every
# bio "About Attorney Mark Getzoni", and six of its attorneys were thrown out because "about" and
# "attorney" are in the vocabulary that means a heading is not a name. The words are the firm's
# furniture, and the name is behind them.
#
# The article is part of the furniture too. Craig P. Kenny & Associates heads all thirty-three of
# its bios "MEET THE CRAIG P. KENNY, ESQ.", which is the firm writing "meet the <person>" and
# forgetting that a person is not a the. Stripping only the introducer left the article welded to
# the front of the name, and thirty-three people went to the Nevada register as "The Craig P.
# Kenny" and "The Jimmy Howard", none of which any register can match.
#
# Only directly after an introducer, so a heading that opens with "The" on its own account is
# untouched here and is thrown out by `looks_like_a_person` instead.
HEADING_PREFIX = re.compile(r"^(?:about|meet|profile of|introducing)\s+"
                            r"(?:(?:the|our)\s+)?(?:attorney|lawyer|partner)?\s*"
                            r"(?:the\s+)?", re.I)

# A courtesy title a firm puts in front of a former judge's name. The Law Offices of Hilda
# Sibrian heads one bio "The Honorable William “Bill” McLeod", and the whole phrase was stored as
# his name, so the Texas register was asked about a person called The Honorable.
#
# Kept out of the role: "Honorable" is how the bench is addressed, not a job at this firm, and
# src/lib/roster.ts would print it as one.
HONORIFIC_PREFIX = re.compile(r"^(?:the\s+)?(?:hon|honorable|honourable)\.?\s+", re.I)


def split_name_and_role(raw):
    """Returns (name, role_as_published). The role is the firm's wording, or None."""
    # Every entity, not just the ampersand that was special-cased here. A roster heading reading
    # James &quot;Allen&quot; Hammontree was published with the entities intact, as the name of a
    # real person on a real firm's profile. html.unescape covers the numeric forms too, which a
    # replace() chain never will.
    text = re.sub(r"\s+", " ", html_entities.unescape(raw or "")).strip()
    text = HEADING_PREFIX.sub("", text).strip()
    # Only where a name is left behind it, so a page actually titled "The Honorable" keeps its
    # whole string and is thrown out as the heading it is.
    without_honorific = HONORIFIC_PREFIX.sub("", text).strip()
    if without_honorific and len(without_honorific.split()) >= 2:
        text = without_honorific
    text = SUFFIXES.sub("", text).strip(" ,-|")
    stripped = LINK_WORD.sub("", text).strip()
    if stripped and len(stripped.split()) >= 2:
        text = stripped

    # "Perla Hagemeier - The Barber Law Firm" is a page title with the site's name appended, and
    # nine of that firm's bios are headed exactly that way, so nine people were unreachable.
    # Split on the separator and keep the half that reads as a person. A role after the separator
    # is still a role, so "Jane Doe - Managing Partner" is left for the peel below.
    # Split on every separator rather than the first one found. Goodwin Law heads each bio
    # "Alexandra Kane - Naples, Collier County, Lee County, FL | Goodwin Law, P.A.", so taking
    # the half before the pipe left the city and the county in the name and all five of its
    # people were thrown out.
    parts = [p.strip() for p in re.split(r"\s[|–—-]\s", text) if p.strip()]
    if len(parts) > 1:
        tail_words = [w for w in re.split(r"[\s,]+", parts[1]) if w]
        # A role after the separator is the role, and the peel below wants the whole string.
        if not (tail_words and all(w.lower().strip(".") in ROLE_WORDS for w in tail_words)):
            if looks_like_a_person(parts[0]):
                text = parts[0]
            elif parts[0] != text:
                # The half before the separator can be a name with its job attached, which is
                # how a bio's page title is written: "Cornelius Redmond Personal Injury
                # Attorney | Redmond Law Firm". Asking the same question of that half alone
                # peels the job off it; asking it of the whole string leaves the firm's name
                # inside the person's. Terminates because the half is always shorter.
                head_name, head_role = split_name_and_role(parts[0])
                if looks_like_a_person(normalise_case(head_name)):
                    return head_name, head_role

    words = [w for w in re.split(r"[\s,|]+", text) if w]

    # A title in front of the name, which the peel below never looked for because it only works
    # from the right. Three Dallas attorneys were lost to it: mullenandmullen.com links each of
    # them as "Attorney Regis L. Mullen", and the word Attorney is in the vocabulary that rejects
    # a heading outright, so the firm read as naming nobody and failed G5.
    #
    # Only these words, and only as the first of at least three. "Dr." is deliberately absent: a
    # doctor on a law firm's roster is a doctor, and peeling the title into the role would make
    # src/lib/roster.ts print them as an attorney.
    lead = None
    if len(words) >= 3 and words[0].lower().strip(".") in LEADING_TITLES:
        lead, words = words[0], words[1:]
    else:
        # The firm's own title, published in front of the name instead of behind it. Union Law
        # Firm heads its bios "Partner Frank R. Schirripa" and "Of Counsel Halina Radchenko",
        # and eleven of its twenty-three people were stored with the job inside the name. The
        # peel above only knew the words a directory puts in front of a name.
        #
        # Left to right while the word is a title, never below two words, and only if what is
        # left still reads as a person, so a surname that happens to be in the vocabulary
        # cannot be eaten.
        taken = 0
        while len(words) - taken > 2 and words[taken].lower().strip(".") in LEADING_ROLE_WORDS:
            taken += 1
        if taken and looks_like_a_person(" ".join(words[taken:])):
            lead, words = " ".join(words[:taken]), words[taken:]

    role = []
    # Peel from the right while the word reads as part of a title, never below the floor so
    # a short name cannot be eaten. A word counts as title if it is a known role word, or is
    # all-caps while the name beside it is not.
    #
    # The floor is two words for Latin script and one for Korean, Chinese or Japanese, where
    # a full name is a single block: "오재현 변호사" is a name followed by the word for attorney,
    # and a floor of two left the title inside the name.
    cjk = any("\u3040" <= ch <= "\u30ff" or "\u4e00" <= ch <= "\u9fff"
              or "\uac00" <= ch <= "\ud7af" for ch in text)
    floor = 1 if cjk else 2
    # The peel treats an all-caps word as a title because the name beside it is not. On a roster
    # set entirely in capitals there is no name beside it: every word is capitals, and the rule
    # ate the surname. "RICHARD R. MOGG" came back as Richard R. with the role "Mogg". Where the
    # whole heading is uppercase, only the vocabulary may peel.
    letters_all = re.sub(r"[^A-Za-z]", "", text)
    all_caps_heading = len(letters_all) >= 4 and letters_all.isupper()
    while len(words) - len(role) > floor:
        w = words[len(words) - len(role) - 1]
        letters = re.sub(r"[^A-Za-z]", "", w)
        is_caps = len(letters) >= 2 and letters.isupper()
        if w.lower().strip(".") in ROLE_WORDS or (is_caps and not all_caps_heading):
            role.insert(0, w)
        else:
            break

    name = " ".join(words[:len(words) - len(role)]).strip(" ,-|")
    role_text = " ".join(role).strip(" ,-|")
    # A leading title is the role where the firm published no other one, and is dropped where it
    # did: "Attorney Jane Doe, Managing Partner" is a managing partner.
    if lead and not role_text:
        role_text = lead.strip(".")
    return name, (role_text.title() if role_text else None)


def h1_of(html):
    m = re.search(r"<h1[^>]*>(.*?)</h1>", html, re.S | re.I)
    return strip_tags(m.group(1)) if m else None


# What a firm calls the part of its site that holds the lawyers. Matching on vocabulary instead
# of on these names picked /nyc/premises-liability-lawyer/ as a roster, because "lawyer" is in
# both a roster's name and a practice page's.
ROSTER_SECTIONS = {
    "about", "about-us", "about-our-firm", "our-firm", "the-firm", "firm", "our-team", "team",
    "our-attorneys", "attorneys", "attorney", "our-lawyers", "lawyers", "our-people", "people",
    "staff", "profiles", "bios", "meet-our-team", "meet-the-team", "meet-our-attorneys",
    "who-we-are", "leadership", "nuestro-equipo", "abogados", "personnel",
}


# "attorneys" and "lawyers", never the singular. /attorneys/ and
# /experienced-personal-injury-attorneys-in-new-york/ are rosters;
# /nyc/premises-liability-lawyer/ is a practice page whose children are injuries, not people.
ROSTER_PLURAL = re.compile(r"attorneys|lawyers|abogados", re.I)


# The job a firm hangs on a bio slug, at either end of the name.
SLUG_JOB_WORDS = ("attorney", "attorneys", "lawyer", "lawyers", "esq", "bio", "profile",
                  "abogado", "abogada")


def fetch_bio(url):
    """fetch(), asking a second time for the address the firm itself publishes.

    Every bio address in this file has had its trailing slash taken off so the same page is
    never listed twice. hhjtrialattorneys.com answers /personnel/adam-hepburn/ with 200 and
    /personnel/adam-hepburn with 403, to the same agent a second apart, so twenty bio pages read
    as twenty refusals and the firm as naming nobody. That is a site declining a spelling, not
    declining us, and the slash is the address its own sitemap and links use.

    Only a 403, only on an address with no file extension, and only the one retry. A 403 on the
    slashed address too is a refusal, and it is kept as one.
    """
    status, html, final = fetch(url)
    last = url.rstrip("/").rsplit("/", 1)[-1]
    if status == 403 and not url.endswith("/") and "." not in last and "?" not in url:
        time.sleep(DELAY)
        status2, html2, final2 = fetch(url + "/")
        if status2 == 200 and html2:
            return status2, html2, final2
    return status, html, final


def bios_read_of(found: dict, index_url: str | None) -> list[dict]:
    """
    The individual bios that were opened, which is what bar_numbers_on_bios may be judged from.

    A roster page and a bio are different pages, and only a bio can say whether a firm prints
    its lawyers' bar numbers. The exception is a firm with one lawyer, whose /attorneys/
    redirects to that lawyer: the page recorded as the index IS the bio, it was read, and
    leaving it out left the key unwritten, so the firm was told its bios had "not been read here"
    when the only bio there is had been. Narrow on purpose: one attorney, whose address reads as
    a name, on the page that was recorded as the index.
    """
    atts = found.get("attorneys") or []
    read = [a for a in atts if a.get("source_url") and a.get("source_url") != index_url]
    if not read and len(atts) == 1 and index_url and atts[0].get("source_url") == index_url \
            and slug_reads_as_a_name(index_url):
        read = list(atts)
    return read


def slug_reads_as_a_name(path):
    """Does the last path segment look like a person rather than a topic?

    "/about-us/adam-d-cahn/" is a bio and "/practice-areas/medical-malpractice-lawyer/" is not,
    and the difference is legible in the slug alone: hyphenated name tokens against practice
    vocabulary. The same person test the headings go through decides it, so there is one
    definition of what a name looks like.
    """
    segs = [x for x in (path or "").split("/") if x]
    if not segs:
        return False
    slug = re.sub(r"\.(html?|php|aspx?)$", "", segs[-1])
    # A firm that writes its bio slugs for search engines puts the job on the end of them:
    # mullenandmullen.com publishes /about/regis-l-mullen-attorney/, and the word attorney is in
    # the vocabulary that rejects a slug, so all three of its lawyers were unreachable and the
    # firm read as naming nobody. Peeling one trailing job word leaves the name behind it, and
    # the page is still fetched and still named from its own heading.
    #
    # A leading job word is deliberately not peeled here, though /attorney-jane-doe/ is the same
    # convention written backwards. Peeling it was tried and measured: it reached four bios at
    # wanglawcenter.com under /zh/about-us/lawyer-<name>.html, and the names those pages
    # published were the Chinese ones, each ending in the character for "lawyer". A US directory
    # in English publishing a firm's attorney as 王志明律师 is worse than not finding him. The
    # leading form is read by `slug_declares_an_attorney` instead, which `bios_without_index`
    # applies only at the root of a site.
    tokens = [t for t in slug.split("-") if t]
    if len(tokens) > 2 and tokens[-1].lower() in SLUG_JOB_WORDS:
        tokens = tokens[:-1]
        # And sometimes the practice in front of the job: hhjtrialattorneys.com publishes
        # /personnel/michael-hernandez-personal-injury-attorney/, one of three founders its home
        # page links, and the other two are plain names. Peeled only after a job word was, so a
        # slug that is a practice and nothing else is still a practice.
        if len(tokens) > 2 and [t.lower() for t in tokens[-2:]] == ["personal", "injury"]:
            tokens = tokens[:-2]
    if not 2 <= len(tokens) <= 4:
        return False
    return looks_like_a_person(" ".join(t.capitalize() for t in tokens))


def slug_declares_an_attorney(path):
    """A slug that names the job and then the person: /attorney-richard-nicotra/.

    This is the stronger half of `slug_reads_as_a_name`, and it exists because at the root of a
    site there is no parent path to judge. `bios_without_index` reads a lone bio only under a
    section named as a roster is named, which a page sitting at the root has no way to satisfy.

    A bare /richard-nicotra/ is not enough on its own: two capitalised tokens at the root of a
    law firm's site are as likely to be a town or a case as a person. A slug that puts the word
    attorney in front of them is the firm saying which it is.
    """
    segs = [x for x in (path or "").split("/") if x]
    if not segs:
        return False
    slug = re.sub(r"\.(html?|php|aspx?)$", "", segs[-1])
    tokens = [t for t in slug.split("-") if t]
    if len(tokens) < 3 or tokens[0].lower() not in SLUG_JOB_WORDS:
        return False
    rest = tokens[1:]
    return 2 <= len(rest) <= 4 and looks_like_a_person(
        " ".join(t.capitalize() for t in rest))


def bios_without_index(html, origin):
    """Bio pages on a site that publishes no attorney index we can recognise.

    Five firms came back with an empty roster and "no attorney index found". Four of them publish
    bios perfectly openly, from the home page, under a parent we do not read as a roster:

        sakkascahn.com        /about-us/adam-d-cahn/       linked as "view bio"
        lawfirmdavidoff.com   /our-firm/julia-wetzel/      linked as "View Full Profile"
        kdlm.com              an index whose own slug is a practice phrase

    The reliable signal is not the parent's name and not the anchor text, both of which vary. It
    is that a roster leaves siblings: several links sharing one parent path, each ending in a
    segment that reads as a person. One such link is a coincidence, so two are required before
    the group counts, and the pages themselves are still fetched and still named from their own
    heading.

    Except at a firm with one lawyer, which can never leave a sibling. There the single link is
    read too, but only once the ordinary pools are empty and only under a section named exactly
    as a roster is named. See the comment on that branch below.
    """
    groups = {}
    for m in re.finditer(r'href=["\']([^"\'#\s]+)["\']', html, re.I):
        url = urllib.parse.urljoin(origin + "/", m.group(1).strip())
        if not url.startswith(origin):
            continue
        path = urllib.parse.urlparse(url).path
        segs = [x for x in path.split("/") if x]
        # A slug that declares an attorney counts only at the root, where the branch at the
        # bottom of this function is the one that can use it. Admitting it at any depth put
        # four Chinese-language bios into a group under /zh/about-us/ and named a firm's
        # lawyers in characters that end with the word "lawyer".
        if not (slug_reads_as_a_name(path)
                or (len(segs) == 1 and slug_declares_an_attorney(path))):
            continue
        parent = "/".join(segs[:-1])
        groups.setdefault(parent, []).append(url.split("?")[0].rstrip("/"))

    # Choosing the biggest group was wrong twice over. sakkascahn.com publishes three bios under
    # /about-us/ and a dozen city pages at the root, where "Garden City" and "Nassau County" read
    # as people; and it publishes five pages under /nyc/premises-liability-lawyer/, where
    # "Dog Bite" and "Slip And Fall" do too. The second group won on size and because its parent
    # path contains the word "lawyer", which is in a roster's vocabulary and in a practice page's
    # as well.
    #
    # So the parent decides, by name and not by keyword. A roster sits in a section about the
    # firm, and that section is called one of a short list of things. Anything else is a topic.
    candidates = [(parent, sorted(set(urls))) for parent, urls in groups.items()
                  if parent and len(set(urls)) >= 2]

    def section(parent):
        return [x for x in parent.split("/") if x][-1].lower().strip("/")

    # An allowlist of section names alone was too strict: kdlm.com keeps its ten bios under
    # /experienced-personal-injury-attorneys-in-new-york/, which is a roster with a keyword name.
    # The tell is grammatical number. A roster is "attorneys" or "lawyers"; a practice page is
    # "premises liability lawyer", singular, with the practice in front of it. So a plural counts
    # and a singular does not, and an exact section name still wins over both.
    exact = [(p, u) for p, u in candidates if section(p) in ROSTER_SECTIONS]
    plural = [(p, u) for p, u in candidates if ROSTER_PLURAL.search(section(p))]
    pool = exact or plural

    # The sibling test cannot be satisfied by a firm with one lawyer, and it was never meant to
    # exclude them: "one such link is a coincidence" is a statement about a link under any old
    # parent, not about a link under /our-team/. A solo practice that publishes its one bio at
    # /about-us/jane-doe/ leaves no sibling, so the firm came back naming nobody, its profile
    # said "no roster published", and gate G5 said no attorney is named on a site that names one.
    #
    # So a group of one is read, but only after the ordinary pools have come back empty, and only
    # under a section whose name is exactly a roster's. Running it last is what keeps it additive:
    # a stray single bio under /about/ can no longer outrank the ten real ones kdlm.com publishes
    # under a plural section, because this never runs when that pool exists. The page is still
    # fetched and the person still has to survive the heading test, which is what rejects a town
    # or a practice page that happens to sit in the right section.
    if not pool:
        pool = [(parent, sorted(set(urls))) for parent, urls in groups.items()
                if parent and len(set(urls)) == 1 and section(parent) in ROSTER_SECTIONS]

    # And at the root, where there is no parent to be named like a roster at all. The Nicotra
    # Law Firm publishes one lawyer, at /attorney-richard-nicotra/, linked from its home page
    # as "Richard Nicotra". Every test above had something to say about the section a bio sits
    # in, and a page at the root sits in none, so the firm came back naming nobody, three gates
    # said so on its profile, and the firm wrote in to tell us the page was there all along.
    #
    # What stands in for the section here is the slug itself: the firm wrote the word attorney
    # in front of the name. Nothing weaker counts, which is why this reads
    # `slug_declares_an_attorney` and not the looser test the groups were built with.
    #
    # And the sibling test runs backwards here, which is the whole safety of this branch.
    # "Nassau County", "Throgs Neck" and "Erie County" all read as people to the name test, and
    # the thing that has always caught them is structure rather than vocabulary. A firm that
    # publishes /attorney-nassau-county/ publishes /attorney-suffolk-county/ beside it, because
    # a county page is one of a set by definition. A lawyer at the root is alone. So one such
    # page is read and two are not: a firm with two lawyers at the root is a miss, and a miss
    # is the error this fallback is allowed to make. Publishing a county as an attorney is not.
    if not pool:
        root = sorted({u for u in groups.get("", [])
                       if slug_declares_an_attorney(urllib.parse.urlparse(u).path)})
        if len(root) == 1:
            pool = [("", root)]
    if not pool:
        return []
    return max(pool, key=lambda pair: len(pair[1]))[1]


def bio_candidates(html, origin, index_url, names=None, roles=None):
    """The firm's attorney pages, linked from its attorney index.

    Two passes, because the URL is not the reliable signal. Eleven of the firms published here
    came back with an empty roster, and four of them had a perfectly good roster page whose bio
    links this function threw away:

        mirmanlawyers.com   /our-team/  links to  /about/danielle-ciraola/
        866attylaw.com      /team/      links to  /arkady-frekhtman-personal-injury-attorney/

    The first is two segments deep and says "about", the second is a root-level slug carrying
    practice words. Neither looks like a bio URL and both plainly are one. What they have in
    common is the anchor text: on a roster page, the link to a lawyer's page is their name.

    So pass one keeps the old URL shape test, which catches a bio whose link reads "Read more",
    and pass two accepts any internal link whose anchor text reads as a person's name. Where the
    anchor says "Danielle Ciraola", the URL has nothing left to tell us.
    """
    index_path = urllib.parse.urlparse(index_url).path.rstrip("/")
    base_depth = len([s for s in index_path.split("/") if s])
    out, seen = [], set()

    def consider(href, anchor_name=None, anchor_role=None):
        url = urllib.parse.urljoin(origin + "/", href.strip())
        if not url.startswith(origin):
            return
        path = urllib.parse.urlparse(url).path
        # Never a person, in either pass. The roster of a firm that publishes a page per
        # neighbourhood links forty of them, and their anchor text is the neighbourhood.
        if NOT_A_BIO_PATH.search(path):
            return
        if anchor_name is None:
            # A bio under a section whose name carries a number, which WordPress adds when a
            # page slug is already taken: Redmond Law Firm publishes its one attorney at
            # /staff-2/cornelius-redmond/ and links it "View Profile", so neither the address
            # test nor the anchor text reached it and a firm with 820 reviews read as naming
            # nobody on an attorneys page it titled "The Attorney".
            segs = [s for s in path.split("/") if s]
            parent = re.sub(r"-\d+$", "", segs[-2]).lower() if len(segs) > 1 else ""
            in_roster = parent in ROSTER_SECTIONS and slug_reads_as_a_name(path)
            if not re.search(ATTORNEY_PATTERN, path) and not in_roster:
                return
            if len(segs) != base_depth + 1:
                return
        clean = url.split("?")[0].rstrip("/")
        # The roster's own link text, kept for the bios whose page does not put the name in a
        # heading. Wruck Paupore heads each of its three bios "Get to Know Don", so the page
        # names nobody and the roster link says "Don Wruck".
        if names is not None and anchor_name:
            names.setdefault(clean, anchor_name)
        if roles is not None and anchor_role:
            roles.setdefault(clean, anchor_role)
        if clean in seen or clean.rstrip("/") == index_url.rstrip("/"):
            return
        seen.add(clean)
        out.append(clean)

    for m in re.finditer(r'href=["\']([^"\'#\s]+)["\']', html, re.I):
        consider(m.group(1))

    for m in re.finditer(r'<a[^>]+href=["\']([^"\'#\s]+)["\'][^>]*>(.*?)</a>', html, re.S | re.I):
        text = re.sub(r"<[^>]+>", " ", m.group(2))
        text = unescape(re.sub(r"\s+", " ", text)).strip()
        name = split_name_and_role(text)[0] if text else ""
        if name and looks_like_a_person(name):
            consider(m.group(1), anchor_name=name,
                     anchor_role=role_beside(html, m.end()) if roles is not None else None)

    return out


# What a roster prints under a name. Ordered longest first so "Founding Partner" is not read as
# "Partner", and deliberately short: a word not on this list is not a role we will assert.
ROSTER_ROLE = re.compile(
    r"\b(founding partner|managing partner|senior partner|name partner|of counsel|partner|"
    r"managing attorney|supervising attorney|senior attorney|staff attorney|"
    r"senior associate|associate attorney|associate|attorney at law|trial attorney|attorney|"
    r"paralegal|law clerk|legal assistant|case manager|office manager|"
    r"intake specialist|client relations|founder)\b", re.I)


def role_beside(html: str, start: int) -> str | None:
    """The role a roster prints next to a name, where it prints one as its own element.

    Wruck Paupore links each lawyer's name to their bio and their title to a title archive, so
    "Don Wruck" and "Founding Partner" are two anchors in a row and the bio page itself says
    neither. Without this the firm's three partners arrive with no role at all, and
    src/lib/roster.ts would print all three as colleagues rather than attorneys.

    The window closes at the next link to another person, so a role is only ever read from
    between one name and the next.
    """
    window = html[start:start + 500]
    # Cut at the next person, not at the next link: a roster that links a title to an archive of
    # titles has "/attorney-titles/of-counsel/" as the very next href, and closing the window
    # there threw away the role it was looking for.
    for m in re.finditer(r'<a[^>]+>(.*?)</a>', window, re.S | re.I):
        text = unescape(re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " ", m.group(1)))).strip()
        if text and looks_like_a_person(split_name_and_role(text)[0]):
            window = window[:m.start()]
            break
    m = ROSTER_ROLE.search(unescape(re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " ", window))))
    if not m:
        return None
    # Rosters style these with CSS, so the text can arrive in one case or the other. A role that
    # is entirely lowercase is that styling rather than the firm's spelling.
    role = m.group(1)
    return role.title() if role.islower() else role


# Every word a job title is made of. A short element whose every word is on this list is a job
# title and nothing else: "Supervising Paralegal", "Case Manager Assistant", "Receptionist".
#
# Matching against a list of whole titles was the first attempt, and it read four roles off a
# roster of thirty-nine that prints one beside every name: a firm writes "Case Manager
# Assistant", and no list of whole titles is ever long enough. A vocabulary of the words they
# are made of is, and what gets stored is still the firm's own wording.
ROLE_PHRASE_WORDS = ROLE_WORDS | {
    "case", "manager", "managers", "assistant", "assistants", "bilingual", "secretary",
    "supervisor", "administrator", "accountant", "billing", "records", "medical", "liaison",
    "paraprofessional", "counselor", "staff", "law",
}

# Letters a firm prints with a title, which are a qualification rather than part of the job.
# Carrion's chief operating officer is published as "RN, BSN Chief Operating Officer": she is a
# nurse running the practice, and the two credentials pushed the title past the word limit and
# left her with no role at all.
CREDENTIAL_WORDS = {"rn", "bsn", "msn", "lpn", "np", "jd", "llm", "md", "phd", "mba", "cpa",
                    "esq", "esquire", "ma", "ms", "mpa", "cp", "acp"}


def reads_as_role(text):
    """Is this short piece of text a job title and nothing else? Returns it, or None.

    The firm's own wording, tidied only where the page is styled in one case: a roster set in
    capitals says "OF COUNSEL" about a person whose title is Of Counsel.
    """
    words = [w for w in re.split(r"[\s,/&]+", text or "") if w]
    while words and words[0].lower().strip(".") in CREDENTIAL_WORDS:
        words = words[1:]
    while words and words[-1].lower().strip(".") in CREDENTIAL_WORDS:
        words = words[:-1]
    if not 1 <= len(words) <= 4:
        return None
    if not all(w.lower().strip(".") in ROLE_PHRASE_WORDS for w in words):
        return None
    return text.title() if text.isupper() or text.islower() else text


def role_on_bio(html):
    """The role a bio page prints beside its own heading, in an element of its own.

    Carrion Accident & Injury Attorneys puts the title above the name and in a separate
    element: "Managing Attorney" then "Robert Astrachan, Esq.", "Case Manager" then "Mafer
    Moran". Reading only the heading left all thirty-nine of its people with no role, so the
    case manager and the chemical engineer would have been published beside the managing
    attorney with nothing to tell them apart.

    Only an element whose entire text is a role counts, and only within reach of the heading.
    A page whose navigation says "Injury Attorneys" is not stating anybody's job.
    """
    m = re.search(r"<h1[^>]*>(.*?)</h1>", html, re.S | re.I)
    if not m:
        return None
    near = html[max(0, m.start() - 800):m.end() + 400]
    for chunk in re.finditer(r"<(?!a[\s>])(\w+)[^>]*>([^<>]{3,60})</\1>", near, re.I):
        text = unescape(re.sub(r"\s+", " ", chunk.group(2))).strip(" |:-–—")
        role = reads_as_role(text)
        if role:
            return role
    return None


def collect(domain, verbose=False, record=None):
    # The staging record already knows which host answered, because crawl_public followed the
    # redirects and wrote it down. Asking the bare domain again cost Feron Poleon LLP its whole
    # roster: its site is on the www host, this returned "home returned None", and a firm with
    # three named lawyers read as naming nobody.
    origin = (record or {}).get("canonical_origin") or https_origin(domain)
    status, home, final_home = fetch(origin + "/")
    time.sleep(DELAY)
    if status != 200 or not home:
        return {"error": "home returned %s" % status}
    parsed = urllib.parse.urlparse(final_home)
    origin = parsed.scheme + "://" + parsed.netloc
    rp = robots_for(origin)

    # The sitemap first: it is the list the site publishes for crawlers, and it reaches pages
    # the home page does not link in a form we recognise. Falling back to the navigation.
    index_url = (record or {}).get("pages_found", {}).get("attorneys")
    seeded_bios = [u for u in ((record or {}).get("attorney_bio_urls") or [])]
    if index_url or seeded_bios:
        if verbose:
            print("      from sitemap: index %s, %d bio url(s)"
                  % (index_url or "none", len(seeded_bios)))
    for m in re.finditer(r'href=["\']([^"\'#\s]+)["\']', home, re.I):
        url = urllib.parse.urljoin(origin + "/", m.group(1).strip())
        if not url.startswith(origin):
            continue
        path = urllib.parse.urlparse(url).path
        if re.search(ATTORNEY_PATTERN, path):
            segs = [s for s in path.split("/") if s]
            # Prefer the shallowest match: the index, not one of its bios.
            if index_url is None or len(segs) < len([s for s in urllib.parse.urlparse(index_url).path.split("/") if s]):
                index_url = url.split("?")[0]
    # The about page, when the firm keeps its roster on it. Nothing in its address says
    # "attorneys", so neither the sitemap pass nor the link pass finds it, and seven of the
    # twenty-five firms in one New York run read as naming nobody: Shalom Law heads
    # /about-us/ "Our Team" and lists thirteen people under "Meet the Team", and Elliot
    # Ifraimoff & Associates lists eight attorneys under "Our Team" on /about-our-law-firm/.
    # Failing G5 for those firms would have been our mistake published as theirs.
    #
    # The page has to say so itself. An about page that is a paragraph about the firm is not a
    # roster, and this asks for the words a firm puts above a list of its people.
    if not index_url:
        about = (record or {}).get("pages_found", {}).get("about")
        if about and rp.can_fetch(UA, about):
            status, about_html, about_final = fetch(about)
            time.sleep(DELAY)
            if status == 200 and about_html and re.search(
                    r"\b(?:our team|meet the team|meet our team|our attorneys|our lawyers|"
                    r"meet our attorneys|meet our lawyers|nuestro equipo)\b",
                    strip_tags(about_html), re.I):
                index_url = about_final or about
                if verbose:
                    print("      no attorney index; the about page names a team: %s" % index_url)
    if not index_url and not seeded_bios:
        # No index we recognise. A roster still leaves sibling bio pages on the home page.
        seeded_bios = bios_without_index(home, origin)
        if seeded_bios and verbose:
            print("      no index; %d sibling bio page(s) off the home page"
                  % len(seeded_bios))
    if not index_url and not seeded_bios:
        return {"error": "no attorney index found, and no group of bio pages on the home page"}

    index_html, index_final = "", index_url or ""
    if index_url:
        if not rp.can_fetch(UA, index_url):
            if not seeded_bios:
                return {"error": "robots.txt disallows %s" % index_url}
        else:
            status, index_html, index_final = fetch(index_url)
            time.sleep(DELAY)
            if (status != 200 or not index_html) and not seeded_bios:
                return {"error": "attorney index returned %s" % status,
                        "index_url": index_url}
            index_final = index_final or index_url

    result = {"index_url": index_final, "attorneys": [], "rejected": [],
              "checked_at": datetime.date.today().isoformat()}
    # Firms publish one bio per language, so the same person arrives twice once the Spanish role
    # words peel correctly. The first reading wins: it comes from the default locale, which is
    # where the rest of the profile came from.
    seen_names: set[str] = set()

    # The roster's link text per bio URL, whether or not the bio list came from the sitemap. It
    # is only read when a bio page's own heading turns out not to name anybody.
    anchor_names: dict[str, str] = {}
    anchor_roles: dict[str, str] = {}
    if index_html:
        bio_candidates(index_html, origin, index_final, anchor_names, anchor_roles)
    # And from the home page, because a firm with no index at all still links its people
    # somewhere. Mullen & Mullen heads every bio page with the single word "attorney", so the
    # page names nobody and the only place the names appear is the home page, which links them
    # as "Attorney Regis L. Mullen". These entries are read only for a URL we actually fetched
    # as a bio, so an anchor pointing anywhere else is never consulted.
    bio_candidates(home, origin, index_final or origin, anchor_names, anchor_roles)
    # Both lists, seeded first. It used to be one or the other, and the seeded list wins when
    # it exists: Seitelman Law's fifteen seeded "bio pages" are the fifteen staff photographs
    # WordPress publishes as attachment pages under /our-team/, every one of which redirects to
    # the roster page, so the crawler read one page heading fifteen times and the firm came
    # back naming nobody. Its roster menu links a real bio per person. Neither list is
    # reliable alone and reading the union of them costs a handful of fetches.
    linked = bio_candidates(index_html, origin, index_final) if index_html else []
    bios = list(dict.fromkeys([u.split("?")[0].rstrip("/") for u in seeded_bios + linked]))
    if verbose:
        print("      %d bio page(s) to read (%s)"
              % (len(bios), "from sitemap" if seeded_bios else "from index links"))

    # A single bio page reached directly (no index of its own) still counts.
    if not bios and not index_html:
        return {"error": "no bio pages found", "index_url": index_final}
    # The index page's own heading, whenever it names somebody. At a firm with one lawyer the
    # index and the bio are the same page: brianjlevy.com heads /attorney/levy-brian-j/ with
    # "Brian J. Levy" and links his law school and his professional associations off it, and
    # reading this heading only when that page linked nothing else lost him the moment the
    # crawler started following both lists of bios.
    if index_html:
        name, role = split_name_and_role(h1_of(index_html))
        name = normalise_case(name)
        if looks_like_a_person(name):
            seen_names.add(name.casefold())
            result["attorneys"].append({"name": name, "source_url": index_final,
                                        "bar_number": None, "role": role or None,
                                        "role_source": ("firm bio heading" if role
                                                        else "not stated by the firm"),
                                        "name_source": "the heading of the firm's own page"})
        elif not bios:
            result["rejected"].append({"heading": h1_of(index_html), "url": index_final})
        # No return here. A roster page that links no bios still names people on itself, and
        # returning at this point skipped the reading of its own headings at the end of this
        # function: Raytsin Law publishes three attorneys as h2 headings with their titles in
        # the h3 beside them, Richard M. Kenny's firm publishes three as h3 headings, and all
        # six were lost because the page's h1 says "Attorneys" rather than a name. The loop
        # below runs over an empty list of bios and the fallback does the work.

    if len(bios) > MAX_BIOS:
        result["truncated"] = {"found": len(bios), "read": MAX_BIOS}
    for url in bios[:MAX_BIOS]:
        if not rp.can_fetch(UA, url):
            continue
        status, html, final = fetch_bio(url)
        time.sleep(DELAY)
        if status != 200 or not html:
            continue
        heading = h1_of(html) or meta(html, "og:title")
        name, role = split_name_and_role(heading)
        name = normalise_case(name)
        if name and name.casefold() in seen_names:
            continue
        name_from = "bio heading"
        role_from = "firm bio heading" if role else None
        # Where the page sits, asked before anything else and asked of every page, which is the
        # change that stops this loop refilling the rosters. The test below it has always read
        # the address, and has always read it in the branch for a page whose heading names
        # nobody, which is the branch these pages never reach: hoganlaw heads
        # /car-accident-attorney/lehigh-acres/ "Lehigh Acres" and it passes
        # `looks_like_a_person` on the first try. So the heading was taken, the address was
        # never consulted, and one firm published forty Florida towns as its attorneys.
        if sits_outside_the_roster(final):
            result["rejected"].append({"heading": heading, "url": final,
                                       "why": "not in a roster section"})
            continue
        if not looks_like_a_person(name):
            # The page does not name them, so ask the roster that linked to it. Three Valparaiso
            # lawyers were lost this way: every bio at wp-law.com is headed "Get to Know Don",
            # which is not a name, while the link on the roster page reads "Don Wruck". A firm
            # that names nobody fails G5, so reading zero attorneys off a roster of three is not
            # a cosmetic miss.
            from_link = normalise_case((anchor_names.get(final.split("?")[0].rstrip("/"))
                                        or anchor_names.get(url.rstrip("/")) or ""))
            if not looks_like_a_person(from_link):
                result["rejected"].append({"heading": heading, "url": final})
                continue
            # The link text alone is not enough. A firm with a page per neighbourhood links
            # "Springfield Gardens", "Throgs Neck" and "Nassau County" off its roster, and a
            # page that does not name a person in its own heading either has to have the name
            # in its address or sit in the part of the site that holds the people. Without this
            # one Queens firm published six of its service areas as members of staff.
            bio_path = urllib.parse.urlparse(final).path
            segs = [s for s in bio_path.split("/") if s]
            in_roster_section = any(s.lower() in ROSTER_SECTIONS for s in segs[:-1])
            # A bio at the root has no section above it to vouch for it, and its slug is the
            # whole of what the firm said about the page: /attorney-richard-nicotra/ names the
            # job and the person. That is the same strength of claim as a name in the address.
            declared = len(segs) == 1 and slug_declares_an_attorney(bio_path)
            if not (slug_reads_as_a_name(bio_path) or in_roster_section or declared):
                result["rejected"].append({"heading": heading, "url": final,
                                           "link_text": from_link})
                continue
            if from_link.casefold() in seen_names:
                continue
            key = final.split("?")[0].rstrip("/")
            name, name_from = from_link, "roster link text"
            role = anchor_roles.get(key) or anchor_roles.get(url.rstrip("/"))
            role_from = "firm roster listing" if role else None
        # The firm printed the title beside the heading rather than inside it.
        if not role:
            role = role_on_bio(html)
            role_from = "firm bio page" if role else None
        bar = BAR_NUMBER.search(strip_tags(html))
        # The role is whatever the firm printed next to the name, and nothing where it printed
        # nothing. "Attorney" used to stand in that case, which turned every name on an
        # /our-team/ page into a bar-admitted lawyer on our profile: one firm published
        # twenty-seven that way and seventeen of them had no registration and read as an
        # operations team. Calling somebody an attorney is a claim about their credentials, so
        # the absence is recorded as an absence and src/lib/roster.ts decides what to print.
        seen_names.add(name.casefold())
        result["attorneys"].append({
            "name": name, "source_url": final,
            "bar_number": bar.group(1) if bar else None,
            "role": role or None,
            "role_source": role_from or "not stated by the firm",
            "name_source": name_from,
        })

    # The roster page itself, when following its links found nobody. Seitelman Law Offices
    # publishes fifteen people as sections of one /our-team/ page, so every "bio link" is an
    # anchor on that page: the crawler stripped the fragment, fetched the same page fifteen
    # times and rejected the same heading fifteen times. A person reading that page sees
    # fifteen names, so this reads the page's own headings, which is the last thing tried and
    # only where the structural path came back empty.
    #
    # Anything on that page ending in "Esq." is read whether or not names were found, because
    # the abbreviation is the firm asserting a lawyer and nothing else uses it. Kerner Law
    # Group builds its legal team page out of unstyled divs and publishes "Stuart M. Kerner,
    # Esq." and four more in them; Shalom Law heads its team list "Jonathan Shalom, Esq." and
    # its own menu links four service-area pages whose text reads like a name, which is enough
    # to make the roster look found and leave its one attorney unread. Reading every div would
    # have published both firms' Google reviewers as their staff instead.
    if index_html:
        esq = []
        for m in re.finditer(r"<(\w+)[^>]*>([^<>]{4,200})</\1>", index_html, re.I):
            text = re.sub(r"\s+", " ", unescape(strip_tags(m.group(2)))).strip()
            if re.search(r",\s*Esq\.?$", text, re.I):
                esq.append(text)
        headings = list(esq)
        if not result["attorneys"]:
            headings += [re.sub(r"\s+", " ", unescape(strip_tags(m.group(2)))).strip()
                         for m in re.finditer(r"<(h[2-5]|strong|b)[^>]*>(.*?)</\1>",
                                              index_html, re.S | re.I)]
        for i, heading in enumerate(headings):
            name, role = split_name_and_role(heading)
            name = normalise_case(name)
            if not looks_like_a_person(name) or name.casefold() in seen_names:
                continue
            # The title in the heading after the name, which is how a page built out of
            # headings says it: Raytsin Law sets each name as an h2 and the title as the h3
            # under it, so the role is never in the same element as the person it belongs to.
            if not role and i + 1 < len(headings):
                role = reads_as_role(headings[i + 1])
            seen_names.add(name.casefold())
            result["attorneys"].append({
                "name": name, "source_url": index_final,
                "bar_number": None,
                "role": role or None,
                "role_source": "firm roster listing" if role else "not stated by the firm",
                "name_source": "the roster page's own headings",
            })
        if result["attorneys"]:
            result["from_roster_page"] = len(result["attorneys"])

    # The page's own title, last of all. Beck Law names nobody in the body of its about page
    # and titles that page "About David Beck, Esq.", which is the firm stating who its attorney
    # is on the page it wrote for the purpose. The same reading a bio page already gets, and
    # the person test is what keeps "About Us" and "Our Team" out.
    if not result["attorneys"] and index_html:
        head = re.search(r"<title[^>]*>(.*?)</title>", index_html, re.I | re.S)
        for text in [unescape(strip_tags(head.group(1))).strip() if head else "",
                     meta(index_html, "og:title") or ""]:
            name, role = split_name_and_role(text)
            name = normalise_case(name)
            if looks_like_a_person(name):
                result["attorneys"].append({
                    "name": name, "source_url": index_final, "bar_number": None,
                    "role": role or None,
                    "role_source": "firm roster listing" if role else "not stated by the firm",
                    "name_source": "the title of the firm's own team page",
                })
                break
    return result


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--domains", help="comma-separated; default is every reachable staging record")
    ap.add_argument("--staging", default=".crawl")
    ap.add_argument("--verbose", action="store_true")
    ap.add_argument("--derive-only", action="store_true",
                    help="no fetching: work out trust_pages.bar_numbers_on_bios from the bios "
                         "already read into each staging record")
    args = ap.parse_args()

    for stream in (sys.stdout, sys.stderr):
        if hasattr(stream, "reconfigure"):
            stream.reconfigure(encoding="utf-8", line_buffering=True)

    staging = ROOT / args.staging
    if args.domains:
        files = [staging / (d.strip() + ".json") for d in args.domains.split(",") if d.strip()]
    else:
        files = sorted(pathlib.Path(p) for p in glob.glob(str(staging / "*.json")))

    total_names = with_bar = 0
    run = Survive('crawl_attorneys')
    for path in files:
        with run.firm(path.stem):
            if not path.exists():
                continue
            rec = json.loads(io.open(path, encoding="utf-8").read())
            # The staging directory holds more than firm records: discover_places writes its
            # candidate lists there too, and those are lists. Reading one of them as a record stops
            # the whole run with an AttributeError on whichever market was crawled most recently,
            # which is how Los Angeles got no rosters at all on its first pass.
            if not isinstance(rec, dict) or "domain" not in rec:
                continue
            if not rec.get("https_ok"):
                continue

            # The key this run would set is derivable from bios this script already read, and
            # re-reading ten thousand of them to write one boolean we can work out would be a
            # crawl we are not owed. --derive-only does the last step and nothing else, which is
            # how the existing records got the key without anybody's site being touched again.
            if args.derive_only:
                found = rec.get("attorneys_found") or {}
                if found.get("error") and not found.get("attorneys"):
                    continue
                index_url = found.get("index_url") or None
                bios_read = bios_read_of(found, index_url)
                if not bios_read:
                    continue
                value = any(a.get("bar_number") for a in bios_read)
                rec.setdefault("trust_pages", {})["bar_numbers_on_bios"] = value
                io.open(path, "w", encoding="utf-8", newline="\n").write(
                    json.dumps(rec, ensure_ascii=False, indent=2) + "\n")
                total_names += len(bios_read)
                with_bar += 1 if value else 0
                continue

            found = collect(rec["domain"], args.verbose, rec)
            # Re-read before writing: another enricher may have written in the meantime.
            fresh = json.loads(io.open(path, encoding="utf-8").read())

            # A failed run must not delete a good one. godoskygentile.com serves an intermittent 403
            # to crawlers, and one re-run that happened to hit it replaced four collected attorneys
            # with an error and a count of zero, which then reads as "this firm names nobody" all the
            # way through to the gates. An error is news about the fetch, not about the roster.
            had = ((fresh.get("attorneys_found") or {}).get("attorneys")) or []
            if found.get("error") and had:
                found = dict(found, attorneys=had,
                             kept_from=(fresh["attorneys_found"] or {}).get("checked_at"),
                             note=("this run failed (%s) and the %d name(s) already collected were "
                                   "kept rather than overwritten with nothing"
                                   % (found["error"], len(had))))
            fresh["attorneys_found"] = found

            # The last hop, which was never built. This script has recorded a bar number off a
            # bio page since it was written, and its own docstring says the number feeds D1's
            # "attorney bios with bar admission numbers" point. It never reached the point:
            # score.py reads that from digital.trust_pages.bar_numbers_on_bios, nothing wrote
            # the key, and 1,323 profiles published "no bar numbers on bios" about a real law
            # firm on the strength of a check whose result was sitting in this file.
            #
            # Written only where an individual bio was actually read, because the three answers
            # are different: the firm publishes them, the firm does not, and we never opened a
            # bio. The third is not a finding and leaves the point out of the denominator.
            #
            # The false is as much a measurement as the true. Before it was allowed through,
            # 24 bios from firms recorded as publishing none were re-read with a much wider
            # pattern (SBN, Reg. No., License No., a bare "Bar: 123456"): it found nothing the
            # narrow one had missed, so the absence is the firm's and not the regex's.
            index_url = (found.get("index_url") or None)
            bios_read = bios_read_of(found, index_url)
            if bios_read and not found.get("error"):
                fresh.setdefault("trust_pages", {})["bar_numbers_on_bios"] = any(
                    a.get("bar_number") for a in bios_read)

            io.open(path, "w", encoding="utf-8", newline="\n").write(
                json.dumps(fresh, ensure_ascii=False, indent=2) + "\n")

            if found.get("error"):
                print("%-24s %s" % (rec["domain"], found["error"]))
                continue
            names = found["attorneys"]
            bars = [a for a in names if a["bar_number"]]
            total_names += len(names)
            with_bar += len(bars)
            print("%-24s %2d attorney(s), %d with a bar number%s"
                  % (rec["domain"], len(names), len(bars),
                     ", %d heading(s) rejected" % len(found["rejected"]) if found["rejected"] else ""))
            if args.verbose:
                for a in names[:6]:
                    print("      %-32s %s" % (a["name"], a["bar_number"] or ""))

    print("\n%d name(s) collected, %d carrying a bar number" % (total_names, with_bar))
    print("Names are evidence, not yet profile data: they drive G1/G2 against the registry, so\n"
          "each one keeps the bio URL it came from for a human to confirm.")
    return run.report()


if __name__ == "__main__":
    sys.exit(main())
