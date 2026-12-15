---
id: T006
title: Write this milestone's verdict-claims census and its record
wave: 6
status: pending
deps: [T005]
agent: null
base: null
worktree: null
task_branch: null
files:
  - apps/angular-ai-devtools/src/app/panel-demo.spec.ts
  - research/raw/m059-record-shapes.json
  - research/raw/m074-verdict-claims.json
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
  - scripts/navigation-blocking.test.mjs
  - scripts/outlet-record-shapes.test.mjs
  - scripts/outlet-verdict-claims.test.mjs
  - scripts/recordings-manifest.test.mjs
  - scripts/teardown-leak-shapes.test.mjs
  - scripts/teardown-leak.test.mjs
  - scripts/token-baseline.test.mjs
  - scripts/tutor-answer.test.mjs
  - scripts/tutor-record-shapes.test.mjs
  - scripts/tutor-signals-shapes.test.mjs
---

# T006 — Write this milestone's verdict-claims census and its record

## Context

`npm test` is red at this head for one reason and it is this task's:
`scripts/overlay-verdict-claims.test.mjs` and `scripts/guard-verdict-claims.test.mjs` resolve the
claim list for the milestone `.project/STATE.md`'s branch binds (M074) and fail on the missing
`research/raw/m074-verdict-claims.json` — "the check fails rather than skipping". Every milestone
owes its own census; `scripts/m073-verdict-claims.test.mjs` and
`research/raw/m073-verdict-claims.json` are the shape to copy, and the milestone is derived from the
branch line rather than spelled as a literal where a reader resolves it.

The census is not a summary of the plan. It rules one claim per criterion the intent declares
(SC1, SC2 and SC3), quotes each criterion character for character with the number of characters
quoted, reads each claim's edges from the intent's own five-column `## Edge coverage` table with the
detail cell verbatim, resolves each criterion's edges to the suite the plan's `## Held-out checks`
mapping names through `scripts/verdict-claims-intent.mjs`, and re-opens every citation it makes —
file, line and the line's text — on every run. The two readers hold fields this record must
therefore carry: `scripts/guard-verdict-claims.test.mjs` requires each claim's `citations` and
`edges`, an existing `artefactPath` named inside its `artefact`, and a `reading` of at least forty
characters; `scripts/overlay-verdict-claims.test.mjs` requires `milestone: 'M074'`, one claim per
intent criterion quoting it verbatim, and a `not-required` ruling whose reason is at least sixty
characters and answers the charter's portal clause by name (no portal route produces the facts this
milestone proves: the built extension in an ordinary browser is the subject).

