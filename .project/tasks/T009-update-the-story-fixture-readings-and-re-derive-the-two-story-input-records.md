---
id: T009
title: Update the story fixture readings and re-derive the two story input records
wave: 9
status: pending
deps: [T008]
agent: null
base: null
worktree: null
task_branch: null
files:
  - scripts/ds-story-inputs.test.mjs
  - scripts/story-explain-inputs.test.mjs
  - research/raw/m078-ds-story-inputs.json
  - research/raw/m077-story-explain-inputs.json
  - apps/angular-ai-devtools/src/app/story-explain.component.spec.ts
  - scripts/m077-verdict-claims.test.mjs
  - scripts/story-explain-mutants.test.mjs
  - scripts/story-explain.test.mjs
  - scripts/ds-panel-unchanged.test.mjs
  - scripts/ds-story-mutants.test.mjs
  - scripts/gate-integrity.test.mjs
  - scripts/m078-verdict-claims.test.mjs
  - scripts/recordings-manifest.test.mjs
  - scripts/tutor-answer.test.mjs
  - scripts/copy-check.test.mjs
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
  - scripts/navigation-blocking.test.mjs
  - scripts/chunk-failure-claims.test.mjs
  - scripts/outlet-record-shapes.test.mjs
  - scripts/outlet-verdict-claims.test.mjs
  - scripts/story-gap-inputs.test.mjs
  - scripts/story-gap-mutants.test.mjs
  - apps/angular-ai-devtools/src/app/panel-demo.spec.ts
  - scripts/story-gap.test.mjs
  - scripts/storybook-mutants.test.mjs
  - scripts/teardown-leak-shapes.test.mjs
  - scripts/token-baseline.test.mjs
  - scripts/teardown-leak.test.mjs
  - scripts/tutor-record-shapes.test.mjs
  - scripts/tutor-signals-shapes.test.mjs
  - research/raw/m079-capability-guidance-inputs.json
---

# T009 — Update the story fixture readings and re-derive the two story input records

## Context

Two M077-M078 measurement suites excluded from the milestone's own story scope still pin fixed
readings this milestone moves, and their records are re-derived by their own armed writers.

`scripts/ds-story-inputs.test.mjs` asserts the budget constants it parses from
`scripts/panel-bundle-budget.test.mjs` — its recorded M077 68.41 kB move to the 603.85 kB ceiling —
and a fixed recordings-row count beside its own row. T006 declared M079's measured share in
`MILESTONE_BUDGET_MOVE`, moving the milestone, `costKb` and ceiling, and T001 and T007 added the
milestone's two recording rows, so this suite's fixed assertions move honestly to the values this
head measures. Its record is `research/raw/m078-ds-story-inputs.json`, whose `capture.head` is held
to itself rather than HEAD and whose pre-milestone Storybook absence is frozen provenance.

`scripts/story-explain-inputs.test.mjs` measures the story-explain grep reading over the tree, which
this milestone's new suites and records move, beside the panel, copy, bundle, recordings-row,
content-script and story-file pins; its record is `research/raw/m077-story-explain-inputs.json`,
whose `capture.head` is held to itself rather than HEAD.

Both records were re-derived by the M078 last task the same way when its own landing moved their
counts. T012 re-derives both once more after T010 and T011 re-derive the shape records whose bytes
move the greps; this task's capture makes the two suites and their records green at this head.

## Approach

- Update the fixed readings of `scripts/ds-story-inputs.test.mjs` honestly: `MILESTONE_BUDGET_MOVE`
  names M079 with the `costKb` and ceiling T006 declared, `PRE_MILESTONE_INITIAL_KB` stays 535.44 kB
  and `EXPECTED_INITIAL_BUDGET` stays `520kb`/`1mb`, the `recordingsRows` reading is the exact count
  `scripts/recordings.json` carries beside this record's own row, and every other assertion, mutant
  and pin stays unchanged.
- Update the fixed readings of `scripts/story-explain-inputs.test.mjs` honestly where this head
  moved them — its bundle reading is derived from the budget suite and its `storyExplain.matches`
  reading is the exact count this head's git grep prints — with no other assertion weakened and no
  exclusion list changed.
- Re-derive `research/raw/m078-ds-story-inputs.json` through `M078_CAPTURE=1 node --test
  scripts/ds-story-inputs.test.mjs`: the armed run writes only on a moved value, refuses a
  candidate that is not the fixed point of its own default derivation, and a second armed run moves
  no byte.
- Re-derive `research/raw/m077-story-explain-inputs.json` through `M077_CAPTURE=1 node --test
  scripts/story-explain-inputs.test.mjs`, with the same write-only-on-move rule and a second armed
  run moving no byte.
- Re-run the readers of both records — `scripts/ds-story-variants.test.mjs`,
  `scripts/ds-panel-unchanged.test.mjs`, `scripts/ds-story-mutants.test.mjs`,
  `scripts/story-explain.test.mjs`, `scripts/story-explain-mutants.test.mjs` and
  `scripts/m077-verdict-claims.test.mjs` — so a moved value reddens here rather than in the project
  verify.
- Touch no product source, no manifest, no other record and no `.project` file; nothing is installed
  and no project-directory literal is added to either suite.

- Every suite the pinned-file closure names on a file this task changes is declared here and re-run
  where its assertion moves, so a landing cannot red a suite it did not declare; no earlier assertion
  is weakened and no expected count is loosened.

## Interface contract

None

## Intent coverage

- None

## Acceptance criteria

