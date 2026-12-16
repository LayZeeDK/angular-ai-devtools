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
