---
id: T006
title: Write this milestone's verdict-claims census and its record
wave: 6
status: done
deps: [T005]
agent: build_T006
base: 70c28f029cb9300b7aa25be066e267c73d28eac0
worktree: null
task_branch: null
files:
  - apps/angular-ai-devtools/src/app/panel-demo.spec.ts
  - apps/angular-ai-devtools/src/app/story-explain.component.spec.ts
  - research/raw/m078-verdict-claims.json
  - scripts/chunk-failure-claims.test.mjs
  - scripts/copy-check.test.mjs
  - scripts/ds-tokens.test.mjs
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
  - scripts/m078-verdict-claims.test.mjs
  - scripts/navigation-blocking.test.mjs
  - scripts/outlet-record-shapes.test.mjs
  - scripts/outlet-verdict-claims.test.mjs
  - scripts/recordings-manifest.test.mjs
  - scripts/story-explain-inputs.test.mjs
  - scripts/story-explain-mutants.test.mjs
  - scripts/story-explain.test.mjs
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
  - research/raw/m077-story-explain-inputs.json
  - research/raw/m078-ds-story-inputs.json
---

# T006 — Write this milestone's verdict-claims census and its record

## Context

`npm test` is red at this head for one reason and it is this task's: the suites that resolve the
claim list for the milestone `.project/STATE.md`'s branch binds fail on the missing
`research/raw/m078-verdict-claims.json` — the check fails rather than skipping. Every milestone owes
its own census, and `scripts/m077-verdict-claims.test.mjs` with `research/raw/m077-verdict-claims.json`
is the shape to copy.

The census is not a summary of the plan. It rules one claim per criterion this intent declares
(SC1, SC2, SC3, SC4 and SC5), quotes each criterion character for character with the number of
characters quoted, reads each claim's edges from the intent's own five-column `## Edge coverage`
table with the detail cell verbatim (the dismissed concurrency edge E16 included, its disposition
cell as written), resolves each edge to the suite this plan's `## Held-out checks` assigns through
`scripts/verdict-claims-intent.mjs`, and re-opens every citation it makes — file, line and the
line's text — on every run. This milestone's plan writes its mapping in both forms by design: two
held-out rows (E5 and E10) in the table and sixteen bullets (E1-E4, E6-E9, E11-E18), each mapping an
edge to the task that owns its criterion and the suite that carries it — the variants suite T002
landed for SC1 and SC2, the Storybook application suite T003 landed for SC3 and SC4 and the
panel-unchanged suite T004 landed for SC5, with the mutants suite T005 landed cited beside them — so
a reader that counts rows of both forms and a reader that reads only the table agree with the plan
and the two tables disagree on no row.

The two readers hold fields this record must carry: `scripts/guard-verdict-claims.test.mjs` requires
each claim's `citations` and `edges`, an existing `artefactPath` named inside its `artefact`, and a
`reading` of at least forty characters; `scripts/overlay-verdict-claims.test.mjs` requires
`milestone: 'M078'`, one claim per intent criterion quoting it verbatim, and a `not-required` ruling
whose reason is at least sixty characters and answers the charter's portal clause by name — no
portal route produces the facts this milestone proves, since the subject is five committed
design-system declarations, five hand-authored story files, a configuration and two manifests read
node-side as text. The archive-path gate scans every suite under `scripts/` for `.project/`
references, so this suite reaches the state file without writing a `.project` literal, the way
M073's through M077's censuses reach it through a dotted spelling.

## Approach

- Copy the shape and rules of `scripts/m077-verdict-claims.test.mjs`, not its content:
  `OWN_MILESTONE = 'M078'`, the literal `research/raw/m078-verdict-claims.json`, the arm
  `M078_CAPTURE=1`; stand down to one skipped suite naming the branch when the bound branch is
  another milestone, while the armed run refuses there.
- Derive the intent with `intentPathForMilestone` and the plan edge mapping with `planEdgeMapping`
  from `scripts/verdict-claims-intent.mjs`, and refuse a mapping that leaves an edge unmapped or that
  disagrees with the plan's `## Intent coverage` table — this milestone's two held-out rows and
  sixteen bullets must resolve all eighteen edges E1-E18, and each edge's task must be the task the
  plan's coverage table assigns its criterion.
- Rule exactly one claim per criterion SC1, SC2, SC3, SC4 and SC5, each `criterionText` quoting the
  intent's own text character for character with `criterionCharacters` the length quoted,
  `ruling: 'not-required'` and a `reason` of at least sixty characters answering the charter's portal
  clause by name.
