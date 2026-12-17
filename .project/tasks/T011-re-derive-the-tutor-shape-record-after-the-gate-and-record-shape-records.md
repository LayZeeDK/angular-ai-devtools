---
id: T011
title: Re-derive the tutor shape record after the gate and record shape records
wave: 11
status: done
deps: [T010]
agent: build_T011
base: 45d59d585517f059d1cb4297e6ebca8f94793edc
worktree: null
task_branch: null
files:
  - research/raw/m055-record-shapes.json
  - scripts/tutor-record-shapes.test.mjs
  - scripts/showcase-panel-unchanged.test.mjs
  - scripts/chunk-failure-claims.test.mjs
  - scripts/gate-integrity.test.mjs
  - scripts/guard-record-shapes.test.mjs
  - scripts/guard-verdict-claims.test.mjs
  - scripts/m080-verdict-claims.test.mjs
  - scripts/recordings-manifest.test.mjs
  - scripts/capability-guidance-inputs.test.mjs
  - scripts/copy-check.test.mjs
  - scripts/ds-panel-unchanged.test.mjs
  - scripts/ds-story-inputs.test.mjs
  - scripts/ds-story-mutants.test.mjs
  - scripts/prompt-capability-guide.test.mjs
  - scripts/showcase-stories-inputs.test.mjs
  - scripts/ds-tokens.test.mjs
  - scripts/gate-integrity-default-tasks.test.mjs
  - scripts/head-record.test.mjs
  - scripts/m067-verdict-claims.test.mjs
  - scripts/m068-verdict-claims.test.mjs
  - scripts/tutor-answer.test.mjs
  - scripts/prompt-capability.test.mjs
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
  - apps/angular-ai-devtools/src/app/story-explain.component.spec.ts
  - scripts/story-gap-inputs.test.mjs
  - scripts/story-gap-mutants.test.mjs
  - scripts/storybook-mutants.test.mjs
  - scripts/teardown-leak-shapes.test.mjs
  - scripts/token-baseline.test.mjs
  - scripts/story-explain.test.mjs
  - apps/angular-ai-devtools/src/app/panel-demo.spec.ts
  - scripts/tutor-signals-shapes.test.mjs
  - scripts/story-gap.test.mjs
  - scripts/teardown-leak.test.mjs
  - scripts/defer-payload-unchanged.test.mjs
  - scripts/defer-payload-cost-inputs.test.mjs
  - scripts/defer-payload-record-shape.test.mjs
  - scripts/m081-verdict-claims.test.mjs
---

# T011 — Re-derive the tutor shape record after the gate and record shape records

## Context

`research/raw/m055-record-shapes.json` is written by `scripts/tutor-record-shapes.test.mjs` under
`M055_CAPTURE=1`: it maps every record under `research/raw/` and cites lines of the M044, M059 and
other shape records, so it is re-derived after T010 re-derived the M044 gate-shape and M059
record-shape records at this head. This milestone adds three records and seven suites, moves the M061
surface record and re-derives the fixture records, so the map's record list, citation lines and
counts are measured at this head and its own `capture.head` is held to itself rather than HEAD.

## Approach

- Write this task's Log entry first, with the claims it will make: the record re-derived at this
  head, byte-stable on a second armed run, every citation and artefact path resolving, and no record
  hand-edited.
- `M055_CAPTURE=1 node --experimental-strip-types --test scripts/tutor-record-shapes.test.mjs`
  re-derives `research/raw/m055-record-shapes.json` at this head after T010; run it a second time
  armed and confirm no byte moved, then run the suite unarmed and confirm it is green with its map
  carrying the new records and every citation and artefact path resolving.
- Where a fixed reading inside `scripts/tutor-record-shapes.test.mjs` must move to the value this
  head measures, the honest update is made here and named in the Log, with no other assertion
  weakened; re-run the suites that read this record so a moved count reddens here rather than in the
  project verify.
- Touch no product source, fixture, manifest row or other record; no task Log is edited after the
  capture; nothing is installed and no file is written outside the record.

- Every suite the pinned-file closure names on a file this task changes is declared here and re-run
  where its assertion moves, so a landing cannot red a suite it did not declare; no earlier assertion
  is weakened and no expected count is loosened.

