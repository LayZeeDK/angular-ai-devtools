---
id: T005
title: Write this milestone's verdict-claims census and its record
wave: 5
status: done
deps: [T003, T004]
agent: build_T005
base: baa9a18c4f7e5ebd55c3a4ca321c6a731b31d5a9
worktree: null
task_branch: null
files:
  - apps/angular-ai-devtools/src/app/panel-demo.spec.ts
  - research/raw/m077-verdict-claims.json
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
  - scripts/m077-verdict-claims.test.mjs
  - scripts/navigation-blocking.test.mjs
  - scripts/outlet-record-shapes.test.mjs
  - scripts/outlet-verdict-claims.test.mjs
  - scripts/overlay-verdict-claims.test.mjs
  - scripts/recordings-manifest.test.mjs
  - scripts/stability-capture.test.mjs
  - scripts/story-gap-inputs.test.mjs
  - scripts/story-gap-mutants.test.mjs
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

`npm test` is red at this head for one reason and it is this task's: the suites that resolve the
claim list for the milestone `.project/STATE.md`'s branch binds fail on the missing
`research/raw/m077-verdict-claims.json` — "the check fails rather than skipping". Every milestone
owes its own census, and `scripts/m076-verdict-claims.test.mjs` with
`research/raw/m076-verdict-claims.json` is the shape to copy.

The census is not a summary of the plan. It rules one claim per criterion this intent declares
(SC1, SC2, SC3, SC4 and SC5), quotes each criterion character for character with the number of
characters quoted, reads each claim's edges from the intent's own five-column `## Edge coverage`
table with the detail cell verbatim (the dismissed concurrency edge E16 included, its disposition
cell as written), resolves each edge to the suite this plan's `## Held-out checks` assigns through
`scripts/verdict-claims-intent.mjs`, and re-opens every citation it makes — file, line and the
line's text — on every run. This milestone's plan writes its mapping in both forms by design: three
held-out rows (E2, E15 and E17) in the table and seventeen bullets (E1, E3-E14, E16 and E18-E20),
each mapping an edge to the task that owns its criterion and the suite that carries it — the join
suite T002 landed for SC1, SC2 and SC3, the component spec T003 landed for SC4 and SC5, with the
mutants suite T004 landed cited beside them — so a
reader that counts rows of both forms and a reader that reads only the table agree with the plan and
the two tables disagree on no row.

The two readers hold fields this record must carry: `scripts/guard-verdict-claims.test.mjs` requires
each claim's `citations` and `edges`, an existing `artefactPath` named inside its `artefact`, and a
`reading` of at least forty characters; `scripts/overlay-verdict-claims.test.mjs` requires
`milestone: 'M077'`, one claim per intent criterion quoting it verbatim, and a `not-required` ruling
whose reason is at least sixty characters and answers the charter's portal clause by name — no portal
route produces the facts this milestone proves, since the subject is a recorded fixture index joined
node-side by a pure module and rendered by one lazy panel route.

The archive-path gate scans every suite under `scripts/` for `.project/` references, so this suite
must reach the state file without writing a `.project` literal, the way M073's, M074's, M075's and
M076's censuses reach it through a dotted spelling.

## Approach

- Copy the shape and rules of `scripts/m076-verdict-claims.test.mjs`, not its content:
  `OWN_MILESTONE = 'M077'`, the literal `research/raw/m077-verdict-claims.json`, the arm
  `M077_CAPTURE=1`; stand down to one skipped suite naming the branch when the bound branch is another
  milestone, while the armed run refuses there.
- Derive the intent with `intentPathForMilestone` and the plan edge mapping with `planEdgeMapping`
  from `scripts/verdict-claims-intent.mjs`, and refuse a mapping that leaves an edge unmapped or that
  disagrees with the plan's `## Intent coverage` table — this milestone's three held-out rows and
  seventeen bullets must resolve all twenty edges E1-E20, and each edge's task must be the task the
  plan's coverage table assigns its criterion.
