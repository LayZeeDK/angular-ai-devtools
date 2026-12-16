---
id: T008
title: Land this milestone's verdict-claims recordings-manifest row and prove the manifest
wave: 8
status: done
deps: [T007]
agent: build_T008
base: 504529259b514988dcd7da7331d5961f18d0f899
worktree: null
task_branch: null
files:
  - scripts/recordings.json
  - scripts/recordings-manifest.test.mjs
  - apps/angular-ai-devtools/src/app/explainer-answer-record.spec.ts
  - apps/angular-ai-devtools/src/app/harness-loader-measure.spec.ts
  - apps/angular-ai-devtools-extension-e2e/src/storybook-preview.spec.ts
  - scripts/answer-record-shape.test.mjs
  - scripts/ds-story-inputs.test.mjs
  - scripts/head-record.test.mjs
  - scripts/m068-verdict-claims.test.mjs
  - scripts/story-explain-inputs.test.mjs
  - scripts/story-gap-inputs.test.mjs
  - scripts/token-baseline.test.mjs
  - scripts/answer-block.test.mjs
  - scripts/storybook-index.test.mjs
  - scripts/storybook-mutants.test.mjs
  - scripts/storybook-reader.test.mjs
  - apps/angular-ai-devtools-extension-e2e/src/extension.spec.ts
  - scripts/extension-playwright-assertions.test.mjs
  - scripts/gate-integrity.test.mjs
  - apps/angular-ai-devtools/src/app/panel-demo.spec.ts
  - apps/angular-ai-devtools/src/app/story-explain.component.spec.ts
  - scripts/m077-verdict-claims.test.mjs
  - scripts/story-explain-mutants.test.mjs
  - scripts/story-explain.test.mjs
  - scripts/ds-panel-unchanged.test.mjs
  - scripts/ds-story-mutants.test.mjs
  - scripts/m076-verdict-claims.test.mjs
  - scripts/story-gap-mutants.test.mjs
  - scripts/story-gap.test.mjs
  - apps/angular-ai-devtools/src/app/answer-block.component.spec.ts
  - scripts/copy-check.test.mjs
  - scripts/ds-tokens.test.mjs
  - scripts/gate-integrity-default-tasks.test.mjs
  - scripts/m067-verdict-claims.test.mjs
  - scripts/m069-verdict-claims.test.mjs
  - scripts/m074-verdict-claims.test.mjs
  - scripts/m075-verdict-claims.test.mjs
  - scripts/m078-verdict-claims.test.mjs
  - scripts/navigation-blocking.test.mjs
  - scripts/chunk-failure-claims.test.mjs
  - scripts/guard-verdict-claims.test.mjs
  - scripts/m072-verdict-claims.test.mjs
  - scripts/m073-verdict-claims.test.mjs
  - scripts/outlet-verdict-claims.test.mjs
  - scripts/tutor-answer.test.mjs
  - scripts/tutor-record-shapes.test.mjs
  - scripts/guard-record-shapes.test.mjs
  - scripts/outlet-record-shapes.test.mjs
  - scripts/teardown-leak-shapes.test.mjs
  - scripts/tutor-signals-shapes.test.mjs
  - scripts/teardown-leak.test.mjs
  - apps/angular-ai-devtools/src/app/prompt-capability-absent.spec.ts
  - scripts/prompt-capability-absent.test.mjs
  - scripts/capability-guidance-inputs.test.mjs
  - scripts/prompt-capability-guide.test.mjs
  - scripts/prompt-capability.test.mjs
---

# T008 — Land this milestone's verdict-claims recordings-manifest row and prove the manifest

## Context

`scripts/recordings.json` carries 39 rows at this head — 38 plus the row T001 landed for the
measurement record — and every record under `research/raw/` owes one:
`scripts/recordings-manifest.test.mjs` asserts the manifest on all four sides: every row names a
suite that exists, its suite mentions the record's basename and reads the row's arm, the record's
own `capture.command` names that suite and arm, and the reverse derivation enumerates every record
carrying an armed capture and requires a row for each. T007 created the milestone's verdict-claims
record and deliberately left this file untouched so that task stayed within the authored-artefact
ceiling; without the row the manifest suite is red, and so is the project verify.

The row this task adds is the milestone's second: the milestone's verdict-claims record, its census
suite and `M079_CAPTURE=1` — the suite and arm the record's own `capture.command` states. The
milestone's measurement record already has the row T001 landed beside it.

`scripts/recordings.json` is read as a literal by several suites in this checkout, so they are
declared here through the closure and re-run: a row added to the manifest must not move what they
assert.

## Approach

