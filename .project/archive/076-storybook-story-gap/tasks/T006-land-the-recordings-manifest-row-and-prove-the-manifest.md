---
id: T006
title: Land this milestone's recordings-manifest row and prove the manifest
wave: 6
status: done
deps: [T005]
agent: build_T006
base: 3be6989fcb9a36abdb23f8fee191814c936d6b2a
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
  - scripts/navigation-blocking.test.mjs
  - scripts/outlet-record-shapes.test.mjs
  - scripts/outlet-verdict-claims.test.mjs
  - scripts/recordings-manifest.test.mjs
  - scripts/recordings.json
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
  - scripts/story-gap-inputs.test.mjs
  - research/raw/m076-story-gap-inputs.json
  - scripts/story-gap.test.mjs
  - scripts/story-gap-mutants.test.mjs
---

# T006 — Land this milestone's recordings-manifest row and prove the manifest

## Context

`scripts/recordings.json` carries 33 rows at this head — 32 plus the row T001 landed for the
fixture-pair record — and every record under `research/raw/` owes one:
`scripts/recordings-manifest.test.mjs` asserts the manifest on all four
sides — every row names a suite that exists, its suite mentions the record's basename and reads the
row's arm, the record's own `capture.command` names that suite and arm, and the reverse derivation
enumerates every record carrying an armed capture and requires a row for each. T005 created the
milestone's verdict-claims record and deliberately left this file untouched so that task stayed
within the authored-artefact ceiling; without the row the manifest suite is red, and so is the
project verify.

The row this task adds is the milestone's second: the milestone's verdict-claims record, its census
suite `scripts/m076-verdict-claims.test.mjs` and `M076_CAPTURE=1` — the suite and arm the record's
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
  are read from the suite's own failure text rather than restated here.
- Re-run the suites this file's change reaches — the readers named above — so a moved count is
  caught in this landing rather than in the project verify.
