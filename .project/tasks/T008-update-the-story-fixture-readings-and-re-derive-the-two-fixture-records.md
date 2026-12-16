---
id: T008
title: Update the story fixture readings and re-derive the two fixture records
wave: 8
status: done
deps: [T007]
agent: build_T008
base: de9fdeed21a18cd06b835e253a51a9435d4bdf03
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
  - research/raw/m078-ds-story-inputs.json
---

# T008 — Update the story fixture readings and re-derive the two fixture records

## Context

Two M075-M077 measurement suites excluded from the milestone's own story scope still pin the
pre-Storybook absence as fixed readings, and this milestone moves both. `scripts/story-explain-inputs.test.mjs`
asserts `measured.storyFiles === 0` and `measured.storybookPackage` 0 for `package.json` and
`package-lock.json`; `scripts/story-gap-inputs.test.mjs` asserts `measured.storyFiles === 0` and
`measured.storyGap.matches === 270`. T002 landed the five DS story files (five `.stories.ts` files
under `apps/angular-ai-devtools/src/ds/`, so `storyFiles` is 5) and T003 added the @storybook/angular
pin to `package.json` and `package-lock.json` together (so both mention counts are positive), and
the grep the two records measure now counts the suite files this milestone added.

The two records are `research/raw/m077-story-explain-inputs.json` and
`research/raw/m076-story-gap-inputs.json`, written by their own armed writers under `M077_CAPTURE=1`
and `M076_CAPTURE=1`. Their `measured` blocks are re-derived from the tree on every armed run; their
`capture.head` values are held to themselves rather than moved to HEAD, and the recorded M075 fixture
index `research/raw/m075-storybook-preview.json` stays M075's and is not edited. This is the same
honest-re-cut the M077 last task made to these two suites when its own landing moved their counts:
the fixed assertions move to the value this head actually measures, no other assertion is weakened
and no expected count is loosened. T010 re-derives both records once more after T009's shape records
change their bytes; this task's capture makes the two suites and their records green at this head.

## Approach

- Update the fixed readings of `scripts/story-explain-inputs.test.mjs` honestly: `storyFiles` is 5
  (the five DS story files), `package.json` and `package-lock.json` each carry at least one
  Storybook mention and `total` is their sum; keep every other assertion, every mutant and the
  `storyExplain` grep relationship unchanged, and change nothing about the recorded M075 fixture
  index or the suite's own record exclusion list.
- Update the fixed readings of `scripts/story-gap-inputs.test.mjs` honestly: `storyFiles` is 5 and
  the `storyGap.matches` reading is the exact count this head's git grep prints (measured on the
  armed run, never typed ahead of it); keep every other assertion, every mutant and the exit-code
  reading unchanged.
- Re-derive `research/raw/m077-story-explain-inputs.json` through
  `M077_CAPTURE=1 node --test scripts/story-explain-inputs.test.mjs`: the armed run writes only on
  a moved value, refuses a candidate that is not the fixed point of its own default derivation, and
  a second armed run moves no byte.
- Re-derive `research/raw/m076-story-gap-inputs.json` through
  `M076_CAPTURE=1 node --test scripts/story-gap-inputs.test.mjs`, with the same write-only-on-move
  rule and a second armed run moving no byte.
- Re-run the readers of both records — `scripts/story-explain.test.mjs`,
  `scripts/story-explain-mutants.test.mjs`, `scripts/story-gap.test.mjs` and
  `scripts/story-gap-mutants.test.mjs` — and `scripts/m077-verdict-claims.test.mjs`, which stands
  down on this branch and cites neither fixture suite's lines, so a moved value reddens here rather
  than in the project verify.
- Touch no product source, no M075 fixture index, no other record and no manifest; nothing is
  installed and no `.project/` literal is added to either suite.

- Every suite the pinned-file closure names on a file this task changes is declared here and re-run
  where its assertion moves, so a landing cannot red a suite it did not declare; no earlier assertion
  is weakened and no expected count is loosened.

## Interface contract

None

## Intent coverage

- None

## Acceptance criteria

1. `scripts/story-explain-inputs.test.mjs` carries the readings this head measures — `storyFiles` 5
   and both manifest mention counts positive with `total` their sum — with every other assertion,
   mutant and the grep relationship unchanged; `scripts/story-gap-inputs.test.mjs` carries
   `storyFiles` 5 and the exact `storyGap.matches` count this head prints with its exit code reading
   and every other assertion unchanged.
2. `research/raw/m077-story-explain-inputs.json` is re-derived at this head through its own armed
   writer `M077_CAPTURE=1 node --test scripts/story-explain-inputs.test.mjs`, a second armed run
   moves no byte, the unarmed run is green and its `capture.head` is held to `capture.head` rather
   than HEAD.
3. `research/raw/m076-story-gap-inputs.json` is re-derived at this head through its own armed
   writer `M076_CAPTURE=1 node --test scripts/story-gap-inputs.test.mjs`, a second armed run moves
   no byte, the unarmed run is green and its `capture.head` is held to `capture.head` rather than
   HEAD.
4. Neither record is hand-edited and no M075 fixture index, other record or manifest is touched; no
   suite, pin or tolerance is weakened to reach the green.
5. The readers of both records — `scripts/story-explain.test.mjs`, `scripts/story-explain-mutants.test.mjs`,
   `scripts/story-gap.test.mjs` and `scripts/story-gap-mutants.test.mjs` — are re-run green at this
   head.
6. The Verify runs both armed captures, `npm run check` and `npx prettier --check` on every touched
   file; the Log records each record's bytes and sha256 before and after, the head each was captured
   at, the two moved readings, the grep match count and that the idempotence runs moved no byte.