- Rule exactly one claim per criterion SC1, SC2, SC3, SC4 and SC5, each `criterionText` quoting the
  intent's own text character for character with `criterionCharacters` the length quoted,
  `ruling: 'not-required'` and a `reason` of at least sixty characters answering the charter's portal
  clause by name.
- Rule one edge claim per edge E1-E20 carrying the intent table's `edge`, `criterion`, `category`,
  `disposition` and `detail` cells verbatim (the dismissed E16 included, its disposition cell as
  written), a `suite` and `test` from the plan's mapping and this checkout, and `citations` with file,
  line, `lineText` and `holds`; open every citation on every run and assert the quoted line is the
  line it names; each claim row carries its own `citations` and `edges`, its `artefactPath` (a suite
  this checkout carries), an `artefact` string naming that path, a `reading` of at least forty
  characters, and `proves` commands.
- Pin the declaration count of each cited suite — `scripts/story-explain.test.mjs`,
  `scripts/story-explain-mutants.test.mjs` and `apps/angular-ai-devtools/src/app/story-explain.component.spec.ts`
  — so an emptied suite reddens here instead of passing vacuously; derive the counts at this head
  after T001-T004 landed the fixture suite, the join suite, the mutants suite and the component spec.
- `M077_CAPTURE=1 node --test scripts/m077-verdict-claims.test.mjs` re-derives, compares and writes
  `research/raw/m077-verdict-claims.json` only when a value moved; a second armed run moves no byte.
  The default run reads the record, asserts it is exactly what this head derives and that its own
  bytes did not move. The record carries `schema`, `milestone: 'M077'`, `quotes`, `ruling`, `evidence`
  (intent, plan with the held-out and coverage rows, edges, suites, and any cross-table disagreement),
  `claims`, `edgeClaims`, and a `capture` block with `command`
  (`M077_CAPTURE=1 node --test scripts/m077-verdict-claims.test.mjs`), `check`
  (`node --test scripts/m077-verdict-claims.test.mjs`), `head` from `git rev-parse HEAD`,
  `armedBy: 'M077_CAPTURE=1'`, and a `reading` holding the head to `capture.head` rather than HEAD.
  The write is one `writeFileSync` behind one armed gate and refuses a candidate that is not a fixed
  point of its own default pin.
- Append the suite's `SUITE_DIFF_REASONS` row to `scripts/gate-integrity.test.mjs` in this same task,
  after its last block so no cited line above moves. Do not edit `scripts/recordings.json` here: T006
  lands the record's row and proves the manifest.
- Update the claim-list enumerators in this task and keep every earlier row: add M077's claim list to
  the self-held list in `scripts/tutor-answer.test.mjs` and to `LANDED_SINCE` in
  `scripts/tutor-signals-shapes.test.mjs`, and update the suites that enumerate claim lists by the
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

1. `scripts/m077-verdict-claims.test.mjs` rules one claim per criterion SC1, SC2, SC3, SC4 and SC5
   quoting each intent criterion character for character with its character count, and one edge claim
   per edge E1-E20 carrying the intent table's five cells verbatim; it rejects a reworded quote, a
   slid citation, a claim whose test its suite does not declare, and a plan mapping row deleted from
   an in-memory copy of the plan, naming the claim, field or edge that moved; it stands down on a
   branch that binds another milestone while its armed run refuses there.
2. Each claim row carries `citations` and `edges`; every citation is re-opened on every run and its
   quoted line sits on the line it names; each claim's `artefactPath` exists and its `artefact` names
   it; every suite the plan resolves an edge of the criterion to is among the claim's citations; each
   criterion's `not-required` reason is at least sixty characters and answers the charter's portal
   clause by name; the three cited suites are each pinned to their declaration count at this head.
3. `research/raw/m077-verdict-claims.json` is written only by its `M077_CAPTURE=1` run: a second
   armed run moves no byte, the default run asserts the record is exactly what this head derives and
   that its own bytes did not move, and the record carries `milestone: 'M077'`, `claims`, `edgeClaims`,
   `evidence` and the `capture` block with a `reading` holding its head to `capture.head` rather than
   HEAD. The suite can be imported without throwing on any branch and carries no `.project/` literal.
