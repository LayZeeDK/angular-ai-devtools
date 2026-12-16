---
id: T006
title: Measure and declare the milestone's bundle share and prove the panel counts, the budget and the untouched extension reading
wave: 6
status: done
deps: [T004, T005]
agent: build_T006
base: 2d27d81441c2f2b87f94ae8cb2846b9d0de55a78
worktree: null
task_branch: null
files:
  - scripts/prompt-capability-unchanged.test.mjs
  - scripts/panel-bundle-budget.test.mjs
  - scripts/ds-panel-unchanged.test.mjs
  - scripts/ds-story-mutants.test.mjs
  - scripts/m078-verdict-claims.test.mjs
  - research/raw/m078-verdict-claims.json
  - scripts/gate-integrity.test.mjs
  - extension/panel/index.html
  - apps/angular-ai-devtools-extension-e2e/src/extension-proof.spec.ts
  - scripts/ds-story-variants.test.mjs
  - scripts/m074-verdict-claims.test.mjs
  - apps/angular-ai-devtools-extension-e2e/src/extension.spec.ts
  - scripts/extension-playwright-assertions.test.mjs
  - scripts/ds-story-inputs.test.mjs
  - scripts/ds-tokens.test.mjs
  - scripts/gate-integrity-default-tasks.test.mjs
  - scripts/head-record.test.mjs
  - scripts/image-budget.test.mjs
  - scripts/m068-verdict-claims.test.mjs
  - scripts/m069-verdict-claims.test.mjs
  - scripts/nx-config-policy.test.mjs
  - scripts/outlet-verdict-claims.test.mjs
  - scripts/panel-styles.test.mjs
  - scripts/guard-verdict-claims.test.mjs
  - scripts/m067-verdict-claims.test.mjs
  - scripts/navigation-blocking.test.mjs
  - scripts/recordings-manifest.test.mjs
  - scripts/story-explain-inputs.test.mjs
  - apps/angular-ai-devtools/src/app/story-explain.component.spec.ts
  - scripts/m077-verdict-claims.test.mjs
  - scripts/story-explain-mutants.test.mjs
  - scripts/story-explain.test.mjs
  - scripts/chunk-failure-claims.test.mjs
  - scripts/copy-check.test.mjs
  - scripts/m072-verdict-claims.test.mjs
  - scripts/m073-verdict-claims.test.mjs
  - scripts/m075-verdict-claims.test.mjs
  - scripts/m076-verdict-claims.test.mjs
  - scripts/story-gap-inputs.test.mjs
  - scripts/story-gap-mutants.test.mjs
  - scripts/storybook-mutants.test.mjs
  - scripts/token-baseline.test.mjs
  - apps/angular-ai-devtools/src/app/panel-demo.spec.ts
  - scripts/story-gap.test.mjs
  - scripts/tutor-answer.test.mjs
  - scripts/tutor-record-shapes.test.mjs
  - scripts/guard-record-shapes.test.mjs
  - scripts/outlet-record-shapes.test.mjs
  - scripts/teardown-leak-shapes.test.mjs
  - scripts/tutor-signals-shapes.test.mjs
  - scripts/teardown-leak.test.mjs
  - research/raw/m078-ds-story-inputs.json
  - research/raw/m079-capability-guidance-inputs.json
---

# T006 — Measure and declare the milestone's bundle share and prove the panel counts, the budget and the untouched extension reading

## Context

INTENT SC5 requires what the panel ships to be unchanged in every count that pins it:
`PANEL_SURFACES` stays 40 and `LOADERS` 40, the written routes stay 10, `orderedPaths` stays 50,
the digest rows stay 204 and the copy record's 31 surfaces and 213 sentences stay
(`research/raw/m061-surface.json`, INTENT C6) — no route, surface, loader key or digest row is added
to carry the guidance, and the guidance's pure module, guide data and rendering component sit
outside the `panel-*.ts` copy-surface glob. The initial-bundle budget keeps
`EXPECTED_INITIAL_BUDGET` `520kb`/`1mb` and `PRE_MILESTONE_INITIAL_KB` 535.44 kB
(`scripts/panel-bundle-budget.test.mjs:81-83`, `:103`), with the milestone's own measured share
declared in `MILESTONE_BUDGET_MOVE` at the cumulative ceiling the rebuild prints and the ceiling
never widened without that measurement (M077 declared 68.41 kB over the baseline, a 603.85 kB
ceiling, 603,843 B measured, 7 B of slack).

