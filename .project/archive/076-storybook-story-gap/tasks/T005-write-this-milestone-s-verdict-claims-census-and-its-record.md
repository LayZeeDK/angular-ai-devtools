---
id: T005
title: Write this milestone's verdict-claims census and its record
wave: 5
status: done
deps: [T003, T004]
agent: build_T005
base: b81286a049e6f1e16423dcfb50de16f5703db0fa
worktree: null
task_branch: null
files:
  - apps/angular-ai-devtools/src/app/panel-demo.spec.ts
  - research/raw/m076-verdict-claims.json
  - scripts/chunk-failure-claims.test.mjs
  - scripts/console-panel-record.test.mjs
  - scripts/console-panel-render.test.mjs
  - scripts/copy-check.test.mjs
  - scripts/ds-tokens.test.mjs
  - scripts/error-boundary-capture.test.mjs
  - scripts/gate-integrity-default-tasks.test.mjs
  - scripts/gate-integrity.test.mjs
  - scripts/guard-record-shapes.test.mjs
  - scripts/guard-verdict-claims.test.mjs
  - scripts/head-record.test.mjs
  - scripts/m067-verdict-claims.test.mjs
  - scripts/m068-verdict-claims.test.mjs
  - scripts/m069-verdict-claims.test.mjs
  - scripts/m072-verdict-claims.test.mjs
  - scripts/m073-verdict-claims.test.mjs
  - scripts/m074-verdict-claims.test.mjs
  - scripts/m075-verdict-claims.test.mjs
  - scripts/m076-verdict-claims.test.mjs
  - scripts/navigation-blocking.test.mjs
  - scripts/outlet-record-shapes.test.mjs
  - scripts/outlet-verdict-claims.test.mjs
  - scripts/overlay-verdict-claims.test.mjs
  - scripts/recordings-manifest.test.mjs
  - scripts/stability-capture.test.mjs
  - scripts/story-gap.test.mjs
  - scripts/storybook-mutants.test.mjs
  - scripts/teardown-leak-shapes.test.mjs
  - scripts/teardown-leak.test.mjs
  - scripts/token-baseline.test.mjs
  - scripts/tutor-answer.test.mjs
  - scripts/tutor-record-shapes.test.mjs
  - scripts/tutor-signals-shapes.test.mjs
---

# T005 — Write this milestone's verdict-claims census and its record

## Context

`npm test` is red at this head for one reason and it is this task's: the suites that resolve the claim
list for the milestone `.project/STATE.md`'s branch binds fail on the missing
`research/raw/m076-verdict-claims.json` — "the check fails rather than skipping". Every milestone
owes its own census, and `scripts/m075-verdict-claims.test.mjs` with
`research/raw/m075-verdict-claims.json` is the shape to copy.

The census is not a summary of the plan. It rules one claim per criterion this intent declares
(SC1, SC2, SC3 and SC4), quotes each criterion character for character with the number of characters
quoted, reads each claim's edges from the intent's own five-column `## Edge coverage` table with the
detail cell verbatim, resolves each edge to the suite this plan's `## Held-out checks` assigns
through `scripts/verdict-claims-intent.mjs`, and re-opens every citation it makes — file, line and
the line's text — on every run. This milestone's plan writes its mapping in both forms by design:
four held-out rows (E2, E8, E19 and E21) in the table and seventeen bullets (E1, E3-E7, E9-E18 and
E20, the dismissed concurrency edge carried verbatim), each mapping an edge to the task that owns its
criterion and the suite that carries it — `scripts/story-gap.test.mjs` for SC1 and SC2,
`apps/angular-ai-devtools/src/app/panel-demo.spec.ts` for SC4 and the mutants suite T004 published
for SC3 — so a reader that counts rows of both forms and a reader that reads only the table must
agree with the plan.

The two readers hold fields this record must carry: `scripts/guard-verdict-claims.test.mjs` requires
each claim's `citations` and `edges`, an existing `artefactPath` named inside its `artefact`, and a
`reading` of at least forty characters; `scripts/overlay-verdict-claims.test.mjs` requires
`milestone: 'M076'`, one claim per intent criterion quoting it verbatim, and a `not-required` ruling
whose reason is at least sixty characters and answers the charter's portal clause by name — no portal
route produces the facts this milestone proves, since the subject is a recorded fixture pair joined
node-side by a pure module.

