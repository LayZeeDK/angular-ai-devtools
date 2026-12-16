---
id: T010
title: Re-derive the two story fixture records after the shape records
wave: 10
status: done
deps: [T009]
agent: build_T010
base: 499d7c3a13c5eae0964668d3ee4d9d6bdd852fcc
worktree: null
task_branch: null
files:
  - apps/angular-ai-devtools/src/app/panel-demo.spec.ts
  - apps/angular-ai-devtools/src/app/story-explain.component.spec.ts
  - research/raw/m076-story-gap-inputs.json
  - research/raw/m077-story-explain-inputs.json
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
  - scripts/ds-story-inputs.test.mjs
  - research/raw/m078-ds-story-inputs.json
  - scripts/ds-panel-unchanged.test.mjs
  - scripts/ds-story-mutants.test.mjs
---

# T010 — Re-derive the two story fixture records after the shape records

## Context

Two M075-M077 measurement records carry a `measured` block derived from a git grep over the whole
tree: `research/raw/m077-story-explain-inputs.json` counts the lines matching
`story-explain|story explain` and `research/raw/m076-story-gap-inputs.json` counts the lines matching
`story-gap|story gap`, beside the panel, surface, digest, budget, recordings-row and content-script
pins they re-measure on every armed run. T008 re-derived both records after the stories and the
Storybook pin landed, and then T009 re-derived the three shape records
`research/raw/m044-gate-shapes.json`, `research/raw/m059-record-shapes.json` and
`research/raw/m055-record-shapes.json` at this head; those three records carry suite paths and
record maps that spell the meanings the two greps count, so their new bytes move both counts and the
two fixture records T008 left behind are stale again. The two suites
`scripts/story-explain-inputs.test.mjs` and `scripts/story-gap-inputs.test.mjs` are the records' own
armed writers, under `M077_CAPTURE=1` and `M076_CAPTURE=1`; both hold their `capture.head` to
`capture.head` rather than HEAD, and the recorded M075 fixture index
`research/raw/m075-storybook-preview.json` stays M075's and is not edited. T011 re-derives the
stability record and runs the project verify after this task.

## Approach

- Re-derive `research/raw/m077-story-explain-inputs.json` through its own armed writer
  `M077_CAPTURE=1 node --test scripts/story-explain-inputs.test.mjs`: the armed run writes only on a
  moved value, refuses a candidate that is not the fixed point of its own default derivation, and a
  second armed run moves no byte; its unarmed assertions run inside the same suite and must pass.
- Re-derive `research/raw/m076-story-gap-inputs.json` through its own armed writer
  `M076_CAPTURE=1 node --test scripts/story-gap-inputs.test.mjs` with the same write-only-on-move
  rule, the same fixed-point refusal and a second armed run moving no byte. Its fixed
  `storyGap.matches` reading in the suite is the value this head measures; if the count T009 moved
  differs from the one T008 wrote, the honest update is made here and named in the Log, with no
  other assertion weakened.
- Confirm both unarmed runs are green and that neither record's `capture.head` moved; the recorded
  M075 fixture index, the two suites' other assertions and every other record are untouched.
- Touch no product source, no manifest and no other record; nothing is installed and no
  `.project/` literal is added to either suite.

- Every suite the pinned-file closure names on a file this task changes is declared here and re-run
  where its assertion moves, so a landing cannot red a suite it did not declare; no earlier assertion
  is weakened and no expected count is loosened.

## Interface contract

None

## Intent coverage

- None

## Acceptance criteria

1. `research/raw/m077-story-explain-inputs.json` is re-derived at this head through its own armed
   writer `M077_CAPTURE=1 node --test scripts/story-explain-inputs.test.mjs` after T009's shape
   records landed; a second armed run moves no byte, the unarmed run is green and its `capture.head`
   is held to `capture.head` rather than HEAD.
2. `research/raw/m076-story-gap-inputs.json` is re-derived at this head through its own armed
   writer `M076_CAPTURE=1 node --test scripts/story-gap-inputs.test.mjs` after T009's shape records
   landed; a second armed run moves no byte, the unarmed run is green and its `capture.head` is held
   to `capture.head` rather than HEAD; where T009 moved the grep count the suite's fixed reading is
   the value this head measures, named in the Log, with no other assertion weakened.
