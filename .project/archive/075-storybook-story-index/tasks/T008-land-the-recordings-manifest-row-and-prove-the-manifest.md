---
id: T008
title: Land this milestone's recordings-manifest row and prove the manifest
wave: 6
status: done
deps: [T007]
agent: build_T008
base: 3aa78525f4fc3ed392a34535687339fa8bba959a
worktree: null
task_branch: null
files:
  - apps/angular-ai-devtools-extension-e2e/src/extension.spec.ts
  - apps/angular-ai-devtools/src/app/answer-block.component.spec.ts
  - apps/angular-ai-devtools/src/app/explainer-answer-record.spec.ts
  - apps/angular-ai-devtools/src/app/harness-loader-measure.spec.ts
  - apps/angular-ai-devtools/src/app/panel-demo.spec.ts
  - research/raw/m070-answer-blocks.json
  - research/raw/m074-extension-probe.json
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
  - scripts/navigation-blocking.test.mjs
  - scripts/outlet-record-shapes.test.mjs
  - scripts/outlet-verdict-claims.test.mjs
  - scripts/recordings-manifest.test.mjs
  - scripts/recordings.json
  - scripts/teardown-leak-shapes.test.mjs
  - scripts/teardown-leak.test.mjs
  - scripts/token-baseline.test.mjs
  - scripts/tutor-answer.test.mjs
  - scripts/tutor-record-shapes.test.mjs
  - scripts/tutor-signals-shapes.test.mjs
  - research/raw/m075-storybook-preview.json
  - apps/angular-ai-devtools-extension-e2e/src/storybook-preview.spec.ts
  - scripts/storybook-index.test.mjs
  - scripts/storybook-mutants.test.mjs
  - scripts/storybook-reader.test.mjs
---

# T008 — Land this milestone's recordings-manifest row and prove the manifest

## Context

`scripts/recordings.json` carries 30 rows at this head and every record under `research/raw/` owes
one: `scripts/recordings-manifest.test.mjs` asserts the manifest on all four sides — every row names
a suite that exists, its suite mentions the record's basename and reads the row's arm, the record's
own `capture.command` names that suite and arm, and the reverse derivation enumerates every record
carrying an armed capture and requires a row for each. T007 created the milestone's verdict-claims
record and deliberately left this file untouched so that task stayed within the authored-artefact
ceiling; without the row the manifest suite is red, and so is the project verify.

T001 landed the row for the probe record in its own landing, naming the milestone's Playwright spec
and `M075_CAPTURE=1`. The row this task adds is the milestone's second: the verdict-claims record,
its census suite and `M075_CAPTURE=1` — the suite and arm the record's own `capture.command` states.

`scripts/recordings.json` is read as a literal by several suites in this checkout —
`apps/angular-ai-devtools/src/app/explainer-answer-record.spec.ts`,
`apps/angular-ai-devtools/src/app/harness-loader-measure.spec.ts`,
`scripts/answer-record-shape.test.mjs`, `scripts/head-record.test.mjs`,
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
- Re-derive nothing here: the two shape records this milestone stales are T009's, the stability
  record and the project verify are T010's.
- Touch no product source and no record: this task changes the manifest file and the suites that
  pin it.

- Every suite the pinned-file closure names on a file this task changes is declared here and
  re-run where its assertion moves, so a landing cannot red a suite it did not declare; no earlier
  assertion is weakened and no expected count is loosened.

## Interface contract

None

## Intent coverage

- None

## Acceptance criteria

1. `scripts/recordings.json` carries one added row for the milestone's verdict-claims record naming
   the census suite and `M075_CAPTURE=1`, beside the row T001 landed for the probe record, with no
   earlier row dropped or reworded.
2. `scripts/recordings-manifest.test.mjs` is green unarmed at this head on all four sides: every
   record under `research/raw/` carrying an armed capture has a row, every row names a record on
   disk, every row's suite exists in this checkout, and every row's arm is the arm its record's own
   capture states.
3. The suites that pin `scripts/recordings.json` and were re-run here are green, and the milestone's
   verdict-claims census suite is green unarmed at this head with that record's bytes unchanged.
4. The Verify runs the manifest suite, the re-run readers, `npm run check` and `npx prettier --check`
   on every touched file; the Log records the manifest's readings, the row added and that no record
   was re-derived in this task.

## Verify

```bash
node --test scripts/recordings-manifest.test.mjs scripts/answer-record-shape.test.mjs scripts/head-record.test.mjs scripts/m068-verdict-claims.test.mjs scripts/token-baseline.test.mjs && npm run check && npx prettier --check scripts/recordings.json scripts/answer-record-shape.test.mjs scripts/head-record.test.mjs scripts/m068-verdict-claims.test.mjs scripts/token-baseline.test.mjs
```

## Log

