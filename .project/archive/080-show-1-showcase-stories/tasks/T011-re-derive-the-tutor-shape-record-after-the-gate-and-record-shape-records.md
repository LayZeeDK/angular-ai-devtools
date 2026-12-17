---
id: T011
title: Re-derive the tutor shape record after the gate and record shape records
wave: 11
status: done
deps: [T010]
agent: build_T011
base: c3cb206e83ba302bdaec8dfb201a000785b432e7
worktree: null
task_branch: null
files:
  - research/raw/m055-record-shapes.json
  - scripts/tutor-record-shapes.test.mjs
  - scripts/gate-integrity.test.mjs
  - scripts/recordings-manifest.test.mjs
  - scripts/tutor-answer.test.mjs
  - scripts/capability-guidance-inputs.test.mjs
  - scripts/chunk-failure-claims.test.mjs
  - scripts/copy-check.test.mjs
  - scripts/ds-panel-unchanged.test.mjs
  - scripts/ds-story-inputs.test.mjs
  - scripts/prompt-capability-guide.test.mjs
  - scripts/prompt-capability.test.mjs
  - scripts/ds-story-mutants.test.mjs
  - scripts/ds-tokens.test.mjs
  - scripts/gate-integrity-default-tasks.test.mjs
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
  - scripts/m079-verdict-claims.test.mjs
  - scripts/navigation-blocking.test.mjs
  - scripts/outlet-record-shapes.test.mjs
  - scripts/outlet-verdict-claims.test.mjs
  - scripts/prompt-capability-unchanged.test.mjs
  - scripts/story-explain-inputs.test.mjs
  - scripts/story-explain-mutants.test.mjs
  - scripts/story-gap-inputs.test.mjs
  - scripts/story-gap-mutants.test.mjs
  - apps/angular-ai-devtools/src/app/story-explain.component.spec.ts
  - scripts/story-explain.test.mjs
  - apps/angular-ai-devtools/src/app/panel-demo.spec.ts
  - scripts/story-gap.test.mjs
  - scripts/storybook-mutants.test.mjs
  - scripts/teardown-leak-shapes.test.mjs
  - scripts/token-baseline.test.mjs
  - scripts/tutor-signals-shapes.test.mjs
  - scripts/teardown-leak.test.mjs
  - scripts/showcase-stories-inputs.test.mjs
  - scripts/showcase-panel-unchanged.test.mjs
---

# T011 — Re-derive the tutor shape record after the gate and record shape records

## Context

`research/raw/m055-record-shapes.json` is written by `scripts/tutor-record-shapes.test.mjs` under
`M055_CAPTURE=1`: it maps every measured record on disk and re-derives every citation and artefact
path it resolves, so this milestone's two new records and seven new suites move its map and its
counts; it pins the head it was captured at in its own `capture.head` and cites the M044 and M059
records, so it is re-derived at this head after T010 re-derived them.

The M044 gate-shape record and the M059 record-shape record are current at this head; the story
fixture records `research/raw/m076-story-gap-inputs.json` and
`research/raw/m077-story-explain-inputs.json` are re-derived in T012 after this task because their
grep readings count the bytes this record's map carries. T013 re-derives the stability record and
runs the project verify last.

## Approach

- Write this task's Log entry first, with the claims it will make: the record re-derived at this
  head, byte-stable on a second armed run, and no record hand-edited.
- `M055_CAPTURE=1 node --test scripts/tutor-record-shapes.test.mjs` re-derives
  `research/raw/m055-record-shapes.json` at this head, after the M044 and M059 records; a second
  armed run moves no byte and the unarmed run is green with its map carrying the new records and
  every citation and artefact path resolving. Where a fixed reading inside the suite must move to
  the value this head measures, the honest update is made here and named in the Log, with no other
  assertion weakened.
- Re-run the readers of the M055 map — `scripts/tutor-answer.test.mjs` among them — so a moved count
  reddens here rather than in the project verify.
- Touch no product source, story, manifest row and no other record; `extension/panel/index.html` is
  not rebuilt by this task's Verify and is not declared.

- Every suite the pinned-file closure names on a file this task changes is declared here and re-run
  where its assertion moves, so a landing cannot red a suite it did not declare; no earlier assertion
  is weakened and no expected count is loosened.

