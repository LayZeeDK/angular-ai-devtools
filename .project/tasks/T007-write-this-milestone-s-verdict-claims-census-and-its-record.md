---
id: T007
title: Write this milestone's verdict-claims census and its record
wave: 7
status: done
deps: [T002, T003, T004, T005, T006]
agent: build_T007
base: a9cb625c3f900c704196175350040011bac9b217
worktree: null
task_branch: null
files:
  - scripts/m082-verdict-claims.test.mjs
  - research/raw/m082-verdict-claims.json
  - scripts/gate-integrity.test.mjs
  - scripts/tutor-answer.test.mjs
  - scripts/tutor-signals-shapes.test.mjs
  - scripts/verdict-claims-intent.mjs
  - scripts/capability-guidance-inputs.test.mjs
  - scripts/chunk-failure-claims.test.mjs
  - scripts/console-panel-record.test.mjs
  - scripts/defer-payload-cannot-tell.test.mjs
  - scripts/defer-payload-cost-inputs.test.mjs
  - apps/angular-ai-devtools/src/app/panel-demo.spec.ts
  - scripts/console-panel-render.test.mjs
  - scripts/defer-payload-cost.test.mjs
  - scripts/defer-payload-pane.test.mjs
  - scripts/defer-payload-record-shape.test.mjs
  - scripts/prompt-capability-guide.test.mjs
  - scripts/defer-payload-unchanged.test.mjs
  - scripts/showcase-panel-unchanged.test.mjs
  - scripts/ds-panel-unchanged.test.mjs
  - scripts/ds-story-inputs.test.mjs
  - scripts/ds-story-mutants.test.mjs
  - scripts/ds-tokens.test.mjs
  - scripts/gate-integrity-default-tasks.test.mjs
  - scripts/prompt-capability.test.mjs
  - scripts/m081-verdict-claims.test.mjs
  - scripts/recordings-manifest.test.mjs
  - scripts/copy-check.test.mjs
  - scripts/guard-record-shapes.test.mjs
  - scripts/guard-verdict-claims.test.mjs
  - scripts/head-record.test.mjs
  - scripts/m067-verdict-claims.test.mjs
  - scripts/showcase-stories-inputs.test.mjs
  - scripts/m068-verdict-claims.test.mjs
  - scripts/m069-verdict-claims.test.mjs
  - scripts/m072-verdict-claims.test.mjs
  - scripts/m073-verdict-claims.test.mjs
  - scripts/m074-verdict-claims.test.mjs
  - scripts/tutor-record-shapes.test.mjs
  - scripts/m075-verdict-claims.test.mjs
  - scripts/m076-verdict-claims.test.mjs
  - scripts/m077-verdict-claims.test.mjs
  - scripts/m078-verdict-claims.test.mjs
  - scripts/m079-verdict-claims.test.mjs
  - scripts/m080-verdict-claims.test.mjs
  - scripts/navigation-blocking.test.mjs
  - scripts/navigation-capture.test.mjs
  - scripts/outlet-record-shapes.test.mjs
  - scripts/outlet-verdict-claims.test.mjs
  - scripts/overlay-verdict-claims.test.mjs
  - scripts/performance-capture.test.mjs
  - scripts/prompt-capability-unchanged.test.mjs
  - scripts/stability-capture.test.mjs
  - scripts/story-explain-inputs.test.mjs
  - scripts/error-boundary-capture.test.mjs
  - scripts/story-explain-mutants.test.mjs
  - scripts/story-gap-inputs.test.mjs
  - scripts/story-gap-mutants.test.mjs
  - scripts/storybook-mutants.test.mjs
  - apps/angular-ai-devtools/src/app/story-explain.component.spec.ts
  - scripts/teardown-leak-shapes.test.mjs
  - scripts/token-baseline.test.mjs
  - scripts/story-explain.test.mjs
  - scripts/story-gap.test.mjs
  - scripts/teardown-leak.test.mjs
  - scripts/trigger-payoff-unchanged.test.mjs
  - scripts/trigger-payoff-inputs.test.mjs
  - scripts/trigger-payoff-record-shape.test.mjs
---

# T007 — Write this milestone's verdict-claims census and its record

## Context

Every milestone owes its own verdict-claims census and record, and the suites that resolve the claim
list for the milestone the state file's branch binds fail on a missing
`research/raw/m082-verdict-claims.json` rather than skipping. `scripts/m081-verdict-claims.test.mjs`
with `research/raw/m081-verdict-claims.json` is the shape to copy.