The archive-path gate scans every suite under `scripts/` for `.project/` references, so this suite
must reach the state file without writing a `.project` literal, the way M073's, M074's and M075's
censuses reach it through a dotted spelling.

## Approach

- Copy the shape and rules of `scripts/m075-verdict-claims.test.mjs`, not its content:
  `OWN_MILESTONE = 'M076'`, the literal `research/raw/m076-verdict-claims.json`, the arm
  `M076_CAPTURE=1`; stand down to one skipped suite naming the branch when the bound branch is another
  milestone, while the armed run refuses there.
- Derive the intent with `intentPathForMilestone` and the plan edge mapping with `planEdgeMapping`
  from `scripts/verdict-claims-intent.mjs`, and refuse a mapping that leaves an edge unmapped or that
  disagrees with the plan's `## Intent coverage` table — this milestone's four held-out rows and
  seventeen bullets must resolve all twenty-one edges E1-E21, and each edge's task must be the task
  the plan's coverage table assigns its criterion.
- Rule exactly one claim per criterion SC1, SC2, SC3 and SC4, each `criterionText` quoting the
  intent's own text character for character with `criterionCharacters` the length quoted,
  `ruling: 'not-required'` and a `reason` of at least sixty characters answering the charter's portal
  clause by name.
- Rule one edge claim per edge E1-E21 carrying the intent table's `edge`, `criterion`, `category`,
  `disposition` and `detail` cells verbatim (the dismissed E20 included, its disposition cell as
  written), a `suite` and `test` from the plan's mapping and this checkout, and `citations` with file,
  line, `lineText` and `holds`; open every citation on every run and assert the quoted line is the
  line it names; each claim row carries its own `citations` and `edges`, its `artefactPath` (a suite
  this checkout carries), an `artefact` string naming that path, a `reading` of at least forty
  characters, and `proves` commands.
- Pin the declaration count of each cited suite so an emptied suite reddens here instead of passing
  vacuously; derive the counts at this head after T001-T004 landed the fixture suite, the join suite,
  the mutants suite and the surface specs.
- `M076_CAPTURE=1 node --test scripts/m076-verdict-claims.test.mjs` re-derives, compares and writes
  `research/raw/m076-verdict-claims.json` only when a value moved; a second armed run moves no byte.
  The default run reads the record, asserts it is exactly what this head derives and that its own
  bytes did not move. The record carries `schema`, `milestone: 'M076'`, `quotes`, `ruling`, `evidence`
  (intent, plan with the held-out and coverage rows, edges, suites, and any cross-table disagreement),
  `claims`, `edgeClaims`, and a `capture` block with `command`
  (`M076_CAPTURE=1 node --test scripts/m076-verdict-claims.test.mjs`), `check`
  (`node --test scripts/m076-verdict-claims.test.mjs`), `head` from `git rev-parse HEAD`,
  `armedBy: 'M076_CAPTURE=1'`, and a `reading` holding the head to `capture.head` rather than HEAD.
  The write is one `writeFileSync` behind one armed gate and refuses a candidate that is not a fixed
  point of its own default pin.
- Add the suite's `SUITE_DIFF_REASONS` row to `scripts/gate-integrity.test.mjs` in this same task. Do
  not edit `scripts/recordings.json` here: T006 lands the record's row and proves the manifest.
- Update the claim-list enumerators in this task and keep every earlier row: add M076's claim list to
  the self-held list in `scripts/tutor-answer.test.mjs` and to `LANDED_SINCE` in
  `scripts/tutor-signals-shapes.test.mjs`, and update the two suites that enumerate claim lists by the
  bound milestone — `scripts/guard-verdict-claims.test.mjs` and
  `scripts/overlay-verdict-claims.test.mjs` — plus the navigation pin's own claim list in
  `scripts/navigation-blocking.test.mjs`. Do not weaken any earlier assertion or loosen an expected
  count.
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

1. `scripts/m076-verdict-claims.test.mjs` rules one claim per criterion SC1, SC2, SC3 and SC4 quoting
   each intent criterion character for character with its character count, and one edge claim per
   edge E1-E21 carrying the intent table's five cells verbatim; it rejects a reworded quote, a slid
   citation, a claim whose test its suite does not declare, and a plan mapping row deleted from an
   in-memory copy of the plan, naming the claim, field or edge that moved; it stands down on a branch
   that binds another milestone while its armed run refuses there.
