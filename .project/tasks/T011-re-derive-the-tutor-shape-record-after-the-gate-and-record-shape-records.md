---
id: T011
title: Re-derive the tutor shape record after the gate and record shape records
wave: 11
status: in-progress
deps: [T010]
agent: build_T011
base: ab6493c2bd2a12bb51a935b242d8048ad000d17a
worktree: D:\projects\sandbox\angular-ai-devtools
task_branch: null
files:
  - research/raw/m055-record-shapes.json
  - scripts/tutor-record-shapes.test.mjs
  - scripts/showcase-panel-unchanged.test.mjs
  - scripts/recordings-manifest.test.mjs
  - scripts/tutor-answer.test.mjs
  - scripts/showcase-stories-inputs.test.mjs
  - scripts/chunk-failure-claims.test.mjs
  - scripts/copy-check.test.mjs
  - scripts/defer-payload-unchanged.test.mjs
  - scripts/gate-integrity.test.mjs
  - scripts/guard-record-shapes.test.mjs
  - scripts/capability-guidance-inputs.test.mjs
  - scripts/defer-payload-cannot-tell.test.mjs
  - scripts/defer-payload-cost-inputs.test.mjs
  - scripts/defer-payload-cost.test.mjs
  - scripts/defer-payload-pane.test.mjs
  - scripts/defer-payload-record-shape.test.mjs
  - scripts/ds-panel-unchanged.test.mjs
  - scripts/ds-story-inputs.test.mjs
  - scripts/ds-story-mutants.test.mjs
  - scripts/ds-tokens.test.mjs
  - scripts/prompt-capability-guide.test.mjs
  - apps/angular-ai-devtools/src/app/panel-demo.spec.ts
  - scripts/gate-integrity-default-tasks.test.mjs
  - scripts/guard-verdict-claims.test.mjs
  - scripts/head-record.test.mjs
  - scripts/m067-verdict-claims.test.mjs
  - scripts/m068-verdict-claims.test.mjs
  - scripts/prompt-capability.test.mjs
  - scripts/m081-verdict-claims.test.mjs
  - scripts/m069-verdict-claims.test.mjs
  - scripts/m072-verdict-claims.test.mjs
  - scripts/m073-verdict-claims.test.mjs
  - scripts/m074-verdict-claims.test.mjs
  - scripts/m075-verdict-claims.test.mjs
  - scripts/m076-verdict-claims.test.mjs
  - scripts/m077-verdict-claims.test.mjs
  - scripts/m078-verdict-claims.test.mjs
  - scripts/m079-verdict-claims.test.mjs
  - scripts/m080-verdict-claims.test.mjs
  - scripts/navigation-blocking.test.mjs
  - scripts/outlet-record-shapes.test.mjs
  - scripts/outlet-verdict-claims.test.mjs
  - scripts/prompt-capability-unchanged.test.mjs
  - scripts/story-explain-inputs.test.mjs
  - scripts/story-explain-mutants.test.mjs
  - scripts/story-gap-inputs.test.mjs
  - scripts/story-gap-mutants.test.mjs
  - scripts/storybook-mutants.test.mjs
  - scripts/teardown-leak-shapes.test.mjs
  - apps/angular-ai-devtools/src/app/story-explain.component.spec.ts
  - scripts/token-baseline.test.mjs
  - scripts/tutor-signals-shapes.test.mjs
  - scripts/story-explain.test.mjs
  - scripts/story-gap.test.mjs
  - scripts/teardown-leak.test.mjs
  - scripts/trigger-payoff-unchanged.test.mjs
  - scripts/trigger-payoff-inputs.test.mjs
  - scripts/trigger-payoff-record-shape.test.mjs
---

# T011 — Re-derive the tutor shape record after the gate and record shape records

## Context

`research/raw/m055-record-shapes.json` is written by `scripts/tutor-record-shapes.test.mjs` under
`M055_CAPTURE=1`: it maps every record under `research/raw/` and cites lines of the M044, M059 and
other shape records, so it is re-derived after T010 re-derived the M044 gate-shape and M059
record-shape records at this head. This milestone adds three records and seven suites, moves the M061
surface record and re-derives the fixture records, so the map's record list, citation lines and
counts are measured at this head and its own `capture.head` is held to itself rather than HEAD.

## Approach

- Write this task's Log entry first, with the claims it will make: the record re-derived at this
  head, byte-stable on a second armed run, every citation and artefact path resolving, and no record
  hand-edited.
