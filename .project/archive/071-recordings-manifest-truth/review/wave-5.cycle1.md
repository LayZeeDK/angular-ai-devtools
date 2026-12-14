# Review — wave 5, cycle 1

Cycle: 1
Depth: full
Wave verdict: pass
Tasks reviewed: 1
Reviewed HEAD: 85deed91dff0543b9dca44d0567ba75f9ea54d5e

## T005 — Re-pin the verdict-claims census at the head the rebind derived: pass

- ✅ `.project/build/verify-T005.log:1` reads `head: a1a071c5a3c66075612ce6e3c8a401cf4af3dadc`, its run reads `tests 19`, `pass 19`, `fail 0`, and `.project/build/verify-ledger.jsonl:4` records `node --test scripts/tutor-record-shapes.test.mjs` `pass` at that head.
- ✅ `git show --stat d7cb63a1` is the two writes plus the Log: `scripts/tutor-record-shapes.test.mjs | 11 +++++-` (the comment and the one pin) and `research/raw/m055-record-shapes.json | 210 +++++++++++++++++----` (the re-derivation the pin forced). No row, rule, seal or tolerance moved.
- ✅ The pin is a re-measurement, not a retune: `scripts/tutor-record-shapes.test.mjs:2450` reads `['verdict-claims', 37],` and the comment at `:2442-2448` names `research/raw/m070-verdict-claims.json` as the record now measured and the bound branch's claims list as the one the census template excuses.
- ✅ The suite re-measures at this head rather than reading the pin back: `node --test scripts/tutor-record-shapes.test.mjs` exits 0 (`tests 39` in the three-file run over `recordings-manifest`, `tutor-answer` and `tutor-record-shapes`) and prints `ℹ 37 verdict-claims and 9 surface record(s) measured; 65 present, 2 named outside M055's map at T004 and 2 outside M057's map ...`.

## Intent coverage

### SC4 — The census is re-derived last, after every suite edit, and its default run is green.: pass

- ✅ The census this criterion names is re-derived after the last edit that moves it, in one landing: `scripts/tutor-record-shapes.test.mjs` and `research/raw/m055-record-shapes.json` are the same commit (`git show --stat d7cb63a1`), the record's `capture.command` states `M055_CAPTURE=1 node --test scripts/tutor-record-shapes.test.mjs`, and the default run is green with the `37 verdict-claims and 9 surface record(s) measured` diagnostic above, which is the count re-derived from the tree at this head.
- ✅ The reddening mechanism is the assert itself at `scripts/tutor-record-shapes.test.mjs:2456-2460`: it compares the measured count with `37` and fails with `... are present and 37 were measured when the map was written: a new one is a record this map does not carry, so re-measure rather than leave it out`. What the evidence does not show is a committed mutant that restores `36` — the assertion is the mechanism, and the number it holds is the one the run measures at this head (`37`), not the `36` the pin carried while the branch was `gsd-path/M070`.
