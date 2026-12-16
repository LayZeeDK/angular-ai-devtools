---
id: T006
title: Land this milestone's recordings-manifest row and prove the manifest
wave: 6
status: done
deps: [T005]
agent: build_T006
base: c8c0e3f2506693f0860b57886ccfd26e1203e141
worktree: null
task_branch: null
files:
  - apps/angular-ai-devtools-extension-e2e/src/extension.spec.ts
  - apps/angular-ai-devtools-extension-e2e/src/storybook-preview.spec.ts
  - apps/angular-ai-devtools/src/app/answer-block.component.spec.ts
  - apps/angular-ai-devtools/src/app/explainer-answer-record.spec.ts
  - apps/angular-ai-devtools/src/app/harness-loader-measure.spec.ts
  - apps/angular-ai-devtools/src/app/panel-demo.spec.ts
  - scripts/answer-block.test.mjs
  - scripts/answer-record-shape.test.mjs
  - scripts/chunk-failure-claims.test.mjs
  - scripts/copy-check.test.mjs
  - scripts/ds-tokens.test.mjs
  - scripts/extension-playwright-assertions.test.mjs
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
  - scripts/recordings.json
  - scripts/story-gap-inputs.test.mjs
  - scripts/story-gap-mutants.test.mjs
  - scripts/story-gap.test.mjs
  - scripts/storybook-index.test.mjs
  - scripts/storybook-mutants.test.mjs
  - scripts/storybook-reader.test.mjs
  - scripts/teardown-leak-shapes.test.mjs
  - scripts/teardown-leak.test.mjs
  - scripts/token-baseline.test.mjs
  - scripts/tutor-answer.test.mjs
  - scripts/tutor-record-shapes.test.mjs
  - scripts/tutor-signals-shapes.test.mjs
  - research/raw/m075-storybook-preview.json
  - scripts/story-explain-inputs.test.mjs
  - apps/angular-ai-devtools/src/app/story-explain.component.spec.ts
  - scripts/story-explain-mutants.test.mjs
  - research/raw/m077-story-explain-inputs.json
  - scripts/story-explain.test.mjs
---

# T006 — Land this milestone's recordings-manifest row and prove the manifest

## Context

`scripts/recordings.json` carries 35 rows at this head — 34 plus the row T001 landed for the
measurement record — and every record under `research/raw/` owes one:
`scripts/recordings-manifest.test.mjs` asserts the manifest on all four sides — every row names a
suite that exists, its suite mentions the record's basename and reads the row's arm, the record's
own `capture.command` names that suite and arm, and the reverse derivation enumerates every record
carrying an armed capture and requires a row for each. T005 created the milestone's verdict-claims
record and deliberately left this file untouched so that task stayed within the authored-artefact
ceiling; without the row the manifest suite is red, and so is the project verify.

The row this task adds is the milestone's second: the milestone's verdict-claims record, its census
suite `scripts/m077-verdict-claims.test.mjs` and `M077_CAPTURE=1` — the suite and arm the record's
own `capture.command` states.

`scripts/recordings.json` is read as a literal by several suites in this checkout —
`apps/angular-ai-devtools-extension-e2e/src/extension.spec.ts`,
`apps/angular-ai-devtools-extension-e2e/src/storybook-preview.spec.ts`,
`apps/angular-ai-devtools/src/app/explainer-answer-record.spec.ts`,
`apps/angular-ai-devtools/src/app/harness-loader-measure.spec.ts`,
`scripts/answer-record-shape.test.mjs`, `scripts/copy-check.test.mjs`,
`scripts/gate-integrity.test.mjs`, `scripts/head-record.test.mjs`,
`scripts/m068-verdict-claims.test.mjs` and `scripts/token-baseline.test.mjs` among them — so they are
declared here and re-run: a row added to the manifest must not move what they assert.

## Approach

- Add one row to `scripts/recordings.json` for the milestone's verdict-claims record, naming the
  census suite and the arm the record's own `capture.command` states, beside the row T001 landed,
  keeping the file's existing shape and order and dropping no earlier row.
- Prove the manifest: run `node --test scripts/recordings-manifest.test.mjs` unarmed and read its
  four verdicts. A row deleted from an in-memory copy must redden naming the record it orphaned, and
  a row whose arm disagrees with its record's own capture must redden naming the arm — those mutants
  are added to the manifest suite and read from its own failure text rather than restated here.
- Re-run the suites this file's change reaches — the readers named above — so a moved count is
  caught in this landing rather than in the project verify.
- Run the M077 verdict-claims census suite unarmed to confirm the claims record's bytes did not move:
  its own reading holds its head to `capture.head` rather than HEAD, so landing the row must not
  re-capture it.
- Re-derive nothing here: the three shape records this milestone stales are T007's, the stability
  record and the project verify are T008's. Touch no product source and no record: this task changes
  the manifest file and the suites that pin it.

