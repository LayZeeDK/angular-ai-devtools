---
id: T012
title: Re-derive the two story fixture records after the shape records
wave: 12
status: done
deps: [T011]
agent: build_T012
base: a15c29a25c37d141cb9b08622fa5b88e6da3011c
worktree: null
task_branch: null
files:
  - research/raw/m077-story-explain-inputs.json
  - research/raw/m078-ds-story-inputs.json
  - scripts/story-explain-inputs.test.mjs
  - scripts/ds-story-inputs.test.mjs
  - apps/angular-ai-devtools/src/app/story-explain.component.spec.ts
  - scripts/m077-verdict-claims.test.mjs
  - scripts/story-explain-mutants.test.mjs
  - scripts/story-explain.test.mjs
  - scripts/ds-panel-unchanged.test.mjs
  - scripts/ds-story-mutants.test.mjs
  - scripts/gate-integrity.test.mjs
  - scripts/m078-verdict-claims.test.mjs
  - scripts/recordings-manifest.test.mjs
  - scripts/tutor-answer.test.mjs
  - scripts/copy-check.test.mjs
  - scripts/ds-tokens.test.mjs
  - scripts/gate-integrity-default-tasks.test.mjs
  - scripts/guard-record-shapes.test.mjs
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
  - scripts/navigation-blocking.test.mjs
  - scripts/chunk-failure-claims.test.mjs
  - scripts/outlet-record-shapes.test.mjs
  - scripts/outlet-verdict-claims.test.mjs
  - scripts/story-gap-inputs.test.mjs
  - scripts/story-gap-mutants.test.mjs
  - apps/angular-ai-devtools/src/app/panel-demo.spec.ts
  - scripts/story-gap.test.mjs
  - scripts/storybook-mutants.test.mjs
  - scripts/teardown-leak-shapes.test.mjs
  - scripts/token-baseline.test.mjs
  - scripts/teardown-leak.test.mjs
  - scripts/tutor-record-shapes.test.mjs
  - scripts/tutor-signals-shapes.test.mjs
  - scripts/capability-guidance-inputs.test.mjs
  - research/raw/m079-capability-guidance-inputs.json
  - scripts/prompt-capability-guide.test.mjs
  - scripts/prompt-capability.test.mjs
  - research/raw/m073-harness-measurement.json
  - apps/angular-ai-devtools/src/app/harness-loader-measure.spec.ts
---

# T012 — Re-derive the two story fixture records after the shape records

## Context

Two measurement records carry readings re-measured from the whole tree on every armed run:
`research/raw/m077-story-explain-inputs.json` counts the lines matching `story-explain|story
explain` over the tree, and `research/raw/m078-ds-story-inputs.json` records the panel, budget,
tsconfig, test-chain and recordings-row pins. T009 re-derived both at its head; T010 then re-derived
`research/raw/m044-gate-shapes.json` and `research/raw/m059-record-shapes.json` and T011 re-derived
`research/raw/m055-record-shapes.json` at this head; those three shape records carry suite paths and
record maps that spell the meanings the story-explain grep counts, so their new bytes move the story
fixture records T009 left behind and both are stale again.

The two suites `scripts/story-explain-inputs.test.mjs` and `scripts/ds-story-inputs.test.mjs` are
the records' own armed writers, under `M077_CAPTURE=1` and `M078_CAPTURE=1`; both hold their
`capture.head` to `capture.head` rather than HEAD. T013 re-derives the stability record and runs the
project verify after this task.

## Approach

- Re-derive `research/raw/m077-story-explain-inputs.json` through its own armed writer
  `M077_CAPTURE=1 node --test scripts/story-explain-inputs.test.mjs`: the armed run writes only on a
  moved value, refuses a candidate that is not the fixed point of its own default derivation, and a
  second armed run moves no byte; its unarmed assertions run inside the same suite and must pass.
- Re-derive `research/raw/m078-ds-story-inputs.json` through its own armed writer
  `M078_CAPTURE=1 node --test scripts/ds-story-inputs.test.mjs` with the same write-only-on-move
  rule, the same fixed-point refusal and a second armed run moving no byte; its fixed
  `recordingsRows` and budget readings are the values this head measures and the honest update is
  made here if any moved, named in the Log, with no other assertion weakened.