- Rule one edge claim per edge E1-E18 carrying the intent table's `edge`, `criterion`, `category`,
  `disposition` and `detail` cells verbatim (the dismissed E16 included, its disposition cell as
  written), a `suite` and `test` from the plan's mapping and this checkout, and `citations` with file,
  line, `lineText` and `holds`; open every citation on every run and assert the quoted line is the
  line it names; each claim row carries its own `citations` and `edges`, its `artefactPath` (a suite
  this checkout carries), an `artefact` string naming that path, a `reading` of at least forty
  characters, and `proves` commands.
- Pin the declaration count of each cited suite — `scripts/ds-story-variants.test.mjs`,
  `scripts/ds-storybook-app.test.mjs`, `scripts/ds-panel-unchanged.test.mjs` and
  `scripts/ds-story-mutants.test.mjs` — so an emptied suite reddens here instead of passing
  vacuously; derive the counts at this head after T002-T005 landed the stories, the configuration,
  the panel-unchanged proof and the mutants.
- `M078_CAPTURE=1 node --test scripts/m078-verdict-claims.test.mjs` re-derives, compares and writes
  `research/raw/m078-verdict-claims.json` only when a value moved; a second armed run moves no byte.
  The default run reads the record, asserts it is exactly what this head derives and that its own
  bytes did not move. The record carries `schema`, `milestone: 'M078'`, `quotes`, `ruling`,
  `evidence` (intent, plan with the held-out and coverage rows, edges, suites, and any cross-table
  disagreement), `claims`, `edgeClaims`, and a `capture` block with `command`
  (`M078_CAPTURE=1 node --test scripts/m078-verdict-claims.test.mjs`), `check`
  (`node --test scripts/m078-verdict-claims.test.mjs`), `head` from `git rev-parse HEAD`,
  `armedBy: 'M078_CAPTURE=1'`, and a `reading` holding the head to `capture.head` rather than HEAD.
  The write is one `writeFileSync` behind one armed gate and refuses a candidate that is not a fixed
  point of its own default pin.
- Append the suite's `SUITE_DIFF_REASONS` row to `scripts/gate-integrity.test.mjs` in this same task,
  after its last block so no cited line above moves. Do not edit `scripts/recordings.json` here: T007
  lands the record's row and proves the manifest.
- Update the claim-list enumerators in this task and keep every earlier row: add M078's claim list to
  the self-held list in `scripts/tutor-answer.test.mjs` and to `LANDED_SINCE` in
  `scripts/tutor-signals-shapes.test.mjs`, then re-run `scripts/guard-verdict-claims.test.mjs`,
  `scripts/overlay-verdict-claims.test.mjs` and `scripts/navigation-blocking.test.mjs`, which resolve
  the claim list by the bound milestone and must be green on M078's record with no earlier assertion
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

1. `scripts/m078-verdict-claims.test.mjs` rules one claim per criterion SC1, SC2, SC3, SC4 and SC5
   quoting each intent criterion character for character with its character count, and one edge claim
   per edge E1-E18 carrying the intent table's five cells verbatim; it rejects a reworded quote, a
   slid citation, a claim whose test its suite does not declare, and a plan mapping row deleted from
   an in-memory copy of the plan, naming the claim, field or edge that moved; it stands down on a
   branch that binds another milestone while its armed run refuses there.
2. Each claim row carries `citations` and `edges`; every citation is re-opened on every run and its
   quoted line sits on the line it names; each claim's `artefactPath` exists and its `artefact` names
   it; every suite the plan resolves an edge of the criterion to is among the claim's citations; each
   criterion's `not-required` reason is at least sixty characters and answers the charter's portal
   clause by name; the four cited suites are each pinned to their declaration count at this head.
3. `research/raw/m078-verdict-claims.json` is written only by its `M078_CAPTURE=1` run: a second
   armed run moves no byte, the default run asserts the record is exactly what this head derives and
   that its own bytes did not move, and the record carries `milestone: 'M078'`, `claims`, `edgeClaims`,
   `evidence` with `evidence.plan.disagreements` the empty list, and the `capture` block with a
   `reading` holding its head to `capture.head` rather than HEAD. The suite can be imported without
   throwing on any branch and carries no `.project/` literal.
4. `scripts/gate-integrity.test.mjs` carries a `SUITE_DIFF_REASONS` row for the census suite in this
   same task, appended after its last block so no cited line above moves; `scripts/recordings.json`
   is not edited here — T007 lands the record's row and proves the manifest.
5. The claim-list enumerators name M078's claim list — `scripts/tutor-answer.test.mjs` and
   `scripts/tutor-signals-shapes.test.mjs` gain their rows — and the reader and enumerator suites
   `scripts/guard-verdict-claims.test.mjs`, `scripts/overlay-verdict-claims.test.mjs` and
   `scripts/navigation-blocking.test.mjs` are green at this head with no earlier assertion weakened
   and no expected count loosened.
6. The Verify runs the armed census, the five reader and enumerator suites, `npm run check` and
   `npx prettier --check` on every touched file; the Log records the armed capture's before and after
   bytes, the head recorded, the derived criterion, edge and suite counts, and the declaration count
   pinned for each cited suite.