## Verify

```bash
M077_CAPTURE=1 node --test scripts/story-explain-inputs.test.mjs && M076_CAPTURE=1 node --test scripts/story-gap-inputs.test.mjs && npm run check && npx prettier --check scripts/story-explain-inputs.test.mjs scripts/story-gap-inputs.test.mjs research/raw/m077-story-explain-inputs.json research/raw/m076-story-gap-inputs.json
```

## Log

- pending — sliced by the planner at M078's plan gate. This Log records each fixture record's bytes and sha256 before and after, the head it was captured at, the moved story-file and Storybook-pin readings, the grep match count, the second armed run's idempotence and that no other assertion was weakened.
- 2026-12-16: task reset to pending — plan-files requires research/raw/m078-ds-story-inputs.json declared by T008
- 2026-12-16: re-derived both fixture records through their own armed writers at this head (9ce06fbe) with each capture.head held to itself rather than HEAD: research/raw/m077-story-explain-inputs.json captured at capture.head 07e55c233c9d5c9ce69589a8a521271bd4e9150e moved from 5486 bytes sha256 e09361aa95935ee1120328a147ce97e4138f5531dfef234e2d09cda95a8be701 to 5486 bytes sha256 a2948fae15471607f10e1b70649e4496d7c09dbc203a65a477cb9e974f7658ea, its readings moving measured.storyFiles 0→5, measured.recordingsRows 35→37, measured.storybookPackage packageJson 0→1, packageLockJson 0→2, total 0→3 and measured.storyExplain.matches 852→854 (exit 0); research/raw/m076-story-gap-inputs.json captured at capture.head f76befa78cf3ef1e8f2d6ac48defc4975e1723f3 moved from 3824 bytes sha256 d7b706ab72fd85f76cea7d119130fd9e475b9da259c784f77bae8d88cd396e18 to 3824 bytes sha256 02c1382e2d4398974dcb9407b9734b8f4f46080e746954762bc8db0347d4f27a, its measured.storyFiles 0→5 while measured.storyGap.matches stays the exact 270 matches (exit 0) this head's git grep prints. A second armed run of each moved no byte (armed run: nothing moved, nothing written; m077 armed idempotence 5486 bytes sha256 a2948fae15471607f10e1b70649e4496d7c09dbc203a65a477cb9e974f7658ea before and after the second run; m076 3824 bytes sha256 02c1382e2d4398974dcb9407b9734b8f4f46080e746954762bc8db0347d4f27a before and after the second run) and each unarmed run is green and hash-unchanged. scripts/story-explain-inputs.test.mjs now carries storyFiles 5, packageJson 1, packageLockJson 2 and total 3 as the sum of the two manifests; scripts/story-gap-inputs.test.mjs carries storyFiles 5 and the 270 storyGap.matches; no other assertion, mutant or tolerance is weakened. Mutant proofs reddened each touched suite (storyFiles 5→4 and total 3→2 by file mutant; storyGap.matches 270→269) and both files were restored byte-identical (sha256 6db3f7a431dea8bd9ef45b1277a7e2cc2b0dbb60f55424ff52fb68d2727f98d3 and dc1bf16d8ea7faf1d87b38952ef8cd8aa35f25ab5365aa24e23a12f35cc3c31c). Readers re-run green: scripts/story-explain.test.mjs, scripts/story-explain-mutants.test.mjs, scripts/story-gap.test.mjs, scripts/story-gap-mutants.test.mjs and scripts/m077-verdict-claims.test.mjs — 133 tests, 133 pass, 0 fail.
- Landed paths: `apps/angular-ai-devtools/src/app/panel-demo.spec.ts`, `apps/angular-ai-devtools/src/app/story-explain.component.spec.ts`, `research/raw/m076-story-gap-inputs.json`, `research/raw/m077-story-explain-inputs.json`, `scripts/chunk-failure-claims.test.mjs`, `scripts/copy-check.test.mjs`, `scripts/ds-tokens.test.mjs`, `scripts/gate-integrity-default-tasks.test.mjs`, `scripts/gate-integrity.test.mjs`, `scripts/guard-record-shapes.test.mjs`, `scripts/guard-verdict-claims.test.mjs`, `scripts/head-record.test.mjs`, `scripts/m067-verdict-claims.test.mjs`, `scripts/m068-verdict-claims.test.mjs`, `scripts/m069-verdict-claims.test.mjs`, `scripts/m072-verdict-claims.test.mjs`, `scripts/m073-verdict-claims.test.mjs`, `scripts/m074-verdict-claims.test.mjs`, `scripts/m075-verdict-claims.test.mjs`, `scripts/m076-verdict-claims.test.mjs`, `scripts/m077-verdict-claims.test.mjs`, `scripts/navigation-blocking.test.mjs`, `scripts/outlet-record-shapes.test.mjs`, `scripts/outlet-verdict-claims.test.mjs`, `scripts/recordings-manifest.test.mjs`, `scripts/story-explain-inputs.test.mjs`, `scripts/story-explain-mutants.test.mjs`, `scripts/story-explain.test.mjs`, `scripts/story-gap-inputs.test.mjs`, `scripts/story-gap-mutants.test.mjs`, `scripts/story-gap.test.mjs`, `scripts/storybook-mutants.test.mjs`, `scripts/teardown-leak-shapes.test.mjs`, `scripts/teardown-leak.test.mjs`, `scripts/token-baseline.test.mjs`, `scripts/tutor-answer.test.mjs`, `scripts/tutor-record-shapes.test.mjs`, `scripts/tutor-signals-shapes.test.mjs`, `research/raw/m078-ds-story-inputs.json` — each is read from this tree, ready.
