---
id: T010
title: Re-derive the gate-shape and record-shape records this milestone's suites stale
wave: 10
status: pending
deps: [T009]
agent: null
base: null
worktree: null
task_branch: null
files:
  - research/raw/m044-gate-shapes.json
  - research/raw/m059-record-shapes.json
  - scripts/gate-integrity.test.mjs
  - scripts/teardown-leak-shapes.test.mjs
  - scripts/teardown-leak.test.mjs
  - scripts/tutor-record-shapes.test.mjs
  - scripts/showcase-panel-unchanged.test.mjs
  - scripts/recordings-manifest.test.mjs
  - apps/angular-ai-devtools/src/app/panel-demo.spec.ts
  - scripts/capability-guidance-inputs.test.mjs
  - scripts/chunk-failure-claims.test.mjs
  - scripts/copy-check.test.mjs
  - scripts/ds-panel-unchanged.test.mjs
  - scripts/prompt-capability-guide.test.mjs
  - scripts/showcase-stories-inputs.test.mjs
  - scripts/ds-story-inputs.test.mjs
  - scripts/ds-story-mutants.test.mjs
  - scripts/ds-tokens.test.mjs
  - scripts/gate-integrity-default-tasks.test.mjs
  - scripts/guard-record-shapes.test.mjs
  - scripts/prompt-capability.test.mjs
  - scripts/tutor-answer.test.mjs
  - scripts/guard-verdict-claims.test.mjs
  - scripts/head-record.test.mjs
  - scripts/m067-verdict-claims.test.mjs
  - scripts/m068-verdict-claims.test.mjs
  - scripts/m069-verdict-claims.test.mjs
  - scripts/m072-verdict-claims.test.mjs
  - scripts/m073-verdict-claims.test.mjs
  - scripts/m074-verdict-claims.test.mjs
  - scripts/m075-verdict-claims.test.mjs
  - scripts/m076-verdict-claims.test.mjs
  - scripts/locale-correctness-shapes.test.mjs
  - scripts/m077-verdict-claims.test.mjs
  - scripts/m078-verdict-claims.test.mjs
  - scripts/m079-verdict-claims.test.mjs
  - scripts/m080-verdict-claims.test.mjs
  - scripts/navigation-blocking.test.mjs
  - scripts/outlet-record-shapes.test.mjs
  - scripts/outlet-verdict-claims.test.mjs
  - scripts/prompt-capability-unchanged.test.mjs
  - scripts/story-explain-inputs.test.mjs
  - scripts/story-explain-mutants.test.mjs
  - apps/angular-ai-devtools/src/app/story-explain.component.spec.ts
  - scripts/story-gap-inputs.test.mjs
  - scripts/story-gap-mutants.test.mjs
  - scripts/storybook-mutants.test.mjs
  - scripts/token-baseline.test.mjs
  - scripts/tutor-signals-shapes.test.mjs
  - scripts/story-explain.test.mjs
  - scripts/story-gap.test.mjs
  - scripts/defer-payload-unchanged.test.mjs
  - scripts/defer-payload-cost-inputs.test.mjs
  - scripts/defer-payload-record-shape.test.mjs
  - scripts/m081-verdict-claims.test.mjs
---

# T010 — Re-derive the gate-shape and record-shape records this milestone's suites stale

## Context

Two records this repository keeps pin counts this milestone moved, and neither is hand-edited.

`research/raw/m044-gate-shapes.json` is written by `scripts/gate-integrity.test.mjs` under
`M044_CAPTURE=1`: it derives the suite diff and enumerates every suite on disk, plus this milestone's
seven new suites — the baseline inputs suite, the cost suite, the record-shape suite, the cannot-tell
suite, the pane suite, the unchanged suite and the verdict-claims census suite — and it cites lines
of the gate stages it measures. Its armed capture refuses a run whose task Logs carry no claim yet,
so this task's Log is written before it runs.

`research/raw/m059-record-shapes.json` is written by `scripts/teardown-leak-shapes.test.mjs` under
`M059_CAPTURE=1`: it counts the suites, the extension modules and the records under `research/raw/`
— plus this milestone's new suites and its three new records (the baseline inputs record, the
defer-payload record and the verdict-claims census) — and it cites lines of the M044 record, so it
is re-derived after that record and not before.

All suite-changing tasks landed before this one: T001 added the baseline suite and record, T002 the
pure join, its record and suite, T003 the record-shape suite, T004 the cannot-tell suite, T005 the
panel surface, its suite and the M061 record re-derivation, T006 the unchanged suite, T007 the
census suite and record, T008 the census manifest row and T009 the three fixture readings and
records. T011 re-derives the tutor shape record after these, T012 the two story fixture records
after the shape records, and T013 the stability record and the project verify last.

## Approach

- Write this task's Log entry first, with the claims it will make: the two records re-derived at
  this head, each byte-stable on a second armed run, and no record hand-edited.
- `M044_CAPTURE=1 node --test scripts/gate-integrity.test.mjs` re-derives
  `research/raw/m044-gate-shapes.json` at this head; run it a second time armed and confirm no byte
  moved, then run the suite unarmed and confirm it is green with its `SUITE_DIFF_REASONS` rows for
  this milestone's new suites in place. Where a fixed reading inside the suite must move to the
  value this head measures — a suite count, a cited line or a declaration count — the honest update
  is made here and named in the Log, with no other assertion weakened.
