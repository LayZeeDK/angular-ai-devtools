---
id: T012
title: Re-derive the two story fixture records after the shape records
wave: 12
status: done
deps: [T011]
agent: build_T012
base: 94f408d9393072f3ad231617bebbbf9a69b95384
worktree: null
task_branch: null
files:
  - research/raw/m077-story-explain-inputs.json
  - research/raw/m076-story-gap-inputs.json
  - scripts/story-explain-inputs.test.mjs
  - scripts/story-gap-inputs.test.mjs
  - apps/angular-ai-devtools/src/app/panel-demo.spec.ts
  - scripts/gate-integrity.test.mjs
  - scripts/m076-verdict-claims.test.mjs
  - scripts/story-gap-mutants.test.mjs
  - scripts/story-gap.test.mjs
  - apps/angular-ai-devtools/src/app/story-explain.component.spec.ts
  - scripts/ds-story-inputs.test.mjs
  - scripts/m077-verdict-claims.test.mjs
  - scripts/story-explain-mutants.test.mjs
  - scripts/story-explain.test.mjs
  - scripts/capability-guidance-inputs.test.mjs
  - scripts/ds-panel-unchanged.test.mjs
  - scripts/ds-story-mutants.test.mjs
  - scripts/recordings-manifest.test.mjs
  - scripts/prompt-capability-guide.test.mjs
  - scripts/prompt-capability.test.mjs
  - scripts/copy-check.test.mjs
  - scripts/ds-tokens.test.mjs
  - scripts/gate-integrity-default-tasks.test.mjs
  - scripts/head-record.test.mjs
  - scripts/m067-verdict-claims.test.mjs
  - scripts/m068-verdict-claims.test.mjs
  - scripts/m069-verdict-claims.test.mjs
  - scripts/m075-verdict-claims.test.mjs
  - scripts/m078-verdict-claims.test.mjs
  - scripts/m079-verdict-claims.test.mjs
  - scripts/navigation-blocking.test.mjs
  - scripts/outlet-verdict-claims.test.mjs
  - scripts/prompt-capability-unchanged.test.mjs
  - scripts/storybook-mutants.test.mjs
  - scripts/token-baseline.test.mjs
  - scripts/chunk-failure-claims.test.mjs
  - scripts/guard-verdict-claims.test.mjs
  - scripts/m072-verdict-claims.test.mjs
  - scripts/m073-verdict-claims.test.mjs
  - scripts/m074-verdict-claims.test.mjs
  - scripts/tutor-answer.test.mjs
  - scripts/tutor-record-shapes.test.mjs
  - scripts/guard-record-shapes.test.mjs
  - scripts/outlet-record-shapes.test.mjs
  - scripts/teardown-leak-shapes.test.mjs
  - scripts/tutor-signals-shapes.test.mjs
  - scripts/teardown-leak.test.mjs
  - scripts/showcase-stories-inputs.test.mjs
  - scripts/showcase-panel-unchanged.test.mjs
---

# T012 — Re-derive the two story fixture records after the shape records

## Context

Two measurement records carry readings re-measured from the whole tree on every armed run:
`research/raw/m077-story-explain-inputs.json` counts the lines matching `story-explain|story
explain` over the tree, and `research/raw/m076-story-gap-inputs.json` records the panel, copy,
bundle, content-script, story-file and story-gap grep readings. T009 re-derived both at its head;
T010 then re-derived `research/raw/m044-gate-shapes.json` and
`research/raw/m059-record-shapes.json` and T011 re-derived `research/raw/m055-record-shapes.json` at
this head; those three shape records carry suite paths and record maps that spell the meanings the
story greps count, so their new bytes move the story fixture records T009 left behind and both are
stale again.

The two suites `scripts/story-explain-inputs.test.mjs` and `scripts/story-gap-inputs.test.mjs` are
the records' own armed writers, under `M077_CAPTURE=1` and `M076_CAPTURE=1`; both hold their
`capture.head` to `capture.head` rather than HEAD. T013 re-derives the stability record and runs the
project verify after this task.

## Approach

- Re-derive `research/raw/m077-story-explain-inputs.json` through its own armed writer
  `M077_CAPTURE=1 node --test scripts/story-explain-inputs.test.mjs`: the armed run writes only on a
  moved value, refuses a candidate that is not the fixed point of its own default derivation, and a
  second armed run moves no byte; its unarmed assertions run inside the same suite and must pass.
