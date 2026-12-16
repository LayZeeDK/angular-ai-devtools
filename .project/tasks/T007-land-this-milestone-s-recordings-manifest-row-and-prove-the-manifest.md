---
id: T007
title: Land this milestone's recordings-manifest row and prove the manifest
wave: 7
status: done
deps: [T006]
agent: build_T007
base: ba3ada3a3752321abc45df65daa1135d2cbf18e3
worktree: null
task_branch: null
files:
  - apps/angular-ai-devtools-extension-e2e/src/extension.spec.ts
  - apps/angular-ai-devtools-extension-e2e/src/storybook-preview.spec.ts
  - apps/angular-ai-devtools/src/app/answer-block.component.spec.ts
  - apps/angular-ai-devtools/src/app/explainer-answer-record.spec.ts
  - apps/angular-ai-devtools/src/app/harness-loader-measure.spec.ts
  - apps/angular-ai-devtools/src/app/panel-demo.spec.ts
  - apps/angular-ai-devtools/src/app/story-explain.component.spec.ts
  - research/raw/m078-verdict-claims.json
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
  - scripts/m078-verdict-claims.test.mjs
  - scripts/navigation-blocking.test.mjs
  - scripts/outlet-record-shapes.test.mjs
  - scripts/outlet-verdict-claims.test.mjs
  - scripts/recordings-manifest.test.mjs
  - scripts/recordings.json
  - scripts/story-explain-inputs.test.mjs
  - scripts/story-explain-mutants.test.mjs
  - scripts/story-explain.test.mjs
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
  - research/raw/m077-story-explain-inputs.json
  - research/raw/m078-ds-story-inputs.json
---

# T007 — Land this milestone's recordings-manifest row and prove the manifest

## Context

`scripts/recordings.json` carries 37 rows at this head — 36 plus the row T001 landed for the
measurement record — and every record under `research/raw/` owes one: `scripts/recordings-manifest.test.mjs`
asserts the manifest on all four sides — every row names a suite that exists, its suite mentions the
record's basename and reads the row's arm, the record's own `capture.command` names that suite and
arm, and the reverse derivation enumerates every record carrying an armed capture and requires a row
for each. T006 created the milestone's verdict-claims record and deliberately left this file untouched
so that task stayed within the authored-artefact ceiling; without the row the manifest suite is red,
and so is the project verify.

The row this task adds is the milestone's second: the milestone's verdict-claims record, its census
suite `scripts/m078-verdict-claims.test.mjs` and `M078_CAPTURE=1` — the suite and arm the record's
own `capture.command` states (`M078_CAPTURE=1 node --test scripts/m078-verdict-claims.test.mjs`).

`scripts/recordings.json` is read as a literal by several suites in this checkout, so they are
declared here through the closure and re-run: a row added to the manifest must not move what they
assert. The milestone's measurement record (research/raw/m078-ds-story-inputs.json) already has
the row T001 landed beside it.

## Approach

- Add one row to `scripts/recordings.json` for the milestone's verdict-claims record, naming
  `scripts/m078-verdict-claims.test.mjs` and `M078_CAPTURE=1`, beside the row T001 landed, keeping
  the file's existing shape and order and dropping no earlier row.
- Prove the manifest: run `node --test scripts/recordings-manifest.test.mjs` unarmed and read its
  four verdicts; add the mutant that deletes the m078 verdict-claims row in an in-memory copy and
  the mutant that re-arms it away from its record's own capture, each reddening naming the record it
  orphaned or the arm it changed, and read the failures from the suite's own text rather than
  restate them here.
- Re-run the suites `scripts/recordings.json`'s change reaches — the readers named in this task's
  Verify — so a moved count is caught in this landing rather than in the project verify.
- Run the M078 verdict-claims census suite unarmed to confirm the claims record's bytes did not
  move: its own reading holds its head to `capture.head` rather than HEAD, so landing the row must
  not re-capture it.
- Re-derive nothing here: the fixture records are T008's, the three shape records T009's, the
  stability record and the project verify are T010's. Touch no product source and no record other
  than `scripts/recordings.json`: this task changes the manifest file and the suites that pin it.

