# Review — wave 2, cycle 1

Cycle: 1
Depth: full
Wave verdict: pass
Tasks reviewed: 1
Reviewed HEAD: 85deed91dff0543b9dca44d0567ba75f9ea54d5e

## T002 — Assert every row's four sides, and correct the m055 row: pass

- ✅ `.project/build/verify-T002.log:1` reads `head: d74cd05fab08acef25f9b60242bd8b325fedab81` and the run below it is green: `▶ recordings-manifest` with `✔ every row satisfies the four sides`, `✔ refuses an empty manifest`, `✔ refuses a manifest with the m068 row dropped` and `✔ mutant: m055 pointed at guard-record-shapes reddens naming row, record and zero mentions` — `tests 4`, `pass 4`, `fail 0`. `.project/build/verify-ledger.jsonl:2` records the same command `pass` at `d74cd05f`.
- ✅ `git show --stat f43702e2` shows the four writes and nothing else: `scripts/recordings.json | 2 +-` (the one corrected row), `scripts/recordings-manifest.test.mjs | 145 +++++++++++++++++++++`, `scripts/gate-integrity.test.mjs | 8 ++` (the census row) and `research/raw/m071-verdict-claims.json | 141 ++++++++++++++++++++`.
- ✅ The corrected row is data at `scripts/recordings.json:17-21`: `research/raw/m055-record-shapes.json`, `scripts/tutor-record-shapes.test.mjs`, `M055_CAPTURE=1`. The other rows the manifest carried are untouched in that diff, which is AC3's "no other row changes" read from the landing.
- ✅ The suite is green at this head, not only at its landing head: `node --test scripts/recordings-manifest.test.mjs` exits 0 in the run over `recordings-manifest`, `tutor-answer` and `tutor-record-shapes` (`tests 39`, `suites 2`, `pass 39`, `fail 0`), including `✔ every capture-backed record on disk has a row stating its derived suite and arm`.

## Intent coverage

### SC1 — A row naming a suite that does not write its record reddens with all three sides named: the row, the suite the record's capture arm runs, and the fact that the named suite never mentions the record.: pass

- ✅ The forward assertion reads the manifest as data and holds every row to the four sides: `scripts/recordings-manifest.test.mjs:40-88` asserts the suite path exists (`:49-50`), that the suite's source contains the record's basename (`:55-58`), that it reads the arm's environment name (`:59-60`), and that the record's own `capture.command` names that suite and that arm (`:62-77`), with the failure text at `:82-85` naming the row, the suite the record's command runs and the mention count.
- ✅ The mutant SC1 asks for is live in the default run, not only described: `scripts/recordings-manifest.test.mjs:194-213` points `m055-record-shapes` at `scripts/guard-record-shapes.test.mjs`, asserts the thrown message matches the row, that suite and `0 mentions`, then re-validates the unmutated manifest. At this head the guard suite really does contain `m055-record-shapes` 0 times and `M055_CAPTURE` 0 times (command output), so the zero is the tree's and not the test's.

### SC2 — The m068 row is asserted present and passing, so a stub or empty manifest cannot pass vacuously.: pass

- ✅ `scripts/recordings-manifest.test.mjs:159-174` refuses an empty manifest with `manifest is empty`, then requires the `m068-head-record` row to be present, to name `scripts/head-record.test.mjs` and to read `M068_CAPTURE=1` before re-validating it; the manifest carries exactly that row at `scripts/recordings.json:22-26`.
- ✅ Both stub refusals execute in the default run and pass at this head: `✔ refuses an empty manifest` and `✔ refuses a manifest with the m068 row dropped` in the `node --test scripts/recordings-manifest.test.mjs` run that exits 0, so a stub or emptied manifest is refused rather than read as agreement — the E2 empty edge read from the suite's own execution.
