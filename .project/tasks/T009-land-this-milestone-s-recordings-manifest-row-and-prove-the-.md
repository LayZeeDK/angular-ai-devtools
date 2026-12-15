---
id: T009
title: Land this milestone's recordings manifest row and prove the manifest
wave: 6
status: done
deps: [T006]
agent: build_T009
base: ae4c2306b02396c1a72b1f66890875e30923662f
worktree: null
task_branch: null
files:
  - apps/angular-ai-devtools/src/app/answer-block.component.spec.ts
  - apps/angular-ai-devtools/src/app/explainer-answer-record.spec.ts
  - apps/angular-ai-devtools/src/app/harness-loader-measure.spec.ts
  - apps/angular-ai-devtools/src/app/panel-demo.spec.ts
  - research/raw/m059-record-shapes.json
  - research/raw/m070-answer-blocks.json
  - scripts/answer-block.test.mjs
  - scripts/answer-record-shape.test.mjs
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
  - scripts/navigation-blocking.test.mjs
  - scripts/outlet-record-shapes.test.mjs
  - scripts/outlet-verdict-claims.test.mjs
  - scripts/recordings-manifest.test.mjs
  - scripts/recordings.json
  - scripts/teardown-leak-shapes.test.mjs
  - scripts/teardown-leak.test.mjs
  - scripts/token-baseline.test.mjs
  - scripts/tutor-answer.test.mjs
  - scripts/tutor-record-shapes.test.mjs
  - scripts/tutor-signals-shapes.test.mjs
  - scripts/extension-playwright-assertions.test.mjs
  - apps/angular-ai-devtools-extension-e2e/src/extension.spec.ts
---

# T009 — Land this milestone's recordings manifest row and prove the manifest

## Context

`scripts/recordings-manifest.test.mjs` asserts `scripts/recordings.json` on all four sides: every
row names a suite that exists, its suite mentions the record's basename and reads the row's
`M…_CAPTURE` arm, and the record's own `capture.command` names that suite and arm; and its reverse
derivation enumerates every `research/raw/*.json` record carrying a `capture.command` with an
`M…_CAPTURE=1` arm and requires a row for each. T006 landed the M074 claims census suite and its
record but deliberately left `scripts/recordings.json` untouched so that task stayed within the
authored-artefact ceiling; without the row, `scripts/recordings-manifest.test.mjs` and the project
verify are red.

This task adds exactly one row for the M074 claims record — recording
research/raw/m074-verdict-claims.json, suite scripts/m074-verdict-claims.test.mjs, arm
`M074_CAPTURE=1` — the suite T006 landed names the record's basename literally and reads the
`M074_CAPTURE` flag, and the record's `capture.command` names that suite and arm, so the join holds
on both sides. T001's row for research/raw/m074-extension-probe.json is already landed by T001.

Editing `scripts/recordings.json` brings the pinned-file closure's pinned suite set into this task
(listed in `files:`), and under plan-files that set requires the M070 answer-blocks record
(`research/raw/m070-answer-blocks.json`, pinned by its own reading so it is not re-captured) and
the tracked-head record `research/raw/m059-record-shapes.json`, which is re-derived at this head by
its own armed command. Neither record is hand-edited (N3).

## Approach

- Append the one row to `scripts/recordings.json` in the existing object shape:
  `{ "recording": "research/raw/m074-verdict-claims.json", "suite": "scripts/m074-verdict-claims.test.mjs", "arm": "M074_CAPTURE=1" }`.
  Do not edit any earlier row, do not change the file's two-space JSON formatting, and do not add a
  row for a record T001 already registered.
- Do not edit `scripts/m074-verdict-claims.test.mjs` or `research/raw/m074-verdict-claims.json`: the
  suite T006 landed already cites the record's basename literally and reads `M074_CAPTURE`, and the
  record's `capture.command` already names the suite and arm. If the manifest reddens naming the
  row, read the message and fix the row, not the census.
- Re-derive `research/raw/m059-record-shapes.json` at this head with its own armed command
  (`M059_CAPTURE=1 node --experimental-strip-types --test scripts/teardown-leak-shapes.test.mjs`)
  because plan-files requires it beside the writer suite the pinned closure declares and it is
  tracked-head; leave `research/raw/m070-answer-blocks.json` un-captured because its reading pins
  its head. No other record is written here (N3).
- Run `node --test scripts/recordings-manifest.test.mjs`; it must pass over the new row and the
  reverse derivation must find the M074 claims record. Run `npm run check` and
  `npx prettier --check` on every touched file. No product source, dependency or suite is changed;
  the records the closure requires are re-derived by their own commands only.

## Interface contract

None

## Intent coverage

- None

## Acceptance criteria

1. `scripts/recordings.json` carries one new row for `research/raw/m074-verdict-claims.json` whose
   `suite` is `scripts/m074-verdict-claims.test.mjs` and `arm` is `M074_CAPTURE=1`, beside the
   earlier rows unchanged; `node --test scripts/recordings-manifest.test.mjs` passes on all four
   sides and its reverse derivation finds the M074 claims record.