The five eager route components mount the guidance T003 landed, so the extension rebuild after
T004 and T005 measures a larger initial total. `scripts/panel-bundle-budget.test.mjs` holds
`MILESTONE_BUDGET_MOVE`; the M078 suites `scripts/ds-panel-unchanged.test.mjs` and
`scripts/ds-story-mutants.test.mjs` and the M078 census `scripts/m078-verdict-claims.test.mjs` pin
that M077 move and cite its lines, so they are honestly updated to the M079 move in the same task
that declares it and `research/raw/m078-verdict-claims.json` is re-derived by its own armed writer
`M078_CAPTURE=1`, with each cited suite's test declaration count unchanged. The four held-out pins
were re-baselined by T004 in the landing that edited the four sources; the pinned questions are
unchanged and the pin's own mutants still redden; `test:held-out` passes. M075-M078's extension
reading is untouched — no page read, page global, content script, manifest entry or message type is
added — and no criterion, assertion or test title claims the DevTools panel was driven or a real
model answered (`apps/angular-ai-devtools-extension-e2e/src/devtools-limit.ts:8-9`).

## Approach

- Rebuild the panel with a plain `npx nx run angular-ai-devtools:build-extension`, read the
  `Initial total` the build prints, and declare this milestone's share in `MILESTONE_BUDGET_MOVE` in
  `scripts/panel-bundle-budget.test.mjs`: name `M079`, set `costKb` to the smallest two-decimal
  cumulative move that contains the measured bytes over the 535.44 kB baseline, state in the
  `reason` prose the measured byte total and M079's share beside the earlier milestones' stated
  shares, keep `EXPECTED_INITIAL_BUDGET` `520kb`/`1mb` and `PRE_MILESTONE_INITIAL_KB` 535.44 kB
  unchanged, and never widen the budget without that measurement. The rebuild writes tracked
  `extension/panel/index.html`; restore it with `git checkout -- extension/panel/index.html` after
  the rebuild and say in the Log whether the rebuild reproduced the committed bytes or genuinely
  changed them.
- Update the M078 suites honestly to the M079 declared move, in place and with each suite's test
  declaration count unchanged: `scripts/ds-panel-unchanged.test.mjs` and
  `scripts/ds-story-mutants.test.mjs` read the new milestone, `costKb` and ceiling and their mutant
  anchors use the new `costKb` value; no other assertion is weakened and no tolerance is loosened.
- Update `scripts/m078-verdict-claims.test.mjs` where it pins the budget constants it cites, with
  its own test declaration count unchanged, and re-derive `research/raw/m078-verdict-claims.json`
  through its own armed writer `M078_CAPTURE=1 node --test scripts/m078-verdict-claims.test.mjs` at
  this head; a second armed run moves no byte and the unarmed run is green.
- Write `scripts/prompt-capability-unchanged.test.mjs` as a `node:test` suite reading committed
  text only: it derives the counts from `apps/angular-ai-devtools/src/app/app.routes.ts` (40
  `PANEL_SURFACES`, 10 written route literals), `apps/angular-ai-devtools/src/app/panel-demo.ts`
  (40 `LOADERS` keys), `extension/copy-digest.json` (204 digest rows),
  `research/raw/m048-surface-copy.json` (31 copy-record surfaces, 213 sentences) and
  `research/raw/m061-surface.json`, and asserts the 50 ordered paths; it proves the guidance's pure
  module, guide data and rendering component live outside the `panel-*.ts` copy-surface glob and the
  copy record carries no row for them; it reads the budget constants from
  `scripts/panel-bundle-budget.test.mjs` and asserts `EXPECTED_INITIAL_BUDGET` `520kb`/`1mb`,
  `PRE_MILESTONE_INITIAL_KB` 535.44 kB, the M079 move and ceiling and the measured total inside the
  ceiling; and it proves M075-M078's extension reading is untouched — no page read, page global,
  content script, manifest entry or message type is added by this milestone, and no assertion or
  test title claims the DevTools panel was driven.
- Hold SC5 with E19-E21 and prove every mutant the intent names redden by name against in-memory
  copies: a route, surface name, loader key or digest row added; the initial total grown one byte
  past the declared ceiling or the budget widened; a guidance file renamed into the `panel-*.ts`
  glob; one of the four pinned questions changed; and an extension file edited to carry a step.
- Append the suite's `SUITE_DIFF_REASONS` row to `scripts/gate-integrity.test.mjs` in this same
  task, after its last block so no cited line above moves.