- Re-derive `research/raw/m076-story-gap-inputs.json` through its own armed writer `M076_CAPTURE=1
  node --test scripts/story-gap-inputs.test.mjs` with the same write-only-on-move rule, the same
  fixed-point refusal and a second armed run moving no byte; its fixed readings are the values this
  head measures and the honest update is made here if any moved, named in the Log, with no other
  assertion weakened.
- Confirm both unarmed runs are green and that neither record's `capture.head` moved; the recorded
  fixture inputs, the two suites' other assertions and every other record are untouched.
- Touch no product source, story, manifest, configuration and no other record; nothing is installed
  and no project-directory literal is added to either suite.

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
2. `research/raw/m076-story-gap-inputs.json` is re-derived at this head through its own armed writer
   `M076_CAPTURE=1 node --test scripts/story-gap-inputs.test.mjs` after the shape records landed; a
   second armed run moves no byte, the unarmed run is green and its `capture.head` is held to
   `capture.head` rather than HEAD; where a fixed reading moved against T009's capture the suite's
   fixed reading is the value this head measures, named in the Log, with no other assertion
   weakened.
3. Neither record is hand-edited and no other record, manifest, configuration or product source is
   touched; no suite, pin or tolerance is weakened to reach the green.
4. The Verify runs both armed captures, `npm run check` and ends with `npx prettier --check` on
   every touched file; the Log records each record's bytes and sha256 before and after, the head
   each was captured at, the moved readings and that the idempotence runs moved no byte.

## Verify

```bash
M077_CAPTURE=1 node --test scripts/story-explain-inputs.test.mjs && M076_CAPTURE=1 node --test scripts/story-gap-inputs.test.mjs && npm run check && npx prettier --check research/raw/m077-story-explain-inputs.json research/raw/m076-story-gap-inputs.json scripts/story-explain-inputs.test.mjs scripts/story-gap-inputs.test.mjs
```

## Log

