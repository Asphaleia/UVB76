"""SEO metadata map and build-time checks for the v2 archive.

The map below is the single source of truth for the <title>, meta description
and H1 of every page.  The strings follow ``06-seo-keywords.csv`` and the page
inventory in ``03-ia-content.md``; counts are injected at build time so a title
can never claim a number the data does not contain.

The section templates own the visual page head.  :func:`apply_h1` replaces only
the text node of the single ``<h1>`` they render, so the heading a crawler sees
is the SEO heading while the template markup and classes stay untouched.  This
keeps the one-owner-per-file rule intact: ``build.py`` remains the only writer
of HTML.
"""

from __future__ import annotations

import html
import json
import re
from typing import Any

SITE_NAME = "UVB-76 Archive"
OG_LOCALE = "en_GB"
OG_IMAGE_WIDTH = 1200
OG_IMAGE_HEIGHT = 630

# ---------------------------------------------------------------------------
# Titles, descriptions and H1s
# ---------------------------------------------------------------------------

TITLES: dict[str, str] = {
    "home": "UVB-76, the Buzzer: a sourced archive of 4625 kHz",
    "archive": "Archive — {messages} messages · UVB-76",
    "code-words": "Code words — {code_words} words heard on 4625 kHz",
    "station": "The station — UVB-76 on 4625 kHz",
    "sites": "Transmitter sites — where UVB-76 transmits",
    "signals": "Signals — {signals} types heard on 4625 kHz",
    "data": "Data — CSV, JSON and the data dictionary",
    "about": "About this archive — UVB-76",
    "methodology": "Methodology — how the archive is built",
    "sources": "Sources — the UVB-76 bibliography",
    "verification": "Verification — build checks and limits",
    "faq": "Questions about UVB-76",
    "glossary": "Glossary — UVB-76 terms",
    "year": "UVB-76 messages from {year}",
    "404": "Page not found — UVB-76 Archive",
}

DESCRIPTIONS: dict[str, str] = {
    "home": (
        "A sourced archive of Russia's UVB-76 (“The Buzzer”) on 4625 kHz: "
        "{messages} logged voice messages, {code_words} code words and "
        "{signals} signal types, 1997–2026."
    ),
    "archive": (
        "Every logged UVB-76 voice message, {first_long} to {last_long}: UTC time, "
        "callsign, Russian transcript, English translation, confidence and source."
    ),
    "code-words": (
        "Every code word logged on UVB-76 — {code_words} words in Cyrillic and Latin, "
        "with first and last transmission, occurrence count and links to each message."
    ),
    "station": (
        "UVB-76 is a Russian military HF station on 4625 kHz that buzzes around the clock "
        "and sometimes reads coded messages in Russian. What is known and what is not."
    ),
    "sites": (
        "Four places have been named as UVB-76's transmitter site. One has physical "
        "evidence; the rest are bearings and reports, none officially confirmed."
    ),
    "signals": (
        "{signals} distinct things heard on or near 4625 kHz — marker variants, Monolith and "
        "Uzor voice, faults, pirates and harmonics — each with dates and evidence."
    ),
    "data": (
        "{datasets} CSV datasets — {messages} messages, {observations} observations, "
        "{code_words} code words — with row counts, column dictionary, licence and citation. "
        "Free download."
    ),
    "about": (
        "Who maintains this archive, what it is and is not, how it is licensed, how to report "
        "a correction and how to cite the dataset in your own work."
    ),
    "methodology": (
        "Where every row comes from, how duplicates are merged, what “confirmed” means here, "
        "and where coverage is thin. The full method, including its gaps."
    ),
    "sources": (
        "Every source behind the archive, grouped by family — Priyom, ENIGMA 2000, Numbers & "
        "Oddities, Telegram monitoring, press — with what each supplied."
    ),
    "verification": (
        "The build's consistency checks for counts, dates, unique IDs, links and encoding, "
        "what they do not establish, and how to reproduce the site."
    ),
    "faq": (
        "Is UVB-76 the Dead Hand? Can the messages be decoded? Why 4625 kHz? Direct answers to "
        "the questions people ask, each linked to its evidence and limits."
    ),
    "glossary": (
        "The vocabulary of UVB-76 monitoring — marker, Monolith, Uzor, Komanda, side callsign, "
        "channel separation — defined once, with examples and dates."
    ),
    "year": (
        "Every UVB-76 message logged in {year} — {count} in all — with UTC time, callsign, "
        "Russian transcript, English translation, confidence and the source for every row."
    ),
    "404": (
        "That page is not part of the UVB-76 archive. Start from the message log, the station "
        "profile, the transmitter sites, the code words or the data."
    ),
}