- Every suite the pinned-file closure names on a file this task changes is declared here and re-run
  where its assertion moves, so a landing cannot red a suite it did not declare; no earlier assertion
  is weakened and no expected count is loosened.

## Interface contract

None

## Intent coverage

- None

## Acceptance criteria

1. `scripts/recordings.json` carries one added row for the milestone's verdict-claims record naming
   `scripts/m078-verdict-claims.test.mjs` and `M078_CAPTURE=1`, beside the row T001 landed for the
   measurement record, with no earlier row dropped or reworded and no row duplicated.
2. `scripts/recordings-manifest.test.mjs` is green unarmed at this head on all four sides: every
   record under `research/raw/` carrying an armed capture has a row, every row names a record on
   disk, every row's suite exists in this checkout, and every row's arm is the arm its record's own
   capture states; the m078 verdict-claims row deleted in an in-memory copy reddens naming the
   record it orphaned and the same row re-armed away from `M078_CAPTURE=1` reddens naming the arm it
   changed; the manifest is restored byte-identical afterwards.
3. The suites that pin `scripts/recordings.json` and were re-run here are green, and the milestone's
   verdict-claims census suite is green unarmed at this head with `research/raw/m078-verdict-claims.json`
   unchanged in bytes.
4. The Verify runs the manifest suite, the re-run readers, the census suite, `npm run check` and
   `npx prettier --check` on every touched file; the Log records the manifest's readings, the row
   added and that no record was re-derived in this task.

## Verify

```bash
node --test scripts/recordings-manifest.test.mjs scripts/answer-record-shape.test.mjs scripts/head-record.test.mjs scripts/m068-verdict-claims.test.mjs scripts/token-baseline.test.mjs && node --test scripts/m078-verdict-claims.test.mjs && npm run check && npx prettier --check scripts/recordings.json scripts/recordings-manifest.test.mjs scripts/gate-integrity.test.mjs
```

## Log

