---
id: T005
title: Re-derive the two gate records, then run the project verify
wave: 5
deps:
  - T004
status: pending
agent: null
base: null
worktree: null
task_branch: null
files:
  - apps/angular-ai-devtools/src/app/panel-demo.spec.ts
  - extension/panel/index.html
  - research/raw/m044-gate-shapes.json
  - research/raw/m056-gate-stability.json
  - research/raw/m073-verdict-claims.json
  - scripts/chunk-failure-claims.test.mjs
  - scripts/console-panel-record.test.mjs
  - scripts/console-panel-render.test.mjs
  - scripts/copy-check.test.mjs
  - scripts/ds-tokens.test.mjs
  - scripts/error-boundary-capture.test.mjs
  - scripts/gate-integrity-default-tasks.test.mjs
  - scripts/gate-integrity.test.mjs
  - scripts/gate-stability-record.test.mjs
  - scripts/guard-record-shapes.test.mjs
  - scripts/guard-verdict-claims.test.mjs
  - scripts/head-record.test.mjs
  - scripts/image-budget.test.mjs
  - scripts/locale-correctness-shapes.test.mjs
  - scripts/m067-verdict-claims.test.mjs
  - scripts/m068-verdict-claims.test.mjs
  - scripts/m069-verdict-claims.test.mjs
  - scripts/m072-verdict-claims.test.mjs
  - scripts/navigation-blocking.test.mjs
  - scripts/nx-config-policy.test.mjs
  - scripts/outlet-record-shapes.test.mjs
  - scripts/outlet-verdict-claims.test.mjs
  - scripts/overlay-verdict-claims.test.mjs
  - scripts/panel-bundle-budget.test.mjs
  - scripts/panel-styles.test.mjs
  - scripts/recordings-manifest.test.mjs
  - scripts/stability-capture.test.mjs
  - scripts/teardown-leak-shapes.test.mjs
  - scripts/token-baseline.test.mjs
  - scripts/tutor-answer.test.mjs
  - scripts/tutor-record-shapes.test.mjs
  - scripts/tutor-signals-shapes.test.mjs
  - scripts/m073-verdict-claims.test.mjs
---

# T005 — Re-derive the two gate records, then run the project verify

## Context

Two capture-owned records are stale at the head T004 lands, and both are re-derived here because this
is the last task: `research/raw/m044-gate-shapes.json` records the suite-diff derivation
`scripts/gate-integrity.test.mjs` holds — every suite that differs from its measured head and the
reason `SUITE_DIFF_REASONS` gives for it — and `research/raw/m056-gate-stability.json` records three
spawned stage runs, one of which is `node --test scripts/gate-integrity.test.mjs` and the census pin
behind it. This milestone adds four suites and edits two of them, so the shape record's list is longer
than it was, and the stability record reads what the shape record records.

Order is what makes the two captures land rather than fighting each other. `scripts/gate-integrity.test.mjs`'s
armed capture refuses to write before this milestone's task Log is written ("the fix-record census
reads this milestone task ## Log and none is written yet, so the recording would be born stale"), and a
Log write invalidates both records. So this task's Log is written first, then
`M044_CAPTURE=1 node --test scripts/gate-integrity.test.mjs`, then
`M056_CAPTURE=1 node --test scripts/gate-stability-record.test.mjs`, then the project verify.

The project verify is the last thing in the milestone and it is also how one constraint is measured
rather than assumed: `npx nx run angular-ai-devtools:build-extension` rebuilds the panel, and
`scripts/panel-bundle-budget.test.mjs` holds `PRE_MILESTONE_INITIAL_KB` at 535.44 kB and
`MILESTONE_BUDGET_MOVE` at M072's 68.28 kB, so the ceiling is 603.72 kB. A harness lives in test code
that no build target imports, so the initial total should not move at all; this task states the reading
either way and moves `MILESTONE_BUDGET_MOVE` only if the bytes moved.

## Approach