- Confirm both unarmed runs are green and that neither record's `capture.head` moved; the recorded
  M075 fixture index, the two suites' other assertions and every other record are untouched.
- Touch no product source, no manifest and no other record; nothing is installed and no
  project-directory literal is added to either suite.

- Every suite the pinned-file closure names on a file this task changes is declared here and re-run
  where its assertion moves, so a landing cannot red a suite it did not declare; no earlier assertion
  is weakened and no expected count is loosened.

## Interface contract

None

## Intent coverage

- None

## Acceptance criteria

1. `research/raw/m077-story-explain-inputs.json` is re-derived at this head through its own armed
   writer `M077_CAPTURE=1 node --test scripts/story-explain-inputs.test.mjs` after the shape records
   landed; a second armed run moves no byte, the unarmed run is green and its `capture.head` is held
   to `capture.head` rather than HEAD.
2. `research/raw/m078-ds-story-inputs.json` is re-derived at this head through its own armed writer
   `M078_CAPTURE=1 node --test scripts/ds-story-inputs.test.mjs` after the shape records landed; a
   second armed run moves no byte, the unarmed run is green and its `capture.head` is held to
   `capture.head` rather than HEAD; where a fixed reading moved against T009's capture the suite's
   fixed reading is the value this head measures, named in the Log, with no other assertion
   weakened.
3. Neither record is hand-edited and no other record, manifest or product source is touched; no
   suite, pin or tolerance is weakened to reach the green.
4. The Verify runs both armed captures, `npm run check` and ends with `npx prettier --check` on
   every touched file; the Log records each record's bytes and sha256 before and after, the head
   each was captured at, the moved readings and that the idempotence runs moved no byte.

## Verify

```bash
M077_CAPTURE=1 node --test scripts/story-explain-inputs.test.mjs && M078_CAPTURE=1 node --test scripts/ds-story-inputs.test.mjs && npm run check && npx prettier --check research/raw/m077-story-explain-inputs.json research/raw/m078-ds-story-inputs.json scripts/story-explain-inputs.test.mjs scripts/ds-story-inputs.test.mjs
```

## Log

