---
id: T007
title: Write this milestone's verdict-claims census and its record
wave: 7
status: done
deps: [T002, T003, T004, T005, T006]
agent: build_T007
base: 84f8ed2f151a16e2caefc77e6dbdfd2dc130c306
worktree: null
task_branch: null
files:
  - scripts/m081-verdict-claims.test.mjs
  - research/raw/m081-verdict-claims.json
  - scripts/gate-integrity.test.mjs
  - scripts/tutor-answer.test.mjs
  - scripts/tutor-signals-shapes.test.mjs
  - scripts/verdict-claims-intent.mjs
  - scripts/guard-verdict-claims.test.mjs
  - scripts/overlay-verdict-claims.test.mjs
  - scripts/navigation-blocking.test.mjs
  - scripts/defer-payload-readers.mjs
  - scripts/capability-guidance-inputs.test.mjs
  - scripts/chunk-failure-claims.test.mjs
  - scripts/console-panel-record.test.mjs
  - scripts/ds-panel-unchanged.test.mjs
  - scripts/ds-story-inputs.test.mjs
  - scripts/prompt-capability-guide.test.mjs
  - scripts/ds-story-mutants.test.mjs
  - scripts/showcase-panel-unchanged.test.mjs
  - apps/angular-ai-devtools/src/app/panel-demo.spec.ts
  - scripts/console-panel-render.test.mjs
  - scripts/ds-tokens.test.mjs
  - scripts/error-boundary-capture.test.mjs
  - scripts/gate-integrity-default-tasks.test.mjs
  - scripts/prompt-capability.test.mjs
  - scripts/showcase-stories-inputs.test.mjs
  - scripts/guard-record-shapes.test.mjs
  - scripts/head-record.test.mjs
  - scripts/m067-verdict-claims.test.mjs
  - scripts/m068-verdict-claims.test.mjs
  - scripts/m069-verdict-claims.test.mjs
  - scripts/tutor-record-shapes.test.mjs
  - scripts/recordings-manifest.test.mjs
  - scripts/copy-check.test.mjs
  - scripts/m072-verdict-claims.test.mjs
  - scripts/m073-verdict-claims.test.mjs
  - scripts/m074-verdict-claims.test.mjs
  - scripts/m075-verdict-claims.test.mjs
  - scripts/m076-verdict-claims.test.mjs
  - scripts/m077-verdict-claims.test.mjs
  - scripts/m078-verdict-claims.test.mjs
  - scripts/m079-verdict-claims.test.mjs
  - scripts/m080-verdict-claims.test.mjs
  - scripts/navigation-capture.test.mjs
  - scripts/outlet-record-shapes.test.mjs
  - scripts/outlet-verdict-claims.test.mjs
  - scripts/performance-capture.test.mjs
  - scripts/prompt-capability-unchanged.test.mjs
  - scripts/stability-capture.test.mjs
  - scripts/story-explain-inputs.test.mjs
  - scripts/story-explain-mutants.test.mjs
  - scripts/story-gap-inputs.test.mjs
  - scripts/story-gap-mutants.test.mjs
  - apps/angular-ai-devtools/src/app/story-explain.component.spec.ts
  - scripts/story-gap.test.mjs
  - scripts/storybook-mutants.test.mjs
  - scripts/token-baseline.test.mjs
  - scripts/teardown-leak-shapes.test.mjs
  - scripts/story-explain.test.mjs
  - scripts/teardown-leak.test.mjs
  - scripts/defer-payload-unchanged.test.mjs
  - scripts/defer-payload-cost-inputs.test.mjs
  - scripts/defer-payload-record-shape.test.mjs
---

# T007 — Write this milestone's verdict-claims census and its record

## Context

Every milestone owes its own verdict-claims census and record, and the suites that resolve the claim
list for the milestone the state file's branch binds fail on a missing
`research/raw/m081-verdict-claims.json` rather than skipping. `scripts/m080-verdict-claims.test.mjs`
with `research/raw/m080-verdict-claims.json` is the shape to copy.

