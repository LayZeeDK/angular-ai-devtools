# Review — wave 3, cycle 1

Cycle: 1
Depth: full
Wave verdict: pass
Tasks reviewed: 1
Reviewed HEAD: 85deed91dff0543b9dca44d0567ba75f9ea54d5e

## T003 — Assert the reverse over the records on disk, and give m057 its armed writer: pass

- ✅ `.project/build/verify-T003.log:1` reads `head: f43702e2a219c56082e1dd564c8a2ff60395aec2` and the run it records is green (`tests 41`, `suites 2`, `pass 41`, `fail 0`); `.project/build/verify-ledger.jsonl:3` records the three-suite command `pass` at `f43702e2`.
- ✅ `git show --stat 2daad34a` is the five writes this task declared: `scripts/recordings.json | 75 +++++++++++++++++++` (the fifteen rows the derivation returned), `scripts/recordings-manifest.test.mjs | 84 +++++++++++++++++++++-` (the reverse reading), `scripts/tutor-signals-shapes.test.mjs | 20 +++++-` (the armed writer), `research/raw/m057-record-shapes.json | 41 +++++-----` and `research/raw/m059-record-shapes.json | 16 ++---`.
- ✅ The reverse derivation walks the directory rather than the rows: `scripts/recordings-manifest.test.mjs:102-158` reads `research/raw` with `readdirSync`, takes each record's own `capture.command`, keeps only arms of the record's own milestone, derives the suite from the command, and requires the suite's source to name the record and read the arm; the assertion at `:216-227` then requires a row stating exactly that recording, suite and arm. At this head the derivation returns 23 records and the manifest carries 23 rows — 0 missing and 0 extra — which is the measurement script's `derived: 23 with row: 23 without row: 0` and `manifest rows not produced by the derivation: 0`.
- ✅ The writer is the only path that writes the record: `scripts/tutor-signals-shapes.test.mjs:874-891` writes only inside the `M057_CAPTURE` branch, and the block it wrote is at `research/raw/m057-record-shapes.json:827-831` — `command M057_CAPTURE=1 node --test scripts/tutor-signals-shapes.test.mjs`, `check node --test scripts/tutor-signals-shapes.test.mjs`, `armedBy M057_CAPTURE=1`.
- ✅ The suites this task touched are green at this head: `node --test scripts/tutor-signals-shapes.test.mjs` exits 0 (`tests 23`, `pass 23`, `fail 0`), including `✔ the vocabulary moved by the rows the intent declares, and by no other count`, and `node --test scripts/recordings-manifest.test.mjs` exits 0 in the run named under wave 2.

## Intent coverage

### SC1 — A row naming a suite that does not write its record reddens with all three sides named: the row, the suite the record's capture arm runs, and the fact that the named suite never mentions the record.: pass

- ✅ The reverse reading of the same four sides is green at this head: `✔ every capture-backed record on disk has a row stating its derived suite and arm`, and the derivation's own counts are `derived: 23 with row: 23 without row: 0` with `manifest rows not produced by the derivation: 0`. Because the universe is `readdirSync` (`scripts/recordings-manifest.test.mjs:103-106`) and not the manifest's rows, a manifest that lost every row still yields the full derived set, and because every row is also held to the record's own command, the manifest cannot grow to a record no armed capture writes — N1's direction holds as well as the reverse.
- ✅ The one record that cannot join is named with its reason instead of being dropped: `scripts/recordings-manifest.test.mjs:90-92` excuses `m044-verdict-claims.json` because the census computes its path from the bound milestone (`scripts/navigation-blocking.test.mjs:2459-2460`), and `research/m071-manifest-measurement.md:53-57` states the same limit. The reddening cases are the assertion's own three failure paths at `:222-224` — a missing row, a suite mismatch and an arm mismatch — each of which names the recording it is about; no committed mutant exercises them, so the evidence for this direction is the green run over 23 records rather than a mutant.

### SC3 — `m057-record-shapes.json` is produced by an armed run, and a second armed run moves no byte; a mutant that makes the derivation non-deterministic reddens naming the field that moved.: pass

- ✅ The record is produced by its own armed run and the default run is a read: `scripts/tutor-signals-shapes.test.mjs:874-891` writes only when `M057_CAPTURE` is `1`, the block it wrote is the record's own `capture` field at `research/raw/m057-record-shapes.json:827-831`, and the unarmed run exits 0 without writing (`node --test scripts/tutor-signals-shapes.test.mjs`, `tests 23`, `pass 23`, `fail 0`).
- ✅ The second armed run moves no byte, recorded at this head: `.project/review/FINAL.md:41` states the SHA-256 `66e40b2d24b71bd302c0628b513873ce871543b508d1b8f1860298da56238ba8` read before run 1, after run 1 and after run 2 — three identical values — with the tree clean after both runs, which is the E3 twice-in-order byte compare.
- ✅ The non-deterministic mutant reddens naming the field that moved, also recorded at `.project/review/FINAL.md:41`: a clock-valued `negativeMeasurements.writeRecord.filesExcludedAsBuildOutput` was planted in the record, the unarmed run refused it with `negativeMeasurements.writeRecord.filesExcludedAsBuildOutput is 2026-12-14T09:38:27.568Z but the build output this tree carries is 2 file(s)`, and the mutant was restored with `git checkout`.

Two limits the evidence carries, stated rather than smoothed: the writer writes, it does not derive — `scripts/tutor-signals-shapes.test.mjs:876-889` reads the record, adds the `capture` block when it is absent, and writes the bytes back — so byte stability of the body rests on the suite's own pins (citations at `:303-331`, the two negative measurements, the vocabulary counts at `:504-520`), not on the writer; and `capture.capturedAt` is a clock value written once (`:881`), so "a second armed run moves no byte" holds while "any armed run produces the same bytes" does not.