## Interface contract

None

## Intent coverage

- None

## Acceptance criteria

1. `research/raw/m055-record-shapes.json` is re-derived at this head, after the M044 and M059
   records, by `M055_CAPTURE=1 node --test scripts/tutor-record-shapes.test.mjs`; a second armed run
   moves no byte and the unarmed run is green; its map carries the new records and every citation
   and artefact path resolves.
2. Neither the record nor any suite is hand-edited to reach the green: any fixed reading that moved
   is the value this head measures and is named in the Log, and the readers of the record —
   `scripts/tutor-answer.test.mjs` among them — are re-run green at this head.
3. The Verify runs the armed capture, `npm run check` and ends with `npx prettier --check` on every
   touched file; the Log records the record's bytes and sha256 before and after, the head recorded
   and the moved map readings.

## Verify

```bash
M055_CAPTURE=1 node --test scripts/tutor-record-shapes.test.mjs && npm run check && npx prettier --check research/raw/m055-record-shapes.json scripts/tutor-record-shapes.test.mjs
```

## Log

- pending — sliced by the planner at M080's plan gate. This Log records the re-derived record's bytes and sha256 before and after, the head recorded, the moved map and citation readings and that no record was hand-edited.
- 2026-12-16: task reset to pending — plan-files named six head-pinned records undeclared by T011 (research/raw/m078-ds-story-inputs.json, research/raw/m078-verdict-claims.json, research/raw/m077-story-explain-inputs.json, research/raw/m076-story-gap-inputs.json, research/raw/m059-record-shapes.json and research/raw/m080-showcase-stories-inputs.json) and land refuses a declared recording whose capture.head is not the landing head, so this task declares their reader suite scripts/showcase-stories-inputs.test.mjs instead and exempts those records in this Log, touching no record
- 2026-12-16: task reset to pending — plan-files named the head-pinned record research/raw/m080-showcase-stories-inputs.json undeclared by T011 (written by scripts/showcase-stories-inputs.test.mjs with M080_CAPTURE=1 and read by scripts/showcase-panel-unchanged.test.mjs) and land refuses a declared recording whose capture.head is not the landing head, so this task declares that reader suite scripts/showcase-panel-unchanged.test.mjs instead and exempts the record in this Log, touching no record
- 2026-12-16: re-derives `research/raw/m055-record-shapes.json` at this head through its own armed writer `scripts/tutor-record-shapes.test.mjs` (`M055_CAPTURE=1 node --test scripts/tutor-record-shapes.test.mjs`) after the M044 and M059 records, byte-stable on a second armed run, and no record is hand-edited — the readings are taken from the tree this head measures and the measurements are pasted here once the capture has run.
- 2026-12-16: re-derived `research/raw/m055-record-shapes.json` at head `5865081e3cc8cb88d12b00ed10f926b1cc6200ea` through its own armed writer (`M055_CAPTURE=1 node --test scripts/tutor-record-shapes.test.mjs`), after T010 re-derived the M044 and M059 records, nothing hand-edited: before 309690 bytes sha256 `0a6e41ccdf06be34012bec48f77168f3b7320b31ef0791390b1e201a1f87f41b`, after 309690 bytes sha256 `020e075431903b30eb5c10f7975b8d0726d1cdc338c7a86a4f05c4a050887ee0`, the record's `head` and `capture.head` moved `04ad4cc86faea420794809126c5353c854854993` -> `5865081e3cc8cb88d12b00ed10f926b1cc6200ea` and its re-derived `unknowns` sentence moved the head it names from `04ad4cc86faea420794809126c5353c854854993` to `5865081e3cc8cb88d12b00ed10f926b1cc6200ea`; the measured readings are unchanged because `research/raw/m080-verdict-claims.json` is held by its own capture census `scripts/m080-verdict-claims.test.mjs` (`M080_CAPTURE=1`) and `research/raw/m080-showcase-stories-inputs.json` is an inputs record no map enumerates — `inventory.verdictClaims.count` 38, `inventory.surface.count` 9, 47 record rows and `inventory.claims` 172 unchanged, `negative.verdictClaims.records` 38 with 7 near matches and `negative.surface.records` 9, 648 citations all re-resolved by search at this head with none moved, `artefactPaths.claimsCarryingIt` 60 with 60 resolved over 24 distinct files and 0 unresolved; a second armed run wrote nothing and moved no byte (309690 bytes sha256 `020e075431903b30eb5c10f7975b8d0726d1cdc338c7a86a4f05c4a050887ee0` before and after), the unarmed run wrote nothing (same 309690 bytes sha256 `020e075431903b30eb5c10f7975b8d0726d1cdc338c7a86a4f05c4a050887ee0` before and after) and read green at 19 tests; no fixed reading inside `scripts/tutor-record-shapes.test.mjs` moved and no suite, assertion, count, pin or tolerance was hand-edited or weakened — the only file this task changed is the record re-derived by its own armed writer; the record's readers re-run green at this head — `scripts/tutor-answer.test.mjs` 15, `scripts/recordings-manifest.test.mjs` 15, `scripts/gate-integrity.test.mjs` 40, `scripts/gate-integrity-default-tasks.test.mjs` 9, `scripts/tutor-record-shapes.test.mjs` 19 (19 pass, and 19 pass on the armed run) — and all four are non-empty and redden on a mutant with byte-identical restore: `scripts/tutor-record-shapes.test.mjs` 19 tests red on its fixed pin `['verdict-claims', 38]` -> `['verdict-claims', 39]` (18 pass, 1 fail, `38 verdict-claims record(s) are present and 39 were measured when the map was written`) restored sha256 `59a6a124e66b91e5581f2b8ede7f5206e900451259d1c8042d91beb59c977428`, `scripts/tutor-answer.test.mjs` 15 tests red on its `ROW_FIELDS` reading dropping `question` (13 pass, 2 fail, naming `row {"question":…,"criterion":"SC2","milestone":"M023"} is two facts in three fields — question, criterion, milestone and no path, no value and no answer text`) restored sha256 `99a79a87d621e4b64e311d695ceda72aaca2cc88587f41590445dca58b3b69f8`, `scripts/recordings-manifest.test.mjs` 15 tests red on its m055 mutant row expecting `/m055-record-shapes-other/` (14 pass, 1 fail, `The input did not match the regular expression /m055-record-shapes-other/`) restored sha256 `67d6ba67998c1718a9048d28786124aae7678f408d8a33beee33817ec0cbf26b`, `scripts/gate-integrity.test.mjs` 40 tests red on its `CRITERIA` reading `SC2` -> `SC9` (38 pass, 2 fail, naming `the recording still re-derives from the tree, the range and the stream this head carries` and `a measurement that examined nothing is a failure, and every section states its command`) restored sha256 `9c6fdb0d7f623910df7f0f193fc72ba963a4c3211f026e27aa17a3f79228882c`; every other declared suite was re-run at this head — `scripts/capability-guidance-inputs.test.mjs` 21, `scripts/chunk-failure-claims.test.mjs` 14, `scripts/copy-check.test.mjs` 33, `scripts/ds-panel-unchanged.test.mjs` 10, `scripts/ds-story-mutants.test.mjs` 22, `scripts/ds-tokens.test.mjs` 21, `scripts/guard-record-shapes.test.mjs` 10, `scripts/guard-verdict-claims.test.mjs` 9, `scripts/head-record.test.mjs` 17, `scripts/m067-verdict-claims.test.mjs` 13, `scripts/m068-verdict-claims.test.mjs` 16, `scripts/navigation-blocking.test.mjs` 27, `scripts/outlet-record-shapes.test.mjs` 7, `scripts/outlet-verdict-claims.test.mjs` 9, `scripts/prompt-capability.test.mjs` 27, `scripts/prompt-capability-guide.test.mjs` 18, `scripts/prompt-capability-unchanged.test.mjs` 15, `scripts/showcase-panel-unchanged.test.mjs` 14, `scripts/storybook-mutants.test.mjs` 24, `scripts/story-explain.test.mjs` 32, `scripts/story-explain-mutants.test.mjs` 27, `scripts/story-gap.test.mjs` 42, `scripts/story-gap-inputs.test.mjs` 12, `scripts/story-gap-mutants.test.mjs` 32, `scripts/teardown-leak.test.mjs` 18, `scripts/teardown-leak-shapes.test.mjs` 13, `scripts/token-baseline.test.mjs` 38, `scripts/tutor-signals-shapes.test.mjs` 23 — all green, `apps/angular-ai-devtools/src/app/panel-demo.spec.ts` 61 tests and `apps/angular-ai-devtools/src/app/story-explain.component.spec.ts` 12 tests green under `npx nx run angular-ai-devtools:test` (47 files, 529 tests), while the verdict-claims suites that cite other branches stand down (0 tests: `scripts/m069-verdict-claims.test.mjs`, `scripts/m072-verdict-claims.test.mjs`–`scripts/m079-verdict-claims.test.mjs`); the known reds are the stale records of T012–T013 outside this task's files: `scripts/ds-story-inputs.test.mjs` (13 tests, 9 red on `research/raw/m078-ds-story-inputs.json`), `scripts/showcase-stories-inputs.test.mjs` (24 tests, 1 red on `research/raw/m080-showcase-stories-inputs.json`) and `scripts/story-explain-inputs.test.mjs` (14 tests, 5 red on `research/raw/m077-story-explain-inputs.json`, which T012 re-derives after the shape records); the literal Verify passed (`M055_CAPTURE=1 node --test scripts/tutor-record-shapes.test.mjs && npm run check && npx prettier --check research/raw/m055-record-shapes.json scripts/tutor-record-shapes.test.mjs`, exit 0, gate-integrity fix-record clean 0 findings, archive-paths clean, `format:check` and the two-file prettier check both `All matched files use Prettier code style!`), `npx prettier --check` also passed on the touched task file, no dependency was installed and `extension/panel/index.html` was not rebuilt.
- Landed paths: `research/raw/m055-record-shapes.json`, `scripts/tutor-record-shapes.test.mjs`, `scripts/gate-integrity.test.mjs`, `scripts/recordings-manifest.test.mjs`, `scripts/tutor-answer.test.mjs`, `scripts/capability-guidance-inputs.test.mjs`, `scripts/chunk-failure-claims.test.mjs`, `scripts/copy-check.test.mjs`, `scripts/ds-panel-unchanged.test.mjs`, `scripts/ds-story-inputs.test.mjs`, `scripts/prompt-capability-guide.test.mjs`, `scripts/prompt-capability.test.mjs`, `scripts/ds-story-mutants.test.mjs`, `scripts/ds-tokens.test.mjs`, `scripts/gate-integrity-default-tasks.test.mjs`, `scripts/guard-record-shapes.test.mjs`, `scripts/guard-verdict-claims.test.mjs`, `scripts/head-record.test.mjs`, `scripts/m067-verdict-claims.test.mjs`, `scripts/m068-verdict-claims.test.mjs`, `scripts/m069-verdict-claims.test.mjs`, `scripts/m072-verdict-claims.test.mjs`, `scripts/m073-verdict-claims.test.mjs`, `scripts/m074-verdict-claims.test.mjs`, `scripts/m075-verdict-claims.test.mjs`, `scripts/m076-verdict-claims.test.mjs`, `scripts/m077-verdict-claims.test.mjs`, `scripts/m078-verdict-claims.test.mjs`, `scripts/m079-verdict-claims.test.mjs`, `scripts/navigation-blocking.test.mjs`, `scripts/outlet-record-shapes.test.mjs`, `scripts/outlet-verdict-claims.test.mjs`, `scripts/prompt-capability-unchanged.test.mjs`, `scripts/story-explain-inputs.test.mjs`, `scripts/story-explain-mutants.test.mjs`, `scripts/story-gap-inputs.test.mjs`, `scripts/story-gap-mutants.test.mjs`, `apps/angular-ai-devtools/src/app/story-explain.component.spec.ts`, `scripts/story-explain.test.mjs`, `apps/angular-ai-devtools/src/app/panel-demo.spec.ts`, `scripts/story-gap.test.mjs`, `scripts/storybook-mutants.test.mjs`, `scripts/teardown-leak-shapes.test.mjs`, `scripts/token-baseline.test.mjs`, `scripts/tutor-signals-shapes.test.mjs`, `scripts/teardown-leak.test.mjs`, `scripts/showcase-stories-inputs.test.mjs`, `scripts/showcase-panel-unchanged.test.mjs` — each is read from this tree, ready.