The census is not a summary of the plan. It rules one claim per criterion this intent declares (SC1,
SC2, SC3, SC4 and SC5), quotes each criterion character for character with the number of characters
quoted, reads each claim's edges from the intent's own five-column `## Edge coverage` table with the
detail cell verbatim (the twenty-three edges E1-E23, including the held-out E8 and E22 and the
dismissed concurrency edge E23 with its disposition cell as written), resolves each edge to the suite
this plan's `## Held-out checks` assigns through `scripts/verdict-claims-intent.mjs`, and re-opens
every citation it makes — file, line and the line's text — on every run. This milestone's plan writes
its mapping in both forms by design: two held-out rows (E8 and E22) in the table and twenty-one
bullets (E1-E7, E9-E21, E23) naming the task that owns each criterion and the suite that carries it —
the cost suite scripts/defer-payload-cost.test.mjs T002 landed for SC1, the record-shape suite
scripts/defer-payload-record-shape.test.mjs T003 landed for SC2, the cannot-tell suite
scripts/defer-payload-cannot-tell.test.mjs T004 landed for SC3, the pane suite
scripts/defer-payload-pane.test.mjs T005 landed for SC4 and the unchanged suite
scripts/defer-payload-unchanged.test.mjs T006 landed for SC5 — so a reader that counts rows of both
forms and a reader that reads only the table agree with the plan and the two tables disagree on no
row.

The two readers hold fields this record must carry: `scripts/guard-verdict-claims.test.mjs` requires
each claim's `citations` and `edges`, an existing `artefactPath` named inside its `artefact`, and a
`reading` of at least forty characters; `scripts/overlay-verdict-claims.test.mjs` requires
`milestone: 'M081'`, one claim per intent criterion quoting it verbatim, and a `not-required` ruling
whose reason is at least sixty characters and answers the charter's portal clause by name — no portal
route produces the facts this milestone proves, since the subject is one committed defer-block and
resources record, one pure join, one panel surface and the panel's own counts, budget and record
manifest read node-side as text. The archive-path gate scans every suite under `scripts/` for
project-directory references, so this suite reaches the state file without writing such a literal,
the way M080's census reaches it through a dotted spelling.

## Approach

- Copy the shape and rules of `scripts/m080-verdict-claims.test.mjs`, not its content:
  `OWN_MILESTONE = 'M081'`, the literal `research/raw/m081-verdict-claims.json`, the arm
  `M081_CAPTURE=1`; stand down to one skipped suite naming the branch when the bound branch is
  another milestone, while the armed run refuses there.
- Derive the intent with `intentPathForMilestone` and the plan edge mapping with `planEdgeMapping`
  from `scripts/verdict-claims-intent.mjs`, and refuse a mapping that leaves an edge unmapped or that
  disagrees with the plan's `## Intent coverage` table — this milestone's two held-out rows and
  twenty-one bullets must resolve all twenty-three edges E1-E23, and each edge's task must be the
  task the plan's coverage table assigns its criterion.
- Rule exactly one claim per criterion SC1, SC2, SC3, SC4 and SC5, each `criterionText` quoting the
  intent's own text character for character with `criterionCharacters` the length quoted,
  `ruling: 'not-required'` and a `reason` of at least sixty characters answering the charter's portal
  clause by name.
- Rule one edge claim per edge E1-E23 carrying the intent table's `edge`, `criterion`, `category`,
  `disposition` and `detail` cells verbatim (the dismissed E23 included, its disposition cell as
  written), a `suite` and `test` from the plan's mapping and this checkout, and `citations` with file,
  line, `lineText` and `holds`; open every citation on every run and assert the quoted line is the
  line it names; each claim row carries its own `citations` and `edges`, its `artefactPath` (a suite
  this checkout carries), an `artefact` string naming that path, a `reading` of at least forty
  characters, and `proves` commands.
- Pin the declaration count of each cited suite — scripts/defer-payload-cost.test.mjs,
  scripts/defer-payload-record-shape.test.mjs, scripts/defer-payload-cannot-tell.test.mjs,
  scripts/defer-payload-pane.test.mjs and scripts/defer-payload-unchanged.test.mjs — so an
  emptied suite reddens here instead of passing vacuously; derive the counts at this head after
  T002-T006 landed the join, the record and the suites. When the census quotes a declaration or a
  record text in a string literal, quote it as a citation: the suites it quotes mask comments and
  string literals so a quotation is never read as a second declaration.
