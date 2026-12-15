---
id: T007
title: Re-derive the gate-shape and record-shape records the milestone stales
wave: 7
status: pending
deps: [T006, T009]
agent: null
base: null
worktree: null
task_branch: null
files:
  - apps/angular-ai-devtools/src/app/panel-demo.spec.ts
  - research/raw/m044-gate-shapes.json
  - research/raw/m059-record-shapes.json
  - scripts/chunk-failure-claims.test.mjs
  - scripts/copy-check.test.mjs
  - scripts/ds-tokens.test.mjs
  - scripts/gate-integrity-default-tasks.test.mjs
  - scripts/gate-integrity.test.mjs
  - scripts/guard-record-shapes.test.mjs
  - scripts/guard-verdict-claims.test.mjs
  - scripts/head-record.test.mjs
  - scripts/locale-correctness-shapes.test.mjs
  - scripts/m067-verdict-claims.test.mjs
  - scripts/m068-verdict-claims.test.mjs
  - scripts/m069-verdict-claims.test.mjs
  - scripts/m072-verdict-claims.test.mjs
  - scripts/m073-verdict-claims.test.mjs
  - scripts/navigation-blocking.test.mjs
  - scripts/outlet-record-shapes.test.mjs
  - scripts/outlet-verdict-claims.test.mjs
  - scripts/recordings-manifest.test.mjs
  - scripts/teardown-leak-shapes.test.mjs
  - scripts/teardown-leak.test.mjs
  - scripts/token-baseline.test.mjs
  - scripts/tutor-answer.test.mjs
  - scripts/tutor-record-shapes.test.mjs
  - scripts/tutor-signals-shapes.test.mjs
---

# T007 — Re-derive the gate-shape and record-shape records the milestone stales

## Context

Two armed records are stale at the head T006 lands, and both are re-derived here by their own armed
commands only. `research/raw/m044-gate-shapes.json` is written by
`M044_CAPTURE=1 node --experimental-strip-types --test scripts/gate-integrity.test.mjs` and records,
besides the archive-reference and fix-record measurements, the suite diff against the measured head
`d94502d1` — every suite that differs and the reason `SUITE_DIFF_REASONS` gives for it
(`scripts/gate-integrity.test.mjs:3594`). This milestone adds four suites under `scripts/` (the limit
scanner, the profile-guard suite, the assertions suite and T006's census suite), two Playwright specs
under `apps/angular-ai-devtools-extension-e2e/src/`, and edits several existing suites, so the
recorded suite list is longer than it was and the archive-reference scan sees the new suites too.
The record carries a `capture.command` and `capture.check` and no tracked `capture.head`, so its
landing is not head-compared; its own default run asserts the committed record is exactly what this
head derives.

`research/raw/m059-record-shapes.json` is written by
`M059_CAPTURE=1 node --test scripts/teardown-leak-shapes.test.mjs`. It derives the counts of
`extension/*.js` modules, `scripts/*.mjs` suites and `research/raw/*.json` records its scans read,
and it cites lines inside `research/raw/m044-gate-shapes.json`; its suite re-resolves every
`path:line` it makes by searching the file for the needle and requiring exactly one match. Both the
new suites and records T001-T006 added move its counts, and the lines it cites in the M044 record
may sit on different lines once that record is re-derived — so M044 is re-derived first, then
M059. M059's record carries a tracked `capture.head`, which this head-capture satisfies because the
armed run reads `git rev-parse HEAD` at the base it lands on. Its own artefact exclusion list keeps
`research/raw/m059-record-shapes.json` out of the scan and the milestone's own new files are counted
as the new tree carries them.

No suite is changed here except the two writer suites' own records and the Log; the records are
never hand-edited (N7) and no count is loosened to reach a green.

## Approach

1. Write this task's Log entry first with the claims it will make (the two records re-derived, their
   before/after byte counts and sha256, and that no suite was weakened). Write it before either
   capture runs, because a Log write after a capture would leave the capture stale.
