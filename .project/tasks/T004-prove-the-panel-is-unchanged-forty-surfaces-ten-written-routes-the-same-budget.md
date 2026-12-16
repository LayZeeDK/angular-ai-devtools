---
id: T004
title: Prove the panel is unchanged: forty surfaces, ten written routes, the same budget
wave: 4
status: done
deps: [T001, T002, T003]
agent: build_T004
base: babb785f27f4ffd2cba84ba19578c42eefb685b6
worktree: null
task_branch: null
files:
  - apps/angular-ai-devtools/src/app/panel-demo.spec.ts
  - apps/angular-ai-devtools/src/app/story-explain.component.spec.ts
  - research/raw/m078-ds-story-inputs.json
  - scripts/chunk-failure-claims.test.mjs
  - scripts/copy-check.test.mjs
  - scripts/ds-panel-unchanged.test.mjs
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

# T004 — Prove the panel is unchanged: forty surfaces, ten written routes, the same budget

## Context

SC5 is that what a person sees at the panel is unchanged by this milestone (INTENT SC5, C6). The
pins that hold it: `apps/angular-ai-devtools/src/app/app.routes.ts:18` declares `PANEL_SURFACES`
with 40 names and the same table writes out ten `path: '` literals (`:114-140`, pinned by
`scripts/panel-copy.test.mjs:987-988`); `apps/angular-ai-devtools/project.json:89-100` sets the
`build-extension` initial budget at 520kb warning and 1mb error and
`scripts/panel-bundle-budget.test.mjs:81`, `:103` and `:110-134` hold `EXPECTED_INITIAL_BUDGET`,
`PRE_MILESTONE_INITIAL_KB` 535.44 kB and `MILESTONE_BUDGET_MOVE` naming M077 with a cumulative
68.41 kB move and a 603.85 kB ceiling; `apps/angular-ai-devtools/src/main.ts` boots `app.ts` and
`apps/angular-ai-devtools/src/app/app.html:1` mounts `<app-panel-shell></app-panel-shell>`.

T001 published the baseline this suite holds the tree to in `research/raw/m078-ds-story-inputs.json`:
the sha256 of the five design-system declarations — the shell, answer block, confirm dialog, toast
outlet and tooltip directive — and of the eight pin suites named there (the shell, answer-block,
confirm, toast, tooltip, harness, token and copy/surface suites), beside the measured 40 surfaces,
10 written routes and four budget constants. The stories T002 landed live under
`apps/angular-ai-devtools/src/ds/` and the Storybook configuration T003 landed lives outside the
panel; neither is imported by the panel entry, so the initial bundle is not touched. The pure
readers this suite imports are `scripts/ds-story-readers.mjs`. The DevTools panel is not driven and
nothing in this task claims it (INTENT C5, N9).

## Approach

- Write `scripts/ds-panel-unchanged.test.mjs` as a `node:test` suite reading the committed texts of
  `apps/angular-ai-devtools/src/app/app.routes.ts`, `scripts/panel-bundle-budget.test.mjs`,
  `apps/angular-ai-devtools/src/main.ts`, `apps/angular-ai-devtools/src/app/app.ts`,
  `apps/angular-ai-devtools/src/app/app.html` and `research/raw/m078-ds-story-inputs.json` through
  the pure reader `readPanelPins` of `scripts/ds-story-readers.mjs`.
- Hold the surface and route counts from the tree's own declarations rather than typed numbers: the
  `PANEL_SURFACES` names in order and the written `path: '` literals in order are parsed from
  `app.routes.ts`, the suite asserts the count equals 40 surfaces and 10 written routes, and the
  count it read is reported in its diagnostic so a pass on an emptied list cannot be mistaken for
  agreement.
- Hold the budget unmoved: parse `EXPECTED_INITIAL_BUDGET` (520kb warning, 1mb error),
  `PRE_MILESTONE_INITIAL_KB` (535.44) and `MILESTONE_BUDGET_MOVE` (milestone M077, `costKb` 68.41
  and the 603.85 kB ceiling the sum computes) from `scripts/panel-bundle-budget.test.mjs`'s own
  constants and assert each is exactly the M077 value; the suite reads no build output and runs no
  build.
- Hold the design system and its pin suites byte-for-byte: hash the five declaration files and the
  eight pin suites from `research/raw/m078-ds-story-inputs.json` and assert each file's sha256 at
  this head equals the baseline recorded; a file whose hash moved reddens naming the file, its
  current sha256 and the recorded one, so a changed rendered value or a suite edited to pass is
  named rather than silently accepted.