- pending — sliced by the planner at M075's plan gate. This Log records the row added, the manifest's four readings, the suites re-run and that no record was re-derived here.
- 2026-12-15: task reset to pending — plan-files: T008 must declare research/raw/m075-storybook-preview.json because apps/angular-ai-devtools-extension-e2e/src/storybook-preview.spec.ts writes it with M075_CAPTURE=1 and scripts/storybook-index.test.mjs reads it
- 2026-12-15: task reset to pending — plan-files: T008 must declare apps/angular-ai-devtools-extension-e2e/src/storybook-preview.spec.ts because it writes and reads research/raw/m075-storybook-preview.json
- 2026-12-15: task reset to pending — plan-files: T008 must declare scripts/storybook-index.test.mjs because it reads research/raw/m075-storybook-preview.json
- 2026-12-15: task reset to pending — plan-files: T008 must declare scripts/storybook-mutants.test.mjs because it reads research/raw/m075-storybook-preview.json
- 2026-12-15: task reset to pending — plan-files: T008 must declare scripts/storybook-reader.test.mjs because it reads research/raw/m075-storybook-preview.json
- 2026-12-15: row added to `scripts/recordings.json` — `research/raw/m075-verdict-claims.json` -> suite `scripts/m075-verdict-claims.test.mjs`, arm `M075_CAPTURE=1`, beside the probe row; manifest suite unarmed: 5 tests, 5 pass, 0 fail; mutants: dropping the row reddens with `missing row for research/raw/m075-verdict-claims.json`, altering the arm reddens with `arm mismatch for research/raw/m075-verdict-claims.json` naming `M074_CAPTURE=1` against `M075_CAPTURE=1`, altering the suite reddens with `row research/raw/m075-verdict-claims.json: named suite scripts/head-record.test.mjs never mentions m075-verdict-claims.json (0 mentions)`; `scripts/recordings.json` restored byte-identically at sha256 `be0628f0babb703865f38da0c92e5da23d6fa00122b5c4c26f46579f72a757af`; re-run readers green (Verify: 90 tests, 90 pass, 0 fail; `npm run check` green); census `scripts/m075-verdict-claims.test.mjs` unarmed green (16 tests, 16 pass, 0 fail) with `research/raw/m075-verdict-claims.json` bytes unchanged at sha256 `d438a30cbb31cc766f21b586da2d196c81dc8de59f378543bacd3fc98bdab5f1`; no record was re-derived in this task
- Landed paths: `apps/angular-ai-devtools-extension-e2e/src/extension.spec.ts`, `apps/angular-ai-devtools/src/app/answer-block.component.spec.ts`, `apps/angular-ai-devtools/src/app/explainer-answer-record.spec.ts`, `apps/angular-ai-devtools/src/app/harness-loader-measure.spec.ts`, `apps/angular-ai-devtools/src/app/panel-demo.spec.ts`, `research/raw/m070-answer-blocks.json`, `research/raw/m073-harness-measurement.json`, `research/raw/m074-extension-probe.json`, `scripts/answer-block.test.mjs`, `scripts/answer-record-shape.test.mjs`, `scripts/chunk-failure-claims.test.mjs`, `scripts/copy-check.test.mjs`, `scripts/ds-tokens.test.mjs`, `scripts/extension-playwright-assertions.test.mjs`, `scripts/gate-integrity-default-tasks.test.mjs`, `scripts/gate-integrity.test.mjs`, `scripts/guard-record-shapes.test.mjs`, `scripts/guard-verdict-claims.test.mjs`, `scripts/head-record.test.mjs`, `scripts/m067-verdict-claims.test.mjs`, `scripts/m068-verdict-claims.test.mjs`, `scripts/m069-verdict-claims.test.mjs`, `scripts/m072-verdict-claims.test.mjs`, `scripts/m073-verdict-claims.test.mjs`, `scripts/m074-verdict-claims.test.mjs`, `scripts/navigation-blocking.test.mjs`, `scripts/outlet-record-shapes.test.mjs`, `scripts/outlet-verdict-claims.test.mjs`, `scripts/recordings-manifest.test.mjs`, `scripts/recordings.json`, `scripts/teardown-leak-shapes.test.mjs`, `scripts/teardown-leak.test.mjs`, `scripts/token-baseline.test.mjs`, `scripts/tutor-answer.test.mjs`, `scripts/tutor-record-shapes.test.mjs`, `scripts/tutor-signals-shapes.test.mjs`, `research/raw/m075-storybook-preview.json`, `apps/angular-ai-devtools-extension-e2e/src/storybook-preview.spec.ts`, `scripts/storybook-index.test.mjs`, `scripts/storybook-mutants.test.mjs`, `scripts/storybook-reader.test.mjs` — each is read from this tree, ready.
- 2026-12-15: task reset to pending — land refused the declared research/raw/m073-harness-measurement.json because its capture.head cb0fda990bc3 is not this head; T008 re-derives no record, so the declaration is removed
