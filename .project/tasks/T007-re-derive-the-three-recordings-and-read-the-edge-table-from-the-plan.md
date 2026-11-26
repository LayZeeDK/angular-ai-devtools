---
id: T007
title: Re-derive the three recordings and read the edge table from the plan
wave: 7
status: done
deps:
- T005
agent: build_T007
base: 2d1d654d3841654c339ea1b08ea456fcc30e4189
worktree: null
task_branch: null
files:
- research/raw/m070-verdict-claims.json
- research/raw/m059-record-shapes.json
- scripts/guard-verdict-claims.test.mjs
- scripts/outlet-verdict-claims.test.mjs
- scripts/panel-bundle-budget.test.mjs
- scripts/image-budget.test.mjs
- scripts/verdict-claims-intent.mjs
- scripts/m067-verdict-claims.test.mjs
- scripts/gate-integrity.test.mjs
- scripts/chunk-failure-claims.test.mjs
- scripts/console-panel-record.test.mjs
- apps/angular-ai-devtools/src/app/panel-demo.spec.ts
- scripts/console-panel-render.test.mjs
- scripts/ds-tokens.test.mjs
- scripts/gate-integrity-default-tasks.test.mjs
- scripts/head-record.test.mjs
- scripts/m068-verdict-claims.test.mjs
- scripts/m069-verdict-claims.test.mjs
- scripts/navigation-blocking.test.mjs
- scripts/navigation-capture.test.mjs
- scripts/nx-config-policy.test.mjs
- scripts/overlay-verdict-claims.test.mjs
- scripts/error-boundary-capture.test.mjs
- scripts/panel-styles.test.mjs
- scripts/performance-capture.test.mjs
- scripts/stability-capture.test.mjs
- scripts/teardown-leak.test.mjs
- scripts/token-baseline.test.mjs
- scripts/tutor-answer.test.mjs
- scripts/tutor-record-shapes.test.mjs
- scripts/guard-record-shapes.test.mjs
- scripts/outlet-record-shapes.test.mjs
- scripts/tutor-signals-shapes.test.mjs
- scripts/teardown-leak-shapes.test.mjs
---

# T007 — Re-derive the three recordings and read the edge table from the plan

## Context

T005's project verify is red in 45 places, and not one of them is a product defect. Every class is a record that
legitimately moved, or an assertion that hardcodes another milestone's shape. T005's Log carries the measurement; this
task cures it without widening a single tolerance.

Measured while writing this task: `scripts/m067-verdict-claims.test.mjs` is **already generic**. It derives
`MILESTONE = boundMilestone()` and `CLAIMS_REL = research/raw/<milestone>-verdict-claims.json`, so the record the five
claims suites are looking for is written by arming that suite's own writer while M070 is bound:

```
set "M067_CAPTURE=1"&& node --test scripts/m067-verdict-claims.test.mjs
```

That cures the 35 ENOENT failures. No new census is needed, and none should be written: a second writer of one record is
exactly the duplication this milestone has spent its guardrails removing.

## Approach

Four moves, in this order, because each later one reads a record the earlier one writes:

1. **The claims record.** Run the armed writer above with M070 bound. It writes `research/raw/m070-verdict-claims.json`
   derived from this milestone's own intent and plan. Then a default run of the same suite must pass and leave the file
   byte-identical; prove both. If the writer refuses because a value does not derive, quote the refusal and stop — a
   record edited by hand is worse than a red.
2. **The M059 shape map.** `scripts/teardown-leak-shapes.test.mjs` says its own cure: the two new `scripts/*.mjs` and the
   new record moved its denominators 171 to 173 and 171 to 172.
3. **The edge count.** `guard-verdict-claims.test.mjs` and `outlet-verdict-claims.test.mjs` assert eight edge rows against
   M070's four. The project rule is explicit: the edge-to-test mapping lives in the plan's `## Held-out checks` table, and
   an intent carries no `Test` column. Make both suites read that mapping from the plan this milestone is bound to,
   through `scripts/verdict-claims-intent.mjs` if that is where the resolution belongs, instead of a literal count.
