---
id: T007
title: Write this milestone's verdict-claims census and its record
wave: 7
status: done
deps: [T003, T004, T006]
agent: build_T007
base: 8a891d44fee3a865f1f87a9f758aa780dd5e5b20
worktree: null
task_branch: null
files:
  - scripts/m080-verdict-claims.test.mjs
  - research/raw/m080-verdict-claims.json
  - scripts/gate-integrity.test.mjs
  - scripts/tutor-answer.test.mjs
  - scripts/tutor-signals-shapes.test.mjs
  - scripts/capability-guidance-inputs.test.mjs
  - scripts/ds-panel-unchanged.test.mjs
  - scripts/ds-story-inputs.test.mjs
  - scripts/ds-story-mutants.test.mjs
  - scripts/ds-tokens.test.mjs
  - scripts/prompt-capability-guide.test.mjs
  - scripts/prompt-capability.test.mjs
  - scripts/gate-integrity-default-tasks.test.mjs
  - scripts/guard-record-shapes.test.mjs
  - scripts/guard-verdict-claims.test.mjs
  - scripts/head-record.test.mjs
  - scripts/m069-verdict-claims.test.mjs
  - scripts/tutor-record-shapes.test.mjs
  - scripts/recordings-manifest.test.mjs
  - scripts/m067-verdict-claims.test.mjs
  - scripts/m068-verdict-claims.test.mjs
  - scripts/m072-verdict-claims.test.mjs
  - scripts/m073-verdict-claims.test.mjs
  - scripts/m074-verdict-claims.test.mjs
  - scripts/chunk-failure-claims.test.mjs
  - scripts/copy-check.test.mjs
  - scripts/m075-verdict-claims.test.mjs
  - scripts/m076-verdict-claims.test.mjs
  - scripts/m077-verdict-claims.test.mjs
  - scripts/m078-verdict-claims.test.mjs
  - scripts/m079-verdict-claims.test.mjs
  - scripts/navigation-blocking.test.mjs
  - scripts/outlet-record-shapes.test.mjs
  - scripts/outlet-verdict-claims.test.mjs
  - scripts/prompt-capability-unchanged.test.mjs
  - scripts/story-explain-inputs.test.mjs
  - scripts/story-explain-mutants.test.mjs
  - scripts/story-gap-inputs.test.mjs
  - scripts/story-gap-mutants.test.mjs
  - apps/angular-ai-devtools/src/app/story-explain.component.spec.ts
  - scripts/story-explain.test.mjs
  - apps/angular-ai-devtools/src/app/panel-demo.spec.ts
  - scripts/story-gap.test.mjs
  - scripts/storybook-mutants.test.mjs
  - scripts/teardown-leak-shapes.test.mjs
  - scripts/token-baseline.test.mjs
  - scripts/teardown-leak.test.mjs
  - scripts/showcase-stories-inputs.test.mjs
  - scripts/showcase-panel-unchanged.test.mjs
---

# T007 — Write this milestone's verdict-claims census and its record

## Context

Every milestone owes its own verdict-claims census and record, and the suites that resolve the
claim list for the milestone the state file's branch binds fail on a missing
`research/raw/m080-verdict-claims.json` rather than skipping. `scripts/m079-verdict-claims.test.mjs`
with `research/raw/m079-verdict-claims.json` is the shape to copy.

The census is not a summary of the plan. It rules one claim per criterion this intent declares
(SC1, SC2, SC3, SC4 and SC5), quotes each criterion character for character with the number of
characters quoted, reads each claim's edges from the intent's own five-column `## Edge coverage`
table with the detail cell verbatim (the dismissed concurrency edge E14 included, its disposition
cell as written, beside the two held-out edges E5 and E10), resolves each edge to the suite this
plan's `## Held-out checks` assigns through `scripts/verdict-claims-intent.mjs`, and re-opens every
citation it makes — file, line and the line's text — on every run. This milestone's plan writes its
mapping in both forms by design: two held-out rows (E5 and E10) in the table and eighteen bullets
(E1-E4, E6-E9, E11-E20), each mapping an edge to the task that owns its criterion and the suite
that carries it — the showcase inventory suite T002 landed for SC1, the showcase data suite T003
landed for SC2, the test-chain suite T004 landed for SC3, the storybook suite T005 landed for SC4,
and the panel-unchanged suite T006 landed for SC5, with the mutants cited beside them — so a reader
that counts rows of both forms and a reader that reads only the table agree with the plan and the
two tables disagree on no row.

