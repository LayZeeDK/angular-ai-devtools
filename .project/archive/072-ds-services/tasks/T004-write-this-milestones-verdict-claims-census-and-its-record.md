---
id: T004
title: Write this milestone's verdict-claims census and its record
wave: 4
deps:
- T003
status: done
agent: build_T004
base: 7ce29b404a9d527ecf69b8dedb53fcd97f2a0f6f
worktree: null
task_branch: null
files:
  - apps/angular-ai-devtools/src/app/explainer-answer-record.spec.ts
  - apps/angular-ai-devtools/src/app/panel-demo.spec.ts
  - research/raw/m072-verdict-claims.json
  - scripts/answer-record-shape.test.mjs
  - scripts/chunk-failure-claims.test.mjs
  - scripts/console-panel-record.test.mjs
  - scripts/console-panel-render.test.mjs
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
  - scripts/navigation-blocking.test.mjs
  - scripts/navigation-capture.test.mjs
  - scripts/outlet-record-shapes.test.mjs
  - scripts/outlet-verdict-claims.test.mjs
  - scripts/overlay-verdict-claims.test.mjs
  - scripts/performance-capture.test.mjs
  - scripts/recordings-manifest.test.mjs
  - scripts/recordings.json
  - scripts/stability-capture.test.mjs
  - scripts/teardown-leak-shapes.test.mjs
  - scripts/token-baseline.test.mjs
  - scripts/tutor-answer.test.mjs
  - scripts/tutor-record-shapes.test.mjs
  - scripts/tutor-signals-shapes.test.mjs
  - scripts/verdict-claims-intent.mjs
---

# T004 — Write this milestone's verdict-claims census and its record

## Context

`npm test` is red at this head for one reason: `scripts/overlay-verdict-claims.test.mjs` cannot
read `research/raw/m072-verdict-claims.json` — `ENOENT`, and its own words are "the check fails
rather than skipping". The claim list is per milestone and the milestone is derived from the
branch the state file binds, so this head derives M072's path and finds nothing there. Every
milestone owes its own census; `scripts/m069-verdict-claims.test.mjs` is the shape, and it stands
down on another milestone's branch rather than throwing at import, because a module that throws
while importing takes the whole run down with it.

The census is not a summary of the plan. It rules one claim per criterion the intent declares,
quotes each criterion character for character, reads each claim's edges from the intent's own
five-column edge table, and re-resolves every citation it writes by opening the file and reading
the line on every run — so a citation that slid off its line reddens here by name rather than in
a reader that trusted it. The suites that prove each criterion are the ones this plan's
`## Held-out checks` section names, one bullet per edge, so the mapping is read from the plan
rather than chosen here; SC1 is held by the confirm gate's own spec, and SC2 and SC3 by the
services guard beside the clipboard spec.

`scripts/recordings-manifest.test.mjs` asserts the reverse direction over the records on disk, so
a record with an armed capture command needs its row in `scripts/recordings.json` in the same
landing that creates it. This milestone's record is the twenty-fourth row.

## Approach

- Copy the shape `scripts/m069-verdict-claims.test.mjs` already proves, not its content: the five
  rules in its header are the five this suite needs — each criterion quoted, each claim's edges
  read from the intent, each claim's suite read from this plan, each citation opened and read, and
  each claim's artefact stated.
- Read the intent through `scripts/verdict-claims-intent.mjs` rather than by hand. It answers
  which intent the bound milestone is held to and where its claim list is written, and two suites
  that decided that by hand disagreed once already. Do not spell the live intent path in this
  suite: the archive move takes it away, and a suite that reads it after the move reddens for a
  file the milestone no longer owns.
- Stand down, do not throw, on a branch that binds another milestone: register one skipped suite
  naming that branch and no test of its own, exactly as the M069 census and the M068 and M063
  ones do. The armed capture is the one place the refusal survives hard, because an armed run on
  the wrong branch would write this milestone's record from another milestone's documents.
- The edge mapping comes from this plan's `## Held-out checks` section, in the bullet form this
  repository reads it in. The intent rules no edge held out, so plan-lint refuses a table row for
  an edge a task already proves; the bullets are the mapping, and the census must read them rather
  than choose a suite of its own.