YEAR_DESCRIPTIONS: dict[int, str] = {
    2026: (
        "All {count} UVB-76 messages logged in 2026 with dates, callsigns, transcripts and "
        "sources, including the 14 March marker change and the December traffic."
    ),
    2025: (
        "UVB-76 messages logged in 2025, with transcripts and sources — and an explicit note "
        "on how much of the year's reported traffic this archive actually holds."
    ),
    2024: (
        "All {count} UVB-76 messages logged in 2024, including the 24-message day of "
        "11 December 2024, with transcripts, translations, confidence and sources."
    ),
    2023: (
        "All {count} UVB-76 messages logged in 2023, with UTC time, callsign, Russian "
        "transcript, English translation, confidence and the source for every row."
    ),
}

# The visible heading.  Home keeps the wordmark "UVB-76"; the adjacent
# "THE BUZZER" line completes the phrase without duplicating it inside the h1.
H1S: dict[str, str] = {
    "home": "UVB-76",
    "archive": "The message log",
    "code-words": "Code-word lexicon",
    "station": "What UVB-76 is",
    "sites": "Transmitter sites",
    "signals": "Signals",
    "data": "Data",
    "about": "About this archive",
    "methodology": "Methodology",
    "sources": "Sources",
    "verification": "Verification",
    "faq": "Questions",
    "glossary": "Glossary",
    "year": "UVB-76 in {year}",
    "404": "No such record",
}


def page_meta(
    page_id: str,
    values: dict[str, str],
    *,
    year: int | None = None,
    count: int | None = None,
) -> dict[str, str]:
    """Render the SEO title, description and H1 for one page."""
    context = dict(values)
    context["year"] = str(year) if year is not None else ""
    context["count"] = f"{count:,}" if count is not None else ""

    description = DESCRIPTIONS[page_id]
    if page_id == "year":
        description = YEAR_DESCRIPTIONS.get(year or 0, DESCRIPTIONS["year"])

    return {
        "title": TITLES[page_id].format(**context),
        "description": description.format(**context),
        "h1": H1S[page_id].format(**context),
    }


# ---------------------------------------------------------------------------
# H1 application
# ---------------------------------------------------------------------------

_H1_RE = re.compile(r"(<h1\b[^>]*>)(.*?)(</h1>)", re.S)


def apply_h1(page_html: str, heading: str) -> str:
    """Replace the text of the page's single <h1>, leaving the markup alone."""
    matches = _H1_RE.findall(page_html)
    if len(matches) != 1:
        raise ValueError(f"expected exactly one <h1>, found {len(matches)}")
    return _H1_RE.sub(
        lambda match: f"{match.group(1)}{html.escape(heading)}{match.group(3)}",
        page_html,
        count=1,
    )


# ---------------------------------------------------------------------------
# Build-time audit
# ---------------------------------------------------------------------------

