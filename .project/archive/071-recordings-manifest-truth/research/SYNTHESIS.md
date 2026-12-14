# SYNTHESIS — recordings-manifest-truth (decide)

<!-- Written at the ship gate, not by the research phase. STATE.md's log records no research
     transition for M071 — the last M071 lines before this one read define, plan, build, ship — and
     .project/research/ holds the measurement T001 landed rather than a RESEARCH.md with the
     per-dimension evidence files. So this artifact answers the four [RESEARCH] questions at
     .project/intent/INTENT.md:82-90 from evidence the build already produced. No armed capture was
     run to write it and no new investigation was started; every claim below is a file:line or a
     command whose output is quoted. -->

## Settled

- The write predicate is stated once, as four checkable sides, and it is the rule both assertions
  read: the row exists, the suite path exists, that suite's source contains the record's file name,
  and the record's own `capture.command` names that same suite and that same arm
  (`research/m071-manifest-measurement.md:5-16`).
- At the head the measurement was taken (`baf5ac6409137f6216a7553d865cf2e2c054c098`,
  `research/m071-manifest-measurement.md:3`) the manifest held eight rows, seven agreed on all four
  sides and one did not: the `m055-record-shapes` row named `scripts/guard-record-shapes.test.mjs`,
  which mentions the record zero times and reads no `M055_CAPTURE`, while the record's own command
  reads `M055_CAPTURE=1 node --test scripts/tutor-record-shapes.test.mjs`
  (`research/m071-manifest-measurement.md:22-31`, `:38-45`).
- That correction is landed: `scripts/recordings.json:17-21` names `scripts/tutor-record-shapes.test.mjs`
  with `M055_CAPTURE=1`, and the manifest carries 23 rows at this head.
- Every one of the 23 rows is true on all four sides at this head, and the reverse derivation over
  `research/raw` returns exactly those 23 records, so the manifest is neither short a row nor wide by
  one. Command run at `85deed91`: the scratchpad measurement prints `manifest rows: 23`, 23 `OK` lines
  and no `BAD`, then `own-milestone armed: 24 join: 23 non-join: 1`, `derived: 23 with row: 23 without
  row: 0`, `manifest rows not produced by the derivation: 0`. The repo-resident form of the same claim
  is `node --test scripts/recordings-manifest.test.mjs`, green at this head (see R1).
- The single own-milestone armed record that does not join is `research/raw/m044-verdict-claims.json`:
  its command names `scripts/navigation-blocking.test.mjs`, which reads `M044_CAPTURE` five times and
  mentions `m044-verdict-claims` zero times because it computes the record's path from the bound
  milestone (`research/m071-manifest-measurement.md:53-57`,
  `scripts/navigation-blocking.test.mjs:2459-2460`).
- `research/raw/m057-record-shapes.json` now has an armed writer where it had none: the write behind
  `M057_CAPTURE` is `scripts/tutor-signals-shapes.test.mjs:874-891`, and the record carries the block
  that writer wrote — `capturedAt 2026-12-14T05:45:36.264Z`, `command M057_CAPTURE=1 node --test
  scripts/tutor-signals-shapes.test.mjs`, `armedBy M057_CAPTURE=1`
  (`research/raw/m057-record-shapes.json:827-831`).
- The census is re-derived after the last suite edit and its default run is green at this head:
  `node --test scripts/gate-integrity.test.mjs` passes, including
  `T004 AC4: every suite is diffed against the measured head, and an unexplained difference fails`.
- The teardown map is current: its only citation into the shape record states line 3607
  (`research/raw/m059-record-shapes.json:521-522`) and `research/raw/m044-gate-shapes.json:3607`
  carries the line it quotes; `node --test scripts/teardown-leak-shapes.test.mjs` passes at this head
  with `12 section(s) re-derived, 37 citation(s), 0 NG0205 produced`.
- The project verify exits 0 at the reviewed head (`.project/build/verify-ledger.jsonl` entry 8,
  exit_code 0), and the held-out corpus inside it reads
  `held-out corpus: 22 suite(s), 22 passed, 0 failed — 85 test(s), 85 passed`
  (`.project/build/verify-T007.log:5495`).

## Research questions

### R1 — Which rows, beyond m055, name a suite that does not write their record?

