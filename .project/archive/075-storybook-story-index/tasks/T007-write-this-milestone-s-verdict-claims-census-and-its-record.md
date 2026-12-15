---
id: T007
title: Write this milestone's verdict-claims census and its record
wave: 5
status: done
deps: [T005, T006]
agent: build_T007
base: f450eee494a708f338afb91d10f1451b0dadfd6f
worktree: null
task_branch: null
files:
  - apps/angular-ai-devtools/src/app/panel-demo.spec.ts
  - research/raw/m075-verdict-claims.json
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
  - scripts/navigation-blocking.test.mjs
  - scripts/outlet-record-shapes.test.mjs
  - scripts/outlet-verdict-claims.test.mjs
  - scripts/overlay-verdict-claims.test.mjs
  - scripts/recordings-manifest.test.mjs
  - scripts/stability-capture.test.mjs
  - scripts/teardown-leak-shapes.test.mjs
  - scripts/teardown-leak.test.mjs
  - scripts/token-baseline.test.mjs
  - scripts/tutor-answer.test.mjs
  - scripts/tutor-record-shapes.test.mjs
  - scripts/tutor-signals-shapes.test.mjs
---

# T007 — Write this milestone's verdict-claims census and its record

## Context

`npm test` is red at this head for one reason and it is this task's:
`scripts/overlay-verdict-claims.test.mjs` and `scripts/guard-verdict-claims.test.mjs` resolve the
claim list for the milestone `.project/STATE.md`'s branch binds and fail on the missing
`research/raw/m075-verdict-claims.json` — "the check fails rather than skipping". Every milestone
owes its own census, and `scripts/m074-verdict-claims.test.mjs` with
`research/raw/m074-verdict-claims.json` is the shape to copy.

The census is not a summary of the plan. It rules one claim per criterion this intent declares
(SC1, SC2 and SC3), quotes each criterion character for character with the number of characters
quoted, reads each claim's edges from the intent's own five-column `## Edge coverage` table with the
detail cell verbatim, resolves each edge to the suite this plan's `## Held-out checks` assigns
through `scripts/verdict-claims-intent.mjs`, and re-opens every citation it makes — file, line and
the line's text — on every run. The mapping this plan writes is mixed by design: E5, E6, E7 and E12
are held-out rows in the table, and the nine other edges are bullets, so the reader that counts rows
of both forms and the reader that reads only the table must agree with it.

The two readers hold fields this record must carry: `scripts/guard-verdict-claims.test.mjs` requires
each claim's `citations` and `edges`, an existing `artefactPath` named inside its `artefact`, and a
`reading` of at least forty characters; `scripts/overlay-verdict-claims.test.mjs` requires
`milestone: 'M075'`, one claim per intent criterion quoting it verbatim, and a `not-required` ruling
whose reason is at least sixty characters and answers the charter's portal clause by name — no portal
route produces the facts this milestone proves, since the subject is a fixture page carrying a
documented global read through the loaded extension.

The archive-path gate scans every suite under `scripts/` for `.project/` references, so this suite
must reach the state file without writing a `.project` literal, the way M073's and M074's censuses
reach it through a dotted spelling.

## Approach

- Copy the shape and rules of `scripts/m074-verdict-claims.test.mjs`, not its content:
  `OWN_MILESTONE = 'M075'`, the literal `research/raw/m075-verdict-claims.json`, the arm
  `M075_CAPTURE=1`; stand down to one skipped suite naming the branch when the bound branch is another
  milestone, while the armed run refuses there.
- Derive the intent with `intentPathForMilestone` and the plan edge mapping with `planEdgeMapping`
  from `scripts/verdict-claims-intent.mjs`, and refuse a mapping that leaves an edge unmapped or that
  disagrees with the plan's `## Intent coverage` table — this milestone's four held-out rows and nine
  bullets must resolve all thirteen edges.
- Rule exactly one claim per criterion SC1, SC2 and SC3, each `criterionText` quoting the intent's
  own text character for character with `criterionCharacters` the length quoted, `ruling: 'not-required'`
  and a `reason` of at least sixty characters answering the charter's portal clause by name.