The two readers hold fields this record must carry: `scripts/guard-verdict-claims.test.mjs`
requires each claim's `citations` and `edges`, an existing `artefactPath` named inside its
`artefact`, and a `reading` of at least forty characters; `scripts/overlay-verdict-claims.test.mjs`
requires `milestone: 'M080'`, one claim per intent criterion quoting it verbatim, and a
`not-required` ruling whose reason is at least sixty characters and answers the charter's portal
clause by name — no portal route produces the facts this milestone proves, since the subject is one
committed showcase declaration, six committed `.stories.ts` files, the one Storybook configuration
pair and its one pin, and the panel's own counts, budget and extension reading node-side as text.
The archive-path gate scans every suite under `scripts/` for project-directory references, so this
suite reaches the state file without writing such a literal, the way M073's through M079's censuses
reach it through a dotted spelling.

## Approach

- Copy the shape and rules of `scripts/m079-verdict-claims.test.mjs`, not its content:
  `OWN_MILESTONE = 'M080'`, the literal `research/raw/m080-verdict-claims.json`, the arm
  `M080_CAPTURE=1`; stand down to one skipped suite naming the branch when the bound branch is
  another milestone, while the armed run refuses there.
- Derive the intent with `intentPathForMilestone` and the plan edge mapping with `planEdgeMapping`
  from `scripts/verdict-claims-intent.mjs`, and refuse a mapping that leaves an edge unmapped or that
  disagrees with the plan's `## Intent coverage` table — this milestone's two held-out rows and
  eighteen bullets must resolve all twenty edges E1-E20, and each edge's task must be the task the
  plan's coverage table assigns its criterion.
- Rule exactly one claim per criterion SC1, SC2, SC3, SC4 and SC5, each `criterionText` quoting the
  intent's own text character for character with `criterionCharacters` the length quoted,
  `ruling: 'not-required'` and a `reason` of at least sixty characters answering the charter's
  portal clause by name.
- Rule one edge claim per edge E1-E20 carrying the intent table's `edge`, `criterion`, `category`,
  `disposition` and `detail` cells verbatim (the dismissed E14 included, its disposition cell as
  written), a `suite` and `test` from the plan's mapping and this checkout, and `citations` with
  file, line, `lineText` and `holds`; open every citation on every run and assert the quoted line is
  the line it names; each claim row carries its own `citations` and `edges`, its `artefactPath` (a
  suite this checkout carries), an `artefact` string naming that path, a `reading` of at least forty
  characters, and `proves` commands.
- Pin the declaration count of each cited suite — `scripts/showcase-inventory.test.mjs`,
  `scripts/showcase-data.test.mjs`, `scripts/showcase-test-chain.test.mjs`,
  `scripts/showcase-storybook.test.mjs` and `scripts/showcase-panel-unchanged.test.mjs` — so an
  emptied suite reddens here instead of passing vacuously; derive the counts at this head after
  T002-T006 landed the declaration, the stories and the suites. When the census quotes a declaration
  or configuration text in a string literal, quote it as a citation: the suites it quotes mask
  comments and string literals so a quotation is never read as a second declaration or a second
  story glob list.
