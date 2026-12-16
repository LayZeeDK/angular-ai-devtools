---
id: T007
title: Write this milestone's verdict-claims census and its record
wave: 7
status: done
deps: [T005, T006]
agent: build_T007
base: 8630bf6f45eaaf2e965340d18c2e6e7b8c134a66
worktree: null
task_branch: null
files:
  - scripts/m079-verdict-claims.test.mjs
  - research/raw/m079-verdict-claims.json
  - scripts/tutor-answer.test.mjs
  - scripts/tutor-signals-shapes.test.mjs
  - scripts/gate-integrity.test.mjs
  - scripts/ds-panel-unchanged.test.mjs
  - scripts/ds-story-inputs.test.mjs
  - scripts/ds-story-mutants.test.mjs
  - scripts/ds-tokens.test.mjs
  - scripts/gate-integrity-default-tasks.test.mjs
  - scripts/guard-record-shapes.test.mjs
  - scripts/guard-verdict-claims.test.mjs
  - scripts/head-record.test.mjs
  - scripts/m069-verdict-claims.test.mjs
  - scripts/m078-verdict-claims.test.mjs
  - scripts/m067-verdict-claims.test.mjs
  - scripts/m068-verdict-claims.test.mjs
  - scripts/m072-verdict-claims.test.mjs
  - scripts/m073-verdict-claims.test.mjs
  - scripts/m074-verdict-claims.test.mjs
  - scripts/copy-check.test.mjs
  - scripts/m075-verdict-claims.test.mjs
  - scripts/m076-verdict-claims.test.mjs
  - scripts/m077-verdict-claims.test.mjs
  - scripts/navigation-blocking.test.mjs
  - scripts/chunk-failure-claims.test.mjs
  - scripts/outlet-record-shapes.test.mjs
  - scripts/outlet-verdict-claims.test.mjs
  - scripts/recordings-manifest.test.mjs
  - scripts/story-explain-inputs.test.mjs
  - apps/angular-ai-devtools/src/app/story-explain.component.spec.ts
  - scripts/story-explain-mutants.test.mjs
  - scripts/story-explain.test.mjs
  - scripts/story-gap-inputs.test.mjs
  - scripts/story-gap-mutants.test.mjs
  - apps/angular-ai-devtools/src/app/panel-demo.spec.ts
  - scripts/story-gap.test.mjs
  - scripts/storybook-mutants.test.mjs
  - scripts/teardown-leak-shapes.test.mjs
  - scripts/token-baseline.test.mjs
  - scripts/tutor-record-shapes.test.mjs
  - scripts/teardown-leak.test.mjs
  - research/raw/m078-ds-story-inputs.json
  - research/raw/m079-capability-guidance-inputs.json
---

# T007 — Write this milestone's verdict-claims census and its record

## Context

Every milestone owes its own verdict-claims census and record, and the suites that resolve the claim
list for the milestone the state file's branch binds fail on a missing
`research/raw/m079-verdict-claims.json` rather than skipping. `scripts/m078-verdict-claims.test.mjs`
with `research/raw/m078-verdict-claims.json` is the shape to copy.

The census is not a summary of the plan. It rules one claim per criterion this intent declares
(SC1, SC2, SC3, SC4 and SC5), quotes each criterion character for character with the number of
characters quoted, reads each claim's edges from the intent's own five-column `## Edge coverage`
table with the detail cell verbatim (the dismissed concurrency edge E15 included, its disposition
cell as written), resolves each edge to the suite this plan's `## Held-out checks` assigns through
`scripts/verdict-claims-intent.mjs`, and re-opens every citation it makes — file, line and the
line's text — on every run. This milestone's plan writes its mapping in both forms by design: two
held-out rows (E5 and E17) in the table and nineteen bullets (E1-E4, E6-E16, E18-E21), each mapping
an edge to the task that owns its criterion and the suite that carries it — the capability-state
suite T002 landed for SC1, the guide suite T003 landed for SC2, the absent-behaviour suite and its
component spec T004 landed for SC3, the ready and mid-session suite and its component spec T005
landed for SC4, and the unchanged-panel suite T006 landed for SC5, with the mutants cited beside
them — so a reader that counts rows of both forms and a reader that reads only the table agree with
the plan and the two tables disagree on no row.