- Every suite the pinned-file closure names on a file this task changes is declared here and re-run
  where its assertion moves, so a landing cannot red a suite it did not declare; no earlier assertion
  is weakened and no expected count is loosened.

## Interface contract

None

## Intent coverage

- None

## Acceptance criteria

1. `scripts/recordings.json` carries one added row for the milestone's verdict-claims record naming
   `scripts/m077-verdict-claims.test.mjs` and `M077_CAPTURE=1`, beside the row T001 landed for the
   measurement record, with no earlier row dropped or reworded and no row duplicated.
2. `scripts/recordings-manifest.test.mjs` is green unarmed at this head on all four sides: every
   record under `research/raw/` carrying an armed capture has a row, every row names a record on
   disk, every row's suite exists in this checkout, and every row's arm is the arm its record's own
   capture states; a row deleted in an in-memory copy reddens naming the record it orphaned and a
   changed arm reddens naming the arm.
3. The suites that pin `scripts/recordings.json` and were re-run here are green, and the milestone's
   verdict-claims census suite is green unarmed at this head with that record's bytes unchanged.
4. The Verify runs the manifest suite, the re-run readers, the census suite, `npm run check` and
   `npx prettier --check` on every touched file; the Log records the manifest's readings, the row
   added and that no record was re-derived in this task.

## Verify

```bash
node --test scripts/recordings-manifest.test.mjs scripts/answer-record-shape.test.mjs scripts/head-record.test.mjs scripts/m068-verdict-claims.test.mjs scripts/token-baseline.test.mjs && node --test scripts/m077-verdict-claims.test.mjs && npm run check && npx prettier --check scripts/recordings.json scripts/recordings-manifest.test.mjs scripts/answer-record-shape.test.mjs scripts/head-record.test.mjs scripts/m068-verdict-claims.test.mjs scripts/token-baseline.test.mjs
```

## Log

