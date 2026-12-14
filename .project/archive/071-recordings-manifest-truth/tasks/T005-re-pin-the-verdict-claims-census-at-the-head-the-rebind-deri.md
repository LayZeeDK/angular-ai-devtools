---
id: T005
title: Re-pin the verdict-claims census at the head the rebind derived
wave: 5
status: done
deps: []
agent: build_T005
base: 6cf7ba6c048952795dd3438b5d97ebd01af89662
worktree: null
task_branch: null
files:
- scripts/tutor-record-shapes.test.mjs
- research/raw/m055-record-shapes.json
- scripts/chunk-failure-claims.test.mjs
- scripts/gate-integrity.test.mjs
- scripts/guard-record-shapes.test.mjs
- scripts/guard-verdict-claims.test.mjs
- scripts/outlet-record-shapes.test.mjs
- scripts/m068-verdict-claims.test.mjs
- scripts/m067-verdict-claims.test.mjs
- scripts/head-record.test.mjs
- scripts/gate-integrity-default-tasks.test.mjs
- scripts/ds-tokens.test.mjs
- scripts/m069-verdict-claims.test.mjs
- scripts/navigation-blocking.test.mjs
- scripts/outlet-verdict-claims.test.mjs
- scripts/recordings-manifest.test.mjs
- scripts/teardown-leak-shapes.test.mjs
- scripts/token-baseline.test.mjs
- scripts/tutor-answer.test.mjs
- scripts/tutor-signals-shapes.test.mjs
---

# T005 — Re-pin the verdict-claims census at the head the rebind derived

## Context

`scripts/tutor-record-shapes.test.mjs:2449` pins `['verdict-claims', 36]`, and the comment at
`:2442-2447` explains that count as the map measuring 36 verdict-claims records because M066's record
was no longer held by a census of its own. The count was measured when the branch was gsd-path/M070.
The branch line has since rebound to gsd-path/M071, so the census rule at
`scripts/tutor-record-shapes.test.mjs:658-678` — `heldByItsOwnCensus`, whose template branch excuses
exactly `research/raw/<the bound milestone>-verdict-claims.json` — now excuses
`research/raw/m071-verdict-claims.json` and no longer excuses `research/raw/m070-verdict-claims.json`.
The record M070's census derives is therefore measured by M055's map at this head, one more than the
pin states: the head derives 37 verdict-claims records where the pin says 36, and the suite's assert at
`:2448-2460` reddens at the blocked head `383dd840` — the failure this repair exists to fix.

No task in the plan owns that edit: T004 declares the suite and re-derives the census records, but the
plan gate counts authored artefacts, and a second suite edit in T004's position would be refused. This
task is the repair the build recovery added, one wave of its own, and it authors the re-pin and the
re-derivation the re-pin forces. The armed writer is correct and is not touched here; the pin is
re-measured at the head the rebind derived, never retuned, and the excusal rule is never widened to
keep 36.

## Approach

1. Re-author the comment at `scripts/tutor-record-shapes.test.mjs:2442-2447` to state what this head
   holds: the map measures 37 verdict-claims records because `research/raw/m070-verdict-claims.json` is
   measured at this head — the branch moved from gsd-path/M070 to gsd-path/M071, so the census's
   template branch excuses exactly `research/raw/m071-verdict-claims.json` and M070's record falls back
   under the map, the same reversal that un-excused M066's record at the last pin. Replace 36 with 37 at
   `:2449` in the same edit. No row, rule, seal or tolerance moves.
2. Re-derive `research/raw/m055-record-shapes.json` with its own armed writer —
   `M055_CAPTURE=1 node --test scripts/tutor-record-shapes.test.mjs` — after the last edit to the suite,
   then run the suite again unarmed: it must be green, naming the re-measured count in its diagnostic.
3. Run the armed writer a second time and compare bytes: a second armed run moves no byte.

## Interface contract

None

## Files

Every path this task may touch, and nothing else:

- `scripts/tutor-record-shapes.test.mjs` — the pin at `:2449` and the comment at `:2442-2447`; nothing
  else in the file moves.
- `research/raw/m055-record-shapes.json` — re-derived by the suite's own armed run after that edit, by
  the armed writer only, never hand-edited.

`research/raw/m044-gate-shapes.json` is deliberately absent: the M071 re-derivation of that record is
T004's, and its recorded content pins line 632 of this suite
(`research/raw/m044-gate-shapes.json:1998-1999`) rather than any line this edit moves — nothing in
`:2442-2449` is measured by the M044 recording, so this edit stales nothing it holds.

Eight further suites are declared and not edited. The file this task changes is named as a literal by
suites that assert against it, so the plan gate's pinned-file rule closes over the change, and the closure
is transitive: `scripts/m069-verdict-claims.test.mjs`, `scripts/outlet-verdict-claims.test.mjs`,
`scripts/recordings-manifest.test.mjs`, `scripts/teardown-leak-shapes.test.mjs`,
`scripts/token-baseline.test.mjs` and `scripts/tutor-answer.test.mjs` pin a file this task already
declares, and `scripts/navigation-blocking.test.mjs` and `scripts/tutor-signals-shapes.test.mjs` pin one
of those six, so the set is the closure's fixpoint and not a wish list. All of them exist at this base, so
none costs an authored artefact, and no line of any is changed here.

## Acceptance criteria

1. `scripts/tutor-record-shapes.test.mjs:2449` reads `['verdict-claims', 37],` — a value measured at
   this head, with the comment above it naming M070 as measured and M071 as excused and never a widened
   excusal rule. The mutant that restores 36 reddens the assert at `:2448-2460`, which names the
   measured count and the reason a new record is a record the map does not carry. (criterion SC4)
2. `research/raw/m055-record-shapes.json` is re-derived at this head by its own armed command after the
   last edit to the suite, a second armed run moves no byte, and the suite's default run is green and
   writes nothing.
3. The Verify command below exits 0 at this head.

## Verify

```bash
node --test scripts/tutor-record-shapes.test.mjs
```

## Intent coverage

- SC4

## Log

- pending
- Landed paths: `scripts/tutor-record-shapes.test.mjs`, `research/raw/m055-record-shapes.json`, `scripts/chunk-failure-claims.test.mjs`, `scripts/gate-integrity.test.mjs`, `scripts/guard-record-shapes.test.mjs`, `scripts/guard-verdict-claims.test.mjs`, `scripts/outlet-record-shapes.test.mjs`, `scripts/m068-verdict-claims.test.mjs`, `scripts/m067-verdict-claims.test.mjs`, `scripts/head-record.test.mjs`, `scripts/gate-integrity-default-tasks.test.mjs`, `scripts/ds-tokens.test.mjs`, `scripts/m069-verdict-claims.test.mjs`, `scripts/navigation-blocking.test.mjs`, `scripts/outlet-verdict-claims.test.mjs`, `scripts/recordings-manifest.test.mjs`, `scripts/teardown-leak-shapes.test.mjs`, `scripts/token-baseline.test.mjs`, `scripts/tutor-answer.test.mjs`, `scripts/tutor-signals-shapes.test.mjs` — each is read from this tree, ready.
