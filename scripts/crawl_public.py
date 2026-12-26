#!/usr/bin/env python3
"""
Public-source crawler — step 2 of the per-firm pipeline (see Plan de carga de contenido, section 4).

Reads domains from a cohort file, fetches the pages a firm publishes about itself, and writes one
staging JSON per firm under .crawl/. It does NOT write into src/data/firms/: everything here needs
review before it becomes a profile, and this script's job is to gather evidence, not to publish.

What it collects, and why only this:
  - The firm's own JSON-LD. This is the highest-quality source available: the firm's machine-readable
    statement of its name, phone, addresses and languages. Preferred over anything scraped from prose.
  - name candidates from <title> and og:site_name, each with the URL it came from.
  - tel: links, mailto: links.
  - Which trust pages exist (privacy policy, disclaimer, fees, attorney bios, blog) -> pillar D1.
  - Whether JSON-LD is present at all -> D4 schema_detected.
  - Spanish-language signals -> pillar E3.
  - Gate G5 evidence: HTTPS reachable, contact method present, attorney names published.

What it deliberately does NOT do:
  - Guess attorney names out of prose. Names drive gates G1/G2 against the bar registry, and a
    wrong name there is worse than a missing one. Bio-page URLs are recorded for assisted review.
  - Infer anything the firm does not state. Every field carries source_url and fetched_at.
  - Ignore robots.txt. We score other firms on conduct; we follow the same rules.

Usage:
    python scripts/crawl_public.py --cohort ny-personal-injury --limit 15
    python scripts/crawl_public.py --domains perecman.com,gairgair.com --out .crawl
"""
import argparse
import datetime
import gzip
import html as html_entities
import io
import json
import pathlib
import re
import sys
import time
import urllib.error
import urllib.parse
import urllib.request

import lib_discover
import urllib.robotparser
import _tls  # noqa: F401  (certificate authorities; see scripts/_tls.py)

ROOT = pathlib.Path(__file__).resolve().parents[1]
UA = "LFL-research/1.0 (+https://lawfirmlistings.com; public-data collection for firm profiles)"
TIMEOUT = 25
DELAY = 1.5  # seconds between requests to one host

# Paths worth trying, and the pillar signal each one feeds.
CANDIDATE_PATHS = [
    ("/", "home"),
    ("/about/", "about"), ("/about-us/", "about"), ("/our-firm/", "about"),
    ("/attorneys/", "attorneys"), ("/our-attorneys/", "attorneys"), ("/team/", "attorneys"),
    ("/lawyers/", "attorneys"), ("/our-team/", "attorneys"),
    ("/contact/", "contact"), ("/contact-us/", "contact"),
    ("/results/", "results"), ("/case-results/", "results"), ("/verdicts-settlements/", "results"),
    ("/privacy-policy/", "privacy"), ("/privacy/", "privacy"),
    ("/disclaimer/", "disclaimer"), ("/legal-disclaimer/", "disclaimer"),
    ("/fees/", "fees"), ("/contingency-fees/", "fees"),
    ("/blog/", "blog"), ("/news/", "blog"),
]

SPANISH_SIGNALS = re.compile(
    r"se habla espa|hablamos espa|español|abogado|/es/|lang=[\"']es", re.I)

# Portuguese is read only where the firm says it in a sentence about speaking it, or lists it
# beside English or Spanish. A loose match on the word would also catch "Portuguese man o' war"
# and a case named after a Portuguese-American, and a language a firm does not offer is worse
# than one we missed. Run on the visible text, not the markup. Until 24 December 2026 the only
# language this crawler could see besides English was Spanish, so a firm that wrote "We speak
# English, Spanish and Portuguese" on its home page was published as English and Spanish.
PORTUGUESE_SIGNALS = re.compile(
    r"falamos portugu[eê]s|fala-se portugu[eê]s|\bportuguese[- ]speaking\b"
    r"|\bspeaks?\b[^.<>]{0,60}\bportuguese\b"
    r"|\b(?:english|spanish)\b[^.<>]{0,30}\bportuguese\b", re.I)