- pending — sliced by the planner at M077's plan gate. This Log records the row added, the manifest's four readings, the suites re-run, the census suite's unarmed reading and that no record was re-derived here.
- 2026-12-16: task reset to pending — plan-files closure: declare research/raw/m075-storybook-preview.json (storybook-preview.spec.ts writes it with M075_CAPTURE=1; story-explain.component.spec.ts reads it)
- 2026-12-16: task reset to pending — plan-files closure: declare scripts/story-explain-inputs.test.mjs (reads scripts/recordings.json)
- 2026-12-16: task reset to pending — plan-files closure: declare apps/angular-ai-devtools/src/app/story-explain.component.spec.ts (reads research/raw/m075-storybook-preview.json)
- 2026-12-16: task reset to pending — plan-files closure: declare scripts/story-explain-mutants.test.mjs (reads research/raw/m075-storybook-preview.json)
- 2026-12-16: task reset to pending — plan-files closure: declare research/raw/m077-story-explain-inputs.json (story-explain-inputs.test.mjs writes it with M077_CAPTURE=1)
- 2026-12-16: task reset to pending — plan-files closure: declare scripts/story-explain.test.mjs (reads research/raw/m077-story-explain-inputs.json)
- T006 done. `scripts/recordings.json` carries one added row and no other change (5 added lines): `{"recording": "research/raw/m077-verdict-claims.json", "suite": "scripts/m077-verdict-claims.test.mjs", "arm": "M077_CAPTURE=1"}` — the suite and the arm that record's own `capture.command` states (`M077_CAPTURE=1 node --test scripts/m077-verdict-claims.test.mjs`) — appended after the row T001 landed for the measurement record, taking the file from 35 to 36 rows with no earlier row dropped, reworded or duplicated. `scripts/recordings-manifest.test.mjs` is green unarmed at this head, 9 of 9 (it was red before the row: `missing row for research/raw/m077-verdict-claims.json`), and reads the manifest on all four sides: every row names a suite that exists in this checkout, that suite mentions its record's basename — `scripts/m077-verdict-claims.test.mjs` mentions `m077-verdict-claims.json` 4 times — and reads the row's arm env, and the record's own `capture.command` names that suite and that arm; the reverse derivation enumerates the armed own-milestone records under `research/raw/` and requires a row for each, and finds none orphaned. Two mutants were added to that suite for this row and pass inside it: the m077 verdict-claims row deleted in an in-memory copy reddens `missing row for research/raw/m077-verdict-claims.json`, and the same row re-armed `M076_CAPTURE=1` reddens `row research/raw/m077-verdict-claims.json: named suite scripts/m077-verdict-claims.test.mjs never mentions m077-verdict-claims.json (4 mentions); the row states arm M076_CAPTURE=1 and the record's capture.command runs scripts/m077-verdict-claims.test.mjs with M077_CAPTURE=1`. Against the on-disk manifest the same two mutants reddened 4 of 9 and 8 of 9 respectively, and `scripts/recordings.json` was restored byte-identical at sha256 `51aa24836d5ec502d76a544d34fdd4b4e9f20139827f870545cb496511a8bfde` after each. The readers this change reaches were re-run green: `scripts/answer-record-shape.test.mjs` 14/14, `scripts/head-record.test.mjs` 17/17, `scripts/m068-verdict-claims.test.mjs` 16/16, `scripts/token-baseline.test.mjs` 38/38 with `scripts/recordings-manifest.test.mjs` 9/9 — 94/94 together — and each was also reddened on a mutant: dropping its own row from `scripts/recordings.json` reddened answer-record-shape 1 of 14 (`scripts/recordings.json names no row for research/raw/m070-answer-blocks.json`), head-record 5 of 17 and token-baseline 7 of 38 naming their rows, and a line planted above the `scripts/head-record.test.mjs` lines it cites reddened m068-verdict-claims 8 of 16 (`SC1 cites scripts/head-record.test.mjs:1869 ... and that line is ""`), each restored byte-identical. The milestone's census suite is green unarmed at this head, 16 of 16, with `research/raw/m077-verdict-claims.json` at 171844 bytes sha256 `8c70f3861dd395fd8cb19430f52e4e9de3e24af9d754351e8dc672457a5f0309` before and after; a one-character change to `claims[0].criterionText` reddened it 4 of 16 naming the field (`research/raw/m077-verdict-claims.json is not what this head derives: claims[0].criterionText`) and the record was restored byte-identical. No record was re-derived in this task, no record was hand-edited, no product source, dependency, budget or expected count was touched, and `extension/panel/index.html` was not rebuilt. `npm run check` exited 0 and `npx prettier --check` passed on `scripts/recordings.json`, `scripts/recordings-manifest.test.mjs` and the four readers it names. Reported and not fixed here, because AC4 and the plan's wave 6 goal forbid re-deriving a record in this task and no later task declares it: the added row moves `measured.recordingsRows` in `research/raw/m077-story-explain-inputs.json` from 34 to 35, so `scripts/story-explain-inputs.test.mjs` is red at 6 of 14 failing with `the recorded value and this head's reading first differ at measured.recordingsRows: recorded 34, derived 35`; re-deriving that record with its own arm is not assigned to T007 (the three shape records) or T008 (the stability record).
- Landed paths: `apps/angular-ai-devtools-extension-e2e/src/extension.spec.ts`, `apps/angular-ai-devtools-extension-e2e/src/storybook-preview.spec.ts`, `apps/angular-ai-devtools/src/app/answer-block.component.spec.ts`, `apps/angular-ai-devtools/src/app/explainer-answer-record.spec.ts`, `apps/angular-ai-devtools/src/app/harness-loader-measure.spec.ts`, `apps/angular-ai-devtools/src/app/panel-demo.spec.ts`, `scripts/answer-block.test.mjs`, `scripts/answer-record-shape.test.mjs`, `scripts/chunk-failure-claims.test.mjs`, `scripts/copy-check.test.mjs`, `scripts/ds-tokens.test.mjs`, `scripts/extension-playwright-assertions.test.mjs`, `scripts/gate-integrity-default-tasks.test.mjs`, `scripts/gate-integrity.test.mjs`, `scripts/guard-record-shapes.test.mjs`, `scripts/guard-verdict-claims.test.mjs`, `scripts/head-record.test.mjs`, `scripts/m067-verdict-claims.test.mjs`, `scripts/m068-verdict-claims.test.mjs`, `scripts/m069-verdict-claims.test.mjs`, `scripts/m072-verdict-claims.test.mjs`, `scripts/m073-verdict-claims.test.mjs`, `scripts/m074-verdict-claims.test.mjs`, `scripts/m075-verdict-claims.test.mjs`, `scripts/m076-verdict-claims.test.mjs`, `scripts/m077-verdict-claims.test.mjs`, `scripts/navigation-blocking.test.mjs`, `scripts/outlet-record-shapes.test.mjs`, `scripts/outlet-verdict-claims.test.mjs`, `scripts/recordings-manifest.test.mjs`, `scripts/recordings.json`, `scripts/story-gap-inputs.test.mjs`, `scripts/story-gap-mutants.test.mjs`, `scripts/story-gap.test.mjs`, `scripts/storybook-index.test.mjs`, `scripts/storybook-mutants.test.mjs`, `scripts/storybook-reader.test.mjs`, `scripts/teardown-leak-shapes.test.mjs`, `scripts/teardown-leak.test.mjs`, `scripts/token-baseline.test.mjs`, `scripts/tutor-answer.test.mjs`, `scripts/tutor-record-shapes.test.mjs`, `scripts/tutor-signals-shapes.test.mjs`, `research/raw/m075-storybook-preview.json`, `scripts/story-explain-inputs.test.mjs`, `apps/angular-ai-devtools/src/app/story-explain.component.spec.ts`, `scripts/story-explain-mutants.test.mjs`, `research/raw/m077-story-explain-inputs.json`, `scripts/story-explain.test.mjs` — each is read from this tree, ready.
