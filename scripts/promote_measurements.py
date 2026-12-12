#!/usr/bin/env python3
"""
Copy the measured blocks from a staging record into a firm profile that already exists.

build_profiles.py turns a staging record into a whole new draft profile, which is right for a
firm we are seeing for the first time and wrong for one already published: it would overwrite the
editorial prose, the FAQ and the pull quote with generated text. But a published profile still
needs its measurements refreshed when we re-crawl, and one of them had never had any at all - the
seed profile carried a self-reported review count and a hand-written "CWV pass", while the Places
API and PageSpeed had never been pointed at the domain.

So this promotes only what a machine measured, and only the fields build_profiles.py derives, in
the same shape, so there is one convention and not two:

    reviews.google           from the Places aggregate, replacing a firm-reported figure
    reviews.sample           dates and ratings for the reviews Places returned, for C3 and C5
    results_published        what the firm publishes about its own results, for pillar B
    digital.places           listing count, summed reviews, count-weighted rating
    digital.psi              Core Web Vitals, when PageSpeed could complete
    digital.trust_pages      which trust pages the crawl actually found
    digital.schema_detected  whether any JSON-LD is present

Everything else in the profile is left exactly as it is. Attorney rosters, gates, scores and all
prose are the business of other scripts or of a person.

Usage:
    python scripts/promote_measurements.py --domains nyclawfirm.com
    python scripts/promote_measurements.py --domains nyclawfirm.com --dry-run
"""
from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

for stream in (sys.stdout, sys.stderr):
    if hasattr(stream, "reconfigure"):
        stream.reconfigure(encoding="utf-8")

sys.path.insert(0, str(Path(__file__).resolve().parent))
from crawl_attorneys import looks_like_a_person, sits_outside_the_roster  # noqa: E402
from lib_claims import pillar_e  # noqa: E402
# The vocabulary lives in build_profiles because that is where it was written and this repo
# already carries one rule in three copies. Importing it is the alternative to a fourth.
from build_profiles import NOT_A_NAME_match  # noqa: E402

ROOT = Path(__file__).resolve().parent.parent
FIRMS = ROOT / "src" / "data" / "firms"


def by_domain(domain: str) -> Path | None:
    want = domain.lower().removeprefix("www.")
    for path in FIRMS.rglob("*.json"):
        firm = json.loads(path.read_text(encoding="utf-8"))
        if (firm.get("domain", "").lower().removeprefix("www.")) == want:
            return path
    return None


def normalise_completeness(block: dict) -> dict:
    """The D3 completeness block in the shape the schema requires today.

    `has_description` was renamed to `google_wrote_a_summary` when it turned out to be reading
    Google's editorial summary rather than anything the firm writes. The schema, the enricher and
    526 profiles were renamed with it. 824 staging records were not, because staging is evidence
    and is not versioned, and promoting any one of them writes the old key back and fails the
    build on a required field.

    That is a landmine rather than a bug: nothing is wrong until the next routine promotion, and
    then the site does not build. It cost one profile and one puzzled build already. Translating
    here means an old record can be promoted at any time and still produce the current shape.
    """
    out = dict(block or {})
    if "has_description" in out:
        out.setdefault("google_wrote_a_summary", out.pop("has_description"))
        out.pop("has_description", None)
    if "the owner's own description" not in (out.get("unobtainable") or []):
        out["unobtainable"] = ["the owner's own description"] + list(out.get("unobtainable") or [])
    return out


