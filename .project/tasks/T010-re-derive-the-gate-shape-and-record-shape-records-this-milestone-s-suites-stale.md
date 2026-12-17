---
id: T010
title: Re-derive the gate-shape and record-shape records this milestone's suites stale
wave: 10
status: done
deps: [T009]
agent: build_T010
base: d9bcbaf520d284c8d7482b3386b4dedab7a919f7
worktree: null
task_branch: null
files:
  - research/raw/m044-gate-shapes.json
  - research/raw/m059-record-shapes.json
  - scripts/gate-integrity.test.mjs
  - scripts/teardown-leak-shapes.test.mjs
  - scripts/teardown-leak.test.mjs
  - scripts/tutor-record-shapes.test.mjs
  - scripts/defer-payload-unchanged.test.mjs
  - scripts/defer-payload-record-shape.test.mjs
  - scripts/showcase-panel-unchanged.test.mjs
  - scripts/defer-payload-cost-inputs.test.mjs
  - scripts/m081-verdict-claims.test.mjs
  - scripts/recordings-manifest.test.mjs
  - scripts/showcase-stories-inputs.test.mjs
  - scripts/tutor-answer.test.mjs
  - apps/angular-ai-devtools/src/app/panel-demo.spec.ts
  - scripts/capability-guidance-inputs.test.mjs
  - scripts/chunk-failure-claims.test.mjs
  - scripts/copy-check.test.mjs
  - scripts/defer-payload-cannot-tell.test.mjs
  - scripts/defer-payload-cost.test.mjs
  - scripts/defer-payload-pane.test.mjs
  - scripts/ds-panel-unchanged.test.mjs
  - scripts/ds-story-inputs.test.mjs
  - scripts/ds-story-mutants.test.mjs
  - scripts/prompt-capability-guide.test.mjs
  - scripts/ds-tokens.test.mjs
  - scripts/gate-integrity-default-tasks.test.mjs
  - scripts/guard-record-shapes.test.mjs
  - scripts/guard-verdict-claims.test.mjs
  - scripts/head-record.test.mjs
  - scripts/prompt-capability.test.mjs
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
  - scripts/locale-correctness-shapes.test.mjs
  - scripts/m079-verdict-claims.test.mjs
  - scripts/m080-verdict-claims.test.mjs
  - scripts/navigation-blocking.test.mjs
  - scripts/outlet-record-shapes.test.mjs
  - scripts/outlet-verdict-claims.test.mjs
  - scripts/prompt-capability-unchanged.test.mjs
  - scripts/story-explain-inputs.test.mjs
  - scripts/story-explain-mutants.test.mjs
  - scripts/story-gap-inputs.test.mjs
  - scripts/story-gap-mutants.test.mjs
  - scripts/storybook-mutants.test.mjs
  - scripts/token-baseline.test.mjs
  - scripts/tutor-signals-shapes.test.mjs
  - apps/angular-ai-devtools/src/app/story-explain.component.spec.ts
  - scripts/story-gap.test.mjs
  - scripts/story-explain.test.mjs
  - scripts/trigger-payoff-unchanged.test.mjs
  - scripts/trigger-payoff-inputs.test.mjs
  - scripts/trigger-payoff-record-shape.test.mjs
---

# T010 — Re-derive the gate-shape and record-shape records this milestone's suites stale

## Context

Two records this repository keeps pin counts this milestone moved, and neither is hand-edited.

`research/raw/m044-gate-shapes.json` is written by `scripts/gate-integrity.test.mjs` under
`M044_CAPTURE=1`: it derives the suite diff and enumerates every suite on disk, plus this milestone's
seven new suites — the baseline inputs suite, the trigger-payoff suite, the record-shape suite, the
cannot-tell suite, the pane suite, the unchanged suite and the verdict-claims census suite — and it
cites lines of the gate stages it measures. Its armed capture refuses a run whose task Logs carry no
claim yet, so this task's Log is written before it runs.