- `M080_CAPTURE=1 node --test scripts/m080-verdict-claims.test.mjs` re-derives, compares and writes
  `research/raw/m080-verdict-claims.json` only when a value moved; a second armed run moves no byte.
  The default run reads the record, asserts it is exactly what this head derives and that its own
  bytes did not move. The record carries `schema`, `milestone: 'M080'`, `quotes`, `ruling`,
  `evidence` (intent, plan with the held-out and coverage rows, edges, suites, and any cross-table
  disagreement), `claims`, `edgeClaims`, and a `capture` block with `command`
  (`M080_CAPTURE=1 node --test scripts/m080-verdict-claims.test.mjs`), `check`
  (`node --test scripts/m080-verdict-claims.test.mjs`), `head` from `git rev-parse HEAD`,
  `armedBy: 'M080_CAPTURE=1'`, and a `reading` holding the head to `capture.head` rather than HEAD.
  The write is one `writeFileSync` behind one armed gate and refuses a candidate that is not a fixed
  point of its own default pin.
- Append the suite's `SUITE_DIFF_REASONS` row to `scripts/gate-integrity.test.mjs` in this same task,
  after its last block so no cited line above moves. Do not edit `scripts/recordings.json` here: T008
  lands the record's row and proves the manifest.
- Update the claim-list enumerators in this task and keep every earlier row: add M080's claim list to
  the self-held list in `scripts/tutor-answer.test.mjs` and to `LANDED_SINCE` in
  `scripts/tutor-signals-shapes.test.mjs`, then re-run `scripts/guard-verdict-claims.test.mjs`,
  `scripts/overlay-verdict-claims.test.mjs` and `scripts/navigation-blocking.test.mjs`, which resolve
  the claim list by the bound milestone and must be green on M080's record with no earlier assertion
  weakened and no expected count loosened.
- No product source, story, dependency, configuration, manifest or panel file is touched; the census
  writes one record under `research/raw/` and nothing else.

- Every suite the pinned-file closure names on a file this task changes is declared here and re-run
  where its assertion moves, so a landing cannot red a suite it did not declare; no earlier assertion
  is weakened and no expected count is loosened.

## Interface contract

None

## Intent coverage

- None

## Acceptance criteria

1. `scripts/m080-verdict-claims.test.mjs` rules one claim per criterion SC1, SC2, SC3, SC4 and SC5
   quoting each intent criterion character for character with its character count, and one edge claim
   per edge E1-E20 carrying the intent table's five cells verbatim including the dismissed
   concurrency edge E14 with its disposition cell as written and the held-out edges E5 and E10; it
   rejects a reworded quote, a slid citation, a claim whose test its suite does not declare, and a
   plan mapping row deleted from an in-memory copy of the plan, naming the claim, field or edge that
   moved; it stands down on a branch that binds another milestone while its armed run refuses there.
2. Each claim row carries `citations` and `edges`; every citation is re-opened on every run and its
   quoted line sits on the line it names; each claim's `artefactPath` exists and its `artefact` names
   it; every suite the plan resolves an edge of the criterion to is among the claim's citations;
   each criterion's `not-required` reason is at least sixty characters and answers the charter's
   portal clause by name; each of the five cited suites is pinned to its declaration count at this
   head.
3. `research/raw/m080-verdict-claims.json` is written only by its `M080_CAPTURE=1` run: a second
   armed run moves no byte, the default run asserts the record is exactly what this head derives and
   that its own bytes did not move, and the record carries `milestone: 'M080'`, `claims`, `edgeClaims`
   for E1-E20, `evidence` with `evidence.plan.disagreements` the empty list, and the `capture` block
   with a `reading` holding its head to `capture.head` rather than HEAD. The suite can be imported
   without throwing on any branch and carries no project-directory path literal.
4. `scripts/gate-integrity.test.mjs` carries a `SUITE_DIFF_REASONS` row for the census suite in this
   same task, appended after its last block so no cited line above moves; `scripts/recordings.json`
   is not edited here — T008 lands the record's row and proves the manifest.