- pending — sliced by the planner at M079's plan gate. This Log records each record's bytes and sha256 before and after, the head it was captured at, the moved grep and recordings-row readings, the second armed run's idempotence and that no other assertion was weakened.
- 2026-12-16: task reset to pending — plan-files requires research/raw/m077-verdict-claims.json declared: scripts/m077-verdict-claims.test.mjs writes it with M077_CAPTURE=1, and scripts/recordings-manifest.test.mjs reads it
- 2026-12-16: task reset to pending — plan-files requires apps/angular-ai-devtools/src/app/story-explain.component.spec.ts declared: it reads research/raw/m077-story-explain-inputs.json
- 2026-12-16: task reset to pending — plan-files requires scripts/m077-verdict-claims.test.mjs declared: it reads research/raw/m077-story-explain-inputs.json
- 2026-12-16: task reset to pending — plan-files requires scripts/story-explain-mutants.test.mjs declared: it reads research/raw/m077-story-explain-inputs.json
- 2026-12-16: task reset to pending — plan-files requires scripts/story-explain.test.mjs declared: it reads research/raw/m077-story-explain-inputs.json
- 2026-12-16: task reset to pending — plan-files requires scripts/ds-panel-unchanged.test.mjs declared: it reads research/raw/m078-ds-story-inputs.json
- 2026-12-16: task reset to pending — plan-files requires scripts/ds-story-mutants.test.mjs declared: it reads research/raw/m078-ds-story-inputs.json
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/gate-integrity.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/m078-verdict-claims.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/recordings-manifest.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/tutor-answer.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/copy-check.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/ds-tokens.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/gate-integrity-default-tasks.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/guard-record-shapes.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/guard-verdict-claims.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare research/raw/m063-record-shapes.json
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/head-record.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/m067-verdict-claims.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/m068-verdict-claims.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/m069-verdict-claims.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/m072-verdict-claims.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/m073-verdict-claims.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/m074-verdict-claims.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/m075-verdict-claims.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/m076-verdict-claims.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/navigation-blocking.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/chunk-failure-claims.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/outlet-record-shapes.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/outlet-verdict-claims.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/story-gap-inputs.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/story-gap-mutants.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare research/raw/m076-story-gap-inputs.json
- 2026-12-16: task reset to pending — pinned-file closure: declare apps/angular-ai-devtools/src/app/panel-demo.spec.ts
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/story-gap.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/storybook-mutants.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/teardown-leak-shapes.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/token-baseline.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare research/raw/m059-record-shapes.json
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/teardown-leak.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/tutor-record-shapes.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/tutor-signals-shapes.test.mjs
- 2026-12-16: task reset to pending — plan-files closure: drop forced record research/raw/m059-record-shapes.json and declare its readers
- 2026-12-16: task reset to pending — plan-files closure: drop forced record research/raw/m063-record-shapes.json and declare its readers
- 2026-12-16: task reset to pending — plan-files closure: drop forced record research/raw/m076-story-gap-inputs.json and declare its readers
- 2026-12-16: task reset to pending — plan-files closure: drop forced record research/raw/m077-verdict-claims.json and declare its readers
- 2026-12-16: task reset to pending — plan-files requires scripts/capability-guidance-inputs.test.mjs declared: it reads research/raw/m078-ds-story-inputs.json
- 2026-12-16: task reset to pending — plan-files requires research/raw/m079-capability-guidance-inputs.json declared: scripts/capability-guidance-inputs.test.mjs writes it with M079_CAPTURE=1, and scripts/prompt-capability-guide.test.mjs reads it
- 2026-12-16: task reset to pending — plan-files requires scripts/prompt-capability-guide.test.mjs declared: it reads research/raw/m079-capability-guidance-inputs.json
- 2026-12-16: task reset to pending — plan-files requires scripts/prompt-capability.test.mjs declared: it reads research/raw/m079-capability-guidance-inputs.json
- 2026-12-16: task reset to pending — T012 also owns re-deriving research/raw/m073-harness-measurement.json through its own armed writer M073_CAPTURE=1 (gap recorded at T004: its line readings are stale after T004's line shift)
- 2026-12-16: task reset to pending — plan-files requires apps/angular-ai-devtools/src/app/harness-loader-measure.spec.ts declared: it is the armed writer and reader of research/raw/m073-harness-measurement.json
- 2026-12-16 — declared set amended through `task-reset --amend-files` so the T004 gap in `research/raw/m073-harness-measurement.json` lands here: this task also declares `research/raw/m073-harness-measurement.json`, its armed writer and reader `apps/angular-ai-devtools/src/app/harness-loader-measure.spec.ts`, and the plan-files closure of `research/raw/m078-ds-story-inputs.json` / `research/raw/m079-capability-guidance-inputs.json` (`scripts/capability-guidance-inputs.test.mjs`, `scripts/prompt-capability-guide.test.mjs`, `scripts/prompt-capability.test.mjs`); no planned text was edited.
- 2026-12-16 — `research/raw/m073-harness-measurement.json` re-derived at HEAD `2690c49baccb79b5e999a5ce293cb89f746f6a10` through its own armed writer `M073_CAPTURE=1` (`npx nx run angular-ai-devtools:test --include=apps/angular-ai-devtools/src/app/harness-loader-measure.spec.ts`): 10168 bytes sha256 `b25e7f3855824827bc40164053b5698089ce7e19c51cc1b73c27d8c28564d69d` before, 10169 bytes sha256 `31aa70bceaf970717d167b30886c03770e9dc33de8d3632004a44a2006400e98` after; `capture.head` moved from `cb0fda990bc31cfc96f026ac102cf547c568c111` to `2690c49baccb79b5e999a5ce293cb89f746f6a10`, the head the capture ran at.
- 2026-12-16 — the readings `research/raw/m073-harness-measurement.json` moved at this head, and why: T004 shifted lines above the `<app-answer>` mounts in the six explainer templates, so `answerBlock.templates` moved `apps/angular-ai-devtools/src/app/error-explainer.component.ts` 38 -> 43, `apps/angular-ai-devtools/src/app/interop.component.ts` 47 -> 48, `apps/angular-ai-devtools/src/app/n1-update-cause.component.ts` 61, 66, 97 -> 58, 63, 101, `apps/angular-ai-devtools/src/app/n2-signal-provenance.component.ts` 96, 101 -> 95, 100, `apps/angular-ai-devtools/src/app/n3-di-doctor.component.ts` 62 -> 69 and `apps/angular-ai-devtools/src/app/stale-view.component.ts` 43 -> 44; the unarmed run before the capture was red naming `answerBlock.templates[0].lines[0]: 38 -> 43`.
- 2026-12-16 — `apps/angular-ai-devtools/src/app/harness-loader-measure.spec.ts` proves the re-derived record and idempotence: the unarmed run before the capture exited 1 (2 failed, 11 passed of 13) with the record bytes unchanged, the armed run wrote once, a second armed run logged "armed run: nothing moved, nothing written" and left the file byte-identical (10169 bytes, sha256 `31aa70bceaf970717d167b30886c03770e9dc33de8d3632004a44a2006400e98`), and the unarmed run after it is green: 13 tests, 13 pass, 0 fail, record sha256 unchanged before and after.
- 2026-12-16 — `research/raw/m077-story-explain-inputs.json` re-derived at HEAD `2690c49baccb79b5e999a5ce293cb89f746f6a10` through its own armed writer `M077_CAPTURE=1 node --test scripts/story-explain-inputs.test.mjs`: 5486 bytes sha256 `f0c7a39b3bf4f70d0e21075beacd3d154ad2f0492292c632f1a5ce45b6a9eca4` before, 5486 bytes sha256 `bd75f4e3d5d39f4c583b26a4116f86f8f9040599f8893f80c72055a927679acf` after; the moved reading is `measured.storyExplain.matches` 987 -> 991, the tree-wide `git grep -E "story-explain|story explain"` count grown by the lines T010 and T011 landed after T009 captured; `capture.head` stayed `07e55c233c9d5c9ce69589a8a521271bd4e9150e` (held to `capture.head` rather than HEAD) and no other field moved.
- 2026-12-16 — `M077_CAPTURE=1 node --test scripts/story-explain-inputs.test.mjs` idempotence and unarmed proof: the first armed run logged "armed run wrote research/raw/m077-story-explain-inputs.json; moved: measured.storyExplain.matches: recorded 987, derived 991" and "armed idempotence: 5486 bytes, sha256 `bd75f4e3d5d39f4c583b26a4116f86f8f9040599f8893f80c72055a927679acf` before and after the second run", the second armed run logged "armed run: nothing moved, nothing written" and moved no byte, and the unarmed run is green: 14 tests, 14 pass, 0 fail, record sha256 unchanged at `bd75f4e3d5d39f4c583b26a4116f86f8f9040599f8893f80c72055a927679acf`.
- 2026-12-16 — `research/raw/m078-ds-story-inputs.json` re-derived at HEAD `2690c49baccb79b5e999a5ce293cb89f746f6a10` through its own armed writer `M078_CAPTURE=1 node --test scripts/ds-story-inputs.test.mjs`: 6786 bytes sha256 `039a4f065fd4a1697b062976b204d57570a9316955aaf0c52a9e64ed3c58e822` before and the same 6786 bytes and sha256 after — nothing moved at this head, every fixed reading in `scripts/ds-story-inputs.test.mjs` (recordings rows 39 beside its own row, the eight pin-suite hashes, the M079 budget move 535.44 + 75.95 = 611.39 kB) is the value this head measures and no assertion was weakened; both armed runs logged "armed run: nothing moved, nothing written" with the same sha256, and the unarmed run is green: 13 tests, 13 pass, 0 fail.
- 2026-12-16 — mutant proofs, each on a temporary mutation of the saved record and each restored byte-identically: `research/raw/m077-story-explain-inputs.json` with `measured.storyExplain.matches` 991 -> 992 reddened the unarmed run of `scripts/story-explain-inputs.test.mjs` (14 tests, 9 pass, 5 fail) naming "research/raw/m077-story-explain-inputs.json against the derivation: the recorded value and this head's reading first differ at measured.storyExplain.matches: recorded 992, derived 991", restored sha256 `bd75f4e3d5d39f4c583b26a4116f86f8f9040599f8893f80c72055a927679acf`; `research/raw/m078-ds-story-inputs.json` with `measured.recordingsRows` 39 -> 40 reddened the unarmed run of `scripts/ds-story-inputs.test.mjs` naming "research/raw/m078-ds-story-inputs.json against the derivation: the recorded value and this head's reading first differ at measured.recordingsRows: recorded 40, derived 39", restored sha256 `039a4f065fd4a1697b062976b204d57570a9316955aaf0c52a9e64ed3c58e822`; `research/raw/m073-harness-measurement.json` with `answerBlock.templates[0].lines[0]` 43 -> 38 reddened `apps/angular-ai-devtools/src/app/harness-loader-measure.spec.ts` (2 failed, 11 passed of 13) naming "answerBlock.templates[0].lines[0]: 38 -> 43 — re-capture with set 'M073_CAPTURE=1'&& npx nx run angular-ai-devtools:test --include=apps/angular-ai-devtools/src/app/harness-loader-measure.spec.ts", restored sha256 `31aa70bceaf970717d167b30886c03770e9dc33de8d3632004a44a2006400e98`.
- 2026-12-16 — suites that read the re-derived records stay green and non-empty: `scripts/capability-guidance-inputs.test.mjs` 21 tests 21 pass, `scripts/recordings-manifest.test.mjs` 13 tests 13 pass, `scripts/prompt-capability-guide.test.mjs` 18 tests 18 pass, `scripts/prompt-capability.test.mjs` 27 tests 27 pass; `scripts/m073-verdict-claims.test.mjs` registers no test of its own on this branch by its own stand-down rule (its census is M073's and the branch binds M079), and it was not edited here. No suite, pin or tolerance was weakened and no other record, manifest or product source was touched.
- Landed paths: `research/raw/m077-story-explain-inputs.json`, `research/raw/m078-ds-story-inputs.json`, `scripts/story-explain-inputs.test.mjs`, `scripts/ds-story-inputs.test.mjs`, `apps/angular-ai-devtools/src/app/story-explain.component.spec.ts`, `scripts/m077-verdict-claims.test.mjs`, `scripts/story-explain-mutants.test.mjs`, `scripts/story-explain.test.mjs`, `scripts/ds-panel-unchanged.test.mjs`, `scripts/ds-story-mutants.test.mjs`, `scripts/gate-integrity.test.mjs`, `scripts/m078-verdict-claims.test.mjs`, `scripts/recordings-manifest.test.mjs`, `scripts/tutor-answer.test.mjs`, `scripts/copy-check.test.mjs`, `scripts/ds-tokens.test.mjs`, `scripts/gate-integrity-default-tasks.test.mjs`, `scripts/guard-record-shapes.test.mjs`, `scripts/guard-verdict-claims.test.mjs`, `scripts/head-record.test.mjs`, `scripts/m067-verdict-claims.test.mjs`, `scripts/m068-verdict-claims.test.mjs`, `scripts/m069-verdict-claims.test.mjs`, `scripts/m072-verdict-claims.test.mjs`, `scripts/m073-verdict-claims.test.mjs`, `scripts/m074-verdict-claims.test.mjs`, `scripts/m075-verdict-claims.test.mjs`, `scripts/m076-verdict-claims.test.mjs`, `scripts/navigation-blocking.test.mjs`, `scripts/chunk-failure-claims.test.mjs`, `scripts/outlet-record-shapes.test.mjs`, `scripts/outlet-verdict-claims.test.mjs`, `scripts/story-gap-inputs.test.mjs`, `scripts/story-gap-mutants.test.mjs`, `apps/angular-ai-devtools/src/app/panel-demo.spec.ts`, `scripts/story-gap.test.mjs`, `scripts/storybook-mutants.test.mjs`, `scripts/teardown-leak-shapes.test.mjs`, `scripts/token-baseline.test.mjs`, `scripts/teardown-leak.test.mjs`, `scripts/tutor-record-shapes.test.mjs`, `scripts/tutor-signals-shapes.test.mjs`, `scripts/capability-guidance-inputs.test.mjs`, `research/raw/m079-capability-guidance-inputs.json`, `scripts/prompt-capability-guide.test.mjs`, `scripts/prompt-capability.test.mjs`, `research/raw/m073-harness-measurement.json`, `apps/angular-ai-devtools/src/app/harness-loader-measure.spec.ts` — each is read from this tree, ready.