- Capture is one write, armed: `M072_CAPTURE=1` re-derives, compares and writes only when a value
  moved, so two armed runs leave the file byte-identical. A default run reads the record, asserts
  it is exactly what this head derives, and asserts its own bytes did not move.
- Add the row to `scripts/recordings.json` naming the record, the suite and the arm in the
  manifest's own three-field shape, then run `scripts/recordings-manifest.test.mjs` so the row is
  proven by the suite that reads rows rather than by this task's reading of one.
- The three readers that were red at this head are the proof this task is done:
  `scripts/overlay-verdict-claims.test.mjs`, `scripts/guard-verdict-claims.test.mjs` and
  `scripts/navigation-blocking.test.mjs`. Do not widen any of them to accept the record; if one
  refuses a shape, the shape this suite writes is what changes.

## Interface contract

None

## Intent coverage

- None

## Acceptance criteria

1. `scripts/m072-verdict-claims.test.mjs` rules one claim per criterion this intent declares — SC1, SC2 and SC3 — and each claim quotes its criterion character for character, states the character count it quoted, and names the artefact it rests on.
2. Each claim's edges are read from the intent's five-column table with the detail cell verbatim, and each claim's suite is read from this plan's `## Held-out checks` bullets rather than chosen by the suite; a plan row this census cannot resolve reddens naming the edge.
3. Every citation names a file, a line and the text that line carries, and every run opens the file and asserts the line states it — a citation one line off reddens by its own id.
4. `M072_CAPTURE=1 node --test scripts/m072-verdict-claims.test.mjs` writes `research/raw/m072-verdict-claims.json` at this head; a second armed run moves no byte; the default run is green and asserts the record is exactly what this head derives.
5. The record states the milestone, its schema, the claim list and the citation list, and `scripts/recordings.json` gains the row that names it, its suite and its arm, with `scripts/recordings-manifest.test.mjs` green over the widened manifest.
6. `scripts/overlay-verdict-claims.test.mjs`, `scripts/guard-verdict-claims.test.mjs` and `scripts/navigation-blocking.test.mjs` are green at this head without an edit to any of the three.
7. `npm run check` is green at this head.

## Verify

```bash
node --test scripts/m072-verdict-claims.test.mjs scripts/overlay-verdict-claims.test.mjs scripts/guard-verdict-claims.test.mjs scripts/navigation-blocking.test.mjs scripts/recordings-manifest.test.mjs && npx prettier --check scripts/m072-verdict-claims.test.mjs && npm run check
```

## Log

- pending — sliced by the planner at M072's plan gate
- Landed paths: `apps/angular-ai-devtools/src/app/explainer-answer-record.spec.ts`, `apps/angular-ai-devtools/src/app/panel-demo.spec.ts`, `research/raw/m072-verdict-claims.json`, `scripts/answer-record-shape.test.mjs`, `scripts/chunk-failure-claims.test.mjs`, `scripts/console-panel-record.test.mjs`, `scripts/console-panel-render.test.mjs`, `scripts/ds-tokens.test.mjs`, `scripts/error-boundary-capture.test.mjs`, `scripts/gate-integrity-default-tasks.test.mjs`, `scripts/gate-integrity.test.mjs`, `scripts/guard-record-shapes.test.mjs`, `scripts/guard-verdict-claims.test.mjs`, `scripts/head-record.test.mjs`, `scripts/m067-verdict-claims.test.mjs`, `scripts/m068-verdict-claims.test.mjs`, `scripts/m069-verdict-claims.test.mjs`, `scripts/m072-verdict-claims.test.mjs`, `scripts/navigation-blocking.test.mjs`, `scripts/navigation-capture.test.mjs`, `scripts/outlet-record-shapes.test.mjs`, `scripts/outlet-verdict-claims.test.mjs`, `scripts/overlay-verdict-claims.test.mjs`, `scripts/performance-capture.test.mjs`, `scripts/recordings-manifest.test.mjs`, `scripts/recordings.json`, `scripts/stability-capture.test.mjs`, `scripts/teardown-leak-shapes.test.mjs`, `scripts/token-baseline.test.mjs`, `scripts/tutor-answer.test.mjs`, `scripts/tutor-record-shapes.test.mjs`, `scripts/tutor-signals-shapes.test.mjs`, `scripts/verdict-claims-intent.mjs` — each is read from this tree, ready.