The two readers hold fields this record must carry: `scripts/guard-verdict-claims.test.mjs`
requires each claim's `citations` and `edges`, an existing `artefactPath` named inside its
`artefact`, and a `reading` of at least forty characters; `scripts/overlay-verdict-claims.test.mjs`
requires `milestone: 'M079'`, one claim per intent criterion quoting it verbatim, and a
`not-required` ruling whose reason is at least sixty characters and answers the charter's portal
clause by name — no portal route produces the facts this milestone proves, since the subject is two
committed pure panel modules, one cited guide data file, one panel component, seven shipped surface
components, the service and one panel budget read node-side as text and driven through component
specs with substituted capability observations. The archive-path gate scans every suite under
`scripts/` for project-directory references, so this suite reaches the state file without writing
such a literal, the way M073's through M078's censuses reach it through a dotted spelling.

## Approach

- Copy the shape and rules of `scripts/m078-verdict-claims.test.mjs`, not its content:
  `OWN_MILESTONE = 'M079'`, the literal `research/raw/m079-verdict-claims.json`, the arm
  `M079_CAPTURE=1`; stand down to one skipped suite naming the branch when the bound branch is
  another milestone, while the armed run refuses there.
- Derive the intent with `intentPathForMilestone` and the plan edge mapping with `planEdgeMapping`
  from `scripts/verdict-claims-intent.mjs`, and refuse a mapping that leaves an edge unmapped or that
  disagrees with the plan's `## Intent coverage` table — this milestone's two held-out rows and
  nineteen bullets must resolve all twenty-one edges E1-E21, and each edge's task must be the task
  the plan's coverage table assigns its criterion.
- Rule exactly one claim per criterion SC1, SC2, SC3, SC4 and SC5, each `criterionText` quoting the
  intent's own text character for character with `criterionCharacters` the length quoted,
  `ruling: 'not-required'` and a `reason` of at least sixty characters answering the charter's
  portal clause by name.
- Rule one edge claim per edge E1-E21 carrying the intent table's `edge`, `criterion`, `category`,
  `disposition` and `detail` cells verbatim (the dismissed E15 included, its disposition cell as
  written), a `suite` and `test` from the plan's mapping and this checkout, and `citations` with
  file, line, `lineText` and `holds`; open every citation on every run and assert the quoted line is
  the line it names; each claim row carries its own `citations` and `edges`, its `artefactPath` (a
  suite this checkout carries), an `artefact` string naming that path, a `reading` of at least forty
  characters, and `proves` commands.
- Pin the declaration count of each cited suite — `scripts/prompt-capability.test.mjs`,
  `scripts/prompt-capability-guide.test.mjs`, `scripts/prompt-capability-absent.test.mjs`,
  `apps/angular-ai-devtools/src/app/prompt-capability-absent.spec.ts`,
  `scripts/prompt-capability-ready.test.mjs`,
  `apps/angular-ai-devtools/src/app/prompt-capability-ready.spec.ts` and
  `scripts/prompt-capability-unchanged.test.mjs` — so an emptied suite reddens here instead of
  passing vacuously; derive the counts at this head after T002-T006 landed the modules, the guide,
  the component and the surfaces. When the census quotes a declaration text in a string literal,
  quote it as a citation: the suites it quotes handle comments and string literals so a quotation is
  never read as a second declaration.
- `M079_CAPTURE=1 node --test scripts/m079-verdict-claims.test.mjs` re-derives, compares and writes
  `research/raw/m079-verdict-claims.json` only when a value moved; a second armed run moves no byte.
  The default run reads the record, asserts it is exactly what this head derives and that its own
  bytes did not move. The record carries `schema`, `milestone: 'M079'`, `quotes`, `ruling`,
  `evidence` (intent, plan with the held-out and coverage rows, edges, suites, and any cross-table
  disagreement), `claims`, `edgeClaims`, and a `capture` block with `command`
  (`M079_CAPTURE=1 node --test scripts/m079-verdict-claims.test.mjs`), `check`
  (`node --test scripts/m079-verdict-claims.test.mjs`), `head` from `git rev-parse HEAD`,
  `armedBy: 'M079_CAPTURE=1'`, and a `reading` holding the head to `capture.head` rather than HEAD.
  The write is one `writeFileSync` behind one armed gate and refuses a candidate that is not a fixed
  point of its own default pin.