`research/raw/m059-record-shapes.json` is written by `scripts/teardown-leak-shapes.test.mjs` under
`M059_CAPTURE=1`: it counts the suites, the extension modules and the records under `research/raw/`
— plus this milestone's new suites and its three new records (the baseline inputs record, the
trigger-payoff record and the verdict-claims census) — and it cites lines of the M044 record, so it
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
   the unarmed run is green; its suite enumeration includes this milestone's new suites and its
   capture is at this landing's head; `scripts/gate-integrity.test.mjs` carries a
   `SUITE_DIFF_REASONS` row for each new suite.
2. `research/raw/m059-record-shapes.json` is re-derived at this head, after the M044 record, by
   `M059_CAPTURE=1 node --experimental-strip-types --test scripts/teardown-leak-shapes.test.mjs`; a
   second armed run moves no byte and the unarmed run is green; its counts include the new suites
   and the three new records, and its citations of the M044 record resolve at this head.
3. Neither record is hand-edited and no suite, count, pin or tolerance is weakened to reach the
   green; any fixed reading that moved is the value this head measures and is named in the Log; the
   two re-derivations ran in dependency order, the M044 record first and the M059 record after it.
4. No product source, fixture, manifest row, task log or other record is touched;
   `extension/panel/index.html` is not rebuilt or changed by this task.
5. The Verify runs both armed captures, the unarmed suites, `npm run check` and ends with
   `npx prettier --check` on every touched file; the Log records each record's bytes and sha256
   before and after, the head each was captured at, the moved counts and that the second armed runs
   moved no byte, and the placeholder Log line names no path.

## Verify

```bash
M044_CAPTURE=1 node --test scripts/gate-integrity.test.mjs && M059_CAPTURE=1 node --experimental-strip-types --test scripts/teardown-leak-shapes.test.mjs && node --experimental-strip-types --test scripts/teardown-leak-shapes.test.mjs scripts/teardown-leak.test.mjs && npm run check && npx prettier --check research/raw/m044-gate-shapes.json research/raw/m059-record-shapes.json scripts/gate-integrity.test.mjs scripts/teardown-leak-shapes.test.mjs
```

## Log