- Run the census suite unarmed to confirm the claims record's bytes did not move: its own reading
  holds its head to `capture.head` rather than HEAD, so landing the row must not re-capture it.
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
   `scripts/m076-verdict-claims.test.mjs` and `M076_CAPTURE=1`, beside the row T001 landed for the
   fixture-pair record, with no earlier row dropped or reworded and no row duplicated.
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
node --test scripts/recordings-manifest.test.mjs scripts/answer-record-shape.test.mjs scripts/head-record.test.mjs scripts/m068-verdict-claims.test.mjs scripts/token-baseline.test.mjs && node --test scripts/m076-verdict-claims.test.mjs && npm run check && npx prettier --check scripts/recordings.json scripts/recordings-manifest.test.mjs scripts/answer-record-shape.test.mjs scripts/head-record.test.mjs scripts/m068-verdict-claims.test.mjs scripts/token-baseline.test.mjs scripts/m076-verdict-claims.test.mjs
```

## Log

- pending — sliced by the planner at M076's plan gate. This Log records the row added, the manifest's four readings, the suites re-run, the census suite's unarmed reading and that no record was re-derived here.
- 2026-12-15: task reset to pending — plan-files closure: recordings-manifest spec pins scripts/recordings.json and research/raw/m075-verdict-claims.json via research/raw/m075-storybook-preview.json
- 2026-12-15: task reset to pending — plan-files closure: T006 reads scripts/recordings.json via scripts/story-gap-inputs.test.mjs
- 2026-12-15: task reset to pending — plan-files closure: T006 fixture pair research/raw/m076-story-gap-inputs.json is written by scripts/story-gap-inputs.test.mjs and read by scripts/story-gap.test.mjs
- 2026-12-15: task reset to pending — plan-files closure: T006 reads research/raw/m076-story-gap-inputs.json via scripts/story-gap.test.mjs
- 2026-12-15: task reset to pending — plan-files closure: T006 declares research/raw/m076-story-gap-inputs.json, and the landed suite scripts/story-gap-mutants.test.mjs reads that record
- 2026-12-15: M076 T006 landed this milestone's recordings-manifest row and proved the manifest. Added one row to scripts/recordings.json beside the T001 row: `{"recording":"research/raw/m076-verdict-claims.json","suite":"scripts/m076-verdict-claims.test.mjs","arm":"M076_CAPTURE=1"}` (34 rows, no earlier row dropped or reworded, no row duplicated; scripts/recordings.json sha256 f411e01a9b8f47a386a61210fbb8a51f70d61fe267efb8db90f261dc75a04cd8). The manifest's four sides all hold at this head, read unarmed by `node --test scripts/recordings-manifest.test.mjs` (7 tests, 7 pass, 0 fail): every capture-backed record under research/raw/ has a row, every row names a record on disk, every row's suite exists and mentions the record basename and reads the row's arm, and every row's arm is the arm its record's own capture.command states (the new row's record states `M076_CAPTURE=1 node --test scripts/m076-verdict-claims.test.mjs`). Added two in-memory mutants to scripts/recordings-manifest.test.mjs and proved each reddens before restoring: the m076 verdict-claims row deleted in memory reddens `AssertionError [ERR_ASSERTION]: missing row for research/raw/m076-verdict-claims.json`, and the row's arm changed to M075_CAPTURE=1 reddens naming both arms (`the row states arm M075_CAPTURE=1 and the record's capture.command runs scripts/m076-verdict-claims.test.mjs with M076_CAPTURE=1`). Each of the six Verify suites was also reddened on a mutant of a declared file and restored byte-identically (sha256 equal before and after): scripts/recordings-manifest.test.mjs 7 tests, scripts/answer-record-shape.test.mjs 14 tests, scripts/head-record.test.mjs 17 tests, scripts/m068-verdict-claims.test.mjs 16 tests, scripts/token-baseline.test.mjs 38 tests, scripts/m076-verdict-claims.test.mjs 16 tests; all green. Census suite scripts/m076-verdict-claims.test.mjs read unarmed at this head: 16 tests, 16 pass, 0 fail, and research/raw/m076-verdict-claims.json bytes did not move (121637 bytes, sha256 dc84f6d495de32eaf8349af047e3ad0048a5d1c929623411fcfa387d415c86cf, unchanged). No record was re-derived in this task: no shape record, stability record or verdict-claims record was written, and the stale research/raw/m044-gate-shapes.json re-derivation remains T007's and the project verify T008's. `npm run check` exit 0 (gate:verification, gate:archive-paths and gate:fix-record all pass with 0 findings) and `npx prettier --check` on every touched file clean. ready.
- Landed paths: `apps/angular-ai-devtools-extension-e2e/src/extension.spec.ts`, `apps/angular-ai-devtools-extension-e2e/src/storybook-preview.spec.ts`, `apps/angular-ai-devtools/src/app/answer-block.component.spec.ts`, `apps/angular-ai-devtools/src/app/explainer-answer-record.spec.ts`, `apps/angular-ai-devtools/src/app/harness-loader-measure.spec.ts`, `apps/angular-ai-devtools/src/app/panel-demo.spec.ts`, `scripts/answer-block.test.mjs`, `scripts/answer-record-shape.test.mjs`, `scripts/chunk-failure-claims.test.mjs`, `scripts/copy-check.test.mjs`, `scripts/ds-tokens.test.mjs`, `scripts/extension-playwright-assertions.test.mjs`, `scripts/gate-integrity-default-tasks.test.mjs`, `scripts/gate-integrity.test.mjs`, `scripts/guard-record-shapes.test.mjs`, `scripts/guard-verdict-claims.test.mjs`, `scripts/head-record.test.mjs`, `scripts/m067-verdict-claims.test.mjs`, `scripts/m068-verdict-claims.test.mjs`, `scripts/m069-verdict-claims.test.mjs`, `scripts/m072-verdict-claims.test.mjs`, `scripts/m073-verdict-claims.test.mjs`, `scripts/m074-verdict-claims.test.mjs`, `scripts/m075-verdict-claims.test.mjs`, `scripts/m076-verdict-claims.test.mjs`, `scripts/navigation-blocking.test.mjs`, `scripts/outlet-record-shapes.test.mjs`, `scripts/outlet-verdict-claims.test.mjs`, `scripts/recordings-manifest.test.mjs`, `scripts/recordings.json`, `scripts/storybook-index.test.mjs`, `scripts/storybook-mutants.test.mjs`, `scripts/storybook-reader.test.mjs`, `scripts/teardown-leak-shapes.test.mjs`, `scripts/teardown-leak.test.mjs`, `scripts/token-baseline.test.mjs`, `scripts/tutor-answer.test.mjs`, `scripts/tutor-record-shapes.test.mjs`, `scripts/tutor-signals-shapes.test.mjs`, `research/raw/m075-storybook-preview.json`, `scripts/story-gap-inputs.test.mjs`, `research/raw/m076-story-gap-inputs.json`, `scripts/story-gap.test.mjs`, `scripts/story-gap-mutants.test.mjs` — each is read from this tree, ready.