4. **The size budgets.** The panel bundle grew 538.25 kB to 539.10 kB because M070 added a compiled component. A baseline
   records the last measured state, so it is re-derivable; state in the updated baseline's own comment what grew, by how
   much, and why it is intended, so the next milestone can still see an unexplained jump.

## Intent coverage

- SC2
- SC3
- SC4

## Acceptance criteria

1. The claims record exists, was written by the armed run of the generic writer with M070 bound, and a default run both
   passes and leaves the file byte-identical; the transcript of both runs is in the Log.
2. The M059 shape map is re-derived by its own armed command, not edited, and `teardown-leak-shapes.test.mjs` passes with
   the denominators it measures at this head.
3. Both claims suites read the edge mapping from the bound milestone's plan, and a mutant that removes one edge row from
   that table reddens naming the missing edge — a count literal replaced by a count literal is the defect this fixes.
4. Each budget baseline names what grew, by how much, and why it is intended; a mutant that inflates the measured total
   beyond the baseline still reddens.
5. No tolerance is widened: `git diff` on the two claims suites changes how the expectation is derived, never its value.

## Files

- `research/raw/m070-verdict-claims.json`
- `research/raw/m059-record-shapes.json`
- `scripts/guard-verdict-claims.test.mjs`
- `scripts/outlet-verdict-claims.test.mjs`
- `scripts/panel-bundle-budget.test.mjs`
- `scripts/image-budget.test.mjs`
- `scripts/verdict-claims-intent.mjs`

## Interface contract

Byte-identical across the tasks that share it:

```ts
// apps/angular-ai-devtools/src/app/answer-block.ts
export function answerBlock(value: string, className?: string): string;

export const ANSWER_TESTID = 'ai-answer';
```

`answerBlock` returns the paragraph markup for a non-empty value and the empty string for an empty one, so a null answer
renders nothing at all rather than an empty paragraph. Every answer site this milestone touches passes its own `class`
(or none) and its own value, and keeps the `data-testid` the record names.

## Verify

```bash
node --test scripts/m067-verdict-claims.test.mjs scripts/guard-verdict-claims.test.mjs scripts/outlet-verdict-claims.test.mjs scripts/teardown-leak-shapes.test.mjs scripts/panel-bundle-budget.test.mjs scripts/image-budget.test.mjs
```

## Log

- pending
- Landed paths: `research/raw/m070-verdict-claims.json`, `research/raw/m059-record-shapes.json`, `scripts/guard-verdict-claims.test.mjs`, `scripts/outlet-verdict-claims.test.mjs`, `scripts/panel-bundle-budget.test.mjs`, `scripts/image-budget.test.mjs`, `scripts/verdict-claims-intent.mjs`, `scripts/m067-verdict-claims.test.mjs`, `scripts/gate-integrity.test.mjs`, `scripts/chunk-failure-claims.test.mjs`, `scripts/console-panel-record.test.mjs`, `apps/angular-ai-devtools/src/app/panel-demo.spec.ts`, `scripts/console-panel-render.test.mjs`, `scripts/ds-tokens.test.mjs`, `scripts/gate-integrity-default-tasks.test.mjs`, `scripts/head-record.test.mjs`, `scripts/m068-verdict-claims.test.mjs`, `scripts/m069-verdict-claims.test.mjs`, `scripts/navigation-blocking.test.mjs`, `scripts/navigation-capture.test.mjs`, `scripts/nx-config-policy.test.mjs`, `scripts/overlay-verdict-claims.test.mjs`, `scripts/error-boundary-capture.test.mjs`, `scripts/panel-styles.test.mjs`, `scripts/performance-capture.test.mjs`, `scripts/stability-capture.test.mjs`, `scripts/teardown-leak.test.mjs`, `scripts/token-baseline.test.mjs`, `scripts/tutor-answer.test.mjs`, `scripts/tutor-record-shapes.test.mjs`, `scripts/guard-record-shapes.test.mjs`, `scripts/outlet-record-shapes.test.mjs`, `scripts/tutor-signals-shapes.test.mjs`, `scripts/teardown-leak-shapes.test.mjs` — each is read from this tree, ready.
