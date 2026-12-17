---
id: T008
title: Land this milestone's verdict-claims recordings-manifest row and prove the manifest
wave: 8
status: pending
deps: [T007]
agent: null
base: null
worktree: null
task_branch: null
files:
  - scripts/recordings.json
  - scripts/recordings-manifest.test.mjs
  - scripts/gate-integrity.test.mjs
  - scripts/extension-playwright-assertions.test.mjs
  - apps/angular-ai-devtools/src/app/panel-demo.spec.ts
  - scripts/answer-block.test.mjs
  - scripts/prompt-capability-guide.test.mjs
  - scripts/defer-payload-record-shape.test.mjs
  - scripts/capability-guidance-inputs.test.mjs
  - scripts/defer-payload-cost-inputs.test.mjs
  - scripts/showcase-panel-unchanged.test.mjs
  - apps/angular-ai-devtools/src/app/story-explain.component.spec.ts
  - scripts/prompt-capability.test.mjs
  - scripts/defer-payload-unchanged.test.mjs
  - apps/angular-ai-devtools/src/app/prompt-capability-absent.spec.ts
  - scripts/answer-record-shape.test.mjs
  - scripts/defer-payload-cannot-tell.test.mjs
  - scripts/showcase-stories-inputs.test.mjs
  - scripts/m081-verdict-claims.test.mjs
  - scripts/prompt-capability-absent.test.mjs
  - scripts/showcase-data.test.mjs
  - scripts/defer-payload-pane.test.mjs
  - scripts/ds-panel-unchanged.test.mjs
  - scripts/ds-story-inputs.test.mjs
  - scripts/story-gap-mutants.test.mjs
  - scripts/ds-story-mutants.test.mjs
  - scripts/story-explain-inputs.test.mjs
  - scripts/story-explain-mutants.test.mjs
  - scripts/story-gap.test.mjs
  - scripts/story-explain.test.mjs
  - scripts/story-gap-inputs.test.mjs
  - scripts/storybook-index.test.mjs
  - scripts/storybook-mutants.test.mjs
  - scripts/storybook-reader.test.mjs
  - apps/angular-ai-devtools-extension-e2e/src/extension.spec.ts
  - apps/angular-ai-devtools-extension-e2e/src/storybook-preview.spec.ts
  - apps/angular-ai-devtools/src/app/answer-block.component.spec.ts
  - apps/angular-ai-devtools/src/app/explainer-answer-record.spec.ts
  - apps/angular-ai-devtools/src/app/harness-loader-measure.spec.ts
  - scripts/copy-check.test.mjs
  - scripts/defer-payload-cost.test.mjs
  - scripts/ds-tokens.test.mjs
  - scripts/gate-integrity-default-tasks.test.mjs
  - scripts/head-record.test.mjs
  - scripts/m067-verdict-claims.test.mjs
  - scripts/m068-verdict-claims.test.mjs
  - scripts/m069-verdict-claims.test.mjs
  - scripts/m074-verdict-claims.test.mjs
  - scripts/m075-verdict-claims.test.mjs
  - scripts/m076-verdict-claims.test.mjs
  - scripts/m077-verdict-claims.test.mjs
  - scripts/m078-verdict-claims.test.mjs
  - scripts/m079-verdict-claims.test.mjs
  - scripts/m080-verdict-claims.test.mjs
  - scripts/navigation-blocking.test.mjs
  - scripts/outlet-verdict-claims.test.mjs
  - scripts/prompt-capability-unchanged.test.mjs
  - scripts/showcase-inventory.test.mjs
  - scripts/token-baseline.test.mjs
  - scripts/chunk-failure-claims.test.mjs
  - scripts/guard-verdict-claims.test.mjs
  - scripts/m072-verdict-claims.test.mjs
  - scripts/m073-verdict-claims.test.mjs
  - scripts/tutor-answer.test.mjs
  - scripts/guard-record-shapes.test.mjs
  - scripts/outlet-record-shapes.test.mjs
  - scripts/teardown-leak-shapes.test.mjs
  - scripts/tutor-record-shapes.test.mjs
  - scripts/tutor-signals-shapes.test.mjs
  - scripts/teardown-leak.test.mjs
  - scripts/trigger-payoff-unchanged.test.mjs
  - scripts/trigger-payoff-inputs.test.mjs
  - scripts/trigger-payoff-record-shape.test.mjs
  - scripts/m082-verdict-claims.test.mjs
  - scripts/trigger-payoff.test.mjs
  - scripts/trigger-payoff-cannot-tell.test.mjs
  - scripts/trigger-payoff-pane.test.mjs
---

# T008 — Land this milestone's verdict-claims recordings-manifest row and prove the manifest

## Context

research/raw/m082-verdict-claims.json was written by T007 through its own armed writer and is not
yet declared in `scripts/recordings.json`. The manifest carries one row per recording as
`{ recording, suite, arm }`, and `scripts/recordings-manifest.test.mjs` holds every row to four
sides: the row exists, its suite path exists, the suite names the record's basename and reads its
arm env, and the record's own `capture.command` names that suite and arm. T001 landed the baseline
inputs record's row and T002 the trigger-payoff record's row, taking the manifest from 45 to 47 rows;
this task lands the census row (the 48th) and proves the manifest on all four sides with its deleted
and re-armed mutants, no earlier row dropped and no expected count loosened.
`scripts/recordings.json` is the one manifest this milestone's later record re-derivations count;
landing this row before T009 makes every row count at this head current without editing any record in
this task.