**Answer:** none. The defect the intent's correction C1 measured is exactly one row wide.

**Evidence:** `research/m071-manifest-measurement.md:22-31` gives a verdict per row at
`baf5ac6409137f6216a7553d865cf2e2c054c098`: rows 1, 2, 3, 5, 6, 7 and 8 read `agree` with their mention
and arm counts, and row 4 reads `DISAGREE` with `0` mentions and no arm. T002 then corrected that one
row (`scripts/recordings.json:17-21`) and landed an assertion over the whole file: at this head
`node --test scripts/recordings-manifest.test.mjs` passes with
`✔ every row satisfies the four sides` and `✔ every capture-backed record on disk has a row stating
its derived suite and arm` (tests 39, suites 2, pass 39, fail 0 across
`recordings-manifest`, `tutor-answer` and `tutor-record-shapes`, exit 0), and the same run executes the
mutant `✔ mutant: m055 pointed at guard-record-shapes reddens naming row, record and zero mentions`.
The zero is not a convention: `scripts/guard-record-shapes.test.mjs` contains `m055-record-shapes`
0 times and `M055_CAPTURE` 0 times, while `scripts/tutor-record-shapes.test.mjs` contains them 4 and 6
times and the record's command reads `M055_CAPTURE=1 node --test
scripts/tutor-record-shapes.test.mjs` (command output at this head).

**Remaining open:** nothing about which row was wrong. What stays unproven is the stronger claim that a
row's suite *writes* its record rather than merely naming it and reading its arm — the predicate is a
text search plus the record's own command, and the measurement says so at
`research/m071-manifest-measurement.md:78`.

### R2 — Which records under `research/raw/` carry an armed capture command and have no row at all?

**Answer:** at this head, none. At the head the measurement was taken, 14 did; they are the rows T003
added.

**Evidence:** `research/m071-manifest-measurement.md:49` states 23 own-milestone armed records, 22
joining, 8 of those already rowed, leaving 14 owed, and `:72` names the 14. The tree at this head
derives 24 own-milestone armed records (the 23 plus `research/raw/m057-record-shapes.json`, which only
gained its arm in T003), 23 join, and every one of the 23 has a row: the measurement script prints
`derived: 23 with row: 23 without row: 0` and `manifest rows not produced by the derivation: 0`, so the
manifest is exactly the derivation's output and no record is owed. T003's landing commit `2daad34a`
shows `scripts/recordings.json | 75 +++++++++++++++++++` and `scripts/tutor-signals-shapes.test.mjs |
20 +++++-`, i.e. the 15 rows (`14` owed plus `m057`) and the writer, and its recorded verify
(`.project/build/verify-T003.log:1`, ledger entry 3) passes 41 tests with 0 failures.

**Remaining open:** the plan's context sentence disagrees with this reading and nothing in the tree
reconciles it. `PLAN.md:17-24` states 37 own-milestone armed records, 34 joining, 7 already rowed and 27
owed, and names three records outside the join; the measurement taken before any task landed states 23,
22, 8 and 14 and names one. The measurement also refutes two of the plan's three outliers by reading
their sources: `m029` carries no `*_CAPTURE=1` arm at all (its reader is armed by `M029_RECORD`), and
`m070`'s command names `apps/angular-ai-devtools/src/app/explainer-answer-record.spec.ts` through an nx
`--include` glob, and that file both names the record and reads `M070_CAPTURE`
(`research/m071-manifest-measurement.md:59-63`). The 23-row manifest and the 23-row derivation agree
with the measurement, not with the plan's numbers, so the plan's sentence is superseded rather than
satisfied — and how it was produced is not recorded anywhere in the tree.

### R3 — How does each suite's capture arm identify its record — a literal path, a constant, or a computed name?

**Answer:** by a literal string in the suite's own source, in 22 of the 23 rows; the 23rd family — the
claim census `scripts/navigation-blocking.test.mjs` — computes the name from the milestone `STATE.md`
binds, and that is exactly why its record cannot be rowed.

**Evidence:** each rowed suite holds its record's file name as a module constant or a literal path, and
the forward assertion counts the literal occurrence in the suite's source
(`scripts/recordings-manifest.test.mjs:19-28`, `:55-60`): `RECORD_REL` in
`scripts/gate-integrity.test.mjs:71`, `scripts/gate-stability-record.test.mjs:58`,
`scripts/head-record.test.mjs:50`, `scripts/token-baseline.test.mjs:74`,
`scripts/teardown-leak-shapes.test.mjs:90`, `scripts/outlet-record-shapes.test.mjs:52`,
`scripts/guard-record-shapes.test.mjs:53`, `scripts/import-failure.test.mjs:59`,
`scripts/chunk-failure-capture.test.mjs:74`, `scripts/field-binder-record.test.mjs:47`; `RECORD` in
`scripts/tutor-record-shapes.test.mjs:92` and `scripts/tutor-signals-shapes.test.mjs:51`; `CLAIMS_REL`
in `scripts/chunk-failure-claims.test.mjs:85`; `CLAIMS_NAMED` in
`scripts/m069-verdict-claims.test.mjs:90`, `scripts/outlet-verdict-claims.test.mjs:73`,
`scripts/guard-verdict-claims.test.mjs:72`; a `join(ROOT, 'research', 'raw', ...)` literal in
`scripts/render-phase-capture.test.mjs:78`; and `RECORD_REL` plus `CAPTURE_ENV` in
`apps/angular-ai-devtools/src/app/explainer-answer-record.spec.ts:105`, whose command names the spec
through an nx `--include` glob — the one case the manifest suite has to read specially
(`scripts/recordings-manifest.test.mjs:94-100`). The exception is the evidence for the rule:
`scripts/navigation-blocking.test.mjs:2459-2460` computes
the record's path as `research/raw/` plus the bound milestone's lowercased id plus
`-verdict-claims.json`, from `boundMilestone()`, so its source names no
record literally and `research/raw/m044-verdict-claims.json` is the one own-milestone armed record
outside the derivation (`research/m071-manifest-measurement.md:53-57`; the suite's excuse for it is
`scripts/recordings-manifest.test.mjs:90-92`).

**Remaining open:** `research/raw/m044-verdict-claims.json` cannot be rowed while the predicate is a
literal text search, and the intent's N1 forbids widening the manifest to buy the row. The fix is in that
suite's path derivation, not in the manifest; `research/m071-manifest-measurement.md:73` states the same
limit, and no task in M071 owns it. The same computation also writes this milestone's own
`research/raw/m071-verdict-claims.json`, whose arm is `M044_CAPTURE` rather than its own milestone's, so
it sits outside the own-milestone census by two independent rules
(`research/m071-manifest-measurement.md:65`).

### R4 — What does `m057-record-shapes.json` derive from, and is that derivation already deterministic?

**Answer:** it derived from the extension's graph and render-effect side plus a citation list, and it had
no writer and no arm — so nothing derived it at all. T003 gave it an armed writer, and its default run is
now deterministic; what the writer does not do is re-derive the body.

**Evidence:** before T003 the record stated no `capture` block, no suite under `scripts` wrote it and
four suites read it (`scripts/tutor-signals-shapes.test.mjs`, `scripts/tutor-signals.test.mjs`,
`scripts/tutor-record-shapes.test.mjs`, `scripts/tutor-answer.test.mjs`) — the context T003 records, and
the measurement's own open item at `research/m071-manifest-measurement.md:79`. Its content is a
54-citation list plus `graphSide`, `renderEffectSide`, `negativeMeasurements`, `premiseCorrections`,
`inventory` and `builtNothing` (`research/raw/m057-record-shapes.json`, top-level keys). Every citation is
re-resolved at run time by reading the file it quotes and comparing the trimmed line
(`scripts/tutor-signals-shapes.test.mjs:303-331`), the two negative measurements state the command that
re-measured them (`research/raw/m057-record-shapes.json:510`, `:567`, `:586`), and the edge-key counts
are held to each census's own `## Edge coverage` table through `LANDED_SINCE`
(`scripts/tutor-signals-shapes.test.mjs:478-482`, `:504-520`). At this head
`node --test scripts/tutor-signals-shapes.test.mjs` is green with
`✔ the recording is what this head derives, field by field` and
`ℹ 12 section(s) re-derived, 37 citation(s), 0 NG0205 produced` (d2 run, exit 0). Determinism across two
armed runs is recorded in the final review, which read the same SHA-256
`66e40b2d24b71bd302c0628b513873ce871543b508d1b8f1860298da56238ba8` before run 1, after run 1 and after
run 2, and whose clock mutant reddened naming
`negativeMeasurements.writeRecord.filesExcludedAsBuildOutput` (`.project/review/FINAL.md:41`).

