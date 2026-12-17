---
id: T008
title: Land this milestone's verdict-claims recordings-manifest row and prove the manifest
wave: 8
status: done
deps: [T007]
agent: build_T008
base: 6fe6eca143d5783c5f5db8d4868e4603b9ae72a1
worktree: null
task_branch: null
files:
  - scripts/recordings.json
  - scripts/recordings-manifest.test.mjs
  - scripts/extension-playwright-assertions.test.mjs
  - apps/angular-ai-devtools/src/app/panel-demo.spec.ts
  - scripts/answer-block.test.mjs
  - scripts/gate-integrity.test.mjs
  - scripts/prompt-capability-guide.test.mjs
  - scripts/capability-guidance-inputs.test.mjs
  - scripts/showcase-stories-inputs.test.mjs
  - scripts/showcase-panel-unchanged.test.mjs
  - apps/angular-ai-devtools/src/app/story-explain.component.spec.ts
  - apps/angular-ai-devtools-extension-e2e/src/extension.spec.ts
  - apps/angular-ai-devtools-extension-e2e/src/storybook-preview.spec.ts
  - apps/angular-ai-devtools/src/app/answer-block.component.spec.ts
  - apps/angular-ai-devtools/src/app/explainer-answer-record.spec.ts
  - apps/angular-ai-devtools/src/app/harness-loader-measure.spec.ts
  - apps/angular-ai-devtools/src/app/prompt-capability-absent.spec.ts
  - scripts/answer-record-shape.test.mjs
  - scripts/prompt-capability.test.mjs
  - scripts/ds-panel-unchanged.test.mjs
  - scripts/ds-story-inputs.test.mjs
  - scripts/story-gap-mutants.test.mjs
  - scripts/copy-check.test.mjs
  - scripts/ds-story-mutants.test.mjs
  - scripts/ds-tokens.test.mjs
  - scripts/gate-integrity-default-tasks.test.mjs
  - scripts/head-record.test.mjs
  - scripts/prompt-capability-absent.test.mjs
  - scripts/showcase-data.test.mjs
  - scripts/story-explain-mutants.test.mjs
  - scripts/story-gap.test.mjs
  - scripts/m067-verdict-claims.test.mjs
  - scripts/m068-verdict-claims.test.mjs
  - scripts/m069-verdict-claims.test.mjs
  - scripts/m074-verdict-claims.test.mjs
  - scripts/m075-verdict-claims.test.mjs
  - scripts/story-explain-inputs.test.mjs
  - scripts/story-explain.test.mjs
  - scripts/m076-verdict-claims.test.mjs
  - scripts/m077-verdict-claims.test.mjs
  - scripts/m078-verdict-claims.test.mjs
  - scripts/m079-verdict-claims.test.mjs
  - scripts/m080-verdict-claims.test.mjs
  - scripts/story-gap-inputs.test.mjs
  - scripts/navigation-blocking.test.mjs
  - scripts/outlet-verdict-claims.test.mjs
  - scripts/prompt-capability-unchanged.test.mjs
  - scripts/showcase-inventory.test.mjs
  - scripts/storybook-mutants.test.mjs
  - scripts/storybook-index.test.mjs
  - scripts/chunk-failure-claims.test.mjs
  - scripts/guard-verdict-claims.test.mjs
  - scripts/m072-verdict-claims.test.mjs
  - scripts/m073-verdict-claims.test.mjs
  - scripts/token-baseline.test.mjs
  - scripts/storybook-reader.test.mjs
  - scripts/tutor-answer.test.mjs
  - scripts/tutor-record-shapes.test.mjs
  - scripts/guard-record-shapes.test.mjs
  - scripts/outlet-record-shapes.test.mjs
  - scripts/teardown-leak-shapes.test.mjs
  - scripts/tutor-signals-shapes.test.mjs
  - scripts/teardown-leak.test.mjs
  - scripts/defer-payload-unchanged.test.mjs
  - scripts/defer-payload-cost-inputs.test.mjs
  - scripts/defer-payload-record-shape.test.mjs
  - scripts/defer-payload-cost.test.mjs
  - scripts/defer-payload-cannot-tell.test.mjs
  - scripts/defer-payload-pane.test.mjs
  - scripts/m081-verdict-claims.test.mjs
