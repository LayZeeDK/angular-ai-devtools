---
id: T010
title: Re-derive the gate-shape and record-shape records this milestone's suites stale
wave: 10
status: done
deps: [T009]
agent: build_T010
base: 2b832c5a1ef6b750d62270c473db5667428e63a7
worktree: null
task_branch: null
files:
  - research/raw/m044-gate-shapes.json
  - research/raw/m059-record-shapes.json
  - scripts/gate-integrity.test.mjs
  - scripts/teardown-leak-shapes.test.mjs
  - scripts/teardown-leak.test.mjs
  - scripts/tutor-record-shapes.test.mjs
  - scripts/showcase-panel-unchanged.test.mjs
  - scripts/recordings-manifest.test.mjs
  - apps/angular-ai-devtools/src/app/panel-demo.spec.ts
  - scripts/capability-guidance-inputs.test.mjs
  - scripts/chunk-failure-claims.test.mjs
  - scripts/copy-check.test.mjs
  - scripts/ds-panel-unchanged.test.mjs
  - scripts/prompt-capability-guide.test.mjs
  - scripts/showcase-stories-inputs.test.mjs
  - scripts/ds-story-inputs.test.mjs
  - scripts/ds-story-mutants.test.mjs
  - scripts/ds-tokens.test.mjs
  - scripts/gate-integrity-default-tasks.test.mjs
  - scripts/guard-record-shapes.test.mjs
  - scripts/prompt-capability.test.mjs
  - scripts/tutor-answer.test.mjs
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
  - scripts/locale-correctness-shapes.test.mjs
  - scripts/m077-verdict-claims.test.mjs
  - scripts/m078-verdict-claims.test.mjs
  - scripts/m079-verdict-claims.test.mjs
  - scripts/m080-verdict-claims.test.mjs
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
  - scripts/token-baseline.test.mjs
  - scripts/tutor-signals-shapes.test.mjs
  - scripts/story-explain.test.mjs
  - scripts/story-gap.test.mjs
  - scripts/defer-payload-unchanged.test.mjs
  - scripts/defer-payload-cost-inputs.test.mjs
  - scripts/defer-payload-record-shape.test.mjs
  - scripts/m081-verdict-claims.test.mjs
---

# T010 — Re-derive the gate-shape and record-shape records this milestone's suites stale

## Context

Two records this repository keeps pin counts this milestone moved, and neither is hand-edited.

`research/raw/m044-gate-shapes.json` is written by `scripts/gate-integrity.test.mjs` under
`M044_CAPTURE=1`: it derives the suite diff and enumerates every suite on disk, plus this milestone's
seven new suites — the baseline inputs suite, the cost suite, the record-shape suite, the cannot-tell
suite, the pane suite, the unchanged suite and the verdict-claims census suite — and it cites lines
of the gate stages it measures. Its armed capture refuses a run whose task Logs carry no claim yet,
so this task's Log is written before it runs.

`research/raw/m059-record-shapes.json` is written by `scripts/teardown-leak-shapes.test.mjs` under
`M059_CAPTURE=1`: it counts the suites, the extension modules and the records under `research/raw/`
— plus this milestone's new suites and its three new records (the baseline inputs record, the
defer-payload record and the verdict-claims census) — and it cites lines of the M044 record, so it
is re-derived after that record and not before.

All suite-changing tasks landed before this one: T001 added the baseline suite and record, T002 the
pure join, its record and suite, T003 the record-shape suite, T004 the cannot-tell suite, T005 the
panel surface, its suite and the M061 record re-derivation, T006 the unchanged suite, T007 the
census suite and record, T008 the census manifest row and T009 the three fixture readings and
records. T011 re-derives the tutor shape record after these, T012 the two story fixture records
after the shape records, and T013 the stability record and the project verify last.

## Approach

- Write this task's Log entry first, with the claims it will make: the two records re-derived at
  this head, each byte-stable on a second armed run, and no record hand-edited.
- `M044_CAPTURE=1 node --test scripts/gate-integrity.test.mjs` re-derives
  `research/raw/m044-gate-shapes.json` at this head; run it a second time armed and confirm no byte
  moved, then run the suite unarmed and confirm it is green with its `SUITE_DIFF_REASONS` rows for
  this milestone's new suites in place. Where a fixed reading inside the suite must move to the
  value this head measures — a suite count, a cited line or a declaration count — the honest update
  is made here and named in the Log, with no other assertion weakened.