The census is not a summary of the plan. It rules one claim per criterion this intent declares (SC1,
SC2, SC3, SC4 and SC5), quotes each criterion character for character with the number of characters
quoted, reads each claim's edges from the intent's own five-column `## Edge coverage` table with the
detail cell verbatim (the twenty edges E1-E20, including the held-out E4 and E18 and the dismissed
edge E19 with its disposition cell as written), resolves each edge to the suite this plan's
`## Held-out checks` assigns through `scripts/verdict-claims-intent.mjs`, and re-opens every citation
it makes — file, line and the line's text — on every run. This milestone's plan writes its mapping in
both forms by design: two held-out rows (E4 and E18) in the table and eighteen bullets (E1-E3,
E5-E17, E19, E20) naming the task that owns each criterion and the suite that carries it — the
trigger-payoff suite scripts/trigger-payoff.test.mjs T002 landed for SC1, the record-shape suite
scripts/trigger-payoff-record-shape.test.mjs T003 landed for SC2, the cannot-tell suite
scripts/trigger-payoff-cannot-tell.test.mjs T004 landed for SC3, the pane suite
scripts/trigger-payoff-pane.test.mjs T005 landed for SC4 and the unchanged suite
scripts/trigger-payoff-unchanged.test.mjs T006 landed for SC5 — so a reader that counts rows of
both forms and a reader that reads only the table agree with the plan and the two tables disagree on
no row.

The two readers hold fields this record must carry: `scripts/guard-verdict-claims.test.mjs` requires
each claim's `citations` and `edges`, an existing `artefactPath` named inside its `artefact`, and a
`reading` of at least forty characters; `scripts/overlay-verdict-claims.test.mjs` requires
`milestone: 'M082'`, one claim per intent criterion quoting it verbatim, and a `not-required` ruling
whose reason is at least sixty characters and answers the charter's portal clause by name — no portal
route produces the facts this milestone proves, since the subject is one committed defer-block
observation record, one pure join, one panel surface and the panel's own counts, budget and record
manifest read node-side as text. The archive-path gate scans every suite under `scripts/` for
project-directory references, so this suite reaches the state file without writing such a literal,
the way M081's census reaches it through a dotted spelling.

## Approach

- Copy the shape and rules of `scripts/m081-verdict-claims.test.mjs`, not its content:
  `OWN_MILESTONE = 'M082'`, the literal `research/raw/m082-verdict-claims.json`, the arm
  `M082_CAPTURE=1`; stand down to one skipped suite naming the branch when the bound branch is
  another milestone, while the armed run refuses there.
- Derive the intent with `intentPathForMilestone` and the plan edge mapping with `planEdgeMapping`
  from `scripts/verdict-claims-intent.mjs`, and refuse a mapping that leaves an edge unmapped or that
  disagrees with the plan's `## Intent coverage` table — this milestone's two held-out rows and
  eighteen bullets must resolve all twenty edges E1-E20, and each edge's task must be the task the
  plan's coverage table assigns its criterion.
- Rule exactly one claim per criterion SC1, SC2, SC3, SC4 and SC5, each `criterionText` quoting the
  intent's own text character for character with `criterionCharacters` the length quoted,
  `ruling: 'not-required'` and a `reason` of at least sixty characters answering the charter's portal
  clause by name.
- Rule one edge claim per edge E1-E20 carrying the intent table's `edge`, `criterion`, `category`,
  `disposition` and `detail` cells verbatim (the dismissed E19 included, its disposition cell as
  written), a `suite` and `test` from the plan's mapping and this checkout, and `citations` with
  file, line, `lineText` and `holds`; open every citation on every run and assert the quoted line is
  the line it names; each claim row carries its own `citations` and `edges`, its `artefactPath` (a
  suite this checkout carries), an `artefact` string naming that path, a `reading` of at least forty
  characters, and `proves` commands.
- Pin the declaration count of each cited suite — `scripts/trigger-payoff.test.mjs`,
  `scripts/trigger-payoff-record-shape.test.mjs`, `scripts/trigger-payoff-cannot-tell.test.mjs`,
  `scripts/trigger-payoff-pane.test.mjs` and `scripts/trigger-payoff-unchanged.test.mjs` — so an
  emptied suite reddens here instead of passing vacuously; derive the counts at this head after
  T002-T006 landed the join, the record and the suites. When the census quotes a declaration or a
  record text in a string literal, quote it as a citation: the suites it quotes mask comments and
  string literals so a quotation is never read as a second declaration.