# How a link's path is recognised. Reading the site's own nav beats guessing paths: firms that
# use /our-attorneys/ or /verdicts/ were invisible when only the fixed list above was tried.
#
# These match a whole path segment, not a substring. Matching "lawyer" loosely sent four firms'
# attorney pages to a practice area instead: ask4sam.net offered
# /home/new-york-city-car-accident-lawyer/ and yourlawyer.com
# /complex-litigation/whistleblower-lawyers/. A slug that ends in "-lawyer" is a practice page;
# an attorney index is the segment itself.
LINK_KINDS = [
    ("about", r"/(about|about-us|our-firm|who-we-are|firm-overview|the-firm)(/|\.html?|$)"),
    ("attorneys", r"/(attorney|attorneys|our-attorneys|lawyer|lawyers|our-lawyers|team|our-team|"
                  r"meet-the-team|staff|people|profiles)(/|\.html?|$)"),
    ("contact", r"/(contact|contact-us|locations|offices)(/|\.html?|$)"),
    ("results", r"/(results|case-results|verdicts|settlements|verdicts-settlements|recoveries|"
                r"case-studies)(/|\.html?|$)"),
    # The three trust pages take a looser tail than the rest, because a firm names them after
    # itself and its CMS names the file. /privacy-policy-grun-law-corporation/ and
    # /privacypolicy.html and /aviso-legal were all read as "this firm publishes no privacy
    # policy", which is a statement about a firm that we had no business making: the segment
    # had to end exactly after the word and the extension had to be .htm or .html.
    #
    # Measured before it was widened, on the home pages as they stand today: 4 of 22 firms whose
    # crawl recorded no trust page at all do link to one of their own, and 1 of 30 we publish
    # "no privacy policy" or "no disclaimer" about. The tail is [a-z0-9-]* rather than anything,
    # so /privacy-policy-updates-2019.html still counts and /privacyville/ does not exist.
    ("privacy", r"/(privacy|privacidad)[a-z0-9_-]*(/|\.[a-z]{2,4}|$)"),
    # "terms" keeps the exact tail the others give up. A slug is free to read
    # /terms-of-your-settlement/ and that is a blog post, where /disclaimer-anything is not.
    # Crediting a firm with a page it does not publish is the same error in the other direction.
    ("disclaimer", r"/((disclaimer|legal-disclaimer|legal-notice|legal-notices|aviso-legal)"
                   r"[a-z0-9_-]*|terms|terms-of-use|terms-and-conditions)(/|\.[a-z]{2,4}|$)"),
    ("fees", r"/(fees|our-fees|contingency-fees?|no-fee|pricing|honorarios)"
             r"[a-z0-9_-]*(/|\.[a-z]{2,4}|$)"),
    ("blog", r"/(blog|news|articles|insights)(/|\.html?|$)"),
]
TRUST_PAGE_KEYS = {
    "privacy": "privacy_policy", "disclaimer": "disclaimer", "fees": "fee_statement",
    "blog": "blog", "attorneys": "attorney_bios",
}

# Claims that feed required schema fields (fee_model, free_consultation, availability) and
# pillar E. Each hit is stored with the sentence it came from and the page URL, so a reviewer
# can see the firm's own wording rather than a bare boolean somebody has to trust.
PHRASE_SIGNALS = [
    ("contingency", r"contingen\w+|no fee unless|no recovery[, ]+no fee|pay nothing unless"),
    ("free_consultation", r"free consultation|free case (?:review|evaluation)|free legal consultation"),
    ("available_24_7", r"24/7|24 hours a day|around the clock|available anytime"),
    ("hospital_visits", r"hospital visit|home visit|we(?:'ll| will)? come to you"),
    ("se_habla_espanol", r"se habla espa\w+|hablamos espa\w+"),
]

# A word that means two things, and only one of them is a fee.
#
# In a property transaction a contingency is a condition in the contract, so a firm writing about
# closings uses the word constantly without saying anything about what it charges.
# criminaldefenselawnyc.com published "Contingency" as its fee model on the strength of "we review
# every document, resolve title and contingency issues, and guide you from a contract to a closing
# that holds up", which is not an offer to be paid out of a recovery.
#
# One firm of 668 today. It is here because the risk grows with the real estate practice rather
# than the injury one, and because a fee model is printed on the profile as a fact about the firm.
# The rejection is deliberately narrow: it fires only where the word sits against the parts of a
# transaction, and never where the same sentence also says who pays whom.
CLAIM_REJECT = {
    "contingency": (
        re.compile(r"contingenc\w*\s+(?:issues?|clauses?|periods?|removal|deadlines?)|"
                   r"(?:title|inspection|financing|mortgage|appraisal|loan)\s+and\s+contingenc|"
                   r"contingenc\w*\s+and\s+(?:title|inspection|financing|closing)", re.I),
        re.compile(r"contingenc\w{0,3}\s*(?:fee|basis|arrangement|representation|lawyers?|"
                   r"based|cases?)|(?:on|work|handles?|handling|represent\w*)\s+"
                   r"(?:a |an |strictly )?contingenc|de contingencia|base de contingencia|"
                   r"no fee unless|no recovery|pay nothing unless", re.I),
    ),
}


