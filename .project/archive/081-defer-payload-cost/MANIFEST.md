# Archive — 081-defer-payload-cost

Milestone: defer-payload-cost
Shipped: 2026-12-17
Final verdict: all criteria met; project verify passed
Waves: 13  Tasks: 13 done / 13 total  Review cycles used: 1/1/1/1/1/1/1/1/1/1/1/1/1
Carried forward: 47 DOCS-AUDIT ruling(s)

## Success criteria at ship

| Criterion | Verdict | Evidence |
|-----------|---------|----------|
| A defer block the record carries as loaded — `state` `complete` and paired by the record's own recorded observation window with one completed Resource Timing entry — produces a finding naming the block facts the defer record carries (`state`, `incrementalHydrationState`, `triggers`), the loaded resource's URL (`name` verbatim) and its byte cost read from that entry's `transferSize` alone; the cost is a non-negative finite number as the entry states it (a `transferSize` of `0` the entry states is the 0 the entry states with the field named, never confused with an absent entry), the answer names the field it read (`transferSize`) and never a generic byte count, and the URL and number are reported as exact code points with no trimming, URL normalisation, number formatting, unit conversion or locale grouping. A mutant that hardcodes a cost, takes it from another field (`encodedBodySize`, `decodedBodySize`, `duration`), takes it from another entry, adds arithmetic or unit conversion, or names a resource entry the record did not pair with the block reddens naming the block and the resource it changed; a block the record carries as not loaded or without a paired entry produces no cost finding and is the SC3 cannot-tell state; a mutant that pairs a non-loaded block or reports a cost for one reddens naming the block. | met | extension/defer-payload-cost.js:54,83-89,361-374,423-501`; `research/raw/m081-defer-payload-record.json:6-113`; `scripts/defer-payload-cost.test.mjs:1333-2075`; `scripts/defer-payload-unchanged.test.mjs:3093-3104`; `apps/angular-ai-devtools-extension-e2e/src/devtools-limit.ts:8-9`; `.project/review/wave-2.cycle1.md |
| The finding is produced from the record this milestone writes and nothing else: the defer block fields read from the page's existing `ng.ɵgetControlFlowBlocks(node)` (`DeferBlockData`: `type`, `state`, `incrementalHydrationState`, `hasErrorBlock`, `loadingBlock`, `placeholderBlock`, `triggers`, `hostNode`, `rootNodes`; C2) and the page's loaded resource entries read from the browser's Resource Timing (`name`, `initiatorType`, `startTime`, `duration`, `transferSize`, `responseStatus`; C3) — with no injected script, no monkey-patch of `ng` or Angular's defer loader, no new DOM, no `chrome.*` mock, no manifest entry or message type, no network read and no second tap; the record's fields and the join's inputs are the same list, asserted in one place, and the record is written by its own armed writer (never hand-edited) as the only source of a block, a resource URL and a byte cost. The join (`extension/defer-payload-cost.js`) is a pure function of the record it is handed: it reads no DOM, no page global (`ng`, `performance`), no `chrome.*`, no clock, no URL, no network and no second record, writes nothing into its input and answers deep-equal on a second run over the same record; its committed text is scanned for those reads as M064's `extension/import-failure.js` suite does (C8). A mutant that adds any of those reads to the join, reads a second source for a cost or a block, adds a page-side tap or `chrome.*` member, or changes the record/join input list reddens naming the read, token or field it changed. | met | extension/defer-payload-cost.js:41-94,505-512`; `research/raw/m081-defer-payload-record.json:1-113`; `scripts/defer-payload-record-shape.test.mjs:1152-2147`; `.project/review/wave-3.cycle1.md |
| A defer block with no loaded chunk — no paired resource entry in the record, a block whose state is not `complete` (or whose `incrementalHydrationState` is not `hydrated`), or a record whose resource list is empty — reports `cannot-tell` with a named reason and never zero bytes; a paired entry whose `transferSize` is not a numeric non-negative finite number (absent, null, NaN, a string, negative, infinite), or whose size cannot be attributed to that block, also reports `cannot-tell` naming the reason and the limit; a block paired with more than one entry, or one entry paired with several blocks, reports `cannot-tell` naming the shared entries or blocks rather than picking one or borrowing a size. A block the record pairs with one entry reports the cost together with the stated attribution limit — the pairing is the record's observation-window pairing, because the defer record names no chunk itself (C2, C4) — and the answer never claims Angular recorded which chunk a block loaded; the answer carries no cause and no remedy. A mutant that reports zero bytes for an absent entry, coerces a missing or non-numeric size to 0, rejects a measured 0, borrows a size from an unpaired entry, picks one of several shared entries, drops the stated limit, claims a recorded chunk identity, or adds a cause or remedy reddens naming the block, the reason and the limit it changed. | met | extension/defer-payload-cost.js:26-34,48-54,82-89,346-374,423-462,470-501`; `scripts/defer-payload-cannot-tell.test.mjs:1449-1760`; `research/raw/m081-defer-payload-record.json:21-44,102-107`; `.project/review/wave-4.cycle1.md |
| The panel renders exactly the object the join returns on one new surface: one entry in `PANEL_SURFACES` (`apps/angular-ai-devtools/src/app/app.routes.ts:18`), one `LOADERS` key and one `FACTS` entry (`panel-demo.ts:35,81`), and the surface module `apps/angular-ai-devtools/src/app/panel-defer-payload-cost.ts` rendering the join's state word, the block facts and the resource URL plus `transferSize` only where the join answered them, and the named `cannot-tell` reason otherwise — from a short fact list and nothing else: no cause, no remedy, no schematic, no suggestion and no identity the answer did not carry; the pane declares no sentence and adds no digest row, and `panel-demo.spec.ts` re-derives the sample fact from the record and the shipped join field for field so a fact the join did not answer reddens there. That one surface moves every enumerating pin in the same landing — `PANEL_SURFACES` 40 to 41, `LOADERS` 40 to 41, written route literals stay 10, `orderedPaths` 50 to 51 (`scripts/panel-copy.test.mjs:987-993`), the M061 surface record counts and `surfaces` row (`research/raw/m061-surface.json`, written by `M061_CAPTURE=1 node --test scripts/copy-check.test.mjs`), the copy-record coverage row for the new `panel-*.ts` file (`scripts/copy-check.test.mjs:58-59,754,1394`), and the route-table/ordered-path pins M068 T003 measured (`app.spec.ts`, `chat-entry.component.spec.ts`, `page-picker.component.spec.ts`, `panel-demo.spec.ts`, `scripts/panel-routes.test.mjs` and any citation-line suite the moved lines shift) — while the digest rows stay 204 and the copy record's 31 surfaces and 213 sentences stay (the new pane declares no sentence). A mutant that omits any one of the route entry, loader key, fact, ordered path, surface-record count or copy-record row, adds a second surface or digest row, or writes a remedy, cause or sentence in the pane reddens naming the missing or added item. | met | apps/angular-ai-devtools/src/app/panel-defer-payload-cost.ts:69-281`; `apps/angular-ai-devtools/src/app/app.routes.ts:18,79,114-140`; `apps/angular-ai-devtools/src/app/panel-demo.ts:35,79,82,1555-1588`; `scripts/defer-payload-pane.test.mjs:1031-2129`; `research/raw/m061-surface.json`; `research/raw/m048-surface-copy.json`; `extension/copy-digest.json`; `scripts/panel-bundle-budget.test.mjs:81-139`; `research/raw/m081-defer-payload-record.json`; `apps/angular-ai-devtools/src/main.ts`; `apps/angular-ai-devtools/src/app/app.html:1`; `.project/plan/PLAN.md` `## Surface contract` panel — T005; `.project/review/wave-5.cycle1.md |
| Everything else the milestone touches stays true: the initial-bundle budget keeps `EXPECTED_INITIAL_BUDGET` `520kb`/`1mb` and `PRE_MILESTONE_INITIAL_KB` 535.44 (`scripts/panel-bundle-budget.test.mjs:81-83,103`) with the new eager surface-name bytes measured by a plain `npx nx run angular-ai-devtools:build-extension` and declared in `MILESTONE_BUDGET_MOVE` (currently `{milestone: 'M079', costKb: 75.95}` at the 611.39 kB ceiling, 611,386 B measured, 4 B slack; `:110-112,138-139`) rather than raising a ceiling; every suite this milestone adds or changes carries its `SUITE_DIFF_REASONS` row (`scripts/gate-integrity.test.mjs:3594`), every record it writes or re-derives — the defer-payload record, its verdict-claims census, and each staled recording (`research/raw/m044-gate-shapes.json` `M044_CAPTURE=1`, `research/raw/m056-gate-stability.json` `M056_CAPTURE=1`, `research/raw/m048-surface-copy.json` `M048_CAPTURE=1`, `research/raw/m061-surface.json` `M061_CAPTURE=1`, plus any shape or census record a landing stales) — is written by its own armed writer, declared in `scripts/recordings.json` (42 rows at this head), never hand-edited, and re-derived in dependency order; no new dependency is installed, no fixture (`spikes/ng222-ssr`, `spikes/ng222-app`) is modified, no `chrome.*` mock, manifest entry or message type is added, the four pinned explainer sources (`tests/held-out/fixture-explainers-unchanged.test.mjs:79-87`) are unchanged and their pins keep reddening, and `npm run check`, `npm test`, `npx nx run angular-ai-devtools:build-extension` and `npm run test:held-out` pass at the shipped head. A mutant that raises the budget ceiling without a declared measured share, adds a suite without a `SUITE_DIFF_REASONS` row, hand-edits a record, modifies a fixture, adds a dependency or `chrome.*` member, edits a pinned explainer, or leaves a staled record un-re-derived reddens naming the byte, row, record, file or token it changed. | met | scripts/defer-payload-unchanged.test.mjs:560-572,2302-3330`; `scripts/panel-bundle-budget.test.mjs:81-139`; `scripts/recordings.json` (45 rows); `scripts/gate-integrity.test.mjs:3594,5693`; `tests/held-out/fixture-explainers-unchanged.test.mjs:79-87`; `research/raw/m081-verdict-claims.json`; `.project/build/verify-ledger.jsonl:14`; `.project/review/final-gap-1.md`; `.project/review/wave-6.cycle1.md`; `.project/review/wave-13.cycle1.md |