- Hold the entry free of stories: assert `main.ts`, `app.ts` and `app.html` name no `.stories`
  import, that `app.html` mounts `<app-panel-shell></app-panel-shell>` exactly once, and that the
  entry carries the boot of `app.ts` through `bootstrapApplication`; a story imported from the
  panel entry reddens naming the file and the import it added.
- Prove the SC5 mutants through in-memory copies handed to the same readers, each reddening naming
  what it moved: adding one surface name to `PANEL_SURFACES` and one `path: '` literal to the route
  table; moving `costKb` by 0.01 kB or widening `maximumWarning`; changing a rendered value inside
  one design-system declaration; editing one assertion line of one pin suite; and adding an import
  of a story file to the panel entry. Each pin is asserted green on the untouched tree first, so a
  pin that was never green cannot be credited with catching anything.
- Append the suite's `SUITE_DIFF_REASONS` row to `scripts/gate-integrity.test.mjs` in this same
  task, after its last block so no cited line above moves.
- Touch no panel source, no route, no budget constant, no pin suite and no record; no record is
  re-derived in this task and nothing is installed.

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

- SC5

## Acceptance criteria

1. `scripts/ds-panel-unchanged.test.mjs` reads the panel pins through
   `scripts/ds-story-readers.mjs` and asserts them green on the untouched tree first: 40 names in
   `PANEL_SURFACES`, 10 written `path: '` literals, `EXPECTED_INITIAL_BUDGET` 520kb warning and
   1mb error, `PRE_MILESTONE_INITIAL_KB` 535.44, `MILESTONE_BUDGET_MOVE` naming M077 with `costKb`
   68.41 and a 603.85 kB ceiling, and `<app-panel-shell></app-panel-shell>` mounted once in
   `app.html`; each count and constant is read from the tree and reported in the diagnostic.
2. SC5 is held including E17: a mutant adding one surface name to `PANEL_SURFACES` reddens naming
   the count it read against 40; a mutant adding one written `path: '` literal reddens naming the
   count it read against 10; a mutant moving `costKb` by 0.01 kB, moving the baseline or widening
   `maximumWarning` reddens naming the byte, the ceiling or the budget it moved.
3. SC5 is held including E18: the five design-system declarations and the eight pin suites still
   hash to the sha256 `research/raw/m078-ds-story-inputs.json` recorded — the shell, answer block,
   confirm dialog, toast outlet, tooltip directive, harness, token and copy/surface suites — so the
   suites that hold what the design system renders pass unmodified and its rendered output is
   unchanged; a mutant changing a rendered value in one declaration and a mutant editing one
   assertion line of one pin suite each redden naming the file, its sha256 and the baseline it no
   longer matches.
4. The panel entry imports no story file: `apps/angular-ai-devtools/src/main.ts`, `app.ts` and
   `app.html` name no `.stories` import or reference, and a mutant adding an import of a story file
   to the entry reddens naming the file and the import it added.
5. Every pin the suite holds is a reading over committed text through the shared pure readers; the
   suite refuses an empty or comment-only text as a search space by name, writes nothing into any
   input, and proves the real files it read byte-identical by sha256 at the end; no build, browser,
   Storybook server or DevTools-panel drive is invoked or claimed.
6. `scripts/gate-integrity.test.mjs` carries a `SUITE_DIFF_REASONS` row for
   `scripts/ds-panel-unchanged.test.mjs` appended after its last block in this same task, moving no
   cited line above it; no panel source, route, budget constant, pin suite or record is changed.
7. The Verify runs the suite, `npm run check` and `npx prettier --check` on every touched file; the
   Log records the surface and route counts read, the four budget constants, the thirteen sha256
   readings, and every mutant that reddened naming the value, count, byte or import it moved.

## Verify

```bash
node --test scripts/ds-panel-unchanged.test.mjs && npm run check && npx prettier --check scripts/ds-panel-unchanged.test.mjs research/raw/m078-ds-story-inputs.json scripts/ds-story-readers.mjs scripts/gate-integrity.test.mjs
```

## Log