- pending — sliced by the planner at M082's plan gate. This Log records each re-derived record's bytes and sha256 before and after, the head each was captured at, the moved suite, extension and record counts, the second armed runs' idempotence and that no other assertion was weakened.
- 2026-12-17: task reset to pending — plan-files named the head-pinned records research/raw/m078-ds-story-inputs.json, research/raw/m077-story-explain-inputs.json, research/raw/m076-story-gap-inputs.json and research/raw/m055-record-shapes.json whose capture.head is not this landing head; declare their reader suite scripts/trigger-payoff-unchanged.test.mjs instead of the records
- 2026-12-17: task reset to pending — plan-files named the head-pinned record research/raw/m081-verdict-claims.json (capture.head b334115bb2094b0797307cd6dac5faca87f1a6ec, captured at M081) whose capture.head is not this landing head; declare its reader suite scripts/trigger-payoff-inputs.test.mjs instead of the record
- 2026-12-17: task reset to pending — plan-files named the head-pinned record research/raw/m082-trigger-payoff-inputs.json (capture.head bcab982ab0aa17c5a61c0c7c61dfbe21f4981ec2, captured at M082 T001) whose capture.head is not this landing head; declare its reader suite scripts/trigger-payoff-record-shape.test.mjs instead of the record
- M082 T010 re-derives research/raw/m044-gate-shapes.json and research/raw/m059-record-shapes.json at this head through their own armed writers in dependency order, the M044 record first and the M059 record after it, with scripts/gate-integrity.test.mjs and scripts/teardown-leak-shapes.test.mjs green unarmed and the reader scripts/teardown-leak.test.mjs green; the head-pinned records research/raw/m078-ds-story-inputs.json, research/raw/m077-story-explain-inputs.json, research/raw/m076-story-gap-inputs.json, research/raw/m055-record-shapes.json, research/raw/m081-verdict-claims.json and research/raw/m082-trigger-payoff-inputs.json whose capture.head is not this landing head are exempted in this Log and their reader suites scripts/trigger-payoff-unchanged.test.mjs, scripts/trigger-payoff-inputs.test.mjs and scripts/trigger-payoff-record-shape.test.mjs are declared instead; no record is hand-edited; the before and after bytes and sha256, the heads captured at, the moved counts and the second armed runs idempotence follow in this Log after the captures run.
- M082 T010 re-derived both records at tree c686701d1421a652a23c1f2a523c92f7e28a7c0d (the pinned base of this landing), nothing hand-edited, in dependency order with the M044 record first and the M059 record after it. research/raw/m044-gate-shapes.json before: 428649 bytes, sha256 1196e16fff19b8b63c7a212437129ff727aa94ff780c244502ce5a86d3ad8ddf; after: 452370 bytes, sha256 2a93d119b2fd30712a13738786b1e4e9d678911a7341f8c38a9daa380c76cd27 (M044_CAPTURE=1 node --test scripts/gate-integrity.test.mjs); it declares no capture.head and re-measures the repository read at that head, with capture.at 2026-12-17T06:43:57.330Z -> 2026-12-17T14:36:18.893Z; moved counts archiveReferences.filesExamined 498 -> 508, archiveReferences.suitesExamined 271 -> 278, movedSubtrees archivesExamined 80 -> 81, suiteDiff.examined 301 -> 308, suiteDiff.filesListed 676 -> 686, suiteDiff differing 154 -> 161 (edited 22, added 132 -> 139), removedAssertionLines 200 -> 198 all recut with 0 dropped, addedAssertionLines 17110 -> 18312, wholeTree.examined 301 -> 308, suites.scripts 207 -> 214, suites.total 301 -> 308, declarations tests 4114 -> 4243 and describes 605 -> 637 (total 4719 -> 4880), and its SUITE_DIFF_REASONS rows for the milestone's seven new suites scripts/trigger-payoff-inputs.test.mjs, scripts/trigger-payoff.test.mjs, scripts/trigger-payoff-record-shape.test.mjs, scripts/trigger-payoff-cannot-tell.test.mjs, scripts/trigger-payoff-pane.test.mjs, scripts/trigger-payoff-unchanged.test.mjs and scripts/m082-verdict-claims.test.mjs are in place; a second armed run reported nothing moved, nothing written at 452370 bytes, sha256 2a93d119b2fd30712a13738786b1e4e9d678911a7341f8c38a9daa380c76cd27 before and after, and the unarmed run is green at 40 tests (41 armed). research/raw/m059-record-shapes.json before: 59302 bytes, sha256 0cd87cf64ba011f90d886e93a85ec2cb4cb24c3746a5e3e7410f4c5d428ee63c; after: 59302 bytes, sha256 bc1e47e9e54da40dc4596867f9eccfd65079477ed8e2c32454c732e63258563c (M059_CAPTURE=1 node --experimental-strip-types --test scripts/teardown-leak-shapes.test.mjs); its head and capture.head moved df0afc4cea00aa80151a4d1aa04f2fb153a49345 -> c686701d1421a652a23c1f2a523c92f7e28a7c0d with capturedAt 2026-11-22T00:27:11.118Z carried untouched; moved counts producible.researchRaw.recordsSearched 195 -> 198, absences.handle-record-not-held.scan extension.filesSearched 55 -> 56, scripts.filesSearched 227 -> 235 and researchRaw.filesSearched 195 -> 198, the 4 files this milestone adds excluding their own record, and its record lines reference to the M044 record moved 4620 -> 4632 and re-reads the new line text, with all 37 citations re-resolved; a second armed run reported nothing moved, nothing written at 59302 bytes, sha256 bc1e47e9e54da40dc4596867f9eccfd65079477ed8e2c32454c732e63258563c before and after, and the unarmed run is green at 13 tests (14 armed). No fixed reading inside scripts/gate-integrity.test.mjs, scripts/teardown-leak-shapes.test.mjs or scripts/teardown-leak.test.mjs moved, so no suite was edited and no assertion, tolerance, budget or count was weakened; scripts/teardown-leak.test.mjs is green at 18 tests; every suite is non-empty and reddened on a mutant and was restored byte-identically: scripts/gate-integrity.test.mjs sha256 3c67f0a75a04bbfa299ba483f91444356a3e2289056d5edc50d7359828d1a400 before and after the mutant (40 tests, 39 pass, 1 fail on E6 naming the file list), scripts/teardown-leak-shapes.test.mjs sha256 82d91cf9472b7ca6727d749443cf979402b7245edcaef0996968ccb6ddb66a57 before and after the mutant (13 tests, 12 pass, 1 fail on the citation pin naming 37 lines), scripts/teardown-leak.test.mjs sha256 7c7bea506bea67046010e4e652dbb3f5892fd3d93bc27f2202b533c3a8c9ac0d before and after the mutant (18 tests, 15 pass, 3 fail on the finding pin); no product source, fixture, manifest row, task log or other record was touched and extension/panel/index.html was not rebuilt or changed; all 57 declared script suites were re-run at this head (890 tests, 879 pass) and the only reds are the pre-existing citation drifts of the undeclared m064-verdict-claims and m068-verdict-claims records, which this task does not touch.
- Landed paths: `research/raw/m044-gate-shapes.json`, `research/raw/m059-record-shapes.json`, `scripts/gate-integrity.test.mjs`, `scripts/teardown-leak-shapes.test.mjs`, `scripts/teardown-leak.test.mjs`, `scripts/tutor-record-shapes.test.mjs`, `scripts/defer-payload-unchanged.test.mjs`, `scripts/defer-payload-record-shape.test.mjs`, `scripts/showcase-panel-unchanged.test.mjs`, `scripts/defer-payload-cost-inputs.test.mjs`, `scripts/m081-verdict-claims.test.mjs`, `scripts/recordings-manifest.test.mjs`, `scripts/showcase-stories-inputs.test.mjs`, `scripts/tutor-answer.test.mjs`, `apps/angular-ai-devtools/src/app/panel-demo.spec.ts`, `scripts/capability-guidance-inputs.test.mjs`, `scripts/chunk-failure-claims.test.mjs`, `scripts/copy-check.test.mjs`, `scripts/defer-payload-cannot-tell.test.mjs`, `scripts/defer-payload-cost.test.mjs`, `scripts/defer-payload-pane.test.mjs`, `scripts/ds-panel-unchanged.test.mjs`, `scripts/ds-story-inputs.test.mjs`, `scripts/ds-story-mutants.test.mjs`, `scripts/prompt-capability-guide.test.mjs`, `scripts/ds-tokens.test.mjs`, `scripts/gate-integrity-default-tasks.test.mjs`, `scripts/guard-record-shapes.test.mjs`, `scripts/guard-verdict-claims.test.mjs`, `scripts/head-record.test.mjs`, `scripts/prompt-capability.test.mjs`, `scripts/m067-verdict-claims.test.mjs`, `scripts/m068-verdict-claims.test.mjs`, `scripts/m069-verdict-claims.test.mjs`, `scripts/m072-verdict-claims.test.mjs`, `scripts/m073-verdict-claims.test.mjs`, `scripts/m074-verdict-claims.test.mjs`, `scripts/m075-verdict-claims.test.mjs`, `scripts/m076-verdict-claims.test.mjs`, `scripts/m077-verdict-claims.test.mjs`, `scripts/m078-verdict-claims.test.mjs`, `scripts/locale-correctness-shapes.test.mjs`, `scripts/m079-verdict-claims.test.mjs`, `scripts/m080-verdict-claims.test.mjs`, `scripts/navigation-blocking.test.mjs`, `scripts/outlet-record-shapes.test.mjs`, `scripts/outlet-verdict-claims.test.mjs`, `scripts/prompt-capability-unchanged.test.mjs`, `scripts/story-explain-inputs.test.mjs`, `scripts/story-explain-mutants.test.mjs`, `scripts/story-gap-inputs.test.mjs`, `scripts/story-gap-mutants.test.mjs`, `scripts/storybook-mutants.test.mjs`, `scripts/token-baseline.test.mjs`, `scripts/tutor-signals-shapes.test.mjs`, `apps/angular-ai-devtools/src/app/story-explain.component.spec.ts`, `scripts/story-gap.test.mjs`, `scripts/story-explain.test.mjs`, `scripts/trigger-payoff-unchanged.test.mjs`, `scripts/trigger-payoff-inputs.test.mjs`, `scripts/trigger-payoff-record-shape.test.mjs` — each is read from this tree, ready.