_TITLE_RE = re.compile(r"<title>(.*?)</title>", re.S)
_DESC_RE = re.compile(r'<meta name="description" content="([^"]*)"')
_CANON_RE = re.compile(r'<link rel="canonical" href="([^"]+)">')
_H1_TEXT_RE = re.compile(r"<h1\b[^>]*>(.*?)</h1>", re.S)
_OG_RE = re.compile(r'<meta property="(og:[^"]+)" content="([^"]*)"')
_TW_RE = re.compile(r'<meta name="(twitter:[^"]+)" content="([^"]*)"')
_LD_RE = re.compile(r'<script type="application/ld\+json">(.*?)</script>', re.S)
_ABSOLUTE_KEYS = {"@id", "url", "item", "contentUrl", "logo", "mainEntityOfPage"}


def _walk_jsonld(node: Any, site_url: str, problems: list[str], path: str = "$") -> None:
    if isinstance(node, dict):
        for key, value in node.items():
            if key in {"aggregateRating", "review", "ratingValue", "reviewCount"}:
                problems.append(f"JSON-LD contains forbidden {key} at {path}")
            if key in _ABSOLUTE_KEYS and isinstance(value, str) and not value.startswith(site_url):
                problems.append(f"JSON-LD {key} is not absolute: {value!r} at {path}")
            _walk_jsonld(value, site_url, problems, f"{path}.{key}")
    elif isinstance(node, list):
        for index, value in enumerate(node):
            _walk_jsonld(value, site_url, problems, f"{path}[{index}]")


