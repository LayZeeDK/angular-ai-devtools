---
id: T011
title: Repair the budget move, the held-out row mutant and the stale m054/m052 citations
wave: 9
status: pending
deps: []
agent: null
base: null
worktree: null
task_branch: null
files:
  - apps/angular-ai-devtools/src/app/panel-demo.spec.ts
  - research/raw/m052-webmcp-api.json
  - research/raw/m054-style-read.json
  - scripts/gate-integrity.test.mjs
  - scripts/image-budget.test.mjs
  - scripts/outlet-verdict-claims.test.mjs
  - scripts/panel-bundle-budget.test.mjs
  - scripts/visual-qa-style-read.test.mjs
  - scripts/visual-qa-style.test.mjs
  - scripts/webmcp-api.test.mjs
  - scripts/webmcp-audit.test.mjs
  - scripts/webmcp-execute-tool.test.mjs
---

# T011 — Repair the budget move, the held-out row mutant and the stale m054/m052 citations

## Context

T010's project verify at head `3ea5918486e5299234758ff4a51f00ddcd28776b` was red on four
pre-existing defects in files T010 does not own; this task closes the three that change source or
record bytes, and T012 re-derives the shape records the whole repair stales.

1. The panel initial bundle measures 603.73 kB (603,727 B) against the 603.72 kB ceiling that
   `scripts/panel-bundle-budget.test.mjs:110` records as `MILESTONE_BUDGET_MOVE`'s cumulative move:
   T003 added the lazy panel surface's `story-index` route name to the eager route table, so
   the built panel's main.js grew 14 B (160,694 B → 160,708 B). Both
   `scripts/panel-bundle-budget.test.mjs` and `scripts/image-budget.test.mjs` fail because
   `scripts/image-budget.test.mjs` imports the same `MILESTONE_BUDGET_MOVE` and
   `MILESTONE_INITIAL_KB` from `scripts/panel-bundle-budget.test.mjs`. The repair is the repo's own
   declared-move mechanism — never a silent raise: `MILESTONE_BUDGET_MOVE` records M075's 0.01 kB
   share with its measured byte cost and both milestones' cumulative shares.
2. `scripts/outlet-verdict-claims.test.mjs:1786` finds the `## Held-out checks` heading with an
   unanchored `planSource.indexOf(heading)`. M075's PLAN.md names that section in Wave 5's prose
   before its real heading at `.project/plan/PLAN.md:166`, so the mutant writes its table into the
   Wave 5 paragraph while the reader still reads the original table and bullets; deleting a mapping
   row then changes nothing the reader reads, so the mutant passes. The same fixture in
   `scripts/guard-verdict-claims.test.mjs:1877` was already anchored to a line start for M075 in
   T007; this task applies the same fix so the mutant reddens naming the lost edge.
3. `research/raw/m054-style-read.json` cites 24 lines of `extension/background.js`,
   `extension/relay.js` and `extension/manifest.json` that T004's storybook additions shifted
   (including `extension/manifest.json:39` which now reads `],`), and
   `research/raw/m052-webmcp-api.json` cites `extension/manifest.json:39` as `"world": "MAIN"`
   where the line now sits at `:41`. Neither record carries an armed capture command in its own
   suite (`scripts/visual-qa-style-read.test.mjs` and `scripts/webmcp-api.test.mjs` read the record
   and never write it; the precedence is M069 T007 and M072 T007, which re-derived records with no
   capture arm by a deterministic script rather than editing citations by hand).

`research/raw/m044-gate-shapes.json`, `research/raw/m059-record-shapes.json`,
`research/raw/m055-record-shapes.json` and `research/raw/m056-gate-stability.json` all read this
tree's suites or records, so T012 re-derives the three shape records after this task lands and T010
re-derives the stability record at its own head.

## Approach

- In `scripts/panel-bundle-budget.test.mjs`, update `MILESTONE_BUDGET_MOVE` to name `M075`, to carry
  the cumulative declared cost 68.29 kB, and to state in its `reason` both shares: M072's 68.28 kB and
  M075's 0.01 kB, measured at 603,727 B (603.73 kB) after a plain
  `npx nx run angular-ai-devtools:build-extension`, tracing the 14 B to main.js 160,694 B →
  160,708 B. Keep `PRE_MILESTONE_INITIAL_KB` at 535.44, `EXPECTED_INITIAL_BUDGET` at 520kb/1mb, and
  `MILESTONE_INITIAL_KB` derived as baseline plus declared cost (603.73 kB). No other assertion or
  number moves; `scripts/image-budget.test.mjs` reads the same exported constant.
