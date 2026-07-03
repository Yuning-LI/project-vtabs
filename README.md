# Project V-Tabs

Play By Fingering is an English public song-library site for western search users. The product is ocarina-first and also exposes recorder and tin whistle views on public song pages.

## Fast Context

Read as little as the task allows:

- To choose a document, start with `docs/README.md`.
- Every new session: `AGENTS.md`, then `docs/agent-handoff.md`.
- Release / current state / dirty tree questions: also read `docs/handoff.md`.
- Kuailepu import, publishing, runtime, letter mode, or song SEO: read `docs/kuailepu-compatibility-roadmap.md`, `docs/manual-runtime-qa-checklist.md`, `src/lib/kuailepu/runtime.ts`.
- Any Kuailepu browser operation: read `docs/kuailepu-operation-playbook.md`.
- Public instrument fit, transposition, or fingering-selection work: also read `docs/public-instrument-selection-rules.md`.
- Learn / hub / growth work: read `docs/seo-growth-roadmap.md`.
- Grey-song import work: read `docs/grey-song-rollout-playbook.md`.
- Pinterest image/export work: read `docs/pinterest-engineering-plan.md`.
- Internal print, copyright-only workflow, or MusicXML ingest: read `docs/internal-print-workflow.md`, `docs/song-ingest-input-spec.md`.
- For routine MusicXML ingest execution, prefer `docs/song-ingest-operator-runbook.md` as the canonical step-by-step path.
- Public-domain candidate search / traffic ranking: also read `docs/public-domain-candidate-search.md`.
- MuseScore candidate sourcing for MusicXML ingest: also read `docs/musescore-candidate-workflow.md`.
- Post-iframe runtime code decoupling / module split work: also read `docs/runtime-decoupling-module-split-plan.md`.

The older rule of reading every major document for every substantial task has been replaced by this topic map to save context.

## Product Truth

- The project is based on a fully authorized commercial-exclusive frontend codebase and is being upgraded into a Next.js + React architecture.
- Public `/song/<slug>` pages currently use deployable raw JSON plus the authorized runtime integration path.
- Production raw JSON lives in `data/kuailepu-runtime/<slug>.json`.
- Production-packed runtime JSON lives in `data/kuailepu-runtime-packed/<slug>.json.gz` and is preferred in production builds.
- Compact public song docs live in `data/kuailepu/<slug>.json`.
- Local managed Kuailepu grey import queue lives in `data/songbook/kuailepu-grey-import-queue.json` and should stay out of git.
- `reference/songs/<slug>.json` is local fallback for import/debug only.
- Runtime archive lives at `vendor/kuailepu-runtime/kuaiyuepu-runtime-archive.txt`.
- Public runtime static assets live under `public/k-static/**`.
- Public playback soundfont assets live under `public/static/soundfont/**`.
- Captured SVG is only a local debug/parity baseline.
- Default note view is `letter`; public backup mode is `number`; do not restore `both`.
- Public instrument set is currently `o12`, `o6`, `r8b`, `r8g`, `w6`.
- `/api/kuailepu-runtime/<slug>` returns runtime HTML and must stay `noindex`.
- Public song-shell feature set currently includes instrument/fingering controls, metronome, and playback.

## Public Copy Rules

- Visible public site copy must stay English.
- Do not expose internal runtime provenance wording on public pages.
- Homepage song cards should show the song title only.
- SEO titles should prioritize real search terms: instrument, tabs, notes, letter notes, fingering chart, song aliases.
- Do not mechanically append `| Play By Fingering` to homepage, learn, or song metadata.

## Import / Publish Rules

When the user asks to import songs for publication, default scope includes:

- `data/kuailepu-runtime/<slug>.json`
- `data/kuailepu/<slug>.json`
- `data/songbook/public-song-manifest.json`
- `data/songbook/song-seo-profiles.json` with aliases and FAQ copy
- relevant learn / hub internal links
- `data/songbook/grey-song-rollout.json` when it is a grey song
- validation and Kuailepu preflight compare