# What a UTF-8 page looks like after being read as Windows-1252: the two bytes of an accented
# character become "Ã" or "â" followed by another high character. Used below to tell that mistake
# apart from the opposite one.
MOJIBAKE = re.compile(r"[ÃÂâ][-¿ -⃿]")


def decode_html(raw: bytes, ctype: str) -> str:
    """Text from bytes, preferring the charset that decodes cleanly over the one claimed.

    The server's header was taken at its word, and a Valparaiso firm's roster came back holding a
    lawyer called "Ryan D. O�Day". Its pages are Windows-1252 typography served as UTF-8, so
    the curly apostrophe in his name was a byte that is not valid UTF-8, and the replacement
    character was written into the record and would have been published.

    So a replacement character is treated as evidence that the header is wrong, and the other
    charset is tried. Only cleanly, and only when the result does not read as mojibake: a genuinely
    UTF-8 page with one stray byte also decodes as Windows-1252 without complaint, and that
    reading is worse than the original.
    """
    declared = None
    m = re.search(r"charset=([\w-]+)", ctype)
    if m:
        declared = m.group(1)
    if not declared:
        m = re.search(r"""charset=["']?([\w-]+)""", raw[:4096].decode("ascii", "replace"), re.I)
        if m:
            declared = m.group(1)

    try:
        primary = raw.decode(declared or "utf-8", "replace")
    except LookupError:
        declared, primary = None, raw.decode("utf-8", "replace")
    if "�" not in primary:
        return primary

    for candidate in ("utf-8", "cp1252"):
        if candidate == (declared or "utf-8"):
            continue
        try:
            alt = raw.decode(candidate)
        except (UnicodeDecodeError, LookupError):
            continue
        if candidate == "cp1252" and MOJIBAKE.search(alt):
            continue
        return alt
    return primary


def fetch(url):
    """GET a URL. Returns (status, text, final_url) with text='' when the body is not HTML."""
    req = urllib.request.Request(url, headers={
        "User-Agent": UA,
        "Accept": "text/html,application/xhtml+xml",
        "Accept-Encoding": "gzip",
        "Accept-Language": "en-US,en;q=0.9",
    })
    try:
        with urllib.request.urlopen(req, timeout=TIMEOUT) as r:
            raw = r.read()
            if r.headers.get("Content-Encoding") == "gzip":
                raw = gzip.decompress(raw)
            ctype = r.headers.get("Content-Type", "")
            if "html" not in ctype and "xml" not in ctype:
                return r.status, "", r.geturl()
            return r.status, decode_html(raw, ctype), r.geturl()
    except urllib.error.HTTPError as e:
        return e.code, "", url
    except Exception as e:
        return None, "", str(e)


def https_origin(domain):
    """The https origin that answers for this domain, bare host first, then www.

    Several firms serve https://www.<domain>/ and refuse a TLS connection on the bare host. A
    caller that hardcodes "https://" + domain reads those sites as having no website at all, so
    every question asked of the site, its practice pages, its sitemap, its robots.txt, is asked
    of a host that is not listening. Only a transport failure moves to the second host: an HTTP
    status is the firm's own server answering, and a 403 is bot protection rather than a wrong
    hostname.
    """
    bare = "https://" + domain
    status, html, _ = fetch(bare + "/")
    if status is not None or html:
        return bare
    other = domain[4:] if domain.startswith("www.") else "www." + domain
    alt, alt_html, _ = fetch("https://" + other + "/")
    return ("https://" + other) if (alt == 200 and alt_html) else bare