- `M081_CAPTURE=1 node --test scripts/m081-verdict-claims.test.mjs` re-derives, compares and writes
  `research/raw/m081-verdict-claims.json` only when a value moved; a second armed run moves no byte.
  The default run reads the record, asserts it is exactly what this head derives and that its own
  bytes did not move. The record carries `schema`, `milestone: 'M081'`, `quotes`, `ruling`,
  `evidence` (intent, plan with the held-out and coverage rows, edges, suites, and any cross-table
  disagreement), `claims`, `edgeClaims`, and a `capture` block with `command`
  (`M081_CAPTURE=1 node --test scripts/m081-verdict-claims.test.mjs`), `check`
  (`node --test scripts/m081-verdict-claims.test.mjs`), `head` from `git rev-parse HEAD`,
  `armedBy: 'M081_CAPTURE=1'`, and a `reading` holding the head to `capture.head` rather than HEAD.
  The write is one `writeFileSync` behind one armed gate and refuses a candidate that is not a fixed
  point of its own default pin.
- Append the suite's `SUITE_DIFF_REASONS` row to `scripts/gate-integrity.test.mjs` in this same task,
  after its last block so no cited line above moves. Do not edit `scripts/recordings.json` here: T008
  lands the record's row and proves the manifest.
- Update the claim-list enumerators in this task and keep every earlier row: add M081's claim list to
  the self-held list in `scripts/tutor-answer.test.mjs` and to `LANDED_SINCE` in
  `scripts/tutor-signals-shapes.test.mjs`, then re-run `scripts/guard-verdict-claims.test.mjs`,
  `scripts/overlay-verdict-claims.test.mjs` and `scripts/navigation-blocking.test.mjs`, which resolve
  the claim list by the bound milestone and must be green on M081's record with no earlier assertion
  weakened and no expected count loosened.
- No product source, dependency, configuration, manifest or panel file is touched; the census writes
  one record under `research/raw/` and nothing else.

- Every suite the pinned-file closure names on a file this task changes is declared here and re-run
  where its assertion moves, so a landing cannot red a suite it did not declare; no earlier assertion
  is weakened and no expected count is loosened.

## Interface contract

None

## Intent coverage

- None

## Acceptance criteria

1. `scripts/m081-verdict-claims.test.mjs` rules one claim per criterion SC1, SC2, SC3, SC4 and SC5
   quoting each intent criterion character for character with its character count, and one edge claim
   per edge E1-E23 carrying the intent table's five cells verbatim including the held-out edges E8
   and E22 and the dismissed concurrency edge E23 with its disposition cell as written; it rejects a
   reworded quote, a slid citation, a claim whose test its suite does not declare, and a plan mapping
   row deleted from an in-memory copy of the plan, naming the claim, field or edge that moved; it
   stands down on a branch that binds another milestone while its armed run refuses there.
2. Each claim row carries `citations` and `edges`; every citation is re-opened on every run and its
   quoted line sits on the line it names; each claim's `artefactPath` exists and its `artefact` names
   it; every suite the plan resolves an edge of the criterion to is among the claim's citations; each
   criterion's `not-required` reason is at least sixty characters and answers the charter's portal
   clause by name; each of the five cited suites is pinned to its declaration count at this head.
3. `research/raw/m081-verdict-claims.json` is written only by its `M081_CAPTURE=1` run: a second
   armed run moves no byte, the default run asserts the record is exactly what this head derives and
   that its own bytes did not move, and the record carries `milestone: 'M081'`, `claims`, `edgeClaims`
   for E1-E23, `evidence` with `evidence.plan.disagreements` the empty list, and the `capture` block
   with a `reading` holding its head to `capture.head` rather than HEAD. The suite can be imported
   without throwing on any branch and carries no project-directory path literal.
