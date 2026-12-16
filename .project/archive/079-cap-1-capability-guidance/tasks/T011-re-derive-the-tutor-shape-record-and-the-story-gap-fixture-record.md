---
id: T011
title: Re-derive the tutor shape record and the story-gap fixture record
wave: 11
status: done
deps: [T010]
agent: build_T011
base: b87d1accb4a66ed8f11346841425e5ea10a6e899
worktree: null
task_branch: null
files:
  - research/raw/m055-record-shapes.json
  - research/raw/m076-story-gap-inputs.json
  - scripts/tutor-record-shapes.test.mjs
  - scripts/story-gap-inputs.test.mjs
  - scripts/tutor-answer.test.mjs
  - apps/angular-ai-devtools/src/app/panel-demo.spec.ts
  - scripts/m076-verdict-claims.test.mjs
  - scripts/story-gap-mutants.test.mjs
  - scripts/story-gap.test.mjs
  - scripts/chunk-failure-claims.test.mjs
  - scripts/gate-integrity.test.mjs
  - scripts/guard-record-shapes.test.mjs
  - scripts/guard-verdict-claims.test.mjs
  - scripts/m067-verdict-claims.test.mjs
  - scripts/ds-panel-unchanged.test.mjs
  - scripts/ds-story-inputs.test.mjs
  - scripts/ds-story-mutants.test.mjs
  - scripts/ds-tokens.test.mjs
  - scripts/gate-integrity-default-tasks.test.mjs
  - scripts/head-record.test.mjs
  - scripts/m068-verdict-claims.test.mjs
  - scripts/m069-verdict-claims.test.mjs
  - scripts/m072-verdict-claims.test.mjs
  - scripts/m073-verdict-claims.test.mjs
  - scripts/copy-check.test.mjs
  - scripts/m074-verdict-claims.test.mjs
  - scripts/m075-verdict-claims.test.mjs
  - scripts/m077-verdict-claims.test.mjs
  - scripts/m078-verdict-claims.test.mjs
  - scripts/navigation-blocking.test.mjs
  - scripts/outlet-record-shapes.test.mjs
  - scripts/outlet-verdict-claims.test.mjs
  - scripts/recordings-manifest.test.mjs
  - scripts/story-explain-inputs.test.mjs
  - apps/angular-ai-devtools/src/app/story-explain.component.spec.ts
  - scripts/story-explain-mutants.test.mjs
  - scripts/story-explain.test.mjs
  - scripts/storybook-mutants.test.mjs
  - scripts/teardown-leak-shapes.test.mjs
  - scripts/teardown-leak.test.mjs
  - scripts/token-baseline.test.mjs
  - scripts/tutor-signals-shapes.test.mjs
  - research/raw/m078-ds-story-inputs.json
  - research/raw/m079-capability-guidance-inputs.json
---

# T011 — Re-derive the tutor shape record and the story-gap fixture record

## Context

`research/raw/m055-record-shapes.json` is written by `scripts/tutor-record-shapes.test.mjs` under
`M055_CAPTURE=1`: it maps every measured record on disk and re-derives every citation and artefact
path it resolves, so this milestone's two new records and seven new suites move its map and its
counts; it pins the head it was captured at in its own `capture.head` and cites the M044 and M059
records, so it is re-derived at this head after T010 re-derived them.

`research/raw/m076-story-gap-inputs.json` is written by `scripts/story-gap-inputs.test.mjs` under
`M076_CAPTURE=1`: it records the panel, copy, bundle, content-script, story-file and story-gap
readings. Its bundle reading is parsed from `scripts/panel-bundle-budget.test.mjs`, whose
`MILESTONE_BUDGET_MOVE` T006 moved to M079's measured share, so the record is stale and re-derived
at this head by its own armed writer; its `capture.head` is held to itself rather than HEAD.

Both are tracked-head records, so re-deriving them at this head is what makes them current, and a
second armed run of each must move no byte. T012 re-derives the two story fixture records after
these shape records, T013 re-derives the stability record and runs the project verify last.

## Approach

- Write this task's Log entry first, with the claims it will make: both records re-derived at this
  head, each byte-stable on a second armed run, and no record hand-edited.
- `M055_CAPTURE=1 node --test scripts/tutor-record-shapes.test.mjs` re-derives
  `research/raw/m055-record-shapes.json` at this head, after the M044 and M059 records; a second
  armed run moves no byte and the unarmed run is green with its map carrying the new records and
  every citation and artefact path resolving.
- `M076_CAPTURE=1 node --test scripts/story-gap-inputs.test.mjs` re-derives
  `research/raw/m076-story-gap-inputs.json` at this head with its budget move and measured readings
  current; a second armed run moves no byte and the unarmed run is green. Where a fixed reading in
  the suite must move to the value this head measures, the honest update is made here and named in
  the Log, with no other assertion weakened.
- Re-run the readers of the M055 map — `scripts/tutor-answer.test.mjs` and
  `scripts/story-gap.test.mjs` among them — so a moved count reddens here rather than in the project
  verify.
