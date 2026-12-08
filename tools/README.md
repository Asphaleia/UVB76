# tools/

Build tooling for the UVB-76 archive. The v2 builder is the only supported path; nothing here writes to `data/`.

## Quick start

```bash
python -m pip install -r tools/requirements.txt
python tools/v2/build.py           # render pages, data, CSS, sitemap, feed
python tools/v2/build.py --check   # render in memory and compare bytes
python -m http.server 8000         # inspect the result
```

Run from the repository root. Python 3.10+ with Jinja2.

## Layout

| Path | Purpose |
|---|---|
| `tools/site_config.json` | Site URL, repo URL, version, coverage dates and navigation. |
| `tools/v2/build.py` | Main builder: reads the CSVs, renders every page, writes the data payloads and CSS bundle, regenerates the sitemap, feed and legacy stubs. |
| `tools/v2/lib.py` | CSV loading, date/text helpers, aggregates and deterministic data-payload serialization. |
| `tools/v2/content.py` | Editorial constants: callsign eras, turning points, site claims, signal families and page copy. |
| `tools/v2/seo.py` | Per-page titles, descriptions, canonicals and structured data; also the build-time metadata audit. |
| `tools/v2/templates/` | Jinja templates for the shell, pages and partials. |
| `assets/v2/css/` | Layered CSS source; `build.py` concatenates the files in numeric order. |
| `assets/v2/js/` | Classic deferred JavaScript: shell, search, chart, explorer, lexicon. |
| `data/*.csv` | The published datasets. The build reads them and never rewrites them. |

## Build model

- **Deterministic.** No clock reads; `tools/site_config.json` supplies the build date and the build ID is a hash of the CSS, JS and data payloads. `--check` compares the rendered bytes with the committed files.
- **Self-contained.** Fonts are local WOFF2; there are no CDN, analytics or external requests at runtime.
- **Data-driven.** Counts and page metadata come from the CSVs. Do not hardcode a total in a template.
- **Pages are committed.** GitHub Pages serves the generated HTML at the repository root; a push must include the rebuilt pages.

## Adding a page

1. Add the template under `tools/v2/templates/`.
2. Register the route and metadata in `tools/v2/build.py` (and `tools/v2/seo.py` if it needs a custom title or description).
3. Add the template to the navigation in `tools/site_config.json` if it belongs there.
4. Run `python tools/v2/build.py && python tools/v2/build.py --check`.
5. Commit the template and every regenerated page.