- Rule one edge claim per edge E1-E13 carrying the intent table's `edge`, `criterion`, `category`,
  `disposition` and `detail` cells verbatim, a `suite` and `test` from the plan's mapping and this
  checkout, and `citations` with file, line, `lineText` and `holds`; open every citation on every run
  and assert the quoted line is the line it names; each claim row carries its own `citations` and
  `edges`, its `artefactPath` (a suite this checkout carries), an `artefact` string naming that path,
  a `reading` of at least forty characters, and `proves` commands.
- Pin the declaration count of each cited suite so an emptied suite reddens here instead of passing
  vacuously; derive the counts at this head after T005 and T006 landed the mutants and the proof.
- `M075_CAPTURE=1 node --test scripts/m075-verdict-claims.test.mjs` re-derives, compares and writes
  `research/raw/m075-verdict-claims.json` only when a value moved; a second armed run moves no byte.
  The default run reads the record, asserts it is exactly what this head derives and that its own
  bytes did not move. The record carries `schema`, `milestone: 'M075'`, `quotes`, `ruling`, `evidence`
  (intent, plan with the held-out and coverage rows, edges, suites, and any cross-table
  disagreement), `claims`, `edgeClaims`, and a `capture` block with `command`
  (`M075_CAPTURE=1 node --test scripts/m075-verdict-claims.test.mjs`), `check`
  (`node --test scripts/m075-verdict-claims.test.mjs`), `head` from `git rev-parse HEAD`,
  `armedBy: 'M075_CAPTURE=1'`, and a `reading` holding the head to `capture.head` rather than HEAD.
  The write is one `writeFileSync` behind one armed gate and refuses a candidate that is not a fixed
  point of its own default pin.
- Add the suite's `SUITE_DIFF_REASONS` row to `scripts/gate-integrity.test.mjs` in this same task. Do
  not edit `scripts/recordings.json` here: T008 lands the record's row and proves the manifest.
- Update the claim-list enumerators in this task and keep every earlier row: add M075's claim list to
  the self-held list in `scripts/tutor-answer.test.mjs` and to `LANDED_SINCE` in
  `scripts/tutor-signals-shapes.test.mjs`, and update the two suites that enumerate claim lists by the
  bound milestone — `scripts/guard-verdict-claims.test.mjs` and `scripts/overlay-verdict-claims.test.mjs`
  — plus the navigation pin's own claim list in `scripts/navigation-blocking.test.mjs`. Do not weaken
  any earlier assertion or loosen an expected count.
- No product source, dependency or panel file is touched; the census writes one record under
  `research/raw/` and nothing else.

- Every suite the pinned-file closure names on a file this task changes is declared here and
  re-run where its assertion moves, so a landing cannot red a suite it did not declare; no earlier
  assertion is weakened and no expected count is loosened.

## Interface contract

None

## Intent coverage

- None

## Acceptance criteria

1. `scripts/m075-verdict-claims.test.mjs` rules one claim per criterion SC1, SC2 and SC3 quoting each
   intent criterion character for character with its character count, and one edge claim per edge
   E1-E13 carrying the intent table's five cells verbatim; it rejects a reworded quote, a slid
   citation, a claim whose test its suite does not declare, and a plan mapping row deleted from an
   in-memory copy of the plan, naming the claim, field or edge that moved; it stands down on a branch
   that binds another milestone while its armed run refuses there.
2. Each claim row carries `citations` and `edges`; every citation is re-opened on every run and its
   quoted line sits on the line it names; each claim's `artefactPath` exists and its `artefact` names
   it; every suite the plan resolves an edge of the criterion to is among the claim's citations; each
   criterion's `not-required` reason is at least sixty characters and answers the charter's portal
   clause by name.
