---
id: T010
title: Re-derive the gate-shape and record-shape records this milestone's suites stale
wave: 10
status: done
deps: [T009]
agent: build_T010
base: 2abee7d0aa2076ee66bea7e0bcf53122c95b9633
worktree: null
task_branch: null
files:
  - research/raw/m044-gate-shapes.json
  - research/raw/m059-record-shapes.json
  - scripts/gate-integrity.test.mjs
  - scripts/teardown-leak-shapes.test.mjs
  - scripts/locale-correctness-shapes.test.mjs
  - scripts/tutor-answer.test.mjs
  - apps/angular-ai-devtools/src/app/panel-demo.spec.ts
  - scripts/teardown-leak.test.mjs
  - scripts/tutor-record-shapes.test.mjs
  - scripts/recordings-manifest.test.mjs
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
  - scripts/story-gap.test.mjs
  - scripts/storybook-mutants.test.mjs
  - scripts/token-baseline.test.mjs
  - scripts/tutor-signals-shapes.test.mjs
  - scripts/showcase-stories-inputs.test.mjs
  - scripts/showcase-panel-unchanged.test.mjs
---

# T010 — Re-derive the gate-shape and record-shape records this milestone's suites stale

## Context

Two records this repository keeps pin counts this milestone moved, and neither is hand-edited.

`research/raw/m044-gate-shapes.json` is written by `scripts/gate-integrity.test.mjs` under
`M044_CAPTURE=1`: it derives the suite diff and enumerates every suite on disk, plus this
milestone's seven new suites — the measurement suite, the showcase inventory suite, the showcase
data suite, the test-chain suite, the showcase storybook suite, the panel-unchanged suite and the
verdict-claims census suite — and it cites lines of the gate stages it measures. Its armed capture
refuses a run whose task Logs carry no claim yet, so this task's Log is written before it runs.

`research/raw/m059-record-shapes.json` is written by `scripts/teardown-leak-shapes.test.mjs` under
`M059_CAPTURE=1`: it counts the suites, the extension modules and the records under `research/raw/`
— plus this milestone's new suites and its two new records, the milestone's measurement record and
its verdict-claims record — and it cites lines of the M044 record, so it is
re-derived after that record and not before.

All suite-changing tasks landed before this one: T001 added the measurement suite and record, T002
the declaration, six stories and inventory suite, T003 the data suite, T004 the chain suite, T005
the storybook suite and M078 re-baseline, T006 the unchanged-panel suite, T007 the census suite and
record, T008 the manifest row and T009 the two fixture readings and records. T011 re-derives the
M055 record after these, T012 the two story fixture records after the shape records, and T013 the
stability record and the project verify last.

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

1. `research/raw/m044-gate-shapes.json` is re-derived at this head by
   `M044_CAPTURE=1 node --test scripts/gate-integrity.test.mjs`; a second armed run moves no byte and
   the unarmed run is green; its suite enumeration includes this milestone's seven new suites and
   its capture is at this landing's head; `scripts/gate-integrity.test.mjs` carries a
   `SUITE_DIFF_REASONS` row for each new suite.
2. `research/raw/m059-record-shapes.json` is re-derived at this head, after the M044 record, by
   `M059_CAPTURE=1 node --experimental-strip-types --test scripts/teardown-leak-shapes.test.mjs`; a
   second armed run moves no byte and the unarmed run is green; its counts include the new suites
   and the two new records, and its citations of the M044 record resolve at this head.
3. Neither record is hand-edited and no suite, count, pin or tolerance is weakened to reach the
   green; any fixed reading that moved is the value this head measures and is named in the Log; the
   suites that read them — `scripts/gate-integrity.test.mjs` and `scripts/teardown-leak.test.mjs` —
   are re-run green at this head.
4. The Verify runs the two armed captures in dependency order, the unarmed transport of both
   suites, `npm run check` and ends with `npx prettier --check` on every touched file; the Log
   records each record's bytes and sha256 before and after, the head each was captured at and the
   moved readings.

## Verify

```bash
M044_CAPTURE=1 node --test scripts/gate-integrity.test.mjs && M059_CAPTURE=1 node --experimental-strip-types --test scripts/teardown-leak-shapes.test.mjs && node --experimental-strip-types --test scripts/gate-integrity.test.mjs scripts/teardown-leak.test.mjs && npm run check && npx prettier --check research/raw/m044-gate-shapes.json research/raw/m059-record-shapes.json scripts/gate-integrity.test.mjs scripts/teardown-leak-shapes.test.mjs
```

