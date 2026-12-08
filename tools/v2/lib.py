"""Shared loaders, formatters and build helpers for the v2 UVB-76 archive.

Everything here is deterministic: no clock reads, no unordered iteration in
output, UTF-8 in and out.  The module is deliberately stdlib + Jinja only so the
site can be rebuilt on any Python 3.10+ machine.
"""

from __future__ import annotations

import csv
import json
import re
import unicodedata
from datetime import date
from pathlib import Path
from typing import Any, Iterable

ROOT = Path(__file__).resolve().parents[2]
DATA_DIR = ROOT / "data"
V2_DIR = ROOT / "tools" / "v2"

CYR_TO_LAT = {
    "а": "a", "б": "b", "в": "v", "г": "g", "д": "d", "е": "e", "ё": "e",
    "ж": "zh", "з": "z", "и": "i", "й": "j", "к": "k", "л": "l", "м": "m",
    "н": "n", "о": "o", "п": "p", "р": "r", "с": "s", "т": "t", "у": "u",
    "ф": "f", "х": "kh", "ц": "ts", "ч": "ch", "ш": "sh", "щ": "shch",
    "ъ": "", "ы": "y", "ь": "", "э": "e", "ю": "yu", "я": "ya",
}

MONTHS = (
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December",
)
MONTHS_SHORT = ("Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec")


# --------------------------------------------------------------------------
# CSV
# --------------------------------------------------------------------------

def read_csv(filename: str) -> list[dict[str, str]]:
    path = DATA_DIR / filename
    with path.open("r", encoding="utf-8", newline="") as handle:
        return list(csv.DictReader(handle))


def load_archive() -> dict[str, Any]:
    """Load every canonical CSV once and return a tidy bundle."""
    messages = read_csv("voice_messages_all.csv")
    observations = read_csv("observations_all.csv")
    code_words = read_csv("code_words.csv")
    signals = read_csv("signals.csv")
    events = read_csv("priyom_station_events.csv")
    split_files = {
        "voice_messages_priyom.csv": read_csv("voice_messages_priyom.csv"),
        "voice_messages_supplemental.csv": read_csv("voice_messages_supplemental.csv"),
        "voice_messages_recent.csv": read_csv("voice_messages_recent.csv"),
    }
    messages.sort(key=lambda r: (r["date"], r.get("time_utc") or "00:00", r["message_id"]))
    observations.sort(key=lambda r: (r["date"], r.get("time_utc") or "00:00", r["obs_id"]))
    events.sort(key=lambda r: (r["date"], r.get("time_utc") or "00:00"))
    return {
        "messages": messages,
        "observations": observations,
        "code_words": code_words,
        "signals": signals,
        "events": events,
        "split_files": split_files,
    }


# --------------------------------------------------------------------------
# Text folding / transliteration
# --------------------------------------------------------------------------

def has_cyrillic(value: str | None) -> bool:
    return any("\u0400" <= ch <= "\u04ff" for ch in (value or ""))


def fold(value: str | None) -> str:
    """Case-, accent- and script-insensitive fold used by the search index."""
    text = unicodedata.normalize("NFKD", str(value or ""))
    text = "".join(ch for ch in text if not unicodedata.combining(ch)).lower()
    out: list[str] = []
    for ch in text:
        if ch in CYR_TO_LAT:
            out.append(CYR_TO_LAT[ch])
        elif re.match(r"[a-z0-9\s']", ch):
            out.append(ch)
        else:
            out.append(" ")
    return re.sub(r"\s+", " ", "".join(out)).strip()


def translit(value: str | None) -> str:
    text = "".join(CYR_TO_LAT.get(ch, ch) for ch in (value or ""))
    return re.sub(r"\s+", " ", text).strip()


def slugify(value: str) -> str:
    text = fold(value)
    return re.sub(r"[^a-z0-9]+", "-", text).strip("-")


# --------------------------------------------------------------------------
# Dates and numbers
# --------------------------------------------------------------------------

def parse_iso(value: str | None) -> date | None:
    if not value:
        return None
    try:
        return date.fromisoformat(value[:10])
    except ValueError:
        return None


def fmt_date_long(value: str | None) -> str:
    parsed = parse_iso(value)
    if not parsed:
        return value or ""
    return f"{parsed.day} {MONTHS[parsed.month - 1]} {parsed.year}"


def fmt_date_short(value: str | None) -> str:
    parsed = parse_iso(value)
    if not parsed:
        return value or ""
    return f"{parsed.day:02d} {MONTHS_SHORT[parsed.month - 1]} {parsed.year}"