5. The claim-list enumerators name M080's claim list — `scripts/tutor-answer.test.mjs` and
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
M080_CAPTURE=1 node --test scripts/m080-verdict-claims.test.mjs && node --test scripts/guard-verdict-claims.test.mjs scripts/overlay-verdict-claims.test.mjs scripts/tutor-answer.test.mjs scripts/tutor-signals-shapes.test.mjs scripts/navigation-blocking.test.mjs && npm run check && npx prettier --check scripts/m080-verdict-claims.test.mjs research/raw/m080-verdict-claims.json scripts/gate-integrity.test.mjs scripts/tutor-answer.test.mjs scripts/tutor-signals-shapes.test.mjs
```

## Log

- pending — sliced by the planner at M080's plan gate. This Log records the armed capture's bytes and sha256 before and after, the head it recorded, the five criterion claims and twenty edge claims it derived, the suites the plan mapping resolved and the declaration count each was pinned to, and that every reader and enumerator suite passed.
- 2026-12-16: task reset to pending — plan-files named six head-pinned records undeclared by T007 (research/raw/m078-ds-story-inputs.json, m078-verdict-claims.json, m077-story-explain-inputs.json, m076-story-gap-inputs.json, m059-record-shapes.json and m055-record-shapes.json, written by armed writer suites T007 declares and read by scripts/showcase-stories-inputs.test.mjs) and land refuses a declared recording whose capture.head is not the landing head, so this task declares the one reader suite scripts/showcase-stories-inputs.test.mjs instead and exempts the six records in this Log, touching no record
- 2026-12-16: task reset to pending — plan-files named the head-pinned record research/raw/m080-showcase-stories-inputs.json undeclared by T007 (written by scripts/showcase-stories-inputs.test.mjs with M080_CAPTURE=1 and read by scripts/showcase-panel-unchanged.test.mjs) and land refuses a declared recording whose capture.head is not the landing head, so this task declares that reader suite scripts/showcase-panel-unchanged.test.mjs instead and exempts the record in this Log, touching no record
- M080 T007 landed the M080 verdict-claims census and its record. Armed capture `M080_CAPTURE=1 node --test scripts/m080-verdict-claims.test.mjs` wrote `research/raw/m080-verdict-claims.json` from before absent to after 160856 bytes sha256 2be44fba5e316f5fa4900d0a988378877671201ee29cc7c100bdd2044505ec8b at head 5dd77b7395e81a128daa545579d954a320f295a6, and a second armed run wrote nothing with the same 160856 bytes and sha256 before and after; the unarmed run passed 16 tests and left the same 160856 bytes and sha256, and the armed run passed 17 tests. The record derives 5 criteria SC1-SC5 (criterionCharacters 1597, 1784, 1349, 1484, 2162), 20 edge claims E1-E20 from the intent five-column table (the dismissed concurrency edge E14 included, its disposition cell as written, beside the held-out edges E5 and E10), 20 plan rows from the two-row table of E5 and E10 and eighteen bullets of E1-E4, E6-E9, E11-E20, 5 coverage rows and evidence.plan.disagreements []; the five cited suites are pinned to 16 (`scripts/showcase-inventory.test.mjs`), 11 (`scripts/showcase-data.test.mjs`), 14 (`scripts/showcase-test-chain.test.mjs`), 6 (`scripts/showcase-storybook.test.mjs`) and 14 (`scripts/showcase-panel-unchanged.test.mjs`) test declarations. `scripts/m080-verdict-claims.test.mjs` carries 16 unarmed and 17 armed tests and reddens on a planted record mutant (claims[0].criterionText reworded, mutated 160856-byte record sha256 c2d97539fd027bc4ce231b4c3d3036cb3f77015935263fabffd1d4c2dc4b5cf4: census 16 tests run, 12 pass, 4 fail naming claims[0].criterionText and SC1 must quote the intent character for character; guard 9 tests run, 6 pass, 3 fail; overlay 10 tests run, 9 pass, 1 fail; navigation-blocking 27 tests run, 25 pass, 2 fail) with the restored record byte-identical at the same 160856 bytes and sha256 2be44fba5e316f5fa4900d0a988378877671201ee29cc7c100bdd2044505ec8b, and its in-memory mutants redden naming the claim, field or edge moved (a citation one line off, a claim naming a test its suite does not declare, a claim dropping the suite its edge maps to, and the plan E13 row deleted from a scratch plan). `scripts/gate-integrity.test.mjs` carries the SUITE_DIFF_REASONS row for `scripts/m080-verdict-claims.test.mjs` appended after its last block with no cited line above moved; `scripts/tutor-answer.test.mjs` adds M080 to the self-held claim-list list and `scripts/tutor-signals-shapes.test.mjs` adds M080 to LANDED_SINCE and names `research/raw/m080-showcase-stories-inputs.json` in GRAPH_RECORDS_SINCE so the measurement record's two graph-bearing objects and one consumer/producer edge pair are counted beside the M057 recording rather than folded into it, keeping every earlier count pinned. Verify ran the literal T007 command: census 17 tests pass 17 fail 0, the five reader and enumerator suites 84 tests pass 84 fail 0 (guard 9, overlay 10, tutor-answer 15, tutor-signals-shapes 23, navigation-blocking 27), `npm run check` green and `npx prettier --check` green on every touched file including `research/raw/m080-verdict-claims.json`; the two declared reader suites `scripts/showcase-stories-inputs.test.mjs` and `scripts/showcase-panel-unchanged.test.mjs` were read and not changed, the exempted records were not touched, no product source, story, configuration, dependency, manifest or panel file was touched, nothing was installed and `extension/panel/index.html` was not rebuilt.
- Landed paths: `scripts/m080-verdict-claims.test.mjs`, `research/raw/m080-verdict-claims.json`, `scripts/gate-integrity.test.mjs`, `scripts/tutor-answer.test.mjs`, `scripts/tutor-signals-shapes.test.mjs`, `scripts/capability-guidance-inputs.test.mjs`, `scripts/ds-panel-unchanged.test.mjs`, `scripts/ds-story-inputs.test.mjs`, `scripts/ds-story-mutants.test.mjs`, `scripts/ds-tokens.test.mjs`, `scripts/prompt-capability-guide.test.mjs`, `scripts/prompt-capability.test.mjs`, `scripts/gate-integrity-default-tasks.test.mjs`, `scripts/guard-record-shapes.test.mjs`, `scripts/guard-verdict-claims.test.mjs`, `scripts/head-record.test.mjs`, `scripts/m069-verdict-claims.test.mjs`, `scripts/tutor-record-shapes.test.mjs`, `scripts/recordings-manifest.test.mjs`, `scripts/m067-verdict-claims.test.mjs`, `scripts/m068-verdict-claims.test.mjs`, `scripts/m072-verdict-claims.test.mjs`, `scripts/m073-verdict-claims.test.mjs`, `scripts/m074-verdict-claims.test.mjs`, `scripts/chunk-failure-claims.test.mjs`, `scripts/copy-check.test.mjs`, `scripts/m075-verdict-claims.test.mjs`, `scripts/m076-verdict-claims.test.mjs`, `scripts/m077-verdict-claims.test.mjs`, `scripts/m078-verdict-claims.test.mjs`, `scripts/m079-verdict-claims.test.mjs`, `scripts/navigation-blocking.test.mjs`, `scripts/outlet-record-shapes.test.mjs`, `scripts/outlet-verdict-claims.test.mjs`, `scripts/prompt-capability-unchanged.test.mjs`, `scripts/story-explain-inputs.test.mjs`, `scripts/story-explain-mutants.test.mjs`, `scripts/story-gap-inputs.test.mjs`, `scripts/story-gap-mutants.test.mjs`, `apps/angular-ai-devtools/src/app/story-explain.component.spec.ts`, `scripts/story-explain.test.mjs`, `apps/angular-ai-devtools/src/app/panel-demo.spec.ts`, `scripts/story-gap.test.mjs`, `scripts/storybook-mutants.test.mjs`, `scripts/teardown-leak-shapes.test.mjs`, `scripts/token-baseline.test.mjs`, `scripts/teardown-leak.test.mjs`, `scripts/showcase-stories-inputs.test.mjs`, `scripts/showcase-panel-unchanged.test.mjs` — each is read from this tree, ready.