def promote_attorneys(rec: dict, firm: dict) -> list[str]:
    """Merge the crawled roster into the profile.

    Merged by name rather than replaced, because check_ny_registry.py writes a registration
    number, an admission year and a licence status against each name, and a straight overwrite
    would throw all of that away and quietly restate every profile as unverified. A name the firm
    has stopped publishing is dropped, since the firm's own site is the authority on who works
    there, but the drop is reported rather than silent.
    """
    found = ((rec.get("attorneys_found") or {}).get("attorneys")) or []
    if not found:
        return []
    # The same test the crawler applies, applied again here. It was imported into this file and
    # never called, which left the one automated path into a published roster with no filter on
    # it at all: this would have written "Green Cards", "Burn Victims" and "Who We Are" onto
    # eight profiles as named attorneys, and sent those names to the state register for the
    # licence check behind G1.
    #
    # Asking twice is not redundant. A staging record can be older than the crawler that reads
    # it, and every one of those names came out of a record written before the list of words
    # that are not a person had been tested against a matrimonial or an immigration menu.
    # Two tests, because they fail differently. looks_like_a_person rejects a phrase that could
    # not be anybody's name. NOT_A_NAME_match rejects one that reads like a name and is a page
    # title: every word in it is a place, a practice or a piece of site furniture, and no word is
    # a person's. Las Vegas published "Las Vegas Drunk Driving", "Henderson Traumatic Brain" and
    # "Las Vegas Fender Bender" as attorneys, six per cent of that market's roster, and thirty six
    # of the same kind were already live in Miami, Atlanta and Houston: "Accessibility Statement",
    # "Miami Uber", "Left Turn".
    #
    # Neither test alone catches those. They come from a firm's practice-area menu, where the
    # heading really is a noun phrase in title case sitting exactly where a bio heading sits.
    #
    # A third test, on the address rather than the words, because two tests reading the words
    # were not enough: 366 page titles were published as named attorneys of 161 firms, and the
    # worst of them read as perfectly ordinary names. "Fort Myers" was an attorney of five
    # firms, "Cherry Hill" of two. No vocabulary catches those without also catching somebody:
    # the list would have to hold "Orlando", and Orlando De Castroverde and Orlando Marra are
    # two lawyers this directory publishes. What catches them is that the page sits in the
    # firm's practice areas or its list of towns, and its people sit somewhere else.
    def is_a_person(p):
        name = p["name"]
        return (looks_like_a_person(name) and not NOT_A_NAME_match(name)
                and not sits_outside_the_roster(p.get("source_url") or ""))

    skipped = [p["name"] for p in found if not is_a_person(p)]
    found = [p for p in found if is_a_person(p)]
    if not found:
        return (["attorneys      nothing published that reads as a person: %s%s"
                 % (", ".join(skipped[:6]), " ..." if len(skipped) > 6 else "")]
                if skipped else [])
    # Matched on a normalised name, because the same person is spelled two ways: the bio heading
    # reads "Robert J Greenstein" and the profile, which carries his verified registration
    # number, reads "Robert J. Greenstein". Matching the raw strings treated one man as a
    # departure and an arrival, and discarded the licence check in between.
    def key(name):
        return " ".join(name.replace(".", " ").split()).casefold()

    existing = {key(a["name"]): a for a in (firm.get("attorneys") or [])}
    merged, added = [], []
    for person in found:
        prior = existing.get(key(person["name"]))
        keep = dict(prior or {})
        was_known = bool(keep)
        # The existing spelling wins when both name the same person: it is the one the registry
        # matched against, and a middle initial with its full stop is the more careful form.
        keep["name"] = keep.get("name") or person["name"]
        # The source decides, not the role field, and that order matters. Staging records
        # written before the crawler was fixed still carry role "Attorney" alongside
        # role_source "not stated by the firm", which is the contradiction the whole change
        # was about. Reading the role first copied it straight back onto a profile: thirty
        # names at one Baltimore firm, caught by the audit on the run that published it.
        source = person.get("role_source") or "not stated by the firm"
        if source == "not stated by the firm":
            keep.pop("role", None)
        elif person.get("role"):
            keep["role"] = person["role"]
        keep["role_source"] = source
        # No bar_state is set here, and the line that used to do it read
        # `keep.setdefault("bar_state", "NY")`. It ran for every attorney promoted in every
        # market, so 7,561 lawyers across 742 firms in Florida, Texas, Illinois, Arizona,
        # Georgia, California, Pennsylvania, Nevada and Maryland were recorded as admitted in
        # New York. 199 of them had a bar number as well, which is the condition the profile
        # page renders the sentence on, so 44 firms published "Admitted in NY" under the name
        # of a real Californian or Floridian lawyer. One of them had been matched against the
        # California bar, with apps.calbar.ca.gov in the same record.
        #
        # Only a register that matched somebody may say where they are admitted:
        # check_ny_registry writes NY when the New York register matched, and the California
        # repair reads calbar. Absent that, the key stays off and the profile page falls back
        # to the firm's own market, which is an inference it makes in the open rather than a
        # fact we invented.
        if person.get("source_url"):
            keep["source_url"] = person["source_url"]
        merged.append(keep)
        if not was_known:
            added.append(person["name"])
    still_published = {key(p["name"]) for p in found}
    dropped = [a["name"] for k, a in existing.items() if k not in still_published]

    changed = []
    if skipped:
        changed.append("attorneys      %d name(s) read as a page rather than a person: %s%s"
                       % (len(skipped), ", ".join(skipped[:6]),
                          " ..." if len(skipped) > 6 else ""))
    if added:
        changed.append("attorneys      +%d: %s%s"
                       % (len(added), ", ".join(added[:6]), " ..." if len(added) > 6 else ""))
    if dropped:
        changed.append("attorneys      -%d no longer published: %s%s"
                       % (len(dropped), ", ".join(dropped[:6]), " ..." if len(dropped) > 6 else ""))
    if not added and not dropped:
        changed.append("attorneys      %d unchanged" % len(merged))
    firm["attorneys"] = merged
    return changed