- Add one row to `scripts/recordings.json` for the milestone's verdict-claims record, naming
  `scripts/m079-verdict-claims.test.mjs` and `M079_CAPTURE=1`, beside the row T001 landed for the
  measurement record, keeping the file's existing shape and order and dropping no earlier row.
- Prove the manifest: run `node --test scripts/recordings-manifest.test.mjs` unarmed and read its
  four verdicts; add the mutant that deletes the M079 verdict-claims row in an in-memory copy and
  the mutant that re-arms it away from its record's own capture, each reddening naming the record it
  orphaned or the arm it changed, and read the failures from the suite's own text rather than
  restate them here.
- Re-run the suites `scripts/recordings.json`'s change reaches and the M079 census suite unarmed to
  confirm the claims record's bytes did not move: its own reading holds its head to `capture.head`
  rather than HEAD, so landing the row must not re-capture it.
- Re-derive nothing here: the fixture records are T009's, the shape records T010's and T011's, the
  fixture records again T012's, the stability record and the project verify T013's. Touch no product
  source and no record other than `scripts/recordings.json`: this task changes the manifest file and
  the suites that pin it.

- Every suite the pinned-file closure names on a file this task changes is declared here and re-run
  where its assertion moves, so a landing cannot red a suite it did not declare; no earlier assertion
  is weakened and no expected count is loosened.

## Interface contract

None

## Intent coverage

- None

## Acceptance criteria

1. `scripts/recordings.json` carries one added row for the milestone's verdict-claims record naming
   `scripts/m079-verdict-claims.test.mjs` and `M079_CAPTURE=1`, beside the row T001 landed for the
   measurement record, with no earlier row dropped or reworded and no row duplicated.
2. `scripts/recordings-manifest.test.mjs` is green unarmed at this head on all four sides: every
   record under `research/raw/` carrying an armed capture has a row, every row names a record on
   disk, every row's suite exists in this checkout, and every row's arm is the arm its record's own
   capture states; the M079 verdict-claims row deleted in an in-memory copy reddens naming the record
   it orphaned and the same row re-armed away from `M079_CAPTURE=1` reddens naming the arm it
   changed; the manifest is restored byte-identical afterwards.
3. The suites that pin `scripts/recordings.json` and were re-run here are green, and the milestone's
   verdict-claims census suite is green unarmed at this head with
   `research/raw/m079-verdict-claims.json` unchanged in bytes.
4. The Verify runs the manifest suite, the re-run readers, the census suite, `npm run check` and
   `npx prettier --check` on every touched file; the Log records the manifest's readings, the row
   added and that no record was re-derived in this task.

## Verify

```bash
node --test scripts/recordings-manifest.test.mjs scripts/m079-verdict-claims.test.mjs scripts/answer-record-shape.test.mjs scripts/head-record.test.mjs scripts/token-baseline.test.mjs && npm run check && npx prettier --check scripts/recordings.json scripts/recordings-manifest.test.mjs
```

## Log

