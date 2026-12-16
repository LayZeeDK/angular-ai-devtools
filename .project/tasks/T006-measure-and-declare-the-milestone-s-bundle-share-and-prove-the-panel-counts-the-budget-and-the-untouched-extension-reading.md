---
id: T006
title: Measure and declare the milestone's bundle share and prove the panel counts, the budget and the untouched extension reading
wave: 6
status: pending
deps: [T004, T005]
agent: null
base: null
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
