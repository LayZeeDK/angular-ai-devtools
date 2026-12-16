---
id: T005
title: Add the mutants that prove each criterion's check bites
wave: 5
status: pending
deps: [T002, T003, T004]
agent: null
base: null
worktree: null
task_branch: null
files:
  - .storybook/main.ts
  - .storybook/preview.ts
  - apps/angular-ai-devtools/src/app/panel-demo.spec.ts
  - apps/angular-ai-devtools/src/app/story-explain.component.spec.ts
  - apps/angular-ai-devtools/src/ds/answer-block.stories.ts
  - apps/angular-ai-devtools/src/ds/confirm-dialog.stories.ts
  - apps/angular-ai-devtools/src/ds/ds-components.ts
  - apps/angular-ai-devtools/src/ds/shell.stories.ts
  - apps/angular-ai-devtools/src/ds/toast.stories.ts
  - apps/angular-ai-devtools/src/ds/tooltip.stories.ts
  - research/raw/m078-ds-story-inputs.json
  - scripts/chunk-failure-claims.test.mjs
  - scripts/copy-check.test.mjs
  - scripts/ds-story-mutants.test.mjs
  - scripts/ds-story-readers.mjs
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

# T005 — Add the mutants that prove each criterion's check bites

## Context

The intent names one mutant per criterion and the checks that must bite are the pure readers T002
landed in `scripts/ds-story-readers.mjs` and the suites T002, T003 and T004 wrote over them:
the variants suite holds SC1 and SC2, the Storybook application suite holds SC3 and SC4, and the
panel-unchanged suite holds SC5 (INTENT SC1-SC5, E1-E18). Each check is
a pure reading of text the suite hands the reader — the one declaration
`apps/angular-ai-devtools/src/ds/ds-components.ts`, the five story files beside it, the configuration
`.storybook/main.ts` and `.storybook/preview.ts`, the two package manifests, the route table
`apps/angular-ai-devtools/src/app/app.routes.ts`, the budget constants in
`scripts/panel-bundle-budget.test.mjs` and the panel entry `apps/angular-ai-devtools/src/main.ts`,
`app.ts` and `app.html` — and the baseline `research/raw/m078-ds-story-inputs.json` T001 published.
The shape to copy is `scripts/story-explain-mutants.test.mjs`: it bootstraps the committed files
from their own text, applies every mutation to an in-memory copy, proves the untouched files pass
first, and closes with a byte-identity check by sha256 and a cleanup of every temporary copy.

The mutants the intent names: SC1 — a removed component story, an emptied or dropped `args` object
and a story pointed at a copy or a neighbouring component; SC2 — a dropped last variant, a variant
the file does not export and a hardcoded variant count; SC3 — a Storybook test stage wired into the
`test` script and a story file named so a chain glob catches it; SC4 — a story glob pointed at a
directory holding no stories, a second glob covering panel surface showcase stories, a stylesheet
the design system does not ship and one pin file edited without the other; SC5 — a changed rendered
value, an added panel route or surface, a grown panel initial bundle and a story file imported from
the panel's entry (INTENT SC1-SC5, N1-N8). The charter's no-code-generation veto stands
(`.project/CHARTER.md:58-60`), so no mutant writes a `.stories.` file into the tree and no test here
names a suggested story file to create; no DevTools-panel or Storybook-server claim is made (N9).

## Approach

- Write `scripts/ds-story-mutants.test.mjs` as a `node:test` suite importing the pure readers of
  `scripts/ds-story-readers.mjs` and reading the committed declaration, stories, configuration,
  manifests, route table, budget suite, panel entry and `research/raw/m078-ds-story-inputs.json`.
  It refuses an empty or missing search space by name rather than passing over nothing, runs the
  untouched files first so a pin that was never green reddens here, and ends by proving every real
  file it read byte-identical by sha256 with every throwaway copy removed.
- The SC1 mutants act on in-memory copies of the declaration text and the five story texts through
  `readDsInventory` and `readStory`: a row removed from the declaration, a row appended as a sixth,
  a story file absent from the tree's file list, an `args` object emptied or carrying only
  `undefined`, a declaration with zero rows, an import pointed at a neighbouring component with a
  similar selector (`app-answer` against `app-answer-block`), an import re-exported through another
  file and a component copy declared inside the story. Each reddens naming the component, its
  selector and the file it came from.
- The SC2 mutants act on in-memory copies of the story texts through `readStory`: the last named
  variant export dropped leaving only the default export, a variant reported that the file does not
  export, two variants merged, a hardcoded count including the corpus total of five, an override
  replacing instead of sitting beside the meta args, and names, arg keys and arg values trimmed,
  case-folded, Unicode-normalised, HTML-interpreted or coerced to a number. Each reddens naming the
  file and the variant, number or value it dropped, invented, hardcoded or coerced.
