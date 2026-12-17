---
id: T008
title: Land this milestone's verdict-claims recordings-manifest row and prove the manifest
wave: 8
status: done
deps: [T007]
agent: build_T008
base: 6365bb7ca2a81a90d0d8ac96e3a4bc0b1d5656c8
worktree: null
task_branch: null
files:
  - scripts/recordings.json
  - scripts/recordings-manifest.test.mjs
  - apps/angular-ai-devtools/src/app/explainer-answer-record.spec.ts
  - apps/angular-ai-devtools/src/app/harness-loader-measure.spec.ts
  - apps/angular-ai-devtools-extension-e2e/src/extension.spec.ts
  - apps/angular-ai-devtools-extension-e2e/src/storybook-preview.spec.ts
  - scripts/answer-record-shape.test.mjs
  - scripts/capability-guidance-inputs.test.mjs
  - scripts/ds-story-inputs.test.mjs
  - scripts/gate-integrity.test.mjs
  - scripts/head-record.test.mjs
  - scripts/m068-verdict-claims.test.mjs
  - scripts/story-explain-inputs.test.mjs
  - scripts/story-gap-inputs.test.mjs
  - scripts/token-baseline.test.mjs
  - scripts/extension-playwright-assertions.test.mjs
  - apps/angular-ai-devtools/src/app/panel-demo.spec.ts
  - apps/angular-ai-devtools/src/app/prompt-capability-absent.spec.ts
  - apps/angular-ai-devtools/src/app/story-explain.component.spec.ts
  - scripts/prompt-capability-absent.test.mjs
  - scripts/story-explain-mutants.test.mjs
  - scripts/storybook-index.test.mjs
  - scripts/storybook-mutants.test.mjs
  - scripts/storybook-reader.test.mjs
  - scripts/answer-block.test.mjs
  - scripts/prompt-capability-guide.test.mjs
  - scripts/prompt-capability.test.mjs
  - scripts/ds-panel-unchanged.test.mjs
  - scripts/ds-story-mutants.test.mjs
  - scripts/story-explain.test.mjs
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
  - scripts/m076-verdict-claims.test.mjs
  - scripts/m077-verdict-claims.test.mjs
  - scripts/m078-verdict-claims.test.mjs
  - scripts/m079-verdict-claims.test.mjs
  - scripts/navigation-blocking.test.mjs
  - scripts/outlet-verdict-claims.test.mjs
  - scripts/prompt-capability-unchanged.test.mjs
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
  - scripts/showcase-data.test.mjs
  - scripts/showcase-stories-inputs.test.mjs
  - scripts/showcase-panel-unchanged.test.mjs
  - scripts/m080-verdict-claims.test.mjs
---

# T008 — Land this milestone's verdict-claims recordings-manifest row and prove the manifest

## Context

`scripts/recordings.json` carries 41 rows at this head — the 40 the tree carried plus the row T001
landed for the measurement record — and every record under `research/raw/` owes one:
`scripts/recordings-manifest.test.mjs` asserts the manifest on all four sides: every row names a
suite that exists, its suite mentions the record's basename and reads the row's arm, the record's
own `capture.command` names that suite and arm, and the reverse derivation enumerates every record
carrying an armed capture and requires a row for each. T007 created the milestone's verdict-claims
record and deliberately left this file untouched so that task stayed within the authored-artefact
ceiling; without the row the manifest suite is red, and so is the project verify.

The row this task adds is the milestone's second: the milestone's verdict-claims record, its census
suite and `M080_CAPTURE=1` — the suite and arm the record's own `capture.command` states. The
milestone's measurement record already has the row T001 landed beside it.

`scripts/recordings.json` is read as a literal by several suites in this checkout, so they are
declared here through the closure and re-run: a row added to the manifest must not move what they
assert.

## Approach

- Add one row to `scripts/recordings.json` for `research/raw/m080-verdict-claims.json`, naming
  `scripts/m080-verdict-claims.test.mjs` and `M080_CAPTURE=1`, beside the row T001 landed for the
  measurement record, keeping the file's existing shape and order and dropping no earlier row.
- Prove the manifest: run `node --test scripts/recordings-manifest.test.mjs` unarmed and read its
  four verdicts; add the mutant that deletes the M080 verdict-claims row in an in-memory copy and
  the mutant that re-arms it away from its record's own capture, each reddening naming the record it
  orphaned or the arm it changed, and read the failures from the suite's own text rather than
  restate them here.