## Interface contract

None

## Intent coverage

- None

## Acceptance criteria

1. `research/raw/m055-record-shapes.json` is re-derived at this head by
   `M055_CAPTURE=1 node --experimental-strip-types --test scripts/tutor-record-shapes.test.mjs`
   after the M044 and M059 records; a second armed run moves no byte and the unarmed run is green.
2. The record's map carries this milestone's three new records and the re-derived records, and
   every citation and artefact path resolves against this checkout; any fixed reading that moved is
   the value this head measures and is named in the Log.
3. The record is not hand-edited and no suite, count, pin or tolerance is weakened; no product
   source, fixture, manifest row or other record is touched.
4. The Verify runs the armed capture, the unarmed suite, `npm run check` and ends with
   `npx prettier --check` on every touched file; the Log records the record's bytes and sha256
   before and after, the head recorded and the moved readings, and the placeholder Log line names
   no path.

## Verify

```bash
M055_CAPTURE=1 node --experimental-strip-types --test scripts/tutor-record-shapes.test.mjs && node --experimental-strip-types --test scripts/tutor-record-shapes.test.mjs && npm run check && npx prettier --check research/raw/m055-record-shapes.json scripts/tutor-record-shapes.test.mjs
```

## Log

- pending — sliced by the planner at M081's plan gate. This Log records the re-derived record's bytes and sha256 before and after, the head recorded, the map rows and citations read, any fixed reading updated honestly and that no record was hand-edited.
- 2026-12-17: task reset to pending — plan-files named research/raw/m078-ds-story-inputs.json, research/raw/m077-story-explain-inputs.json, research/raw/m076-story-gap-inputs.json and research/raw/m059-record-shapes.json undeclared by T011 (written by declared suites scripts/ds-story-inputs.test.mjs, scripts/story-explain-inputs.test.mjs, scripts/story-gap-inputs.test.mjs and scripts/teardown-leak-shapes.test.mjs, and read by scripts/defer-payload-unchanged.test.mjs), and all are head-pinned records whose capture.head is not the landing head, so this task declares the reader suite scripts/defer-payload-unchanged.test.mjs instead and exempts the records in this Log, touching no record
- 2026-12-17: task reset to pending — plan-files named research/raw/m080-verdict-claims.json and research/raw/m081-verdict-claims.json undeclared by T011 (written by declared suite scripts/m080-verdict-claims.test.mjs and its reader suite scripts/m081-verdict-claims.test.mjs, and read by scripts/defer-payload-cost-inputs.test.mjs), and both are head-pinned records whose capture.head is not the landing head, so this task declares the reader suite scripts/defer-payload-cost-inputs.test.mjs instead and exempts the records in this Log, touching no record
- 2026-12-17: task reset to pending — plan-files named research/raw/m081-defer-payload-cost-inputs.json undeclared by T011 (written by scripts/defer-payload-cost-inputs.test.mjs with M081_CAPTURE=1 and read by scripts/defer-payload-record-shape.test.mjs), and it is a head-pinned record whose capture.head is not the landing head, so this task declares the reader suite scripts/defer-payload-record-shape.test.mjs instead and exempts the record in this Log, touching no record
- 2026-12-17: task reset to pending — plan-files named scripts/m081-verdict-claims.test.mjs undeclared by T011 (it reads the head-pinned record research/raw/m081-defer-payload-cost-inputs.json written by scripts/defer-payload-cost-inputs.test.mjs with M081_CAPTURE=1), so this task declares the reader suite scripts/m081-verdict-claims.test.mjs and touches no record
- claims this task re-derives `research/raw/m055-record-shapes.json` at this head through its own armed writer (`M055_CAPTURE=1 node --experimental-strip-types --test scripts/tutor-record-shapes.test.mjs`) after T010 re-derived the M044 gate-shape and M059 record-shape records, byte-stable on a second armed run, its map carrying this milestone's three new records and the re-derived records with every citation and artefact path resolving at this head, `scripts/tutor-record-shapes.test.mjs` green unarmed, any fixed reading that moved named honestly and updated here, and no record hand-edited, no suite, count, pin or tolerance weakened and no product source, fixture, manifest row or other record touched.
- 2026-12-17: re-derived `research/raw/m055-record-shapes.json` at head eb65455d7c25a08e24f77a1508845605585b078c (the base this task activated at) through its own armed writer M055_CAPTURE=1 node --experimental-strip-types --test scripts/tutor-record-shapes.test.mjs after T010 re-derived the M044 gate-shape and M059 record-shape records, nothing hand-edited and no suite, count, pin or tolerance weakened. Before 309690 bytes sha256 020e075431903b30eb5c10f7975b8d0726d1cdc338c7a86a4f05c4a050887ee0, after 309690 bytes sha256 19be1609521c00d4afe9852d27ece11277aa4baf5fec07e63dd91b5248e1f960; moved readings were head and capture.head 5865081e3cc8cb88d12b00ed10f926b1cc6200ea -> eb65455d7c25a08e24f77a1508845605585b078c and the unknowns re-derived-at sentence naming that same head, while the map still measures 38 verdict-claims and 9 surface records (47 in the table) with 648 citations re-resolved by search and 60 artefact paths over 24 distinct files all resolving (0 unresolved), map sides milestone 38/38+9/9, criterion 38/38+0/9, criterionText 38/38+0/9, artefactPath 16/38+0/9, recordings 13/38+0/9, suitePath 15/38+0/9, captureRecords 16/38+0/9 and the C3 trap 50 rows in 14 records one template; no fixed reading inside `scripts/tutor-record-shapes.test.mjs` moved and the suite is not edited, its expected counts 38 verdict-claims and 9 surface being the values this head measures. A second armed run moved no byte (309690 bytes sha256 19be1609521c00d4afe9852d27ece11277aa4baf5fec07e63dd91b5248e1f960 before and after) and the unarmed run is green at 19 tests. `scripts/tutor-record-shapes.test.mjs` is non-empty and reddens on a mutant: with its fixed reading [verdict-claims, 38] changed to 39 it fails 1 of 19 (18 pass, 1 fail) with AssertionError 38 verdict-claims record(s) are present and 39 were measured when the map was written, restored byte-identical at sha256 59a6a124e66b91e5581f2b8ede7f5206e900451259d1c8042d91beb59c977428. Every declared suite was re-run at this head: scripts/tutor-record-shapes.test.mjs 19, scripts/showcase-panel-unchanged.test.mjs 14, scripts/chunk-failure-claims.test.mjs 14, scripts/gate-integrity.test.mjs 40, scripts/guard-record-shapes.test.mjs 10, scripts/guard-verdict-claims.test.mjs 9, scripts/recordings-manifest.test.mjs 17, scripts/capability-guidance-inputs.test.mjs 21, scripts/copy-check.test.mjs 33, scripts/ds-panel-unchanged.test.mjs 10, scripts/ds-story-inputs.test.mjs 13, scripts/ds-story-mutants.test.mjs 22, scripts/prompt-capability-guide.test.mjs 18, scripts/showcase-stories-inputs.test.mjs 24, scripts/ds-tokens.test.mjs 21, scripts/gate-integrity-default-tasks.test.mjs 9, scripts/head-record.test.mjs 17, scripts/m067-verdict-claims.test.mjs 13, scripts/m068-verdict-claims.test.mjs 16, scripts/tutor-answer.test.mjs 15, scripts/prompt-capability.test.mjs 27, scripts/navigation-blocking.test.mjs 27, scripts/outlet-record-shapes.test.mjs 7, scripts/outlet-verdict-claims.test.mjs 9, scripts/prompt-capability-unchanged.test.mjs 15, scripts/story-explain-inputs.test.mjs 14, scripts/story-explain-mutants.test.mjs 27, scripts/story-gap-inputs.test.mjs 12, scripts/story-gap-mutants.test.mjs 32, scripts/storybook-mutants.test.mjs 24, scripts/teardown-leak-shapes.test.mjs 13, scripts/token-baseline.test.mjs 38, scripts/story-explain.test.mjs 32, scripts/tutor-signals-shapes.test.mjs 23, scripts/story-gap.test.mjs 42, scripts/teardown-leak.test.mjs 18, scripts/defer-payload-unchanged.test.mjs 19, scripts/defer-payload-cost-inputs.test.mjs 18, scripts/defer-payload-record-shape.test.mjs 12 and scripts/m081-verdict-claims.test.mjs 16 all green, the verdict-claims suites that cite other branches stand down at 0 tests by design (scripts/m069-verdict-claims.test.mjs, scripts/m072-verdict-claims.test.mjs, scripts/m073-verdict-claims.test.mjs, scripts/m074-verdict-claims.test.mjs, scripts/m075-verdict-claims.test.mjs, scripts/m076-verdict-claims.test.mjs, scripts/m077-verdict-claims.test.mjs, scripts/m078-verdict-claims.test.mjs, scripts/m079-verdict-claims.test.mjs and scripts/m080-verdict-claims.test.mjs), and apps/angular-ai-devtools/src/app/panel-demo.spec.ts (63 tests) and apps/angular-ai-devtools/src/app/story-explain.component.spec.ts (12 tests) are green under npx nx run angular-ai-devtools:test (47 files, 531 tests). extension/panel/index.html was not rebuilt and no dependency was installed. Only `research/raw/m055-record-shapes.json` and this task's Log changed; no product source, fixture, manifest row or other record was touched.
- Landed paths: `research/raw/m055-record-shapes.json`, `scripts/tutor-record-shapes.test.mjs`, `scripts/showcase-panel-unchanged.test.mjs`, `scripts/chunk-failure-claims.test.mjs`, `scripts/gate-integrity.test.mjs`, `scripts/guard-record-shapes.test.mjs`, `scripts/guard-verdict-claims.test.mjs`, `scripts/m080-verdict-claims.test.mjs`, `scripts/recordings-manifest.test.mjs`, `scripts/capability-guidance-inputs.test.mjs`, `scripts/copy-check.test.mjs`, `scripts/ds-panel-unchanged.test.mjs`, `scripts/ds-story-inputs.test.mjs`, `scripts/ds-story-mutants.test.mjs`, `scripts/prompt-capability-guide.test.mjs`, `scripts/showcase-stories-inputs.test.mjs`, `scripts/ds-tokens.test.mjs`, `scripts/gate-integrity-default-tasks.test.mjs`, `scripts/head-record.test.mjs`, `scripts/m067-verdict-claims.test.mjs`, `scripts/m068-verdict-claims.test.mjs`, `scripts/tutor-answer.test.mjs`, `scripts/prompt-capability.test.mjs`, `scripts/m069-verdict-claims.test.mjs`, `scripts/m072-verdict-claims.test.mjs`, `scripts/m073-verdict-claims.test.mjs`, `scripts/m074-verdict-claims.test.mjs`, `scripts/m075-verdict-claims.test.mjs`, `scripts/m076-verdict-claims.test.mjs`, `scripts/m077-verdict-claims.test.mjs`, `scripts/m078-verdict-claims.test.mjs`, `scripts/m079-verdict-claims.test.mjs`, `scripts/navigation-blocking.test.mjs`, `scripts/outlet-record-shapes.test.mjs`, `scripts/outlet-verdict-claims.test.mjs`, `scripts/prompt-capability-unchanged.test.mjs`, `scripts/story-explain-inputs.test.mjs`, `scripts/story-explain-mutants.test.mjs`, `apps/angular-ai-devtools/src/app/story-explain.component.spec.ts`, `scripts/story-gap-inputs.test.mjs`, `scripts/story-gap-mutants.test.mjs`, `scripts/storybook-mutants.test.mjs`, `scripts/teardown-leak-shapes.test.mjs`, `scripts/token-baseline.test.mjs`, `scripts/story-explain.test.mjs`, `apps/angular-ai-devtools/src/app/panel-demo.spec.ts`, `scripts/tutor-signals-shapes.test.mjs`, `scripts/story-gap.test.mjs`, `scripts/teardown-leak.test.mjs`, `scripts/defer-payload-unchanged.test.mjs`, `scripts/defer-payload-cost-inputs.test.mjs`, `scripts/defer-payload-record-shape.test.mjs`, `scripts/m081-verdict-claims.test.mjs` — each is read from this tree, ready.