**Remaining open:** the writer is a write, not a derivation — it reads the record, adds the `capture`
block when it is absent, and writes the bytes back (`scripts/tutor-signals-shapes.test.mjs:876-889`) — so
byte stability rests on the suite's pins, not on the writer, and a body field no pin reads could move
through an armed run unnoticed. The first armed run is also not reproducible by construction, because
`capturedAt` is taken from the clock (`:881`) and is only written once; "a second armed run moves no byte"
holds, "any armed run produces the same bytes" does not.

## Decisions

- None

This artifact is written at ship time because the decide phase never ran for M071, so it records no
decision of its own. The choices the milestone actually made were taken in the plan and are readable
there: the slicing that orders T006 before T004 and the census over the tree it leaves (`PLAN.md:26-37`),
and the repair that moved the claim-list schema into what the census writes rather than into a reader
(`PLAN.md:32-37`). Reading them as decide-phase decisions would claim a phase that did not happen.

## For the planner

- **Wave-1 blockers**: none. T001 needed no teacher and no capture: it read the eight rows, the suite
  sources and the records under `research/raw` as text, and its Verify is a header check plus
  `git diff --quiet -- scripts/recordings.json` (`.project/build/verify-T001.log:1-2`,
  `.project/build/verify-ledger.jsonl` entry 1). Its one prerequisite is the tree itself, which is why it
  could land before any manifest change.
