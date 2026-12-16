---
id: T009
title: Re-derive the shape records this milestone's suites and records stale
wave: 9
status: pending
deps: [T008]
agent: null
base: null
worktree: null
task_branch: null
files:
  - apps/angular-ai-devtools/src/app/panel-demo.spec.ts
  - apps/angular-ai-devtools/src/app/story-explain.component.spec.ts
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
  - scripts/m075-verdict-claims.test.mjs
  - scripts/m076-verdict-claims.test.mjs
  - scripts/m077-verdict-claims.test.mjs
  - scripts/navigation-blocking.test.mjs
  - scripts/outlet-record-shapes.test.mjs
  - scripts/outlet-verdict-claims.test.mjs
  - scripts/recordings-manifest.test.mjs
  - scripts/story-explain-inputs.test.mjs
  - scripts/story-explain-mutants.test.mjs
  - scripts/story-explain.test.mjs
  - scripts/story-gap-inputs.test.mjs
  - scripts/story-gap-mutants.test.mjs
  - scripts/story-gap.test.mjs
  - scripts/storybook-mutants.test.mjs
  - scripts/teardown-leak-shapes.test.mjs
  - scripts/teardown-leak.test.mjs
  - scripts/token-baseline.test.mjs
  - scripts/tutor-answer.test.mjs
  - scripts/tutor-record-shapes.test.mjs
  - scripts/tutor-signals-shapes.test.mjs
  - research/raw/m077-story-explain-inputs.json
  - research/raw/m078-ds-story-inputs.json
---

# T009 — Re-derive the shape records this milestone's suites and records stale

## Context

Three records this repository keeps pin counts this milestone moved, and none is hand-edited.

`research/raw/m044-gate-shapes.json` is written by `scripts/gate-integrity.test.mjs` under
`M044_CAPTURE=1`: it derives the suite diff and enumerates every suite on disk, plus this
milestone's new suites — the measurement suite, the variants suite, the Storybook application suite,
the panel-unchanged suite, the mutants suite and the census suite — and it cites lines of the gate
stages it measures. Its armed capture refuses a run whose task Logs carry no claim yet, so this
task's Log is written before it runs.

`research/raw/m059-record-shapes.json` is written by `scripts/teardown-leak-shapes.test.mjs` under
`M059_CAPTURE=1`: it counts the suites, the extension modules and the records under `research/raw/` —
plus this milestone's new suites and its new records — and it cites lines of the M044 record, so it
is re-derived after that record and not before.

`research/raw/m055-record-shapes.json` is written by `scripts/tutor-record-shapes.test.mjs` under
`M055_CAPTURE=1`: it maps every measured record on disk and re-derives every citation and artefact
path it resolves, so the new records and new suites move its map and its counts; it pins the head it
was captured at in its own `capture.head`, so it is re-derived at this head after the other two.

All three are tracked-head records, so re-deriving them at this head is what makes them current, and a
second armed run of each must move no byte. T007 landed the manifest row and T008 updated the two
fixture suites and their records; T010 re-derives the stability record, which reads these shape
records, and runs the project verify last.

## Approach

- Write this task's Log entry first, with the claims it will make: the three records re-derived at this
  head, each byte-stable on a second armed run, and no record hand-edited.
- `M044_CAPTURE=1 node --test scripts/gate-integrity.test.mjs` re-derives
  `research/raw/m044-gate-shapes.json` at this head; run it a second time armed and confirm no byte
  moved, then run the suite unarmed and confirm it is green with its `SUITE_DIFF_REASONS` rows for
  this milestone's new suites in place.
- `M059_CAPTURE=1 node --experimental-strip-types --test scripts/teardown-leak-shapes.test.mjs`
  re-derives `research/raw/m059-record-shapes.json` at this head, after the M044 record, for the same
  reason; a second armed run moves no byte and the unarmed run is green with its citations of the M044
  record resolving.
- `M055_CAPTURE=1 node --test scripts/tutor-record-shapes.test.mjs` re-derives
  `research/raw/m055-record-shapes.json` at this head, after both shape records, for the same reason; a
  second armed run moves no byte and the unarmed run is green with its map carrying the new records
  and its citations resolving.
- Re-run the suites that read these records — `scripts/teardown-leak.test.mjs` among them — so a moved
  count reddens here rather than in the project verify.
- Touch no product source, no dependency, no manifest row and no other record;
  `extension/panel/index.html` is not rebuilt by this task's Verify and is not declared.

- Every suite the pinned-file closure names on a file this task changes is declared here and re-run
  where its assertion moves, so a landing cannot red a suite it did not declare; no earlier assertion
  is weakened and no expected count is loosened.

## Interface contract

None

## Intent coverage

- None

## Acceptance criteria

1. `research/raw/m044-gate-shapes.json` is re-derived at this head by
   `M044_CAPTURE=1 node --test scripts/gate-integrity.test.mjs`; a second armed run moves no byte and
   the unarmed run is green; its suite enumeration includes this milestone's new suites and its
   capture is at this landing's head; `scripts/gate-integrity.test.mjs` carries a
   `SUITE_DIFF_REASONS` row for each new suite.
2. `research/raw/m059-record-shapes.json` is re-derived at this head, after the M044 record, by
   `M059_CAPTURE=1 node --experimental-strip-types --test scripts/teardown-leak-shapes.test.mjs`; a
   second armed run moves no byte and the unarmed run is green; its counts include the new suites and
   the new records, and its citations of the M044 record resolve at this head.
3. `research/raw/m055-record-shapes.json` is re-derived at this head, after both shape records, by
   `M055_CAPTURE=1 node --test scripts/tutor-record-shapes.test.mjs`; a second armed run moves no byte
   and the unarmed run is green; its map carries the new records and every citation and artefact path
   resolves.
4. None of the three records is hand-edited and no suite, count, pin or tolerance is weakened to reach
   the green; the suites that read them are re-run green.
5. The Verify runs the three armed captures in dependency order, the unarmed transports and
   `scripts/teardown-leak.test.mjs`, `npm run check` and `npx prettier --check` on every touched file;
   the Log records each record's bytes and sha256 before and after and the head each was captured at.

## Verify

```bash
M044_CAPTURE=1 node --test scripts/gate-integrity.test.mjs && M059_CAPTURE=1 node --experimental-strip-types --test scripts/teardown-leak-shapes.test.mjs && M055_CAPTURE=1 node --test scripts/tutor-record-shapes.test.mjs && node --experimental-strip-types --test scripts/gate-integrity.test.mjs scripts/teardown-leak.test.mjs && npm run check && npx prettier --check research/raw/m044-gate-shapes.json research/raw/m059-record-shapes.json research/raw/m055-record-shapes.json scripts/gate-integrity.test.mjs scripts/teardown-leak-shapes.test.mjs scripts/tutor-record-shapes.test.mjs
```

## Log

- pending — sliced by the planner at M078's plan gate. This Log records each re-derived record's bytes and sha256 before and after, the head recorded, the suite enumeration and counts the records now carry, and that no record was hand-edited.
- 2026-12-16: task reset to pending — plan-files requires research/raw/m077-story-explain-inputs.json declared by T009
- 2026-12-16: task reset to pending — plan-files requires research/raw/m078-ds-story-inputs.json declared by T009
