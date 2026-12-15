---
id: T012
title: Re-derive the shape records the repairs stale
wave: 10
status: pending
deps: [T011]
agent: null
base: null
worktree: null
task_branch: null
files:
  - apps/angular-ai-devtools/src/app/panel-demo.spec.ts
  - research/raw/m044-gate-shapes.json
  - research/raw/m055-record-shapes.json
  - research/raw/m059-record-shapes.json
  - scripts/chunk-failure-claims.test.mjs
  - scripts/copy-check.test.mjs
  - scripts/ds-tokens.test.mjs
  - scripts/gate-integrity-default-tasks.test.mjs
  - scripts/gate-integrity.test.mjs
  - scripts/guard-record-shapes.test.mjs
  - scripts/guard-verdict-claims.test.mjs
  - scripts/head-record.test.mjs
  - scripts/locale-correctness-shapes.test.mjs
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

# T012 — Re-derive the shape records the repairs stale

## Context

T011 repaired `scripts/panel-bundle-budget.test.mjs` and `scripts/outlet-verdict-claims.test.mjs`
and re-derived `research/raw/m054-style-read.json` and `research/raw/m052-webmcp-api.json`. Those
edits move the suite diff and declaration counts that `research/raw/m044-gate-shapes.json` records
and the record/shape counts that `research/raw/m059-record-shapes.json` and
`research/raw/m055-record-shapes.json` record; each record is written by its own armed writer and
never hand-edited.

- `research/raw/m044-gate-shapes.json` is written by `M044_CAPTURE=1 node --test
  scripts/gate-integrity.test.mjs`; its armed run also requires the task Log to be written first.
- `research/raw/m059-record-shapes.json` is written by
  `M059_CAPTURE=1 node --experimental-strip-types --test scripts/teardown-leak-shapes.test.mjs` and
  cites lines of the M044 record, so it runs after it.
- `research/raw/m055-record-shapes.json` is written by `M055_CAPTURE=1 node --test
  scripts/tutor-record-shapes.test.mjs` and reads the record census the other two feed.

`research/raw/m056-gate-stability.json` is T010's declaration: it reads both shape records and is
re-derived at T010's own head after this task lands.

## Approach

- Write this task's Log first with the claims it will make, since the armed captures read the task
  Logs; run `M044_CAPTURE=1 node --test scripts/gate-integrity.test.mjs`, then
  `M059_CAPTURE=1 node --experimental-strip-types --test scripts/teardown-leak-shapes.test.mjs`, then
  `M055_CAPTURE=1 node --test scripts/tutor-record-shapes.test.mjs`, each twice to prove the second
  armed run moves no byte.
- Run each suite unarmed after its capture and run the reader suites — `scripts/teardown-leak.test.mjs`,
  `scripts/tutor-answer.test.mjs`, `scripts/gate-integrity-default-tasks.test.mjs` — so a moved count
  reddens here rather than in T010's project verify.
- Touch no product source, no other record, no dependency and no manifest row; do not re-derive
  `research/raw/m056-gate-stability.json` here.
- Every suite the pinned-file closure names on a file this task changes is declared here and re-run
  where its assertion moves, so a landing cannot red a suite it did not declare; no earlier
  assertion is weakened and no expected count is loosened.

## Interface contract

None

## Intent coverage

- None

## Acceptance criteria

1. `research/raw/m044-gate-shapes.json` is re-derived at this head by its own armed writer after
   this task's Log is written; a second armed run moves no byte; its unarmed run and
   `scripts/gate-integrity-default-tasks.test.mjs` are green; its suite diff and whole-tree
   enumeration reflect T011's suite edits and the m054/m052 re-derivation.
2. `research/raw/m059-record-shapes.json` is re-derived after it by its own armed writer; a second
   armed run moves no byte; its unarmed run and `scripts/teardown-leak.test.mjs` are green and its
   citations of the M044 record resolve at this head.
3. `research/raw/m055-record-shapes.json` is re-derived after it by its own armed writer; a second
   armed run moves no byte; its unarmed run and `scripts/tutor-answer.test.mjs` are green at this
   head.
4. No record is hand-edited, no suite, count, pin or tolerance is weakened, and no product source or
   dependency changes; the Verify runs the three armed captures in dependency order, the reader
   suites, `npm run check`, and Prettier on every touched record.
5. The Log records each record's bytes and sha256 before and after, the captured head, and that the
   second armed run moved no byte.

## Verify

```bash
M044_CAPTURE=1 node --test scripts/gate-integrity.test.mjs && M059_CAPTURE=1 node --experimental-strip-types --test scripts/teardown-leak-shapes.test.mjs && M055_CAPTURE=1 node --test scripts/tutor-record-shapes.test.mjs && npm run check && npx prettier --check research/raw/m044-gate-shapes.json research/raw/m059-record-shapes.json research/raw/m055-record-shapes.json
```

## Log

- pending — sliced by the planner in the M075 build repair, wave 10. This Log records each record's bytes and sha256 before and after, the captured head, and that the second armed run moved no byte.
