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
  - scripts/story-gap-inputs.test.mjs
  - scripts/story-explain-inputs.test.mjs
  - research/raw/m076-story-gap-inputs.json
  - research/raw/m077-story-explain-inputs.json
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

# T009 — Update the story fixture readings and re-derive the two story input records

## Context

Two M076-M077 measurement suites pin fixed readings this milestone moved, and their records are
re-derived by their own armed writers. `scripts/story-gap-inputs.test.mjs` records the panel, copy,
bundle, content-script, story-file and story-gap grep readings at `research/raw/m076-story-gap-inputs.json`;
its `measured.storyFiles: 5` counted the five design-system `.stories.*` files M078 landed and the
six showcase story files T002 added move that count to eleven, beside the two recording rows T001
and T008 added and the story-gap grep count the new suites and records move. Its record's
`capture.head` is held to itself rather than HEAD.

`scripts/story-explain-inputs.test.mjs` measures the story-explain grep reading over the tree,
beside the panel, copy, bundle, recordings-row, content-script and story-file pins, at
`research/raw/m077-story-explain-inputs.json`; its `measured.storyFiles: 5` moves to eleven the same
way and the new suites and records move its grep reading. Both records were re-derived by the M079
last tasks the same way when that landing moved their counts. T012 re-derives both once more after
T010 and T011 re-derive the shape records whose bytes move the greps; this task's capture makes the
two suites and their records green at this head.

## Approach

- Update the fixed readings of `scripts/story-gap-inputs.test.mjs` honestly where this head moved
  them — the story-file count to eleven, the recordings row count to the exact number
  `scripts/recordings.json` carries beside this record's own row, and the story-gap grep count to
  the exact count this head's git grep prints — with every other assertion, mutant and pin
  unchanged and no exclusion list changed.
- Update the fixed readings of `scripts/story-explain-inputs.test.mjs` honestly where this head
  moved them — the story-file count to eleven, the recordings row count beside its own row, and the
  exact `storyExplain.matches` count this head's git grep prints — with no other assertion weakened
  and no exclusion list changed.
- Re-derive `research/raw/m076-story-gap-inputs.json` through `M076_CAPTURE=1 node --test
  scripts/story-gap-inputs.test.mjs`: the armed run writes only on a moved value, refuses a
  candidate that is not the fixed point of its own default derivation, and a second armed run moves
  no byte.
- Re-derive `research/raw/m077-story-explain-inputs.json` through `M077_CAPTURE=1 node --test
  scripts/story-explain-inputs.test.mjs`, with the same write-only-on-move rule and a second armed
  run moving no byte.
- Re-run the readers of both records — `scripts/story-gap.test.mjs`, `scripts/story-gap-mutants.test.mjs`,
  `scripts/story-explain.test.mjs`, `scripts/story-explain-mutants.test.mjs`, the verdict-claims
  suites that cite them and `apps/angular-ai-devtools/src/app/panel-demo.spec.ts` — so a moved value
  reddens here rather than in the project verify.
- Touch no product source, story, manifest, configuration, other record or project file; nothing is
  installed and no project-directory literal is added to either suite.

- Every suite the pinned-file closure names on a file this task changes is declared here and re-run
  where its assertion moves, so a landing cannot red a suite it did not declare; no earlier assertion
  is weakened and no expected count is loosened.

## Interface contract

None

## Intent coverage

- None

## Acceptance criteria

1. `scripts/story-gap-inputs.test.mjs` carries the readings this head measures — the story-file
   count at eleven, the recordings row count beside this record's own row and the exact story-gap
   grep count this head prints — with every other assertion, mutant and pin unchanged and no
   exclusion list changed.
2. `scripts/story-explain-inputs.test.mjs` carries the readings this head measures — its story-file
   count at eleven, its recordings row count and the exact `storyExplain.matches` count this head
   prints — with every other assertion, mutant and exclusion unchanged.
3. `research/raw/m076-story-gap-inputs.json` is re-derived at this head through its own armed writer
   `M076_CAPTURE=1 node --test scripts/story-gap-inputs.test.mjs`; a second armed run moves no byte,
   the unarmed run is green and its `capture.head` is held to `capture.head` rather than HEAD.
4. `research/raw/m077-story-explain-inputs.json` is re-derived at this head through its own armed
   writer `M077_CAPTURE=1 node --test scripts/story-explain-inputs.test.mjs`; a second armed run
   moves no byte, the unarmed run is green and its `capture.head` is held to `capture.head` rather
   than HEAD.
5. Neither record is hand-edited and no product source, story, manifest, configuration or other
   record is touched; no suite, pin or tolerance is weakened to reach the green; the readers of both
   records are re-run green at this head.
6. The Verify runs both armed captures, `npm run check` and ends with `npx prettier --check` on
   every touched file; the Log records each record's bytes and sha256 before and after, the head
   each was captured at, the moved readings, the grep match counts and that the second armed runs
   moved no byte.

## Verify

```bash
M076_CAPTURE=1 node --test scripts/story-gap-inputs.test.mjs && M077_CAPTURE=1 node --test scripts/story-explain-inputs.test.mjs && npm run check && npx prettier --check scripts/story-gap-inputs.test.mjs scripts/story-explain-inputs.test.mjs research/raw/m076-story-gap-inputs.json research/raw/m077-story-explain-inputs.json
```

## Log

- pending — sliced by the planner at M080's plan gate. This Log records each fixture record's bytes and sha256 before and after, the head it was captured at, the moved story-file, recordings-row and grep readings, the second armed run's idempotence and that no other assertion was weakened.
- 2026-12-16: task reset to pending — plan-files named five head-pinned records undeclared by T009 (research/raw/m078-ds-story-inputs.json, research/raw/m078-verdict-claims.json, research/raw/m059-record-shapes.json, research/raw/m055-record-shapes.json and research/raw/m080-showcase-stories-inputs.json, written by armed writer suites T009 declares and read by scripts/showcase-stories-inputs.test.mjs) and land refuses a declared recording whose capture.head is not the landing head, so this task declares the reader suite scripts/showcase-stories-inputs.test.mjs instead and exempts the records in this Log, touching no record
- 2026-12-16: task reset to pending — plan-files named the head-pinned record research/raw/m080-showcase-stories-inputs.json undeclared by T009 (written by scripts/showcase-stories-inputs.test.mjs with M080_CAPTURE=1 and read by scripts/showcase-panel-unchanged.test.mjs) and land refuses a declared recording whose capture.head is not the landing head, so this task declares that reader suite scripts/showcase-panel-unchanged.test.mjs instead and exempts the record in this Log, touching no record
