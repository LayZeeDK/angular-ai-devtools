---
id: T011
title: Re-derive the tutor shape record after the gate and record shape records
wave: 11
status: pending
deps: [T010]
agent: null
base: null
worktree: null
task_branch: null
files:
  - research/raw/m055-record-shapes.json
  - scripts/tutor-record-shapes.test.mjs
  - scripts/gate-integrity.test.mjs
  - scripts/recordings-manifest.test.mjs
  - scripts/tutor-answer.test.mjs
  - scripts/capability-guidance-inputs.test.mjs
  - scripts/chunk-failure-claims.test.mjs
  - scripts/copy-check.test.mjs
  - scripts/ds-panel-unchanged.test.mjs
  - scripts/ds-story-inputs.test.mjs
  - scripts/prompt-capability-guide.test.mjs
  - scripts/prompt-capability.test.mjs
  - scripts/ds-story-mutants.test.mjs
  - scripts/ds-tokens.test.mjs
  - scripts/gate-integrity-default-tasks.test.mjs
  - scripts/guard-record-shapes.test.mjs
  - scripts/guard-verdict-claims.test.mjs
  - scripts/head-record.test.mjs
  - scripts/m067-verdict-claims.test.mjs
  - scripts/m068-verdict-claims.test.mjs
  - scripts/m069-verdict-claims.test.mjs
  - scripts/m072-verdict-claims.test.mjs
  - scripts/m073-verdict-claims.test.mjs
  - scripts/m074-verdict-claims.test.mjs
  - scripts/m075-verdict-claims.test.mjs
  - scripts/m076-verdict-claims.test.mjs
  - scripts/m077-verdict-claims.test.mjs
  - scripts/m078-verdict-claims.test.mjs
  - scripts/m079-verdict-claims.test.mjs
  - scripts/navigation-blocking.test.mjs
  - scripts/outlet-record-shapes.test.mjs
  - scripts/outlet-verdict-claims.test.mjs
  - scripts/prompt-capability-unchanged.test.mjs
  - scripts/story-explain-inputs.test.mjs
  - scripts/story-explain-mutants.test.mjs
  - scripts/story-gap-inputs.test.mjs
  - scripts/story-gap-mutants.test.mjs
  - apps/angular-ai-devtools/src/app/story-explain.component.spec.ts
  - scripts/story-explain.test.mjs
  - apps/angular-ai-devtools/src/app/panel-demo.spec.ts
  - scripts/story-gap.test.mjs
  - scripts/storybook-mutants.test.mjs
  - scripts/teardown-leak-shapes.test.mjs
  - scripts/token-baseline.test.mjs
  - scripts/tutor-signals-shapes.test.mjs
  - scripts/teardown-leak.test.mjs
  - scripts/showcase-stories-inputs.test.mjs
  - scripts/showcase-panel-unchanged.test.mjs
---

# T011 — Re-derive the tutor shape record after the gate and record shape records

## Context

`research/raw/m055-record-shapes.json` is written by `scripts/tutor-record-shapes.test.mjs` under
`M055_CAPTURE=1`: it maps every measured record on disk and re-derives every citation and artefact
path it resolves, so this milestone's two new records and seven new suites move its map and its
counts; it pins the head it was captured at in its own `capture.head` and cites the M044 and M059
records, so it is re-derived at this head after T010 re-derived them.

The M044 gate-shape record and the M059 record-shape record are current at this head; the story
fixture records `research/raw/m076-story-gap-inputs.json` and
`research/raw/m077-story-explain-inputs.json` are re-derived in T012 after this task because their
grep readings count the bytes this record's map carries. T013 re-derives the stability record and
runs the project verify last.

## Approach

- Write this task's Log entry first, with the claims it will make: the record re-derived at this
  head, byte-stable on a second armed run, and no record hand-edited.
- `M055_CAPTURE=1 node --test scripts/tutor-record-shapes.test.mjs` re-derives
  `research/raw/m055-record-shapes.json` at this head, after the M044 and M059 records; a second
  armed run moves no byte and the unarmed run is green with its map carrying the new records and
  every citation and artefact path resolving. Where a fixed reading inside the suite must move to
  the value this head measures, the honest update is made here and named in the Log, with no other
  assertion weakened.
- Re-run the readers of the M055 map — `scripts/tutor-answer.test.mjs` among them — so a moved count
  reddens here rather than in the project verify.
- Touch no product source, story, manifest row and no other record; `extension/panel/index.html` is
  not rebuilt by this task's Verify and is not declared.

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
2. Neither the record nor any suite is hand-edited to reach the green: any fixed reading that moved
   is the value this head measures and is named in the Log, and the readers of the record —
   `scripts/tutor-answer.test.mjs` among them — are re-run green at this head.
3. The Verify runs the armed capture, `npm run check` and ends with `npx prettier --check` on every
   touched file; the Log records the record's bytes and sha256 before and after, the head recorded
   and the moved map readings.

## Verify

```bash
M055_CAPTURE=1 node --test scripts/tutor-record-shapes.test.mjs && npm run check && npx prettier --check research/raw/m055-record-shapes.json scripts/tutor-record-shapes.test.mjs
```

## Log

- pending — sliced by the planner at M080's plan gate. This Log records the re-derived record's bytes and sha256 before and after, the head recorded, the moved map and citation readings and that no record was hand-edited.
- 2026-12-16: task reset to pending — plan-files named six head-pinned records undeclared by T011 (research/raw/m078-ds-story-inputs.json, research/raw/m078-verdict-claims.json, research/raw/m077-story-explain-inputs.json, research/raw/m076-story-gap-inputs.json, research/raw/m059-record-shapes.json and research/raw/m080-showcase-stories-inputs.json) and land refuses a declared recording whose capture.head is not the landing head, so this task declares their reader suite scripts/showcase-stories-inputs.test.mjs instead and exempts those records in this Log, touching no record
- 2026-12-16: task reset to pending — plan-files named the head-pinned record research/raw/m080-showcase-stories-inputs.json undeclared by T011 (written by scripts/showcase-stories-inputs.test.mjs with M080_CAPTURE=1 and read by scripts/showcase-panel-unchanged.test.mjs) and land refuses a declared recording whose capture.head is not the landing head, so this task declares that reader suite scripts/showcase-panel-unchanged.test.mjs instead and exempts the record in this Log, touching no record