2. Each claim row carries `citations` and `edges`; every citation is re-opened on every run and its
   quoted line sits on the line it names; each claim's `artefactPath` exists and its `artefact` names
   it; every suite the plan resolves an edge of the criterion to is among the claim's citations; each
   criterion's `not-required` reason is at least sixty characters and answers the charter's portal
   clause by name.
3. `research/raw/m076-verdict-claims.json` is written only by its `M076_CAPTURE=1` run: a second
   armed run moves no byte, the default run asserts the record is exactly what this head derives and
   that its own bytes did not move, and the record carries `milestone: 'M076'`, `claims`, `edgeClaims`,
   `evidence` and the `capture` block with a `reading` holding its head to `capture.head` rather than
   HEAD. The suite can be imported without throwing on any branch and carries no `.project/` literal.
4. `scripts/gate-integrity.test.mjs` carries a `SUITE_DIFF_REASONS` row for the census suite in this
   same task, appended after its last block so no cited line above moves; `scripts/recordings.json`
   is not edited here — T006 lands the record's row and proves the manifest.
5. The claim-list enumerators name M076's claim list — `scripts/guard-verdict-claims.test.mjs`,
   `scripts/overlay-verdict-claims.test.mjs`, `scripts/tutor-answer.test.mjs`,
   `scripts/tutor-signals-shapes.test.mjs` and `scripts/navigation-blocking.test.mjs` — and all five
   are green at this head with no earlier assertion weakened and no expected count loosened.
6. The Verify runs the armed census, the four reader and enumerator suites, `npm run check` and
   `npx prettier --check` on every touched file; the Log records the armed capture's before and after
   bytes, the head recorded, the derived criterion, edge and suite counts, and the declaration count
   pinned for each cited suite.

## Verify

```bash
M076_CAPTURE=1 node --test scripts/m076-verdict-claims.test.mjs && node --test scripts/guard-verdict-claims.test.mjs scripts/overlay-verdict-claims.test.mjs scripts/tutor-answer.test.mjs scripts/tutor-signals-shapes.test.mjs scripts/navigation-blocking.test.mjs && npm run check && npx prettier --check scripts/m076-verdict-claims.test.mjs research/raw/m076-verdict-claims.json scripts/gate-integrity.test.mjs scripts/guard-verdict-claims.test.mjs scripts/overlay-verdict-claims.test.mjs scripts/tutor-answer.test.mjs scripts/tutor-signals-shapes.test.mjs scripts/navigation-blocking.test.mjs
```

## Log