---

# T008 — Land this milestone's verdict-claims recordings-manifest row and prove the manifest

## Context

research/raw/m081-verdict-claims.json was written by T007 through its own armed writer and is not
yet declared in `scripts/recordings.json`. The manifest carries one row per recording as
`{ recording, suite, arm }`, and `scripts/recordings-manifest.test.mjs` holds every row to four sides:
the row exists, its suite path exists, the suite names the record's basename and reads its arm env,
and the record's own `capture.command` names that suite and arm. T001 landed the baseline inputs
record's row and T002 the defer-payload record's row, taking the manifest from 42 to 44 rows; this
task lands the census row (the 45th) and proves the manifest on all four sides with its deleted and
re-armed mutants, no earlier row dropped and no expected count loosened. `scripts/recordings.json`
is the one manifest this milestone's later record re-derivations count; landing this row before T009
makes every row count at this head current without editing any record in this task.

## Approach

- Append one row to `scripts/recordings.json` for `research/raw/m081-verdict-claims.json` naming
  `scripts/m081-verdict-claims.test.mjs` and `M081_CAPTURE=1`, beside the existing rows and dropping
  none; keep the JSON formatting and the existing row order.
- Run `node --test scripts/recordings-manifest.test.mjs` and confirm all four sides are green for the
  new row and every earlier row, with the census row's deleted and re-armed mutants reddening by
  name; re-run `node --test scripts/m081-verdict-claims.test.mjs` unarmed and confirm the census is
  green at this head without its record's bytes moving.
- Re-run the suites that pin the manifest — `scripts/recordings-manifest.test.mjs`,
  `scripts/m081-verdict-claims.test.mjs` and the manifest-reading measurement suites that read rows at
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
   `research/raw/m081-verdict-claims.json` naming `scripts/m081-verdict-claims.test.mjs` and
   `M081_CAPTURE=1`, with no earlier row dropped or changed, and the manifest now carries the three
   m081 records T001, T002 and T007 wrote.
2. `node --test scripts/recordings-manifest.test.mjs` is green on all four sides for the census row
   and every earlier row, and its deleted-row and re-armed mutants redden naming the record, the
   suite or the arm they changed.
3. `node --test scripts/m081-verdict-claims.test.mjs` is green unarmed at this head with the census
   record's bytes and `capture.head` unmoved, and the manifest-reading suites the new row moves are
   re-run green with no assertion weakened and no expected count loosened.
4. No record under `research/raw/` is written, re-derived or hand-edited in this task, and no product
   source, dependency, configuration or panel file is touched.
5. The Verify runs the manifest suite beside the census suite, `npm run check` and ends with
   `npx prettier --check` on every touched file; the Log records the row landed, the four manifest
   sides read, the manifest row count after the landing and that no record was re-derived, and the
   placeholder Log line names no path.

## Verify

```bash
node --experimental-strip-types --test scripts/recordings-manifest.test.mjs scripts/m081-verdict-claims.test.mjs && npm run check && npx prettier --check scripts/recordings.json scripts/recordings-manifest.test.mjs
```

## Log

