# Contributing

Corrections with a source are the most useful thing you can send. This archive is a compilation of other people's monitoring; the bar for changing a row is a published source, not a recollection.

## What is welcome

- **A correction to a transcript, date, time or callsign**, with the source URL and, where possible, the exact wording as published.
- **A message this archive is missing**, with date, UTC time, transcript as logged, and a source URL.
- **A cited disagreement** — a second source that reads the same transmission differently. These are added to `notes`, not used to overwrite the primary reading.
- **A broken link**, with a working replacement or an archive.org snapshot of the same page.
- **A bug in the build or the site.**
- **A documentation fix** — typos, unclear method, a missing definition.

## What is not

- **Rewriting a transcript "correctly."** OCR errors, uncertain characters and Latin/Cyrillic variants are preserved on purpose. A correction needs a source that prints it differently.
- **Decoding claims.** No public key or codebook exists. A word does not "mean" an attack because a tabloid says so.
- **New site names or purpose theories** without a published source.
- **Bulk re-scrapes** that replace existing rows. The merge is frozen; a re-scrape is a new layer, not a rewrite.
- **Third-party page text, PDFs or screenshots.** They are not redistributed here (see [`NOTICE.md`](NOTICE.md)).

## How to send a correction

Open an issue with:

1. The `message_id` (e.g. `UVB-2844`) or `obs_id`.
2. The field and the current value.
3. The proposed value.
4. The source URL and a quotation of the relevant line.
5. The access date, if the page is live.

For a batch (more than about ten rows), attach a CSV with `message_id` plus the changed fields, and say where each row came from.

## Local build

```bash
python -m pip install -r tools/requirements.txt
python tools/v2/build.py
python tools/v2/build.py --check
```

The build reads `data/*.csv`, `tools/v2/templates/` and `tools/site_config.json`; it writes the generated pages, `assets/v2/data/`, `sitemap.xml` and `feed.xml`. `--check` compares the rendered bytes with the committed files.

## Data rules

If a pull request changes a CSV:

- Do not edit `data/voice_messages_all.csv` by hand to "fix" a transcript. Add the correction to the source layer or supply a new row with provenance.
- Keep `message_id` stable. New messages are appended with the next free ID after the date sort; existing IDs are never reused.
- `source_url` must not be blank.
- Dates are `YYYY-MM-DD`, times `HH:MM`, both UTC.
- `notes` uses ` | ` between clauses and ` || ` before a `MERGED SOURCE:` block.
- Run `python tools/v2/build.py --check` before opening the PR.

## Style

- Dates `YYYY-MM-DD`; times `HH:MM UTC`; `MSK` only when quoting a source.
- "UVB-76" for the popular name, "UZB-76" for the callsign; say which you mean.
- "confirmed" only in the archive's defined sense (multiple independent monitors).
- Prefer plain sentences over adjectives. The station is interesting enough.

## License of contributions

By contributing you agree that data and prose contributions are licensed CC BY-NC-SA 4.0 and code contributions MIT, matching the repository.
