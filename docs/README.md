# Documentation Map

This directory contains both current operating docs and historical migration records. Prefer this map before opening long planning documents.

## Current Entry Points

| Document | Status | Use For |
|----------|--------|---------|
| `agent-handoff.md` | Current | Shortest stable context for a new coding session |
| `handoff.md` | Current | Release state, current counts, and recent handoff notes |
| `architecture-modernization-research.md` | Current planning doc | Ongoing architecture modernization, runtime-shell ownership, post-upgrade recap, fingering-first next-step decision, future data/native-renderer planning |
| `fingering-module-extraction-design.md` | Current design doc | Fingering registry / renderer extraction before new woodwind instruments and native renderer |
| `fingering-runtime-patch-inventory.md` | Current inventory | F0 map from existing runtime SVG fingering patches to future fingering module ownership |
| `manual-runtime-qa-checklist.md` | Current checklist | Runtime, song-shell, host-container, print, and Pinterest QA |

## Runtime Architecture Docs

| Document | Status | Use For |
|----------|--------|---------|
| `de-kuailepu-architecture-plan.md` | Current top-level strategy with completed phase notes | Authorized runtime architecture boundaries and long-term replacement track |
| `runtime-decoupling-module-split-plan.md` | Completed workstream reference | Existing runtime-core module ownership and dependency boundaries |
| `progressive-iframe-removal-plan.md` | Historical completion record | Iframe removal history and legacy `runtime_host=iframe` compatibility signal |
| `p4-runtime-library-replacement-plan.md` | Future handoff map | jQuery UI, Materialize, soundmanager2, and MidiPlayer replacement entry points |
| `public-runtime-renderer-replacement-research.md` | Future research entry | Native renderer scope, syntax coverage, and fallback strategy |
| `metronome-recovery-audit.md` | Historical audit | Why old runtime metronome assets existed; public metronome is now React/WebAudio shell-owned |

## Product / Growth / Import Docs

| Document | Status | Use For |
|----------|--------|---------|
| `seo-growth-roadmap.md` | Current | Learn / hub / growth changes |
| `search-console-learn-audit.md` | Current reference | Search Console learn-page findings |
| `recent-song-hub-maintenance.md` | Current reference | Recent song hub maintenance |
| `public-instrument-selection-rules.md` | Current | Public instrument fit, transposition, fingering recall, runtime fingering pruning |
| `instrument-rollout-plan.md` | Current | Instrument expansion planning, fingering module extraction priority, new-instrument rollout order |
| `fingering-module-extraction-design.md` | Current | Fingering module extraction phases, runtime symbol adapter, focus panel, new woodwind readiness |
| `fingering-runtime-patch-inventory.md` | Current | Current SVG patch inventory and F1/F2 O12 pilot handoff |
| `song-ingest-operator-runbook.md` | Current canonical playbook | Routine MusicXML/MXL candidate generation and operator steps |
| `song-ingest-publication-playbook.md` | Current | Publication layer after a candidate is approved |
| `song-ingest-input-spec.md` | Current | Accepted ingest inputs and source boundary |
| `grey-song-rollout-playbook.md` | Current | Grey-song rollout handling |
| `pinterest-engineering-plan.md` | Current | Pinterest image/export workflow |
| `internal-print-workflow.md` | Current | Internal print/PDF workflow |

## Smaller Reference Docs

| Document | Status | Use For |
|----------|--------|---------|
| `kuailepu-compatibility-roadmap.md` | Current guardrail | Runtime compatibility product truths |
| `kuailepu-operation-playbook.md` | Current guardrail | Browser operations against Kuailepu |
| `production-runtime-assets.md` | Current reference | Runtime asset deployment details |
| `public-runtime-asset-profiles.md` | Current reference | Runtime asset profile rules |
| `happy123-notation-coverage.md` | Reference | Notation syntax coverage notes |
| `competitor-distribution-research.md` | Reference | Competitor/distribution research |
| `public-domain-candidate-search.md` | Reference | Public-domain candidate research |
| `musescore-candidate-workflow.md` | Reference | MuseScore candidate sourcing |
| `song-import-pick-queue.md` | Reference | Song-pick queue model |

## Cleanup Rule

Do not delete historical docs merely because their phase is complete. Mark them as historical/completed unless they are provably redundant and no current doc links to them.