def promote(rec: dict, firm: dict) -> list[str]:
    """Mutate `firm` in place; return a line per field changed."""
    changed: list[str] = []

    # A block is a state of the site, not a property of the firm, and sites stop blocking.
    #
    # site_blocked is set once when a crawl is refused, and until now nothing ever cleared it.
    # Lopez & Humphries lifted its 403, a fresh crawl read seven page kinds and ten published
    # results off it, and the profile still said "the firm's site answers our crawler with a 403"
    # while scoring 86 out of a 29 point scale, which made it the highest number in Florida.
    # An inflated score is the worse half: everything a site answers was pending, so the firm was
    # being marked out of what little was left.
    #
    # Clearing it needs a crawl that actually read the site rather than one that merely connected,
    # so it wants the home page and at least two other kinds.
    if firm.get("site_blocked") and rec.get("https_ok") and len(rec.get("pages_found") or {}) >= 3:
        firm.pop("site_blocked", None)
        changed.append("site_blocked   cleared: the site answered this crawl, %d page kind(s) read"
                       % len(rec.get("pages_found") or {}))

    places = rec.get("places") or {}
    agg = places.get("aggregate") or {}
    digital = firm.setdefault("digital", {})

    if agg.get("rating_weighted") and agg.get("review_count_total"):
        n, listings = agg["review_count_total"], agg["listing_count"]
        before = (firm.get("reviews") or {}).get("google") or {}
        firm.setdefault("reviews", {"quotes": []})["google"] = {
            "rating": agg["rating_weighted"],
            "count_label": f"{n:,}",
            "source": ("Google Business Profile via Places API. %d listing%s, counts summed and "
                       "rating weighted by count" % (listings, "" if listings == 1 else "s")),
            "fetched_at": places.get("measured_at"),
        }
        digital["places"] = {
            "listing_count": listings,
            "review_count_total": n,
            "rating_weighted": agg["rating_weighted"],
            # Sub-factor D3's completeness half, which for a long time nothing collected and the
            # engine scored as a zero on every firm. Carried through only when the staging record
            # actually holds it, so a profile measured before this existed keeps D3 pending
            # rather than acquiring an empty block that reads as "we looked and found nothing".
            **({"completeness": normalise_completeness(places["d3_completeness"])}
               if places.get("d3_completeness") else {}),
            "source": "Google Places API (New) places:searchText",
            "measured_at": places.get("measured_at"),
        }
        was = f"{before.get('rating')} over {before.get('count_label')} ({before.get('source', '?')[:34]})"
        changed.append(f"reviews.google  {was}  ->  {agg['rating_weighted']} over {n:,} across {listings} listings")

    # The review sample: dates and ratings only, which is what C3 and C5 read. Kept beside
    # the aggregate it was drawn from so the sample size can never be quoted without the
    # listing count that explains it.
    sample = places.get("review_sample") or []
    if sample:
        before = len((firm.get("reviews") or {}).get("sample") or [])
        firm.setdefault("reviews", {"quotes": []})["sample"] = sample
        if before != len(sample):
            changed.append(f"reviews.sample  {before} -> {len(sample)} dated reviews across "
                           f"{agg.get('listing_count', 0)} listing(s)")

    # What the firm publishes about its own results. Promoted whole, including the
    # unreadable case, because pillar B has to tell "publishes nothing" from "we could not
    # read it" and only the record knows which.
    # A5 accountability, measured by scripts/check_a5.py off the firm's own pages. It replaces
    # the one hand-entered assessment left on the directory, so it belongs with the measurements
    # rather than beside the prose.
    # What the firm publishes about the transaction, for a practice with no outcomes.
    tx = rec.get("transaction")
    if tx and json.dumps(tx, sort_keys=True) != json.dumps(firm.get("transaction") or {},
                                                           sort_keys=True):
        changed.append("transaction     %d page(s) read · %d stage(s) · price %s"
                       % (tx.get("pages_read") or 0, len(tx.get("stages") or []),
                          (tx.get("price") or {}).get("figure", "not published")))
        firm["transaction"] = tx

    # And what a family law firm publishes about the cost and the case, which is the same
    # pillar asking a different question. scripts/check_domestic.py writes it.
    dm = rec.get("domestic")
    if dm and json.dumps(dm, sort_keys=True) != json.dumps(firm.get("domestic") or {},
                                                           sort_keys=True):
        changed.append("domestic        %d page(s) read · %d stage(s) · hourly rate %s"
                       % (dm.get("pages_read") or 0, len(dm.get("stages") or []),
                          (dm.get("hourly_rate") or {}).get("figure", "not published")))
        firm["domestic"] = dm

    # The firm's own logo, from the icon its site declares.
    logo = rec.get("logo")
    if logo and logo.get("file"):
        if (firm.get("logo") or {}).get("file") != logo["file"]:
            changed.append("logo            %s (%sx%s)"
                           % (logo["file"], logo.get("width"), logo.get("height")))
        firm["logo"] = logo

    # How long the firm has been going, from the domain's registration date. G6 needs it and
    # outside New York no register we may query carries a formation date.
    oper = rec.get("operating")
    if oper and oper.get("registered"):
        was = (firm.get("operating") or {}).get("registered")
        firm["operating"] = oper
        if was != oper["registered"]:
            changed.append("operating       registered %s (%s years)"
                           % (oper["registered"], oper.get("years")))

    acc = rec.get("accountability")
    if acc:
        was = firm.get("accountability") or {}
        firm["accountability"] = acc
        if was.get("pts") != acc.get("pts"):
            changed.append("accountability  %s/6 · %s" % (acc.get("pts"), acc.get("evidence", "")[:88]))

    published = rec.get("results_published")
    was = firm.get("results_published") or {}
    # A reading taken in a browser outranks a crawler that could not tell, and used to be quietly
    # replaced by it. scripts/record_rendered_results.py opened ten results pages that came back
    # with text and no figures, where crawl_results.py had correctly said it could not distinguish
    # an empty page from one whose results arrive with JavaScript. Five rendered nothing, and that
    # was recorded as a finding. Running the ordinary pipeline afterwards put the crawler's "not
    # readable" back over the top of it, so two firms went back to having pillar B pending on a
    # question that had already been answered, and nothing said so.
    #
    # The rule is narrow on purpose: only an unreadable crawl is refused, and only against a
    # reading that says where it came from. A crawl that can actually read the page is better
    # evidence than a browser visit from some Tuesday, because it is repeatable and dated.
    if published and not published.get("readable") and was.get("source") and not was.get("source", "").startswith("crawl"):
        changed.append("results_published  kept the browser reading over an unreadable crawl: %s"
                     % (was.get("why") or "")[:70])
        published = None
    if published:
        firm["results_published"] = published
        if was.get("count") != published.get("count") or was.get("readable") != published.get("readable"):
            changed.append(
                "results_published  %s result(s), disclaimer %s, %d case type(s)"
                % (published.get("count", 0),
                   "yes" if published.get("disclaimer") else "no",
                   len(published.get("case_types") or []))
                if published.get("readable") else
                "results_published  not readable: %s" % published.get("why", "unknown"))

    if rec.get("psi"):
        digital["psi"] = rec["psi"]
        changed.append(f"digital.psi     measured: {json.dumps(rec['psi'])[:80]}")

    # An empty block is carried too, and it is the whole point of this condition being `is not
    # None` rather than truthy. A crawl that read the firm's pages and found no privacy policy,
    # no disclaimer, no fee statement and no blog wrote {} here, the truthy test dropped it, and
    # the profile ended up with no trust_pages key at all, which is also what a firm nobody has
    # crawled looks like. score.py could not tell the two apart and called both "not yet
    # assessed", so 42 firms had the seven points of D1 taken out of their denominator for
    # having a thin website, while a firm with one trust page was scored on all seven.
    #
    # Only where the crawl actually read something: a record with no pages_found is a crawl that
    # never got in, and that one stays unassessed.
    if rec.get("trust_pages") is not None and (rec.get("pages_found") or rec.get("trust_pages")):
        if digital.get("trust_pages") != rec["trust_pages"]:
            changed.append(f"trust_pages     {digital.get('trust_pages')} -> {rec['trust_pages']}")
        digital["trust_pages"] = rec["trust_pages"]

    detected = bool(rec.get("schema_detected"))
    if digital.get("schema_detected") != detected:
        changed.append(f"schema_detected {digital.get('schema_detected')} -> {detected}")
    digital["schema_detected"] = detected

    # Pillar E: what the firm publishes about its fees, its languages and when it answers.
    #
    # These were derived in build_profiles.py and nowhere else, and build_profiles runs once,
    # when a market opens. So the fifteen points of pillar E were frozen on all 1,388
    # published profiles at whatever the firm said that day, and no amount of re-crawling
    # moved them. A firm that put its contingency percentage up the next morning scored the
    # same for ever.
    #
    # Which the prospecting letter started promising the opposite of on 13 November 2026:
    # "Publish what is missing and the next monthly read picks it up." Pillar E is the only
    # part of the score that letter names, because it is the only part a firm can move by
    # itself in a week.
    #
    # Guarded on `claims`, not on truthiness. A crawl that read the firm's pages and found no
    # claims at all writes {}, and that is a real measurement saying the firm publishes none
    # of this. A record with no claims key is a crawl that never got in, and deriving from it
    # would publish "Not stated" and no Spanish about a firm we failed to read, taking points
    # off it for our own failure. The same distinction trust_pages above had to learn.
    if rec.get("claims") is not None:
        for key, value in pillar_e(rec).items():
            if firm.get(key) != value:
                changed.append(f"{key:15} {json.dumps(firm.get(key))[:40]} -> "
                               f"{json.dumps(value)[:40]}")
                firm[key] = value

    return changed


