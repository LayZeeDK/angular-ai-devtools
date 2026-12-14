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

This task is the last landing of wave 5: it re-derives the two records that read the tree after the
last suite edit this wave makes, and then runs the milestone's project verify at the head where every
record it reads is current. It owns no criterion and authors no new record: the census and the
stability record are re-derived by their own armed writers, and the two record-shape records
`research/raw/m055-record-shapes.json` and `research/raw/m059-record-shapes.json` are re-derived by
T009 immediately before this landing because they cite line numbers inside the census.

Two suites this milestone added are explained by T008, which landed: `scripts/gate-integrity.test.mjs`
carries a `SUITE_DIFF_REASONS` row for each of the eight suites M072 shipped, and the census it derives
was current at that landing. What moves it again is T009's landing, which restated the record counts in
`scripts/tutor-record-shapes.test.mjs`, `scripts/tutor-answer.test.mjs` and
`scripts/tutor-signals-shapes.test.mjs` — a suite edit, and the census measures every suite's diff — so
the census is re-derived here, after the last suite edit, and the stability record after it.

`research/raw/m072-verdict-claims.json` is declared here for one reason and one only: the plan gate
requires the task that runs the project verify to declare the bound milestone's claim list, because
`npm test`'s first leg opens it. T004 re-derives it and this task does not change it — a re-capture at
this head would move no byte, and the suite that owns it asserts exactly that.

The project verify is this task's second half and the reason the two re-derivations live here: it is
the first head in the milestone at which every record it reads is current. One failure is expected to
remain and is not this task's to close: the copy-record coverage pin T006 owns, which is blocked on an
owner ruling because its own shape assertion refuses the five dotted panel files T002 and T003 shipped
(see T006's Log). Everything else the milestone reddened — the bundle-budget message, the measurement's
prose and the m054 citations — is closed by T007's landing.

## Approach

1. Re-derive `research/raw/m044-gate-shapes.json` with its own armed command
   (`M044_CAPTURE=1 node --experimental-strip-types --test scripts/gate-integrity.test.mjs`), then run
   the default run again: it must name no unexplained suite and must carry the suite diff the tree
   yields, and a second armed run must move no byte.
2. Re-derive `research/raw/m056-gate-stability.json` with its own armed command
   (`M056_CAPTURE=1 node --test scripts/gate-stability-record.test.mjs`), then its default run, because
   the stability record reads the census the previous step re-derived.
3. Run the suites that read the records this wave moved, so the records are read by the suites that
   open them: the copy suites, the record-shape pair and the manifest suite.
4. Then the project verify, character for character as PLAN.md states it — install, build, check,
   test — and record its exit code with its output in the Log. A record whose `capture.head` is not
   the landing head is a record of a different tree: a re-capture after any further edit is a re-run of
   steps 1 to 4, never an amendment of a record by hand.
5. Land only on a green verify at the head being landed. A red run that names a path no landed task
   owns is a plan defect and goes back to the plan, not into a hand-edited record or a widened
   assertion.

## Interface contract

None

## Intent coverage

- None

## Acceptance criteria

1. `research/raw/m044-gate-shapes.json` is re-derived at this head by its own armed command after the
   last suite edit, its default run is green, and a second armed run moves no byte.
2. `research/raw/m056-gate-stability.json` is re-derived after the shape record by its own armed
   command, because it reads the census, and its default run is green.
3. `research/raw/m072-verdict-claims.json` is declared here and unchanged by this task: its own
   suite's default run is green in the same verify, and a re-capture at this head would move no byte.
4. The record-shape pair T009 landed is still green at this head, so the census this task re-derived
   did not move the citations those two records make into it.
5. No record is edited by hand and no suite is edited: this landing's diff names the two re-derived
   records and this task's own Log.
6. The project verify runs at this head with the command PLAN.md's `Project verify:` line states, and
   its exit code is recorded with its output in the Log — not claimed from a build that ran against an
   older tree. A failure it reports that names a task still pending is named in the Log as that task's
   and not closed by weakening anything here.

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
