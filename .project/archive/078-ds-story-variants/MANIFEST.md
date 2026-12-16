# Archive — 078-ds-story-variants

Milestone: ds-story-variants
Shipped: 2026-12-16
Final verdict: all criteria met; project verify passed
Waves: 11  Tasks: 11 done / 11 total  Review cycles used: 1/1/1/1/1/1/1/1/1/1/1
Carried forward: 47 DOCS-AUDIT ruling(s)

## Success criteria at ship

| Criterion | Verdict | Evidence |
|-----------|---------|----------|
| Every design-system component carries one story file whose own default export declares its args, enumerated from one declaration the suite reads: the design system at this head is the five shipped declarations C2 measured — `PanelShellComponent` (`app-panel-shell`, `apps/angular-ai-devtools/src/app/panel-shell.component.ts`), `AnswerBlockComponent` (`app-answer`, `answer-block.component.ts`), `PanelToastOutletComponent` (`app-panel-toast`, exported from `panel-toast.service.ts`), `PanelConfirmDialogComponent` (`app-panel-confirm-dialog`, `panel-confirm-dialog.component.ts`) and `PanelTooltipDirective` (`[appPanelTooltip]`, `panel-tooltip.ts`) — and one declaration enumerates them, one row each with the exported class name, the selector and the source path (the pattern of `PANEL_HARNESSES`, `apps/angular-ai-devtools/src/app/panel-harnesses.ts:25-38`), with no sixth row; each row's story file exists under the shipped tree as a `.stories.ts` file naming that component by importing it from that source path verbatim (never a copy, never a re-declaration, never a neighbouring component), and its own default export carries an `args` object with at least one declared name and value, reported verbatim as code points with no trimming, case-folding, Unicode normalisation or coercion. A mutant that removes one component's story file, empties or drops its declared `args`, or points a story at a copy or a neighbouring component reddens naming the component, its selector and the file. | met | apps/angular-ai-devtools/src/ds/ds-components.ts; apps/angular-ai-devtools/src/ds/shell.stories.ts; apps/angular-ai-devtools/src/ds/answer-block.stories.ts; apps/angular-ai-devtools/src/ds/toast.stories.ts; apps/angular-ai-devtools/src/ds/confirm-dialog.stories.ts; apps/angular-ai-devtools/src/ds/tooltip.stories.ts; scripts/ds-story-variants.test.mjs; scripts/ds-story-mutants.test.mjs; research/raw/m078-verdict-claims.json |
| Every story file declares at least one variant, proven from the story's own declaration and never from a rendered story: the suite reads each story file as committed text and answers per component the variant rows its own named story exports give, in the file's own declaration order — one row per named story export beside the default export, each carrying its own export name, the meta `args` it inherits and any arg it declares itself verbatim — and the variant count is that list's length read from the file, never a typed number, a cached value, a story index count or the total number of stories in the corpus. A story file with declared args and one variant answers one row, a file with three answers three, and a variant's own override is reported beside the meta args it overrides rather than replacing them; a variant name, an arg name or an arg value carrying markup, non-ASCII or a reserved word is reported as the file carries it. A mutant that drops the last variant (leaving only the default export), or makes the suite report a variant the file does not export, or hardcodes a count, reddens naming the file and the variant or number it dropped, invented or hardcoded. | met | apps/angular-ai-devtools/src/ds/ds-components.ts; apps/angular-ai-devtools/src/ds/shell.stories.ts; apps/angular-ai-devtools/src/ds/answer-block.stories.ts; apps/angular-ai-devtools/src/ds/toast.stories.ts; apps/angular-ai-devtools/src/ds/confirm-dialog.stories.ts; apps/angular-ai-devtools/src/ds/tooltip.stories.ts; scripts/ds-story-variants.test.mjs; scripts/ds-story-mutants.test.mjs; research/raw/m078-verdict-claims.json |
| No Storybook test runs in `npm test`, proved by reading the chain: the suite reads `package.json`'s `scripts.test` and each script stage it calls (`node --experimental-strip-types --test` over `scripts/**/*.test.mjs`, `extension/**/*.test.mjs`, `src/**/*.test.ts` and `src/**/*.spec.ts`, then `scripts/run-user-scope-tests.mjs`, `test:skills`, `test:app` and `test:held-out`) plus the panel app's own `test` target (`apps/angular-ai-devtools/project.json:127-138`, including `**/*.spec.ts` and excluding `**/*.node.test.ts`), and proves that no stage runs a Storybook test runner — no `test-storybook`, no `storybook test`, no `@storybook/addon-vitest` or `@storybook/test-runner` stage — and that no story file is matched by any glob the chain reads, the `.stories.` suffix being matched by none of them, stated as a reading over the chain's own glob list. A mutant that wires a Storybook test stage into the `test` script, or that names a story file so a glob of the chain matches it (a `*.spec.ts` name under the panel app or under `src/`), reddens naming the stage or the glob it added. | met | package.json scripts.test; apps/angular-ai-devtools/project.json:127-138; scripts/ds-storybook-app.test.mjs; scripts/ds-story-mutants.test.mjs; research/raw/m078-verdict-claims.json |
| The Storybook application that hosts the DS stories is one declared workspace project, authored as configuration and one pinned dependency rather than as a running server: its dependency pin appears identically in `package.json` and `package-lock.json` — both or neither, the M072 precedent of `e52a35e0` that added `@angular/cdk` to both — its configuration carries one story glob list read from the configuration text, and the files that list resolves to under the shipped tree are exactly the DS story files (five at this head) and no others; the same configuration names the design system's own token stylesheet (`apps/angular-ai-devtools/src/styles.css`) as a stylesheet the Storybook loads; and the Storybook project is reachable neither from the extension build nor from `npm test` — `npx nx run angular-ai-devtools:build-extension` keeps the panel initial bundle where the budget suite holds it and no script of the `test` chain imports Storybook. A mutant that points the story glob at a directory holding no stories, adds a second glob covering the panel's surfaces (M080's showcase stories), names a stylesheet the design system does not ship, or edits one pin file without the other reddens naming the glob, the path or the file pair it changed. | met | .storybook/main.ts; .storybook/preview.ts; package.json:42; package-lock.json:34,:8904; apps/angular-ai-devtools/src/styles.css; scripts/ds-storybook-app.test.mjs; scripts/ds-story-mutants.test.mjs; research/raw/m078-verdict-claims.json |
| What a person sees at the panel is unchanged by this milestone: the panel renders the same 40 surfaces and the same 10 written routes (read from `apps/angular-ai-devtools/src/app/app.routes.ts`, `PANEL_SURFACES` at `:18` and the ten written `path: '` literals at `:114-140`, pinned by `scripts/panel-copy.test.mjs:987-988`), the five design-system declarations render the same output as before — the shell, answer-block, confirm, toast, tooltip, harness, token and surface suites pass unmodified — the panel's initial-bundle budget does not move (`EXPECTED_INITIAL_BUDGET` 520kb/1mb, `PRE_MILESTONE_INITIAL_KB` 535.44 kB and no growth of the declared cumulative move, `scripts/panel-bundle-budget.test.mjs:81`, `:103`, `:110-133`), and the panel's own entry imports no story file (`app.html:1` mounts `<app-panel-shell></app-panel-shell>` and `main.ts` boots `app.ts`). A mutant that changes a rendered value of a design-system component, adds a panel route or a surface, grows the panel initial bundle, or imports a story file from the panel's entry reddens naming the value, count, byte or import it moved. | met | scripts/ds-panel-unchanged.test.mjs; scripts/panel-bundle-budget.test.mjs:81,:103,:110-134; apps/angular-ai-devtools/src/app/app.routes.ts:18,:114-140; research/raw/m078-ds-story-inputs.json; apps/angular-ai-devtools/src/main.ts; apps/angular-ai-devtools/src/app/app.ts; apps/angular-ai-devtools/src/app/app.html:1 |

## Contents

- build/evidence.json
- build/verify-T001.log
- build/verify-T002.log
- build/verify-T003.log
- build/verify-T004.log
- build/verify-T005.log
- build/verify-T006.log
- build/verify-T007.log
- build/verify-T008.log
- build/verify-T009.log
- build/verify-T010.log
- build/verify-T011.log
- build/verify-ledger.jsonl
- intent/INTENT.md
- plan/PLAN.md
- research/DOCS-AUDIT.md
- research/INSPECT-DELTA.md
- research/SYNTHESIS.md
- review/FINAL.md
- review/final-gap-1.md
- review/wave-1.cycle1.md
- review/wave-10.cycle1.md
- review/wave-11.cycle1.md
- review/wave-2.cycle1.md
- review/wave-3.cycle1.md
- review/wave-4.cycle1.md
- review/wave-5.cycle1.md
- review/wave-6.cycle1.md
- review/wave-7.cycle1.md
- review/wave-8.cycle1.md
- review/wave-9.cycle1.md
- tasks/T001-measure-the-five-design-system-declarations-and-the-pins-a-storybook-application-touches.md
- tasks/T002-declare-the-design-system-inventory-and-land-one-story-per-component-with-its-variants.md
- tasks/T003-author-the-storybook-application-configuration-and-its-single-dependency-pin.md
- tasks/T004-prove-the-panel-is-unchanged-forty-surfaces-ten-written-routes-the-same-budget.md
- tasks/T005-add-the-mutants-that-prove-each-criterion-s-check-bites.md
- tasks/T006-write-this-milestone-s-verdict-claims-census-and-its-record.md
- tasks/T007-land-this-milestone-s-recordings-manifest-row-and-prove-the-manifest.md
- tasks/T008-update-the-story-fixture-readings-and-re-derive-the-two-fixture-records.md
- tasks/T009-re-derive-the-shape-records-this-milestone-s-suites-and-records-stale.md
- tasks/T010-re-derive-the-two-story-fixture-records-after-the-shape-records.md
- tasks/T011-re-derive-the-stability-record-and-run-the-project-verify.md

## Notes

- none