def fetch_plain(url):
    """GET a URL that is text rather than a document. Returns (status, text).

    fetch() exists to read pages, so it throws away any body that is not HTML or XML. robots.txt
    is served as text/plain, which meant fetch() handed back 200 and an empty string for every
    robots.txt on every site this pipeline has ever read. Both callers below treated that empty
    string as a robots.txt that says nothing: no Sitemap directive was ever seen, and no Disallow
    was ever honoured, while the docstring at the top of check_practice.py promised it was.
    """
    req = urllib.request.Request(url, headers={
        "User-Agent": UA,
        "Accept": "text/plain,text/*;q=0.9,*/*;q=0.5",
        "Accept-Encoding": "gzip",
    })
    try:
        with urllib.request.urlopen(req, timeout=TIMEOUT) as r:
            raw = r.read()
            if r.headers.get("Content-Encoding") == "gzip":
                raw = gzip.decompress(raw)
            return r.status, raw.decode("utf-8", "replace")
    except urllib.error.HTTPError as e:
        return e.code, ""
    except Exception:
        return None, ""


def robots_body(origin):
    """The raw robots.txt, kept because it carries the Sitemap directives."""
    try:
        status, body = fetch_plain(origin + "/robots.txt")
        return body if status == 200 else ""
    except Exception:
        return ""


def robots_for(origin):
    rp = urllib.robotparser.RobotFileParser()
    rp.set_url(origin + "/robots.txt")
    try:
        status, body = fetch_plain(origin + "/robots.txt")
        # A site with no robots.txt allows everything; a 4xx is not a disallow.
        rp.parse((body or "").splitlines() if status == 200 else [])
    except Exception:
        rp.parse([])
    return rp


def strip_tags(html):
    html = re.sub(r"<(script|style|noscript)[^>]*>.*?</\1>", " ", html, flags=re.S | re.I)
    text = html_entities.unescape(re.sub(r"<[^>]+>", " ", html))
    # &nbsp; unescapes to U+00A0, which is not matched by \s in older behaviour; normalise it.
    return re.sub(r"[\s ]+", " ", text).strip()


def json_ld_blocks(html):
    """Every JSON-LD block on the page, parsed. Malformed blocks are skipped, not guessed at."""
    out = []
    for m in re.finditer(
            r'<script[^>]+type=["\']application/ld\+json["\'][^>]*>(.*?)</script>',
            html, re.S | re.I):
        try:
            data = json.loads(m.group(1).strip())
        except Exception:
            continue
        out.extend(data if isinstance(data, list) else [data])
    return out


def meta(html, prop):
    m = re.search(
        r'<meta[^>]+(?:property|name)=["\']' + re.escape(prop) + r'["\'][^>]+content=["\']([^"\']*)["\']',
        html, re.I)
    if not m:
        m = re.search(
            r'<meta[^>]+content=["\']([^"\']*)["\'][^>]+(?:property|name)=["\']' + re.escape(prop) + r'["\']',
            html, re.I)
    return m.group(1).strip() if m else None


def unescape(s):
    if not s:
        return s
    for a, b in [("&amp;", "&"), ("&#8211;", "–"), ("&#038;", "&"), ("&quot;", '"'),
                 ("&#39;", "'"), ("&apos;", "'"), ("&nbsp;", " "), ("&#8217;", "’")]:
        s = s.replace(a, b)
    return s.strip()


def discover_links(html, origin):
    # Kept as the fallback for a site with no usable sitemap.
    """Internal links on a page, one URL per kind, taken from the site's own navigation."""
    found = {}
    for m in re.finditer(r'href=["\']([^"\'#\s]+)["\']', html, re.I):
        url = urllib.parse.urljoin(origin + "/", m.group(1).strip())
        if not url.startswith(origin):
            continue
        path = urllib.parse.urlparse(url).path.lower()
        if path in ("", "/"):
            continue
        if "attorneys" not in found and lib_discover.is_attorney_path(path):
            found["attorneys"] = url
            continue
        for kind, pattern in LINK_KINDS:
            if kind == "attorneys":
                continue
            if kind not in found and re.search(pattern, path):
                found[kind] = url
                break
    return found


