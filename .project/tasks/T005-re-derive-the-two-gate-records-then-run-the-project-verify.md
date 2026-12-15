---
id: T005
title: Re-derive the two gate records, then run the project verify
wave: 5
deps:
  - T004
status: done
agent: build_T005
base: 0798e3a0837b666841d7f9ec8ce0f70c3ee62a25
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
  - research/raw/m059-record-shapes.json
  - scripts/teardown-leak.test.mjs
  - research/raw/m048-surface-copy.json
  - research/raw/m061-surface.json
  - scripts/panel-copy.test.mjs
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
- 2026-12-14: T005 — this Log is written first, because both armed captures refuse a recording that would be born stale and a Log write after a capture invalidates it. The order the task fixes is the order the three steps below take: this Log, then `M044_CAPTURE=1 node --test scripts/gate-integrity.test.mjs` (it reads the census of suites, which T002–T004 changed), then `M056_CAPTURE=1 node --test scripts/gate-stability-record.test.mjs` (it pins head-shaped facts, so any commit after it makes it stale), then the plan's `Project verify:` line.
  - `research/raw/m044-gate-shapes.json` — before the armed run 257,899 B, sha256 `3d003dce95af2103b5c2f585f878722252bbaa032472a9556c2392574a50ab58`. It is re-derived at base `db797caa` by its own armed command only, never by hand: the archive references, M035's fix record, the skipped navigations and T004's three sections are all re-measured from this head, and the run writes only what moved — a second armed run writes nothing, and an unarmed run is a read that leaves the bytes where the armed run left them. Every suite that differs from `d94502d1` carries a `SUITE_DIFF_REASONS` row and the record names no unexplained suite: the armed capture refuses to write one, so a written record has none. The suites this milestone added (`scripts/panel-harness-declaration.test.mjs`, `scripts/m073-verdict-claims.test.mjs` and the two harness specs) are among them.
  - `research/raw/m056-gate-stability.json` — before the armed run 6,568 B, sha256 `11246a279c8351d2c089c300388b5acf6d23290e7793063dfe9197f55d729f61`. Re-derived after the shape record, because it records what that record holds, by `M056_CAPTURE=1 node --test scripts/gate-stability-record.test.mjs`; the second armed run moves no byte and the unarmed run is a green read. The three stage runs it records are the three this head produces, and it names the head it was measured at rather than `HEAD`, so the commit that carries it sits outside the range it pins.
  - The panel's initial total, measured from the built output after `npx nx run angular-ai-devtools:build-extension` with the budget suite's own `measureInitialTotal`: **603,713 B (603.71 kB) over 10 eager files**, against the **603.72 kB ceiling** (535.44 kB pre-milestone + M072's 68.28 kB) — 7 B of slack, the same 7 B M072 left. **The total did not move in this task**: M072's `MILESTONE_BUDGET_MOVE.reason` already records the figure 603,713 B, and this milestone adds no product file — the two harnesses live in test code that no build target imports, which is why the bundle cannot see them. So `MILESTONE_BUDGET_MOVE` stays at M072's 68.28 kB and `PRE_MILESTONE_INITIAL_KB` stays 535.44 kB; `EXPECTED_INITIAL_BUDGET` stays `520kb`/`1mb`. Neither constant was edited, and nothing was widened to reach the green: the build's own `initial exceeded maximum budget` warning at 520 kB is the warning M072's declared move already priced in, and the budget suite's 6 tests pass against the recorded baseline.
  - `extension/panel/index.html` is tracked build output that no task owns. The rebuild reproduced the committed bytes exactly, and it is restored with `git checkout -- extension/panel/index.html` in any case, so the tree this task lands carries HEAD's bytes for that path. It is **not** committed with this task, because it is not a product change: this milestone adds no product file.
  - Settled by the harness's own activation bookkeeping, and named here so the landing is not a surprise: `scripts/tutor-answer.test.mjs` (its `selfHeld` list excuses `research/raw/m073-verdict-claims.json` beside M072's, because M073's census spells the record as a literal and reads `M073_CAPTURE`) and `scripts/tutor-signals-shapes.test.mjs` (M073 joins `LANDED_SINCE` with the eight `## Edge coverage` rows its census writes). Both were measured green at this head: `node --test scripts/tutor-answer.test.mjs scripts/tutor-signals-shapes.test.mjs` is 38 tests, 38 passing, 0 failing.
  - The plan's verify line is run last, at the head where every record it reads is current, and it must exit 0. Its own exit code and tail are recorded in this task's report and in the verify ledger rather than in this Log, because a measurement taken inside the run cannot report the run — the same reading `wholeTree.run` records in `research/raw/m044-gate-shapes.json`.
  - Nothing was weakened to get there: no suite, tolerance, timeout, budget or pin was widened, no record was hand-edited, and the diff this task lands is the two re-derived records, this Log, and the two activation-settled pins named above.
- 2026-12-14: task reset to pending — copy-check and teardown-leak-shapes read it and it is stale; no task in this plan owns it, and the killed run advanced past its base
- 2026-12-14: task reset to pending — plan-files names scripts/teardown-leak.test.mjs as reading research/raw/m059-record-shapes.json, so it is declared beside the record it opens
- 2026-12-14: task reset to pending — the project verify is red on scripts/copy-check.test.mjs's coverage pin: M073 T002 shipped apps/angular-ai-devtools/src/app/panel-harnesses.ts and panel-shell.harness.ts with no copy-record row, and panel-shell.harness.spec.ts with no excluded row, so both records the pin reads are declared here and carry the rows the pin requires
- 2026-12-14: task reset to pending — plan-files names scripts/panel-copy.test.mjs as reading both copy records this task repairs, so the reader is declared beside the records it opens
- Landed paths: `apps/angular-ai-devtools/src/app/panel-demo.spec.ts`, `extension/panel/index.html`, `research/raw/m044-gate-shapes.json`, `research/raw/m056-gate-stability.json`, `research/raw/m073-verdict-claims.json`, `scripts/chunk-failure-claims.test.mjs`, `scripts/console-panel-record.test.mjs`, `scripts/console-panel-render.test.mjs`, `scripts/copy-check.test.mjs`, `scripts/ds-tokens.test.mjs`, `scripts/error-boundary-capture.test.mjs`, `scripts/gate-integrity-default-tasks.test.mjs`, `scripts/gate-integrity.test.mjs`, `scripts/gate-stability-record.test.mjs`, `scripts/guard-record-shapes.test.mjs`, `scripts/guard-verdict-claims.test.mjs`, `scripts/head-record.test.mjs`, `scripts/image-budget.test.mjs`, `scripts/locale-correctness-shapes.test.mjs`, `scripts/m067-verdict-claims.test.mjs`, `scripts/m068-verdict-claims.test.mjs`, `scripts/m069-verdict-claims.test.mjs`, `scripts/m072-verdict-claims.test.mjs`, `scripts/navigation-blocking.test.mjs`, `scripts/nx-config-policy.test.mjs`, `scripts/outlet-record-shapes.test.mjs`, `scripts/outlet-verdict-claims.test.mjs`, `scripts/overlay-verdict-claims.test.mjs`, `scripts/panel-bundle-budget.test.mjs`, `scripts/panel-styles.test.mjs`, `scripts/recordings-manifest.test.mjs`, `scripts/stability-capture.test.mjs`, `scripts/teardown-leak-shapes.test.mjs`, `scripts/token-baseline.test.mjs`, `scripts/tutor-answer.test.mjs`, `scripts/tutor-record-shapes.test.mjs`, `scripts/tutor-signals-shapes.test.mjs`, `scripts/m073-verdict-claims.test.mjs`, `research/raw/m059-record-shapes.json`, `scripts/teardown-leak.test.mjs`, `research/raw/m048-surface-copy.json`, `research/raw/m061-surface.json`, `scripts/panel-copy.test.mjs` — each is read from this tree, ready.
- 2026-12-14: T005 — the landing refused `research/raw/m073-verdict-claims.json` with `capture.head db797caae1c9 is not this head 1d38bc73e575`, so that recording is re-derived at this head by its own armed command, `M073_CAPTURE=1 node --test scripts/m073-verdict-claims.test.mjs`, beside the three records this task owns. The order is the one that lands: this Log entry and the `Landed paths:` line the landing wrote come first, because a Log write moves the census `scripts/gate-integrity.test.mjs` and `scripts/gate-stability-record.test.mjs` read; then `M044_CAPTURE=1 node --test scripts/gate-integrity.test.mjs`, then `M059_CAPTURE=1 node --test scripts/teardown-leak-shapes.test.mjs`, then the claims recording, and `M056_CAPTURE=1 node --test scripts/gate-stability-record.test.mjs` last because it pins head-shaped facts. Each was re-derived from its committed bytes (m044 257,899 B sha256 `3d003dce95af2103b5c2f585f878722252bbaa032472a9556c2392574a50ab58`, m059 59,302 B sha256 `412ee23cce0e214c8b8978c799670b2ba27aadcd2976f79bdd3c938bb2415da3`, m056 6,568 B sha256 `11246a279c8351d2c089c300388b5acf6d23290e7793063dfe9197f55d729f61`), the unarmed run left every byte where it was, and a second armed run moved none.
  - The panel's initial total, measured from the built output with `scripts/panel-bundle-budget.test.mjs`'s own `measureInitialTotal` after `npx nx run angular-ai-devtools:build-extension`: **603,713 B (603.71 kB) over 10 eager files**, against the **603.72 kB ceiling** — 535.44 kB pre-milestone plus M072's declared 68.28 kB — so 7 B of slack, the same 7 B M072 left. **The total did not move**: this milestone adds no product file the build imports, the two harnesses living in test code. `MILESTONE_BUDGET_MOVE` stays at M072's 68.28 kB, `PRE_MILESTONE_INITIAL_KB` stays 535.44 kB, and `EXPECTED_INITIAL_BUDGET` stays `520kb`/`1mb`; none of the three was edited.
  - `extension/panel/index.html` is tracked build output that no task owns: the rebuild reproduced HEAD's bytes exactly (no diff after the build), and it is restored with `git checkout -- extension/panel/index.html` in any case. It is not committed with this task, because it is not a product change.
  - `scripts/copy-check.test.mjs`'s coverage pin was red at this head and no task in this plan owned the repair: M073 T002 shipped `apps/angular-ai-devtools/src/app/panel-harnesses.ts` and `panel-shell.harness.ts` with no copy-record row and `panel-shell.harness.spec.ts` with no `excluded` row, so `research/raw/m061-surface.json` gains the two surface rows and `research/raw/m048-surface-copy.json` the one `excluded` row with its citation count recomputed 581 to 582 — the mechanism M062 T003, M063 T003 and M072 T006 used for the same pin, not a widened filter and not a weakened assertion. Both records are declared in `files:` with their readers, and the rows say in their own statements which milestone shipped the surfaces and which task recorded them.
- 2026-12-14: T005 — nothing was widened to reach the green: no suite, tolerance, timeout, budget or pin moved, and the records this Log names were written only by their own armed commands or by the row mechanism their own statements document.