MusicXML source boundary:

- `private/openewld/dataset` is an already-prepared upstream corpus derived from an OpenEWLD offline normalization step
- routine `prepare:song-ingest` / `generate:kuailepu-from-ingest` runs do not rerun OpenEWLD
- local candidate runtime/songdoc outputs should stay under `reference/song-publish-candidates/**` until publication is approved
- local candidate runtime JSON under `reference/song-publish-candidates/runtime/**` may still be read by local-only preview/debug tooling
- if the corpus itself needs to be refreshed or regenerated, treat that as a separate dataset-maintenance task
- the operator-facing canonical workflow lives in `docs/song-ingest-operator-runbook.md`

Only keep songs unpublished when the user explicitly asks for candidate-only import.

Before publishing, run:

```bash
npm run preflight:kuailepu-publish -- <slug...>
```

If login is invalid, stop and ask the user to run:

```bash
npm run login:kuailepu
```

If an approved target song fails during search, import, compare, or preflight, do not silently switch songs. Report the failure and wait for explicit replacement approval.

## Network Rules

- Kuailepu import, compare, preflight, login checks, and live-context debugging need a China-reachable network.
- Google / western-web research usually needs a foreign VPN.
- Do not assume both are reachable at once; ask the user to switch VPN when needed.

## Playwright Launch Rule

- Any new Playwright startup code in this repo must use `playwright-extra` plus `puppeteer-extra-plugin-stealth`.
- Use `scripts/kuailepuAuth.ts` as the reference pattern for browser initialization.
- Do not start browsers with raw `playwright` directly.

## Runtime Guardrails

- Keep public song pages on the runtime-backed route; do not restore old native `SongClient` fallback.
- Publish/parity checks must use `note_label_mode=number`.
- Keep letter-mode transformation isolated to `src/lib/kuailepu/runtime.ts`.
- Keep playback and metronome behavior as shell/runtime bridges; do not fork the core `Song.draw()/hc.parse` rendering chain.
- When reducing runtime assets, change runtime asset profiles instead of deleting files from `vendor/kuailepu-static` or `public/k-static`.

Runtime module ownership after the decoupling workstream:

- `src/lib/runtime-core/publicRuntime.ts`: stable public runtime facade.
- `src/lib/runtime-core/server/**`: server assembly, payload, template, HTML, and asset ownership.
- `src/lib/runtime-core/bridge/**`: self-contained runtime container script builders.
- `src/lib/runtime-core/client/**`: React-page browser helpers.
- `src/lib/runtime-core/state/**`: pure runtime state adaptation.
- `src/lib/runtime-core/letterTrack/**`: public note-label adaptation.
- `src/lib/runtime-core/visual/**`: public visual theme data.
- `src/components/song/runtime-host/**`: React runtime host implementation.
- `src/components/song/public-runtime-shell/**`: public song shell controls.
- `src/lib/kuailepu/runtime.ts`: compatibility facade; comments and re-exports only.

For dependency rules and forbidden boundaries, use `docs/runtime-decoupling-module-split-plan.md` as the source of truth.

## Validation Commands

Common checks:

```bash
npm run ingest:song-candidate -- <input.xml|input.mxl> --slug=<slug> --title="Song Title"
npm run validate:content
npm run validate:songbook
npm run doctor:song -- <slug>
npm run doctor:song-ingest -- <slug>
npm run preflight:kuailepu-publish -- <slug...>
npm run build
```

Release-state checks:

```bash
git status --short --branch
git log --oneline origin/main..HEAD
```

## Git Commit Rule

Commit messages must be detailed Chinese messages with:

- title line
- `变更：`
- `原因：`
- `验证：`

The repository has `.gitmessage.txt` and `.husky/commit-msg` enforcing the minimum structure.