def fmt_date_utc(value: str | None, time_utc: str | None) -> str:
    base = fmt_date_short(value)
    return f"{base} · {time_utc} UTC" if time_utc else base


def fmt_time(value: str | None) -> str:
    return f"{value} UTC" if value else "—"


def num(value: int | str | None) -> str:
    if value is None or value == "":
        return ""
    try:
        return f"{int(value):,}"
    except (TypeError, ValueError):
        return str(value)


def month_name(index: int, short: bool = False) -> str:
    return (MONTHS_SHORT if short else MONTHS)[index % 12]


def year_of(value: str | None) -> int | None:
    try:
        return int((value or "")[:4])
    except ValueError:
        return None


def year_fraction(value: str | None) -> float:
    parsed = parse_iso(value)
    if not parsed:
        return 0.0
    return parsed.year + (parsed.timetuple().tm_yday - 1) / 365.25


def era_for(value: str | None, eras: Iterable[dict[str, Any]]) -> str:
    parsed = parse_iso(value)
    if not parsed:
        return "unknown"
    for era in eras:
        start = parse_iso(era.get("start"))
        end = parse_iso(era.get("end")) if era.get("end") else None
        if start and parsed < start:
            continue
        if end and parsed >= end:
            continue
        return era["name"]
    return "unknown"


# --------------------------------------------------------------------------
# Presentation helpers
# --------------------------------------------------------------------------

def confidence_label(value: str | None) -> str:
    return {"confirmed": "Confirmed", "reported": "Reported", "unverified": "Unverified"}.get(
        (value or "").lower(), "Unreported"
    )


def confidence_class(value: str | None) -> str:
    return {
        "confirmed": "ev--confirmed",
        "reported": "ev--reported",
        "unverified": "ev--unverified",
    }.get((value or "").lower(), "ev--unverified")


def domain(url: str | None) -> str:
    value = (url or "").strip()
    if not value:
        return ""
    match = re.match(r"^[a-z]+://([^/]+)", value, re.I)
    host = match.group(1) if match else value.split("/")[0]
    return host.lower().removeprefix("www.")


def truncate_text(value: str | None, limit: int = 120) -> str:
    text = re.sub(r"\s+", " ", (value or "")).strip()
    if len(text) <= limit:
        return text
    cut = text[:limit].rsplit(" ", 1)[0]
    return cut.rstrip(" ,;:.") + " …"


def first_sentence(value: str | None) -> str:
    text = re.sub(r"\s+", " ", (value or "")).strip()
    match = re.match(r"(.+?[.!?])(?:\s|$)", text)
    return (match.group(1) if match else text).strip()


def iso_or_none(value: str | None) -> str | None:
    value = (value or "").strip()
    return value or None


# --------------------------------------------------------------------------
# JSON / JavaScript payloads
# --------------------------------------------------------------------------

def json_compact(value: Any) -> str:
    return json.dumps(value, ensure_ascii=False, separators=(",", ":"), sort_keys=False)


def json_for_js(value: Any) -> str:
    """JSON safe to drop into a classic script, including U+2028/2029 and </."""
    text = json_compact(value)
    return (
        text.replace("\u2028", "\\u2028")
        .replace("\u2029", "\\u2029")
        .replace("</", "<\\/")
    )


def js_payload(name: str, value: Any) -> str:
    return (
        "/* generated by tools/v2/build.py — do not edit */\n"
        "window.UVB = window.UVB || {};\n"
        "UVB.data = UVB.data || {};\n"
        f"UVB.data.{name} = {json_for_js(value)};\n"
    )


# --------------------------------------------------------------------------
# Aggregates
# --------------------------------------------------------------------------

def _facet(rows: Iterable[dict[str, str]], key: str) -> list[dict[str, Any]]:
    counts: dict[str, int] = {}
    for row in rows:
        value = (row.get(key) or "").strip()
        if not value:
            continue
        counts[value] = counts.get(value, 0) + 1
    ordered = sorted(counts.items(), key=lambda item: (-item[1], item[0].lower()))
    return [{"value": value, "count": count} for value, count in ordered]


def build_facets(bundle: dict[str, Any]) -> dict[str, Any]:
    messages = bundle["messages"]
    return {
        "group": _facet(messages, "callsign_group"),
        "type": _facet(messages, "message_type"),
        "confidence": _facet(messages, "confidence"),
        "layer": _facet(messages, "source_layer"),
    }