The record is a new `research/raw/` record. Its `scripts/recordings.json` row and the manifest
read-back are landed by T009 in the next step so this task stays within the authored-artefact
ceiling; this task owes its `SUITE_DIFF_REASONS` row in `scripts/gate-integrity.test.mjs` and the
two count pins that enumerate claim lists: `scripts/tutor-answer.test.mjs`'s self-held list and
`scripts/tutor-signals-shapes.test.mjs`'s `LANDED_SINCE` list. `scripts/tutor-record-shapes.test.mjs`
excuses a verdict-claims record its own census writes and reads back when the census names the
record literally and reads the armed flag, so the suite's literal record path and `M074_CAPTURE`
keep that rule satisfied. The archive-path gate scans every suite under `scripts/` for `.project/`
references, so this suite must reach the state file without writing a `.project` literal (the
`DOTTED = '.' + 'project'` spelling M073's census uses). The pinned-file closure brings
`scripts/teardown-leak-shapes.test.mjs` into this task's files, so plan-files also requires its
tracked-head record `research/raw/m059-record-shapes.json`, re-derived at this head by its own
armed command.

## Approach

- Copy the shape and rules of `scripts/m073-verdict-claims.test.mjs`, not its content:
  - `OWN_MILESTONE = 'M074'`, `CLAIMS_REL = 'research/raw/m074-verdict-claims.json'` as a literal,
    `M074_CAPTURE` as the arm; stand down to one skipped suite naming the branch when the bound
    branch is another milestone, while the armed run refuses there (a module that throws at import
    takes the whole `npm test` run down).
  - Derive the intent with `intentPathForMilestone` from `scripts/verdict-claims-intent.mjs` and the
    plan edge mapping with `planEdgeMapping` (which reads the plan's `## Held-out checks` bullets:
    E1-E5 → the proof spec T002 landed, E6-E7 → the scanner suite T003 landed, E8-E10 → the guard
    suite T004 landed), and refuse a plan mapping that leaves an edge unmapped.
  - Rule exactly one claim per criterion SC1-SC3, each `criterionText` quoting the intent's own
    text character for character, `criterionCharacters` the length quoted, `ruling: 'not-required'`
    and a `reason` of at least sixty characters that answers the charter's portal clause by name.
  - Rule one edge claim per edge E1-E10 carrying the intent table's `edge`, `criterion`, `category`,
    `disposition`, `detail` cells verbatim, a `suite` and `test` from the plan's mapping and this
    checkout, and `citations` with file, line, `lineText` and `holds`; open every citation on every
    run and assert the quoted line is the line it names; each claim row carries its own `citations`
    and `edges`, its `artefactPath` (a suite this checkout carries), an `artefact` string naming
    that path, a `reading` of at least forty characters, and `proves` commands.
  - Pin the declaration count of each cited suite so an emptied suite reddens here instead of
    passing vacuously; derive the counts at this head after T005 landed the mutants.
- `M074_CAPTURE=1 node --test scripts/m074-verdict-claims.test.mjs` re-derives, compares and writes
  `research/raw/m074-verdict-claims.json` only when a value moved; a second armed run moves no byte.
  The default run reads the record, asserts it is exactly what this head derives and that its own
  bytes did not move. The record carries `schema`, `milestone: 'M074'`, `quotes`, `ruling`,
  `evidence` (intent, plan with the held-out and coverage rows, edges, suites, and any cross-table
  disagreements), `claims`, `edgeClaims`, and a `capture` block with `command`
  (`M074_CAPTURE=1 node --test scripts/m074-verdict-claims.test.mjs`), `check`
  (`node --test scripts/m074-verdict-claims.test.mjs`), `head` from `git rev-parse HEAD`,
  `armedBy: 'M074_CAPTURE=1'`, and a `reading` that states the head is held to `capture.head` rather
  than HEAD so the later task that declares this record for the project verify does not re-capture
  it. The write is one `writeFileSync` behind one `if (ARMED)` gate and refuses a candidate that is
  not a fixed point of its own default pin (N3).
- Add the suite's `SUITE_DIFF_REASONS` row to `scripts/gate-integrity.test.mjs` in this same task
  (N7). Do not edit `scripts/recordings.json` here: T009 adds the record's row and proves the
  manifest; nothing in this task's Verify depends on that row.
- Update the two claim-list enumerators in this task and keep every earlier row: add
  `research/raw/m074-verdict-claims.json` to the expected self-held list in
  `scripts/tutor-answer.test.mjs` (with a comment naming this task) and add
  `{ milestone: 'M074', record: 'm074-verdict-claims.json' }` to `LANDED_SINCE` in
  `scripts/tutor-signals-shapes.test.mjs` (whose expected edge-key counts derive from the row and
  the M074 intent's ten-row table, not from a constant). Do not change any other suite's pin;
  `scripts/tutor-record-shapes.test.mjs` excuses the record through the census's literal path and
  arm; `scripts/recordings-manifest.test.mjs` is run by T009 after its row lands.
- Re-derive `research/raw/m059-record-shapes.json` at this head by its own armed command
  (`M059_CAPTURE=1 node --experimental-strip-types --test scripts/teardown-leak-shapes.test.mjs`),
  because plan-files requires it beside the writer suite the pinned closure declares and it is
  tracked-head; its suite and record counts include the census suite and the claims record. Never
  hand-edit it (N3).
- No product source, dependency or panel file is touched; the census writes one record under
  `research/raw/` and nothing else.

## Interface contract

None

## Intent coverage

- None

## Acceptance criteria

1. `scripts/m074-verdict-claims.test.mjs` rules one claim per criterion SC1, SC2 and SC3 quoting each
   intent criterion character for character with its character count, and one edge claim per edge
   E1-E10 carrying the intent's five cells verbatim; it rejects a reworded quote, a slid citation, a
   claim whose test its suite does not declare, and a plan mapping row deleted from an in-memory
   copy of the plan, naming the claim, field or edge that moved; it stands down on a branch that
   binds another milestone while its armed run refuses there.
2. Each claim row carries `citations` and `edges`; every citation is re-opened on every run and its
   quoted line sits on the line it names; each claim's `artefactPath` exists and its `artefact`
   names it; every suite the plan resolves an edge of the criterion to is among the claim's
   citations; each criterion's `not-required` reason is at least sixty characters and answers the
   charter's portal clause by name.
3. `research/raw/m074-verdict-claims.json` is written only by its `M074_CAPTURE=1` run: a second
   armed run moves no byte, the default run asserts the record is exactly what this head derives and
   that its own bytes did not move, and the record carries `milestone: 'M074'`, `claims`,
   `edgeClaims`, `evidence` and the `capture` block (`command`, `check`, `head`, `armedBy`, and a
   `reading` holding its head to `capture.head` rather than HEAD). The suite can be imported without
   throwing on any branch.
4. `scripts/gate-integrity.test.mjs` carries a `SUITE_DIFF_REASONS` row for the census suite in this
   same task (N7); `scripts/recordings.json` is not edited here — T009 lands the record's row and
   proves the manifest.
5. `scripts/tutor-answer.test.mjs`'s self-held list and `scripts/tutor-signals-shapes.test.mjs`'s
   `LANDED_SINCE` name M074's claim list, and both suites, `scripts/guard-verdict-claims.test.mjs`
   and `scripts/overlay-verdict-claims.test.mjs` all pass at this head; no earlier assertion is
   weakened and no expected count is loosened.
6. `research/raw/m059-record-shapes.json` is re-derived at this head by its own armed command and
   its `capture.head` is this landing's head; its counts include the new census suite and claims
   record; no record is hand-edited (N3).
7. The Verify runs the armed census, the four reader/census suites, the armed m059 capture,
   `npm run check`, and `npx prettier --check` on every touched file; the Log records the capture
   output (bytes before and after, the head recorded, the derived criterion/edge/suite counts). No
   `.project/` reference appears as a literal in the new suite (the archive-path gate stays clean).

## Verify

```bash
M074_CAPTURE=1 node --test scripts/m074-verdict-claims.test.mjs && node --test scripts/guard-verdict-claims.test.mjs scripts/overlay-verdict-claims.test.mjs scripts/tutor-answer.test.mjs scripts/tutor-signals-shapes.test.mjs && M059_CAPTURE=1 node --experimental-strip-types --test scripts/teardown-leak-shapes.test.mjs && npm run check && npx prettier --check scripts/m074-verdict-claims.test.mjs scripts/gate-integrity.test.mjs scripts/tutor-answer.test.mjs scripts/tutor-signals-shapes.test.mjs
```

Heavy: yes

## Log

- pending — sliced by the planner at M074's plan gate. This Log records the armed capture's before/after bytes and recorded head, the three criterion claims and ten edge claims it derived, the suites the plan mapping resolved, the m059 re-derivation, and that every reader/census suite passed.