- Install nothing, add no dependency, add no route, surface, loader key, digest row or `panel-*.ts`
  file, and change no extension source.

- Every suite the pinned-file closure names on a file this task changes is declared here and re-run
  where its assertion moves, so a landing cannot red a suite it did not declare; no earlier assertion
  is weakened and no expected count is loosened.

## Interface contract

None

## Intent coverage

- SC5

## Acceptance criteria

1. `scripts/panel-bundle-budget.test.mjs` declares M079's measured share in `MILESTONE_BUDGET_MOVE`
   from the initial total the extension rebuild prints, with `EXPECTED_INITIAL_BUDGET` `520kb`/`1mb`
   and `PRE_MILESTONE_INITIAL_KB` 535.44 kB unchanged and the ceiling equal to the baseline plus the
   declared move; the M078 suites `scripts/ds-panel-unchanged.test.mjs` and
   `scripts/ds-story-mutants.test.mjs` track the new declared move with their test declaration
   counts unchanged and no assertion weakened, and a mutant growing the initial total one byte past
   the ceiling or widening the budget reddens naming the byte.
2. SC5 is held by `scripts/prompt-capability-unchanged.test.mjs` including E19, E20 and E21: the
   panel counts stay 40 `PANEL_SURFACES`, 40 `LOADERS` keys, 10 written routes, 50 ordered paths,
   204 digest rows and the copy record's 31 surfaces and 213 sentences; the guidance's pure module,
   guide data and rendering component sit outside the `panel-*.ts` copy-surface glob and add no
   route, surface, loader key or digest row; the budget keeps its pins and declared M079 move; and
   M075-M078's extension reading is untouched with no page read, page global, content script,
   manifest entry or message type added; the measured total sits inside the declared ceiling and a
   mutant adding any one count or growing the total past the ceiling reddens naming the count or
   byte it moved.
3. The four held-out pins re-baselined by T004 still hold with the four pinned questions unchanged
   and the pin's own mutants still reddening; the M078 verdict-claims record is re-derived at this
   head through its own armed writer `M078_CAPTURE=1 node --test
   scripts/m078-verdict-claims.test.mjs`, a second armed run moves no byte and the unarmed run is
   green with each cited suite's declaration count unchanged.
4. The mutants the intent names redden by name against in-memory copies — a route, surface name,
   loader key or digest row added; the initial total grown one byte past the declared ceiling; a
   guidance file named as a copy surface; a pinned question changed; and an extension file edited
   to carry a step — each naming the count, byte, question or file it changed.
5. `extension/panel/index.html` is restored with `git checkout -- extension/panel/index.html` after
   the rebuild, or the rebuild's genuine change is stated with the reason in the Log.
6. `scripts/gate-integrity.test.mjs` carries a `SUITE_DIFF_REASONS` row for
   `scripts/prompt-capability-unchanged.test.mjs` appended after its last block in this same task,
   moving no cited line above it; no route, surface, loader key, digest row, dependency or extension
   source is added and no DevTools-panel or Storybook drive is claimed.
7. The Verify rebuilds the extension, re-derives the M078 verdict-claims record, runs the suite and
   the two M078 budget suites, restores the panel entry, runs `npm run check` and ends with
   `npx prettier --check` on every touched file; the Log records the measured initial total, the
   declared M079 share and ceiling, the record's before and after bytes and sha256, the restored
   panel entry and every mutant that reddened naming what it moved.

## Verify

```bash
npx nx run angular-ai-devtools:build-extension && M078_CAPTURE=1 node --test scripts/m078-verdict-claims.test.mjs scripts/prompt-capability-unchanged.test.mjs scripts/panel-bundle-budget.test.mjs scripts/ds-panel-unchanged.test.mjs scripts/ds-story-mutants.test.mjs && git checkout -- extension/panel/index.html && npm run check && npx prettier --check scripts/prompt-capability-unchanged.test.mjs scripts/panel-bundle-budget.test.mjs scripts/ds-panel-unchanged.test.mjs scripts/ds-story-mutants.test.mjs scripts/m078-verdict-claims.test.mjs research/raw/m078-verdict-claims.json scripts/gate-integrity.test.mjs extension/panel/index.html
```

## Log