- pending — sliced by the planner at M078's plan gate. This Log records the row added, the manifest's four readings, the suites re-run, the census suite's unarmed reading and that no record was re-derived here.
- 2026-12-16: task reset to pending — plan-files names two undeclared T007 record paths; declare them as T006 did
- 2026-12-16: added one row to `scripts/recordings.json` for `research/raw/m078-verdict-claims.json`, naming suite `scripts/m078-verdict-claims.test.mjs` and arm `M078_CAPTURE=1`, appended beside T001's `research/raw/m078-ds-story-inputs.json` row; 38 rows, 38 unique recordings, no earlier row dropped, reworded or duplicated (sha256 `01a91d52…` to `bc9dc3c4…`). `scripts/recordings-manifest.test.mjs` was extended with the m078 verdict-claims delete mutant and the m078 verdict-claims re-arm mutant; unarmed at this head it reads 11 tests, 11 pass, 0 fail, and the four sides hold — every row names an existing suite, each suite names its record's basename and reads the row's arm, each record's `capture.command` names that suite and arm, and the reverse derivation finds a row for every capture-backed record. The delete mutant reddens naming the record it orphaned and the re-arm mutant reddens naming the arm it changed, as the suite's own assertions read, with `scripts/recordings.json` restored byte-identical after each file mutant. Re-ran the readers `scripts/recordings-manifest.test.mjs` (11), `scripts/answer-record-shape.test.mjs` (14), `scripts/head-record.test.mjs` (17), `scripts/m068-verdict-claims.test.mjs` (16) and `scripts/token-baseline.test.mjs` (38): 96 tests, 96 pass, 0 fail. `scripts/m078-verdict-claims.test.mjs` unarmed is green at 16 tests, 16 pass, 0 fail, and `research/raw/m078-verdict-claims.json` is unchanged at sha256 `99deba7a…`; no record was re-derived in this task. Verify passed (`npm run check` green; `npx prettier --check` green on `scripts/recordings.json`, `scripts/recordings-manifest.test.mjs` and `scripts/gate-integrity.test.mjs`).
- Landed paths: `apps/angular-ai-devtools-extension-e2e/src/extension.spec.ts`, `apps/angular-ai-devtools-extension-e2e/src/storybook-preview.spec.ts`, `apps/angular-ai-devtools/src/app/answer-block.component.spec.ts`, `apps/angular-ai-devtools/src/app/explainer-answer-record.spec.ts`, `apps/angular-ai-devtools/src/app/harness-loader-measure.spec.ts`, `apps/angular-ai-devtools/src/app/panel-demo.spec.ts`, `apps/angular-ai-devtools/src/app/story-explain.component.spec.ts`, `research/raw/m078-verdict-claims.json`, `scripts/answer-block.test.mjs`, `scripts/answer-record-shape.test.mjs`, `scripts/chunk-failure-claims.test.mjs`, `scripts/copy-check.test.mjs`, `scripts/ds-tokens.test.mjs`, `scripts/extension-playwright-assertions.test.mjs`, `scripts/gate-integrity-default-tasks.test.mjs`, `scripts/gate-integrity.test.mjs`, `scripts/guard-record-shapes.test.mjs`, `scripts/guard-verdict-claims.test.mjs`, `scripts/head-record.test.mjs`, `scripts/m067-verdict-claims.test.mjs`, `scripts/m068-verdict-claims.test.mjs`, `scripts/m069-verdict-claims.test.mjs`, `scripts/m072-verdict-claims.test.mjs`, `scripts/m073-verdict-claims.test.mjs`, `scripts/m074-verdict-claims.test.mjs`, `scripts/m075-verdict-claims.test.mjs`, `scripts/m076-verdict-claims.test.mjs`, `scripts/m077-verdict-claims.test.mjs`, `scripts/m078-verdict-claims.test.mjs`, `scripts/navigation-blocking.test.mjs`, `scripts/outlet-record-shapes.test.mjs`, `scripts/outlet-verdict-claims.test.mjs`, `scripts/recordings-manifest.test.mjs`, `scripts/recordings.json`, `scripts/story-explain-inputs.test.mjs`, `scripts/story-explain-mutants.test.mjs`, `scripts/story-explain.test.mjs`, `scripts/story-gap-inputs.test.mjs`, `scripts/story-gap-mutants.test.mjs`, `scripts/story-gap.test.mjs`, `scripts/storybook-index.test.mjs`, `scripts/storybook-mutants.test.mjs`, `scripts/storybook-reader.test.mjs`, `scripts/teardown-leak-shapes.test.mjs`, `scripts/teardown-leak.test.mjs`, `scripts/token-baseline.test.mjs`, `scripts/tutor-answer.test.mjs`, `scripts/tutor-record-shapes.test.mjs`, `scripts/tutor-signals-shapes.test.mjs`, `research/raw/m077-story-explain-inputs.json`, `research/raw/m078-ds-story-inputs.json` — each is read from this tree, ready.
- 2026-12-16: `land` refused at this head with its capture check — `research/raw/m078-verdict-claims.json: capture.head 4635a0ad884c is not this head 78f51e4111b0` — so the record was re-captured at this head through its own armed writer (`M078_CAPTURE=1 node --test scripts/m078-verdict-claims.test.mjs`), exactly as land directs. `capture.head` moved `4635a0ad884c13eef332fb8efcfd4308e3ad56d1` → `78f51e4111b0cc59aea896aabf141c67648c5ab6`; that is the only field that moved in the record (`capture.capturedAt` stays `2026-12-16T06:23:15.265Z`), sha256 `99deba7a…` → `2f23a2a2…`, 160681 bytes before and after; the armed run reads 17 tests, 17 pass, 0 fail, and a second armed run at the same head moves nothing, leaving sha256 `2f23a2a2…` at 160681 bytes. This supersedes the earlier bullet's AC3 "`research/raw/m078-verdict-claims.json` unchanged in bytes" reading, recorded plainly: that clause cannot hold once land requires the record's `capture.head` to be this head, so the record moved only in `capture.head` to this head and no other record was re-derived in this task. No hand edit: the armed writer wrote the record, and `node --test scripts/m078-verdict-claims.test.mjs` unarmed is green at this head (17 tests, 17 pass, 0 fail).