- pending — sliced by the planner at M076's plan gate. This Log records the armed capture's bytes and sha256 before and after, the head it recorded, the four criterion claims and twenty-one edge claims it derived, the suites the plan mapping resolved and the declaration counts each was pinned to, and that every reader and enumerator suite passed.
- 2026-12-15: M076 T005 landed this milestone's verdict-claims census and its record. Built scripts/m076-verdict-claims.test.mjs (17 tests armed, 17 pass, 0 fail; 16 tests and 16 pass unarmed) and wrote research/raw/m076-verdict-claims.json through its armed writer `M076_CAPTURE=1 node --test scripts/m076-verdict-claims.test.mjs`: before absent, after 121637 bytes sha256 dc84f6d495de32eaf8349af047e3ad0048a5d1c929623411fcfa387d415c86cf, and a second armed run moved no byte at that same 121637 bytes and sha256; captured at head a98f64e810bc9ad5d9b2a3c16c8527b9811d733b (`git rev-parse HEAD`), and the default run asserts the record is exactly what this head derives and that its own bytes did not move (121637 bytes, sha256 dc84f6d495de32eaf8349af047e3ad0048a5d1c929623411fcfa387d415c86cf at load and after the run). It derives 4 criterion claims (SC1 1971 characters, SC2 951, SC3 564, SC4 1878) and 21 edge claims (E1-E21, the dismissed concurrency edge E20 carried verbatim with its disposition cell), 21 plan held-out rows over 4 coverage rows, and 16 test-declaration citations plus 127 line citations over the 3 cited suites; the plan's `## Held-out checks` and `## Intent coverage` tables disagree on one row (E5 held out at T003 while SC1 is assigned to T002), recorded under `evidence.plan.disagreements` and pinned. Declaration counts pinned: scripts/story-gap.test.mjs 42, scripts/story-gap-mutants.test.mjs 21, apps/angular-ai-devtools/src/app/panel-demo.spec.ts 61. In-memory mutants each reddened naming the claim, field or edge that moved: a reworded quote (`SC1 must quote the intent character for character: claims[0].criterionText ... (reworded here)`), a citation one line off (`SC1 (claims[0]) cites scripts/story-gap.test.mjs:918 ... declares no such test at this head`), a claim naming a test its suite does not declare, a claim dropping the suite its edge maps to (`SC1 is held by E1 ... cites ["apps/angular-ai-devtools/src/app/panel-demo.spec.ts"]`), and a plan held-out row deleted in a scratch copy (`E13 deleted -> the plan's ## Held-out checks maps no suite for ["E13"]`), with the record byte-identical before and after every mutant (121637 bytes, sha256 dc84f6d495de32eaf8349af047e3ad0048a5d1c929623411fcfa387d415c86cf). Appended the SUITE_DIFF_REASONS row for scripts/m076-verdict-claims.test.mjs after scripts/gate-integrity.test.mjs's last block, added M076's claim list to the self-held list in scripts/tutor-answer.test.mjs and to `LANDED_SINCE` in scripts/tutor-signals-shapes.test.mjs, and updated the two bound-milestone enumerators: scripts/guard-verdict-claims.test.mjs (its own-head empty-disagreement pin now applies only where this file derives the record itself; a bound record owned elsewhere is held to its stated disagreements in both directions) and scripts/navigation-blocking.test.mjs (the dropped-row mutant cuts the last edge the plan writes as a bullet, since M076 writes E19 and E21 as table rows); scripts/overlay-verdict-claims.test.mjs needed no edit because it validates the bound record. Every reader and enumerator suite passed: scripts/guard-verdict-claims.test.mjs 9/9, scripts/overlay-verdict-claims.test.mjs 10/10, scripts/tutor-answer.test.mjs 15/15, scripts/tutor-signals-shapes.test.mjs 23/23, scripts/navigation-blocking.test.mjs 27/27; `npm run check` exit 0 and `npx prettier --check` on every touched file clean. ready.
- Landed paths: `apps/angular-ai-devtools/src/app/panel-demo.spec.ts`, `research/raw/m076-verdict-claims.json`, `scripts/chunk-failure-claims.test.mjs`, `scripts/console-panel-record.test.mjs`, `scripts/console-panel-render.test.mjs`, `scripts/copy-check.test.mjs`, `scripts/ds-tokens.test.mjs`, `scripts/error-boundary-capture.test.mjs`, `scripts/gate-integrity-default-tasks.test.mjs`, `scripts/gate-integrity.test.mjs`, `scripts/guard-record-shapes.test.mjs`, `scripts/guard-verdict-claims.test.mjs`, `scripts/head-record.test.mjs`, `scripts/m067-verdict-claims.test.mjs`, `scripts/m068-verdict-claims.test.mjs`, `scripts/m069-verdict-claims.test.mjs`, `scripts/m072-verdict-claims.test.mjs`, `scripts/m073-verdict-claims.test.mjs`, `scripts/m074-verdict-claims.test.mjs`, `scripts/m075-verdict-claims.test.mjs`, `scripts/m076-verdict-claims.test.mjs`, `scripts/navigation-blocking.test.mjs`, `scripts/outlet-record-shapes.test.mjs`, `scripts/outlet-verdict-claims.test.mjs`, `scripts/overlay-verdict-claims.test.mjs`, `scripts/recordings-manifest.test.mjs`, `scripts/stability-capture.test.mjs`, `scripts/story-gap.test.mjs`, `scripts/storybook-mutants.test.mjs`, `scripts/teardown-leak-shapes.test.mjs`, `scripts/teardown-leak.test.mjs`, `scripts/token-baseline.test.mjs`, `scripts/tutor-answer.test.mjs`, `scripts/tutor-record-shapes.test.mjs`, `scripts/tutor-signals-shapes.test.mjs` — each is read from this tree, ready.