- In `scripts/outlet-verdict-claims.test.mjs`, anchor `planWithHeldOutRows`'s heading lookup to a line
  start (`planSource.indexOf(\`\n${heading}\`)` and the rest-from newline after the heading), with
  the comment naming M075's Wave 5 prose, exactly as `scripts/guard-verdict-claims.test.mjs` already
  does. Do not weaken any assertion: the row-delete mutant must still fail and name the lost edge.
- Re-derive `research/raw/m054-style-read.json` and `research/raw/m052-webmcp-api.json` through a
  deterministic scratchpad writer (not shipped) that reads each file's previous lines from git, maps
  each cited old line to its current line by sequence alignment, refuses an unmapped citation, and
  rewrites each citation's line/text from the line it now reads plus the prose line references; the
  m054 `capture.how` records this re-read as M072's did. No record is hand-edited line by line.
- Do not touch product source under `apps/angular-ai-devtools/src` or `extension/`, do not install
  dependencies, and do not edit `research/raw/m044-gate-shapes.json`,
  `research/raw/m059-record-shapes.json`, `research/raw/m055-record-shapes.json` or
  `research/raw/m056-gate-stability.json` — T012 and T010 own those re-derivations.
- Every suite the pinned-file closure names on a file this task changes is declared here and re-run
  where its assertion moves, so a landing cannot red a suite it did not declare; no earlier
  assertion is weakened and no expected count is loosened.

## Interface contract

None

## Intent coverage

- None

## Acceptance criteria

1. `scripts/panel-bundle-budget.test.mjs` declares M075's budget move in `MILESTONE_BUDGET_MOVE`
   with milestone `M075`, cumulative cost 68.29 kB, a reason naming the measured 603,727 B
   (603.73 kB), main.js 160,708 B (up 14 B), M072's 68.28 kB share and M075's 0.01 kB share; a
   fresh `npx nx run angular-ai-devtools:build-extension` leaves
   `node --test scripts/panel-bundle-budget.test.mjs scripts/image-budget.test.mjs` green, and a
   mutant raising the measured total to 603.74 kB reddens naming the ceiling.
2. `scripts/outlet-verdict-claims.test.mjs`'s row-delete mutant passes the untouched copy and fails
   when a mapping row is deleted, with the failure naming the deleted edge and reading the real
   `## Held-out checks` section; `node --test scripts/outlet-verdict-claims.test.mjs` is green, and
   the unanchored `planSource.indexOf(heading)` pattern is absent from `scripts/*.test.mjs`
   (the same fixture in `scripts/guard-verdict-claims.test.mjs` is already line-anchored).
3. `research/raw/m054-style-read.json` is re-derived at this head by a deterministic writer: every
   citation re-reads the line it quotes, the 24 shifted lines now name their lines, the two prose
   `extension/background.js` ranges follow the file, and `node --test
   scripts/visual-qa-style-read.test.mjs scripts/visual-qa-style.test.mjs` is green including the
   recording's mutants.
4. `research/raw/m052-webmcp-api.json` is re-derived at this head by a deterministic writer: its
   `extension/manifest.json` citation and prose reference name line 41 quoting `"world": "MAIN"`,
   and `node --test scripts/webmcp-api.test.mjs scripts/webmcp-audit.test.mjs
   scripts/webmcp-execute-tool.test.mjs` is green including the doctored-citation mutant.
5. No suite, tolerance, timeout, budget or pin is weakened, no dependency is installed, no product
   source under `extension/` or `apps/angular-ai-devtools/src` is edited, and no record is
   hand-edited; the Verify runs the fixed suites, the build, `npm run check` and Prettier on every
   touched file.
6. The Log records each defect's red reading before the fix and green reading after, the budget
   measurement with the eager-file byte total, the m054/m052 citation counts and bytes/sha256 before
   and after, and the `extension/panel/index.html` restore.

## Verify

```bash
node scripts/ensure-sidecar-deps.mjs && npx nx run angular-ai-devtools:build-extension && git checkout -- extension/panel/index.html && node --test scripts/panel-bundle-budget.test.mjs scripts/image-budget.test.mjs scripts/outlet-verdict-claims.test.mjs scripts/visual-qa-style-read.test.mjs scripts/visual-qa-style.test.mjs scripts/webmcp-api.test.mjs scripts/webmcp-audit.test.mjs scripts/webmcp-execute-tool.test.mjs && npm run check && npx prettier --check scripts/panel-bundle-budget.test.mjs scripts/outlet-verdict-claims.test.mjs research/raw/m054-style-read.json research/raw/m052-webmcp-api.json
```

## Log

- pending — sliced by the planner in the M075 build repair, wave 9. This Log records the red-before and green-after reading for each defect, the budget measurement, the m054/m052 citation counts and bytes/sha256 before and after, and that `extension/panel/index.html` was restored after the rebuild.
