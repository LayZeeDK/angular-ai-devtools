---
id: T005
title: Re-derive the census and the stability record, then run the project verify
wave: 5
deps:
- T004
status: pending
agent: null
base: null
worktree: null
task_branch: null
files:
  - research/raw/m044-gate-shapes.json
  - research/raw/m056-gate-stability.json
  - research/raw/m072-verdict-claims.json
  - scripts/chunk-failure-claims.test.mjs
  - scripts/ds-tokens.test.mjs
  - scripts/gate-integrity-default-tasks.test.mjs
  - scripts/gate-integrity.test.mjs
  - scripts/gate-stability-record.test.mjs
  - scripts/guard-record-shapes.test.mjs
  - scripts/guard-verdict-claims.test.mjs
  - scripts/head-record.test.mjs
  - scripts/m067-verdict-claims.test.mjs
  - scripts/m068-verdict-claims.test.mjs
  - scripts/m069-verdict-claims.test.mjs
  - scripts/navigation-blocking.test.mjs
  - scripts/outlet-record-shapes.test.mjs
  - scripts/outlet-verdict-claims.test.mjs
  - scripts/recordings-manifest.test.mjs
  - scripts/teardown-leak-shapes.test.mjs
  - scripts/token-baseline.test.mjs
  - scripts/tutor-answer.test.mjs
  - scripts/tutor-record-shapes.test.mjs
  - scripts/tutor-signals-shapes.test.mjs
  - scripts/m072-verdict-claims.test.mjs
  - research/raw/m055-record-shapes.json
  - research/raw/m059-record-shapes.json
  - apps/angular-ai-devtools/src/app/panel-demo.spec.ts
  - scripts/teardown-leak.test.mjs
---

# T005 — Re-derive the census and the stability record, then run the project verify

## Context

Two suites this milestone added are not in the census: `scripts/gate-integrity.test.mjs` carries a
`SUITE_DIFF_REASONS` map and refuses a suite it does not explain, so its default run reddens on a
suite that landed without a row. That row is a reading of the suite's own diff and never a name
admitted to a list, and it is appended where the map is read rather than inserted above a row an
earlier record pins.

`research/raw/m044-gate-shapes.json` is written by that census suite's armed run and records the
suite diff, the whole-tree totals and the reference line numbers it pins, so the census is
re-derived after the last suite this milestone adds and after the last row it gains — not before
either. `research/raw/m056-gate-stability.json` reads the census: it spawns the census suite and
records the run it got, so it is re-derived after the shape record, never before.

`research/raw/m072-verdict-claims.json` is declared here for one reason and one only: the plan
gate requires the task that runs the project verify to declare the bound milestone's claim list,
because `npm test`'s first leg opens it. T004 re-derives it and this task does not change it — a
re-capture at this head would move no byte, and the suite that owns it asserts exactly that.

The project verify is this task's second half and the reason the three re-derivations live here:
it is the first head in the milestone at which every record it reads is current. Run at any
earlier head it would be red by design rather than by defect.

## Approach

1. Read the census's own default run first and let it name the suites it cannot explain. A suite
   that this milestone added gets its `SUITE_DIFF_REASONS` row at that point, describing the diff
   the suite really carries; no existing row is weakened, retitled or removed, and no row is
   inserted above a line that `research/raw/m044-gate-shapes.json` pins.
2. `M044_CAPTURE=1 node --experimental-strip-types --test scripts/gate-integrity.test.mjs`, then the
   default run of the same suite, which must name no unexplained suite and must carry the suite
   diff the tree yields.
3. `M056_CAPTURE=1 node --test scripts/gate-stability-record.test.mjs`, then the default run, because
   the stability record reads the census the previous step re-derived.
4. Run each suite that reads the records this milestone moved, so the records are read by the
   suites that open them rather than only by the suites that wrote them, and run the manifest
   suite so the row T004 added is proven by the suite that reads rows.