- `M059_CAPTURE=1 node --experimental-strip-types --test scripts/teardown-leak-shapes.test.mjs`
  re-derives `research/raw/m059-record-shapes.json` at this head, after the M044 record, for the
  same reason; a second armed run moves no byte and the unarmed run is green with its citations of
  the M044 record resolving. Where a fixed reading inside the suite must move honestly, it is made
  here and named in the Log, with no other assertion weakened.
- Re-run the suites that read these records — `scripts/gate-integrity.test.mjs` and
  `scripts/teardown-leak.test.mjs` among them — so a moved count reddens here rather than in the
  project verify.
- Touch no product source, fixture, manifest row, task log and no other record;
  `extension/panel/index.html` is not rebuilt by this task's Verify and is not declared.

- Every suite the pinned-file closure names on a file this task changes is declared here and re-run
  where its assertion moves, so a landing cannot red a suite it did not declare; no earlier assertion
  is weakened and no expected count is loosened.

## Interface contract

None

## Intent coverage

- None

## Acceptance criteria

1. `research/raw/m044-gate-shapes.json` is re-derived at this head by
   `M044_CAPTURE=1 node --test scripts/gate-integrity.test.mjs`; a second armed run moves no byte and
   the unarmed run is green; its suite enumeration includes this milestone's seven new suites and
   its capture is at this landing's head; `scripts/gate-integrity.test.mjs` carries a
   `SUITE_DIFF_REASONS` row for each new suite.
2. `research/raw/m059-record-shapes.json` is re-derived at this head, after the M044 record, by
   `M059_CAPTURE=1 node --experimental-strip-types --test scripts/teardown-leak-shapes.test.mjs`; a
   second armed run moves no byte and the unarmed run is green; its counts include the new suites
   and the three new records, and its citations of the M044 record resolve at this head.
3. Neither record is hand-edited and no suite, count, pin or tolerance is weakened to reach the
   green; any fixed reading that moved is the value this head measures and is named in the Log; the
   suites that read them — `scripts/gate-integrity.test.mjs` and `scripts/teardown-leak.test.mjs` —
   are re-run green at this head.
4. No product source, fixture, manifest row or other record is touched and no task Log is edited
   after the captures; the tracked panel entry is not rebuilt or declared here.
5. The Verify runs the two armed captures in dependency order, the unarmed transport of both
   suites, `npm run check` and ends with `npx prettier --check` on every touched file; the Log
   records each record's bytes and sha256 before and after, the head each was captured at and the
   moved readings, and the placeholder Log line names no path.

## Verify

```bash
M044_CAPTURE=1 node --experimental-strip-types --test scripts/gate-integrity.test.mjs && M059_CAPTURE=1 node --experimental-strip-types --test scripts/teardown-leak-shapes.test.mjs && node --experimental-strip-types --test scripts/gate-integrity.test.mjs scripts/teardown-leak.test.mjs && npm run check && npx prettier --check research/raw/m044-gate-shapes.json research/raw/m059-record-shapes.json scripts/gate-integrity.test.mjs scripts/teardown-leak-shapes.test.mjs
```

## Log

