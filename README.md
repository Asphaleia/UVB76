# UVB-76 / “The Buzzer” — archive

A sourced, de-duplicated archive of the Russian military HF station on **4625 kHz**, known in the West as **UVB-76** — a Western rendering of the callsign usually reconstructed as **UZB-76**. The station transmits a continuous buzz and interrupts it, irregularly, with live Russian voice messages.

**3,026 archived messages · 3,130 observations · 2,230 code words · 34 signal types · 1997-12-24 → 2026-12-20**

### [Open the archive →](https://asphaleia.github.io/UVB76/)

[Archive](https://asphaleia.github.io/UVB76/archive/) · [Station](https://asphaleia.github.io/UVB76/station/) · [Sites](https://asphaleia.github.io/UVB76/sites/) · [Signals](https://asphaleia.github.io/UVB76/signals/) · [Data](https://asphaleia.github.io/UVB76/data/) · [About](https://asphaleia.github.io/UVB76/about/)

![UVB-76 archive social card](assets/uvb76-social-card.png)

The site is **dark by default** with a light “paper” alternate. The half-circle control in the header switches themes and remembers the choice in `localStorage`.

## What this is

A shortwave station, almost certainly operated by the Russian armed forces, occupying 4625 kHz continuously. For most of every day it transmits nothing but a channel marker — a short, coarse buzz repeated every few seconds. At irregular intervals the buzz stops and a live Russian voice reads coded groups. Listeners call it “The Buzzer”; Russian listeners call it **Жужжалка** (*Zhuzhzhalka*, “the hummer”).

The best-supported reading is a **district-level military command network** carrying pre-formatted orders to a group of recipients, with the buzz acting as a channel marker. The popular “Dead Hand” / doomsday story is not supported by the technical record: the station has gone silent many times without consequence, and in December 2024 the chair of the State Duma defence committee said it is not part of Perimeter.

The main collective callsigns are **UZB-76** (to 7 September 2010), **MDZhB** (2010-09-07 → 2015-12-28), **ZhUOZ** (2015-12-28 → 2019-03-01), **ANVF** (2019-03-01 → 2020-12-30) and **NZhTI** (2020-12-30 → present). Only **Povarovo** has physical evidence as a transmitter site; Kerro Massiv and Naro-Fominsk rest on monitor triangulation. No site is officially confirmed.

## At a glance

| Metric | Count |
|---|---:|
| Archived messages | **3,026** |
| Voice messages | **3,009** |
| Observations (messages + events) | **3,130** |
| Code words indexed | **2,230** |
| Signal types catalogued | **34** |
| Transmitter-site claims | **8** (1 documented · 3 reported · 4 unverified) |
| Priyom station events | 90 |
| Message coverage | 1997-12-24 → 2026-12-20 |
| Observation coverage | 1994-05-06 → 2026-12-20 |
| Raw message rows merged | 3,124 |
| Duplicate rows merged | **73** |

Counts are computed from the CSVs on every build. **2025: 24 archived of 357 logged (RTVI: 346); 2026: 124 archived of 398 logged posts (to 20 December).** These are selected rows, not station totals. 1998, 2004, 2005, 2007 and 2008 have no messages at all — a source gap, not proof of silence.

## What is in the site

| Route | What it is |
|---|---|
| [`/`](https://asphaleia.github.io/UVB76/) | Home: station identity, search, four ways in, the activity record, latest messages and turning points |
| [`/archive/`](https://asphaleia.github.io/UVB76/archive/) | Searchable archive: one engine over all 3,026 messages, filters, URL state, record drawer |
| [`/archive/YYYY/`](https://asphaleia.github.io/UVB76/archive/2024/) | 25 static year pages — every logged message, no JavaScript required |
| [`/archive/code-words/`](https://asphaleia.github.io/UVB76/archive/code-words/) | 2,230-word lexicon with Latin/Cyrillic folding, A–Z/А–Я index and record links |
| [`/station/`](https://asphaleia.github.io/UVB76/station/) | The station: names, five callsign eras, listening, chronology, purpose evidence and limits |
| [`/sites/`](https://asphaleia.github.io/UVB76/sites/) | Eight transmitter-site claims, evidence grades, coordinate variants and a readable locator |
| [`/signals/`](https://asphaleia.github.io/UVB76/signals/) | 34 signal types in 7 families, with dates, confidence and archive links |
| [`/data/`](https://asphaleia.github.io/UVB76/data/) | Dataset cards, CSV downloads, data dictionary, citation and licence |
| [`/about/`](https://asphaleia.github.io/UVB76/about/) | About the archive, plus [methodology](https://asphaleia.github.io/UVB76/about/methodology/), [sources](https://asphaleia.github.io/UVB76/about/sources/), [FAQ](https://asphaleia.github.io/UVB76/about/faq/) and [glossary](https://asphaleia.github.io/UVB76/about/glossary/) |

![UVB-76 activity chart, dark theme](assets/uvb76-activity.png)

The activity chart uses one shared 2010–2026 year scale: each annual bar sits directly over its month column. The fragmentary 1994–2009 record is shown separately and is not to the same scale. 2025–26 bars are hatched and labelled partial, because those rows are selected, not station totals.

### Search examples

- `BROMAL` — the first well-documented message, 24 December 1997
- `КРОТОВИСТ` or `KROTOVIST` — Cyrillic and Latin fold to the same result
- `"open microphone"` — exact phrase
- `2024-12` — a month
- `era:NZhTI` — the current callsign era
- `conf:confirmed` — rows logged by multiple independent monitors

## Build

The site is a deterministic static build: Python 3, Jinja2, classic deferred JavaScript, self-hosted WOFF2 fonts, and no runtime CDN, analytics or external requests.

```bash
python tools/v2/build.py
python tools/v2/build.py --check
```

`--check` renders every page in memory and compares the output with the committed files.

The old v1 entry points (`log.html`, `about.html`, `data.html`, `sources.html`, `methodology.html`) are generated as instant meta-refresh stubs with `noindex`; the new routes above are canonical.

## Data and method

Every row carries its source URL and one of three confidence labels:

| Label | Rows | Meaning |
|---|---:|---|
| `confirmed` | 181 | Multiple independent monitors logged the transmission |
| `reported` | 2,760 | A single monitoring source logged it |
| `unverified` | 85 | Single or community claim, not cross-checked |

`confirmed` never means government confirmation. Transcripts are reproduced **exactly as logged** — OCR errors, uncertain characters and Latin/Cyrillic variants included. Nothing was corrected or invented; where two sources disagree, both readings are kept.

The merge rules, the 73 duplicate collisions, timezone offsets and callsign-boundary conflicts are documented in [`/about/methodology/`](https://asphaleia.github.io/UVB76/about/methodology/). Source families and what each supplied are in [`/about/sources/`](https://asphaleia.github.io/UVB76/about/sources/).

## Sources

Compiled from published hobbyist monitoring and reference works, cross-checked against press. Access date 2026-12-20.

- **Priyom.org** — the Number Stations Wiki; the primary layer, 2,832 of 3,026 messages. Its content is published under [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/); the Priyom-derived data here is shared under the same licence.
- **ENIGMA 2000** — UK monitoring group; bimonthly newsletter, issues 1–100.
- **Numbers & Oddities** — Ary Boender’s monthly newsletter, 1995 onward.
- **Telegram `@uvb76logs`** — the 2023–2026 log Russian media cite by name.
- **Reddit r/uvb76, UTDX wiki, Sigidwiki, HFUnderground** — cross-checks and context.
- **Press and reference** — Meduza, Wired, BBC, Vice, RTVI, Kubnews, Projectorlan, Wikipedia (EN/DE/RU).

No third-party page text or PDF is redistributed here — see [`NOTICE.md`](NOTICE.md).

## Citation

> UVB-76 Archive contributors. *UVB-76 / “The Buzzer” Archive, 1997–2026*. Version 2.2.0. https://github.com/Asphaleia/UVB76. CC BY-NC-SA 4.0.

Machine-readable metadata: [`CITATION.cff`](CITATION.cff). BibTeX is on the [data page](https://asphaleia.github.io/UVB76/data/).

## License and attribution

- **Data and original prose** — [CC BY-NC-SA 4.0](LICENSE). The Priyom.org layer is published under CC BY-NC-SA 4.0, so the derived data and prose are shared under the same licence: attribution required, non-commercial use only, share-alike.
- **Build and site code** — [MIT](LICENSE-CODE).
- **Third-party material** — not redistributed; press quotations remain their publishers’ terms. See [`NOTICE.md`](NOTICE.md).

Attribution: Priyom.org (Number Stations Wiki) supplied 2,832 of the 3,026 messages and the callsign/site narrative; ENIGMA 2000 and Numbers & Oddities supplied contemporaneous log records; `@uvb76logs` supplied the 2023–2026 layer. Cite the archive **and** the per-row source URL when reusing a transcript.

## Contributing

Corrections with a source are welcome — a message ID, the field, the proposed value, and a URL with the relevant line. Transcripts are not “corrected” without a source that prints them differently. See [`CONTRIBUTING.md`](CONTRIBUTING.md).

## Disclaimer

This is a hobbyist research archive, not an official record. It is not affiliated with the Russian armed forces, Priyom.org, ENIGMA 2000, Numbers & Oddities, Wikipedia or any broadcaster. No Russian government source has confirmed the station’s purpose, callsign structure or transmitter sites; a Duma defence committee chair acknowledged an important function in December 2024. Nothing here should be read as intelligence or official attribution.
