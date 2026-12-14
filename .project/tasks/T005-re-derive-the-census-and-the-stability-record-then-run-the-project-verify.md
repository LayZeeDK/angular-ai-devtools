---
id: T005
title: Re-derive the census and the stability record, then run the project verify
wave: 5
deps: [T004, T006, T007, T008, T009]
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
---

# T005 — Re-derive the census and the stability record, then run the project verify

## Context

This task is the last landing of wave 5 and the milestone's project verify. It is the head at which
every record the milestone moved is current — T006, T007, T008 and T009 each re-derive one group of
them, in the order that works — so it owns the run and not the re-derivations: a record re-captured
here would have to be re-captured again after the Log line this landing writes, which is the loop the
wave exists to end.

The order those four tasks keep, and why it cannot be reordered: the census
`research/raw/m044-gate-shapes.json` is derived from the suites the tree carries, so it follows the
last suite edit (T008's `SUITE_DIFF_REASONS` rows) and precedes
`research/raw/m056-gate-stability.json`, which spawns that census suite and records the run it got; and
the two record-shape records `research/raw/m055-record-shapes.json` and
`research/raw/m059-record-shapes.json` re-resolve `path:line` citations inside that census, so they
follow it (T009). `research/raw/m072-verdict-claims.json` is derived from the bound intent, which
T004 landed and nothing in this wave edits.

`research/raw/m072-verdict-claims.json` is declared here for one reason and one only: the plan gate
requires the task that runs the project verify to declare the bound milestone's claim list, because
`npm test`'s first leg opens it. T004 re-derives it and this task does not change it — a re-capture at
this head would move no byte, and the suite that owns it asserts exactly that.

The project verify is this task's whole content: `npm test`'s four collateral failures at this
milestone's earlier heads — the copy record, the bundle-budget message, the measurement's prose and the
m054 citation — are what T006, T007, T008 and T009 landed, so a red run here is a defect in this wave
and not in the tree it inherited.

## Approach

1. Run the census suite, the stability suite and the copy suites' default runs as this task's first
   step, so the head is proven current before the expensive half: each of them asserts the committed
   bytes are what this head derives, and a record T006 to T009 left stale reddens there by name.
2. Then the project verify, character for character as PLAN.md states it — install, build, check,
   test — in the background if it exceeds a turn, and record its exit code with its output in the Log.
3. Read a failure as a defect in the wave: a suite that reddens names the record or the path it
   could not reconcile, and the answer is the owning task's re-derivation, not an edit to the
   assertion or to the record by hand.
4. Land only on a green verify at the head being landed. A re-capture after any further edit is a
   re-run of the owning task, and a record whose `capture.head` is not that head is a record of a
   different tree.
5. Deliberately not done here: no record is authored, no suite is edited and no assertion, budget or
   tolerance moves. This task's diff is its own Log line.

## Interface contract

None

## Intent coverage

- None

## Acceptance criteria

1. `scripts/gate-integrity.test.mjs` and `scripts/gate-stability-record.test.mjs` are green at this head, so the census and the stability record T008 re-derived are still the records this tree derives and no record the wave wrote is stale at the landing head.
2. `scripts/copy-check.test.mjs`, `scripts/recording-consistency.test.mjs` and `scripts/visual-qa-style-read.test.mjs` — the three suites the four collateral failures lived in — are green in the same run, so the wave's repairs are proven at the head that lands and not only at the heads that wrote them.
3. `research/raw/m072-verdict-claims.json` is declared here and unchanged by this task: its own suite's default run is green in the same verify, and a re-capture at this head would move no byte.
4. No record is authored and no suite is edited by this task: `git diff --stat` over this landing names no record and no suite, and its only path is this task's own Log.
5. The project verify exits 0 with the command PLAN.md's `Project verify:` line states, run at this head, and its exit code is recorded with its output in the Log — not claimed from a build that ran against an older tree.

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
- 2026-12-14: task reset to pending — the record re-derivations move to their own tasks: the census and the stability record are re-derived by T008 after the last suite edit, and the two record-shape records by T009 after that census, because both cite line numbers inside it - so this task declares the records its verify reads and no record it would have to author beside a fifth