- pending — sliced by the planner at M079's plan gate. This Log records the row added, the manifest's four readings, the suites re-run, the census suite's unarmed reading and that no record was re-derived here.
- 2026-12-16: task reset to pending — plan-files requires apps/angular-ai-devtools/src/app/explainer-answer-record.spec.ts declared: it reads scripts/recordings.json
- 2026-12-16: task reset to pending — plan-files requires apps/angular-ai-devtools/src/app/harness-loader-measure.spec.ts declared: it reads scripts/recordings.json
- 2026-12-16: task reset to pending — plan-files requires apps/angular-ai-devtools-extension-e2e/src/storybook-preview.spec.ts declared: it reads scripts/recordings.json
- 2026-12-16: task reset to pending — plan-files requires scripts/answer-record-shape.test.mjs declared: it reads scripts/recordings.json
- 2026-12-16: task reset to pending — plan-files requires scripts/ds-story-inputs.test.mjs declared: it reads scripts/recordings.json
- 2026-12-16: task reset to pending — plan-files requires scripts/head-record.test.mjs declared: it reads scripts/recordings.json
- 2026-12-16: task reset to pending — plan-files requires scripts/m068-verdict-claims.test.mjs declared: it reads scripts/recordings.json
- 2026-12-16: task reset to pending — plan-files requires scripts/story-explain-inputs.test.mjs declared: it reads scripts/recordings.json
- 2026-12-16: task reset to pending — plan-files requires scripts/story-gap-inputs.test.mjs declared: it reads scripts/recordings.json
- 2026-12-16: task reset to pending — plan-files requires scripts/token-baseline.test.mjs declared: it reads scripts/recordings.json
- 2026-12-16: task reset to pending — plan-files requires research/raw/m074-extension-probe.json declared: apps/angular-ai-devtools-extension-e2e/src/extension.spec.ts writes it with M074_CAPTURE=1, and scripts/extension-playwright-assertions.test.mjs reads it
- 2026-12-16: task reset to pending — plan-files requires research/raw/m075-storybook-preview.json declared: apps/angular-ai-devtools-extension-e2e/src/storybook-preview.spec.ts writes it with M075_CAPTURE=1, and apps/angular-ai-devtools/src/app/panel-demo.spec.ts reads it
- 2026-12-16: task reset to pending — plan-files requires research/raw/m070-answer-blocks.json declared: apps/angular-ai-devtools/src/app/explainer-answer-record.spec.ts writes it with M070_CAPTURE=1, and scripts/answer-block.test.mjs reads it
- 2026-12-16: task reset to pending — plan-files requires research/raw/m073-harness-measurement.json declared: apps/angular-ai-devtools/src/app/harness-loader-measure.spec.ts writes it with M073_CAPTURE=1, and scripts/gate-integrity.test.mjs reads it
- 2026-12-16: task reset to pending — plan-files requires research/raw/m078-ds-story-inputs.json declared: scripts/ds-story-inputs.test.mjs writes it with M078_CAPTURE=1, and scripts/ds-panel-unchanged.test.mjs reads it
- 2026-12-16: task reset to pending — plan-files requires research/raw/m077-story-explain-inputs.json declared: scripts/story-explain-inputs.test.mjs writes it with M077_CAPTURE=1, and apps/angular-ai-devtools/src/app/story-explain.component.spec.ts reads it
- 2026-12-16: task reset to pending — plan-files requires research/raw/m076-story-gap-inputs.json declared: scripts/story-gap-inputs.test.mjs writes it with M076_CAPTURE=1, and apps/angular-ai-devtools/src/app/panel-demo.spec.ts reads it
- 2026-12-16: task reset to pending — plan-files requires scripts/answer-block.test.mjs declared: it reads research/raw/m070-answer-blocks.json
- 2026-12-16: task reset to pending — plan-files requires scripts/storybook-index.test.mjs declared: it reads research/raw/m075-storybook-preview.json
- 2026-12-16: task reset to pending — plan-files requires scripts/storybook-mutants.test.mjs declared: it reads research/raw/m075-storybook-preview.json
- 2026-12-16: task reset to pending — plan-files requires scripts/storybook-reader.test.mjs declared: it reads research/raw/m075-storybook-preview.json
- 2026-12-16: task reset to pending — plan-files closure: drop forced record research/raw/m074-extension-probe.json and declare its readers
- 2026-12-16: task reset to pending — plan-files closure: declare apps/angular-ai-devtools-extension-e2e/src/extension.spec.ts instead of a forced record
- 2026-12-16: task reset to pending — plan-files closure: declare scripts/extension-playwright-assertions.test.mjs instead of a forced record
- 2026-12-16: task reset to pending — plan-files closure: declare scripts/gate-integrity.test.mjs instead of a forced record
- 2026-12-16: task reset to pending — plan-files closure: drop forced record research/raw/m075-storybook-preview.json and declare its readers
- 2026-12-16: task reset to pending — plan-files closure: declare apps/angular-ai-devtools/src/app/panel-demo.spec.ts instead of a forced record
- 2026-12-16: task reset to pending — plan-files closure: declare apps/angular-ai-devtools/src/app/story-explain.component.spec.ts instead of a forced record
- 2026-12-16: task reset to pending — plan-files closure: declare scripts/m077-verdict-claims.test.mjs instead of a forced record
- 2026-12-16: task reset to pending — plan-files closure: declare scripts/story-explain-mutants.test.mjs instead of a forced record
- 2026-12-16: task reset to pending — plan-files closure: declare scripts/story-explain.test.mjs instead of a forced record
- 2026-12-16: task reset to pending — plan-files closure: drop forced record research/raw/m070-answer-blocks.json and declare its readers
- 2026-12-16: task reset to pending — plan-files closure: drop forced record research/raw/m073-harness-measurement.json and declare its readers
- 2026-12-16: task reset to pending — plan-files closure: drop forced record research/raw/m078-ds-story-inputs.json and declare its readers
- 2026-12-16: task reset to pending — plan-files closure: declare scripts/ds-panel-unchanged.test.mjs instead of a forced record
- 2026-12-16: task reset to pending — plan-files closure: declare scripts/ds-story-mutants.test.mjs instead of a forced record
- 2026-12-16: task reset to pending — plan-files closure: drop forced record research/raw/m077-story-explain-inputs.json and declare its readers
- 2026-12-16: task reset to pending — plan-files closure: drop forced record research/raw/m076-story-gap-inputs.json and declare its readers
- 2026-12-16: task reset to pending — plan-files closure: declare scripts/m076-verdict-claims.test.mjs instead of a forced record
- 2026-12-16: task reset to pending — plan-files closure: declare scripts/story-gap-mutants.test.mjs instead of a forced record
- 2026-12-16: task reset to pending — plan-files closure: declare scripts/story-gap.test.mjs instead of a forced record
- 2026-12-16: task reset to pending — pinned-file closure: declare apps/angular-ai-devtools/src/app/answer-block.component.spec.ts
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/copy-check.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/ds-tokens.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/gate-integrity-default-tasks.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/m067-verdict-claims.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/m069-verdict-claims.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/m074-verdict-claims.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/m075-verdict-claims.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/m078-verdict-claims.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/navigation-blocking.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/chunk-failure-claims.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/guard-verdict-claims.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/m072-verdict-claims.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/m073-verdict-claims.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/outlet-verdict-claims.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/tutor-answer.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/tutor-record-shapes.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/guard-record-shapes.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/outlet-record-shapes.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/teardown-leak-shapes.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/tutor-signals-shapes.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare research/raw/m059-record-shapes.json
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/teardown-leak.test.mjs
- 2026-12-16: task reset to pending — plan-files closure: drop forced record research/raw/m059-record-shapes.json and declare its readers
- 2026-12-16: task reset to pending — plan-files requires apps/angular-ai-devtools/src/app/prompt-capability-absent.spec.ts declared: it reads research/raw/m075-storybook-preview.json
- 2026-12-16: task reset to pending — plan-files requires scripts/prompt-capability-absent.test.mjs declared: it reads research/raw/m075-storybook-preview.json
- 2026-12-16: task reset to pending — plan-files requires scripts/capability-guidance-inputs.test.mjs declared: it reads research/raw/m078-ds-story-inputs.json and research/raw/m079-capability-guidance-inputs.json
- 2026-12-16: task reset to pending — plan-files requires scripts/prompt-capability-guide.test.mjs declared: it reads research/raw/m079-capability-guidance-inputs.json
- 2026-12-16: task reset to pending — plan-files requires scripts/prompt-capability.test.mjs declared: it reads research/raw/m079-capability-guidance-inputs.json
- 2026-12-16: T008 landed the M079 verdict-claims recordings-manifest row. `scripts/recordings.json` gains one row — `research/raw/m079-verdict-claims.json` -> `scripts/m079-verdict-claims.test.mjs` with arm `M079_CAPTURE=1` — appended after the M079 measurement row T001 landed (`research/raw/m079-capability-guidance-inputs.json` -> `scripts/capability-guidance-inputs.test.mjs` with arm `M079_CAPTURE=1`), 39 -> 40 rows, no earlier row dropped or reworded and no row duplicated. `scripts/recordings-manifest.test.mjs` adds two in-memory mutants — the M079 verdict-claims row deleted and the same row re-armed away from `M079_CAPTURE=1` to `M078_CAPTURE=1` — 11 -> 13 tests; the unarmed manifest run holds all four sides: 13 tests pass 13 fail 0 (every row satisfies the four sides, an empty manifest is refused, the m068 row drop is refused, the reverse derivation requires a row for every capture-backed record, the M079 drop mutant reddens naming `missing row for research/raw/m079-verdict-claims.json` and the M079 re-arm mutant reddens naming `M078_CAPTURE=1` against the record's `M079_CAPTURE=1`). A planted mutant in `scripts/recordings.json` reddened the suite on both mutants: row dropped gave 7 pass 6 fail with `AssertionError [ERR_ASSERTION]: missing row for research/raw/m079-verdict-claims.json`, and row re-armed to `M078_CAPTURE=1` gave 1 pass 12 fail with `row research/raw/m079-verdict-claims.json: named suite scripts/m079-verdict-claims.test.mjs never mentions m079-verdict-claims.json (4 mentions); the row states arm M078_CAPTURE=1 and the record's capture.command runs scripts/m079-verdict-claims.test.mjs with M079_CAPTURE=1`; the manifest was restored byte-identical at sha256 `692bbaafd2167272c1d4ce3a35d8fde01ae42631f3f0d2fcc2b15fa3b22dab5e` after each. Re-ran the pinning suites unarmed: `scripts/m079-verdict-claims.test.mjs` 16 pass 16 fail 0, `scripts/answer-record-shape.test.mjs` 14 pass 14 fail 0, `scripts/head-record.test.mjs` 17 pass 17 fail 0, `scripts/token-baseline.test.mjs` 38 pass 38 fail 0 — combined with the manifest suite 98 tests pass 98 fail 0 — and the census reads `research/raw/m079-verdict-claims.json` unchanged in bytes at sha256 `4552a16b84a83e02f716a8e294c98270f244e7c237c8c1ad3a3a3e04e3381c5a` with its head held to capture.head rather than HEAD. No record was re-derived in this task: `research/raw/m079-verdict-claims.json`, `research/raw/m079-capability-guidance-inputs.json` and `research/raw/m073-harness-measurement.json` are byte-identical; only `scripts/recordings.json` and `scripts/recordings-manifest.test.mjs` changed.
- 2026-12-16: T008 Verify ran the literal T008 command — `scripts/recordings-manifest.test.mjs`, `scripts/m079-verdict-claims.test.mjs`, `scripts/answer-record-shape.test.mjs`, `scripts/head-record.test.mjs` and `scripts/token-baseline.test.mjs` passed 98 of 98 with 0 failures, `npm run check` was green (including `gate:fix-record` with 0 findings and `prettier --check .` green), and `npx prettier --check scripts/recordings.json scripts/recordings-manifest.test.mjs` was green; no panel or extension rebuild ran and `extension/panel/index.html` is untouched.
- Landed paths: `scripts/recordings.json`, `scripts/recordings-manifest.test.mjs`, `apps/angular-ai-devtools/src/app/explainer-answer-record.spec.ts`, `apps/angular-ai-devtools/src/app/harness-loader-measure.spec.ts`, `apps/angular-ai-devtools-extension-e2e/src/storybook-preview.spec.ts`, `scripts/answer-record-shape.test.mjs`, `scripts/ds-story-inputs.test.mjs`, `scripts/head-record.test.mjs`, `scripts/m068-verdict-claims.test.mjs`, `scripts/story-explain-inputs.test.mjs`, `scripts/story-gap-inputs.test.mjs`, `scripts/token-baseline.test.mjs`, `scripts/answer-block.test.mjs`, `scripts/storybook-index.test.mjs`, `scripts/storybook-mutants.test.mjs`, `scripts/storybook-reader.test.mjs`, `apps/angular-ai-devtools-extension-e2e/src/extension.spec.ts`, `scripts/extension-playwright-assertions.test.mjs`, `scripts/gate-integrity.test.mjs`, `apps/angular-ai-devtools/src/app/panel-demo.spec.ts`, `apps/angular-ai-devtools/src/app/story-explain.component.spec.ts`, `scripts/m077-verdict-claims.test.mjs`, `scripts/story-explain-mutants.test.mjs`, `scripts/story-explain.test.mjs`, `scripts/ds-panel-unchanged.test.mjs`, `scripts/ds-story-mutants.test.mjs`, `scripts/m076-verdict-claims.test.mjs`, `scripts/story-gap-mutants.test.mjs`, `scripts/story-gap.test.mjs`, `apps/angular-ai-devtools/src/app/answer-block.component.spec.ts`, `scripts/copy-check.test.mjs`, `scripts/ds-tokens.test.mjs`, `scripts/gate-integrity-default-tasks.test.mjs`, `scripts/m067-verdict-claims.test.mjs`, `scripts/m069-verdict-claims.test.mjs`, `scripts/m074-verdict-claims.test.mjs`, `scripts/m075-verdict-claims.test.mjs`, `scripts/m078-verdict-claims.test.mjs`, `scripts/navigation-blocking.test.mjs`, `scripts/chunk-failure-claims.test.mjs`, `scripts/guard-verdict-claims.test.mjs`, `scripts/m072-verdict-claims.test.mjs`, `scripts/m073-verdict-claims.test.mjs`, `scripts/outlet-verdict-claims.test.mjs`, `scripts/tutor-answer.test.mjs`, `scripts/tutor-record-shapes.test.mjs`, `scripts/guard-record-shapes.test.mjs`, `scripts/outlet-record-shapes.test.mjs`, `scripts/teardown-leak-shapes.test.mjs`, `scripts/tutor-signals-shapes.test.mjs`, `scripts/teardown-leak.test.mjs`, `apps/angular-ai-devtools/src/app/prompt-capability-absent.spec.ts`, `scripts/prompt-capability-absent.test.mjs`, `scripts/capability-guidance-inputs.test.mjs`, `scripts/prompt-capability-guide.test.mjs`, `scripts/prompt-capability.test.mjs` — each is read from this tree, ready.