- `M082_CAPTURE=1 node --test scripts/m082-verdict-claims.test.mjs` re-derives, compares and writes
  `research/raw/m082-verdict-claims.json` only when a value moved; a second armed run moves no byte.
  The default run reads the record, asserts it is exactly what this head derives and that its own
  bytes did not move. The record carries `schema`, `milestone: 'M082'`, `quotes`, `ruling`,
  `evidence` (intent, plan with the held-out and coverage rows, edges, suites, and any cross-table
  disagreement), `claims`, `edgeClaims`, and a `capture` block with `command`
  (`M082_CAPTURE=1 node --test scripts/m082-verdict-claims.test.mjs`), `check`
  (`node --test scripts/m082-verdict-claims.test.mjs`), `head` from `git rev-parse HEAD`,
  `armedBy: 'M082_CAPTURE=1'`, and a `reading` holding the head to `capture.head` rather than HEAD.
  The write is one `writeFileSync` behind one armed gate and refuses a candidate that is not a fixed
  point of its own default pin.
- Append the suite's `SUITE_DIFF_REASONS` row to `scripts/gate-integrity.test.mjs` in this same
  task, after its last block so no cited line above moves. Do not edit `scripts/recordings.json`
  here: T008 lands the record's row and proves the manifest.
- Update the claim-list enumerators in this task and keep every earlier row: add M082's claim list to
  the self-held list in `scripts/tutor-answer.test.mjs` and to `LANDED_SINCE` in
  `scripts/tutor-signals-shapes.test.mjs`, then re-run `scripts/guard-verdict-claims.test.mjs`,
  `scripts/overlay-verdict-claims.test.mjs` and `scripts/navigation-blocking.test.mjs`, which resolve
  the claim list by the bound milestone and must be green on M082's record with no earlier assertion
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

1. `scripts/m082-verdict-claims.test.mjs` rules one claim per criterion SC1, SC2, SC3, SC4 and SC5
   quoting each intent criterion character for character with its character count, and one edge claim
   per edge E1-E20 carrying the intent table's five cells verbatim including the held-out edges E4
   and E18 and the dismissed edge E19 with its disposition cell as written; it rejects a reworded
   quote, a slid citation, a claim whose test its suite does not declare, and a plan mapping row
   deleted from an in-memory copy of the plan, naming the claim, field or edge that moved; it stands
   down on a branch that binds another milestone while its armed run refuses there.
2. Each claim row carries `citations` and `edges`; every citation is re-opened on every run and its
   quoted line sits on the line it names; each claim's `artefactPath` exists and its `artefact` names
   it; every suite the plan resolves an edge of the criterion to is among the claim's citations; each
   criterion's `not-required` reason is at least sixty characters and answers the charter's portal
   clause by name; each of the five cited suites is pinned to its declaration count at this head.
3. `research/raw/m082-verdict-claims.json` is written only by its `M082_CAPTURE=1` run: a second
   armed run moves no byte, the default run asserts the record is exactly what this head derives and
   that its own bytes did not move, and the record carries `milestone: 'M082'`, `claims`, `edgeClaims`
   for E1-E20, `evidence` with `evidence.plan.disagreements` the empty list, and the `capture` block
   with a `reading` holding its head to `capture.head` rather than HEAD. The suite can be imported
   without throwing on any branch and carries no project-directory path literal.
4. `scripts/gate-integrity.test.mjs` carries a `SUITE_DIFF_REASONS` row for the census suite in this
   same task, appended after its last block so no cited line above moves; `scripts/recordings.json`
   is not edited here — T008 lands the record's row and proves the manifest.
5. The claim-list enumerators name M082's claim list — `scripts/tutor-answer.test.mjs` and
   `scripts/tutor-signals-shapes.test.mjs` gain their rows — and the reader and enumerator suites
   `scripts/guard-verdict-claims.test.mjs`, `scripts/overlay-verdict-claims.test.mjs` and
   `scripts/navigation-blocking.test.mjs` are green at this head with no earlier assertion weakened
   and no expected count loosened.
6. The armed census writes the record from before absent (or moves it), a second armed run moves no
   byte, and the unarmed run is green; the record's `capture.head` is the head it was captured at
   and the census quotes the two held-out rows and eighteen bullets this plan writes with no
   disagreement against the coverage table.
7. The Verify runs the armed census, the five reader and enumerator suites, `npm run check` and ends
   with `npx prettier --check` on every touched file; the Log records the armed capture's before and
   after bytes and sha256, the head recorded, the derived criterion, edge and suite counts, and the
   declaration count pinned for each cited suite, and the placeholder Log line names no path.
8. No product source, dependency, configuration, manifest or panel file is touched by this task.

## Verify