- pending — sliced by the planner at M081's plan gate. This Log records the row landed, the four manifest sides read, the row count after the landing, the suites re-run and that no record was re-derived or hand-edited.
- 2026-12-17: task reset to pending — plan-files named the head-pinned records research/raw/m078-ds-story-inputs.json, research/raw/m077-story-explain-inputs.json, research/raw/m076-story-gap-inputs.json, research/raw/m059-record-shapes.json and research/raw/m055-record-shapes.json undeclared by T008 (each written by its own armed writer and read by scripts/defer-payload-unchanged.test.mjs), and land refuses a declared recording whose capture.head is not the landing head, so this task declares their reader suite scripts/defer-payload-unchanged.test.mjs instead and exempts the records in this Log, touching no record
- 2026-12-17: task reset to pending — plan-files named the head-pinned record research/raw/m080-verdict-claims.json undeclared by T008 (written by scripts/m080-verdict-claims.test.mjs with M080_CAPTURE=1 and read by scripts/defer-payload-cost-inputs.test.mjs), and land refuses a declared recording whose capture.head is not the landing head, so this task declares that reader suite scripts/defer-payload-cost-inputs.test.mjs instead and exempts the record in this Log, touching no record
- 2026-12-17: task reset to pending — plan-files named the head-pinned record research/raw/m081-defer-payload-cost-inputs.json undeclared by T008 (written by scripts/defer-payload-cost-inputs.test.mjs with M081_CAPTURE=1 and read by scripts/defer-payload-record-shape.test.mjs), and land refuses a declared recording whose capture.head is not the landing head, so this task declares that reader suite scripts/defer-payload-record-shape.test.mjs instead and exempts the record in this Log, touching no record
- 2026-12-17: task reset to pending — plan-files named scripts/defer-payload-cost.test.mjs undeclared by T008 (it reads scripts/recordings.json, the manifest row this task lands), so this task declares that reader suite and exempts the head-pinned records it reads and writes in this Log, touching no record
- 2026-12-17: task reset to pending — plan-files named scripts/defer-payload-cannot-tell.test.mjs undeclared by T008 (it reads the head-pinned record research/raw/m081-defer-payload-record.json written by scripts/defer-payload-cost.test.mjs with M081_CAPTURE=1), and land refuses a declared recording whose capture.head is not the landing head, so this task declares that reader suite instead and exempts the record in this Log, touching no record
- 2026-12-17: task reset to pending — plan-files named scripts/defer-payload-pane.test.mjs undeclared by T008 (it reads the head-pinned record research/raw/m081-defer-payload-record.json written by scripts/defer-payload-cost.test.mjs with M081_CAPTURE=1), and land refuses a declared recording whose capture.head is not the landing head, so this task declares that reader suite instead and exempts the record in this Log, touching no record
- 2026-12-17: task reset to pending — plan-files named scripts/m081-verdict-claims.test.mjs undeclared by T008 once scripts/defer-payload-cost-inputs.test.mjs is declared (it reads the head-pinned record research/raw/m081-defer-payload-cost-inputs.json written by scripts/defer-payload-cost-inputs.test.mjs with M081_CAPTURE=1), and land refuses a declared recording whose capture.head is not the landing head, so this task declares that reader suite instead and exempts the record in this Log, touching no record
- M081 T008 landed the M081 verdict-claims recordings-manifest row and proved the manifest. `scripts/recordings.json` carries 45 rows: the row T008 appended is `{ recording: 'research/raw/m081-verdict-claims.json', suite: 'scripts/m081-verdict-claims.test.mjs', arm: 'M081_CAPTURE=1' }` as the 45th beside the rows T001 and T002 landed, with the 44 earlier rows kept in their order and no earlier row changed; the four manifest sides read for the census row are the row present, its suite path `scripts/m081-verdict-claims.test.mjs` existing, that suite naming `m081-verdict-claims.json` four times and reading `M081_CAPTURE`, and the record's own `capture.command` (`M081_CAPTURE=1 node --test scripts/m081-verdict-claims.test.mjs`) naming both the suite and the arm, with all 44 earlier rows green on the same four sides. `scripts/recordings-manifest.test.mjs` carries 17 node tests and is green on all four sides and its reverse join, with the census row's deleted-row mutant and re-armed mutant reddening naming `research/raw/m081-verdict-claims.json` and the arm `M080_CAPTURE=1` against the record's `M081_CAPTURE=1`. `scripts/m081-verdict-claims.test.mjs` unarmed carries 16 node tests and is green at this head with the census record's 162707 bytes and sha256 a977b1580c667461d9c100d6e9486238b4daf341ab1168414400c4e96360ad09 and its `capture.head` 3fa06409e7ceec29b44b2fd6882778fd6dd5e1c8 unmoved — no record under `research/raw/` was written, re-derived or hand-edited in this task. The manifest-reading suites re-run green with the new row: `scripts/recordings-manifest.test.mjs` 17, `scripts/m081-verdict-claims.test.mjs` 16, `scripts/defer-payload-cost.test.mjs` 26, `scripts/defer-payload-cost-inputs.test.mjs` 18, `scripts/defer-payload-record-shape.test.mjs` 12, `scripts/defer-payload-cannot-tell.test.mjs` 13, `scripts/defer-payload-pane.test.mjs` 15, `scripts/defer-payload-unchanged.test.mjs` 19 and `scripts/recording-consistency.test.mjs` 7 (143 node tests, all passing); `scripts/defer-payload-unchanged.test.mjs` E20 now reads the three rows appended after its capture head (its own, the defer-payload record row and the census row) and the census row's suite in the same five lines so its ten cited test lines do not move, and `scripts/defer-payload-cost-inputs.test.mjs` reads three rows added after its capture head, one further row beside its own and the gate's 155 SUITE_DIFF_REASONS rows (+7 from capture.head) naming the `scripts/m081-verdict-claims.test.mjs` row T007 appended, with no assertion weakened and no expected count loosened. Mutants with byte-identical restore: deleting the census row from a copy of `scripts/recordings.json` (mutated sha256 adcdc9f55fde96564d380e3cbe9f472928f3f13cd3af977522e884cdb43dcf04, 17 tests run, 9 pass, 8 fail naming missing row for `research/raw/m081-verdict-claims.json`) and restoring sha256 e967f4ac37e13f2f0d52827c1cc8fb2feaabfd418215aac55b415bccb7c49c5e; rewording `claims[0].criterionText` in a copy of `research/raw/m081-verdict-claims.json` (mutated 162716 bytes sha256 03375c8ebd2d7de311a042d48abfe18b703c734d9808599b23a592ec3439e190, 16 tests run, 12 pass, 4 fail naming `claims[0].criterionText` and SC1) and restoring the record byte-identical at 162707 bytes sha256 a977b1580c667461d9c100d6e9486238b4daf341ab1168414400c4e96360ad09. `npm run check` passed and `npx prettier --check` passed on `scripts/recordings.json`, `scripts/recordings-manifest.test.mjs`, `scripts/defer-payload-unchanged.test.mjs` and `scripts/defer-payload-cost-inputs.test.mjs`.
- Exempted records and landed paths: the head-pinned records `research/raw/m078-ds-story-inputs.json`, `research/raw/m077-story-explain-inputs.json`, `research/raw/m076-story-gap-inputs.json`, `research/raw/m059-record-shapes.json`, `research/raw/m055-record-shapes.json`, `research/raw/m080-verdict-claims.json`, `research/raw/m081-defer-payload-cost-inputs.json`, `research/raw/m081-defer-payload-record.json` and `research/raw/m081-verdict-claims.json` are written by their own armed writers whose capture.head is not the landing head and whose capture contract is unpinned, so this task declares their reader suites `scripts/defer-payload-unchanged.test.mjs`, `scripts/defer-payload-cost-inputs.test.mjs`, `scripts/defer-payload-record-shape.test.mjs`, `scripts/defer-payload-cost.test.mjs`, `scripts/defer-payload-cannot-tell.test.mjs`, `scripts/defer-payload-pane.test.mjs` and `scripts/m081-verdict-claims.test.mjs` instead and touches no record. Landed paths: `scripts/recordings.json`, `scripts/recordings-manifest.test.mjs`, `scripts/defer-payload-unchanged.test.mjs` and `scripts/defer-payload-cost-inputs.test.mjs`; no product source, dependency, configuration or panel file is touched.