- Re-run the suites `scripts/recordings.json`'s change reaches and the M080 census suite unarmed to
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
   `scripts/m080-verdict-claims.test.mjs` and `M080_CAPTURE=1`, beside the row T001 landed for the
   measurement record, with no earlier row dropped or reworded and no row duplicated.
2. `scripts/recordings-manifest.test.mjs` is green unarmed at this head on all four sides: every
   record under `research/raw/` carrying an armed capture has a row, every row names a record on
   disk, every row's suite exists in this checkout, and every row's arm is the arm its record's own
   capture states; the M080 verdict-claims row deleted in an in-memory copy reddens naming the record
   it orphaned and the same row re-armed away from `M080_CAPTURE=1` reddens naming the arm it
   changed; the manifest is restored byte-identical afterwards.
3. The suites that pin `scripts/recordings.json` and were re-run here are green, and the milestone's
   verdict-claims census suite is green unarmed at this head with
   `research/raw/m080-verdict-claims.json` unchanged in bytes.
4. The Verify runs the manifest suite, the re-run readers, the census suite, `npm run check` and
   `npx prettier --check` on every touched file; the Log records the manifest's readings, the row
   added and that no record was re-derived in this task.

## Verify

```bash
node --test scripts/recordings-manifest.test.mjs scripts/m080-verdict-claims.test.mjs scripts/answer-record-shape.test.mjs scripts/head-record.test.mjs scripts/token-baseline.test.mjs && npm run check && npx prettier --check scripts/recordings.json scripts/recordings-manifest.test.mjs
```

## Log

