---
id: T008
title: Explain the new suites to the census and re-derive the census and the stability record
wave: 5
status: done
deps: [T007]
agent: build_T008
base: 99861948f3aeac0b0802317d1b4dc43767fd1ff3
worktree: null
task_branch: null
files:
  - research/raw/m044-gate-shapes.json
  - research/raw/m056-gate-stability.json
  - scripts/gate-integrity.test.mjs
  - scripts/chunk-failure-claims.test.mjs
  - scripts/ds-tokens.test.mjs
  - scripts/gate-integrity-default-tasks.test.mjs
  - scripts/gate-stability-record.test.mjs
  - scripts/guard-record-shapes.test.mjs
  - scripts/guard-verdict-claims.test.mjs
  - scripts/head-record.test.mjs
  - scripts/m067-verdict-claims.test.mjs
  - scripts/m068-verdict-claims.test.mjs
  - scripts/m069-verdict-claims.test.mjs
  - scripts/m072-verdict-claims.test.mjs
  - scripts/navigation-blocking.test.mjs
  - scripts/outlet-record-shapes.test.mjs
  - scripts/outlet-verdict-claims.test.mjs
  - scripts/recordings-manifest.test.mjs
  - scripts/teardown-leak-shapes.test.mjs
  - scripts/token-baseline.test.mjs
  - scripts/tutor-answer.test.mjs
  - scripts/tutor-record-shapes.test.mjs
  - scripts/tutor-signals-shapes.test.mjs
---

# T008 — Explain the new suites to the census and re-derive the census and the stability record

## Context

Two suites this milestone added are not in the census: `scripts/gate-integrity.test.mjs` carries a
`SUITE_DIFF_REASONS` map and refuses a suite it does not explain, so its default run reddens on a
suite that landed without a row. The suites it cannot explain at this head are the ones T002, T003 and
T004 shipped — `scripts/panel-confirm-gate.test.mjs`, `scripts/panel-services-guard.test.mjs` and
`scripts/m072-verdict-claims.test.mjs` — beside the ones their own landings moved. That row is a
reading of the suite's own diff and never a name admitted to a list, and it is appended where the map
is read rather than inserted above a row an earlier record pins.

`research/raw/m044-gate-shapes.json` is written by that census suite's armed run
(`M044_CAPTURE=1 node --experimental-strip-types --test scripts/gate-integrity.test.mjs`) and records
the suite diff, the whole-tree totals and the reference line numbers it pins, so it is re-derived
after the last suite edit this milestone makes — not before it. `research/raw/m056-gate-stability.json`
reads the census: it spawns the census suite and records the run it got, so it is re-derived after the
shape record, never before. Both records state their own capture command in their `capture` block,
which is why this task runs them instead of typing a value into either file.

The order is the whole of this task, and it is the order the repository's own refresh verb states: the
`.project/` Log write invalidates both records, a suite edit invalidates the census, and the stability
record invalidates nothing but is invalidated by the census. Run the other way the stability record
pins a census that no longer exists.

## Approach

1. Read the census's own default run first and let it name the suites it cannot explain
   (`node --experimental-strip-types --test scripts/gate-integrity.test.mjs`). Add a
   `SUITE_DIFF_REASONS` row for each named suite, describing the diff that suite really carries; no
   existing row is weakened, retitled or removed, and no row is inserted above a line the committed
   census pins.
2. Re-derive the census with its own armed command
   (`M044_CAPTURE=1 node --experimental-strip-types --test scripts/gate-integrity.test.mjs`), then run
   the default run again: it must name no unexplained suite and must carry the suite diff the tree
   yields, and a second armed run must move no byte.
3. Re-derive the stability record with its own armed command
   (`M056_CAPTURE=1 node --test scripts/gate-stability-record.test.mjs`), then its default run, which
   holds the committed bytes to what this head derives.
4. Deliberately not done here: `research/raw/m055-record-shapes.json` and
   `research/raw/m059-record-shapes.json` are re-derived by T009 after this lands, because both cite
   line numbers inside the census this task rewrites — a record-shape citation resolved against a
   census that then moved is the defect their own suites refuse. No product file, no suite other than
   the census's own map, and no other record is touched.

## Interface contract

None

## Intent coverage

- None

## Acceptance criteria

1. `scripts/gate-integrity.test.mjs` carries a `SUITE_DIFF_REASONS` row for every suite this milestone
   added, each appended where the map is read and each stating that suite's own diff; its default run
   names no unexplained suite, and the mutant is removing one row, which makes that run name the suite
   it lost.
2. `research/raw/m044-gate-shapes.json` is re-derived at this head by its own armed command after the
   last suite edit, its default run is green, and a second armed run moves no byte.
3. `research/raw/m056-gate-stability.json` is re-derived after the shape record by its own armed
   command, and its default run is green.
4. No record is edited by hand: `git diff` over the records directory names exactly the two records
   the armed runs wrote, and every value in them arrived from a capture command rather than from an
   edit.
5. No assertion, pin, tolerance or budget is loosened and no existing census row is weakened: the
   census's own default run is the proof, and it is green.

## Verify

```bash
node --experimental-strip-types --test scripts/gate-integrity.test.mjs scripts/gate-stability-record.test.mjs
```

## Log

- pending — added in the M072 build repair, wave 5, to land before T009 and T005
- Landed paths: `research/raw/m044-gate-shapes.json`, `research/raw/m056-gate-stability.json`, `scripts/gate-integrity.test.mjs`, `scripts/chunk-failure-claims.test.mjs`, `scripts/ds-tokens.test.mjs`, `scripts/gate-integrity-default-tasks.test.mjs`, `scripts/gate-stability-record.test.mjs`, `scripts/guard-record-shapes.test.mjs`, `scripts/guard-verdict-claims.test.mjs`, `scripts/head-record.test.mjs`, `scripts/m067-verdict-claims.test.mjs`, `scripts/m068-verdict-claims.test.mjs`, `scripts/m069-verdict-claims.test.mjs`, `scripts/m072-verdict-claims.test.mjs`, `scripts/navigation-blocking.test.mjs`, `scripts/outlet-record-shapes.test.mjs`, `scripts/outlet-verdict-claims.test.mjs`, `scripts/recordings-manifest.test.mjs`, `scripts/teardown-leak-shapes.test.mjs`, `scripts/token-baseline.test.mjs`, `scripts/tutor-answer.test.mjs`, `scripts/tutor-record-shapes.test.mjs`, `scripts/tutor-signals-shapes.test.mjs` — each is read from this tree, ready.