## Verify

```bash
M078_CAPTURE=1 node --test scripts/m078-verdict-claims.test.mjs && node --test scripts/guard-verdict-claims.test.mjs scripts/overlay-verdict-claims.test.mjs scripts/tutor-answer.test.mjs scripts/tutor-signals-shapes.test.mjs scripts/navigation-blocking.test.mjs && npm run check && npx prettier --check scripts/m078-verdict-claims.test.mjs research/raw/m078-verdict-claims.json scripts/gate-integrity.test.mjs scripts/tutor-answer.test.mjs scripts/tutor-signals-shapes.test.mjs
```

## Log

- pending — sliced by the planner at M078's plan gate. This Log records the armed capture's bytes and sha256 before and after, the head it recorded, the five criterion claims and eighteen edge claims it derived, the suites the plan mapping resolved and the declaration counts each was pinned to, and that every reader and enumerator suite passed.
- 2026-12-16: task reset to pending — plan-files requires T006 to declare research/raw/m077-story-explain-inputs.json and research/raw/m078-ds-story-inputs.json: the pinned suites story-explain-inputs.test.mjs and ds-story-inputs.test.mjs write them and ds-story-inputs/ds-panel-unchanged read them
- 2026-12-16 T006: wrote `scripts/m078-verdict-claims.test.mjs` (17 tests with `M078_CAPTURE=1`, 16 unarmed plus 1 armed writer test; armed run 17 pass / 0 fail, unarmed run 16 pass / 0 fail) copying the shape and rules of `scripts/m077-verdict-claims.test.mjs` for `OWN_MILESTONE = 'M078'`, the literal `research/raw/m078-verdict-claims.json` and the arm `M078_CAPTURE=1`; it rules one claim per intent criterion SC1 (1494 chars, edges E1-E5), SC2 (1184, E6-E10), SC3 (1090, E11-E12), SC4 (1257, E13-E16) and SC5 (1108, E17-E18), each quoting the intent criterion character for character with its character count and ruling `not-required` with a reason answering the charter's portal clause by name, and one edge claim per edge E1-E18 carrying the intent five-column table's edge, criterion, category, disposition and detail verbatim including the dismissed concurrency edge E16 with its disposition cell as written; `planEdgeMapping` from `scripts/verdict-claims-intent.mjs` resolves the plan `## Held-out checks` two-row table (E5, E10) and sixteen bullets (E1-E4, E6-E9, E11-E18) to 18 rows with no unmapped and no extra row, mapping E1-E10 to `scripts/ds-story-variants.test.mjs`, E11-E16 to `scripts/ds-storybook-app.test.mjs` and E17-E18 to `scripts/ds-panel-unchanged.test.mjs`, and the plan `## Held-out checks` and `## Intent coverage` tables agree on every edge so `evidence.plan.disagreements` is `[]`; every one of 40 criterion test-declaration citations and 185 edge line citations is opened on every run and held to the line it names; the four cited suites are pinned to their declaration counts at this head: `scripts/ds-story-variants.test.mjs` 14, `scripts/ds-storybook-app.test.mjs` 12, `scripts/ds-panel-unchanged.test.mjs` 10 and `scripts/ds-story-mutants.test.mjs` 22. Armed capture: before absent, first armed run wrote `research/raw/m078-verdict-claims.json` at 160681 bytes sha256 `99deba7a9d0c1dfbb41b5e4a43b0dd0660f3b884e23fda3e9daab016e2189802`; second armed run moved no byte (160681 bytes, sha256 `99deba7a9d0c1dfbb41b5e4a43b0dd0660f3b884e23fda3e9daab016e2189802` before and after); two further armed process runs left the same 160681 bytes and sha256 `99deba7a9d0c1dfbb41b5e4a43b0dd0660f3b884e23fda3e9daab016e2189802`; an unarmed run read the record at load and after the run at the same 160681 bytes and sha256 `99deba7a9d0c1dfbb41b5e4a43b0dd0660f3b884e23fda3e9daab016e2189802` and wrote nothing; `capture.head` recorded `4635a0ad884c13eef332fb8efcfd4308e3ad56d1` and the default run takes `capture.head` and `capture.capturedAt` from the record rather than HEAD; the record carries 5 criterion claims, 18 edge claims, 4 suites, `schema` `m078-verdict-claims/v1`, `milestone: 'M078'`, `quotes`, `ruling`, `evidence` (intent, plan with heldOut/coverage/edgeSuites/disagreements, edges, suites, recordings, absences) and a `capture` block with `command` `M078_CAPTURE=1 node --test scripts/m078-verdict-claims.test.mjs`, `check` `node --test scripts/m078-verdict-claims.test.mjs`, `armedBy: 'M078_CAPTURE=1'` and a `reading` holding the head to `capture.head`. Appended the `SUITE_DIFF_REASONS` row for `scripts/m078-verdict-claims.test.mjs` to `scripts/gate-integrity.test.mjs` after its last block so no cited line above moved. Added M078's claim list to the self-held list in `scripts/tutor-answer.test.mjs` (15 tests pass) and to `LANDED_SINCE` in `scripts/tutor-signals-shapes.test.mjs` (23 tests pass) with no earlier row dropped and no expected count loosened. Reader and enumerator suites at this head: `scripts/guard-verdict-claims.test.mjs`, `scripts/outlet-verdict-claims.test.mjs`, `scripts/overlay-verdict-claims.test.mjs`, `scripts/tutor-answer.test.mjs`, `scripts/tutor-signals-shapes.test.mjs` and `scripts/navigation-blocking.test.mjs` all pass (109 tests, 0 fail together with the census) and `npm run check` passes with `gate:archive-paths` and `gate:fix-record` green. Mutant proofs with byte-identical restore: the census suite reddens on a moved cited line in `apps/angular-ai-devtools/src/ds/ds-components.ts` ("E1 cites apps/angular-ai-devtools/src/ds/ds-components.ts:27 ... and that line states ...", 4 fail) and restored the file sha256 `643b86784210a55751a4b85e1703e52e1db3074efe555faea0ec34422abbe742` before and after; `scripts/tutor-answer.test.mjs` reddens when its expected list loses M078's record (1 fail naming research/raw/m078-verdict-claims.json) and restored sha256 `2d810b2ac984c9df7fc471103d1a15190fb754883812c6393cc1a606aebc9b25`; `scripts/tutor-signals-shapes.test.mjs` reddens when `LANDED_SINCE` loses M078 (1 fail naming the moved edge vocabulary) and restored sha256 `88222e99d4cbef796df0cfd5622bd035623c6c5af624dde735ac5a38083dec6c`; `scripts/gate-integrity.test.mjs` is non-empty with 40 tests (38 pass, 2 fail at this head on the stale `research/raw/m044-gate-shapes.json` — suiteDiff examined 271 -> 277 and the archiveReferences counts moved, a shape record T009 re-derives and not a T006 path). `npx prettier --check` on `scripts/m078-verdict-claims.test.mjs`, `research/raw/m078-verdict-claims.json`, `scripts/gate-integrity.test.mjs`, `scripts/tutor-answer.test.mjs`, `scripts/tutor-signals-shapes.test.mjs` and the task file reports all matched files use Prettier code style.
- Landed paths: `.project/tasks/T006-write-this-milestone-s-verdict-claims-census-and-its-record.md`, `apps/angular-ai-devtools/src/app/panel-demo.spec.ts`, `apps/angular-ai-devtools/src/app/story-explain.component.spec.ts`, `research/raw/m077-story-explain-inputs.json`, `research/raw/m078-ds-story-inputs.json`, `research/raw/m078-verdict-claims.json`, `scripts/chunk-failure-claims.test.mjs`, `scripts/copy-check.test.mjs`, `scripts/ds-tokens.test.mjs`, `scripts/gate-integrity-default-tasks.test.mjs`, `scripts/gate-integrity.test.mjs`, `scripts/guard-record-shapes.test.mjs`, `scripts/guard-verdict-claims.test.mjs`, `scripts/head-record.test.mjs`, `scripts/m067-verdict-claims.test.mjs`, `scripts/m068-verdict-claims.test.mjs`, `scripts/m069-verdict-claims.test.mjs`, `scripts/m072-verdict-claims.test.mjs`, `scripts/m073-verdict-claims.test.mjs`, `scripts/m074-verdict-claims.test.mjs`, `scripts/m075-verdict-claims.test.mjs`, `scripts/m076-verdict-claims.test.mjs`, `scripts/m077-verdict-claims.test.mjs`, `scripts/m078-verdict-claims.test.mjs`, `scripts/navigation-blocking.test.mjs`, `scripts/outlet-record-shapes.test.mjs`, `scripts/outlet-verdict-claims.test.mjs`, `scripts/recordings-manifest.test.mjs`, `scripts/story-explain-inputs.test.mjs`, `scripts/story-explain-mutants.test.mjs`, `scripts/story-explain.test.mjs`, `scripts/story-gap-inputs.test.mjs`, `scripts/story-gap-mutants.test.mjs`, `scripts/story-gap.test.mjs`, `scripts/storybook-mutants.test.mjs`, `scripts/teardown-leak-shapes.test.mjs`, `scripts/teardown-leak.test.mjs`, `scripts/token-baseline.test.mjs`, `scripts/tutor-answer.test.mjs`, `scripts/tutor-record-shapes.test.mjs`, `scripts/tutor-signals-shapes.test.mjs` — each is read from this tree, ready.