- `M059_CAPTURE=1 node --experimental-strip-types --test scripts/teardown-leak-shapes.test.mjs`
  re-derives `research/raw/m059-record-shapes.json` at this head, after the M044 record, for the
  same reason; a second armed run moves no byte and the unarmed run is green with its citations of
  the M044 record resolving. Where a fixed reading inside the suite must move honestly, it is made
  here and named in the Log, with no other assertion weakened.
- Re-run the suites that read these records — `scripts/gate-integrity.test.mjs` and
  `scripts/teardown-leak.test.mjs` among them — so a moved count reddens here rather than in the
  project verify.
- Touch no product source, fixture, manifest row, task log and no other record;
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
   the unarmed run is green; its suite enumeration includes this milestone's seven new suites and
   its capture is at this landing's head; `scripts/gate-integrity.test.mjs` carries a
   `SUITE_DIFF_REASONS` row for each new suite.
2. `research/raw/m059-record-shapes.json` is re-derived at this head, after the M044 record, by
   `M059_CAPTURE=1 node --experimental-strip-types --test scripts/teardown-leak-shapes.test.mjs`; a
   second armed run moves no byte and the unarmed run is green; its counts include the new suites
   and the three new records, and its citations of the M044 record resolve at this head.
3. Neither record is hand-edited and no suite, count, pin or tolerance is weakened to reach the
   green; any fixed reading that moved is the value this head measures and is named in the Log; the
   suites that read them — `scripts/gate-integrity.test.mjs` and `scripts/teardown-leak.test.mjs` —
   are re-run green at this head.
4. No product source, fixture, manifest row or other record is touched and no task Log is edited
   after the captures; the tracked panel entry is not rebuilt or declared here.
5. The Verify runs the two armed captures in dependency order, the unarmed transport of both
   suites, `npm run check` and ends with `npx prettier --check` on every touched file; the Log
   records each record's bytes and sha256 before and after, the head each was captured at and the
   moved readings, and the placeholder Log line names no path.

## Verify

```bash
M044_CAPTURE=1 node --experimental-strip-types --test scripts/gate-integrity.test.mjs && M059_CAPTURE=1 node --experimental-strip-types --test scripts/teardown-leak-shapes.test.mjs && node --experimental-strip-types --test scripts/gate-integrity.test.mjs scripts/teardown-leak.test.mjs && npm run check && npx prettier --check research/raw/m044-gate-shapes.json research/raw/m059-record-shapes.json scripts/gate-integrity.test.mjs scripts/teardown-leak-shapes.test.mjs
```

## Log

- pending — sliced by the planner at M081's plan gate. This Log records each re-derived record's bytes and sha256 before and after, the head recorded, the suite enumeration and counts the records now carry, any fixed reading updated honestly and that no record was hand-edited.
- 2026-12-17: task reset to pending — plan-files named research/raw/m078-ds-story-inputs.json, research/raw/m077-story-explain-inputs.json, research/raw/m076-story-gap-inputs.json and research/raw/m055-record-shapes.json undeclared by T010 (written by declared suites scripts/ds-story-inputs.test.mjs, scripts/story-explain-inputs.test.mjs, scripts/story-gap-inputs.test.mjs and scripts/tutor-record-shapes.test.mjs, and read by scripts/defer-payload-unchanged.test.mjs), and all are head-pinned records whose capture.head is not the landing head, so this task declares the reader suite scripts/defer-payload-unchanged.test.mjs instead and exempts the records in this Log, touching no record
- 2026-12-17: task reset to pending — plan-files named research/raw/m080-verdict-claims.json and research/raw/m081-verdict-claims.json undeclared by T010 (written by scripts/m080-verdict-claims.test.mjs and scripts/m081-verdict-claims.test.mjs and read by scripts/defer-payload-cost-inputs.test.mjs), and both are head-pinned records whose capture.head is not the landing head, so this task declares the reader suite scripts/defer-payload-cost-inputs.test.mjs instead and exempts the records in this Log, touching no record
- 2026-12-17: task reset to pending — plan-files named research/raw/m081-defer-payload-cost-inputs.json undeclared by T010 (written by scripts/defer-payload-cost-inputs.test.mjs with M081_CAPTURE=1 and read by scripts/defer-payload-record-shape.test.mjs), and it is a head-pinned record whose capture.head is not the landing head, so this task declares the reader suite scripts/defer-payload-record-shape.test.mjs instead and exempts the record in this Log, touching no record
- 2026-12-17: task reset to pending — plan-files named research/raw/m081-defer-payload-cost-inputs.json read by scripts/m081-verdict-claims.test.mjs, a suite undeclared by T010 that reads the head-pinned record written by scripts/defer-payload-cost-inputs.test.mjs with M081_CAPTURE=1, and its capture.head is not the landing head, so this task declares that reader suite scripts/m081-verdict-claims.test.mjs instead of re-deriving the record and exempts the record in this Log, touching no record