4. `scripts/gate-integrity.test.mjs` carries a `SUITE_DIFF_REASONS` row for the census suite in this
   same task, appended after its last block so no cited line above moves; `scripts/recordings.json`
   is not edited here — T008 lands the record's row and proves the manifest.
5. The claim-list enumerators name M081's claim list — `scripts/tutor-answer.test.mjs` and
   `scripts/tutor-signals-shapes.test.mjs` gain their rows — and the reader and enumerator suites
   `scripts/guard-verdict-claims.test.mjs`, `scripts/overlay-verdict-claims.test.mjs` and
   `scripts/navigation-blocking.test.mjs` are green at this head with no earlier assertion weakened
   and no expected count loosened.
6. The armed census writes the record from before absent (or moves it), a second armed run moves no
   byte, and the unarmed run is green; the record's `capture.head` is the head it was captured at and
   the census quotes the two held-out rows and twenty-one bullets this plan writes with no
   disagreement against the coverage table.
7. The Verify runs the armed census, the five reader and enumerator suites, `npm run check` and ends
   with `npx prettier --check` on every touched file; the Log records the armed capture's before and
   after bytes and sha256, the head recorded, the derived criterion, edge and suite counts, and the
   declaration count pinned for each cited suite, and the placeholder Log line names no path.
8. No product source, dependency, configuration, manifest or panel file is touched by this task.

## Verify

```bash
M081_CAPTURE=1 node --test scripts/m081-verdict-claims.test.mjs && node --test scripts/guard-verdict-claims.test.mjs scripts/overlay-verdict-claims.test.mjs scripts/tutor-answer.test.mjs scripts/tutor-signals-shapes.test.mjs scripts/navigation-blocking.test.mjs && npm run check && npx prettier --check scripts/m081-verdict-claims.test.mjs research/raw/m081-verdict-claims.json scripts/gate-integrity.test.mjs scripts/tutor-answer.test.mjs scripts/tutor-signals-shapes.test.mjs
```

## Log

