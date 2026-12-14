# Review — wave 1, cycle 1

Cycle: 1
Depth: full
Wave verdict: pass
Tasks reviewed: 1
Reviewed HEAD: 85deed91dff0543b9dca44d0567ba75f9ea54d5e

## T001 — Measure which suite writes each record, and which records carry an armed capture with no row: pass

- ✅ `.project/build/verify-T001.log:1-2` reads `head: baf5ac6409137f6216a7553d865cf2e2c054c098` and `10040 bytes read`: the task's own Verify — a Node header check over `research/m071-manifest-measurement.md` for `## Predicate`, `## Rows`, `## Reverse` and `## Moves`, then `git diff --quiet -- scripts/recordings.json` — exited 0, and `.project/build/verify-ledger.jsonl:1` records that command `pass` at `baf5ac64`.
- ✅ The landing adds the measurement and changes no manifest row: `git show --stat d74cd05f` reports `research/m071-manifest-measurement.md | 82 ++++++++++++++++++++++` and the task file's Log line, with `scripts/recordings.json` absent from the diff, which is AC5's byte-identity read from the landing rather than from the task's own claim.
- ✅ The record states what the later assertions read: the predicate as four checkable sides at `research/m071-manifest-measurement.md:5-16`, one table row per manifest row at `:22-31` (eight rows, row 4 `DISAGREE`), the reverse join at `:47-57` and the fourteen owed rows at `:49` and `:72`.
- ✅ The zero-mention side reproduces at this head, not only at the measured one: `scripts/guard-record-shapes.test.mjs` contains `m055-record-shapes` 0 times and `M055_CAPTURE` 0 times, `scripts/tutor-record-shapes.test.mjs` contains them 4 and 6 times, and `research/raw/m055-record-shapes.json` states `M055_CAPTURE=1 node --test scripts/tutor-record-shapes.test.mjs` (command output at `85deed91`). The mutant that reddens this wave's predicate is the m055 row pointed back at `scripts/guard-record-shapes.test.mjs`, asserted at `scripts/recordings-manifest.test.mjs:194-213`, which requires the failure to name the row, the suite the record's command runs and the `0 mentions`.

## Intent coverage

### SC1 — A row naming a suite that does not write its record reddens with all three sides named: the row, the suite the record's capture arm runs, and the fact that the named suite never mentions the record.: pass

- ✅ `research/m071-manifest-measurement.md:27` decides the one row the definition left open and carries all three sides on one line: the row (`research/raw/m055-record-shapes.json`), the suite the record's own capture command runs (`scripts/tutor-record-shapes.test.mjs`, 4 mentions, reads `M055_CAPTURE`) and the fact that the named suite never mentions the record (`scripts/guard-record-shapes.test.mjs`, 0 mentions, no arm).
- ✅ The reddening text SC1 requires is built, not asserted in prose: `scripts/recordings-manifest.test.mjs:79-86` composes the failure from the row, the suite and arm the record's own command states, and the mention count; its mutant at `:194-213` asserts the message matches `/m055-record-shapes/`, `/guard-record-shapes/` and `/0 mentions/`, and `node --test scripts/recordings-manifest.test.mjs` exits 0 at this head with that mutant green beside `every row satisfies the four sides`.

This wave's own evidence is the predicate and the row verdicts; the assertion that reddens on a wrong row lands in wave 2, and the mutant named above is where SC1's reddening is executed.
