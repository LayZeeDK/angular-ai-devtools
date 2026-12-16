---
id: T012
title: Re-derive the two story fixture records after the shape records
wave: 12
status: pending
deps: [T011]
agent: null
base: null
worktree: null
task_branch: null
files:
  - research/raw/m077-story-explain-inputs.json
  - research/raw/m076-story-gap-inputs.json
  - scripts/story-explain-inputs.test.mjs
  - scripts/story-gap-inputs.test.mjs
  - apps/angular-ai-devtools/src/app/panel-demo.spec.ts
  - scripts/gate-integrity.test.mjs
  - scripts/m076-verdict-claims.test.mjs
  - scripts/story-gap-mutants.test.mjs
  - scripts/story-gap.test.mjs
  - apps/angular-ai-devtools/src/app/story-explain.component.spec.ts
  - scripts/ds-story-inputs.test.mjs
  - scripts/m077-verdict-claims.test.mjs
  - scripts/story-explain-mutants.test.mjs
  - scripts/story-explain.test.mjs
  - scripts/capability-guidance-inputs.test.mjs
  - scripts/ds-panel-unchanged.test.mjs
  - scripts/ds-story-mutants.test.mjs
  - scripts/recordings-manifest.test.mjs
  - scripts/prompt-capability-guide.test.mjs
  - scripts/prompt-capability.test.mjs
  - scripts/copy-check.test.mjs
  - scripts/ds-tokens.test.mjs
  - scripts/gate-integrity-default-tasks.test.mjs
  - scripts/head-record.test.mjs
  - scripts/m067-verdict-claims.test.mjs
  - scripts/m068-verdict-claims.test.mjs
  - scripts/m069-verdict-claims.test.mjs
  - scripts/m075-verdict-claims.test.mjs
  - scripts/m078-verdict-claims.test.mjs
  - scripts/m079-verdict-claims.test.mjs
  - scripts/navigation-blocking.test.mjs
  - scripts/outlet-verdict-claims.test.mjs
  - scripts/prompt-capability-unchanged.test.mjs
  - scripts/storybook-mutants.test.mjs
  - scripts/token-baseline.test.mjs
  - scripts/chunk-failure-claims.test.mjs
  - scripts/guard-verdict-claims.test.mjs
  - scripts/m072-verdict-claims.test.mjs
  - scripts/m073-verdict-claims.test.mjs
  - scripts/m074-verdict-claims.test.mjs
  - scripts/tutor-answer.test.mjs
  - scripts/tutor-record-shapes.test.mjs
  - scripts/guard-record-shapes.test.mjs
  - scripts/outlet-record-shapes.test.mjs
  - scripts/teardown-leak-shapes.test.mjs
  - scripts/tutor-signals-shapes.test.mjs
  - scripts/teardown-leak.test.mjs
  - scripts/showcase-stories-inputs.test.mjs
  - scripts/showcase-panel-unchanged.test.mjs
---

# T012 — Re-derive the two story fixture records after the shape records

## Context

Two measurement records carry readings re-measured from the whole tree on every armed run:
`research/raw/m077-story-explain-inputs.json` counts the lines matching `story-explain|story
explain` over the tree, and `research/raw/m076-story-gap-inputs.json` records the panel, copy,
bundle, content-script, story-file and story-gap grep readings. T009 re-derived both at its head;
T010 then re-derived `research/raw/m044-gate-shapes.json` and
`research/raw/m059-record-shapes.json` and T011 re-derived `research/raw/m055-record-shapes.json` at
this head; those three shape records carry suite paths and record maps that spell the meanings the
story greps count, so their new bytes move the story fixture records T009 left behind and both are
stale again.

The two suites `scripts/story-explain-inputs.test.mjs` and `scripts/story-gap-inputs.test.mjs` are
the records' own armed writers, under `M077_CAPTURE=1` and `M076_CAPTURE=1`; both hold their
`capture.head` to `capture.head` rather than HEAD. T013 re-derives the stability record and runs the
project verify after this task.