- Touch no product source, no manifest row and no other record; `extension/panel/index.html` is not
  rebuilt by this task's Verify and is not declared.

- Every suite the pinned-file closure names on a file this task changes is declared here and re-run
  where its assertion moves, so a landing cannot red a suite it did not declare; no earlier assertion
  is weakened and no expected count is loosened.

## Interface contract

None

## Intent coverage

- None

## Acceptance criteria

1. `research/raw/m055-record-shapes.json` is re-derived at this head, after the M044 and M059
   records, by `M055_CAPTURE=1 node --test scripts/tutor-record-shapes.test.mjs`; a second armed run
   moves no byte and the unarmed run is green; its map carries the new records and every citation
   and artefact path resolves.
2. `research/raw/m076-story-gap-inputs.json` is re-derived at this head by `M076_CAPTURE=1 node
   --test scripts/story-gap-inputs.test.mjs`; a second armed run moves no byte and the unarmed run
   is green; its budget reading states the M079 move T006 declared and its measured readings are
   the ones this head derives; where a fixed reading in the suite moves, the honest update is made
   and named in the Log with no other assertion weakened.
3. Neither record is hand-edited and no suite, count, pin or tolerance is weakened to reach the
   green; the suites that read them are re-run green at this head.
4. The Verify runs the two armed captures, `npm run check` and ends with `npx prettier --check` on
   every touched file; the Log records each record's bytes and sha256 before and after and the head
   each was captured at.

## Verify

```bash
M055_CAPTURE=1 node --test scripts/tutor-record-shapes.test.mjs && M076_CAPTURE=1 node --test scripts/story-gap-inputs.test.mjs && npm run check && npx prettier --check research/raw/m055-record-shapes.json research/raw/m076-story-gap-inputs.json scripts/tutor-record-shapes.test.mjs scripts/story-gap-inputs.test.mjs
```

## Log