def source_urls(bundle: dict[str, Any]) -> list[str]:
    urls: set[str] = set()
    for row in bundle["messages"]:
        if row.get("source_url"):
            urls.add(row["source_url"].strip())
    for row in bundle["observations"]:
        if row.get("source_url"):
            urls.add(row["source_url"].strip())
    for row in bundle["code_words"]:
        if row.get("example_source_url"):
            urls.add(row["example_source_url"].strip())
    for row in bundle["signals"]:
        if row.get("source_url"):
            urls.add(row["source_url"].strip())
    for row in bundle["events"]:
        if row.get("source_url"):
            urls.add(row["source_url"].strip())
    return sorted(urls)


def build_counts(bundle: dict[str, Any]) -> dict[str, int]:
    messages = bundle["messages"]
    return {
        "messages": len(messages),
        "voice": sum(1 for row in messages if row.get("message_type") == "voice message"),
        "observations": len(bundle["observations"]),
        "codeWords": len(bundle["code_words"]),
        "codeWordOccurrences": sum(int(row.get("occurrences") or 0) for row in bundle["code_words"]),
        "signals": len(bundle["signals"]),
        "stationEvents": len(bundle["events"]),
        "sourceUrls": len(source_urls(bundle)),
        "translations": sum(1 for row in messages if (row.get("translation_en") or "").strip()),
        "cyrillic": sum(1 for row in messages if has_cyrillic(row.get("transcript"))),
        "merged": sum(1 for row in messages if "MERGED SOURCE" in (row.get("notes") or "")),
        "confirmed": sum(1 for row in messages if row.get("confidence") == "confirmed"),
        "reported": sum(1 for row in messages if row.get("confidence") == "reported"),
        "unverified": sum(1 for row in messages if row.get("confidence") == "unverified"),
    }


def build_year_summaries(bundle: dict[str, Any]) -> list[dict[str, Any]]:
    messages_by_year: dict[int, list[dict[str, str]]] = {}
    obs_by_year: dict[int, int] = {}
    for row in bundle["messages"]:
        year = year_of(row["date"])
        if year:
            messages_by_year.setdefault(year, []).append(row)
    for row in bundle["observations"]:
        year = year_of(row["date"])
        if year:
            obs_by_year[year] = obs_by_year.get(year, 0) + 1

    summaries: list[dict[str, Any]] = []
    for year in range(1994, 2027):
        rows = messages_by_year.get(year, [])
        months: dict[int, int] = {}
        for row in rows:
            try:
                month = int(row["date"][5:7]) - 1
            except (ValueError, IndexError):
                continue
            months[month] = months.get(month, 0) + 1
        busiest = max(months.items(), key=lambda item: (item[1], -item[0])) if months else None
        summaries.append(
            {
                "year": year,
                "messages": len(rows),
                "observations": obs_by_year.get(year, 0),
                "first": rows[0]["date"] if rows else None,
                "last": rows[-1]["date"] if rows else None,
                "busiest_month": month_name(busiest[0]) if busiest else None,
                "busiest_month_count": busiest[1] if busiest else 0,
                "confirmed": sum(1 for row in rows if row.get("confidence") == "confirmed"),
                "has_messages": bool(rows),
            }
        )
    return summaries


def build_summary(bundle: dict[str, Any], eras: list[dict[str, Any]], totals: dict[str, int]) -> dict[str, Any]:
    monthly: dict[tuple[int, int], list[int]] = {}
    for row in bundle["messages"]:
        year = year_of(row["date"])
        if not year:
            continue
        month = int(row["date"][5:7]) - 1
        key = (year, month)
        monthly.setdefault(key, [0, 0])[0] += 1
    for row in bundle["observations"]:
        year = year_of(row["date"])
        if not year:
            continue
        month = int(row["date"][5:7]) - 1
        key = (year, month)
        monthly.setdefault(key, [0, 0])[1] += 1

    months = [[year, month, counts[0], counts[1]] for (year, month), counts in sorted(monthly.items())]
    year_summaries = build_year_summaries(bundle)
    years = [
        {"year": item["year"], "messages": item["messages"], "observations": item["observations"]}
        for item in year_summaries
        if item["year"] >= 1994
    ]

    by_group = {facet["value"]: facet["count"] for facet in build_facets(bundle)["group"]}
    era_payload = []
    for era in eras:
        era_payload.append(
            {
                "name": era["name"],
                "label": era["label"],
                "start": era["start"],
                "end": era["end"],
                "start_year": round(year_fraction(era["start"]), 3) if era.get("start") else 1997.0,
                "end_year": round(year_fraction(era["end"]), 3) if era.get("end") else 2027.0,
                "messages": by_group.get(era["name"], 0),
                "current": bool(era.get("current")),
            }
        )

    max_messages = max((item["messages"] for item in years), default=0)
    max_observations = max((item["observations"] for item in years), default=0)
    return {
        "months": months,
        "years": years,
        "eras": era_payload,
        "max": {"messages": max_messages, "observations": max_observations},
        "totals": {
            "messages": totals["messages"],
            "observations": totals["observations"],
            "codeWords": totals["codeWords"],
            "signals": totals["signals"],
        },
    }