4. `scripts/gate-integrity.test.mjs` carries a `SUITE_DIFF_REASONS` row for the census suite in this
   same task, appended after its last block so no cited line above moves; `scripts/recordings.json`
   is not edited here — T006 lands the record's row and proves the manifest.
5. The claim-list enumerators name M077's claim list — `scripts/guard-verdict-claims.test.mjs`,
   `scripts/overlay-verdict-claims.test.mjs`, `scripts/tutor-answer.test.mjs`,
   `scripts/tutor-signals-shapes.test.mjs` and `scripts/navigation-blocking.test.mjs` — and all five
   are green at this head with no earlier assertion weakened and no expected count loosened.
6. The Verify runs the armed census, the five reader and enumerator suites, `npm run check` and
   `npx prettier --check` on every touched file; the Log records the armed capture's before and after
   bytes, the head recorded, the derived criterion, edge and suite counts, and the declaration count
   pinned for each cited suite.

## Verify

```bash
M077_CAPTURE=1 node --test scripts/m077-verdict-claims.test.mjs && node --test scripts/guard-verdict-claims.test.mjs scripts/overlay-verdict-claims.test.mjs scripts/tutor-answer.test.mjs scripts/tutor-signals-shapes.test.mjs scripts/navigation-blocking.test.mjs && npm run check && npx prettier --check scripts/m077-verdict-claims.test.mjs research/raw/m077-verdict-claims.json scripts/gate-integrity.test.mjs scripts/guard-verdict-claims.test.mjs scripts/overlay-verdict-claims.test.mjs scripts/tutor-answer.test.mjs scripts/tutor-signals-shapes.test.mjs scripts/navigation-blocking.test.mjs
```

## Log