## Log

- pending — sliced by the planner at M080's plan gate. This Log records each re-derived record's bytes and sha256 before and after, the head recorded, the suite enumeration and counts the records now carry, any fixed reading updated honestly and that no record was hand-edited.
- 2026-12-16: task reset to pending — plan-files named five head-pinned records undeclared by T010 (research/raw/m078-ds-story-inputs.json, research/raw/m078-verdict-claims.json, research/raw/m077-story-explain-inputs.json, research/raw/m076-story-gap-inputs.json and research/raw/m055-record-shapes.json, written by armed writer suites T010 declares and read by scripts/showcase-stories-inputs.test.mjs) and land refuses a declared recording whose capture.head is not the landing head, so this task declares the reader suite scripts/showcase-stories-inputs.test.mjs instead and exempts the records in this Log, touching no record
- 2026-12-16: task reset to pending — plan-files named the head-pinned record research/raw/m080-showcase-stories-inputs.json undeclared by T010 (written by scripts/showcase-stories-inputs.test.mjs with M080_CAPTURE=1 and read by scripts/showcase-panel-unchanged.test.mjs) and land refuses a declared recording whose capture.head is not the landing head, so this task declares that reader suite scripts/showcase-panel-unchanged.test.mjs instead and exempts the record in this Log, touching no record
- 2026-12-16: re-derives `research/raw/m044-gate-shapes.json` and `research/raw/m059-record-shapes.json` at this head through their own armed writers, each byte-stable on a second armed run, and no record is hand-edited — the readings are taken from the tree this head measures and the measurements are pasted here once both captures have run.
- 2026-12-16: re-derived both shape records at head `b556aca7f842e64628fe933c2b5839d9c7b96a1d` through their own armed writers, nothing hand-edited, and re-ran every declared suite; the closure named six head-pinned records this task may not capture (`research/raw/m078-ds-story-inputs.json`, `research/raw/m078-verdict-claims.json`, `research/raw/m077-story-explain-inputs.json`, `research/raw/m076-story-gap-inputs.json`, `research/raw/m055-record-shapes.json` and `research/raw/m080-showcase-stories-inputs.json`), so two state commits declared their reader suites `scripts/showcase-stories-inputs.test.mjs` (`5a984a71`) and `scripts/showcase-panel-unchanged.test.mjs` (`b556aca7`) instead and exempted those records in this Log, touching no record; `research/raw/m044-gate-shapes.json` re-derived through `M044_CAPTURE=1 node --test scripts/gate-integrity.test.mjs`: before 379030 bytes sha256 `6428c8abd502ab55ada625840cd0b3f327aff665b7761cebfc6fe53b7900298e`, after 404348 bytes sha256 `fc8a39ae850bf5210470398897019d22b979e6fc0ed45879c0903792aafacd58`, captured at head `b556aca7f842e64628fe933c2b5839d9c7b96a1d` (the record carries no `capture.head`, its `capture.at` is `2026-12-16T22:27:06.428Z`), moved readings `archiveReferences.filesExamined` 473 -> 488, `archiveReferences.suitesExamined` 257 -> 264, `archiveReferences.examined` 247 -> 254, `archiveReferences.counts.undecided` 192 -> 199, `archiveReferences.sites.bare` 2 -> 9, `suiteDiff.examined` 287 -> 294, `suiteDiff.filesListed` 651 -> 666, `suiteDiff.counts.differing` 140 -> 147 (edited 22, added 118 -> 125), `suiteDiff.counts.addedAssertionLines` 14984 -> 15838 with removed 198, re-cut 198 and dropped 0 unchanged, `wholeTree.examined` 287 -> 294, `wholeTree.filesListed` 651 -> 666, `wholeTree.suites.scripts` 193 -> 200 and total 287 -> 294, `wholeTree.declarations.tests` 3881 -> 3987, `wholeTree.declarations.describes` 565 -> 571 and total 4446 -> 4558, its suite enumeration carrying this milestone's seven new suites `scripts/showcase-stories-inputs.test.mjs`, `scripts/showcase-inventory.test.mjs`, `scripts/showcase-data.test.mjs`, `scripts/showcase-test-chain.test.mjs`, `scripts/showcase-storybook.test.mjs`, `scripts/showcase-panel-unchanged.test.mjs` and `scripts/m080-verdict-claims.test.mjs`, each already carrying its `SUITE_DIFF_REASONS` row, and a second armed run moved no byte (404348 bytes sha256 `fc8a39ae850bf5210470398897019d22b979e6fc0ed45879c0903792aafacd58` before and after), while the unarmed run wrote nothing (404348 bytes sha256 `fc8a39ae850bf5210470398897019d22b979e6fc0ed45879c0903792aafacd58` unchanged) and read green at 40 tests; `research/raw/m059-record-shapes.json` re-derived after it through `M059_CAPTURE=1 node --experimental-strip-types --test scripts/teardown-leak-shapes.test.mjs`: before 59302 bytes sha256 `522f369f8ce0652621c6a8d162269c5880653b4657d70988eca13efd1378d636`, after 59302 bytes sha256 `1f9d67e1f0855224aac00e9a9456c907701f004a6c14b9e7d259e60b41ce6044`, `head`/`capture.head` `b556aca7f842e64628fe933c2b5839d9c7b96a1d` with `capturedAt` carried at `2026-11-22T00:27:11.118Z`, moved readings `producible.researchRaw.recordsSearched` 190 -> 192, `producible.researchRaw.lines` quoting `research/raw/m044-gate-shapes.json:4378` -> `research/raw/m044-gate-shapes.json:4526`, `absences.handle-record-not-held.scan.scripts.filesSearched` 211 -> 219 and `absences.handle-record-not-held.scan.researchRaw.filesSearched` 190 -> 192, with its `verdict` sentence stating 219 suites and 192 records beside 54 extension modules unchanged, 12 sections re-derived and 37 citations resolved including the re-derived M044 record, and a second armed run moved no byte (59302 bytes sha256 `1f9d67e1f0855224aac00e9a9456c907701f004a6c14b9e7d259e60b41ce6044` before and after), while the unarmed run wrote nothing (59302 bytes sha256 `1f9d67e1f0855224aac00e9a9456c907701f004a6c14b9e7d259e60b41ce6044` unchanged) and read green at 13 tests; no fixed reading inside `scripts/gate-integrity.test.mjs` or `scripts/teardown-leak-shapes.test.mjs` moved and no assertion, pin or tolerance was weakened; both suites are non-empty and redden on a mutant with byte-identical restore — `scripts/gate-integrity.test.mjs` 40 tests (41 armed) red on its `CRITERIA` reading `SC2` -> `SC9` (38 pass, 2 fail, naming `capture.criteria is ["SC1","SC2","SC4"]`) restored sha256 `9c6fdb0d7f623910df7f0f193fc72ba963a4c3211f026e27aa17a3f79228882c`, `scripts/teardown-leak-shapes.test.mjs` 13 tests (14 armed) red on its `CRITERIA` reading `SC6` -> `SC9` (10 pass, 3 fail, naming `capture.criteria[1]: "SC6" -> "SC9"`) restored sha256 `82d91cf9472b7ca6727d749443cf979402b7245edcaef0996968ccb6ddb66a57`, and its reader `scripts/teardown-leak.test.mjs` 18 tests red on its `ABSENCE_STATES` reading (12 pass, 6 fail, naming the extra `leaked-handle`) restored sha256 `7c7bea506bea67046010e4e652dbb3f5892fd3d93bc27f2202b533c3a8c9ac0d`; every other declared suite was re-run at this head — `scripts/locale-correctness-shapes.test.mjs` 18, `scripts/tutor-answer.test.mjs` 15, `scripts/tutor-record-shapes.test.mjs` 19, `scripts/recordings-manifest.test.mjs` 15, `scripts/capability-guidance-inputs.test.mjs` 21, `scripts/chunk-failure-claims.test.mjs` 14, `scripts/copy-check.test.mjs` 33, `scripts/ds-panel-unchanged.test.mjs` 10, `scripts/prompt-capability-guide.test.mjs` 18, `scripts/prompt-capability.test.mjs` 27, `scripts/ds-story-mutants.test.mjs` 22, `scripts/ds-tokens.test.mjs` 21, `scripts/gate-integrity-default-tasks.test.mjs` 9, `scripts/guard-record-shapes.test.mjs` 10, `scripts/guard-verdict-claims.test.mjs` 9, `scripts/head-record.test.mjs` 17, `scripts/m067-verdict-claims.test.mjs` 13, `scripts/m068-verdict-claims.test.mjs` 16, `scripts/navigation-blocking.test.mjs` 27, `scripts/outlet-record-shapes.test.mjs` 7, `scripts/outlet-verdict-claims.test.mjs` 9, `scripts/prompt-capability-unchanged.test.mjs` 15, `scripts/story-explain-mutants.test.mjs` 27, `scripts/story-gap-inputs.test.mjs` 12, `scripts/story-gap-mutants.test.mjs` 32, `scripts/story-explain.test.mjs` 32, `scripts/story-gap.test.mjs` 42, `scripts/storybook-mutants.test.mjs` 24, `scripts/token-baseline.test.mjs` 38, `scripts/tutor-signals-shapes.test.mjs` 23 and `scripts/showcase-panel-unchanged.test.mjs` 14 — all green, `apps/angular-ai-devtools/src/app/panel-demo.spec.ts` 61 tests and `apps/angular-ai-devtools/src/app/story-explain.component.spec.ts` 12 tests green under `npx nx run angular-ai-devtools:test` (47 files, 529 tests), while the verdict-claims suites that cite other branches stand down (0 tests); the known reds are the stale records of T011–T013 outside this task's files: `scripts/ds-story-inputs.test.mjs` (9 red on `research/raw/m078-ds-story-inputs.json`), `scripts/showcase-stories-inputs.test.mjs` (1 red on `research/raw/m080-showcase-stories-inputs.json`, recordings rows 41 vs 40) and `scripts/story-explain-inputs.test.mjs` (5 red on `research/raw/m077-story-explain-inputs.json`, `measured.storyExplain.matches` 1019 vs 1020, which T012 re-derives after the shape records); `npm run check` passed, `npx prettier --check` passed on `research/raw/m044-gate-shapes.json`, `research/raw/m059-record-shapes.json`, `scripts/gate-integrity.test.mjs` and `scripts/teardown-leak-shapes.test.mjs`, no dependency was installed, and `extension/panel/index.html` was not rebuilt.
- Landed paths: `research/raw/m044-gate-shapes.json`, `research/raw/m059-record-shapes.json`, `scripts/gate-integrity.test.mjs`, `scripts/teardown-leak-shapes.test.mjs`, `scripts/locale-correctness-shapes.test.mjs`, `scripts/tutor-answer.test.mjs`, `apps/angular-ai-devtools/src/app/panel-demo.spec.ts`, `scripts/teardown-leak.test.mjs`, `scripts/tutor-record-shapes.test.mjs`, `scripts/recordings-manifest.test.mjs`, `scripts/capability-guidance-inputs.test.mjs`, `scripts/chunk-failure-claims.test.mjs`, `scripts/copy-check.test.mjs`, `scripts/ds-panel-unchanged.test.mjs`, `scripts/ds-story-inputs.test.mjs`, `scripts/prompt-capability-guide.test.mjs`, `scripts/prompt-capability.test.mjs`, `scripts/ds-story-mutants.test.mjs`, `scripts/ds-tokens.test.mjs`, `scripts/gate-integrity-default-tasks.test.mjs`, `scripts/guard-record-shapes.test.mjs`, `scripts/guard-verdict-claims.test.mjs`, `scripts/head-record.test.mjs`, `scripts/m067-verdict-claims.test.mjs`, `scripts/m068-verdict-claims.test.mjs`, `scripts/m069-verdict-claims.test.mjs`, `scripts/m072-verdict-claims.test.mjs`, `scripts/m073-verdict-claims.test.mjs`, `scripts/m074-verdict-claims.test.mjs`, `scripts/m075-verdict-claims.test.mjs`, `scripts/m076-verdict-claims.test.mjs`, `scripts/m077-verdict-claims.test.mjs`, `scripts/m078-verdict-claims.test.mjs`, `scripts/m079-verdict-claims.test.mjs`, `scripts/navigation-blocking.test.mjs`, `scripts/outlet-record-shapes.test.mjs`, `scripts/outlet-verdict-claims.test.mjs`, `scripts/prompt-capability-unchanged.test.mjs`, `scripts/story-explain-inputs.test.mjs`, `scripts/story-explain-mutants.test.mjs`, `scripts/story-gap-inputs.test.mjs`, `scripts/story-gap-mutants.test.mjs`, `apps/angular-ai-devtools/src/app/story-explain.component.spec.ts`, `scripts/story-explain.test.mjs`, `scripts/story-gap.test.mjs`, `scripts/storybook-mutants.test.mjs`, `scripts/token-baseline.test.mjs`, `scripts/tutor-signals-shapes.test.mjs`, `scripts/showcase-stories-inputs.test.mjs`, `scripts/showcase-panel-unchanged.test.mjs` — each is read from this tree, ready.