5. Then the project verify, character for character as PLAN.md states it — install, build, check,
   test — in the background if it exceeds a turn, and record its exit code with its output. A
   second armed run of either record before it is safe and expected; a second armed run after it
   is a re-run of steps 2 to 5, not an amendment of a record by hand.
6. Land only on a green verify at the head being landed: a re-capture after any further edit is a
   re-run of the steps above, and a record whose `capture.head` is not that head is a record of a
   different tree.

## Interface contract

None

## Intent coverage

- None

## Acceptance criteria

1. `scripts/gate-integrity.test.mjs` carries a `SUITE_DIFF_REASONS` row for every suite this milestone added, each appended where the map is read and each stating that suite's own diff, with no existing row weakened and its default run naming no unexplained suite.
2. `research/raw/m044-gate-shapes.json` is re-derived at this head by `M044_CAPTURE=1 node --experimental-strip-types --test scripts/gate-integrity.test.mjs` after the last suite edit, its default run is green, and a second armed run moves no byte.
3. `research/raw/m056-gate-stability.json` is re-derived after the shape record by `M056_CAPTURE=1 node --test scripts/gate-stability-record.test.mjs`, because it reads the census, and its default run is green.
4. `research/raw/m072-verdict-claims.json` is declared here and unchanged by this task: its own suite's default run is green in the same verify, and a re-capture at this head would move no byte.
5. No record outside those three is edited by hand: `git diff --stat` over the records directory shows the two re-derived records and nothing else from this task.
6. The project verify exits 0 with the command PLAN.md's `Project verify:` line states, run at this head, and its exit code is recorded with its output in the Log — not claimed from a build that ran against an older tree.

## Verify

```bash
node --test scripts/gate-integrity.test.mjs scripts/gate-stability-record.test.mjs && node scripts/ensure-sidecar-deps.mjs && npx nx run angular-ai-devtools:build-extension && npm run check && npm test
```

## Log

- pending — sliced by the planner at M072's plan gate
- 2026-12-14: task reset to pending — plan-files: T005 declares research/raw/m072-verdict-claims.json but not the suite that reads it; the m069 archive precedent declares both
- Landed paths: `research/raw/m044-gate-shapes.json`, `research/raw/m056-gate-stability.json`, `research/raw/m072-verdict-claims.json`, `scripts/chunk-failure-claims.test.mjs`, `scripts/ds-tokens.test.mjs`, `scripts/gate-integrity-default-tasks.test.mjs`, `scripts/gate-integrity.test.mjs`, `scripts/gate-stability-record.test.mjs`, `scripts/guard-record-shapes.test.mjs`, `scripts/guard-verdict-claims.test.mjs`, `scripts/head-record.test.mjs`, `scripts/m067-verdict-claims.test.mjs`, `scripts/m068-verdict-claims.test.mjs`, `scripts/m069-verdict-claims.test.mjs`, `scripts/navigation-blocking.test.mjs`, `scripts/outlet-record-shapes.test.mjs`, `scripts/outlet-verdict-claims.test.mjs`, `scripts/recordings-manifest.test.mjs`, `scripts/teardown-leak-shapes.test.mjs`, `scripts/token-baseline.test.mjs`, `scripts/tutor-answer.test.mjs`, `scripts/tutor-record-shapes.test.mjs`, `scripts/tutor-signals-shapes.test.mjs`, `scripts/m072-verdict-claims.test.mjs` — each is read from this tree, ready.
- 2026-12-14: task reset to pending — land refused this attempt: files: omitted research/raw/m055-record-shapes.json and research/raw/m059-record-shapes.json, the two record-shape records the attempt re-derived, so the declaration is amended and the task re-activated at the repaired head (m069 d7cb63a1 and m072 c07c1efa precedent)
- 2026-12-14: task reset to pending — plan-files: declaring research/raw/m059-record-shapes.json makes apps/angular-ai-devtools/src/app/panel-demo.spec.ts and scripts/teardown-leak.test.mjs readers of a record this task re-derives, so both are declared beside it