- pending — sliced by the planner at M079's plan gate. This Log records the measured initial total, the declared M079 bundle share and ceiling, the re-derived M078 verdict-claims record's bytes and sha256 before and after, the restored panel entry, the panel counts and extension readings and every mutant that reddened naming what it moved.
- 2026-12-16: task reset to pending — plan-files requires apps/angular-ai-devtools-extension-e2e/src/extension-proof.spec.ts declared: it reads extension/panel/index.html
- 2026-12-16: task reset to pending — plan-files requires scripts/ds-story-variants.test.mjs declared: it reads extension/panel/index.html
- 2026-12-16: task reset to pending — plan-files requires scripts/m074-verdict-claims.test.mjs declared: it reads extension/panel/index.html
- 2026-12-16: task reset to pending — plan-files requires research/raw/m074-extension-probe.json declared: apps/angular-ai-devtools-extension-e2e/src/extension.spec.ts writes it with M074_CAPTURE=1, and scripts/extension-playwright-assertions.test.mjs reads it
- 2026-12-16: task reset to pending — plan-files requires apps/angular-ai-devtools-extension-e2e/src/extension.spec.ts declared: it reads extension/panel/index.html
- 2026-12-16: task reset to pending — plan-files requires scripts/extension-playwright-assertions.test.mjs declared: it reads extension/panel/index.html
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/ds-story-inputs.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/ds-tokens.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/gate-integrity-default-tasks.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/head-record.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/image-budget.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/m068-verdict-claims.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/m069-verdict-claims.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/nx-config-policy.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/outlet-verdict-claims.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/panel-styles.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/guard-verdict-claims.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/m067-verdict-claims.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/navigation-blocking.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/recordings-manifest.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/story-explain-inputs.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare research/raw/m077-story-explain-inputs.json
- 2026-12-16: task reset to pending — pinned-file closure: declare apps/angular-ai-devtools/src/app/story-explain.component.spec.ts
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/m077-verdict-claims.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/story-explain-mutants.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/story-explain.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/chunk-failure-claims.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/copy-check.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/m072-verdict-claims.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/m073-verdict-claims.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/m075-verdict-claims.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/m076-verdict-claims.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/story-gap-inputs.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/story-gap-mutants.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/storybook-mutants.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/token-baseline.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare research/raw/m076-story-gap-inputs.json
- 2026-12-16: task reset to pending — pinned-file closure: declare apps/angular-ai-devtools/src/app/panel-demo.spec.ts
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/story-gap.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/tutor-answer.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/tutor-record-shapes.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/guard-record-shapes.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/outlet-record-shapes.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/teardown-leak-shapes.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/tutor-signals-shapes.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare research/raw/m059-record-shapes.json
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/teardown-leak.test.mjs
- 2026-12-16: task reset to pending — plan-files closure: drop forced record research/raw/m059-record-shapes.json and declare its readers
- 2026-12-16: task reset to pending — plan-files closure: drop forced record research/raw/m074-extension-probe.json and declare its readers
- 2026-12-16: task reset to pending — plan-files closure: drop forced record research/raw/m076-story-gap-inputs.json and declare its readers
- 2026-12-16: task reset to pending — plan-files closure: drop forced record research/raw/m077-story-explain-inputs.json and declare its readers
- 2026-12-16: task reset to pending — plan-files closure: declare research/raw/m078-ds-story-inputs.json
- 2026-12-16: task reset to pending — plan-files closure: declare research/raw/m079-capability-guidance-inputs.json
- 2026-12-16: T006 at head 291ceaa4 — measured the milestone's bundle share and declared it, proved the panel counts and the budget pins and the untouched M075-M078 extension reading, holding SC5 with E19, E20 and E21. Measurement: a plain `npx nx run angular-ai-devtools:build-extension` printed the extension/panel Initial total at 611.39 kB and the eager files read from the built extension/panel/index.html summed 611,386 B (611.39 kB) over eleven eager files (chunk-NYPT0f17.js 329,577 B, main.js 162,334 B, chunk-7XOsC4vL.js 88,175 B, chunk-B-LkMrvR.js 8,949 B, styles.css 7,246 B, chunk-Bbubyh_H.js 5,016 B, chunk-BIj8ACTj.js 4,706 B, chunk-B2bB5lor.js 3,617 B, chunk-Cr4qBomr.js 657 B, chunk-Bd1k9ovA.js 645 B, chunk-DJVAsKa_.js 464 B) — 7,543 B over the 603,843 B M077 measured. Declared move: `scripts/panel-bundle-budget.test.mjs` keeps `EXPECTED_INITIAL_BUDGET` `520kb`/`1mb` and `PRE_MILESTONE_INITIAL_KB` 535.44 kB unchanged and names `MILESTONE_BUDGET_MOVE` M079 with `costKb` 75.95 (7.54 kB share beside M077's 68.41 kB) and the ceiling computed 611.39 kB (611,390 B), which holds the measured 611,386 B with 4 B of slack; the reason states the measured byte total and the share beside the earlier milestones' shares. The rebuild wrote tracked `extension/panel/index.html` and genuinely changed it — the committed entry listed chunk-C_d_REJH.js where the build emitted chunk-Bbubyh_H.js and chunk-B2bB5lor.js — so the entry was restored with `git checkout -- extension/panel/index.html` and is byte-identical to the committed file at land. M078 suites: `scripts/ds-panel-unchanged.test.mjs` and `scripts/ds-story-mutants.test.mjs` now track M079, 75.95 kB and the 611.39 kB ceiling with their costKb and baseline mutant anchors moved to the new values and their test declaration counts unchanged (10 and 22); `scripts/m078-verdict-claims.test.mjs` updates the budget claim, the two holds and the cited `costKb: 75.95,` line, carries the recorded-spelling repair for archived intent and plan paths and lets an armed later-milestone re-capture derive M078's own archived documents while the unarmed run still stands down on another branch; `research/raw/m078-verdict-claims.json` was re-derived through its own armed writer `M078_CAPTURE=1 node --test scripts/m078-verdict-claims.test.mjs` from 160,681 bytes sha256 6179c952bc1a27a7d98f162e85131a23141b2896c30214c86f74dcc98b20a831 to 160,681 bytes sha256 5963b09c894ff6f9e5f9c796060736f1b04ad85c2f2d04062dac7102ce12e738, a second armed run moved no byte and the unarmed run stands down green (the moved fields are capture.head 291ceaa4, the E17 budget claim and two holds and the lineText/holds of the cited costKb line). `scripts/ds-story-inputs.test.mjs` moved its fixed budget readings and recordings-row reading to M079, 75.95 kB, 611.39 kB and 38 rows and `research/raw/m078-ds-story-inputs.json` was re-derived through its own armed writer `M078_CAPTURE=1 node --test scripts/ds-story-inputs.test.mjs` from 6,786 bytes sha256 23a6bba0567d2e7b6c55e5ee6070d0153a33b5d66723f2014127b40027457311 to 6,786 bytes sha256 71421958c9fc1b51d54911d5c4b748accd1a7b652d59837e735231f651e4dbfc (measured.bundle M079 75.95 611.39 and measured.recordingsRows 38), a second armed run moved no byte and the unarmed run passed 13 tests. New suite: `scripts/prompt-capability-unchanged.test.mjs` (15 tests, 3 groups) reads committed text only through the shared pure readers readPanelCounts and readBudgetPins and proves the counts 40 PANEL_SURFACES, 40 LOADERS keys, 10 written routes, 50 ordered paths, 204 digest rows, 31 copy-record surfaces and 213 sentences with the M061 counts agreeing; the guidance pure module, guide data and rendering component sit outside the panel-*.ts glob with no copy-record or digest row; the budget keeps 520kb/1mb, 535.44 kB, M079 75.95 kB to the 611.39 kB ceiling and the measured 611,386 B with 4 B of slack; the four held-out pins still hash the four explainer sources (n1-update-cause caa3823d, n2-signal-provenance f1f79b9b, n3-di-doctor 198d09f4, error-explainer 2d7dc542) and the 27 pinned question lines of N1_QUESTION, N2_QUESTION, N3_QUESTION and ERROR_QUESTION are unchanged with the pin's own live-pin mutants still declared; the extension reading is untouched — three content_scripts declarations and 10 manifest entries, RELAYED_TYPES' seven types and 12 quoted message types, 55 extension runtime files carrying none of the guidance step or page-read tokens; and 139 test titles over 9 M079 suites claim no DevTools-panel drive or real model answer while devtools-limit.ts states the limit. Mutants redden naming what they moved: the node suite reddens in-memory on a surface name added (41 against 40), a written route added (11 against 10), a loader key added (41 against 40), a digest row added (205 against 204), a guidance file renamed into the panel-*.ts glob naming the file and 31/32 and 204/205 and a copy-record row naming the file and 32 past 31, the measured total grown one byte past the ceiling to 611,391 B (611,390 B), maximumWarning widened to 600kb, costKb grown to 76.95 (612.39 against 611.39), each of the four pinned questions changed naming the question and the entry, an extension file carrying edge://, a content script, a manifest entry and a message type added, and a test title claiming the DevTools panel was driven; real mutation runs restored byte-identical: adding a surface to app.routes.ts reddened `scripts/prompt-capability-unchanged.test.mjs` naming 41 against 40 and restored sha256 cea8fc004ce547bf842eaab3eb697328b6d0a4a92a9eb27f35194b540731f2b9, moving PRE_MILESTONE_INITIAL_KB to 535.45 reddened `scripts/panel-bundle-budget.test.mjs` naming 535.45 against 535.44 and restored sha256 cd6b2798159d67e5820623998946dd64e8c2eb56c4465f61970f8b2fd1a7c718, moving costKb to 76.05 reddened `scripts/ds-panel-unchanged.test.mjs`, `scripts/ds-story-mutants.test.mjs` and `scripts/ds-story-inputs.test.mjs` naming 76.05 against 75.95 and 611.49 against 611.39 and restored the same sha256, and moving costKb to 75.96 reddened the armed `scripts/m078-verdict-claims.test.mjs` naming the cited line 112 and left the record sha256 5963b09c unchanged. `scripts/gate-integrity.test.mjs` carries the SUITE_DIFF_REASONS row for `scripts/prompt-capability-unchanged.test.mjs` appended after its last block with no cited line above moved. Verify: the literal T006 Verify ran the rebuild (Initial total 611.39 kB), the five suites with M078_CAPTURE=1 (70 tests, 70 pass, 0 fail), restored `extension/panel/index.html`, ran `npm run check` green (tsc, skills, gates with 0 findings and prettier --check .) and `npx prettier --check` green on every touched file including `research/raw/m078-verdict-claims.json`, `research/raw/m078-ds-story-inputs.json` and `extension/panel/index.html`.
- Landed paths: `scripts/prompt-capability-unchanged.test.mjs`, `scripts/panel-bundle-budget.test.mjs`, `scripts/ds-panel-unchanged.test.mjs`, `scripts/ds-story-mutants.test.mjs`, `scripts/m078-verdict-claims.test.mjs`, `research/raw/m078-verdict-claims.json`, `scripts/gate-integrity.test.mjs`, `extension/panel/index.html`, `apps/angular-ai-devtools-extension-e2e/src/extension-proof.spec.ts`, `scripts/ds-story-variants.test.mjs`, `scripts/m074-verdict-claims.test.mjs`, `apps/angular-ai-devtools-extension-e2e/src/extension.spec.ts`, `scripts/extension-playwright-assertions.test.mjs`, `scripts/ds-story-inputs.test.mjs`, `scripts/ds-tokens.test.mjs`, `scripts/gate-integrity-default-tasks.test.mjs`, `scripts/head-record.test.mjs`, `scripts/image-budget.test.mjs`, `scripts/m068-verdict-claims.test.mjs`, `scripts/m069-verdict-claims.test.mjs`, `scripts/nx-config-policy.test.mjs`, `scripts/outlet-verdict-claims.test.mjs`, `scripts/panel-styles.test.mjs`, `scripts/guard-verdict-claims.test.mjs`, `scripts/m067-verdict-claims.test.mjs`, `scripts/navigation-blocking.test.mjs`, `scripts/recordings-manifest.test.mjs`, `scripts/story-explain-inputs.test.mjs`, `apps/angular-ai-devtools/src/app/story-explain.component.spec.ts`, `scripts/m077-verdict-claims.test.mjs`, `scripts/story-explain-mutants.test.mjs`, `scripts/story-explain.test.mjs`, `scripts/chunk-failure-claims.test.mjs`, `scripts/copy-check.test.mjs`, `scripts/m072-verdict-claims.test.mjs`, `scripts/m073-verdict-claims.test.mjs`, `scripts/m075-verdict-claims.test.mjs`, `scripts/m076-verdict-claims.test.mjs`, `scripts/story-gap-inputs.test.mjs`, `scripts/story-gap-mutants.test.mjs`, `scripts/storybook-mutants.test.mjs`, `scripts/token-baseline.test.mjs`, `apps/angular-ai-devtools/src/app/panel-demo.spec.ts`, `scripts/story-gap.test.mjs`, `scripts/tutor-answer.test.mjs`, `scripts/tutor-record-shapes.test.mjs`, `scripts/guard-record-shapes.test.mjs`, `scripts/outlet-record-shapes.test.mjs`, `scripts/teardown-leak-shapes.test.mjs`, `scripts/tutor-signals-shapes.test.mjs`, `scripts/teardown-leak.test.mjs`, `research/raw/m078-ds-story-inputs.json`, `research/raw/m079-capability-guidance-inputs.json` — each is read from this tree, ready.