1. Write this task's Log entry first, with the claims it will make (the two records re-derived, the
   measured total, the restored build output). The armed captures read the Log; a capture taken before
   it is born stale, and a Log written after a capture invalidates it.
2. `M044_CAPTURE=1 node --test scripts/gate-integrity.test.mjs`, twice. The first run re-derives
   `research/raw/m044-gate-shapes.json`; the second must move no byte. Read the recorded suite-diff
   list and assert every suite this milestone added or changed has its `SUITE_DIFF_REASONS` row and
   that no suite in the list is unexplained — a differing suite without a row is a failed derivation,
   not an unexamined one.
3. `M056_CAPTURE=1 node --test scripts/gate-stability-record.test.mjs`, twice, the second moving no
   byte; then the unarmed run, which is a read. The record names the head it was measured at rather
   than HEAD, so the commit that carries it sits outside the range it pins.
4. Run `npx nx run angular-ai-devtools:build-extension` and measure the panel's initial total from the
   emitted `extension/panel` output. State the total, the 603.72 kB ceiling and whether the total moved
   in this task's Log; leave `MILESTONE_BUDGET_MOVE` at M072's 68.28 kB unless the bytes moved, in
   which case declare M073's share with its own measured figure in the reason — a move that does not
   name its milestone and its bytes is the quiet widening the budget suite's N5 forbids.
5. `extension/panel/index.html` is tracked build output that step 4 rewrites and that no task owns.
   Restore it with `git checkout -- extension/panel/index.html` and say so in this task's Log, unless
   the change is a genuine product change — it is not, because this milestone adds no product file.
6. Run the project verify exactly as the plan's Config line states it, at the head where every record
   it reads is current, and record its output.

## Interface contract

None

## Intent coverage

- None

## Acceptance criteria

1. `research/raw/m044-gate-shapes.json` is re-derived by `M044_CAPTURE=1 node --test scripts/gate-integrity.test.mjs` after this task's Log is written, a second armed run moves no byte, and the recorded suite-diff list carries a `SUITE_DIFF_REASONS` row for every suite this milestone added or changed with no unexplained suite in it.
2. `research/raw/m056-gate-stability.json` is re-derived after the shape record, a second armed run moves no byte, its unarmed run is green, and the three stage runs it records are the ones this head produces.
3. The panel's initial total is measured after `npx nx run angular-ai-devtools:build-extension` and stated in this task's Log against the 603.72 kB ceiling with the reading either way; `MILESTONE_BUDGET_MOVE` stays at M072's 68.28 kB unless the bytes moved, and `EXPECTED_INITIAL_BUDGET` stays at `520kb`/`1mb` either way.
4. `extension/panel/index.html` is restored to its committed bytes (or, if it genuinely changed, that is stated with the reason), and this task's Log says which — it is tracked build output no task owns.
5. The project verify `node scripts/ensure-sidecar-deps.mjs && npx nx run angular-ai-devtools:build-extension && npm run check && npm test` exits 0 at this head, with `research/raw/m073-verdict-claims.json` declared beside it because the verify's `npm test` leg opens that path.
6. No suite is weakened, no criterion's check is relaxed and no budget is widened to reach that green: the records this task re-derives are re-derived by their own armed commands, and the diff it lands is the two records and this task's Log.

## Verify

```bash
node --test scripts/gate-integrity.test.mjs scripts/gate-stability-record.test.mjs && node scripts/ensure-sidecar-deps.mjs && npx nx run angular-ai-devtools:build-extension && npm run check && npm test
```

## Log

- pending — sliced by the planner at M073's plan gate. This Log is written before the two armed captures run, and it states the panel's measured initial total against the 603.72 kB ceiling, whether it moved, and whether `extension/panel/index.html` was restored with `git checkout -- extension/panel/index.html` or committed with its reason.
- 2026-12-14: task reset to pending — research/raw/m073-verdict-claims.json is declared here because the project verify's npm test leg opens it, and scripts/m073-verdict-claims.test.mjs is the suite that reads it; plan-files requires the reader declared beside the record it opens