- pending — sliced by the planner at M081's plan gate. This Log records each re-derived record's bytes and sha256 before and after, the head recorded, the suite enumeration and counts the records now carry, any fixed reading updated honestly and that no record was hand-edited.
- 2026-12-17: task reset to pending — plan-files named research/raw/m078-ds-story-inputs.json, research/raw/m077-story-explain-inputs.json, research/raw/m076-story-gap-inputs.json and research/raw/m055-record-shapes.json undeclared by T010 (written by declared suites scripts/ds-story-inputs.test.mjs, scripts/story-explain-inputs.test.mjs, scripts/story-gap-inputs.test.mjs and scripts/tutor-record-shapes.test.mjs, and read by scripts/defer-payload-unchanged.test.mjs), and all are head-pinned records whose capture.head is not the landing head, so this task declares the reader suite scripts/defer-payload-unchanged.test.mjs instead and exempts the records in this Log, touching no record
- 2026-12-17: task reset to pending — plan-files named research/raw/m080-verdict-claims.json and research/raw/m081-verdict-claims.json undeclared by T010 (written by scripts/m080-verdict-claims.test.mjs and scripts/m081-verdict-claims.test.mjs and read by scripts/defer-payload-cost-inputs.test.mjs), and both are head-pinned records whose capture.head is not the landing head, so this task declares the reader suite scripts/defer-payload-cost-inputs.test.mjs instead and exempts the records in this Log, touching no record
- 2026-12-17: task reset to pending — plan-files named research/raw/m081-defer-payload-cost-inputs.json undeclared by T010 (written by scripts/defer-payload-cost-inputs.test.mjs with M081_CAPTURE=1 and read by scripts/defer-payload-record-shape.test.mjs), and it is a head-pinned record whose capture.head is not the landing head, so this task declares the reader suite scripts/defer-payload-record-shape.test.mjs instead and exempts the record in this Log, touching no record
- 2026-12-17: task reset to pending — plan-files named research/raw/m081-defer-payload-cost-inputs.json read by scripts/m081-verdict-claims.test.mjs, a suite undeclared by T010 that reads the head-pinned record written by scripts/defer-payload-cost-inputs.test.mjs with M081_CAPTURE=1, and its capture.head is not the landing head, so this task declares that reader suite scripts/m081-verdict-claims.test.mjs instead of re-deriving the record and exempts the record in this Log, touching no record
- 2026-12-17: re-derives `research/raw/m044-gate-shapes.json` and `research/raw/m059-record-shapes.json` at this head through their own armed writers, `M044_CAPTURE=1 node --experimental-strip-types --test scripts/gate-integrity.test.mjs` then `M059_CAPTURE=1 node --experimental-strip-types --test scripts/teardown-leak-shapes.test.mjs`, each record byte-stable on a second armed run, and no record is hand-edited — the readings are taken from the tree this head measures and the measurements are pasted here once both captures have run.
- 2026-12-17: re-derived both shape records at head `df0afc4cea00aa80151a4d1aa04f2fb153a49345` (the base this task activated at) through their own armed writers, nothing hand-edited and no suite, count, pin or tolerance weakened. `research/raw/m044-gate-shapes.json` re-derived first through `M044_CAPTURE=1 node --experimental-strip-types --test scripts/gate-integrity.test.mjs`: before 404348 bytes sha256 `b67e57b70a99c97be9ea7322e35a80af7e16a2bafdab67977073c53f3f379132`, after 428649 bytes sha256 `1196e16fff19b8b63c7a212437129ff727aa94ff780c244502ce5a86d3ad8ddf`, captured at head `df0afc4cea00aa80151a4d1aa04f2fb153a49345` with `capture.at` `2026-12-17T06:43:57.330Z` (the record carries no `capture.head`), moved readings `archiveReferences.filesExamined` 488 -> 498, `archiveReferences.suitesExamined` 264 -> 271, `archiveReferences.movedSubtreesDerivedFrom.archivesExamined` 79 -> 80, `fixRecord.claims[5].resolvesTo` 79 -> 80 row(s), `suiteDiff.examined` 294 -> 301, `suiteDiff.filesListed` 666 -> 676, `suiteDiff.counts.differing` 147 -> 154 (edited 22, added 125 -> 132), `suiteDiff.counts.removedAssertionLines` 198 -> 200 and `recutAssertionLines` 198 -> 200 with dropped 0 unchanged, `suiteDiff.counts.addedAssertionLines` 15839 -> 17110, `wholeTree.examined` 294 -> 301, `wholeTree.filesListed` 666 -> 676, `wholeTree.suites.scripts` 200 -> 207 and total 294 -> 301, `wholeTree.declarations.tests` 3987 -> 4114, `describes` 571 -> 605 and total 4558 -> 4719, its suite enumeration now carrying this milestone's seven new suites `scripts/defer-payload-cannot-tell.test.mjs`, `scripts/defer-payload-cost-inputs.test.mjs`, `scripts/defer-payload-cost.test.mjs`, `scripts/defer-payload-pane.test.mjs`, `scripts/defer-payload-record-shape.test.mjs`, `scripts/defer-payload-unchanged.test.mjs` and `scripts/m081-verdict-claims.test.mjs`, each already carrying its `SUITE_DIFF_REASONS` row, and the archive reading 254 references in 498 files of 271 suites (26 archived-by-the-move, 29 deliberate-archive-read, 199 undecided) with fixRecord 6 claims in 7 task logs over 63 changed paths; a second armed run moved no byte (428649 bytes sha256 `1196e16fff19b8b63c7a212437129ff727aa94ff780c244502ce5a86d3ad8ddf` before and after) and the unarmed run green at 40 tests. `research/raw/m059-record-shapes.json` re-derived after it through `M059_CAPTURE=1 node --experimental-strip-types --test scripts/teardown-leak-shapes.test.mjs`: before 59302 bytes sha256 `1f9d67e1f0855224aac00e9a9456c907701f004a6c14b9e7d259e60b41ce6044`, after 59302 bytes sha256 `0cd87cf64ba011f90d886e93a85ec2cb4cb24c3746a5e3e7410f4c5d428ee63c`, `head` and `capture.head` `df0afc4cea00aa80151a4d1aa04f2fb153a49345` with `capturedAt` carried at `2026-11-22T00:27:11.118Z`, moved readings `producible.researchRaw.recordsSearched` 192 -> 195, `producible.researchRaw.lines[0]` quoting `research/raw/m044-gate-shapes.json` at line 4526 -> 4620, `absences.handle-record-not-held.scan.extension.filesSearched` 54 -> 55, `scan.scripts.filesSearched` 219 -> 227 and `scan.researchRaw.filesSearched` 192 -> 195, its `verdict` sentence and finding stating 55 extension modules, 227 suites and 195 records, 12 sections re-derived and all 37 citations resolved, and a second armed run moved no byte (59302 bytes sha256 `0cd87cf64ba011f90d886e93a85ec2cb4cb24c3746a5e3e7410f4c5d428ee63c` before and after) with the unarmed run green at 13 tests. No fixed reading inside `scripts/gate-integrity.test.mjs` or `scripts/teardown-leak-shapes.test.mjs` moved and neither suite was edited; `research/raw/m044-gate-shapes.json` and `research/raw/m059-record-shapes.json` are the only records changed. Both shape suites and their reader are non-empty and redden on a mutant with byte-identical restore: `scripts/gate-integrity.test.mjs` 40 tests (41 armed) red on its `CRITERIA` reading `SC2` -> `SC9` (38 pass, 2 fail, naming `capture.criteria is ["SC1","SC2","SC4"]`) restored sha256 `06702981aa063f5db98ac4a8bc476aa7a6e5c09a266ef160417cffc776664f65`, `scripts/teardown-leak-shapes.test.mjs` 13 tests (14 armed) red on its `CRITERIA` reading `SC6` -> `SC9` (10 pass, 3 fail, naming `capture.criteria[1]: "SC6" -> "SC9"`) restored sha256 `82d91cf9472b7ca6727d749443cf979402b7245edcaef0996968ccb6ddb66a57`, and `scripts/teardown-leak.test.mjs` 18 tests red on its `ABSENCE_STATES` reading (12 pass, 6 fail, naming the two absences) restored sha256 `7c7bea506bea67046010e4e652dbb3f5892fd3d93bc27f2202b533c3a8c9ac0d`. Every declared suite was re-run at this head: `scripts/gate-integrity.test.mjs` 40, `scripts/teardown-leak-shapes.test.mjs` 13, `scripts/teardown-leak.test.mjs` 18, `scripts/tutor-record-shapes.test.mjs` 19, `scripts/showcase-panel-unchanged.test.mjs` 14, `scripts/recordings-manifest.test.mjs` 17, `scripts/capability-guidance-inputs.test.mjs` 21, `scripts/chunk-failure-claims.test.mjs` 14, `scripts/copy-check.test.mjs` 33, `scripts/ds-panel-unchanged.test.mjs` 10, `scripts/prompt-capability-guide.test.mjs` 18, `scripts/showcase-stories-inputs.test.mjs` 24, `scripts/ds-story-inputs.test.mjs` 13, `scripts/ds-story-mutants.test.mjs` 22, `scripts/ds-tokens.test.mjs` 21, `scripts/gate-integrity-default-tasks.test.mjs` 9, `scripts/guard-record-shapes.test.mjs` 10, `scripts/prompt-capability.test.mjs` 27, `scripts/tutor-answer.test.mjs` 15, `scripts/guard-verdict-claims.test.mjs` 9, `scripts/head-record.test.mjs` 17, `scripts/m067-verdict-claims.test.mjs` 13, `scripts/m068-verdict-claims.test.mjs` 16, `scripts/locale-correctness-shapes.test.mjs` 18, `scripts/navigation-blocking.test.mjs` 27, `scripts/outlet-record-shapes.test.mjs` 7, `scripts/outlet-verdict-claims.test.mjs` 9, `scripts/prompt-capability-unchanged.test.mjs` 15, `scripts/story-explain-inputs.test.mjs` 14, `scripts/story-explain-mutants.test.mjs` 27, `scripts/story-gap-inputs.test.mjs` 12, `scripts/story-gap-mutants.test.mjs` 32, `scripts/storybook-mutants.test.mjs` 24, `scripts/token-baseline.test.mjs` 38, `scripts/tutor-signals-shapes.test.mjs` 23, `scripts/story-explain.test.mjs` 32, `scripts/story-gap.test.mjs` 42, `scripts/defer-payload-unchanged.test.mjs` 19, `scripts/defer-payload-cost-inputs.test.mjs` 18, `scripts/defer-payload-record-shape.test.mjs` 12 and `scripts/m081-verdict-claims.test.mjs` 16 all green, the verdict-claims suites that cite other branches stand down at 0 tests by design (`scripts/m069-verdict-claims.test.mjs`, `scripts/m072-verdict-claims.test.mjs`, `scripts/m073-verdict-claims.test.mjs`, `scripts/m074-verdict-claims.test.mjs`, `scripts/m075-verdict-claims.test.mjs`, `scripts/m076-verdict-claims.test.mjs`, `scripts/m077-verdict-claims.test.mjs`, `scripts/m078-verdict-claims.test.mjs`, `scripts/m079-verdict-claims.test.mjs` and `scripts/m080-verdict-claims.test.mjs`), and `apps/angular-ai-devtools/src/app/panel-demo.spec.ts` (63 tests) and `apps/angular-ai-devtools/src/app/story-explain.component.spec.ts` (12 tests) are green under `npx nx run angular-ai-devtools:test` (47 files, 531 tests). `extension/panel/index.html` was not rebuilt and no dependency was installed.
- Landed paths: `research/raw/m044-gate-shapes.json`, `research/raw/m059-record-shapes.json`, `scripts/gate-integrity.test.mjs`, `scripts/teardown-leak-shapes.test.mjs`, `scripts/teardown-leak.test.mjs`, `scripts/tutor-record-shapes.test.mjs`, `scripts/showcase-panel-unchanged.test.mjs`, `scripts/recordings-manifest.test.mjs`, `apps/angular-ai-devtools/src/app/panel-demo.spec.ts`, `scripts/capability-guidance-inputs.test.mjs`, `scripts/chunk-failure-claims.test.mjs`, `scripts/copy-check.test.mjs`, `scripts/ds-panel-unchanged.test.mjs`, `scripts/prompt-capability-guide.test.mjs`, `scripts/showcase-stories-inputs.test.mjs`, `scripts/ds-story-inputs.test.mjs`, `scripts/ds-story-mutants.test.mjs`, `scripts/ds-tokens.test.mjs`, `scripts/gate-integrity-default-tasks.test.mjs`, `scripts/guard-record-shapes.test.mjs`, `scripts/prompt-capability.test.mjs`, `scripts/tutor-answer.test.mjs`, `scripts/guard-verdict-claims.test.mjs`, `scripts/head-record.test.mjs`, `scripts/m067-verdict-claims.test.mjs`, `scripts/m068-verdict-claims.test.mjs`, `scripts/m069-verdict-claims.test.mjs`, `scripts/m072-verdict-claims.test.mjs`, `scripts/m073-verdict-claims.test.mjs`, `scripts/m074-verdict-claims.test.mjs`, `scripts/m075-verdict-claims.test.mjs`, `scripts/m076-verdict-claims.test.mjs`, `scripts/locale-correctness-shapes.test.mjs`, `scripts/m077-verdict-claims.test.mjs`, `scripts/m078-verdict-claims.test.mjs`, `scripts/m079-verdict-claims.test.mjs`, `scripts/m080-verdict-claims.test.mjs`, `scripts/navigation-blocking.test.mjs`, `scripts/outlet-record-shapes.test.mjs`, `scripts/outlet-verdict-claims.test.mjs`, `scripts/prompt-capability-unchanged.test.mjs`, `scripts/story-explain-inputs.test.mjs`, `scripts/story-explain-mutants.test.mjs`, `apps/angular-ai-devtools/src/app/story-explain.component.spec.ts`, `scripts/story-gap-inputs.test.mjs`, `scripts/story-gap-mutants.test.mjs`, `scripts/storybook-mutants.test.mjs`, `scripts/token-baseline.test.mjs`, `scripts/tutor-signals-shapes.test.mjs`, `scripts/story-explain.test.mjs`, `scripts/story-gap.test.mjs`, `scripts/defer-payload-unchanged.test.mjs`, `scripts/defer-payload-cost-inputs.test.mjs`, `scripts/defer-payload-record-shape.test.mjs`, `scripts/m081-verdict-claims.test.mjs` — each is read from this tree, ready.