3. Neither record is hand-edited and no M075 fixture index, other record or manifest is touched; no
   suite, pin or tolerance is weakened to reach the green.
4. The Verify runs both armed captures, `npm run check` and `npx prettier --check` on every touched
   file; the Log records each record's bytes and sha256 before and after, the head each was captured
   at, the moved grep counts and that the idempotence runs moved no byte.

## Verify

```bash
M077_CAPTURE=1 node --test scripts/story-explain-inputs.test.mjs && M076_CAPTURE=1 node --test scripts/story-gap-inputs.test.mjs && npm run check && npx prettier --check scripts/story-explain-inputs.test.mjs scripts/story-gap-inputs.test.mjs research/raw/m077-story-explain-inputs.json research/raw/m076-story-gap-inputs.json
```

## Log

- pending — sliced by the planner at M078's plan gate. This Log records each fixture record's bytes and sha256 before and after, the head it was captured at, the moved grep counts, the second armed run's idempotence and that no other assertion was weakened.
- 2026-12-16: task reset to pending — plan-files requires scripts/ds-story-inputs.test.mjs declared by T010
- 2026-12-16: task reset to pending — plan-files requires research/raw/m078-ds-story-inputs.json declared by T010
- 2026-12-16: task reset to pending — plan-files requires scripts/ds-panel-unchanged.test.mjs declared by T010
- 2026-12-16: task reset to pending — plan-files requires scripts/ds-story-mutants.test.mjs declared by T010
- T010 claim, written before the armed captures at base head 5cab8f54dc22e9095a0b47e2ad5f3c3532574e41 on branch gsd-path/M078: both M075-M077 story fixture records are re-derived by their own armed writers only - research/raw/m077-story-explain-inputs.json by M077_CAPTURE=1 node --test scripts/story-explain-inputs.test.mjs and research/raw/m076-story-gap-inputs.json by M076_CAPTURE=1 node --test scripts/story-gap-inputs.test.mjs - each write-only-on-move, each held to its own capture.head, each byte-stable on a second armed run and none hand-edited; where T009's shape-record bytes move the story-explain grep count the suite's fixed reading is updated honestly and named here, and the declared records the pinned-file closure names are re-derived through their own writers with no assertion widened.
- T010 result at base head 5cab8f54dc22e9095a0b47e2ad5f3c3532574e41 (branch gsd-path/M078): the fixture records were re-derived through their own armed writers only, write-only-on-move, with their capture.heads unchanged, and no record was hand-edited. research/raw/m077-story-explain-inputs.json (armed M077_CAPTURE=1 node --test scripts/story-explain-inputs.test.mjs; capture.head 07e55c233c9d5c9ce69589a8a521271bd4e9150e unchanged): 5486 bytes sha256 a2948fae15471607f10e1b70649e4496d7c09dbc203a65a477cb9e974f7658ea -> 5486 bytes sha256 4b6f2bf1593ce295928a2b07208edb3ee0fc65417c9bb42f5c93657b8e0dd8fe; moved measured.storyExplain.matches 854 -> 855 (exit 0), moved by T009's re-derived shape-record bytes; second armed run: nothing moved, nothing written, 5486 bytes sha256 4b6f2bf1593ce295928a2b07208edb3ee0fc65417c9bb42f5c93657b8e0dd8fe before and after; unarmed 14 tests pass and the record bytes did not move during the read. research/raw/m076-story-gap-inputs.json (armed M076_CAPTURE=1 node --test scripts/story-gap-inputs.test.mjs; capture.head f76befa78cf3ef1e8f2d6ac48defc4975e1723f3 unchanged): 3824 bytes sha256 02c1382e2d4398974dcb9407b9734b8f4f46080e746954762bc8db0347d4f27a -> 3824 bytes sha256 02c1382e2d4398974dcb9407b9734b8f4f46080e746954762bc8db0347d4f27a; measured.storyGap.matches stays 270 with exit 0 (T009's shape records live under research/raw and do not enter the extension/apps/scripts grep), so the suite's fixed 270 reading is the value this head measures and no assertion was changed; armed run: nothing moved, nothing written; second armed run: nothing moved, 3824 bytes sha256 02c1382e2d4398974dcb9407b9734b8f4f46080e746954762bc8db0347d4f27a before and after; unarmed 12 tests pass. research/raw/m078-ds-story-inputs.json (armed M078_CAPTURE=1 node --test scripts/ds-story-inputs.test.mjs; capture.head 839fc320d1f792216e347daf35b16df77a3deaf6 unchanged): 6328 bytes sha256 29aa49d6b270a85f54716d8b44db72a24dc3b0c7aeb301f404611e06ec0e9af0 -> 6328 bytes sha256 bdacc75f1b16761faf5876dbbb26734d9c33b1e4b64ddeb68ec18912eaa8a37a; moved measured.recordingsRows 36 -> 37 (the m078-verdict-claims row T007 landed in scripts/recordings.json), and scripts/ds-story-inputs.test.mjs's fixed measured.recordingsRows reading is updated honestly 36 -> 37 with no other assertion weakened; second armed run: nothing moved, nothing written, 6328 bytes sha256 bdacc75f1b16761faf5876dbbb26734d9c33b1e4b64ddeb68ec18912eaa8a37a before and after; unarmed 13 tests pass. Touched suites proved non-empty and mutant-red: scripts/story-explain-inputs.test.mjs 14 tests, scripts/story-gap-inputs.test.mjs 12 tests, scripts/ds-story-inputs.test.mjs 13 tests, each reddening on a temporary record mutant and restored byte-identical. Verify (M077_CAPTURE=1 story-explain-inputs, M076_CAPTURE=1 story-gap-inputs, npm run check, npx prettier --check on the two suites and two fixture records) exited 0; prettier --check on every touched file passed; M075 fixture index and all other records untouched; extension/panel/index.html not rebuilt.
- Landed paths: `apps/angular-ai-devtools/src/app/panel-demo.spec.ts`, `apps/angular-ai-devtools/src/app/story-explain.component.spec.ts`, `research/raw/m076-story-gap-inputs.json`, `research/raw/m077-story-explain-inputs.json`, `scripts/chunk-failure-claims.test.mjs`, `scripts/copy-check.test.mjs`, `scripts/ds-tokens.test.mjs`, `scripts/gate-integrity-default-tasks.test.mjs`, `scripts/gate-integrity.test.mjs`, `scripts/guard-record-shapes.test.mjs`, `scripts/guard-verdict-claims.test.mjs`, `scripts/head-record.test.mjs`, `scripts/m067-verdict-claims.test.mjs`, `scripts/m068-verdict-claims.test.mjs`, `scripts/m069-verdict-claims.test.mjs`, `scripts/m072-verdict-claims.test.mjs`, `scripts/m073-verdict-claims.test.mjs`, `scripts/m074-verdict-claims.test.mjs`, `scripts/m075-verdict-claims.test.mjs`, `scripts/m076-verdict-claims.test.mjs`, `scripts/m077-verdict-claims.test.mjs`, `scripts/navigation-blocking.test.mjs`, `scripts/outlet-record-shapes.test.mjs`, `scripts/outlet-verdict-claims.test.mjs`, `scripts/recordings-manifest.test.mjs`, `scripts/story-explain-inputs.test.mjs`, `scripts/story-explain-mutants.test.mjs`, `scripts/story-explain.test.mjs`, `scripts/story-gap-inputs.test.mjs`, `scripts/story-gap-mutants.test.mjs`, `scripts/story-gap.test.mjs`, `scripts/storybook-mutants.test.mjs`, `scripts/teardown-leak-shapes.test.mjs`, `scripts/teardown-leak.test.mjs`, `scripts/token-baseline.test.mjs`, `scripts/tutor-answer.test.mjs`, `scripts/tutor-record-shapes.test.mjs`, `scripts/tutor-signals-shapes.test.mjs`, `scripts/ds-story-inputs.test.mjs`, `research/raw/m078-ds-story-inputs.json`, `scripts/ds-panel-unchanged.test.mjs`, `scripts/ds-story-mutants.test.mjs` — each is read from this tree, ready.
