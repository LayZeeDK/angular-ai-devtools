---
id: T010
title: Re-derive the two story fixture records after the shape records
wave: 10
status: pending
deps: [T009]
agent: null
base: null
worktree: null
task_branch: null
files:
  - apps/angular-ai-devtools/src/app/panel-demo.spec.ts
  - apps/angular-ai-devtools/src/app/story-explain.component.spec.ts
  - research/raw/m076-story-gap-inputs.json
  - research/raw/m077-story-explain-inputs.json
  - scripts/chunk-failure-claims.test.mjs
  - scripts/copy-check.test.mjs
  - scripts/ds-tokens.test.mjs
  - scripts/gate-integrity-default-tasks.test.mjs
  - scripts/gate-integrity.test.mjs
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
  - scripts/navigation-blocking.test.mjs
  - scripts/outlet-record-shapes.test.mjs
  - scripts/outlet-verdict-claims.test.mjs
  - scripts/recordings-manifest.test.mjs
  - scripts/story-explain-inputs.test.mjs
  - scripts/story-explain-mutants.test.mjs
  - scripts/story-explain.test.mjs
  - scripts/story-gap-inputs.test.mjs
  - scripts/story-gap-mutants.test.mjs
  - scripts/story-gap.test.mjs
  - scripts/storybook-mutants.test.mjs
  - scripts/teardown-leak-shapes.test.mjs
  - scripts/teardown-leak.test.mjs
  - scripts/token-baseline.test.mjs
  - scripts/tutor-answer.test.mjs
  - scripts/tutor-record-shapes.test.mjs
  - scripts/tutor-signals-shapes.test.mjs
  - scripts/ds-story-inputs.test.mjs
  - research/raw/m078-ds-story-inputs.json
  - scripts/ds-panel-unchanged.test.mjs
  - scripts/ds-story-mutants.test.mjs
---

# T010 — Re-derive the two story fixture records after the shape records

## Context

Two M075-M077 measurement records carry a `measured` block derived from a git grep over the whole
tree: `research/raw/m077-story-explain-inputs.json` counts the lines matching
`story-explain|story explain` and `research/raw/m076-story-gap-inputs.json` counts the lines matching
`story-gap|story gap`, beside the panel, surface, digest, budget, recordings-row and content-script
pins they re-measure on every armed run. T008 re-derived both records after the stories and the
Storybook pin landed, and then T009 re-derived the three shape records
`research/raw/m044-gate-shapes.json`, `research/raw/m059-record-shapes.json` and
`research/raw/m055-record-shapes.json` at this head; those three records carry suite paths and
record maps that spell the meanings the two greps count, so their new bytes move both counts and the
two fixture records T008 left behind are stale again. The two suites
`scripts/story-explain-inputs.test.mjs` and `scripts/story-gap-inputs.test.mjs` are the records' own
armed writers, under `M077_CAPTURE=1` and `M076_CAPTURE=1`; both hold their `capture.head` to
`capture.head` rather than HEAD, and the recorded M075 fixture index
`research/raw/m075-storybook-preview.json` stays M075's and is not edited. T011 re-derives the
stability record and runs the project verify after this task.

## Approach

- Re-derive `research/raw/m077-story-explain-inputs.json` through its own armed writer
  `M077_CAPTURE=1 node --test scripts/story-explain-inputs.test.mjs`: the armed run writes only on a
  moved value, refuses a candidate that is not the fixed point of its own default derivation, and a
  second armed run moves no byte; its unarmed assertions run inside the same suite and must pass.
- Re-derive `research/raw/m076-story-gap-inputs.json` through its own armed writer
  `M076_CAPTURE=1 node --test scripts/story-gap-inputs.test.mjs` with the same write-only-on-move
  rule, the same fixed-point refusal and a second armed run moving no byte. Its fixed
  `storyGap.matches` reading in the suite is the value this head measures; if the count T009 moved
  differs from the one T008 wrote, the honest update is made here and named in the Log, with no
  other assertion weakened.
- Confirm both unarmed runs are green and that neither record's `capture.head` moved; the recorded
  M075 fixture index, the two suites' other assertions and every other record are untouched.
- Touch no product source, no manifest and no other record; nothing is installed and no
  `.project/` literal is added to either suite.

- Every suite the pinned-file closure names on a file this task changes is declared here and re-run
  where its assertion moves, so a landing cannot red a suite it did not declare; no earlier assertion
  is weakened and no expected count is loosened.

## Interface contract

None

## Intent coverage

- None

## Acceptance criteria

1. `research/raw/m077-story-explain-inputs.json` is re-derived at this head through its own armed
   writer `M077_CAPTURE=1 node --test scripts/story-explain-inputs.test.mjs` after T009's shape
   records landed; a second armed run moves no byte, the unarmed run is green and its `capture.head`
   is held to `capture.head` rather than HEAD.
2. `research/raw/m076-story-gap-inputs.json` is re-derived at this head through its own armed
   writer `M076_CAPTURE=1 node --test scripts/story-gap-inputs.test.mjs` after T009's shape records
   landed; a second armed run moves no byte, the unarmed run is green and its `capture.head` is held
   to `capture.head` rather than HEAD; where T009 moved the grep count the suite's fixed reading is
   the value this head measures, named in the Log, with no other assertion weakened.
3. Neither record is hand-edited and no M075 fixture index, other record or manifest is touched; no
   suite, pin or tolerance is weakened to reach the green.
4. The Verify runs both armed captures, `npm run check` and `npx prettier --check` on every touched
   file; the Log records each record's bytes and sha256 before and after, the head each was captured
   at, the moved grep counts and that the idempotence runs moved no byte.

## Verify

```bash
M077_CAPTURE=1 node --test scripts/story-explain-inputs.test.mjs && M076_CAPTURE=1 node --test scripts/story-gap-inputs.test.mjs && npm run check && npx prettier --check scripts/story-explain-inputs.test.mjs scripts/story-gap-inputs.test.mjs research/raw/m077-story-explain-inputs.json research/raw/m076-story-gap-inputs.json
```

## Log

- pending — sliced by the planner at M078's plan gate. This Log records each fixture record's bytes and sha256 before and after, the head it was captured at, the moved grep counts, the second armed run's idempotence and that no other assertion was weakened.
- 2026-12-16: task reset to pending — plan-files requires scripts/ds-story-inputs.test.mjs declared by T010
- 2026-12-16: task reset to pending — plan-files requires research/raw/m078-ds-story-inputs.json declared by T010
- 2026-12-16: task reset to pending — plan-files requires scripts/ds-panel-unchanged.test.mjs declared by T010
- 2026-12-16: task reset to pending — plan-files requires scripts/ds-story-mutants.test.mjs declared by T010
