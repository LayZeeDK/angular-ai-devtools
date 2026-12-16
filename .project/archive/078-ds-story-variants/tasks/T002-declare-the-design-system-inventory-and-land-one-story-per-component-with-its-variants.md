---
id: T002
title: Declare the design-system inventory and land one story per component with its variants
wave: 2
status: done
deps: [T001]
agent: build_T002
base: 9486aa7b4aa3e85333f74016212739bd68886589
worktree: null
task_branch: null
files:
  - apps/angular-ai-devtools/src/app/panel-demo.spec.ts
  - apps/angular-ai-devtools/src/app/story-explain.component.spec.ts
  - apps/angular-ai-devtools/src/ds/answer-block.stories.ts
  - apps/angular-ai-devtools/src/ds/confirm-dialog.stories.ts
  - apps/angular-ai-devtools/src/ds/ds-components.ts
  - apps/angular-ai-devtools/src/ds/shell.stories.ts
  - apps/angular-ai-devtools/src/ds/toast.stories.ts
  - apps/angular-ai-devtools/src/ds/tooltip.stories.ts
  - scripts/chunk-failure-claims.test.mjs
  - scripts/copy-check.test.mjs
  - scripts/ds-story-readers.mjs
  - scripts/ds-story-variants.test.mjs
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
  - research/raw/m077-story-explain-inputs.json
---

# T002 — Declare the design-system inventory and land one story per component with its variants

## Context

The design system at this head is five shipped declarations and no sixth (INTENT C2, N1):
`PanelShellComponent` (`app-panel-shell`) at `apps/angular-ai-devtools/src/app/panel-shell.component.ts:18`,
`AnswerBlockComponent` (`app-answer`) at `apps/angular-ai-devtools/src/app/answer-block.component.ts:49`,
`PanelToastOutletComponent` (`app-panel-toast`) exported from
`apps/angular-ai-devtools/src/app/panel-toast.service.ts:98`,
`PanelConfirmDialogComponent` (`app-panel-confirm-dialog`) at
`apps/angular-ai-devtools/src/app/panel-confirm-dialog.component.ts:6` and `PanelTooltipDirective`
(`[appPanelTooltip]`) at `apps/angular-ai-devtools/src/app/panel-tooltip.ts:37`. No `.stories.*` file
exists at this head and no Storybook application exists (INTENT C1); the inventory declaration,
the five story files and the pure readers are authored here from nothing. The panel harness
declaration `apps/angular-ai-devtools/src/app/panel-harnesses.ts:25-38` is the one-declaration
pattern this inventory copies: one constant, one row per shipped declaration, every suite reads it
and a second copy reddens (INTENT C1, E5).