- The SC3 mutants act on in-memory copies of `package.json` and `apps/angular-ai-devtools/project.json`
  through `readTestChain` and the chain's glob list: a `test-storybook` stage appended to the `test`
  script, a `storybook test` call, an @storybook/addon-vitest stage and an @storybook/test-runner
  stage; and a file list naming a story file `*.spec.ts` under the panel app and under `src/` so the
  `**/*.spec.ts` globs match it. Each reddens naming the stage or the glob it added.
- The SC4 mutants act on in-memory copies of the configuration texts and the two manifests through
  `readStorybookConfig` and `readDependencyPin`: a story glob pointed at a directory holding no
  stories, an empty story list, a configuration the reader cannot find (refused naming the missing
  path), a second glob covering panel surface showcase stories, a stylesheet the design system does
  not ship, and one pin file edited without the other. Each reddens naming the glob, path or file
  pair it changed.
- The SC5 mutants act on in-memory copies of the route table, the budget constants, a design-system
  declaration, a pin suite and the panel entry through `readPanelPins` and the baseline hashes: a
  surface added to `PANEL_SURFACES`, a written `path: '` literal added, a rendered value changed in
  a declaration, an assertion line changed in a pin suite, `costKb` grown past the declared move
  and a `.stories` import added to the panel entry. Each reddens naming the value, count, byte or
  import it moved.
- Append the suite's `SUITE_DIFF_REASONS` row to `scripts/gate-integrity.test.mjs` in this same
  task, after its last block so no cited line above moves.
- Touch no product source, no declaration, no story, no configuration, no manifest and no record;
  every mutation lives in memory and no file is written.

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

- None

## Acceptance criteria

1. `scripts/ds-story-mutants.test.mjs` imports the pure readers of `scripts/ds-story-readers.mjs`,
   reads the committed declaration, stories, configuration, manifests, route table, budget suite,
   panel entry and `research/raw/m078-ds-story-inputs.json`, runs the untouched files first so a pin
   that was never green reddens here, proves every real file it read byte-identical by sha256, and
   refuses an empty or missing search space by name.
2. The SC1 and SC2 mutants redden naming the component, selector, file, variant, number or value
   they moved: a removed or additional declaration row, an absent story, an emptied or dropped
   `args` object or one carrying only `undefined`, a copy or neighbouring-component import, a zero-row
   declaration; a dropped last variant, an invented variant, a merged pair, a hardcoded count
   including the corpus total of five, an override replacing instead of sitting beside the meta args,
   and a trimmed, case-folded, Unicode-normalised, HTML-interpreted or coerced name or arg (E1-E4,
   E6-E9, N1-N4).
3. The SC3 and SC4 mutants redden naming the stage, glob, path or file pair they changed: a
   `test-storybook` stage, a `storybook test` call, an @storybook/addon-vitest and an
   @storybook/test-runner stage; a story file named `*.spec.ts` under the panel app and under `src/`
   that the chain's globs match; a story glob pointed at a directory holding no stories, an empty
   story list, an unfindable configuration refused naming the missing path, a second glob covering
   panel surface showcase stories, a stylesheet the design system does not ship and one pin file
   edited without the other (E11-E15, N5, N7).
4. The SC5 mutants redden naming the value, count, byte or import they moved: a surface added to
   `PANEL_SURFACES`, a written route literal added, a rendered value changed in a design-system
   declaration, an assertion line changed in a pin suite, `costKb` grown past the declared move and
   a `.stories` import added to the panel entry (E17, E18, N8).
5. No mutant writes a `.stories.` file into the tree, no file is created or modified outside a
   throwaway copy removed in a `finally`, every throwaway copy lives under the OS temp directory,
   and the suite's own mutants write nothing into the inputs they are handed (E10, N10).
6. `scripts/gate-integrity.test.mjs` carries a `SUITE_DIFF_REASONS` row for
   `scripts/ds-story-mutants.test.mjs` appended after its last block in this same task, moving no
   cited line above it; no product source, declaration, story, configuration, manifest or record is
   changed.
7. The Verify runs the mutants suite, `npm run check` and `npx prettier --check` on every touched
   file; the Log records each mutant that reddened, the file it reddened against, the byte-identity
   readings and that every throwaway copy was removed.

## Verify

```bash
node --test scripts/ds-story-mutants.test.mjs && npm run check && npx prettier --check scripts/ds-story-mutants.test.mjs scripts/ds-story-readers.mjs apps/angular-ai-devtools/src/ds/ds-components.ts apps/angular-ai-devtools/src/ds/shell.stories.ts apps/angular-ai-devtools/src/ds/answer-block.stories.ts apps/angular-ai-devtools/src/ds/toast.stories.ts apps/angular-ai-devtools/src/ds/confirm-dialog.stories.ts apps/angular-ai-devtools/src/ds/tooltip.stories.ts .storybook/main.ts .storybook/preview.ts scripts/gate-integrity.test.mjs
```

## Log

- pending — sliced by the planner at M078's plan gate. This Log records every mutant that reddened and the file it reddened against, the byte-identity readings, the empty-search-space refusals and that every throwaway copy was removed.
- 2026-12-16: task reset to pending — plan-files requires research/raw/m077-story-explain-inputs.json declared by T005