## Approach

- Append one row to `scripts/recordings.json` for `research/raw/m082-verdict-claims.json` naming
  `scripts/m082-verdict-claims.test.mjs` and `M082_CAPTURE=1`, beside the existing rows and dropping
  none; keep the JSON formatting and the existing row order.
- Run `node --test scripts/recordings-manifest.test.mjs` and confirm all four sides are green for the
  new row and every earlier row, with the census row's deleted and re-armed mutants reddening by
  name; re-run `node --test scripts/m082-verdict-claims.test.mjs` unarmed and confirm the census is
  green at this head without its record's bytes moving.
- Re-run the suites that pin the manifest — `scripts/recordings-manifest.test.mjs`,
  `scripts/m082-verdict-claims.test.mjs` and the manifest-reading measurement suites that read rows at
  this head — so a count the new row moves is found here rather than in the project verify; do not
  weaken any assertion and do not loosen any expected count.
- Re-derive no record in this task: the census record's bytes and `capture.head` stay as T007 wrote
  them, and no other record under `research/raw/` is written or edited. No product source,
  dependency, configuration or panel file is touched.

- Every suite the pinned-file closure names on a file this task changes is declared here and re-run
  where its assertion moves, so a landing cannot red a suite it did not declare; no earlier assertion
  is weakened and no expected count is loosened.

## Interface contract

None

## Intent coverage

- None

## Acceptance criteria

1. `scripts/recordings.json` carries exactly one added row for
   `research/raw/m082-verdict-claims.json` naming `scripts/m082-verdict-claims.test.mjs` and
   `M082_CAPTURE=1`, with no earlier row dropped or changed, and the manifest now carries the three
   m082 records T001, T002 and T007 wrote.
2. `node --test scripts/recordings-manifest.test.mjs` is green on all four sides for the census row
   and every earlier row, and its deleted-row and re-armed mutants redden naming the record, the
   suite or the arm they changed.
3. `node --test scripts/m082-verdict-claims.test.mjs` is green unarmed at this head with the census
   record's bytes and `capture.head` unmoved, and the manifest-reading suites the new row moves are
   re-run green with no assertion weakened and no expected count loosened.
4. No record under `research/raw/` is written, re-derived or hand-edited in this task, and no
   product source, dependency, configuration or panel file is touched.
5. The Verify runs the manifest suite beside the census suite, `npm run check` and ends with
   `npx prettier --check` on every touched file; the Log records the row landed, the four manifest
   sides read, the manifest row count after the landing and that no record was re-derived, and the
   placeholder Log line names no path.

## Verify

```bash
node --experimental-strip-types --test scripts/recordings-manifest.test.mjs scripts/m082-verdict-claims.test.mjs && npm run check && npx prettier --check scripts/recordings.json scripts/recordings-manifest.test.mjs
```

## Log

- pending — sliced by the planner at M082's plan gate. This Log records the row landed, the four manifest sides read, the row count after the landing, the suites re-run and that no record was re-derived or hand-edited.
- 2026-12-17: task reset to pending — plan-files names the head-pinned records research/raw/m078-ds-story-inputs.json, research/raw/m077-story-explain-inputs.json, research/raw/m076-story-gap-inputs.json, research/raw/m059-record-shapes.json and research/raw/m055-record-shapes.json whose capture.head is not this landing head; declare their reader suite scripts/trigger-payoff-unchanged.test.mjs instead of the records
- 2026-12-17: task reset to pending — plan-files names the head-pinned record research/raw/m081-verdict-claims.json whose capture.head is not this landing head; declare its reader suite scripts/trigger-payoff-inputs.test.mjs instead of the record
- 2026-12-17: task reset to pending — plan-files names the head-pinned record research/raw/m082-trigger-payoff-inputs.json whose capture.head is not this landing head; declare its reader suite scripts/trigger-payoff-record-shape.test.mjs instead of the record
- 2026-12-17: task reset to pending — plan-files names the census suite scripts/m082-verdict-claims.test.mjs which reads scripts/recordings.json and the head-pinned record research/raw/m082-trigger-payoff-record.json whose capture.head is not this landing head; declare the census suite instead of the record
- 2026-12-17: task reset to pending — plan-files names the manifest reader suite scripts/trigger-payoff.test.mjs which reads scripts/recordings.json and writes the head-pinned record research/raw/m082-trigger-payoff-record.json whose capture.head is not this landing head; declare the suite instead of the record
- 2026-12-17: task reset to pending — plan-files names the reader suite scripts/trigger-payoff-cannot-tell.test.mjs of the head-pinned record research/raw/m082-trigger-payoff-record.json whose capture.head is not this landing head; declare the reader suite instead of the record
- 2026-12-17: task reset to pending — plan-files names the reader suite scripts/trigger-payoff-pane.test.mjs of the head-pinned record research/raw/m082-trigger-payoff-record.json whose capture.head is not this landing head; declare the reader suite instead of the record