- pending — sliced by the planner at M078's plan gate. This Log records the surface and written-route counts read from the route table, the four budget constants, the thirteen sha256 readings against the baseline, the entry readings, and every mutant that reddened naming the value, count, byte or import it moved.
- 2026-12-16: task reset to pending — plan-files: declare research/raw/m077-story-explain-inputs.json written by scripts/story-explain-inputs.test.mjs
- T004 landed — Prove the panel is unchanged: forty surfaces, ten written routes, the same budget. Panel pins green on the untouched tree through readPanelPins of `scripts/ds-story-readers.mjs`: the route table `apps/angular-ai-devtools/src/app/app.routes.ts` declares 40 `PANEL_SURFACES` names in order (first `after-render`, last `what-changed`, all distinct) and writes 10 `path: '` literals in order (`''`, `signal-provenance`, `di-doctor`, `error-explainer`, `stale-view`, `interop`, `chat`, `picker`, `image-budget`, `story-explain`); the four budget constants read from `scripts/panel-bundle-budget.test.mjs` are `EXPECTED_INITIAL_BUDGET` 520kb warning and 1mb error, `PRE_MILESTONE_INITIAL_KB` 535.44 kB, and `MILESTONE_BUDGET_MOVE` naming M077 with costKb 68.41 kB to the 603.85 kB ceiling (535.44 + 68.41), and `research/raw/m078-ds-story-inputs.json`'s measured counts and bundle readings equal that tree derivation; the panel entry `apps/angular-ai-devtools/src/main.ts` imports `App` from `./app/app` and boots it through `bootstrapApplication(App, appConfig)`, `apps/angular-ai-devtools/src/app/app.ts` mounts `PanelShellComponent` with `templateUrl: './app.html'`, `apps/angular-ai-devtools/src/app/app.html` mounts `<app-panel-shell></app-panel-shell>` exactly 1 time, `readPanelPins` answers entryImportsStory false, and none of main.ts, app.ts or app.html names a `.stories` reference. Thirteen sha256 readings all match the baseline record: declaration `apps/angular-ai-devtools/src/app/panel-shell.component.ts` sha256 0235f0b3e4e6dc71a13cd398fda95b7d43b1fe022dd9163367e9e3586e0128c3; `apps/angular-ai-devtools/src/app/answer-block.component.ts` a99eb221725322c4da022ea2e9f08d2eb54788d350e0d25fa3598847c95ade0f; `apps/angular-ai-devtools/src/app/panel-toast.service.ts` e5c0f235c5171ec415b68661e9a962b438559008b4c9ad9d3bbe024770db0f07; `apps/angular-ai-devtools/src/app/panel-confirm-dialog.component.ts` 468ce356febeaf798428c9e88b6ab6dc549a8e26adc12d1855c6f07bf4dd5f67; `apps/angular-ai-devtools/src/app/panel-tooltip.ts` 429619d4970f61e124afa05d22487f4e6ca43ed6523bea7940ce5c56049bdbd8; pin suite `apps/angular-ai-devtools/src/app/panel-shell.component.spec.ts` 35c443745e8d3fdc6f8ab26d8b2ec21da62c2841034e99e836a2f4203ce60138; `apps/angular-ai-devtools/src/app/answer-block.component.spec.ts` cda56b070419c73164d509ccf8aad54dffaa2103d33198dbe4c4d41cbc8e8118; `apps/angular-ai-devtools/src/app/panel-confirm.service.spec.ts` c806611e7a61582b236c9d54338902137f22c43a11229a51a2c7bae231bcddeb; `apps/angular-ai-devtools/src/app/panel-toast.service.spec.ts` da2885e8f133c889ce96c78db781327fedde17a220b0da6b8b4ce7dd242997fa; `apps/angular-ai-devtools/src/app/panel-tooltip.spec.ts` 28c63b11993faec962293ecfd43fbc169d911316f1ab5376b720e67197e3c68b; `scripts/panel-harness-declaration.test.mjs` 6970910594095412894d350e5bf3969a79099ca676b3e706cd4bec6220806db7; `scripts/ds-tokens.test.mjs` 11fa97d8d62111c9026d54c3b9392e0a3737777d6522fe3bdd2203b295e80f9d; `scripts/panel-copy.test.mjs` f87052421788029b6b6550bb7f3bcdb0f7aaccbbbea5cea69cecb09c36d488cd. Mutants reddened naming what they moved: one surface added to `PANEL_SURFACES` named 41 name(s) against 40; one `path: '` literal added named 11 literal(s) against 10; costKb moved 68.41→68.42 named 68.42 kB (68420 B) and ceiling 603.86 kB against 68.41 kB (68410 B) to the 603.85 kB ceiling; baseline moved 535.44→535.45 named 535.45 kB (535450 B) with ceiling 603.86 kB against 535.44 kB (535440 B); maximumWarning widened 520kb→600kb named "600kb" against "520kb"; maximumError widened 1mb→2mb named "2mb" against "1mb"; a changed rendered value in `apps/angular-ai-devtools/src/app/panel-shell.component.ts` (`PANEL_SUMMARY` altered) named the file, sha256 23502c0ba67e301379dac1102bd74bcd6d07dabfbdf6fb255fb313fa38828bb6 against baseline 0235f0b3e4e6dc71a13cd398fda95b7d43b1fe022dd9163367e9e3586e0128c3; one assertion line edited in `apps/angular-ai-devtools/src/app/panel-shell.component.spec.ts` named the file, sha256 7225d6802c65f2ac85995422c371ee3349d1d1db12bd431f0c2e274f5dd20dde against baseline 35c443745e8d3fdc6f8ab26d8b2ec21da62c2841034e99e836a2f4203ce60138; a story import added to `apps/angular-ai-devtools/src/main.ts` named the file:1 carrying `import { Default } from './sample.stories';` with entryImportsStory true; a story import added to `apps/angular-ai-devtools/src/app/app.ts` named the file:1 carrying `import { Default } from './panel-shell.stories';`; an empty or comment-only search space is refused by name and the reader answers deep-equal on a second call without moving its inputs. Suite `scripts/ds-panel-unchanged.test.mjs`: 10 tests, 10 pass; a real-tree mutant adding one surface name in `scripts/ds-story-readers.mjs` (`readPanelPins` returned an extra `'story-variants'`) reddened 6 pass / 4 fail naming `the route table declares 41 PANEL_SURFACES name(s), where the panel surfaces number 40 — the count read against 40` and was restored byte-identical (sha256 ccef1e99ca56fae129a809834ad5c70354ab69c90c22fc488727375f3961c2bc before and after); `scripts/gate-integrity.test.mjs` gained the `scripts/ds-panel-unchanged.test.mjs` SUITE_DIFF_REASONS row appended after its last block moving no cited line above; prettier --check clean on `scripts/ds-panel-unchanged.test.mjs`, `research/raw/m078-ds-story-inputs.json`, `scripts/ds-story-readers.mjs` and `scripts/gate-integrity.test.mjs`; Verify `node --test scripts/ds-panel-unchanged.test.mjs && npm run check && npx prettier --check scripts/ds-panel-unchanged.test.mjs research/raw/m078-ds-story-inputs.json scripts/ds-story-readers.mjs scripts/gate-integrity.test.mjs` passed; no panel source, route, budget constant, pin suite or record was changed, no build, browser, Storybook server or DevTools-panel drive was run, and `extension/panel/index.html` was not rebuilt or touched.
- Landed paths: `apps/angular-ai-devtools/src/app/panel-demo.spec.ts`, `apps/angular-ai-devtools/src/app/story-explain.component.spec.ts`, `research/raw/m078-ds-story-inputs.json`, `scripts/chunk-failure-claims.test.mjs`, `scripts/copy-check.test.mjs`, `scripts/ds-panel-unchanged.test.mjs`, `scripts/ds-story-readers.mjs`, `scripts/ds-tokens.test.mjs`, `scripts/gate-integrity-default-tasks.test.mjs`, `scripts/gate-integrity.test.mjs`, `scripts/guard-record-shapes.test.mjs`, `scripts/guard-verdict-claims.test.mjs`, `scripts/head-record.test.mjs`, `scripts/m067-verdict-claims.test.mjs`, `scripts/m068-verdict-claims.test.mjs`, `scripts/m069-verdict-claims.test.mjs`, `scripts/m072-verdict-claims.test.mjs`, `scripts/m073-verdict-claims.test.mjs`, `scripts/m074-verdict-claims.test.mjs`, `scripts/m075-verdict-claims.test.mjs`, `scripts/m076-verdict-claims.test.mjs`, `scripts/m077-verdict-claims.test.mjs`, `scripts/navigation-blocking.test.mjs`, `scripts/outlet-record-shapes.test.mjs`, `scripts/outlet-verdict-claims.test.mjs`, `scripts/recordings-manifest.test.mjs`, `scripts/story-explain-inputs.test.mjs`, `scripts/story-explain-mutants.test.mjs`, `scripts/story-explain.test.mjs`, `scripts/story-gap-inputs.test.mjs`, `scripts/story-gap-mutants.test.mjs`, `scripts/story-gap.test.mjs`, `scripts/storybook-mutants.test.mjs`, `scripts/teardown-leak-shapes.test.mjs`, `scripts/teardown-leak.test.mjs`, `scripts/token-baseline.test.mjs`, `scripts/tutor-answer.test.mjs`, `scripts/tutor-record-shapes.test.mjs`, `scripts/tutor-signals-shapes.test.mjs`, `research/raw/m077-story-explain-inputs.json` — each is read from this tree, ready.
