# PLAN — M071 recordings-manifest-truth

Milestone: M071 — recordings-manifest-truth · Branch: gsd-path/M071 · Baseline: `main` at binding

## Config

review_panel: off
finding_skeptics: off
max_review_cycles: 3

Project verify: `node scripts/ensure-sidecar-deps.mjs && npx nx run angular-ai-devtools:build-extension && npm run check && npm test`

Measured at the binding head, before any task was sliced. `scripts/recordings.json` carries eight
rows. The `m055-record-shapes` row names `scripts/guard-record-shapes.test.mjs`, which mentions that
record zero times, while the record's own `capture.command` reads `M055_CAPTURE=1 node --test
scripts/tutor-record-shapes.test.mjs` and that suite mentions it: one row is wrong, exactly as the
intent's C1 states. The other seven rows hold on all four sides. Reading the other direction, 37
records under `research/raw` state a capture arm of their own milestone, and 34 of those name a file
that exists, names the record back and reads that arm; seven of the 34 already carry a row, so the
manifest owes 27 rows it does not have. The three that fall outside the join are named with their
reason in T001's measurement rather than dropped: one names a reader that reads no arm, one names a
suite whose claims path is derived from the bound milestone and therefore names no record of its own,
and one names no file at all. `m057-record-shapes.json` states no arm and has no writer, which is why
T003 gives it one.

The tasks are sliced so no task authors more than three recordings beside its own Log: T002 lands the
forward assertion, T003 the reverse wire and the writer, T004 the census and the project verify, and the
file-count map `m059-record-shapes.json` is re-derived in T003 — after the last file this milestone adds
and the last record it creates — while the census records are re-derived in T004, where nothing new
lands.

The repair the build blocked on adds three tasks and one record to that slicing. T006 owns the claim-list
schema the two claims readers derive and were red on: the census M044 introduced writes no `citations`
and no `edges`, and `scripts/m067-verdict-claims.test.mjs` and `scripts/guard-verdict-claims.test.mjs`
require both from a record they do not own, so the fix belongs in what the census writes rather than in
a reader. T007 owns the one document this milestone added that the carried docs audit does not cover:
`research/m071-manifest-measurement.md` is tracked Markdown under the repository root, so the audit's
inventory and its `## Doc:` sections must agree on it. Both land before T004, because T004's census is
derived over the tree they leave behind.

`research/raw/m059-record-shapes.json` is the fourth recording this milestone's derivation chain moves, and
T008 owns it. Its only citation into another record is a line of
`research/raw/m044-gate-shapes.json`, so it can be re-captured only after T004 has re-derived that record;
but the plan gate counts the recordings a task authors and refuses a fourth, and T004 already authors the
shape record, the stability record, the suite it edits and the Log, so the map cannot be T004's. T008 is
therefore the landing after the census: the map's own armed run, then the project verify, which is the
second thing this task owns and the reason the verify is not in T004's `## Verify` — at T004's head the
map is stale by that task's own derivation, and a verify that runs there would be red by design rather
than by defect.



## Waves

## Wave 1 — T001: measure which suite writes each record, and which records carry an armed capture with no row

Goal: Decide, by reading, every row the definition did not prove, state the write predicate as a
checkable rule with its four sides, and enumerate the records under `research/raw` that carry an armed
capture command and have no row — with no manifest change.
Review depth: full

## Wave 2 — T002: assert every row's four sides, and correct the m055 row

Goal: A default-run suite reads the manifest as data and reddens a row whose named suite does not
exist, does not name the record, or does not read the row's arm — naming the row, the suite the
record's own command runs and the zero mentions — with the `m055` row corrected and the `m068` row
asserted present and passing.
Review depth: full

## Wave 3 — T003: assert the reverse over the records on disk, and give m057 its armed writer

Goal: Every record under `research/raw` whose own capture command a file in this repository names
back and arms has a row stating that file and arm, derived from the records rather than from the
rows, and `m057-record-shapes.json` gains an armed writer whose second armed run moves no byte and
whose non-deterministic mutant reddens naming the field that moved.
Review depth: full

## Wave 4 — T004: re-derive the census after the last suite edit

Goal: The census carries a reason row for the one suite this milestone adds and reads the one suite T006
extended, and the shape record and then the stability record are re-derived in that order at this head by
their own armed commands, byte-stable on a second run each — the derivation the map T008 re-captures and
the project verify T008 runs both wait on.
Review depth: full

## Wave 5 — T005: re-pin the verdict-claims census at the head the rebind derived