# Where each line promote() prints actually lives in the profile. The printed name and the key
# are not always the same thing: trust_pages and schema_detected sit under digital.
FIELD_PATHS = {
    "attorneys": ("attorneys",),
    "site_blocked": ("site_blocked",),
    "reviews.google": ("reviews", "google"),
    "reviews.sample": ("reviews", "sample"),
    "transaction": ("transaction",),
    "domestic": ("domestic",),
    "logo": ("logo",),
    "operating": ("operating",),
    "accountability": ("accountability",),
    "results_published": ("results_published",),
    "digital.psi": ("digital", "psi"),
    "trust_pages": ("digital", "trust_pages"),
    "schema_detected": ("digital", "schema_detected"),
    # Pillar E, so --only can hold these back like any other measured field.
    "languages": ("languages",),
    "fee_model": ("fee_model",),
    "free_consultation": ("free_consultation",),
    "availability": ("availability",),
}


def undo(firm: dict, was: dict, name: str) -> None:
    """Put one field back the way the published profile had it."""
    path = FIELD_PATHS.get(name)
    if not path:
        raise SystemExit("--only cannot hold back %r: it is not in FIELD_PATHS" % name)
    target, source = firm, was
    for key in path[:-1]:
        target = target.setdefault(key, {})
        source = (source or {}).get(key) or {}
    last = path[-1]
    if isinstance(source, dict) and last in source:
        target[last] = source[last]
    else:
        target.pop(last, None)


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--domains", required=True, help="comma-separated staging domains")
    ap.add_argument("--staging", default=".crawl")
    ap.add_argument("--dry-run", action="store_true")
    ap.add_argument("--attorneys", action="store_true",
                    help="also merge the crawled roster into the profile")
    # Promoting everything measured is right when a re-crawl is the reason you are here. It is
    # wrong when one field is: a logo run would have carried a PageSpeed re-measure and a review
    # count onto 46 profiles in the same commit, and a diff that mixes three facts hides all
    # three. The fields are named exactly as the lines above print them.
    ap.add_argument("--only", help="comma-separated field names; promote nothing else")
    args = ap.parse_args()
    only = {f.strip() for f in (args.only or "").split(",") if f.strip()}

    rc = 0
    for domain in [d.strip() for d in args.domains.split(",") if d.strip()]:
        staging = ROOT / args.staging / f"{domain}.json"
        if not staging.exists():
            print(f"{domain}: no staging record at {staging}", file=sys.stderr)
            rc = 1
            continue
        path = by_domain(domain)
        if not path:
            print(f"{domain}: no published profile — use build_profiles.py for a new firm",
                  file=sys.stderr)
            rc = 1
            continue

        firm = json.loads(path.read_text(encoding="utf-8"))
        rec = json.loads(staging.read_text(encoding="utf-8"))
        was = json.loads(json.dumps(firm))      # what the profile said before any of this
        changed = promote(rec, firm)
        if args.attorneys:
            changed += promote_attorneys(rec, firm)
        if only:
            kept = []
            for line in changed:
                name = line.split()[0]
                if name in only:
                    kept.append(line)
                else:
                    undo(firm, was, name)
            changed = kept
        print(f"\n{firm['name']}  ({path.name})")
        if not changed:
            print("  nothing measured to promote")
            continue
        for line in changed:
            print(f"  {line}")
        if args.dry_run:
            print("  (dry run, not written)")
        else:
            path.write_text(json.dumps(firm, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")

    if not args.dry_run:
        print("\nRun scripts/score.py to recompute.")
    return rc


if __name__ == "__main__":
    sys.exit(main())