def audit(
    rendered: dict[str, str],
    pages: list[dict[str, Any]],
    config: dict[str, Any],
    sitemap_locs: list[str],
) -> dict[str, Any]:
    """Check every rendered page's metadata and return coverage statistics.

    Raises ``ValueError`` with every problem found; the caller turns that into a
    failed build so a bad title or a missing canonical cannot ship.
    """
    site_url = config["site_url"].rstrip("/")
    problems: list[str] = []
    titles: dict[str, str] = {}
    descriptions: dict[str, str] = {}
    canonicals: dict[str, str] = {}
    counts = toggles = {"og": 0, "twitter": 0, "canonical": 0, "jsonld": 0, "h1": 0}
    description_lengths: list[int] = []

    for page in pages:
        out = page["out"]
        text = rendered.get(out)
        if text is None:
            problems.append(f"{out}: no rendered output")
            continue

        title_match = _TITLE_RE.search(text)
        title = html.unescape(title_match.group(1)).strip() if title_match else ""
        if not title:
            problems.append(f"{out}: missing <title>")
        elif len(title) > 60:
            problems.append(f"{out}: title is {len(title)} characters (max 60)")
        if title in titles:
            problems.append(f"{out}: duplicate title with {titles[title]}")
        titles[title] = out

        desc_match = _DESC_RE.search(text)
        desc = html.unescape(desc_match.group(1)).strip() if desc_match else ""
        if not desc:
            problems.append(f"{out}: missing meta description")
        else:
            description_lengths.append(len(desc))
            if not 140 <= len(desc) <= 158:
                problems.append(f"{out}: description is {len(desc)} characters (want 140–158)")
        if desc in descriptions:
            problems.append(f"{out}: duplicate description with {descriptions[desc]}")
        descriptions[desc] = out

        canon_match = _CANON_RE.search(text)
        canonical = canon_match.group(1) if canon_match else None
        if page.get("no_canonical"):
            if canonical:
                problems.append(f"{out}: canonical present but page is noindex")
        else:
            expected = site_url + page["url"]
            if canonical != expected:
                problems.append(f"{out}: canonical {canonical!r} != {expected!r}")
            else:
                counts["canonical"] += 1
            if canonical:
                if canonical in canonicals:
                    problems.append(f"{out}: duplicate canonical with {canonicals[canonical]}")
                canonicals[canonical] = out

        h1s = _H1_TEXT_RE.findall(text)
        if len(h1s) != 1:
            problems.append(f"{out}: {len(h1s)} <h1> elements (want 1)")
        else:
            heading = html.unescape(re.sub(r"<[^>]+>", "", h1s[0])).strip()
            if heading != page["h1"]:
                problems.append(f"{out}: h1 {heading!r} != {page['h1']!r}")
            else:
                counts["h1"] += 1

        og = dict(_OG_RE.findall(text))
        tw = dict(_TW_RE.findall(text))
        if og:
            counts["og"] += 1
        else:
            problems.append(f"{out}: no Open Graph tags")
        if tw:
            counts["twitter"] += 1
        else:
            problems.append(f"{out}: no Twitter tags")
        og_url = html.unescape(og.get("og:url", ""))
        expected_og_url = canonical or (site_url + page["url"])
        if og_url != expected_og_url:
            problems.append(f"{out}: og:url {og_url!r} != {expected_og_url!r}")
        if not html.unescape(og.get("og:image", "")).startswith(site_url):
            problems.append(f"{out}: og:image is not an absolute site URL")
        if html.unescape(tw.get("twitter:card", "")) != "summary_large_image":
            problems.append(f"{out}: twitter:card is not summary_large_image")
        if html.unescape(tw.get("twitter:image", "")) != html.unescape(og.get("og:image", "")):
            problems.append(f"{out}: twitter:image does not match og:image")

        ld_blocks = _LD_RE.findall(text)
        if len(ld_blocks) != 1:
            problems.append(f"{out}: {len(ld_blocks)} JSON-LD blocks (want 1)")
        else:
            try:
                data = json.loads(ld_blocks[0])
            except json.JSONDecodeError as error:
                problems.append(f"{out}: JSON-LD does not parse: {error}")
            else:
                counts["jsonld"] += 1
                if data.get("@context") != "https://schema.org":
                    problems.append(f"{out}: JSON-LD @context is not https://schema.org")
                graph = data.get("@graph")
                types = {node.get("@type") for node in graph or [] if isinstance(node, dict)}
                if page["id"] == "home":
                    if not {"WebSite", "Organization"} <= types:
                        problems.append(f"{out}: home JSON-LD lacks WebSite + Organization")
                if page.get("breadcrumbs") and "BreadcrumbList" not in types:
                    problems.append(f"{out}: subpage JSON-LD lacks BreadcrumbList")
                if page["id"] == "data" and "Dataset" not in types:
                    problems.append(f"{out}: data JSON-LD lacks Dataset")
                if page["id"] == "faq" and "FAQPage" not in types:
                    problems.append(f"{out}: FAQ JSON-LD lacks FAQPage")
                _walk_jsonld(data, site_url, problems, out)

    expected_locs = [site_url + page["url"] for page in pages if not page.get("no_canonical")]
    if sitemap_locs != expected_locs:
        extra = sorted(set(sitemap_locs) - set(expected_locs))
        missing = sorted(set(expected_locs) - set(sitemap_locs))
        problems.append(f"sitemap does not match canonical pages; extra={extra} missing={missing}")
    if len(sitemap_locs) != len(set(sitemap_locs)):
        problems.append("sitemap contains duplicate <loc> values")

    if problems:
        raise ValueError("\n".join(problems))

    return {
        "pages": len(pages),
        "indexable": len(expected_locs),
        "unique_titles": len(titles),
        "unique_descriptions": len(descriptions),
        "min_description": min(description_lengths) if description_lengths else 0,
        "max_description": max(description_lengths) if description_lengths else 0,
        **{f"with_{key}": value for key, value in counts.items()},
    }


def audit_llms(rendered_pages: list[dict[str, Any]], config: dict[str, Any], llms_text: str) -> None:
    """Every indexable page URL must appear in llms.txt (the agent-facing index)."""
    site_url = config["site_url"].rstrip("/")
    missing = [
        site_url + page["url"]
        for page in rendered_pages
        if not page.get("no_canonical") and site_url + page["url"] not in llms_text
    ]
    if missing:
        raise ValueError("llms.txt is missing: " + ", ".join(missing))