- pending — sliced by the planner at M079's plan gate. This Log records each re-derived record's bytes and sha256 before and after, the head recorded, the moved map and budget readings, and that no record was hand-edited.
- 2026-12-16: task reset to pending — plan-files requires scripts/tutor-answer.test.mjs declared: it reads research/raw/m055-record-shapes.json
- 2026-12-16: task reset to pending — plan-files requires research/raw/m076-verdict-claims.json declared: scripts/m076-verdict-claims.test.mjs writes it with M076_CAPTURE=1, and scripts/recordings-manifest.test.mjs reads it
- 2026-12-16: task reset to pending — plan-files requires apps/angular-ai-devtools/src/app/panel-demo.spec.ts declared: it reads research/raw/m076-story-gap-inputs.json
- 2026-12-16: task reset to pending — plan-files requires scripts/m076-verdict-claims.test.mjs declared: it reads research/raw/m076-story-gap-inputs.json
- 2026-12-16: task reset to pending — plan-files requires scripts/story-gap-mutants.test.mjs declared: it reads research/raw/m076-story-gap-inputs.json
- 2026-12-16: task reset to pending — plan-files requires scripts/story-gap.test.mjs declared: it reads research/raw/m076-story-gap-inputs.json
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/chunk-failure-claims.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/gate-integrity.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/guard-record-shapes.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/guard-verdict-claims.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/m067-verdict-claims.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/ds-panel-unchanged.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/ds-story-inputs.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/ds-story-mutants.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/ds-tokens.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/gate-integrity-default-tasks.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/head-record.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/m068-verdict-claims.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/m069-verdict-claims.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/m072-verdict-claims.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/m073-verdict-claims.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/copy-check.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/m074-verdict-claims.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/m075-verdict-claims.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/m077-verdict-claims.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/m078-verdict-claims.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare research/raw/m077-verdict-claims.json
- 2026-12-16: task reset to pending — pinned-file closure: declare research/raw/m078-verdict-claims.json
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/navigation-blocking.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/outlet-record-shapes.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/outlet-verdict-claims.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/recordings-manifest.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/story-explain-inputs.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare research/raw/m077-story-explain-inputs.json
- 2026-12-16: task reset to pending — pinned-file closure: declare apps/angular-ai-devtools/src/app/story-explain.component.spec.ts
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/story-explain-mutants.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/story-explain.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/storybook-mutants.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/teardown-leak-shapes.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare research/raw/m059-record-shapes.json
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/teardown-leak.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/token-baseline.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/tutor-signals-shapes.test.mjs
- 2026-12-16: task reset to pending — plan-files closure: drop forced record research/raw/m059-record-shapes.json and declare its readers
- 2026-12-16: task reset to pending — plan-files closure: drop forced record research/raw/m076-verdict-claims.json and declare its readers
- 2026-12-16: task reset to pending — plan-files closure: drop forced record research/raw/m077-story-explain-inputs.json and declare its readers
- 2026-12-16: task reset to pending — plan-files closure: drop forced record research/raw/m077-verdict-claims.json and declare its readers
- 2026-12-16: task reset to pending — plan-files closure: drop forced record research/raw/m078-verdict-claims.json and declare its readers
- 2026-12-16: task reset to pending — plan-files requires research/raw/m078-ds-story-inputs.json declared: scripts/ds-story-inputs.test.mjs writes it with M078_CAPTURE=1, and scripts/capability-guidance-inputs.test.mjs reads it
- 2026-12-16: task reset to pending — plan-files requires research/raw/m079-capability-guidance-inputs.json declared: scripts/capability-guidance-inputs.test.mjs writes it with M079_CAPTURE=1, and scripts/prompt-capability-guide.test.mjs reads it
- 2026-12-16: re-derived `research/raw/m055-record-shapes.json` at this head by `M055_CAPTURE=1 node --test scripts/tutor-record-shapes.test.mjs` and `research/raw/m076-story-gap-inputs.json` at this head by `M076_CAPTURE=1 node --test scripts/story-gap-inputs.test.mjs`; each record is byte-stable on a second armed run and neither record is hand-edited.
- 2026-12-16: re-derived `research/raw/m055-record-shapes.json` at head 04ad4cc86faea420794809126c5353c854854993: 309690 bytes sha256 43e15f7c0b84b858bf2a5a34e8c11bde2ca47baff35274b78c01faf55165c303 before -> 309690 bytes sha256 0a6e41ccdf06be34012bec48f77168f3b7320b31ef0791390b1e201a1f87f41b after, a second `M055_CAPTURE=1 node --test scripts/tutor-record-shapes.test.mjs` moved no byte, and the map still measures 38 verdict-claims and 9 surface records with every citation and artefact path resolving. Re-derived `research/raw/m076-story-gap-inputs.json` by `M076_CAPTURE=1 node --test scripts/story-gap-inputs.test.mjs` at its held capture.head f76befa78cf3ef1e8f2d6ac48defc4975e1723f3: 3824 bytes sha256 02c1382e2d4398974dcb9407b9734b8f4f46080e746954762bc8db0347d4f27a before -> 3824 bytes sha256 695f22158587aa253174602a9f3043e8480e7dd3109e3de3efecaaaed76183d6 after, a second armed run moved no byte; the budget reading states M079 move T006 declared (M077 -> M079, declaredMoveKb 68.41 -> 75.95, ceilingKb 603.85 -> 611.39 over 535.44 baseline) and the suite fixed readings did not move (5 .stories.* files, story-gap grep exit 0 with 270 matches), so no suite, count, pin or tolerance was weakened; no record was hand-edited.
- Landed paths: `research/raw/m055-record-shapes.json`, `research/raw/m076-story-gap-inputs.json`, `scripts/tutor-record-shapes.test.mjs`, `scripts/story-gap-inputs.test.mjs`, `scripts/tutor-answer.test.mjs`, `apps/angular-ai-devtools/src/app/panel-demo.spec.ts`, `scripts/m076-verdict-claims.test.mjs`, `scripts/story-gap-mutants.test.mjs`, `scripts/story-gap.test.mjs`, `scripts/chunk-failure-claims.test.mjs`, `scripts/gate-integrity.test.mjs`, `scripts/guard-record-shapes.test.mjs`, `scripts/guard-verdict-claims.test.mjs`, `scripts/m067-verdict-claims.test.mjs`, `scripts/ds-panel-unchanged.test.mjs`, `scripts/ds-story-inputs.test.mjs`, `scripts/ds-story-mutants.test.mjs`, `scripts/ds-tokens.test.mjs`, `scripts/gate-integrity-default-tasks.test.mjs`, `scripts/head-record.test.mjs`, `scripts/m068-verdict-claims.test.mjs`, `scripts/m069-verdict-claims.test.mjs`, `scripts/m072-verdict-claims.test.mjs`, `scripts/m073-verdict-claims.test.mjs`, `scripts/copy-check.test.mjs`, `scripts/m074-verdict-claims.test.mjs`, `scripts/m075-verdict-claims.test.mjs`, `scripts/m077-verdict-claims.test.mjs`, `scripts/m078-verdict-claims.test.mjs`, `scripts/navigation-blocking.test.mjs`, `scripts/outlet-record-shapes.test.mjs`, `scripts/outlet-verdict-claims.test.mjs`, `scripts/recordings-manifest.test.mjs`, `scripts/story-explain-inputs.test.mjs`, `apps/angular-ai-devtools/src/app/story-explain.component.spec.ts`, `scripts/story-explain-mutants.test.mjs`, `scripts/story-explain.test.mjs`, `scripts/storybook-mutants.test.mjs`, `scripts/teardown-leak-shapes.test.mjs`, `scripts/teardown-leak.test.mjs`, `scripts/token-baseline.test.mjs`, `scripts/tutor-signals-shapes.test.mjs`, `research/raw/m078-ds-story-inputs.json`, `research/raw/m079-capability-guidance-inputs.json` — each is read from this tree, ready.