- **Walking skeleton**: T001's four-sided predicate → T002's forward assertion over the manifest plus the
  `m055` correction and the `m068` presence pin → T003's reverse derivation from each record's own
  `capture.command` plus the `m057` writer → T004's census re-derivation after the last suite edit →
  T007's re-capture of the teardown map and the project verify. T005 and T006 are repairs that sit
  between T004's two neighbours: the rebind to `gsd-path/M071` moved the verdict-claims count, and the two
  claims readers held fields the census did not write.
- **Pitfalls → tasks**: mention counts are head-relative and no task pins them, so the predicate must read
  `> 0` and the record's own command must corroborate it (T001 states this;
  `research/m071-manifest-measurement.md:78`). A record whose writer computes its path from the bound
  milestone never joins, and no task can row it without widening the manifest, which N1 forbids (T003
  states the limit). A record re-derived before the last landing that changes what a suite counts is
  stale by design, so the census and the map are ordered T004 then T007 (`.project/plan/PLAN.md:46-54`).
  A claim list whose schema the readers' assertions do not parse reddens two suites that own no record,
  so the fix belongs in what the census writes (T006). The census count moves whenever the branch line
  rebinds, so it is re-measured, never retuned (T005).

## User rulings

None. The intent and the plan were approved under the owner's standing `intent,plan` grant, and STATE.md's
log carries `plan — plan approved` for M071 with no ruling text; no owner message in this milestone is
quoted here, and none is needed to read the four answers above.

## Still unknown

- How `PLAN.md:17-24` produced its 37 / 34 / 27 counts. The measurement taken before any task landed
  reads 23 / 22 / 14, the 23-row manifest and the 23-row derivation agree with the measurement, and the
  plan's own three outliers are two facts the measurement refutes and one it confirms
  (`research/m071-manifest-measurement.md:59-63`). No artifact in the tree records the plan's method.
- Whether any body field of `research/raw/m057-record-shapes.json` escapes every pin. The armed writer
  does not re-derive the body, so proving that would need a reading of every field against the suite,
  which this milestone did not do.
- Whether `research/raw/m044-verdict-claims.json` can ever be rowed. Under the current predicate it
  cannot, and the manifest may not be widened to buy the row; the fix belongs to
  `scripts/navigation-blocking.test.mjs` computing a literal path, which no M071 task owns.
- What the research phase would have contributed. This milestone carries no `RESEARCH.md`, no
  per-dimension evidence file and no research dispatch record; T001's measurement is the substitute, so
  the dimensional questions a research phase would have asked (domain, pitfalls, similar, stack) are
  unanswered here rather than answered by argument.