- pending — sliced by the planner at M081's plan gate. This Log records the armed capture's bytes and sha256 before and after, the head it recorded, the five criterion claims and twenty-three edge claims it derived, the suites the plan mapping resolved and the declaration count each was pinned to, and that every reader and enumerator suite passed.
- 2026-12-17: task reset to pending — plan-files named a head-pinned record undeclared by T007 (research/raw/m078-ds-story-inputs.json, m077-story-explain-inputs.json, m076-story-gap-inputs.json, m059-record-shapes.json and m055-record-shapes.json read by scripts/defer-payload-unchanged.test.mjs), and land refuses a declared recording whose capture.head is not the landing head, so this task declares its reader suite scripts/defer-payload-unchanged.test.mjs instead and exempts the records in this Log, touching no record
- 2026-12-17: task reset to pending — plan-files named the head-pinned record research/raw/m080-verdict-claims.json undeclared by T007 (written by scripts/m080-verdict-claims.test.mjs with M080_CAPTURE=1 and read by scripts/defer-payload-cost-inputs.test.mjs), and land refuses a declared recording whose capture.head is not the landing head, so this task declares that reader suite instead and exempts the record in this Log, touching no record
- 2026-12-17: task reset to pending — plan-files named the head-pinned record research/raw/m081-defer-payload-cost-inputs.json undeclared by T007 (written by scripts/defer-payload-cost-inputs.test.mjs with M081_CAPTURE=1 and read by scripts/defer-payload-record-shape.test.mjs), and land refuses a declared recording whose capture.head is not the landing head, so this task declares that reader suite scripts/defer-payload-record-shape.test.mjs instead and exempts the record in this Log, touching no record
- M081 T007 landed the M081 verdict-claims census and its record. Armed capture `M081_CAPTURE=1 node --test scripts/m081-verdict-claims.test.mjs` wrote `research/raw/m081-verdict-claims.json` from before absent to after 162707 bytes sha256 a977b1580c667461d9c100d6e9486238b4daf341ab1168414400c4e96360ad09 at head 3fa06409e7ceec29b44b2fd6882778fd6dd5e1c8, and a second armed run wrote nothing with the same 162707 bytes and sha256 before and after; the unarmed run passed 16 tests and left the same 162707 bytes and sha256, and the armed run passed 17 tests. The record derives 5 criteria SC1-SC5 (criterionCharacters 1329, 1525, 1380, 1914, 1950), 23 edge claims E1-E23 from the intent five-column table (the dismissed concurrency edge E23 included, its disposition cell as written, beside the held-out edges E8 and E22), 23 plan rows from the two-row table of E8 and E22 and twenty-one bullets of E1-E7, E9-E21, E23, 5 coverage rows and evidence.plan.disagreements []; the five cited suites are pinned to 27 (`scripts/defer-payload-cost.test.mjs`), 12 (`scripts/defer-payload-record-shape.test.mjs`), 13 (`scripts/defer-payload-cannot-tell.test.mjs`), 15 (`scripts/defer-payload-pane.test.mjs`) and 19 (`scripts/defer-payload-unchanged.test.mjs`) test declarations, and the five milestone suites ran non-empty with 26, 12, 13, 15 and 19 node tests passing. `scripts/m081-verdict-claims.test.mjs` carries 16 unarmed and 17 armed tests and reddens on a planted record mutant (claims[0].criterionText reworded, mutated 162723-byte record sha256 2a7ea10cf20eaf788ca000d4ec85b354f1d716c2b28fabbe20a5c8e00f1d949b: census, guard, overlay and navigation-blocking 62 tests run, 52 pass, 10 fail naming claims[0].criterionText and SC1 must quote the intent character for character) with the restored record byte-identical at the same 162707 bytes and sha256 a977b1580c667461d9c100d6e9486238b4daf341ab1168414400c4e96360ad09, and its in-memory mutants redden naming the claim, field or edge moved (a citation one line off, a claim naming a test its suite does not declare, a claim dropping the suite its edge maps to, and E23 deleted from a scratch plan). The record carries 27 criterion citation(s) and 139 edge citation(s), one suite per edge through planEdgeMapping: E1-E5 `scripts/defer-payload-cost.test.mjs`, E6-E10 `scripts/defer-payload-record-shape.test.mjs`, E11-E14 `scripts/defer-payload-cannot-tell.test.mjs`, E15-E18 and E23 `scripts/defer-payload-pane.test.mjs`, E19-E22 `scripts/defer-payload-unchanged.test.mjs`. The reader and enumerator suites `scripts/guard-verdict-claims.test.mjs`, `scripts/overlay-verdict-claims.test.mjs`, `scripts/tutor-answer.test.mjs`, `scripts/tutor-signals-shapes.test.mjs` and `scripts/navigation-blocking.test.mjs` are green with the census in the same run (100 tests pass); `npm run check` passed and `npx prettier --check` passed on every touched file. `scripts/gate-integrity.test.mjs` gains its `SUITE_DIFF_REASONS` row appended after the last block, and `scripts/tutor-answer.test.mjs` and `scripts/tutor-signals-shapes.test.mjs` gain M081's claim list row with no earlier assertion weakened and no expected count loosened.
- Exempted records and landed paths: the head-pinned records `research/raw/m078-ds-story-inputs.json`, `research/raw/m077-story-explain-inputs.json`, `research/raw/m076-story-gap-inputs.json`, `research/raw/m059-record-shapes.json`, `research/raw/m055-record-shapes.json`, `research/raw/m080-verdict-claims.json` and `research/raw/m081-defer-payload-cost-inputs.json` are written by other armed writers whose capture.head is not the landing head and whose capture contract is unpinned, so this task declares their reader suites `scripts/defer-payload-unchanged.test.mjs`, `scripts/defer-payload-cost-inputs.test.mjs` and `scripts/defer-payload-record-shape.test.mjs` instead and touches no record. Landed paths: `scripts/m081-verdict-claims.test.mjs`, `research/raw/m081-verdict-claims.json`, `scripts/gate-integrity.test.mjs`, `scripts/tutor-answer.test.mjs` and `scripts/tutor-signals-shapes.test.mjs`; no product source, dependency, configuration, manifest or panel file is touched and `scripts/recordings.json` is left to T008.
