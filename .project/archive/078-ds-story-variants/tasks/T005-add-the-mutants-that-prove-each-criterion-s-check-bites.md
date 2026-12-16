---
id: T005
title: Add the mutants that prove each criterion's check bites
wave: 5
status: done
deps: [T002, T003, T004]
agent: build_T005
base: d8757c5f17524fa5e7f3dacd797db4197810be53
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
- 2026-12-16 T005: added scripts/ds-story-mutants.test.mjs (22 tests in 7 suites, 22 pass / 0 fail) importing all six pure readers of scripts/ds-story-readers.mjs and reading the committed declaration, five stories, configuration pair, two manifests, project.json, route table, budget suite, panel entry and research/raw/m078-ds-story-inputs.json; appended its SUITE_DIFF_REASONS row after the previous block in scripts/gate-integrity.test.mjs with no cited line above moved. Untouched files passed first (5 declaration rows, 5 stories with variants 3/2/2/2/2, 8 chain stages and 6 globs matched 270 files with 0 story matches, story glob resolved 5 DS stories, stylesheet resolved to apps/angular-ai-devtools/src/styles.css, pin @storybook/angular 11.0.6/11.0.6/11.0.6, 40 PANEL_SURFACES and 10 written path: literals, budget 520kb/1mb, 535.44 kB baseline and 68.41 kB M077 move to 603.85 kB, 13/13 baseline hashes matched). Mutants that reddened, against the file they reddened against: SC1 — removed row (apps/angular-ai-devtools/src/ds/ds-components.ts, 5 -> 4), added sixth row (ds-components.ts, SyntheticSixthComponent 5 -> 6), zero-row declaration (ds-components.ts, zero rows refused), absent story (apps/angular-ai-devtools/src/ds/shell.stories.ts absent from tree list), emptied / dropped / undefined-only args (apps/angular-ai-devtools/src/ds/answer-block.stories.ts), neighbour import with similar selector app-answer against app-answer-block (answer-block.component.neighbour.ts), re-exported import ../app/ds-barrel (shell.stories.ts), component copy declared inside story (shell.stories.ts). SC2 — dropped last variant ToastRaised, default-export-only story refused naming zero variants, invented variant InventedVariant, two variants merged Default+Confirming (shell.stories.ts); typed count 1 and corpus total of five hardcoded against 3 rows (shell.stories.ts); override arg inventedArg replacing meta args and reader returning only override args (shell.stories.ts); case-folded variant name, case-folded arg key, trimmed arg value, case-folded arg value, Unicode-normalised value, HTML-interpreted value (answer-block.stories.ts) and numeric coercion 42 (shell.stories.ts). SC3 — test-storybook, storybook test, @storybook/addon-vitest and @storybook/test-runner stages (package.json / project.json chain) and *.spec.ts story files under the panel app (**/*.spec.ts) and under src (src/**/*.spec.ts) (tree list). SC4 — empty story list, glob at directory-holding-no-stories, missing main and preview configuration (tree list and null text, plus a throwaway copy with main.ts removed refused naming .storybook/main.ts), second glob covering panel surface showcase stories (panel-demo.stories.ts), unshipped stylesheet not-shipped.css, package.json pin 11.0.7 alone and package-lock.json pin 11.0.5 alone. SC5 — surface added to PANEL_SURFACES (41 against 40) and written path: literal added (11 against 10) (apps/angular-ai-devtools/src/app/app.routes.ts); rendered value changed in apps/angular-ai-devtools/src/app/panel-shell.component.ts (sha256 23502c0ba67e301379dac1102bd74bcd6d07dabfbdf6fb255fb313fa38828bb6 against recorded 0235f0b3e4e6dc71a13cd398fda95b7d43b1fe022dd9163367e9e3586e0128c3) and assertion line changed in apps/angular-ai-devtools/src/app/panel-shell.component.spec.ts (sha256 7225d6802c65f2ac85995422c371ee3349d1d1db12bd431f0c2e274f5dd20dde against recorded 35c443745e8d3fdc6f8ab26d8b2ec21da62c2841034e99e836a2f4203ce60138); costKb grown 68.41 -> 68.51 with ceiling 603.85 -> 603.95 (scripts/panel-bundle-budget.test.mjs); .stories import ./sample.stories added to apps/angular-ai-devtools/src/main.ts. Empty or comment-only or missing search-space refusals by name: declaration, story, package.json, package-lock.json, project.json, .storybook/main.ts, .storybook/preview.ts, baseline record, app.routes.ts, panel-bundle-budget.test.mjs, main.ts, app.html and an empty tree list; one throwaway copy was made under the OS temp directory (m078-ds-story-mutants-*) and removed in finally, and the final test proved it gone and under tmpdir(); byte-identity readings: 31 real files read, each sha256 identical at first read and at the end (.storybook/main.ts 1bf96299117d7dcc0867ccd2f3ce4f8beb2b7b9865341feb22c69548e75eec19; .storybook/preview.ts 0888a697f3f34b2537f148e7cd2a8fe784ddadd601dacf6abf10a3006565ddd2; apps/angular-ai-devtools/project.json 4f6aee1c2b8bb479ca2bd8ae743d5bbbd0d745b5516e83b9e2479d951bd08424; answer-block.component.spec.ts cda56b070419c73164d509ccf8aad54dffaa2103d33198dbe4c4d41cbc8e8118; answer-block.component.ts a99eb221725322c4da022ea2e9f08d2eb54788d350e0d25fa3598847c95ade0f; app.html 9cd72e14cff97d6ce0289d524f6ed0dc36e46c5337467a9209d2af624ac47d55; app.routes.ts cea8fc004ce547bf842eaab3eb697328b6d0a4a92a9eb27f35194b540731f2b9; app.ts cd75f8ce41223b0a9c5763e63fb7e1e3f6a848dd21d01720eac624c338c81e26; panel-confirm-dialog.component.ts 468ce356febeaf798428c9e88b6ab6dc549a8e26adc12d1855c6f07bf4dd5f67; panel-confirm.service.spec.ts c806611e7a61582b236c9d54338902137f22c43a11229a51a2c7bae231bcddeb; panel-shell.component.spec.ts 35c443745e8d3fdc6f8ab26d8b2ec21da62c2841034e99e836a2f4203ce60138; panel-shell.component.ts 0235f0b3e4e6dc71a13cd398fda95b7d43b1fe022dd9163367e9e3586e0128c3; panel-toast.service.spec.ts da2885e8f133c889ce96c78db781327fedde17a220b0da6b8b4ce7dd242997fa; panel-toast.service.ts e5c0f235c5171ec415b68661e9a962b438559008b4c9ad9d3bbe024770db0f07; panel-tooltip.spec.ts 28c63b11993faec962293ecfd43fbc169d911316f1ab5376b720e67197e3c68b; panel-tooltip.ts 429619d4970f61e124afa05d22487f4e6ca43ed6523bea7940ce5c56049bdbd8; answer-block.stories.ts cb4f9869c55a873dd9606457c0a7801b938bae82b836321b7e66d194691c77ef; confirm-dialog.stories.ts 048f82c3fed580e4959fb2a2ccfae59fe94e65253e80fc5b3b09d3baf1edcef3; ds-components.ts 643b86784210a55751a4b85e1703e52e1db3074efe555faea0ec34422abbe742; shell.stories.ts 357e19c474cb02b811eaf116d2273458c2a2a92370b5c83d5b28130def95d4b9; toast.stories.ts 81654b9ae524f3b332683f64fa0b3e1e4e3c9e6e9f02ba5b2f82159b13fc1849; tooltip.stories.ts 319a18e9f322d3ed88b5451c1037ed091d9c44c3a3c1560595ae6ea585c3b52e; main.ts ecc610fb7d56c95a01a8aa6c274a63210d45b2944dd6b9a88b2c8f70b6351037; package-lock.json 0e7e0922c04e936499c4d1da08fbbaa6224120f2dc11d9b2b472f8eed046a0e0; package.json 42ed513954703129d6a891911d4c13106223a1b898f77ad1e5fc6243482c7302; research/raw/m078-ds-story-inputs.json 29aa49d6b270a85f54716d8b44db72a24dc3b0c7aeb301f404611e06ec0e9af0; scripts/ds-tokens.test.mjs 11fa97d8d62111c9026d54c3b9392e0a3737777d6522fe3bdd2203b295e80f9d; scripts/gate-integrity.test.mjs 0d2d1c334a73937aa374e07bb8b561e80ff782ecc18b9e34ba84723bf2f7e680; scripts/panel-bundle-budget.test.mjs fd79cc95c30a7ec7cb6d69b791ccfed63ff4839906997015c545079d039004b8; scripts/panel-copy.test.mjs f87052421788029b6b6550bb7f3bcdb0f7aaccbbbea5cea69cecb09c36d488cd; scripts/panel-harness-declaration.test.mjs 6970910594095412894d350e5bf3969a79099ca676b3e706cd4bec6220806db7). Verify passed: node --test scripts/ds-story-mutants.test.mjs (22 pass) && npm run check && npx prettier --check on every touched and listed file ("All matched files use Prettier code style!").
- Landed paths: `.storybook/main.ts`, `.storybook/preview.ts`, `apps/angular-ai-devtools/src/app/panel-demo.spec.ts`, `apps/angular-ai-devtools/src/app/story-explain.component.spec.ts`, `apps/angular-ai-devtools/src/ds/answer-block.stories.ts`, `apps/angular-ai-devtools/src/ds/confirm-dialog.stories.ts`, `apps/angular-ai-devtools/src/ds/ds-components.ts`, `apps/angular-ai-devtools/src/ds/shell.stories.ts`, `apps/angular-ai-devtools/src/ds/toast.stories.ts`, `apps/angular-ai-devtools/src/ds/tooltip.stories.ts`, `research/raw/m078-ds-story-inputs.json`, `scripts/chunk-failure-claims.test.mjs`, `scripts/copy-check.test.mjs`, `scripts/ds-story-mutants.test.mjs`, `scripts/ds-story-readers.mjs`, `scripts/ds-tokens.test.mjs`, `scripts/gate-integrity-default-tasks.test.mjs`, `scripts/gate-integrity.test.mjs`, `scripts/guard-record-shapes.test.mjs`, `scripts/guard-verdict-claims.test.mjs`, `scripts/head-record.test.mjs`, `scripts/m067-verdict-claims.test.mjs`, `scripts/m068-verdict-claims.test.mjs`, `scripts/m069-verdict-claims.test.mjs`, `scripts/m072-verdict-claims.test.mjs`, `scripts/m073-verdict-claims.test.mjs`, `scripts/m074-verdict-claims.test.mjs`, `scripts/m075-verdict-claims.test.mjs`, `scripts/m076-verdict-claims.test.mjs`, `scripts/m077-verdict-claims.test.mjs`, `scripts/navigation-blocking.test.mjs`, `scripts/outlet-record-shapes.test.mjs`, `scripts/outlet-verdict-claims.test.mjs`, `scripts/recordings-manifest.test.mjs`, `scripts/story-explain-inputs.test.mjs`, `scripts/story-explain-mutants.test.mjs`, `scripts/story-explain.test.mjs`, `scripts/story-gap-inputs.test.mjs`, `scripts/story-gap-mutants.test.mjs`, `scripts/story-gap.test.mjs`, `scripts/storybook-mutants.test.mjs`, `scripts/teardown-leak-shapes.test.mjs`, `scripts/teardown-leak.test.mjs`, `scripts/token-baseline.test.mjs`, `scripts/tutor-answer.test.mjs`, `scripts/tutor-record-shapes.test.mjs`, `scripts/tutor-signals-shapes.test.mjs`, `research/raw/m077-story-explain-inputs.json` — each is read from this tree, ready.