## Approach

- Re-derive `research/raw/m077-story-explain-inputs.json` through its own armed writer
  `M077_CAPTURE=1 node --test scripts/story-explain-inputs.test.mjs`: the armed run writes only on a
  moved value, refuses a candidate that is not the fixed point of its own default derivation, and a
  second armed run moves no byte; its unarmed assertions run inside the same suite and must pass.
- Re-derive `research/raw/m076-story-gap-inputs.json` through its own armed writer `M076_CAPTURE=1
  node --test scripts/story-gap-inputs.test.mjs` with the same write-only-on-move rule, the same
  fixed-point refusal and a second armed run moving no byte; its fixed readings are the values this
  head measures and the honest update is made here if any moved, named in the Log, with no other
  assertion weakened.
- Confirm both unarmed runs are green and that neither record's `capture.head` moved; the recorded
  fixture inputs, the two suites' other assertions and every other record are untouched.
- Touch no product source, story, manifest, configuration and no other record; nothing is installed
  and no project-directory literal is added to either suite.

- Every suite the pinned-file closure names on a file this task changes is declared here and re-run
  where its assertion moves, so a landing cannot red a suite it did not declare; no earlier assertion
  is weakened and no expected count is loosened.

## Interface contract

None

## Intent coverage

- None

## Acceptance criteria

1. `research/raw/m077-story-explain-inputs.json` is re-derived at this head through its own armed
   writer `M077_CAPTURE=1 node --test scripts/story-explain-inputs.test.mjs` after the shape records
   landed; a second armed run moves no byte, the unarmed run is green and its `capture.head` is held
   to `capture.head` rather than HEAD.
2. `research/raw/m076-story-gap-inputs.json` is re-derived at this head through its own armed writer
   `M076_CAPTURE=1 node --test scripts/story-gap-inputs.test.mjs` after the shape records landed; a
   second armed run moves no byte, the unarmed run is green and its `capture.head` is held to
   `capture.head` rather than HEAD; where a fixed reading moved against T009's capture the suite's
   fixed reading is the value this head measures, named in the Log, with no other assertion
   weakened.
3. Neither record is hand-edited and no other record, manifest, configuration or product source is
   touched; no suite, pin or tolerance is weakened to reach the green.
4. The Verify runs both armed captures, `npm run check` and ends with `npx prettier --check` on
   every touched file; the Log records each record's bytes and sha256 before and after, the head
   each was captured at, the moved readings and that the idempotence runs moved no byte.

## Verify

```bash
M077_CAPTURE=1 node --test scripts/story-explain-inputs.test.mjs && M076_CAPTURE=1 node --test scripts/story-gap-inputs.test.mjs && npm run check && npx prettier --check research/raw/m077-story-explain-inputs.json research/raw/m076-story-gap-inputs.json scripts/story-explain-inputs.test.mjs scripts/story-gap-inputs.test.mjs
```

## Log

- pending — sliced by the planner at M080's plan gate. This Log records each record's bytes and sha256 before and after, the head it was captured at, the moved grep and fixture readings, the second armed run's idempotence and that no other assertion was weakened.
- 2026-12-16: task reset to pending — plan-files named undeclared head-pinned records (research/raw/m078-ds-story-inputs.json, research/raw/m078-verdict-claims.json, research/raw/m059-record-shapes.json, research/raw/m055-record-shapes.json) reached through their reader scripts/showcase-stories-inputs.test.mjs, and land refuses a declared recording whose capture.head is not the landing head, so this task declares that reader suite and exempts those records in this Log
- 2026-12-16: task reset to pending — plan-files named the head-pinned record research/raw/m080-showcase-stories-inputs.json undeclared by T012 (written by scripts/showcase-stories-inputs.test.mjs with M080_CAPTURE=1 and read by scripts/showcase-panel-unchanged.test.mjs) and land refuses a declared recording whose capture.head is not the landing head, so this task declares that reader suite scripts/showcase-panel-unchanged.test.mjs and exempts the record in this Log
