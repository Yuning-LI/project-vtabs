# Instrument Rollout Plan

This document records which Kuailepu instruments are public and why the site does not expose every available instrument.

## Current Public Set

Public song pages currently expose:

- `o12` 12-Hole Ocarina
- `o6` 6-Hole Ocarina
- `r8b` Recorder (Baroque fingering)
- `r8g` Recorder (German fingering)
- `w6` Tin Whistle

The broader raw JSON payloads often also include `none`, `o3`, `a6`, `b6`, `x8`, `x10`, `hx`, `p8`, `h7`, `h9`, `sn`, `ch12`, but these are not public product surfaces by default.

## Product Position

The site is still ocarina-first, with recorder and tin whistle added because they fit western beginner search demand and the current melody-first page format.

Do not expose all Kuailepu instruments just because the raw JSON contains them. That would expand QA, confuse SEO positioning, and make public copy inaccurate.

## Why These Instruments

- `o12`: default product anchor and strongest ocarina search fit.
- `o6`: closest adjacent ocarina path.
- `r8b` / `r8g`: clear western beginner instruments with real search demand.
- `w6`: strong fit for folk, hymn, holiday, and beginner melody searches.

## Instruments To Keep Internal For Now

Hold back unless there is a separate search-demand and QA decision:

- `o3`
- `a6`
- `b6`
- `x8`
- `x10`
- `hx`
- `p8`
- `h7`
- `h9`
- `sn`
- `none`

## Validation History

The public set has passed live-vs-local number-mode parity on representative samples. Future publish checks should continue to run through:

```bash
npm run preflight:kuailepu-publish -- <slug...>
```

## Public Fingering Selection Rules

Public runtime fingering generation now follows a two-stage rule:

1. generation keeps a reasonably broad recall set instead of deleting candidates too early
2. runtime graph audit decides which candidates are fit to expose publicly

Current public selection rules to preserve:

- do not expose a fingering candidate when one all-closed or all-open outline is reused across more than two distinct pitches; this applies to `o12`, `o6`, `r8b`, `r8g`, and `w6`
- if every candidate for a public instrument fails the audit, hide that instrument for that song instead of keeping a bad fallback option
- ocarina candidate ordering should continue to prefer the authorized fingering key order encoded from the online fingering chart table when graph quality is otherwise close
- generated candidate recall stays broad on purpose; do not reintroduce aggressive pre-runtime range pruning in the generation layer

## Implementation Rule

If a future song only supports some public instruments:

- show only instruments that actually work for that song
- do not show disabled placeholders
- do not promise universal support in page copy

Instrument switches remain query-state modes on canonical song pages, not separate indexable URL families.

## Next Expansion Direction

After the 2026-07 runtime shell ownership upgrade, the recommended next product/architecture step is **fingering module extraction v0 before full OriginalScore/native renderer work**.

Rationale:

- woodwind-like single-note instruments can create new search surfaces sooner than a full score-engine rewrite
- the current React shell can already host a fingering focus panel without remounting the runtime container
- a shared fingering registry / renderer can later be reused by `OriginalScore`, `InstrumentEdition`, and native renderer work
- full data-model and native renderer replacement remain important, but they are larger and riskier than a bounded fingering module

Recommended v0 order:

| Priority | Instrument / family | Public product goal | Notes |
|----------|---------------------|---------------------|-------|
| P1 | Flute | concert-pitch single-note fingering focus | simplest first new-family validation |
| P1 | Bb Clarinet | clarinet page with model selection inside the page | written/sounding pitch must be explicit |
| P1 | Alto Sax / Tenor Sax | saxophone page with model selection inside the page | model changes fingering/transposition, not separate pages |
| P2 | other woodwind / brass instruments | reuse the same focus-panel architecture | add only after P1 registry shape is stable |
| P3 | Guitar | separate six-line tab / chord workstream | defer; do not mix into fingering v0 |
| P4 | Piano / violin family | product model still unclear | defer until visual form is designed |

The current design document for this workstream is:

```text
docs/fingering-module-extraction-design.md
```

It defines the reusable fingering registry, pitch mapping, SVG visual spec, runtime symbol/anchor adapter, focus panel UI, URL/SEO strategy, validation samples, and rollback plan before implementation starts.

F0-F2 are now implemented and validated for O12 only. Do not publicly expose new instrument pages or bulk-ingest new fingering SVG assets until the next extraction step has either migrated the remaining public wind-instrument specs or added a deliberate new-instrument pilot with focused QA.
