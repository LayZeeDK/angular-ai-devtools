# Final Review — M071 recordings-manifest-truth

<!-- Every command below was run in the review-final verify sidecar checked out at
     the reviewed head, against the tree it contains. The walkthroughs that mutate
     scripts/recordings.json or research/raw/m057-record-shapes.json were restored
     with git checkout before the sidecar was retired; the sidecar carried no other
     uncommitted change. The project Verify evidence is .project/build/verify-ledger.jsonl
     entry 8 at this head: exit 0 for the full chain with the held-out corpus at
     22 suites, 22 passed, 0 failed. The one numbered gap, .project/review/final-gap-1.md
     (Risk: project Verify), passes at the same head. -->

Reviewed HEAD: 85deed91dff0543b9dca44d0567ba75f9ea54d5e
Overall verdict: pass

## Success criteria

### SC1 — A row naming a suite that does not write its record reddens with all three sides named: the row, the suite the record's capture arm runs, and the fact that the named suite never mentions the record.

- **Verdict**: met
- **Surface**: panel
- **Check**: `node --test scripts/recordings-manifest.test.mjs` at the reviewed head, then the walkthrough mutant: the `m056-gate-stability` row's suite was moved to `scripts/guard-record-shapes.test.mjs`, a file that never mentions that record, and the suite was run again; the row was then restored with git checkout and the tree re-proven clean
- **Observed**: the default run is green at the reviewed head — 5 tests, 5 pass, 0 fail (suites 2), over the manifest's 23 rows, each row held to the four sides of the predicate (suite exists, source names the record, source reads the arm, record's own command states both). The mutant reddens with all three sides on one line: `Error: row research/raw/m056-gate-stability.json: named suite scripts/guard-record-shapes.test.mjs never mentions m056-gate-stability.json (0 mentions); the record's capture.command runs scripts/gate-stability-record.test.mjs with M056_CAPTURE=1` — the row, the suite the record's own command runs and the zero mentions. The suite prints per-side sub-tests rather than one line per row; a row's truth is still read from one line because that failure sentence carries the row, the record, the command's suite and the arm together. The reverse reading is green in the same run (`every capture-backed record on disk has a row stating its derived suite and arm`), so the assertion reads both records of the fact rather than trusting either.
- **Reference**: scripts/recordings-manifest.test.mjs:79-88 (the three-side failure text), scripts/recordings.json:18-21 (the corrected m055 row, E1's pair read as data), .project/review/final-gap-1.md (Risk: project Verify, Gap verdict: pass)
- **Finding**: none
- **Fix direction**: none

### SC2 — The m068 row is asserted present and passing, so a stub or empty manifest cannot pass vacuously.

- **Verdict**: met
- **Surface**: panel
- **Check**: `node --test scripts/recordings-manifest.test.mjs` at the reviewed head (the green run asserts the m068 row present and passing), then the two stub walkthroughs run in sequence: scripts/recordings.json was emptied to `[]` and the suite run again, and the suite's own dedicated mutant (`refuses a manifest with the m068 row dropped`) executed in the same green run; both trees were restored with git checkout and re-proven clean
- **Observed**: the emptied manifest is refused, not read as agreement — the run went to 1 pass, 4 fail with `Error: manifest is empty` on the main test; the m068 row is separately asserted present and passing in the green run (`refuses a manifest with the m068 row dropped` passes, its refusal pinned to the regular expression /m068/ against the message `m068-head-record row is missing`). A stub therefore reddens either way: emptied it is refused outright, and with the m068 row dropped the refusal names that row. What the walkthrough prose adds that the run does not show: the empty-manifest refusal fires before the m068 check, so the absent m068 row is named by the dedicated drop mutant rather than by the empty-manifest refusal itself.
- **Reference**: scripts/recordings-manifest.test.mjs:159-174 (validateManifest: empty refusal, m068 present + passing), scripts/recordings-manifest.test.mjs:182-192 (the two dedicated stub mutants), .project/review/final-gap-1.md (Risk: project Verify, Gap verdict: pass)
- **Finding**: none
- **Fix direction**: none

### SC3 — `m057-record-shapes.json` is produced by an armed run, and a second armed run moves no byte; a mutant that makes the derivation non-deterministic reddens naming the field that moved.

- **Verdict**: met
- **Check**: `set M057_CAPTURE=1&& node --test scripts/tutor-signals-shapes.test.mjs` run twice at the reviewed head with the SHA-256 of research/raw/m057-record-shapes.json read before run 1, after run 1 and after run 2, then the clock mutant: a field taken from `new Date()` was planted in the record and the suite's default (unarmed) run executed, its refusal captured, and the mutant restored with git checkout
- **Observed**: the record is produced by an armed run — its own capture block states `command: M057_CAPTURE=1 node --test scripts/tutor-signals-shapes.test.mjs` and `armedBy: M057_CAPTURE=1`. SHA-256 66e40b2d24b71bd302c0628b513873ce871543b508d1b8f1860298da56238ba8 was read before run 1, after run 1 and after run 2: three identical values, so the second armed run moved no byte, and git status stayed clean after both runs because the writer reproduced the committed bytes exactly (E3's twice-in-order byte compare). The clock mutant reddens naming the field that moved: `AssertionError [ERR_ASSERTION]: negativeMeasurements.writeRecord.filesExcludedAsBuildOutput is 2026-12-14T09:38:27.568Z but the build output this tree carries is 2 file(s): the panel rebuild grows the excluded set whenever a surface lands, so the captured number is a floor and a shrink is the state worth reddening` — a field taken from the clock is named by its full path. Nothing was written by that default run: the record's hash read identical before and after it, and the writer's only clock value is its once-only capture block, which a second armed run does not rewrite.
- **Reference**: scripts/tutor-signals-shapes.test.mjs:874-890 (the armed writer and its once-only capture block), research/raw/m057-record-shapes.json (the capture block the armed run wrote), .project/build/verify-ledger.jsonl entry 3 (T003 verify pass at this command)
- **Finding**: none
- **Fix direction**: none

### SC4 — The census is re-derived last, after every suite edit, and its default run is green.

- **Verdict**: met
- **Check**: `node --test scripts/gate-integrity.test.mjs` at the reviewed head; the ordered ledger entries of the tasks that own the re-derivation and the project verify that closed the milestone
- **Observed**: the census default run is green at the final head — 40 tests, 40 pass, 0 fail, including `T004 AC4: every suite is diffed against the measured head, and an unexplained difference fails` and its own mutants. The ordering holds on the record: the last suite edit T006 landed before the census re-derivation T004 (9e545647 then 4b408b24, the plan slices T006 before T004 because T004's census is derived over the tree it leaves behind), T004's own verify passed (ledger entry 6), the only later landing T007 re-captures a record and edits no suite (ledger entry 7 pass), and the project verify at this head exits 0 with the held-out corpus 22 of 22 (ledger entry 8). The green default run at the final head is the E4 reading the tree now carries: a census taken before the last landing that changed what a suite counts would red there, and it does not.
- **Reference**: .project/build/verify-ledger.jsonl entries 6, 7 and 8 (T004, T007 and the project verify, each pass at this chain), .project/plan/PLAN.md:27-37 (the slicing that orders T006 before T004 and the census over the tree it leaves), scripts/gate-integrity.test.mjs (the census suite the default run exercises)
- **Finding**: none
- **Fix direction**: none