2. No earlier row is edited or removed, and no second row is added for a record already registered
   by T001.
3. `scripts/m074-verdict-claims.test.mjs` and `research/raw/m074-verdict-claims.json` are not
   changed by this task; `research/raw/m070-answer-blocks.json` is left un-captured (pinned by its
   reading).
4. `research/raw/m059-record-shapes.json` is re-derived at this head by its own armed command and
   its `capture.head` is this landing's head; no record is hand-edited (N3).
5. The Verify runs `scripts/recordings-manifest.test.mjs`, the armed m059 capture, `npm run check`,
   and `npx prettier --check` on every touched file; the Log records the row added, the manifest's
   pass reading (row count and the M074 row it found), and the m059 before/after bytes and head.

## Verify

```bash
node --test scripts/recordings-manifest.test.mjs && M059_CAPTURE=1 node --experimental-strip-types --test scripts/teardown-leak-shapes.test.mjs && npm run check && npx prettier --check scripts/recordings.json
```

Heavy: yes

## Log

- pending — sliced by the planner at M074's plan gate. This Log records the row added to `scripts/recordings.json`, the manifest suite's pass reading, the m059 record's before/after bytes and recorded head, and that no other record or suite was changed.
- 2026-12-15: task reset to pending — plan-files closure: they read scripts/recordings.json and the probe record
- 2026-12-15: task reset to pending — plan-files closure: reads scripts/recordings.json and the probe record
- 2026-12-15: task reset to pending — plan-files closure: reads scripts/recordings.json and the probe record
- 2026-12-15: T009 added one row to `scripts/recordings.json` (30 rows total): `research/raw/m074-verdict-claims.json` → suite `scripts/m074-verdict-claims.test.mjs`, arm `M074_CAPTURE=1`, beside the earlier rows unchanged. `node --test scripts/recordings-manifest.test.mjs` passes 5 tests in 2 suites with the reverse derivation finding the M074 claims record; mutants that drop the new row or alter its suite redden naming the field and the record's own `capture.command`, and the manifest was restored byte-identically (sha256 e895343720bf57e394bfc70b7cb8ce867008b9bb78c7512e32e03e10f2b40488). `research/raw/m059-record-shapes.json` was re-derived at head 12aa92a45c0c7c63d5fe2d528a463f90faa1cfe1 by its own armed command from 59302 bytes / sha256 2d329bf6285c23c2b54d292066269d0f736ff182e5d6fcc093187e2e17d6598b (head d3a4ee956fca238e0a4d0c6d041088836b603c50) to 59302 bytes / sha256 4d2b5987cc81488222ed81998314a6dc83c4bf57140bd5d40e544953746cc440 (head 12aa92a45c0c7c63d5fe2d528a463f90faa1cfe1); `research/raw/m070-answer-blocks.json` was left un-captured, pinned by its reading; no other record or suite was changed.
- Landed paths: `apps/angular-ai-devtools/src/app/answer-block.component.spec.ts`, `apps/angular-ai-devtools/src/app/explainer-answer-record.spec.ts`, `apps/angular-ai-devtools/src/app/harness-loader-measure.spec.ts`, `apps/angular-ai-devtools/src/app/panel-demo.spec.ts`, `research/raw/m059-record-shapes.json`, `research/raw/m070-answer-blocks.json`, `scripts/answer-block.test.mjs`, `scripts/answer-record-shape.test.mjs`, `scripts/chunk-failure-claims.test.mjs`, `scripts/copy-check.test.mjs`, `scripts/ds-tokens.test.mjs`, `scripts/gate-integrity-default-tasks.test.mjs`, `scripts/gate-integrity.test.mjs`, `scripts/guard-record-shapes.test.mjs`, `scripts/guard-verdict-claims.test.mjs`, `scripts/head-record.test.mjs`, `scripts/m067-verdict-claims.test.mjs`, `scripts/m068-verdict-claims.test.mjs`, `scripts/m069-verdict-claims.test.mjs`, `scripts/m072-verdict-claims.test.mjs`, `scripts/m073-verdict-claims.test.mjs`, `scripts/navigation-blocking.test.mjs`, `scripts/outlet-record-shapes.test.mjs`, `scripts/outlet-verdict-claims.test.mjs`, `scripts/recordings-manifest.test.mjs`, `scripts/recordings.json`, `scripts/teardown-leak-shapes.test.mjs`, `scripts/teardown-leak.test.mjs`, `scripts/token-baseline.test.mjs`, `scripts/tutor-answer.test.mjs`, `scripts/tutor-record-shapes.test.mjs`, `scripts/tutor-signals-shapes.test.mjs`, `scripts/extension-playwright-assertions.test.mjs`, `apps/angular-ai-devtools-extension-e2e/src/extension.spec.ts` — each is read from this tree, ready.