## Contents

- build/evidence.json
- build/verify-T001.log
- build/verify-T002.log
- build/verify-T003.log
- build/verify-T004.log
- build/verify-T005.log
- build/verify-T006.log
- build/verify-T007.log
- build/verify-T008.log
- build/verify-T009.log
- build/verify-T010.log
- build/verify-T011.log
- build/verify-T012.log
- build/verify-T013.log
- build/verify-ledger.jsonl
- intent/INTENT.md
- plan/PLAN.md
- research/DOCS-AUDIT.md
- research/SYNTHESIS.md
- research/def-s1-byte-cost.md
- research/def-s2-trigger-evidence.md
- research/def-s3-nesting.md
- research/def-s4-error-state.md
- research/def-s5-layout-shift.md
- review/FINAL.md
- review/VERIFICATION.json
- review/final-gap-1.md
- review/wave-1.cycle1.md
- review/wave-10.cycle1.md
- review/wave-11.cycle1.md
- review/wave-12.cycle1.md
- review/wave-13.cycle1.md
- review/wave-2.cycle1.md
- review/wave-3.cycle1.md
- review/wave-4.cycle1.md
- review/wave-5.cycle1.md
- review/wave-6.cycle1.md
- review/wave-7.cycle1.md
- review/wave-8.cycle1.md
- review/wave-9.cycle1.md
- tasks/T001-measure-the-defer-payload-baseline-land-the-shared-pure-readers-and-publish-the-baseline-record.md
- tasks/T002-land-the-pure-defer-payload-cost-join-and-its-armed-record-writer-proving-sc1.md
- tasks/T003-prove-the-record-and-join-input-list-the-join-s-purity-and-no-new-page-side-instrumentation-owning-sc2.md
- tasks/T004-prove-the-cannot-tell-answers-the-shared-entry-limit-and-the-closed-reason-words-owning-sc3.md
- tasks/T005-land-the-one-defer-payload-panel-surface-move-every-enumerating-pin-and-declare-the-budget-move-owning-sc4.md
- tasks/T006-prove-the-budget-boundary-the-record-discipline-the-vetoes-and-armed-writer-idempotence-owning-sc5.md
- tasks/T007-write-this-milestone-s-verdict-claims-census-and-its-record.md
- tasks/T008-land-this-milestone-s-verdict-claims-recordings-manifest-row-and-prove-the-manifest.md
- tasks/T009-update-the-fixture-readings-and-re-derive-the-three-measurement-input-records.md
- tasks/T010-re-derive-the-gate-shape-and-record-shape-records-this-milestone-s-suites-stale.md
- tasks/T011-re-derive-the-tutor-shape-record-after-the-gate-and-record-shape-records.md
- tasks/T012-re-derive-the-two-story-fixture-records-after-the-shape-records.md
- tasks/T013-re-derive-the-stability-record-and-run-the-project-verify.md

## Notes

- none