Goal: The verdict-claims pin in the suite that measures M055's map states 37, measured at the head
the rebind to `gsd-path/M071` derived — M070's census record is measured at this head and M071's is
excused, the same reversal that un-excused M066's at the last pin — and `m055-record-shapes.json` is
re-derived by its own armed writer after the edit, byte-stable on a second armed run.
Review depth: full

## Wave 6 — T006: write the citation and edge rows the claims readers derive, from the bound census

Goal: The claim list the bound census writes carries, on every row, the suite and the test that prove it,
the citation list and the edge rows of the intent's own five-column table — so the two readers that hold
a record they do not own to those fields (`scripts/m067-verdict-claims.test.mjs` and
`scripts/guard-verdict-claims.test.mjs`) are green without either being widened — and the record states
the arm and the suite in the spelling those readers parse, keeps its cmd.exe spelling beside them, is
re-derived by its own armed writer at this head, and moves no byte on a second armed run.
Review depth: full

## Wave 7 — T007: audit the milestone measurement document in the carried docs audit

Goal: The measurement document this milestone added is covered by the carried docs audit —
one `## Doc:` section whose claim rows are each decided by a command or a commit and a `## Summary`
whose `verified` count is the number of those rows — so the docs-audit suite's derived inventory and the
audit's covered documents are one set and the gate exits 0 over the head audit with the queue it already
carried.
Review depth: verify-only

## Wave 8 — T008: re-capture the teardown map after the census, then run the project verify

Goal: The teardown map's citation into the shape record is the line its own number names at the head T004
landed — re-captured by its own armed writer, byte-stable on a second armed run, and green unarmed — and
the project verify exits 0 with the command the Config line states at a head where every record the
milestone derives is current.
Review depth: full

## Intent coverage

| Criterion | Task | Acceptance |
| --- | --- | --- |
| SC1 | T001 | AC2 |
| SC1 | T002 | AC1 |
| SC2 | T002 | AC3 |
| SC1 | T003 | AC1 |
| SC3 | T003 | AC3 |
| SC4 | T004 | AC2 |
| SC4 | T005 | AC1 |
| SC4 | T006 | AC3 |
| SC4 | T007 | AC1 |
| SC4 | T008 | AC4 |

T001 owns SC1 because it establishes the predicate SC1 is asserted against — the four sides of "this
suite writes this record" — and proves no row: it measures, and its measurement is what the two later
suites read. T002 owns SC1 forward and SC2; T003 owns SC1 in the reverse reading and SC3; T004 owns
SC4, and T005 owns the census re-pin the rebind to `gsd-path/M071` forced: the measured count its
armed writer re-derives after the edit. T006 owns SC4 because the claim list it fills is the census SC4
says is re-derived last; T007 owns SC4 because the docs audit is one of the suites that prove the
census's own default run, and T008 owns SC4 because it re-captures the map the census moved and then runs
the project verify at the head where every record is current. T006 and T007 land before T004; T008 lands
after it.

## Surface contract

### panel — T002

Entry: `scripts/recordings-manifest.test.mjs`, the read-only suite T002 adds and T003 extends; it
opens `scripts/recordings.json` and the records under `research/raw` and nothing else. No panel
component, route or bundle changes in this milestone.

States: green when every row's four sides agree and every derived record has a row; red naming the
row, the suite the record's own command names and the count of mentions when a row is wrong; red
naming the record and the absent row when a capture-backed record has none; red naming the missing
`m068` row, so an empty or stub manifest cannot read as agreement.

Walkthrough:

1. Run `node --test scripts/recordings-manifest.test.mjs` and read the per-row lines it prints. Each
   prints the row, the suite, the arm, and the record's own command, so a row's truth is read from
   one line rather than reconstructed from three files.
2. Move one row's suite to a file that does not mention its record and run the suite again. The
   failure names the row, the record, the suite the record's command runs, and states that the named
   suite never mentions the record; restore the row and the suite is green.
3. Remove one derived record's row and run the suite again. The failure names the record, the file
   its own command names and the arm, so the absence is reported as a missing row rather than as an
   empty manifest passing.
4. Empty `scripts/recordings.json` and run the suite again. The failure names the absent `m068` row,
   so a stub manifest is refused instead of passing vacuously.

Criteria: SC1, SC2

## Held-out checks

Nothing is held out. Every edge the intent declares has the disposition `criterion SC1`, `criterion
SC2`, `criterion SC3` or `criterion SC4`, so each is proved by the suite of the task that owns the
criterion, and that task's Verify runs it: T002's suite for SC1 forward and SC2, T003's for SC1 in the
reverse reading and SC3, and T004's re-derived census for SC4, with T005 re-pinning the census count
the rebind moved.

## Log

- pending