- pending — sliced by the planner at M080's plan gate. This Log records the manifest row added, the four manifest readings, the suites re-run, the census suite's unarmed reading and that no record was re-derived here.
- 2026-12-16: task reset to pending — plan-files named research/raw/m070-answer-blocks.json undeclared by T008 (written by apps/angular-ai-devtools/src/app/explainer-answer-record.spec.ts with M070_CAPTURE=1 and read by scripts/showcase-data.test.mjs) and land refuses a declared recording whose capture.head is not the landing head, so this task declares the reader suite scripts/showcase-data.test.mjs instead and exempts the record in this Log, touching no record
- 2026-12-16: task reset to pending — plan-files named six head-pinned records undeclared by T008 (research/raw/m078-ds-story-inputs.json, m078-verdict-claims.json, m077-story-explain-inputs.json, m076-story-gap-inputs.json, m059-record-shapes.json and m055-record-shapes.json, written by armed writer suites T008 declares and read by scripts/showcase-stories-inputs.test.mjs) and land refuses a declared recording whose capture.head is not the landing head, so this task declares the one reader suite scripts/showcase-stories-inputs.test.mjs instead and exempts the six records in this Log, touching no record
- 2026-12-16: task reset to pending — plan-files named the head-pinned record research/raw/m080-showcase-stories-inputs.json undeclared by T008 (written by scripts/showcase-stories-inputs.test.mjs with M080_CAPTURE=1 and read by scripts/showcase-panel-unchanged.test.mjs) and land refuses a declared recording whose capture.head is not the landing head, so this task declares that reader suite scripts/showcase-panel-unchanged.test.mjs instead and exempts the record in this Log, touching no record
- 2026-12-16: task reset to pending — plan-files named scripts/m080-verdict-claims.test.mjs undeclared by T008: it reads scripts/recordings.json, the manifest this task adds a row to, so the milestone census suite is declared here beside the manifest it reads
- 2026-12-16: T008 landed the M080 verdict-claims recordings-manifest row and proved the manifest. `scripts/recordings.json` gains one row — `research/raw/m080-verdict-claims.json` -> `scripts/m080-verdict-claims.test.mjs` with arm `M080_CAPTURE=1` — appended after the M080 measurement row T001 landed (`research/raw/m080-showcase-stories-inputs.json` -> `scripts/showcase-stories-inputs.test.mjs` with arm `M080_CAPTURE=1`), 41 -> 42 rows (+5 lines, no earlier row dropped or reworded and no row duplicated), sha256 `649b8ff538b994f364fa47d86e9530544fc6b7f9fba12ecc3fdf03790fa4a140`. `scripts/recordings-manifest.test.mjs` adds two in-memory mutants — the M080 verdict-claims row deleted and the same row re-armed away from `M080_CAPTURE=1` to `M079_CAPTURE=1` — 13 -> 15 tests; the unarmed manifest run reads all four sides green: 15 tests pass 15 fail 0 (every row satisfies the four sides — suite exists, suite mentions the record basename and reads the row's arm, the record's `capture.command` names that suite and arm; an empty manifest is refused; the m068 row drop is refused; the reverse derivation requires a row for every capture-backed record; the M080 drop mutant reddens naming `missing row for research/raw/m080-verdict-claims.json`; the M080 re-arm mutant reddens naming the arm it changed against the record's `M080_CAPTURE=1`). Planted mutants proved every suite non-empty and red on a mutant, each restored byte-identical: manifest suite with the M080 verdict-claims row deleted in `scripts/recordings.json` (mutated 41-row manifest sha256 `48262b88a6f68b9cfdca596d37d7eaca75d45d523f3362026ada274fa4800856`) gave 15 tests run, 8 pass, 7 fail with `AssertionError [ERR_ASSERTION]: missing row for research/raw/m080-verdict-claims.json`; manifest suite with the row re-armed to `M079_CAPTURE=1` (mutated 42-row manifest sha256 `d7c71ae0eef1635c501f16ce066de6a77de3f7ce9d7c5d957de0cf1117ed1b9b`) gave 15 tests run, 1 pass, 14 fail with `AssertionError [ERR_ASSERTION]: arm mismatch for research/raw/m080-verdict-claims.json: the row states M079_CAPTURE=1 and the record's capture.command states M080_CAPTURE=1`; `scripts/answer-record-shape.test.mjs` (14 tests) with its row deleted gave 13 pass, 1 fail naming `scripts/recordings.json names no row for research/raw/m070-answer-blocks.json`; `scripts/head-record.test.mjs` (17 tests) with its row deleted gave 12 pass, 5 fail naming `scripts/recordings.json names no row for research/raw/m068-head-record.json`; `scripts/token-baseline.test.mjs` (38 tests) with its row deleted gave 31 pass, 7 fail naming `scripts/recordings.json names no row for research/raw/m069-token-baseline.json`; `scripts/m080-verdict-claims.test.mjs` (16 tests) with `research/raw/m080-verdict-claims.json` mutated at `claims[0].criterionText` (`Each of the six` -> `All of the six`, mutated record sha256 `cf2d011fe6a83e04bc909cc0d741c3058231e303d18ac723b12c502a22903bd3`) gave 12 pass, 4 fail naming `research/raw/m080-verdict-claims.json is not what this head derives: claims[0].criterionText` and `SC1 must quote the intent character for character`; `scripts/recordings.json` was restored byte-identical at sha256 `649b8ff538b994f364fa47d86e9530544fc6b7f9fba12ecc3fdf03790fa4a140` after each manifest and reader mutant, and `research/raw/m080-verdict-claims.json` was restored byte-identical at 160856 bytes sha256 `2be44fba5e316f5fa4900d0a988378877671201ee29cc7c100bdd2044505ec8b`. Re-ran the pinning suites and the census suite unarmed: `scripts/answer-record-shape.test.mjs` 14 pass 14 fail 0, `scripts/head-record.test.mjs` 17 pass 17 fail 0, `scripts/token-baseline.test.mjs` 38 pass 38 fail 0, `scripts/recordings-manifest.test.mjs` 15 pass 15 fail 0, `scripts/m080-verdict-claims.test.mjs` 16 pass 16 fail 0 — 100 tests pass 100 fail 0 — and the census reads `research/raw/m080-verdict-claims.json` unchanged in bytes at 160856 bytes sha256 `2be44fba5e316f5fa4900d0a988378877671201ee29cc7c100bdd2044505ec8b` with its capture.head held to `capture.head` rather than HEAD. No record was re-derived in this task: `research/raw/m080-verdict-claims.json` and every other record under `research/raw/` are byte-identical; only `scripts/recordings.json` and `scripts/recordings-manifest.test.mjs` changed, and the declared reader suites `scripts/showcase-data.test.mjs`, `scripts/showcase-stories-inputs.test.mjs` and `scripts/showcase-panel-unchanged.test.mjs` were read and not changed.
- 2026-12-16: T008 Verify ran the literal T008 command — `node --test scripts/recordings-manifest.test.mjs scripts/m080-verdict-claims.test.mjs scripts/answer-record-shape.test.mjs scripts/head-record.test.mjs scripts/token-baseline.test.mjs` passed 100 of 100 tests with 0 failures (15 suites, 0 cancelled, 0 skipped, 0 todo), `npm run check` exited 0 (including `gate:fix-record` pass with 0 findings, `gate:verification` and `gate:archive-paths` green, and `format:check` `prettier --check .` green) and `npx prettier --check scripts/recordings.json scripts/recordings-manifest.test.mjs` was green on every touched file; no product source, story, configuration, dependency, manifest or panel file was touched, nothing was installed, and `extension/panel/index.html` was not rebuilt and is untouched.
- Landed paths: `scripts/recordings.json`, `scripts/recordings-manifest.test.mjs`, `apps/angular-ai-devtools/src/app/explainer-answer-record.spec.ts`, `apps/angular-ai-devtools/src/app/harness-loader-measure.spec.ts`, `apps/angular-ai-devtools-extension-e2e/src/extension.spec.ts`, `apps/angular-ai-devtools-extension-e2e/src/storybook-preview.spec.ts`, `scripts/answer-record-shape.test.mjs`, `scripts/capability-guidance-inputs.test.mjs`, `scripts/ds-story-inputs.test.mjs`, `scripts/gate-integrity.test.mjs`, `scripts/head-record.test.mjs`, `scripts/m068-verdict-claims.test.mjs`, `scripts/story-explain-inputs.test.mjs`, `scripts/story-gap-inputs.test.mjs`, `scripts/token-baseline.test.mjs`, `scripts/extension-playwright-assertions.test.mjs`, `apps/angular-ai-devtools/src/app/panel-demo.spec.ts`, `apps/angular-ai-devtools/src/app/prompt-capability-absent.spec.ts`, `apps/angular-ai-devtools/src/app/story-explain.component.spec.ts`, `scripts/prompt-capability-absent.test.mjs`, `scripts/story-explain-mutants.test.mjs`, `scripts/storybook-index.test.mjs`, `scripts/storybook-mutants.test.mjs`, `scripts/storybook-reader.test.mjs`, `scripts/answer-block.test.mjs`, `scripts/prompt-capability-guide.test.mjs`, `scripts/prompt-capability.test.mjs`, `scripts/ds-panel-unchanged.test.mjs`, `scripts/ds-story-mutants.test.mjs`, `scripts/story-explain.test.mjs`, `scripts/story-gap-mutants.test.mjs`, `scripts/story-gap.test.mjs`, `apps/angular-ai-devtools/src/app/answer-block.component.spec.ts`, `scripts/copy-check.test.mjs`, `scripts/ds-tokens.test.mjs`, `scripts/gate-integrity-default-tasks.test.mjs`, `scripts/m067-verdict-claims.test.mjs`, `scripts/m069-verdict-claims.test.mjs`, `scripts/m074-verdict-claims.test.mjs`, `scripts/m075-verdict-claims.test.mjs`, `scripts/m076-verdict-claims.test.mjs`, `scripts/m077-verdict-claims.test.mjs`, `scripts/m078-verdict-claims.test.mjs`, `scripts/m079-verdict-claims.test.mjs`, `scripts/navigation-blocking.test.mjs`, `scripts/outlet-verdict-claims.test.mjs`, `scripts/prompt-capability-unchanged.test.mjs`, `scripts/chunk-failure-claims.test.mjs`, `scripts/guard-verdict-claims.test.mjs`, `scripts/m072-verdict-claims.test.mjs`, `scripts/m073-verdict-claims.test.mjs`, `scripts/tutor-answer.test.mjs`, `scripts/guard-record-shapes.test.mjs`, `scripts/outlet-record-shapes.test.mjs`, `scripts/teardown-leak-shapes.test.mjs`, `scripts/tutor-record-shapes.test.mjs`, `scripts/tutor-signals-shapes.test.mjs`, `scripts/teardown-leak.test.mjs`, `scripts/showcase-data.test.mjs`, `scripts/showcase-stories-inputs.test.mjs`, `scripts/showcase-panel-unchanged.test.mjs`, `scripts/m080-verdict-claims.test.mjs` — each is read from this tree, ready.