- `M055_CAPTURE=1 node --experimental-strip-types --test scripts/tutor-record-shapes.test.mjs`
  re-derives `research/raw/m055-record-shapes.json` at this head after T010; run it a second time
  armed and confirm no byte moved, then run the suite unarmed and confirm it is green with its map
  carrying the new records and every citation and artefact path resolving.
- Where a fixed reading inside `scripts/tutor-record-shapes.test.mjs` must move to the value this
  head measures, the honest update is made here and named in the Log, with no other assertion
  weakened; re-run the suites that read this record so a moved count reddens here rather than in the
  project verify.
- Touch no product source, fixture, manifest row or other record; no task Log is edited after the
  capture; nothing is installed and no file is written outside the record.

- Every suite the pinned-file closure names on a file this task changes is declared here and re-run
  where its assertion moves, so a landing cannot red a suite it did not declare; no earlier assertion
  is weakened and no expected count is loosened.

## Interface contract

None

## Intent coverage

- None

## Acceptance criteria

1. `research/raw/m055-record-shapes.json` is re-derived at this head by
   `M055_CAPTURE=1 node --experimental-strip-types --test scripts/tutor-record-shapes.test.mjs`
   after the M044 and M059 records; a second armed run moves no byte and the unarmed run is green.
2. The record's map carries this milestone's three new records and the re-derived records, and
   every citation and artefact path resolves against this checkout; any fixed reading that moved is
   the value this head measures and is named in the Log.
3. The record is not hand-edited and no suite, count, pin or tolerance is weakened; no product
   source, fixture, manifest row or other record is touched.
4. The Verify runs the armed capture, the unarmed suite, `npm run check` and ends with
   `npx prettier --check` on every touched file; the Log records the record's bytes and sha256
   before and after, the head recorded and the moved readings, and the placeholder Log line names
   no path.

## Verify

```bash
M055_CAPTURE=1 node --experimental-strip-types --test scripts/tutor-record-shapes.test.mjs && node --experimental-strip-types --test scripts/tutor-record-shapes.test.mjs && npm run check && npx prettier --check research/raw/m055-record-shapes.json scripts/tutor-record-shapes.test.mjs
```

## Log

- pending — sliced by the planner at M082's plan gate. This Log records the re-derived record's bytes and sha256 before and after, the head recorded, the map rows and citations read, any fixed reading updated honestly and that no record was hand-edited.
- 2026-12-17: task reset to pending — plan-files named the head-pinned records research/raw/m078-ds-story-inputs.json, research/raw/m077-story-explain-inputs.json, research/raw/m076-story-gap-inputs.json and research/raw/m059-record-shapes.json whose capture.head is not this landing head; declare their reader suite scripts/trigger-payoff-unchanged.test.mjs instead of the records
- 2026-12-17: task reset to pending — plan-files named the head-pinned record research/raw/m081-verdict-claims.json (capture.head b334115bb2094b0797307cd6dac5faca87f1a6ec, captured at M081) whose capture.head is not this landing head; declare its reader suite scripts/trigger-payoff-inputs.test.mjs instead of the record
- 2026-12-17: task reset to pending — plan-files named the head-pinned record research/raw/m082-trigger-payoff-inputs.json (capture.head bcab982ab0aa17c5a61c0c7c61dfbe21f4981ec2, captured at M082 T001) whose capture.head is not this landing head; declare its reader suite scripts/trigger-payoff-record-shape.test.mjs instead of the record
- claims this task re-derives `research/raw/m055-record-shapes.json` at this head through its own armed writer (`M055_CAPTURE=1 node --experimental-strip-types --test scripts/tutor-record-shapes.test.mjs`) after T010 re-derived the M044 gate-shape and M059 record-shape records, byte-stable on a second armed run, its map carrying the three new records of this milestone and the re-derived records with every citation and artefact path resolving at this head, `scripts/tutor-record-shapes.test.mjs` green unarmed, any fixed reading that moved named honestly and updated here, and no record hand-edited, no suite, count, pin or tolerance weakened and no product source, fixture, manifest row or other record touched; the head-pinned records research/raw/m078-ds-story-inputs.json, research/raw/m081-verdict-claims.json, research/raw/m077-story-explain-inputs.json, research/raw/m076-story-gap-inputs.json, research/raw/m059-record-shapes.json and research/raw/m082-trigger-payoff-inputs.json whose capture.head is not this landing head are exempted in this Log and their reader suites `scripts/trigger-payoff-unchanged.test.mjs`, `scripts/trigger-payoff-inputs.test.mjs` and `scripts/trigger-payoff-record-shape.test.mjs` are declared instead