- pending — sliced by the planner at M080's plan gate. This Log records each record's bytes and sha256 before and after, the head it was captured at, the moved grep and fixture readings, the second armed run's idempotence and that no other assertion was weakened.
- 2026-12-16: task reset to pending — plan-files named undeclared head-pinned records (research/raw/m078-ds-story-inputs.json, research/raw/m078-verdict-claims.json, research/raw/m059-record-shapes.json, research/raw/m055-record-shapes.json) reached through their reader scripts/showcase-stories-inputs.test.mjs, and land refuses a declared recording whose capture.head is not the landing head, so this task declares that reader suite and exempts those records in this Log
- 2026-12-16: task reset to pending — plan-files named the head-pinned record research/raw/m080-showcase-stories-inputs.json undeclared by T012 (written by scripts/showcase-stories-inputs.test.mjs with M080_CAPTURE=1 and read by scripts/showcase-panel-unchanged.test.mjs) and land refuses a declared recording whose capture.head is not the landing head, so this task declares that reader suite scripts/showcase-panel-unchanged.test.mjs and exempts the record in this Log
- 2026-12-16: re-derived `research/raw/m077-story-explain-inputs.json` at working head `f5230e16fb1c8d0fe6823501cc162d5dcc2bd609` through its own armed writer (`M077_CAPTURE=1 node --test scripts/story-explain-inputs.test.mjs`), nothing hand-edited: before 5488 bytes sha256 `673bcaf097848c61861fe844e147e28da62554e15e05bd83ece5d6ff8e910ac2`, after 5488 bytes sha256 `fa16f6f41036145a9b6c0d494b627feedee623c22f02f650e49156f40d011df4`; the record's `capture.head` stayed `07e55c233c9d5c9ce69589a8a521271bd4e9150e` (held to `capture.head` rather than HEAD at re-derivation, and not moved), and the one moved reading is `measured.storyExplain.matches` 1019 -> 1020 with every other field byte-for-byte unchanged; a second armed run wrote nothing and moved no byte (5488 bytes sha256 `fa16f6f41036145a9b6c0d494b627feedee623c22f02f650e49156f40d011df4` before and after, 15 tests pass), the unarmed run wrote nothing (same 5488 bytes sha256 `fa16f6f41036145a9b6c0d494b627feedee623c22f02f650e49156f40d011df4` before and after, 14 tests pass) and no other field moved. `research/raw/m076-story-gap-inputs.json` was re-derived through its own armed writer (`M076_CAPTURE=1 node --test scripts/story-gap-inputs.test.mjs`) with nothing moved: before 3825 bytes sha256 `132148bbf7ab35f232606337ddba60f0d8bb047cdf2002a4546e19a91404721e`, after 3825 bytes sha256 `132148bbf7ab35f232606337ddba60f0d8bb047cdf2002a4546e19a91404721e`, `capture.head` stayed `f76befa78cf3ef1e8f2d6ac48defc4975e1723f3`, its fixed readings are the values this head measures (`measured.storyGap.exitCode` 0, `measured.storyGap.matches` 271, `panelSurfaces` 40, `loaderKeys` 40, `orderedPaths` 50, `digestRows` 204, `paneSentences` 0, `storyFiles` 11, bundle baseline 535.44 declared move 75.95 ceiling 611.39, content-script declarations 3 with 0 `all_frames`), so no fixed reading inside `scripts/story-gap-inputs.test.mjs` moved and no assertion was changed or weakened; both armed runs wrote nothing (3825 bytes sha256 `132148bbf7ab35f232606337ddba60f0d8bb047cdf2002a4546e19a91404721e` before and after, 13 tests pass) and the unarmed run wrote nothing (same hash, 12 tests pass). Neither record was hand-edited; no other record, manifest, configuration, product source or suite was changed; no assertion, count, pin or tolerance was weakened; no dependency was installed and `extension/panel/index.html` was not rebuilt. The two reader suites added to `files:` by task-reset (`scripts/showcase-stories-inputs.test.mjs`, `scripts/showcase-panel-unchanged.test.mjs`) are the reader suites standing in for the exempted head-pinned records `research/raw/m078-ds-story-inputs.json`, `research/raw/m078-verdict-claims.json`, `research/raw/m059-record-shapes.json`, `research/raw/m055-record-shapes.json` and `research/raw/m080-showcase-stories-inputs.json`, none of which this task touches or declares.
- 2026-12-16: the pinned-file closure suites declared here were re-run at this head: `scripts/story-explain-inputs.test.mjs` 14 (15 armed), `scripts/story-gap-inputs.test.mjs` 12 (13 armed), `scripts/capability-guidance-inputs.test.mjs` 21, `scripts/chunk-failure-claims.test.mjs` 14, `scripts/copy-check.test.mjs` 33, `scripts/ds-panel-unchanged.test.mjs` 10, `scripts/ds-story-mutants.test.mjs` 22, `scripts/ds-tokens.test.mjs` 21, `scripts/gate-integrity.test.mjs` 40, `scripts/gate-integrity-default-tasks.test.mjs` 9, `scripts/guard-record-shapes.test.mjs` 10, `scripts/guard-verdict-claims.test.mjs` 9, `scripts/head-record.test.mjs` 17, `scripts/m067-verdict-claims.test.mjs` 13, `scripts/m068-verdict-claims.test.mjs` 16, `scripts/navigation-blocking.test.mjs` 27, `scripts/outlet-record-shapes.test.mjs` 7, `scripts/outlet-verdict-claims.test.mjs` 9, `scripts/prompt-capability.test.mjs` 27, `scripts/prompt-capability-guide.test.mjs` 18, `scripts/prompt-capability-unchanged.test.mjs` 15, `scripts/recordings-manifest.test.mjs` 15, `scripts/showcase-panel-unchanged.test.mjs` 14, `scripts/storybook-mutants.test.mjs` 24, `scripts/story-explain.test.mjs` 32, `scripts/story-explain-mutants.test.mjs` 27, `scripts/story-gap.test.mjs` 42, `scripts/story-gap-mutants.test.mjs` 32, `scripts/teardown-leak.test.mjs` 18, `scripts/teardown-leak-shapes.test.mjs` 13, `scripts/token-baseline.test.mjs` 38, `scripts/tutor-answer.test.mjs` 15, `scripts/tutor-record-shapes.test.mjs` 19, `scripts/tutor-signals-shapes.test.mjs` 23 — all green; the known reds are the stale records this task exempts and does not touch: `scripts/ds-story-inputs.test.mjs` 13 tests 9 red on `research/raw/m078-ds-story-inputs.json` and `scripts/showcase-stories-inputs.test.mjs` 24 tests 1 red on `research/raw/m080-showcase-stories-inputs.json`; the verdict-claims suites citing other branches stand down at 0 tests (`scripts/m069-verdict-claims.test.mjs`, `scripts/m072-verdict-claims.test.mjs` through `scripts/m079-verdict-claims.test.mjs`). Four suites were proved non-empty and red on a mutant with byte-identical restore: `scripts/story-explain-inputs.test.mjs` 14 tests red on its `measured.storyFiles` fixed pin 11 -> 12 (13 pass, 1 fail, `the tree carries 11 .stories.* file(s), where this head carries the eleven .stories.* files: five design-system stories and six showcase stories`) restored sha256 `0cee5d2d34a3ff052cc34c061c931d2325134fc0f399558ad75e4d06fd574d3c`; `scripts/story-gap-inputs.test.mjs` 12 tests red on its `measured.storyGap.matches` fixed pin 271 -> 272 (11 pass, 1 fail, `271 !== 272`) restored sha256 `b86cb2109417b860b3da403b8a4b246a3b9a62672f0df895981fec54eff578b9`; `scripts/story-explain.test.mjs` 32 tests red on its `NO_DECLARED_ARGS` reading `no-declared-args` -> `declared-args` (17 pass, 15 fail, naming `no-declared-args` against `declared-args`) restored sha256 `7792ef8b123310b80ca545ac5e144d6e979f7f0bb40199552d2baff26bf5b40e`; `scripts/story-gap.test.mjs` 42 tests red on its recorded component-name list `['app-counter', 'app']` -> `['app-root', 'app']` (41 pass, 1 fail, `the recorded component names are app-counter and app`) restored sha256 `e14f03f0198a59d955f8a587ec31bb18e46ec4e3b8d1f40a4a19d0ba0954300d`; each restore was byte-identical by `cmp` and left `git diff` clean.
- Landed paths: `research/raw/m077-story-explain-inputs.json`, `research/raw/m076-story-gap-inputs.json`, `scripts/story-explain-inputs.test.mjs`, `scripts/story-gap-inputs.test.mjs`, `apps/angular-ai-devtools/src/app/panel-demo.spec.ts`, `scripts/gate-integrity.test.mjs`, `scripts/m076-verdict-claims.test.mjs`, `scripts/story-gap-mutants.test.mjs`, `scripts/story-gap.test.mjs`, `apps/angular-ai-devtools/src/app/story-explain.component.spec.ts`, `scripts/ds-story-inputs.test.mjs`, `scripts/m077-verdict-claims.test.mjs`, `scripts/story-explain-mutants.test.mjs`, `scripts/story-explain.test.mjs`, `scripts/capability-guidance-inputs.test.mjs`, `scripts/ds-panel-unchanged.test.mjs`, `scripts/ds-story-mutants.test.mjs`, `scripts/recordings-manifest.test.mjs`, `scripts/prompt-capability-guide.test.mjs`, `scripts/prompt-capability.test.mjs`, `scripts/copy-check.test.mjs`, `scripts/ds-tokens.test.mjs`, `scripts/gate-integrity-default-tasks.test.mjs`, `scripts/head-record.test.mjs`, `scripts/m067-verdict-claims.test.mjs`, `scripts/m068-verdict-claims.test.mjs`, `scripts/m069-verdict-claims.test.mjs`, `scripts/m075-verdict-claims.test.mjs`, `scripts/m078-verdict-claims.test.mjs`, `scripts/m079-verdict-claims.test.mjs`, `scripts/navigation-blocking.test.mjs`, `scripts/outlet-verdict-claims.test.mjs`, `scripts/prompt-capability-unchanged.test.mjs`, `scripts/storybook-mutants.test.mjs`, `scripts/token-baseline.test.mjs`, `scripts/chunk-failure-claims.test.mjs`, `scripts/guard-verdict-claims.test.mjs`, `scripts/m072-verdict-claims.test.mjs`, `scripts/m073-verdict-claims.test.mjs`, `scripts/m074-verdict-claims.test.mjs`, `scripts/tutor-answer.test.mjs`, `scripts/tutor-record-shapes.test.mjs`, `scripts/guard-record-shapes.test.mjs`, `scripts/outlet-record-shapes.test.mjs`, `scripts/teardown-leak-shapes.test.mjs`, `scripts/tutor-signals-shapes.test.mjs`, `scripts/teardown-leak.test.mjs`, `scripts/showcase-stories-inputs.test.mjs`, `scripts/showcase-panel-unchanged.test.mjs` — each is read from this tree, ready.