- pending — sliced by the planner at M077's plan gate. This Log records the armed capture's bytes and sha256 before and after, the head it recorded, the five criterion claims and twenty edge claims it derived, the suites the plan mapping resolved and the declaration counts each was pinned to, and that every reader and enumerator suite passed.
- T005 done. `scripts/m077-verdict-claims.test.mjs` was added and `research/raw/m077-verdict-claims.json` written only by its armed writer `M077_CAPTURE=1 node --test scripts/m077-verdict-claims.test.mjs`: before the first armed run the record was absent; after it, 171844 bytes sha256 `8c70f3861dd395fd8cb19430f52e4e9de3e24af9d754351e8dc672457a5f0309`, with `capture.head` `db6146191dc2e98c0e26622f89011c59af188196`; a second armed run wrote nothing (`nothing moved, nothing written`, same 171844 bytes and sha256) and the default unarmed run read 171844 bytes sha256 `8c70f3861dd395fd8cb19430f52e4e9de3e24af9d754351e8dc672457a5f0309` at load and after the run, asserting the record is exactly what this head derives. The record derives 5 criterion claims (SC1, SC2, SC3, SC4, SC5, each `criterionText` quoting the intent verbatim with its `criterionCharacters` length, ruling `not-required` with a reason naming the portal clause), 20 edge claims (E1-E20, the dismissed concurrency edge E16 included with its disposition cell `dismissed` as written), 3 suites and 0 cross-table disagreements (`evidence.plan.disagreements` `[]`); the plan's `## Held-out checks` resolves all 20 edges over its three-row table (E2, E15, E17) and seventeen bullets (E1, E3-E14, E16, E18-E20), E1-E10 to `scripts/story-explain.test.mjs` and E11-E20 to `apps/angular-ai-devtools/src/app/story-explain.component.spec.ts`. Declaration counts pinned at this head: `scripts/story-explain.test.mjs` 32, `scripts/story-explain-mutants.test.mjs` 27, `apps/angular-ai-devtools/src/app/story-explain.component.spec.ts` 12; each of the three cited suites was run green (32, 27 and 12 tests), and each reddened on the same in-memory-equivalent mutant of `extension/story-explain.js` (`variants.length,` -> `variants.length + 1,`): the join suite failed 15 of 32 naming `variantCount is 3 where the variant row list carries 2 row(s)`, the mutants suite failed 14 of 27 naming `variantCount 3 where the index's own entries yield 2 row(s)`, and the component spec failed 4 of 12, and the join file was restored byte-identical at sha256 `7748a62371f77d2e2b0e01d2a5ca10045536f11acb888ef8ca050f3b0592b1ce`. The census itself reddened on a reworded test title planted in the cited `scripts/story-explain.test.mjs` (7 of 16 failed naming `SC1 cites scripts/story-explain.test.mjs ... declares no such test at this head`) and that file was restored byte-identical at sha256 `7792ef8b123310b80ca545ac5e144d6e979f7f0bb40199552d2baff26bf5b40e`; its own five mutants (reworded quote, citation one line off, missing test, dropped edge suite, plan row deleted in a scratch plan) passed 5/5. `scripts/gate-integrity.test.mjs` carries the appended `SUITE_DIFF_REASONS` row for `scripts/m077-verdict-claims.test.mjs` after its last block; the claim-list enumerators name M077's record (`scripts/tutor-answer.test.mjs` self-held list, `scripts/tutor-signals-shapes.test.mjs` `LANDED_SINCE`, and the bound-milestone ownership rules in `scripts/guard-verdict-claims.test.mjs` and `scripts/navigation-blocking.test.mjs`, which needed no M077 literal because they derive the bound census; `scripts/overlay-verdict-claims.test.mjs` derives the bound record by branch). All reader and enumerator suites passed: `scripts/guard-verdict-claims.test.mjs` 9/9, `scripts/overlay-verdict-claims.test.mjs` 10/10, `scripts/tutor-answer.test.mjs` 15/15, `scripts/tutor-signals-shapes.test.mjs` 23/23, `scripts/navigation-blocking.test.mjs` 27/27 (84/84 together), the armed census 17/17 and the default census 16/16. `npm run check` passed and `npx prettier --check` passed on every touched file.
- Landed paths: `apps/angular-ai-devtools/src/app/panel-demo.spec.ts`, `research/raw/m077-verdict-claims.json`, `scripts/chunk-failure-claims.test.mjs`, `scripts/console-panel-record.test.mjs`, `scripts/console-panel-render.test.mjs`, `scripts/copy-check.test.mjs`, `scripts/ds-tokens.test.mjs`, `scripts/error-boundary-capture.test.mjs`, `scripts/gate-integrity-default-tasks.test.mjs`, `scripts/gate-integrity.test.mjs`, `scripts/guard-record-shapes.test.mjs`, `scripts/guard-verdict-claims.test.mjs`, `scripts/head-record.test.mjs`, `scripts/m067-verdict-claims.test.mjs`, `scripts/m068-verdict-claims.test.mjs`, `scripts/m069-verdict-claims.test.mjs`, `scripts/m072-verdict-claims.test.mjs`, `scripts/m073-verdict-claims.test.mjs`, `scripts/m074-verdict-claims.test.mjs`, `scripts/m075-verdict-claims.test.mjs`, `scripts/m076-verdict-claims.test.mjs`, `scripts/m077-verdict-claims.test.mjs`, `scripts/navigation-blocking.test.mjs`, `scripts/outlet-record-shapes.test.mjs`, `scripts/outlet-verdict-claims.test.mjs`, `scripts/overlay-verdict-claims.test.mjs`, `scripts/recordings-manifest.test.mjs`, `scripts/stability-capture.test.mjs`, `scripts/story-gap-inputs.test.mjs`, `scripts/story-gap-mutants.test.mjs`, `scripts/story-gap.test.mjs`, `scripts/storybook-mutants.test.mjs`, `scripts/teardown-leak-shapes.test.mjs`, `scripts/teardown-leak.test.mjs`, `scripts/token-baseline.test.mjs`, `scripts/tutor-answer.test.mjs`, `scripts/tutor-record-shapes.test.mjs`, `scripts/tutor-signals-shapes.test.mjs` — each is read from this tree, ready.