- Append the suite's `SUITE_DIFF_REASONS` row to `scripts/gate-integrity.test.mjs` in this same task,
  after its last block so no cited line above moves. Do not edit `scripts/recordings.json` here: T008
  lands the record's row and proves the manifest.
- Update the claim-list enumerators in this task and keep every earlier row: add M079's claim list to
  the self-held list in `scripts/tutor-answer.test.mjs` and to `LANDED_SINCE` in
  `scripts/tutor-signals-shapes.test.mjs`, then re-run `scripts/guard-verdict-claims.test.mjs`,
  `scripts/overlay-verdict-claims.test.mjs` and `scripts/navigation-blocking.test.mjs`, which resolve
  the claim list by the bound milestone and must be green on M079's record with no earlier assertion
  weakened and no expected count loosened.
- No product source, dependency or panel file is touched; the census writes one record under
  `research/raw/` and nothing else.

- Every suite the pinned-file closure names on a file this task changes is declared here and re-run
  where its assertion moves, so a landing cannot red a suite it did not declare; no earlier assertion
  is weakened and no expected count is loosened.

## Interface contract

None

## Intent coverage

- None

## Acceptance criteria

1. `scripts/m079-verdict-claims.test.mjs` rules one claim per criterion SC1, SC2, SC3, SC4 and SC5
   quoting each intent criterion character for character with its character count, and one edge claim
   per edge E1-E21 carrying the intent table's five cells verbatim including the dismissed
   concurrency edge E15 with its disposition cell as written; it rejects a reworded quote, a slid
   citation, a claim whose test its suite does not declare, and a plan mapping row deleted from an
   in-memory copy of the plan, naming the claim, field or edge that moved; it stands down on a
   branch that binds another milestone while its armed run refuses there.
2. Each claim row carries `citations` and `edges`; every citation is re-opened on every run and its
   quoted line sits on the line it names; each claim's `artefactPath` exists and its `artefact` names
   it; every suite the plan resolves an edge of the criterion to is among the claim's citations;
   each criterion's `not-required` reason is at least sixty characters and answers the charter's
   portal clause by name; each cited suite is pinned to its declaration count at this head.
3. `research/raw/m079-verdict-claims.json` is written only by its `M079_CAPTURE=1` run: a second
   armed run moves no byte, the default run asserts the record is exactly what this head derives and
   that its own bytes did not move, and the record carries `milestone: 'M079'`, `claims`, `edgeClaims`
   for E1-E21, `evidence` with `evidence.plan.disagreements` the empty list, and the `capture` block
   with a `reading` holding its head to `capture.head` rather than HEAD. The suite can be imported
   without throwing on any branch and carries no project-directory path literal.
4. `scripts/gate-integrity.test.mjs` carries a `SUITE_DIFF_REASONS` row for the census suite in this
   same task, appended after its last block so no cited line above moves; `scripts/recordings.json`
   is not edited here — T008 lands the record's row and proves the manifest.
5. The claim-list enumerators name M079's claim list — `scripts/tutor-answer.test.mjs` and
   `scripts/tutor-signals-shapes.test.mjs` gain their rows — and the reader and enumerator suites
   `scripts/guard-verdict-claims.test.mjs`, `scripts/overlay-verdict-claims.test.mjs` and
   `scripts/navigation-blocking.test.mjs` are green at this head with no earlier assertion weakened
   and no expected count loosened.
6. The Verify runs the armed census, the five reader and enumerator suites, `npm run check` and
   `npx prettier --check` on every touched file; the Log records the armed capture's before and after
   bytes and sha256, the head recorded, the derived criterion, edge and suite counts, and the
   declaration count pinned for each cited suite.

## Verify

```bash
M079_CAPTURE=1 node --test scripts/m079-verdict-claims.test.mjs && node --test scripts/guard-verdict-claims.test.mjs scripts/overlay-verdict-claims.test.mjs scripts/tutor-answer.test.mjs scripts/tutor-signals-shapes.test.mjs scripts/navigation-blocking.test.mjs && npm run check && npx prettier --check scripts/m079-verdict-claims.test.mjs research/raw/m079-verdict-claims.json scripts/gate-integrity.test.mjs scripts/tutor-answer.test.mjs scripts/tutor-signals-shapes.test.mjs
```