The story files are hand-authored CSF files placed under `apps/angular-ai-devtools/src/ds/` so they
are type-checked by `apps/angular-ai-devtools/tsconfig.check.json` (`src/**/*.ts`) and compiled by
`apps/angular-ai-devtools/tsconfig.app.json` (`src/**/*.ts`, excluding only `src/**/*.spec.ts` and
`src/**/*.test.ts`), and they import only packages this workspace installs — no @storybook/*
import (INTENT C6). They are not named `panel-*.ts`, so the copy-record walk of
`scripts/panel-copy.test.mjs` gains no row and `PANEL_SURFACES` stays 40; `.stories.ts` matches no
glob of `package.json`'s `test` chain and no include of `apps/angular-ai-devtools/project.json:127-138`.
The recorded M075 fixture index stays M075's and neither the panel's M075 reading nor M075-M077's
story index suites are touched here (INTENT C1, C4). The DevTools panel is not driven and nothing
here claims it.

## Approach

- Land one declaration `apps/angular-ai-devtools/src/ds/ds-components.ts` exporting the interface
  `DsComponentRow` and one constant `DS_COMPONENTS` with exactly five rows in the order
  `PanelShellComponent`, `AnswerBlockComponent`, `PanelToastOutletComponent`,
  `PanelConfirmDialogComponent`, `PanelTooltipDirective`; each row carries `component` (the exported
  class or directive name), `selector` (the selector the declaration carries verbatim),
  `source` (the shipped file's path from the repository root) and `story` (its `.stories.ts` file's
  path from the repository root). The file carries no second row list, no sixth row, no panel
  surface, no demo, page-picker or chat-entry member and no component-library member, and nothing
  imports it from the panel entry so the initial bundle does not move.
- Land the five hand-authored stories under `apps/angular-ai-devtools/src/ds/` — `shell.stories.ts`,
  `answer-block.stories.ts`, `toast.stories.ts`, `confirm-dialog.stories.ts` and
  `tooltip.stories.ts`. Each imports its own shipped declaration from its row's source path through
  one relative import (never a copy, never a re-declaration, never a neighbouring component with a
  similar selector, and never a re-export through another file), declares the default export with a
  `title`, `component` and a non-empty `args` object carrying at least one declared name and value,
  and carries at least one named story export beside the default export; every named export is a
  story object whose own `args` override is sparse (`{}` where it overrides nothing) and whose
  override never replaces the meta args it inherits. At least one story declares three or more named
  variants so the three-variant case is a committed fact, and one story carries a non-ASCII or
  markup-bearing arg value kept verbatim. Every story imports only @angular/core types reachable
  through the shipped declarations and its own component module.
- Land `scripts/ds-story-readers.mjs` — the one pure text-reading module every later suite imports —
  implementing the interface contract below: `readDsInventory`, `readStory`, `readStorybookConfig`,
  `readTestChain`, `readDependencyPin` and `readPanelPins`, each pure over the text or objects it is
  handed, writing nothing into any input, and answering deep-equal on a second call. The reader
  imports no file-system module and reads no file of its own; it answers only from what it is
  handed.
- Write `scripts/ds-story-variants.test.mjs` as a `node:test` suite reading the committed declaration
  and the five story files as text through the readers. It holds SC1: the declaration carries
  exactly five rows, all five read from the declaration and none spelled by the suite, no second
  copy of the row list exists under `apps/` or `scripts/`, each row's story file exists as a
  `.stories.ts` file, its one relative import resolves from the story's own directory to the row's
  declared source path, the imported binding is the row's exported name, and its default export
  carries a non-empty `args` object with at least one declared name and a value that is not
  `undefined`. It holds SC2: each story file's named story exports are read in the file's own
  declaration order as `{ name, args, override }` rows, the meta `args` it inherits and its own
  override are reported verbatim beside each other, the variant count is that list's length and
  never a typed number or the corpus total, one story answers one row and a three-variant story
  answers three, a default-export-only story is refused naming zero variants, and names, arg keys
  and arg values carrying markup, reserved words, quoted or computed spellings or non-ASCII code
  points are reported as the file carries them with no trim, case-fold, Unicode normalisation, HTML
  interpretation or numeric coercion. The held-out edge E5 is a named test: the suite reads every
  row from the one declaration, refuses a second row-list copy in another file under `apps/` or
  `scripts/` naming both files, and refuses a declaration carrying zero rows naming the emptiness.
  The held-out edge E10 is a named test: calling `readDsInventory` twice over the same declaration
  text and `readStory` twice over the same story text answers deep-equal values and writes nothing
  into the declaration object, the story object or the text strings it is handed. In-memory
  mutants prove each rule bites: a removed story, emptied or dropped args, a copy or neighbour
  import, a dropped last variant, an invented variant, a hardcoded count and a title-derived or
  case-folded value each redden naming the component, its selector, the file and the row it moved.
- Append the suite's `SUITE_DIFF_REASONS` row to `scripts/gate-integrity.test.mjs` in this same
  task, after its last block so no cited line above moves.
- Touch no panel component, no route, no manifest, no dependency and no record; no record is
  re-derived in this task and nothing is installed. Do not edit the two fixture suites
  `scripts/story-explain-inputs.test.mjs` and `scripts/story-gap-inputs.test.mjs` here: T008 owns
  the honest update of their fixed readings and their records.

- Every suite the pinned-file closure names on a file this task changes is declared here and re-run
  where its assertion moves, so a landing cannot red a suite it did not declare; no earlier assertion
  is weakened and no expected count is loosened.

## Interface contract

Byte-identical across the tasks that share it:

`scripts/ds-story-readers.mjs` exports pure synchronous readers over the text and objects they are
handed; they read no file, write nothing into any input, and answer deep-equal on a second call:

- `readDsInventory(declarationText)` -> `{ rows }`: one row per `DS_COMPONENTS` entry in the
  declaration's own order, each `{ component, selector, source, story }` verbatim as the declaration
  carries it; an empty or rowless declaration is refused naming the emptiness.
- `readStory(storyText)` -> `{ importSpecifier, importName, storyPath, args, variants }`: the one
  relative import of the shipped component (`importSpecifier`, `importName`), the row's declared
  story path where it is carried, the default export's `args` object verbatim (`args`, keys in
  declaration order), and one row per named story export beside the default export in the file's own
  declaration order, each `{ name, args, override }` where `args` is the meta args it inherits and
  `override` is the arg it declares itself verbatim (`null` where the export declares no own args);
  a file with no named story export is refused naming zero variants.
- `readStorybookConfig(mainText, previewText)` -> `{ stories, stylesheets }`: the one story glob list
  read from the configuration text (`stories`, in declaration order) and every stylesheet path the
  configuration names (`stylesheets`, as the configuration spells them).
- `readTestChain(packageJsonText, panelProjectText)` -> `{ stages, globs, storybookStages }`: every
  stage of the `test` script and the scripts it calls, in order (`stages`); every test glob the
  chain reads (`globs`, including the panel test target's `include`); and any stage command naming a
  Storybook test runner (`storybookStages`).
- `readDependencyPin(packageJsonText, packageLockText, packageName)` -> `{ packageJsonRange,
  lockRootRange, lockedVersion }`: the range `package.json` declares for the package, the range the
  lock's root manifest declares, and the locked `node_modules/<packageName>` version; each `null`
  where absent, so both-or-neither is a comparison of the three.
- `readPanelPins(routesText, budgetText, entryMainText, entryHtmlText)` -> `{ panelSurfaces,
  writtenRoutes, budget, entryImportsStory }`: the names of `PANEL_SURFACES` in order, the written
  `path: '` literals in order, the four budget constants, and whether the panel entry imports a
  story file.

The declaration `DS_COMPONENTS` and each story file are plain TypeScript under
`apps/angular-ai-devtools/src/ds/` that imports only workspace packages.

## Intent coverage

- SC1
- SC2

## Acceptance criteria

1. `apps/angular-ai-devtools/src/ds/ds-components.ts` is the one `DS_COMPONENTS` declaration and
   carries exactly five rows — `PanelShellComponent`/`app-panel-shell` at
   `apps/angular-ai-devtools/src/app/panel-shell.component.ts`, `AnswerBlockComponent`/`app-answer`
   at `answer-block.component.ts`, `PanelToastOutletComponent`/`app-panel-toast` at
   `panel-toast.service.ts`, `PanelConfirmDialogComponent`/`app-panel-confirm-dialog` at
   `panel-confirm-dialog.component.ts` and `PanelTooltipDirective`/`[appPanelTooltip]` at
   `panel-tooltip.ts` — with no sixth row; each row's story file exists under
   `apps/angular-ai-devtools/src/ds/` as a `.stories.ts` file, imports the shipped declaration from
   its row's source path through one relative import that resolves to that path, and declares a
   non-empty `args` object; a mutant removing a story file, emptying or dropping its args, or
   pointing it at a copy or a neighbouring component reddens naming the component, its selector and
   the file.
2. SC1 is held by `scripts/ds-story-variants.test.mjs` including the held-out edge E5: the suite
   answers the five rows from the one `DS_COMPONENTS` declaration and spells none of them itself, a
   second copy of the row list under `apps/` or `scripts/` reddens naming both files, and a
   declaration carrying zero rows reddens naming the emptiness rather than agreeing with it; the
   selector and source path are re-read from the shipped declaration's own source text so a row
   naming an invented selector or a missing source reddens naming it.
3. SC2 is held by the same suite including the held-out edge E10: each story's named story exports
   are reported as variant rows in the file's own declaration order, each carrying its own export
   name, the meta `args` it inherits and its own override verbatim, the variant count is the list's
   length and never a typed number or the corpus total, a one-variant story answers one row and a
   three-variant story answers three, a default-export-only file is refused naming zero variants,
   and names, arg keys and arg values carrying markup, reserved words, quoted or computed spellings
   or non-ASCII code points are reported as the file carries them with no trim, case-fold, Unicode
   normalisation, HTML interpretation or numeric coercion.
4. The held-out edge E10 is a named test: `readDsInventory` called twice over the same declaration
   text and `readStory` called twice over the same story text answer deep-equal values — the same
   rows and variant rows in the same order and the same args — and the readers write nothing into
   the declaration object, the story object or the text strings they are handed; a reader that
   mutates its input or answers a different second value reddens naming the field that moved.
5. The mutants the intent names redden by name against in-memory copies of the declaration and story
   texts — a removed sixth or dropped row, an emptied `args` object, an `args` whose only value is
   `undefined`, an import of a neighbouring or copied declaration, a dropped last variant, an
   invented variant the file does not export and a hardcoded count (including the corpus total) —
   each naming the component, selector, file, variant or number it moved (E1, E2, E3, E4, E6, E7,
   E8, E9, N1, N2, N3, N4).
6. `scripts/ds-story-readers.mjs` exports the six pure readers of the interface contract and reads
   no file of its own; the suite refuses an empty or comment-only search space by name rather than
   passing over nothing, and proves every real file it read byte-identical by sha256 at the end.
7. `scripts/gate-integrity.test.mjs` carries a `SUITE_DIFF_REASONS` row for `scripts/ds-story-variants.test.mjs`
   appended after its last block in this same task, moving no cited line above it; no panel
   component, route, manifest, dependency or record is changed and no `.stories.ts` file is named
   `panel-*.ts`.
8. The Verify runs the suite, `npm run check` and `npx prettier --check` on every touched file; the
   Log records the declaration count, the five rows with their selectors and source paths, each
   story's variant rows and count, the reader boundary readings, and every mutant that reddened
   naming what it moved.

## Verify

```bash
node --test scripts/ds-story-variants.test.mjs && npm run check && npx prettier --check apps/angular-ai-devtools/src/ds/ds-components.ts apps/angular-ai-devtools/src/ds/shell.stories.ts apps/angular-ai-devtools/src/ds/answer-block.stories.ts apps/angular-ai-devtools/src/ds/toast.stories.ts apps/angular-ai-devtools/src/ds/confirm-dialog.stories.ts apps/angular-ai-devtools/src/ds/tooltip.stories.ts scripts/ds-story-readers.mjs scripts/ds-story-variants.test.mjs scripts/gate-integrity.test.mjs
```

## Log

- pending — sliced by the planner at M078's plan gate. This Log records the declaration count, the five rows with their selectors and source paths, each story file's variant rows and variant count, the reader boundary readings, and every mutant that reddened naming the component, selector, file, variant or number it moved.
- 2026-12-16: task reset to pending — plan-files closure names research/raw/m077-story-explain-inputs.json via declared suite scripts/story-explain-inputs.test.mjs; declare it in files
- T002 landed — declaration count 5 in `apps/angular-ai-devtools/src/ds/ds-components.ts` (DS_COMPONENTS read through readDsInventory; none of the rows spelled by the suite, checked against its own source): PanelShellComponent selector `app-panel-shell` source `apps/angular-ai-devtools/src/app/panel-shell.component.ts` story `apps/angular-ai-devtools/src/ds/shell.stories.ts`; AnswerBlockComponent selector `app-answer` source `apps/angular-ai-devtools/src/app/answer-block.component.ts` story `apps/angular-ai-devtools/src/ds/answer-block.stories.ts`; PanelToastOutletComponent selector `app-panel-toast` source `apps/angular-ai-devtools/src/app/panel-toast.service.ts` story `apps/angular-ai-devtools/src/ds/toast.stories.ts`; PanelConfirmDialogComponent selector `app-panel-confirm-dialog` source `apps/angular-ai-devtools/src/app/panel-confirm-dialog.component.ts` story `apps/angular-ai-devtools/src/ds/confirm-dialog.stories.ts`; PanelTooltipDirective selector `[appPanelTooltip]` source `apps/angular-ai-devtools/src/app/panel-tooltip.ts` story `apps/angular-ai-devtools/src/ds/tooltip.stories.ts`. Story variant rows in file order (name / inherited meta args / own override) and count: shell.stories.ts 3 variants — Default (meta confirmTitle 'Confirm action', toastMessage 'Panel shell controls are ready'; override {}), Confirming (override confirmTitle 'Delete the saved draft'), ToastRaised (override toastMessage 'Copied to the clipboard'); answer-block.stories.ts 2 variants — Default (override {}), Unclassed (override className ''), meta markup/non-ASCII value 'The answer arrives as <b>text</b>, not markup — café' carried verbatim; toast.stories.ts 2 variants — Default (override {}), Dismissed (override message ''); confirm-dialog.stories.ts 2 variants — Default (override {}), Destructive (override title 'Delete the saved draft', acceptLabel 'Delete'); tooltip.stories.ts 2 variants — Default (override {}), NonAsciiSentence (override appPanelTooltip 'Copiez le résumé — appuyez sur Entrée'). Reader boundary readings: six pure readers exported from `scripts/ds-story-readers.mjs` (readDsInventory, readStory, readStorybookConfig, readTestChain, readDependencyPin, readPanelPins), no import statement, no file-system module, no file read; readStorybookConfig('', '') = stories [] stylesheets []; readTestChain on package.json + project.json = 8 stages, 6 globs, storybookStages [] (a mutant stage naming test-storybook reddens); readDependencyPin('@angular/core') = packageJsonRange '~22.1.0', lockRootRange '~22.1.0', lockedVersion '22.1.8' and an unknown package answers all null; readPanelPins = 40 PANEL_SURFACES, 10 written route literals, budget maximumWarning '520kb' maximumError '1mb' preMilestoneInitialKb 535.44 milestoneBudgetMove M077 costKb 68.41 ceilingKb 603.85, entryImportsStory false (a mutant entry import answers true). Mutants reddened naming what they moved: removed story (PanelShellComponent / app-panel-shell / shell.stories.ts missing); emptied args, dropped args and only-value-undefined args (AnswerBlockComponent / app-answer / answer-block.stories.ts, arg 'only'); copy import and wrong binding (AnswerBlockComponent / app-answer / answer-block.stories.ts, neighbour PanelShellComponent); invented selector (PanelShellComponent / app-panel-shell-invented / panel-shell.component.ts) and missing source (PanelShellComponent / app-panel-shell / panel-shell.component.missing.ts); dropped row (5 -> 4) and sixth row (5 -> 6, SyntheticSixthComponent); dropped last variant (ToastRaised dropped, 2 variant rows vs 3 exports) and invented variant (InventedVariant invented, 4 variant rows vs 3 exports); typed count 1 and corpus total 11 each against the 3-row story; title-derived ('Design System/PanelShell') and case-folded ('confirm action') arg value on confirmTitle; E5 refused a second copy naming both `scripts/planted-second-copy.ts` and the declaration, refused an empty search space (0 files examined) and a comment-only search space by name, and refused a zero-row declaration naming the emptiness; E10 answered deep-equal on a second call, a mutated result reddened naming rows[0].component and a differing second answer named rows[1].selector; second-copy scan examined 365 files under apps/ and scripts/ and the suite read 369 real files, each byte-identical by sha256 at the end. Suite `scripts/ds-story-variants.test.mjs`: 14 tests, 14 pass; a real-tree mutant removing the last variant of shell.stories.ts reddened 12 pass / 2 fail and was restored byte-identical (sha256 357e19c474cb02b811eaf116d2273458c2a2a92370b5c83d5b28130def95d4b9), and an emptied-args mutant in answer-block.stories.ts reddened naming AnswerBlockComponent (selector app-answer) and answer-block.stories.ts and was restored byte-identical (sha256 cb4f9869c55a873dd9606457c0a7801b938bae82b836321b7e66d194691c77ef); `scripts/gate-integrity.test.mjs` gained the `scripts/ds-story-variants.test.mjs` SUITE_DIFF_REASONS row appended after its last block; prettier --check clean on the nine touched files; `npm run check` pass.
- Landed paths: `apps/angular-ai-devtools/src/app/panel-demo.spec.ts`, `apps/angular-ai-devtools/src/app/story-explain.component.spec.ts`, `apps/angular-ai-devtools/src/ds/answer-block.stories.ts`, `apps/angular-ai-devtools/src/ds/confirm-dialog.stories.ts`, `apps/angular-ai-devtools/src/ds/ds-components.ts`, `apps/angular-ai-devtools/src/ds/shell.stories.ts`, `apps/angular-ai-devtools/src/ds/toast.stories.ts`, `apps/angular-ai-devtools/src/ds/tooltip.stories.ts`, `scripts/chunk-failure-claims.test.mjs`, `scripts/copy-check.test.mjs`, `scripts/ds-story-readers.mjs`, `scripts/ds-story-variants.test.mjs`, `scripts/ds-tokens.test.mjs`, `scripts/gate-integrity-default-tasks.test.mjs`, `scripts/gate-integrity.test.mjs`, `scripts/guard-record-shapes.test.mjs`, `scripts/guard-verdict-claims.test.mjs`, `scripts/head-record.test.mjs`, `scripts/m067-verdict-claims.test.mjs`, `scripts/m068-verdict-claims.test.mjs`, `scripts/m069-verdict-claims.test.mjs`, `scripts/m072-verdict-claims.test.mjs`, `scripts/m073-verdict-claims.test.mjs`, `scripts/m074-verdict-claims.test.mjs`, `scripts/m075-verdict-claims.test.mjs`, `scripts/m076-verdict-claims.test.mjs`, `scripts/m077-verdict-claims.test.mjs`, `scripts/navigation-blocking.test.mjs`, `scripts/outlet-record-shapes.test.mjs`, `scripts/outlet-verdict-claims.test.mjs`, `scripts/recordings-manifest.test.mjs`, `scripts/story-explain-inputs.test.mjs`, `scripts/story-explain-mutants.test.mjs`, `scripts/story-explain.test.mjs`, `scripts/story-gap-inputs.test.mjs`, `scripts/story-gap-mutants.test.mjs`, `scripts/story-gap.test.mjs`, `scripts/storybook-mutants.test.mjs`, `scripts/teardown-leak-shapes.test.mjs`, `scripts/teardown-leak.test.mjs`, `scripts/token-baseline.test.mjs`, `scripts/tutor-answer.test.mjs`, `scripts/tutor-record-shapes.test.mjs`, `scripts/tutor-signals-shapes.test.mjs`, `research/raw/m077-story-explain-inputs.json` — each is read from this tree, ready.