def crawl(domain, fetched_at):
    origin = "https://" + domain
    record = {
        "domain": domain,
        "fetched_at": fetched_at,
        "https_ok": False,
        "name_candidates": [],
        "phones": [],
        "emails": [],
        "json_ld": [],
        "pages_found": {},
        "trust_pages": {},
        "attorney_page_urls": [],
        "spanish_signals": False,
        "portuguese_signals": False,
        "claims": {},
        "robots_disallowed": [],
        "notes": [],
    }

    def harvest(kind, html, final):
        """Pull every signal we take from one page. Same treatment for home and inner pages."""
        record["pages_found"][kind] = final
        if kind in TRUST_PAGE_KEYS:
            record["trust_pages"][TRUST_PAGE_KEYS[kind]] = True
        if kind == "attorneys" and final not in record["attorney_page_urls"]:
            record["attorney_page_urls"].append(final)

        title = re.search(r"<title[^>]*>([^<]*)</title>", html, re.I)
        for value, where in [(title.group(1) if title else None, "<title>"),
                             (meta(html, "og:site_name"), "og:site_name")]:
            value = unescape(value)
            if value and not any(c["value"] == value for c in record["name_candidates"]):
                record["name_candidates"].append({"value": value, "from": where, "source_url": final})

        for blk in json_ld_blocks(html):
            if blk not in record["json_ld"]:
                record["json_ld"].append(blk)

        def keep_phone(digits, source, note=None):
            if len(digits) < 10 or digits in [x["value"] for x in record["phones"]]:
                return
            entry = {"value": digits, "source_url": source}
            if note:
                entry["from"] = note
            record["phones"].append(entry)

        for m in re.finditer(r'href=["\']tel:([^"\']+)["\']', html, re.I):
            keep_phone(re.sub(r"[^\d+]", "", m.group(1)), final)
        # A number printed on the page and not wrapped in a tel: link. Two hundred and forty-one
        # staging records had no phone at all, and Goede, DeBoest & Cross is the case that shows
        # why: it publishes 239.331.5100 as text, with dots, and G5 asks whether the firm
        # publishes a contact method. Failing that gate for a firm with twenty-seven named
        # attorneys because our reader only understood a hyphen is our limit, not theirs.
        #
        # Deliberately narrow. A ten-digit run with no separators is as likely to be an invoice
        # number as a telephone, so a separator is required, and the area code cannot open with
        # a zero or a one.
        for m in re.finditer(r"(?<![\d.])(\(?[2-9]\d{2}\)?[.\-–\s]\s?\d{3}[.\-–\s]\d{4})"
                             r"(?![\d.])", strip_tags(html)):
            keep_phone(re.sub(r"[^\d]", "", m.group(1)), final, "printed on the page")
        # A mailto: is HTML like everything else, and twenty-two firms publish theirs one entity
        # at a time to keep scrapers off it: &#099;&#111;&#110;&#111;&#114;&#064; is conor@, and
        # we stored it character for character. Nine firms came out of the crawl with no usable
        # address at all for that reason, Mulvaney Law and Boyack Law Group among them. The same
        # goes for whitespace, which an addr-spec cannot contain, so "contact@ example.com" is
        # one address written badly rather than a reason to have none.
        #
        # Nothing is rejected here on purpose. An address masked against scrapers is still a
        # published contact method, which is all G5 asks, and whether an address is one a
        # stranger should write to is a question for whoever writes: see scripts/send_notice.mjs.
        # The (?:\?...)? is a mailto: carrying a subject or a body, which the pattern used to
        # refuse outright: it stopped the capture at the question mark and then demanded the
        # closing quote, so mailto:info@firm.com?subject=Website%20Inquiry matched nothing at
        # all. Forty of the 863 firms we hold no address for were re-read to see what that had
        # cost, and the answer is nothing: none of them publishes a mailto: of either shape, and
        # they take enquiries through a form. Fixed because it is wrong, not because it pays.
        for m in re.finditer(r'href=["\']mailto:([^"\'?]+)(?:\?[^"\']*)?["\']', html, re.I):
            e = re.sub(r"\s+", "", html_entities.unescape(m.group(1))).lower()
            if e and e not in [x["value"] for x in record["emails"]]:
                record["emails"].append({"value": e, "source_url": final})

        text = strip_tags(html)
        if SPANISH_SIGNALS.search(html) or SPANISH_SIGNALS.search(text):
            record["spanish_signals"] = True
        if PORTUGUESE_SIGNALS.search(text):
            record["portuguese_signals"] = True

        for label, pattern in PHRASE_SIGNALS:
            if label in record["claims"]:
                continue
            m = re.search(pattern, text, re.I)
            if not m:
                continue
            # Keep the surrounding sentence, trimmed, as the evidence for this claim.
            start, end = max(0, m.start() - 90), min(len(text), m.end() + 90)
            quote = text[start:end].strip()
            reject = CLAIM_REJECT.get(label)
            if reject and reject[0].search(quote) and not reject[1].search(quote):
                continue
            record["claims"][label] = {
                "quote": quote,
                "source_url": final,
            }

    # The home page comes first: it settles the canonical origin (many firms redirect the bare
    # domain to www) and supplies the navigation we read the rest of the site from.
    status, home_html, final_home = fetch(origin + "/")
    time.sleep(DELAY)

    # A bare domain with no HTTPS listener is not a firm with no website. Three Buffalo firms
    # answer https://www.<domain>/ perfectly and refuse a TLS connection on the bare host, which
    # this crawler read as unreachable: no staging record, no measurement, and the firm dropped
    # out of the market before anything about it was scored. The redirect case was already
    # handled, because a redirect is an answer; this is the case where nothing answers at all.
    #
    # Only a transport failure gets the second attempt. An HTTP status is an answer from the
    # firm's own server, and a 403 in particular is bot protection we do not work around by
    # trying another hostname.
    if status is None and not home_html:
        other = domain[4:] if domain.startswith("www.") else "www." + domain
        alt_status, alt_html, alt_final = fetch("https://" + other + "/")
        time.sleep(DELAY)
        if alt_status == 200 and alt_html:
            record["notes"].append(
                "https://%s/ does not answer, and https://%s/ serves the site. Measured on the "
                "host that answers." % (domain, other))
            status, home_html, final_home = alt_status, alt_html, alt_final

    if status != 200 or not home_html:
        # Distinguish a site that has no HTTPS from a site that is not there. Both were recorded
        # as the same failure, and they are different facts about a firm: one is a security
        # finding a reader can check, the other is a dead domain. Nothing is read from the plain
        # HTTP page; it is asked only whether it answers.
        if status is None:
            for host in dict.fromkeys([domain, domain[4:] if domain.startswith("www.")
                                       else "www." + domain]):
                plain, _, _ = fetch("http://" + host + "/")
                time.sleep(DELAY)
                if plain == 200:
                    record["notes"].append(
                        "No HTTPS on either host, and http://%s/ answers: the site is published "
                        "over plain HTTP. Nothing was read from it, because every measurement "
                        "here is of a page served securely." % host)
                    break
        record["notes"].append(
            "Home page returned %s over HTTPS, so nothing else was collected. A 403 here is bot "
            "protection; this firm needs manual entry rather than evasion." % status)
        record["schema_detected"] = False
        record["g5_evidence"] = {"https_reachable": False, "contact_method": False,
                                 "attorney_names_published": "not checked"}
        return record

    record["https_ok"] = True
    parsed = urllib.parse.urlparse(final_home)
    canonical = parsed.scheme + "://" + parsed.netloc
    if canonical != origin:
        record["canonical_origin"] = canonical
        origin = canonical

    rp = robots_for(origin)
    harvest("home", home_html, final_home)

    # Three sources, most authoritative first. The sitemap is the list the site itself
    # publishes for crawlers; the home page navigation is what a visitor sees; the fixed
    # paths are guesses and only fill what neither revealed. Before the sitemap was read,
    # a firm whose /meet-our-attorneys/ page sits in its sitemap but is not linked from the
    # home page in a recognised form was recorded as publishing no attorney bios at all.
    sitemap_pages, roster_pages = lib_discover.crawl_sitemap(
        origin, fetch, lambda u: rp.can_fetch(UA, u), robots_body(origin))
    plan = lib_discover.pick_by_kind(sitemap_pages, LINK_KINDS)
    if sitemap_pages:
        record["notes"].append(
            "sitemap listed %d page(s); %d kind(s) resolved from it%s"
            % (len(sitemap_pages), len(plan),
               ("; %d bio page(s) from a roster sitemap" % len(roster_pages))
               if roster_pages else ""))
    for kind, url in discover_links(home_html, origin).items():
        plan.setdefault(kind, url)
    for path, kind in CANDIDATE_PATHS:
        if kind != "home" and kind not in plan:
            plan[kind] = origin + path

    # Individual bio pages, for crawl_attorneys.py. Several of these firms render their team
    # grid in JavaScript, so the server-side HTML of the index lists nobody and the only
    # place the people are enumerated is the sitemap.
    record["attorney_bio_urls"] = lib_discover.attorney_bio_urls(
        sitemap_pages, plan.get("attorneys"), roster_pages)

    # A guessed path that redirects somewhere else did not exist. Three firms had their
    # attorney index recorded as their home page and one as /about-us/, because the crawler
    # tried /attorneys/, the site redirected, and the redirect target was filed under the
    # kind that had been guessed. That is the same error as recording a measurement we did
    # not take: the page we wanted was not there.
    #
    # So the landing URL has to still look like the kind that asked for it. The home page
    # never counts as anything but home, and an attorney index has to satisfy the same test
    # that would have proposed it.
    guessed = {kind for path, kind in CANDIDATE_PATHS} & set(plan)
    # Deferred on purpose: crawl_attorneys imports this module at load time, so asking for it
    # at the top of this one would be circular. This is the only place here that needs it.
    from crawl_attorneys import slug_reads_as_a_name
    for kind, url in plan.items():
        if not rp.can_fetch(UA, url):
            record["robots_disallowed"].append(url)
            continue
        status, html, final = fetch(url)
        time.sleep(DELAY)
        if status != 200 or not html:
            continue
        landed = urllib.parse.urlparse(final).path.rstrip("/") or "/"
        if kind != "home" and landed == "/":
            record["notes"].append(
                "%s: %s redirected to the home page, so no %s page was recorded"
                % (kind, url, kind))
            continue
        if kind == "attorneys" and not lib_discover.is_attorney_path(landed):
            # A firm with one lawyer has no roster to keep apart from the bio, so its
            # /attorneys/ redirects to that one person: facchettilaw.com sends it to
            # /adrianos-facchetti/. The destination is not a roster because the firm has
            # nothing to put in one, and discarding it published "names no attorney" about a
            # firm whose only lawyer was one redirect away. Five firms were in that state,
            # and one of them wrote in to ask why.
            #
            # The exception is deliberately narrow. The destination has to read as a person,
            # by the same test the headings go through, so the thirty-nine other firms whose
            # /attorneys/ lands on /about-us/, on /404, or on an article about attorney fees
            # are still discarded and still say so in the notes.
            if slug_reads_as_a_name(landed):
                record["notes"].append(
                    "attorneys: %s redirected to %s, which reads as one person, so that bio "
                    "was recorded as the attorney index" % (url, landed))
            else:
                record["notes"].append(
                    "attorneys: %s redirected to %s, which does not read as a roster, so no "
                    "attorney index was recorded" % (url, landed))
                continue
        harvest(kind, html, final)

    record["schema_detected"] = len(record["json_ld"]) > 0

    # A language the firm declares about itself in its own structured data. hhjtrialattorneys.com
    # publishes a whole /espanol/ section and says availableLanguage "English", "Spanish" in its
    # JSON-LD, and no sentence on any page we read matches SPANISH_SIGNALS, so the profile said
    # English only. The firm's own declaration is the strongest evidence there is, so it counts
    # exactly as a sentence would. Only the two languages the engine reads.
    def declared(node):
        if isinstance(node, dict):
            for k, v in node.items():
                if k == "availableLanguage":
                    yield from (str(x.get("name", "") if isinstance(x, dict) else x)
                                for x in (v if isinstance(v, list) else [v]))
                else:
                    yield from declared(v)
        elif isinstance(node, list):
            for v in node:
                yield from declared(v)

    langs = {s.strip().lower() for s in declared(record["json_ld"])}
    if langs & {"spanish", "español", "espanol", "es"}:
        record["spanish_signals"] = True
    if langs & {"portuguese", "português", "portugues", "pt"}:
        record["portuguese_signals"] = True

    # Gate G5 needs a live HTTPS site, a working contact method and published attorney names.
    # The first two are decidable here; the third needs the bio pages read, so it stays pending.
    record["g5_evidence"] = {
        "https_reachable": record["https_ok"],
        "contact_method": bool(record["phones"] or record["emails"] or record["pages_found"].get("contact")),
        "attorney_names_published": "pending. Bio pages recorded, names not auto-extracted",
    }
    if record["robots_disallowed"]:
        record["notes"].append("robots.txt disallowed %d path(s); they were not fetched."
                               % len(record["robots_disallowed"]))
    return record


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--cohort", help="cohort id under src/data/cohorts, e.g. ny-personal-injury")
    ap.add_argument("--domains", help="comma-separated domains, instead of a cohort")
    ap.add_argument("--limit", type=int, default=0, help="only the first N domains, by descending DR")
    ap.add_argument("--out", default=".crawl", help="staging directory (git-ignored)")
    args = ap.parse_args()

    for stream in (sys.stdout, sys.stderr):
        if hasattr(stream, "reconfigure"):
            stream.reconfigure(encoding="utf-8")

    if args.domains:
        domains = [d.strip() for d in args.domains.split(",") if d.strip()]
    elif args.cohort:
        path = ROOT / "src/data/cohorts" / (args.cohort + ".json")
        with io.open(path, encoding="utf-8") as fh:
            cohort = json.load(fh)
        # A cohort assembled before its Ahrefs measurement has no DR to sort by. Review
        # order is the cohort's own order in that case, which is the order it was written.
        firms = sorted(cohort["firms"], key=lambda f: -(f.get("dr") or 0))
        domains = [f["domain"] for f in firms]
    else:
        ap.error("pass --cohort or --domains")

    if args.limit:
        domains = domains[:args.limit]

    outdir = ROOT / args.out
    outdir.mkdir(parents=True, exist_ok=True)
    fetched_at = datetime.date.today().isoformat()

    print("crawling %d domain(s) -> %s/\n" % (len(domains), args.out))
    summary = []
    for i, domain in enumerate(domains, 1):
        print("[%2d/%d] %s" % (i, len(domains), domain), flush=True)
        rec = crawl(domain, fetched_at)
        # A staging record is written by four scripts, not one. enrich_places, enrich_psi,
        # crawl_attorneys and crawl_results each add their own block to this same file, and this
        # crawler used to dump a fresh record over the top of it. Re-running the crawl therefore
        # deleted the Google reviews, the PageSpeed measurements and the attorney rosters of every
        # domain it touched, which is how a re-crawl for an unrelated redirect fix cost 21 firms
        # their review counts.
        #
        # So the record is merged rather than replaced: what this crawler measured wins, and the
        # blocks it knows nothing about stay where their owner put them.
        #
        # The merge is one level deep, and trust_pages is the block where that is not enough.
        # crawl_attorneys writes bar_numbers_on_bios into it, this crawler writes the five page
        # kinds, and a whole-key overwrite threw the first away every time the second ran. Each
        # script owns its own keys inside the block: ours are refreshed, including down to
        # absent, because a firm that deletes its privacy policy has deleted it, and the keys we
        # know nothing about are left where their owner put them.
        path = outdir / (domain + ".json")
        if path.exists():
            try:
                with io.open(path, encoding="utf-8") as fh:
                    old = json.load(fh)
                not_ours = {k: v for k, v in (old.get("trust_pages") or {}).items()
                            if k not in set(TRUST_PAGE_KEYS.values())}
                rec = {**old, **rec}
                rec["trust_pages"] = {**not_ours, **(rec.get("trust_pages") or {})}
            except (ValueError, OSError):
                pass  # An unreadable record is one we are about to replace anyway.
        with io.open(path, "w", encoding="utf-8") as fh:
            json.dump(rec, fh, indent=2, ensure_ascii=False)
            fh.write("\n")
        name = rec["name_candidates"][0]["value"] if rec["name_candidates"] else "(no name found)"
        print("        %-58s" % name[:58])
        print("        pages: %-42s json-ld: %s  tel: %d"
              % (",".join(sorted(rec["pages_found"])) or "none",
                 len(rec["json_ld"]), len(rec["phones"])))
        for n in rec["notes"]:
            print("        note: %s" % n)
        summary.append(rec)

    ok = sum(1 for r in summary if r["https_ok"])
    print("\n%d/%d reachable over HTTPS · %d with JSON-LD · %d with a phone"
          % (ok, len(summary),
             sum(1 for r in summary if r["schema_detected"]),
             sum(1 for r in summary if r["phones"])))
    print("Staging files are evidence, not profiles. Review before anything reaches src/data/firms/.")


if __name__ == "__main__":
    main()