1. `scripts/ds-story-inputs.test.mjs` carries the readings this head measures: `MILESTONE_BUDGET_MOVE`
   names M079 with T006's `costKb` and ceiling, `PRE_MILESTONE_INITIAL_KB` 535.44 and
   `EXPECTED_INITIAL_BUDGET` `520kb`/`1mb` unchanged, and the `recordingsRows` count is the exact
   number of rows `scripts/recordings.json` carries beside this record's own row, with every other
   assertion, mutant and pin unchanged.
2. `scripts/story-explain-inputs.test.mjs` carries the readings this head measures — its bundle
   reading from the budget suite and the exact `storyExplain.matches` count this head prints — with
   every other assertion, mutant and exclusion unchanged.
3. `research/raw/m078-ds-story-inputs.json` is re-derived at this head through its own armed writer
   `M078_CAPTURE=1 node --test scripts/ds-story-inputs.test.mjs`; a second armed run moves no byte,
   the unarmed run is green and its `capture.head` is held to `capture.head` rather than HEAD.
4. `research/raw/m077-story-explain-inputs.json` is re-derived at this head through its own armed
   writer `M077_CAPTURE=1 node --test scripts/story-explain-inputs.test.mjs`; a second armed run
   moves no byte, the unarmed run is green and its `capture.head` is held to `capture.head` rather
   than HEAD.
5. Neither record is hand-edited and no product source, manifest or other record is touched; no
   suite, pin or tolerance is weakened to reach the green; the readers of both records are re-run
   green at this head.
6. The Verify runs both armed captures, `npm run check` and ends with `npx prettier --check` on
   every touched file; the Log records each record's bytes and sha256 before and after, the head
   each was captured at, the moved readings, the grep match count and that the idempotence runs
   moved no byte.

## Verify

```bash
M078_CAPTURE=1 node --test scripts/ds-story-inputs.test.mjs && M077_CAPTURE=1 node --test scripts/story-explain-inputs.test.mjs && npm run check && npx prettier --check scripts/ds-story-inputs.test.mjs scripts/story-explain-inputs.test.mjs research/raw/m078-ds-story-inputs.json research/raw/m077-story-explain-inputs.json
```

## Log

- pending — sliced by the planner at M079's plan gate. This Log records each fixture record's bytes and sha256 before and after, the head it was captured at, the moved budget and recordings-row readings, the grep match count, the second armed run's idempotence and that no other assertion was weakened.
- 2026-12-16: task reset to pending — plan-files requires research/raw/m077-verdict-claims.json declared: scripts/m077-verdict-claims.test.mjs writes it with M077_CAPTURE=1, and scripts/recordings-manifest.test.mjs reads it
- 2026-12-16: task reset to pending — plan-files requires apps/angular-ai-devtools/src/app/story-explain.component.spec.ts declared: it reads research/raw/m077-story-explain-inputs.json
- 2026-12-16: task reset to pending — plan-files requires scripts/m077-verdict-claims.test.mjs declared: it reads research/raw/m077-story-explain-inputs.json
- 2026-12-16: task reset to pending — plan-files requires scripts/story-explain-mutants.test.mjs declared: it reads research/raw/m077-story-explain-inputs.json
- 2026-12-16: task reset to pending — plan-files requires scripts/story-explain.test.mjs declared: it reads research/raw/m077-story-explain-inputs.json
- 2026-12-16: task reset to pending — plan-files requires scripts/ds-panel-unchanged.test.mjs declared: it reads research/raw/m078-ds-story-inputs.json
- 2026-12-16: task reset to pending — plan-files requires scripts/ds-story-mutants.test.mjs declared: it reads research/raw/m078-ds-story-inputs.json
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/gate-integrity.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/m078-verdict-claims.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/recordings-manifest.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/tutor-answer.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/copy-check.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/ds-tokens.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/gate-integrity-default-tasks.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/guard-record-shapes.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/guard-verdict-claims.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare research/raw/m063-record-shapes.json
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/head-record.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/m067-verdict-claims.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/m068-verdict-claims.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/m069-verdict-claims.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/m072-verdict-claims.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/m073-verdict-claims.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/m074-verdict-claims.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/m075-verdict-claims.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/m076-verdict-claims.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/navigation-blocking.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/chunk-failure-claims.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/outlet-record-shapes.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/outlet-verdict-claims.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/story-gap-inputs.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/story-gap-mutants.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare research/raw/m076-story-gap-inputs.json
- 2026-12-16: task reset to pending — pinned-file closure: declare apps/angular-ai-devtools/src/app/panel-demo.spec.ts
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/story-gap.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/storybook-mutants.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/teardown-leak-shapes.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/token-baseline.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare research/raw/m059-record-shapes.json
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/teardown-leak.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/tutor-record-shapes.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/tutor-signals-shapes.test.mjs
- 2026-12-16: task reset to pending — plan-files closure: drop forced record research/raw/m059-record-shapes.json and declare its readers
- 2026-12-16: task reset to pending — plan-files closure: drop forced record research/raw/m063-record-shapes.json and declare its readers
- 2026-12-16: task reset to pending — plan-files closure: drop forced record research/raw/m076-story-gap-inputs.json and declare its readers
- 2026-12-16: task reset to pending — plan-files closure: drop forced record research/raw/m077-verdict-claims.json and declare its readers
- 2026-12-16: task reset to pending — plan-files requires research/raw/m079-capability-guidance-inputs.json declared: scripts/capability-guidance-inputs.test.mjs writes it with M079_CAPTURE=1, and scripts/prompt-capability-guide.test.mjs reads it