```bash
M082_CAPTURE=1 node --test scripts/m082-verdict-claims.test.mjs && node --test scripts/guard-verdict-claims.test.mjs scripts/overlay-verdict-claims.test.mjs scripts/tutor-answer.test.mjs scripts/tutor-signals-shapes.test.mjs scripts/navigation-blocking.test.mjs && npm run check && npx prettier --check scripts/m082-verdict-claims.test.mjs research/raw/m082-verdict-claims.json scripts/gate-integrity.test.mjs scripts/tutor-answer.test.mjs scripts/tutor-signals-shapes.test.mjs
```

## Log

- pending — sliced by the planner at M082's plan gate. This Log records the armed capture's bytes and sha256 before and after, the head it recorded, the five criterion claims and twenty edge claims it derived, the suites the plan mapping resolved and the declaration count each was pinned to, and that every reader and enumerator suite passed.
- 2026-12-17: task reset to pending — plan-files names the head-pinned records research/raw/m078-ds-story-inputs.json, m077-story-explain-inputs.json, m076-story-gap-inputs.json, m059-record-shapes.json and m055-record-shapes.json whose capture.head is not this landing head; declare their reader suite scripts/trigger-payoff-unchanged.test.mjs instead of the records
- 2026-12-17: task reset to pending — plan-files names the head-pinned records research/raw/m081-verdict-claims.json and research/raw/m082-trigger-payoff-inputs.json whose capture.head is not this landing head; declare the reader suite scripts/trigger-payoff-inputs.test.mjs instead of the records
- 2026-12-17: task reset to pending — plan-files names the head-pinned record research/raw/m082-trigger-payoff-inputs.json whose capture.head is not this landing head; declare its reader suite scripts/trigger-payoff-record-shape.test.mjs instead of the record
- T007 landed the M082 verdict-claims census and its record: `scripts/m082-verdict-claims.test.mjs` derives one claim per criterion SC1-SC5 (criterionCharacters 674, 793, 674, 1278 and 1111) and one edge claim per edge E1-E20 from the intent text, the plan held-out mapping (two held-out rows E4 and E18 and eighteen bullets E1-E3, E5-E17, E19 and E20; 20 rows written and resolved) and five cited suites pinned to their declaration counts (scripts/trigger-payoff.test.mjs 29, scripts/trigger-payoff-record-shape.test.mjs 13, scripts/trigger-payoff-cannot-tell.test.mjs 16, scripts/trigger-payoff-pane.test.mjs 10 and scripts/trigger-payoff-unchanged.test.mjs 20); edge suites resolved E1-E3 and E20 to scripts/trigger-payoff.test.mjs, E4-E8 to scripts/trigger-payoff-record-shape.test.mjs, E9-E12 to scripts/trigger-payoff-cannot-tell.test.mjs, E13, E14 and E19 to scripts/trigger-payoff-pane.test.mjs and E15-E18 to scripts/trigger-payoff-unchanged.test.mjs; the armed capture at head 52d76cc415df9864361aeba0714826c401006a85 wrote `research/raw/m082-verdict-claims.json` from absent (before absent, after 144531 bytes, sha256 9d7b33a8d990e255aa268b33e67d16e175a85f52c27e41052c5ddc40a3600e45) and a second armed run moved no byte; the unarmed run left the record at the same 144531 bytes and sha256 9d7b33a8d990e255aa268b33e67d16e175a85f52c27e41052c5ddc40a3600e45 and passed 16 tests while the armed run passed 17; the mutants reddened the census naming the claim, field or edge and were restored byte-identically (scripts/m082-verdict-claims.test.mjs sha256 d61fc5eb405346adb0d99026adafb2410cd5d39d0e6cf9d4d268e0bf9ff0df67 unchanged before and after; scripts/verdict-claims-intent.mjs sha256 737ce417fa916393ecacad35d39f78cf2377678074524228ee09565cfbf77712 unchanged before and after); every reader and enumerator suite passed on the M082 record (scripts/guard-verdict-claims.test.mjs 9 tests, scripts/overlay-verdict-claims.test.mjs 10, scripts/tutor-answer.test.mjs 15, scripts/tutor-signals-shapes.test.mjs 23 and scripts/navigation-blocking.test.mjs 27; 84 tests passed) and the cited suites passed (scripts/trigger-payoff.test.mjs 28, scripts/trigger-payoff-record-shape.test.mjs 13, scripts/trigger-payoff-cannot-tell.test.mjs 16, scripts/trigger-payoff-pane.test.mjs 10 and scripts/trigger-payoff-unchanged.test.mjs 20); plan-files named the head-pinned records research/raw/m078-ds-story-inputs.json, research/raw/m077-story-explain-inputs.json, research/raw/m076-story-gap-inputs.json, research/raw/m059-record-shapes.json, research/raw/m055-record-shapes.json, research/raw/m081-verdict-claims.json and research/raw/m082-trigger-payoff-inputs.json whose capture.head is not this landing head, so their reader suites scripts/trigger-payoff-unchanged.test.mjs, scripts/trigger-payoff-inputs.test.mjs and scripts/trigger-payoff-record-shape.test.mjs were declared in place of the records; `scripts/gate-integrity.test.mjs` carries the appended SUITE_DIFF_REASONS row for the census suite, scripts/recordings.json was not edited, the claim-list enumerators in `scripts/tutor-answer.test.mjs` and `scripts/tutor-signals-shapes.test.mjs` name the M082 claim list, and no product source, dependency, configuration, manifest or panel file was touched by this task.
- Landed paths: `scripts/m082-verdict-claims.test.mjs`, `research/raw/m082-verdict-claims.json`, `scripts/gate-integrity.test.mjs`, `scripts/tutor-answer.test.mjs`, `scripts/tutor-signals-shapes.test.mjs`, `scripts/verdict-claims-intent.mjs`, `scripts/capability-guidance-inputs.test.mjs`, `scripts/chunk-failure-claims.test.mjs`, `scripts/console-panel-record.test.mjs`, `scripts/defer-payload-cannot-tell.test.mjs`, `scripts/defer-payload-cost-inputs.test.mjs`, `apps/angular-ai-devtools/src/app/panel-demo.spec.ts`, `scripts/console-panel-render.test.mjs`, `scripts/defer-payload-cost.test.mjs`, `scripts/defer-payload-pane.test.mjs`, `scripts/defer-payload-record-shape.test.mjs`, `scripts/prompt-capability-guide.test.mjs`, `scripts/defer-payload-unchanged.test.mjs`, `scripts/showcase-panel-unchanged.test.mjs`, `scripts/ds-panel-unchanged.test.mjs`, `scripts/ds-story-inputs.test.mjs`, `scripts/ds-story-mutants.test.mjs`, `scripts/ds-tokens.test.mjs`, `scripts/gate-integrity-default-tasks.test.mjs`, `scripts/prompt-capability.test.mjs`, `scripts/m081-verdict-claims.test.mjs`, `scripts/recordings-manifest.test.mjs`, `scripts/copy-check.test.mjs`, `scripts/guard-record-shapes.test.mjs`, `scripts/guard-verdict-claims.test.mjs`, `scripts/head-record.test.mjs`, `scripts/m067-verdict-claims.test.mjs`, `scripts/showcase-stories-inputs.test.mjs`, `scripts/m068-verdict-claims.test.mjs`, `scripts/m069-verdict-claims.test.mjs`, `scripts/m072-verdict-claims.test.mjs`, `scripts/m073-verdict-claims.test.mjs`, `scripts/m074-verdict-claims.test.mjs`, `scripts/tutor-record-shapes.test.mjs`, `scripts/m075-verdict-claims.test.mjs`, `scripts/m076-verdict-claims.test.mjs`, `scripts/m077-verdict-claims.test.mjs`, `scripts/m078-verdict-claims.test.mjs`, `scripts/m079-verdict-claims.test.mjs`, `scripts/m080-verdict-claims.test.mjs`, `scripts/navigation-blocking.test.mjs`, `scripts/navigation-capture.test.mjs`, `scripts/outlet-record-shapes.test.mjs`, `scripts/outlet-verdict-claims.test.mjs`, `scripts/overlay-verdict-claims.test.mjs`, `scripts/performance-capture.test.mjs`, `scripts/prompt-capability-unchanged.test.mjs`, `scripts/stability-capture.test.mjs`, `scripts/story-explain-inputs.test.mjs`, `scripts/error-boundary-capture.test.mjs`, `scripts/story-explain-mutants.test.mjs`, `scripts/story-gap-inputs.test.mjs`, `scripts/story-gap-mutants.test.mjs`, `scripts/storybook-mutants.test.mjs`, `apps/angular-ai-devtools/src/app/story-explain.component.spec.ts`, `scripts/teardown-leak-shapes.test.mjs`, `scripts/token-baseline.test.mjs`, `scripts/story-explain.test.mjs`, `scripts/story-gap.test.mjs`, `scripts/teardown-leak.test.mjs`, `scripts/trigger-payoff-unchanged.test.mjs`, `scripts/trigger-payoff-inputs.test.mjs`, `scripts/trigger-payoff-record-shape.test.mjs` — each is read from this tree, ready.