## Log

- pending — sliced by the planner at M079's plan gate. This Log records the armed capture's bytes and sha256 before and after, the head it recorded, the five criterion claims and twenty-one edge claims it derived, the suites the plan mapping resolved and the declaration counts each was pinned to, and that every reader and enumerator suite passed.
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/ds-panel-unchanged.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/ds-story-inputs.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/ds-story-mutants.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/ds-tokens.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/gate-integrity-default-tasks.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/guard-record-shapes.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/guard-verdict-claims.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/head-record.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/m069-verdict-claims.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/m078-verdict-claims.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare research/raw/m063-record-shapes.json
- 2026-12-16: task reset to pending — pinned-file closure: declare research/raw/m078-verdict-claims.json
- 2026-12-16: task reset to pending — pinned-file closure: declare research/raw/m055-record-shapes.json
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/m067-verdict-claims.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/m068-verdict-claims.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/m072-verdict-claims.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/m073-verdict-claims.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/m074-verdict-claims.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/copy-check.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/m075-verdict-claims.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/m076-verdict-claims.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/m077-verdict-claims.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/navigation-blocking.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare research/raw/m076-verdict-claims.json
- 2026-12-16: task reset to pending — pinned-file closure: declare research/raw/m077-verdict-claims.json
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/chunk-failure-claims.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/outlet-record-shapes.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/outlet-verdict-claims.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/recordings-manifest.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/story-explain-inputs.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare research/raw/m077-story-explain-inputs.json
- 2026-12-16: task reset to pending — pinned-file closure: declare apps/angular-ai-devtools/src/app/story-explain.component.spec.ts
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/story-explain-mutants.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/story-explain.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/story-gap-inputs.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/story-gap-mutants.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare research/raw/m076-story-gap-inputs.json
- 2026-12-16: task reset to pending — pinned-file closure: declare apps/angular-ai-devtools/src/app/panel-demo.spec.ts
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/story-gap.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/storybook-mutants.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/teardown-leak-shapes.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/token-baseline.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/tutor-record-shapes.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare research/raw/m059-record-shapes.json
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/teardown-leak.test.mjs
- 2026-12-16: task reset to pending — plan-files closure: drop forced record research/raw/m055-record-shapes.json and declare its readers
- 2026-12-16: task reset to pending — plan-files closure: drop forced record research/raw/m059-record-shapes.json and declare its readers
- 2026-12-16: task reset to pending — plan-files closure: drop forced record research/raw/m063-record-shapes.json and declare its readers
- 2026-12-16: task reset to pending — plan-files closure: drop forced record research/raw/m076-story-gap-inputs.json and declare its readers
- 2026-12-16: task reset to pending — plan-files closure: drop forced record research/raw/m076-verdict-claims.json and declare its readers
- 2026-12-16: task reset to pending — plan-files closure: drop forced record research/raw/m077-story-explain-inputs.json and declare its readers
- 2026-12-16: task reset to pending — plan-files closure: drop forced record research/raw/m077-verdict-claims.json and declare its readers
- 2026-12-16: task reset to pending — plan-files closure: drop forced record research/raw/m078-verdict-claims.json and declare its readers
- 2026-12-16: task reset to pending — pinned-file closure: declare research/raw/m078-ds-story-inputs.json
- 2026-12-16: task reset to pending — pinned-file closure: declare research/raw/m079-capability-guidance-inputs.json
- 2026-12-16: T007 landed the M079 verdict-claims census and its record. Armed capture `M079_CAPTURE=1 node --test scripts/m079-verdict-claims.test.mjs` wrote `research/raw/m079-verdict-claims.json` from before absent to after 181266 bytes sha256 4552a16b84a83e02f716a8e294c98270f244e7c237c8c1ad3a3a3e04e3381c5a at head 30d770c6923f7170f63bd844e756ad3b4351744b, and a second armed run wrote nothing with the same 181266 bytes and sha256 before and after; the record derives 5 criteria SC1-SC5 (criterionCharacters 1643, 1645, 2015, 1282, 2001), 21 edge claims E1-E21 from the intent five-column table (the dismissed concurrency edge E15 included, its disposition cell as written), 21 plan rows from the two-row table of E5 and E17 and nineteen bullets of E1-E4, E6-E16, E18-E21, 5 coverage rows and evidence.plan.disagreements []; the seven cited suites are pinned to 27 (`scripts/prompt-capability.test.mjs`), 18 (`scripts/prompt-capability-guide.test.mjs`), 13 (`scripts/prompt-capability-absent.test.mjs`), 14 (`apps/angular-ai-devtools/src/app/prompt-capability-absent.spec.ts`), 13 (`scripts/prompt-capability-ready.test.mjs`), 8 (`apps/angular-ai-devtools/src/app/prompt-capability-ready.spec.ts`) and 15 (`scripts/prompt-capability-unchanged.test.mjs`) test declarations. `scripts/m079-verdict-claims.test.mjs` carries 17 tests and reddens on a planted record mutant (evidence.plan.disagreements tampered to 1 row against the 0 derived, 16 tests run, 13 pass, 3 fail) with the restored record byte-identical at the same sha256, and its in-memory mutants redden naming the claim, field or edge moved (citation one line off and the plan E13 row deleted from a scratch plan). `scripts/gate-integrity.test.mjs` carries the SUITE_DIFF_REASONS row for `scripts/m079-verdict-claims.test.mjs` appended after its last block with no cited line above moved; `scripts/tutor-answer.test.mjs` adds M079 to the self-held list and `scripts/tutor-signals-shapes.test.mjs` adds M079 to LANDED_SINCE. Verify ran the literal T007 command: census 17 tests pass 17 fail 0, the five reader and enumerator suites 84 tests pass 84 fail 0, `npm run check` green (archive-paths clean, fix-record clean, prettier --check . green) and `npx prettier --check` green on every touched file including `research/raw/m079-verdict-claims.json`; no product source, dependency, panel file or other record was touched and no panel rebuild ran.
- Landed paths: `scripts/m079-verdict-claims.test.mjs`, `research/raw/m079-verdict-claims.json`, `scripts/tutor-answer.test.mjs`, `scripts/tutor-signals-shapes.test.mjs`, `scripts/gate-integrity.test.mjs`, `scripts/ds-panel-unchanged.test.mjs`, `scripts/ds-story-inputs.test.mjs`, `scripts/ds-story-mutants.test.mjs`, `scripts/ds-tokens.test.mjs`, `scripts/gate-integrity-default-tasks.test.mjs`, `scripts/guard-record-shapes.test.mjs`, `scripts/guard-verdict-claims.test.mjs`, `scripts/head-record.test.mjs`, `scripts/m069-verdict-claims.test.mjs`, `scripts/m078-verdict-claims.test.mjs`, `scripts/m067-verdict-claims.test.mjs`, `scripts/m068-verdict-claims.test.mjs`, `scripts/m072-verdict-claims.test.mjs`, `scripts/m073-verdict-claims.test.mjs`, `scripts/m074-verdict-claims.test.mjs`, `scripts/copy-check.test.mjs`, `scripts/m075-verdict-claims.test.mjs`, `scripts/m076-verdict-claims.test.mjs`, `scripts/m077-verdict-claims.test.mjs`, `scripts/navigation-blocking.test.mjs`, `scripts/chunk-failure-claims.test.mjs`, `scripts/outlet-record-shapes.test.mjs`, `scripts/outlet-verdict-claims.test.mjs`, `scripts/recordings-manifest.test.mjs`, `scripts/story-explain-inputs.test.mjs`, `apps/angular-ai-devtools/src/app/story-explain.component.spec.ts`, `scripts/story-explain-mutants.test.mjs`, `scripts/story-explain.test.mjs`, `scripts/story-gap-inputs.test.mjs`, `scripts/story-gap-mutants.test.mjs`, `apps/angular-ai-devtools/src/app/panel-demo.spec.ts`, `scripts/story-gap.test.mjs`, `scripts/storybook-mutants.test.mjs`, `scripts/teardown-leak-shapes.test.mjs`, `scripts/token-baseline.test.mjs`, `scripts/tutor-record-shapes.test.mjs`, `scripts/teardown-leak.test.mjs`, `research/raw/m078-ds-story-inputs.json`, `research/raw/m079-capability-guidance-inputs.json` — each is read from this tree, ready.