2. `M044_CAPTURE=1 node --experimental-strip-types --test scripts/gate-integrity.test.mjs`, twice.
   The first armed run re-derives `research/raw/m044-gate-shapes.json`; its own armed test runs the
   capture a second time and asserts nothing moved, and a separately repeated armed run must move
   no byte. Read the recorded `suiteDiff` list and assert every suite this milestone added or changed
   has its `SUITE_DIFF_REASONS` row in `scripts/gate-integrity.test.mjs` and no suite in the list is
   unexplained (a differing suite without a row is a failed derivation, not an unexamined one). If
   the record names a suite this milestone changed with no row, add the row in this task rather than
   hand-editing the record, and re-run.
3. `M059_CAPTURE=1 node --test scripts/teardown-leak-shapes.test.mjs`, twice, the second moving no
   byte; then an unarmed read of the same suite must be green. The record's counts state this head
   (the new `scripts/*.mjs` suites and `research/raw/*.json` records included) and every citation it
   makes resolves by searching its file for the quoted line. If a citation of the M044 record moved
   and the armed run re-derives its line, say so in the Log with the old and new line; do not edit
   `scripts/teardown-leak-shapes.test.mjs` unless a hardcoded pin it owns genuinely moved, in which
   case state the reason and keep every assertion.
4. Neither record is written by hand: each is written only by its own armed command above, a second
   armed run is byte-identical, and an unarmed run writes nothing. Do not declare a path this task
   does not change beyond the files plan-files requires.
5. Run `npm run check` and `npx prettier --check` on every touched file. The project verify is not
   this task's Verify: `m056-gate-stability.json` is still stale until T008 re-derives it after this
   task's landing, and the project verify is the last task (N7).

## Interface contract

None

## Intent coverage

- None

## Acceptance criteria

1. `research/raw/m044-gate-shapes.json` is re-derived by
   `M044_CAPTURE=1 node --experimental-strip-types --test scripts/gate-integrity.test.mjs` after this
   task's Log is written; a second armed run moves no byte and an unarmed run is green; the recorded
   suite-diff list carries a `SUITE_DIFF_REASONS` row for every suite this milestone added or changed
   (the two Playwright specs and four scripts suites included) with no unexplained suite, and the
   archive-reference and fix-record measurements re-derive from this head.
2. `research/raw/m059-record-shapes.json` is re-derived after the M044 record by
   `M059_CAPTURE=1 node --test scripts/teardown-leak-shapes.test.mjs` at this head; a second armed
   run moves no byte; the unarmed run is green; its module/suite/record counts and every citation
   its record makes are what this head derives, and the new milestone files are counted as the tree
   carries them rather than hidden by a widened exclusion.
3. No record is hand-edited, no suite, count, tolerance or pin is weakened or removed to reach the
   green, and the only tracked paths this task lands are the two records, any `SUITE_DIFF_REASONS`
   row it had to add for a suite this milestone changed, and this task's Log.
4. The Verify runs both armed captures, `npm run check`, and `npx prettier --check` on every touched
   file; the Log records each record's before/after byte count and sha256, the capture commands run,
   the head captured, and the re-derived suite/record counts.
5. No project verify is run here: the stability record and the last task's project verify follow in
   T008 (N7).

## Verify

```bash
M044_CAPTURE=1 node --experimental-strip-types --test scripts/gate-integrity.test.mjs && M059_CAPTURE=1 node --test scripts/teardown-leak-shapes.test.mjs && npm run check && npx prettier --check research/raw/m044-gate-shapes.json research/raw/m059-record-shapes.json scripts/gate-integrity.test.mjs scripts/teardown-leak-shapes.test.mjs
```

Heavy: yes

## Log

- pending — sliced by the planner at M074's plan gate. This Log is written before the two armed captures run and records each record's before/after byte count and sha256, the head the captures read, the re-derived suite/record counts, and that no suite was weakened.