3. `research/raw/m075-verdict-claims.json` is written only by its `M075_CAPTURE=1` run: a second
   armed run moves no byte, the default run asserts the record is exactly what this head derives and
   that its own bytes did not move, and the record carries `milestone: 'M075'`, `claims`, `edgeClaims`,
   `evidence` and the `capture` block with a `reading` holding its head to `capture.head` rather than
   HEAD. The suite can be imported without throwing on any branch and carries no `.project/` literal.
4. `scripts/gate-integrity.test.mjs` carries a `SUITE_DIFF_REASONS` row for the census suite in this
   same task; `scripts/recordings.json` is not edited here — T008 lands the record's row and proves the
   manifest.
5. The claim-list enumerators name M075's claim list —
   `scripts/guard-verdict-claims.test.mjs`, `scripts/overlay-verdict-claims.test.mjs`,
   `scripts/tutor-answer.test.mjs`, `scripts/tutor-signals-shapes.test.mjs` and
   `scripts/navigation-blocking.test.mjs` — and all five are green at this head with no earlier
   assertion weakened and no expected count loosened.
6. The Verify runs the armed census, the four reader and enumerator suites, `npm run check` and
   `npx prettier --check` on every touched file; the Log records the armed capture's before and after
   bytes, the head recorded, the derived criterion, edge and suite counts, and the declaration count
   pinned for each cited suite.

## Verify

```bash
M075_CAPTURE=1 node --test scripts/m075-verdict-claims.test.mjs && node --test scripts/guard-verdict-claims.test.mjs scripts/overlay-verdict-claims.test.mjs scripts/tutor-answer.test.mjs scripts/tutor-signals-shapes.test.mjs scripts/navigation-blocking.test.mjs && npm run check && npx prettier --check scripts/m075-verdict-claims.test.mjs research/raw/m075-verdict-claims.json scripts/gate-integrity.test.mjs scripts/guard-verdict-claims.test.mjs scripts/overlay-verdict-claims.test.mjs scripts/tutor-answer.test.mjs scripts/tutor-signals-shapes.test.mjs scripts/navigation-blocking.test.mjs
```

## Log

- pending — sliced by the planner at M075's plan gate. This Log records the armed capture's bytes and sha256 before and after, the head it recorded, the three criterion claims and thirteen edge claims it derived, the suites the plan mapping resolved and the declaration counts each was pinned to, and that every reader and enumerator suite passed.
- Landed paths: `apps/angular-ai-devtools/src/app/panel-demo.spec.ts`, `research/raw/m075-verdict-claims.json`, `scripts/chunk-failure-claims.test.mjs`, `scripts/console-panel-record.test.mjs`, `scripts/console-panel-render.test.mjs`, `scripts/copy-check.test.mjs`, `scripts/ds-tokens.test.mjs`, `scripts/error-boundary-capture.test.mjs`, `scripts/gate-integrity-default-tasks.test.mjs`, `scripts/gate-integrity.test.mjs`, `scripts/guard-record-shapes.test.mjs`, `scripts/guard-verdict-claims.test.mjs`, `scripts/head-record.test.mjs`, `scripts/m067-verdict-claims.test.mjs`, `scripts/m068-verdict-claims.test.mjs`, `scripts/m069-verdict-claims.test.mjs`, `scripts/m072-verdict-claims.test.mjs`, `scripts/m073-verdict-claims.test.mjs`, `scripts/m074-verdict-claims.test.mjs`, `scripts/m075-verdict-claims.test.mjs`, `scripts/navigation-blocking.test.mjs`, `scripts/outlet-record-shapes.test.mjs`, `scripts/outlet-verdict-claims.test.mjs`, `scripts/overlay-verdict-claims.test.mjs`, `scripts/recordings-manifest.test.mjs`, `scripts/stability-capture.test.mjs`, `scripts/teardown-leak-shapes.test.mjs`, `scripts/teardown-leak.test.mjs`, `scripts/token-baseline.test.mjs`, `scripts/tutor-answer.test.mjs`, `scripts/tutor-record-shapes.test.mjs`, `scripts/tutor-signals-shapes.test.mjs` — each is read from this tree, ready.