# --------------------------------------------------------------------------
# Server-rendered annual chart fallback
# --------------------------------------------------------------------------

def annual_chart_svg(year_summaries: list[dict[str, Any]], eras: list[dict[str, Any]]) -> str:
    width, height = 1200, 300
    left, right, top = 48, 14, 14
    plot_h, baseline = 196, 210
    all_years = list(range(1994, 2027))
    values = {item["year"]: item for item in year_summaries}
    busiest = max(year_summaries, key=lambda item: item["messages"])
    max_value = max(400, max((item["messages"] for item in year_summaries), default=0))
    plot_w = width - left - right
    pitch = plot_w / len(all_years)

    def x_for(year: float) -> float:
        return left + (year - 1994) * pitch

    parts: list[str] = []
    parts.append(
        f'<svg class="chart-svg" viewBox="0 0 {width} {height}" role="img" '
        'aria-labelledby="chart-title chart-desc" preserveAspectRatio="xMidYMid meet" '
        'shape-rendering="crispEdges">'
    )
    parts.append('<title id="chart-title">Archived messages per year, 1994 to 2026</title>')
    parts.append(
        '<desc id="chart-desc">A bar for each year. 1994 to 1996 have no archived messages and '
        'are drawn as zero ticks; the record begins with one message in 1997 and is thin until 2010. '
        f'{busiest["year"]} is the busiest year with {busiest["messages"]} messages.</desc>'
    )

    for tick in (0, 100, 200, 300, 400):
        y = baseline - (tick / max_value) * plot_h
        cls = "chart-gridline" if tick else "chart-baseline"
        parts.append(f'<line class="{cls}" x1="{left}" y1="{y:.2f}" x2="{width - right}" y2="{y:.2f}"/>')
        parts.append(
            f'<text class="chart-axis" x="{left - 8}" y="{y + 3.5:.2f}" text-anchor="end">{tick}</text>'
        )

    label_years = {1994, 2000, 2005, 2010, 2015, 2020, 2026}
    for year in all_years:
        item = values.get(year, {})
        count = int(item.get("messages") or 0)
        x = x_for(year)
        bar_w = min(20, pitch * 0.56)
        if count:
            bar_h = (count / max_value) * plot_h
            y = baseline - bar_h
            parts.append(
                f'<g class="chart-col"><title>{year}: {count} message{"s" if count != 1 else ""}</title>'
                f'<rect class="chart-bar" x="{x + (pitch - bar_w) / 2:.2f}" y="{y:.2f}" '
                f'width="{bar_w:.2f}" height="{bar_h:.2f}" style="--i:{year - 1994}"/></g>'
            )
        else:
            parts.append(
                f'<g class="chart-col"><title>{year}: no archived messages</title>'
                f'<rect class="chart-zero" x="{x + (pitch - bar_w) / 2:.2f}" y="{baseline - 1}" '
                f'width="{bar_w:.2f}" height="1"/></g>'
            )
        if year in label_years:
            parts.append(
                f'<text class="chart-year" x="{x + pitch / 2:.2f}" y="{baseline + 18}" '
                f'text-anchor="middle">{year}</text>'
            )

    rail_y = 248
    parts.append(f'<line class="chart-era-rule" x1="{left}" y1="{rail_y}" x2="{width - right}" y2="{rail_y}"/>')
    for era in eras:
        start = parse_iso(era.get("start") or "1997-12-24")
        end = parse_iso(era.get("end"))
        if not start:
            continue
        start_year = start.year + (start.timetuple().tm_yday - 1) / 365.25
        end_year = (end.year + (end.timetuple().tm_yday - 1) / 365.25) if end else 2027.0
        x1 = x_for(start_year)
        x2 = x_for(min(end_year, 2027.0))
        width_seg = max(2.0, x2 - x1)
        cls = "chart-era-current" if era.get("current") else "chart-era"
        parts.append(
            f'<rect class="{cls}" x="{x1:.2f}" y="{rail_y + 4}" width="{width_seg:.2f}" height="4"/>'
        )
        label = era["name"]
        parts.append(
            f'<text class="chart-era-label" x="{x1 + 2:.2f}" y="{rail_y + 22}">{label}</text>'
        )

    parts.append("</svg>")
    return "".join(parts)
