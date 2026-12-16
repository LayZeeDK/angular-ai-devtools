# INTENT — M078 ds-story-variants

Lane: standard · Milestone: ds-story-variants (M078) · Branch: gsd-path/M078
Review panel: off
Finding skeptics: off
Surfaces: panel

## Goal

The design system the panel ships is reviewed by nobody today: its five declarations have no story,
no Storybook application exists in this repository at this head, and the tool's own story reading
(M075) is proved against a fixture index whose rows carry only `id` and `title`. Measured at HEAD
`530e04e7` on `gsd-path/M078`, `grep -ic storybook package.json package-lock.json` prints
`package.json:0` and `package-lock.json:0`, `ls node_modules | grep -ic storybook` prints 0, no
`.storybook` directory exists in the root, the panel app or `spikes/`, and
`git ls-files '*.stories.*' | wc -l` prints 0. What the design system is, measured, is five shipped
declarations and one stylesheet: the token block in
`apps/angular-ai-devtools/src/styles.css` (301 lines, M069), the explainer shell
`PanelShellComponent` (`app-panel-shell`, M070), the answer block `AnswerBlockComponent`
(`app-answer`, M070), and from M072 the toast outlet `PanelToastOutletComponent`
(`app-panel-toast`), the confirm dialog `PanelConfirmDialogComponent` (`app-panel-confirm-dialog`)
and the tooltip directive `PanelTooltipDirective` (`[appPanelTooltip]`) — with the four
presentational services that back them. This milestone therefore narrows the roadmap entry's premise
by measurement (`ROADMAP.md:2646-2674`): "every design-system component" is those five declarations
and no other, one declaration enumerating them the way M073 declared `PANEL_HARNESSES`; "a story
that exposes its args and at least one variant" is one hand-authored `.stories.ts` file per row whose
own default export declares a non-empty `args` object and which carries at least one named story
export beside it (A11(c), `plans/angular-ai-devtools-program-backlog.md:27`), read from the story
file's own text and never from a rendered iframe; and "the Storybook application that hosts them" is
a declared workspace project authored as configuration plus one dependency version pinned in
`package.json` and `package-lock.json` together, whose story globs resolve to exactly the DS story
files, whose configuration loads the DS token stylesheet, and which is neither part of the extension
build nor of `npm test`. The stories stay what the owner ruled they are — a review surface with no
gate (A10, backlog:269-271) — so no interaction test, no Storybook test runner and no `chrome.*`
mock joins the test chain, and the panel a person opens renders exactly what it renders today: 40
surfaces, 10 written routes, the same initial bundle.

## Verification target

The milestone is verified node-side over text the way every design-system suite in this repository
is: the one DS component declaration, the story files, the Storybook configuration and the two
package manifests are read as committed text by `node:test` suites under `scripts/` (the pattern of
`scripts/panel-harness-declaration.test.mjs` and `scripts/ds-tokens.test.mjs`), with a mutant per
criterion proving each check bites, so nothing here needs a rendered story. No Storybook package is
installed at this boundary (`package.json:0`, `node_modules`: 0 storybook entries, C1) and no
Storybook server, manager page or preview iframe is started, opened, served or driven by any
criterion, assertion or test title; the stories' args and variants are proven from the files' own
declarations, which is what the roadmap's own SC2 already says ("proven from the story's own
declaration", `ROADMAP.md:2667`). The Storybook application is proved as configuration: its package
pin read from both manifests (the M072 precedent, where `e52a35e0` added `@angular/cdk` to
`package.json` and `package-lock.json` together), its story glob list read from the configuration
text and applied to the shipped tree, and its stylesheet entry read from the same text. The panel is
proved unchanged by the suites that already hold it — the shell, answer-block, confirm, toast,
tooltip, harness, token and surface suites pass unmodified, `PANEL_SURFACES` stays 40 and the
written routes stay 10 (`apps/angular-ai-devtools/src/app/app.routes.ts:18`, `:114-140`;
`scripts/panel-copy.test.mjs:987-988`), and `scripts/panel-bundle-budget.test.mjs` holds the 520kb
warning / 1mb error budget with `PRE_MILESTONE_INITIAL_KB` 535.44 kB and the declared cumulative
move 68.41 kB (`:81`, `:103`, `:110-133`). The DevTools panel is not driven and nothing claims it:
`DEVTOOLS_PANEL_LIMIT` (`apps/angular-ai-devtools-extension-e2e/src/devtools-limit.ts:8-9`) states
that `chrome.devtools` is undefined outside DevTools and a `devtools://` target is not a page
Playwright surfaces. The extension reading of M075-M077 is untouched: no page read, content script,
manifest entry, message type or panel surface changes.

## Corrections

- C1 2026-12-16: measured at HEAD `530e04e7` on `gsd-path/M078` (`git rev-parse --abbrev-ref HEAD` prints `gsd-path/M078`, `git rev-parse --short HEAD` prints `530e04e7`, `git status --short` prints nothing), no Storybook of any kind exists and M075-M077 measured the same: `grep -ic storybook package.json package-lock.json` prints `package.json:0` and `package-lock.json:0`; `ls node_modules | grep -ic storybook` prints `0` and `ls node_modules/@storybook` reports no such directory; `ls -d .storybook apps/*/.storybook spikes/*/.storybook` reports all three absent; `git ls-files '*.stories.*' | wc -l` prints `0`; `node` on `research/raw/m075-storybook-preview.json` prints the recorded fixture index as three rows carrying only `id` and `title` (`storybook-fixture--default`, `storybook-fixture--labeled`, `example--default`); `.project/ROADMAP.md:2658-2659` places "The Storybook application that hosts them" in this milestone and `.project/ROADMAP.md:2670-2671` is the entry's only risk. What it changed: the milestone authors the repository's Storybook and its story corpus from nothing, so "every component has a story with declared args" is a reading of authored files, not of an existing story index; no existing story file, story index, manager page or iframe is read, edited or extended, and the recorded M075 fixture index stays M075's.
- C2 2026-12-16: measured, the design system that exists at this head is five declarations and one stylesheet, and the panel's own components are not design-system components: `git ls-files | grep -i -E 'tokens|shell|ds[-_]'` and the M069 archive list `apps/angular-ai-devtools/src/styles.css` (301 lines, one `:root` token block read as text by `scripts/ds-tokens.test.mjs` and rendered by `scripts/token-baseline.test.mjs`); `grep -rn "selector:" apps/angular-ai-devtools/src --include=*.ts | grep -v spec` prints `panel-shell.component.ts:18` `app-panel-shell` (`:46` `PanelShellComponent`), `answer-block.component.ts:49` `app-answer` (`:55` `AnswerBlockComponent`), `panel-confirm-dialog.component.ts:6` `app-panel-confirm-dialog` (`:46` `PanelConfirmDialogComponent`), `panel-toast.service.ts:74` `app-panel-toast` (`:98` `PanelToastOutletComponent`) and `panel-tooltip.ts:37` `[appPanelTooltip]` (`:46` `PanelTooltipDirective`); `grep -rl "@Component" apps/angular-ai-devtools/src --include=*.ts | grep -v spec` lists 15 files, the other ten being the panel's own `app.ts`, `panel-demo.ts`, `page-picker.component.ts`, `chat-entry.component.ts`, the six explainer surfaces and `story-explain.component.ts`; `app.html:1` mounts `<app-panel-shell></app-panel-shell>`, `panel-shell.component.ts:37` applies `appPanelTooltip` and `:42` mounts `<app-panel-toast />`; the six explainer templates mount `<app-answer>`; `apps/angular-ai-devtools/src/app/panel-harnesses.ts:25-38` declares the two harnesses (`PanelShellHarness` HAR-1, `AnswerBlockHarness` HAR-2). What it changed: "every design-system component" is the five shipped DS declarations — four components and one attribute directive — enumerated in one declaration; the tokens are a stylesheet and take a stylesheet entry in the Storybook configuration rather than a component row; the panel's surfaces, the demo, the page picker and the chat entry are not design-system components and their showcase stories are M080's (`ROADMAP.md:2705-2734`), and no component library is created (A11, `plans/angular-ai-devtools-program-backlog.md:27`, `:247`).
- C3 2026-12-16: measured, the Storybook application is installable in principle and its peer set has consequences: `npm view @storybook/angular version` prints `11.0.6` and `npm view storybook version` prints `11.0.6`; `npm view @storybook/angular@11.0.6 peerDependencies --json` prints `@angular/core >=21.0.0 < 23.0.0`, `@angular/common`, `@angular/compiler`, `@angular/platform-browser`, `@angular/compiler-cli`, `@angular/cli` and `@angular-devkit/core` at the same range, `typescript ^5.9.0 || ^6.0.0 || ^7.0.0` and `storybook ^11.0.6`; the workspace carries `@angular/core ~22.1.0` and `typescript 6.0.3` (`package.json`), so those peers are satisfied; `npm view @storybook/angular@11.0.6 peerDependenciesMeta --json` marks `zone.js`, `@angular/cli` and `@angular/animations` optional, and `grep -c 'zone.js' package.json` and `grep -c '@angular/animations' package.json` each print `0`; the required peers `@angular-devkit/build-angular`, `@angular-devkit/architect` and `@angular/platform-browser-dynamic` are absent from `package.json`, which pins `@angular/build ~22.1.0` instead; `grep -ic material package.json package-lock.json` prints `package.json:0` and `package-lock.json:0` — the only Material in the tree is the counter fixture's own dependency (`spikes/ng222-app/package.json`: `@angular/material 22.2.5`, `@angular/aria 22.2.5`, `@angular/cdk 22.2.5`) — while the workspace carries `@angular/cdk ~22.1.0` (`package.json:52`) added by M072 at `e52a35e0`, whose files include both `package.json` and `package-lock.json`; `npm config get cache` prints `D:\packages\npm` with 25 cache index entries naming storybook. What it changed: "the Storybook application that hosts them" is a declared workspace project authored as configuration plus one dependency version pinned identically in `package.json` and `package-lock.json` (both or neither), whose story globs resolve to exactly the DS story files and whose configuration names the DS token stylesheet; no criterion claims a Storybook server was started, built or opened, and if the install cannot complete at the plan's own first measurement the plan records the measured refusal rather than claiming a running Storybook; `@angular/material`, `@angular/aria` and `@angular/animations` are not added to the workspace.
- C4 2026-12-16: measured, the shape a story's own declaration can be held to, and what the story index does not carry: A11(c) rules "every DS story exposes its args and at least one variant, so the story index has a corpus worth reading rather than one story per component" (`plans/angular-ai-devtools-program-backlog.md:27`), the roadmap's SC2 rules the variant is "proven from the story's own declaration" (`ROADMAP.md:2667`), and the M075-M077 measurement carries each index row as only `{ id, title }` with no `args`, `argTypes` or `variants` field anywhere (`research/raw/m075-storybook-preview.json`; `.project/archive/077-storybook-story-explain/intent/INTENT.md` C1, C2). What it changed: "exposes its args" is the story file's own default export carrying an `args` object with at least one declared name and value, reported verbatim; "at least one variant" is at least one named story export beside the default export, reported from the file's own declaration in the file's own order; nothing about a story's args or variants is read from a story index, a preview global, a URL or a rendered iframe, and the milestone's own story corpus is never claimed to be visible to the panel's M075 reading.
- C5 2026-12-16: measured, what can observe this milestone and what cannot: the roadmap's entry declares `Surfaces: panel` (`ROADMAP.md:2649`); `DEVTOOLS_PANEL_LIMIT` (`apps/angular-ai-devtools-extension-e2e/src/devtools-limit.ts:8-9`) states the DevTools panel cannot be driven; the panel app's targets are `build`, `build-extension`, `generate-error-digest`, `serve`, `test` (`apps/angular-ai-devtools/project.json`) with `test` an `@angular/build:unit-test` including `**/*.spec.ts` and excluding `**/*.node.test.ts` (`:127-138`); the root `test` chain is the node globs `scripts/**/*.test.mjs`, `extension/**/*.test.mjs`, `src/**/*.test.ts`, `src/**/*.spec.ts`, then `scripts/run-user-scope-tests.mjs`, `test:skills`, `test:app` and `test:held-out` (`package.json` `scripts`), with 180 suites under `scripts/`; `ls ~/.commandcode/skills | grep -i -E 'control|verify'` lists `lars-create-verification`, `lars-maintain-verification`, `lars-review` and `lars-verify` and no `control-*` or `verify-*` skill for a Storybook application; `ls docs/design/` lists only `tutor.md`. What it changed: the proof is node-side reading of the declaration, the story files, the Storybook configuration and the two manifests plus mutant runs, and the panel-side claim is "unchanged" proved by the suites that already hold it; no browser drive, no Storybook server, no DevTools-panel drive and no live Storybook page exists in this milestone's verification.
- C6 2026-12-16: measured, what a file added beside the panel owes: `apps/angular-ai-devtools/src/app/app.routes.ts:18` declares `PANEL_SURFACES` with 40 names and `grep -c "path: '"` over the same file prints 10 written routes (`:114-140`), pinned by `scripts/panel-copy.test.mjs:987-988` (`assert.equal(written, 10, ...)`); `apps/angular-ai-devtools/tsconfig.check.json` includes `src/**/*.ts` over the panel app, so `npm run check:panel` type-checks any `.stories.ts` file placed inside `apps/angular-ai-devtools/src/`; `apps/angular-ai-devtools/tsconfig.app.json` includes `src/**/*.ts` and excludes only `src/**/*.spec.ts` and `src/**/*.test.ts`; `apps/angular-ai-devtools/project.json:89-100` sets the initial budget at 520kb warning and 1mb error and `scripts/panel-bundle-budget.test.mjs:81`, `:103` and `:110-133` hold `EXPECTED_INITIAL_BUDGET` 520kb/1mb, `PRE_MILESTONE_INITIAL_KB` 535.44 kB and the declared cumulative move 68.41 kB; the copy-record walk reads `panel-*.ts` files and the M077 view outside that glob gains no row (`scripts/panel-copy.test.mjs:1305-1366`); `scripts/recordings.json` carries 36 rows and `scripts/gate-integrity.test.mjs:3594` holds `SUITE_DIFF_REASONS`. What it changed: SC5 pins the 40 surfaces, the 10 written routes and the budget pin as the panel-unchanged reading; a story file placed under the panel app's `src` is type-checked, so it imports only packages this workspace installs; a story file named other than `panel-*.ts` gains no copy-record row, and one named `panel-*.stories.ts` owes the row; any record this milestone writes is declared in `scripts/recordings.json` and any suite it adds owes its `SUITE_DIFF_REASONS` row.
- C7 2026-12-16: measured, the standing owner rulings this milestone inherits: the charter vetoes code generation of any kind in the extension or its runtime (`.project/CHARTER.md:58-60`), holds `Review panel:` `off` (`:138-139`) and makes the 520 KB initial-bundle budget binding (`:336-337`); A10 defines "Storybook" as the tool's feature set for browsing a Storybook application, not the design system's own component stories and not a general review surface (`plans/angular-ai-devtools-program-backlog.md:26`); A11(b) orders the design system first and the §6.2 Storybook features after, "because the story-gap finder is only meaningful against a Storybook with real gaps and the DS's is the owned one" (`:27`); the Generation 4 note rules "Storybook keeps its stories and loses its gate... Storybook is a review surface, not a gate" (`:269-271`), and A15's interaction tests are gated by a later milestone, not this one. What it changed: no interaction test, Storybook test runner or vitest addon stage joins `npm test`; no `chrome.*` mock, no page global, no content script, no manifest entry and no message type is added; the panel's rendering, routes and bundle are unchanged; and the no-code-generation veto bars any runtime path that writes or scaffolds a story file.
- C8 2026-12-16: measured, the records and gate the milestone's own suites owe: `ls scripts/*.test.mjs | wc -l` prints `180`; the M075-M077 discipline writes one verdict-claims census per milestone as `research/raw/m077-verdict-claims.json` by its own suite (`scripts/m077-verdict-claims.test.mjs`) under its capture variable, and the same directory carries `m072`-`m076` census and measurement records; `research/raw/m061-surface.json` is the surface census re-derived by its own armed writer, and the shape records `m044-gate-shapes.json` (`M044_CAPTURE=1`), `m059-record-shapes.json` (`M059_CAPTURE=1`), `m055-record-shapes.json` (`M055_CAPTURE=1`) and `m056-gate-stability.json` (`M056_CAPTURE=1`) are re-derived by theirs, never hand-edited. What it changed: this milestone writes `research/raw/m078-verdict-claims.json` (and any measurement record its own suite needs) through its own armed writer, declares it in `scripts/recordings.json`, declares every suite it adds in `SUITE_DIFF_REASONS`, and re-derives in dependency order any record its landings stale.

## Success criteria

1. Every design-system component carries one story file whose own default export declares its args, enumerated from one declaration the suite reads: the design system at this head is the five shipped declarations C2 measured — `PanelShellComponent` (`app-panel-shell`, `apps/angular-ai-devtools/src/app/panel-shell.component.ts`), `AnswerBlockComponent` (`app-answer`, `answer-block.component.ts`), `PanelToastOutletComponent` (`app-panel-toast`, exported from `panel-toast.service.ts`), `PanelConfirmDialogComponent` (`app-panel-confirm-dialog`, `panel-confirm-dialog.component.ts`) and `PanelTooltipDirective` (`[appPanelTooltip]`, `panel-tooltip.ts`) — and one declaration enumerates them, one row each with the exported class name, the selector and the source path (the pattern of `PANEL_HARNESSES`, `apps/angular-ai-devtools/src/app/panel-harnesses.ts:25-38`), with no sixth row; each row's story file exists under the shipped tree as a `.stories.ts` file naming that component by importing it from that source path verbatim (never a copy, never a re-declaration, never a neighbouring component), and its own default export carries an `args` object with at least one declared name and value, reported verbatim as code points with no trimming, case-folding, Unicode normalisation or coercion. A mutant that removes one component's story file, empties or drops its declared `args`, or points a story at a copy or a neighbouring component reddens naming the component, its selector and the file.
2. Every story file declares at least one variant, proven from the story's own declaration and never from a rendered story: the suite reads each story file as committed text and answers per component the variant rows its own named story exports give, in the file's own declaration order — one row per named story export beside the default export, each carrying its own export name, the meta `args` it inherits and any arg it declares itself verbatim — and the variant count is that list's length read from the file, never a typed number, a cached value, a story index count or the total number of stories in the corpus. A story file with declared args and one variant answers one row, a file with three answers three, and a variant's own override is reported beside the meta args it overrides rather than replacing them; a variant name, an arg name or an arg value carrying markup, non-ASCII or a reserved word is reported as the file carries it. A mutant that drops the last variant (leaving only the default export), or makes the suite report a variant the file does not export, or hardcodes a count, reddens naming the file and the variant or number it dropped, invented or hardcoded.
3. No Storybook test runs in `npm test`, proved by reading the chain: the suite reads `package.json`'s `scripts.test` and each script stage it calls (`node --experimental-strip-types --test` over `scripts/**/*.test.mjs`, `extension/**/*.test.mjs`, `src/**/*.test.ts` and `src/**/*.spec.ts`, then `scripts/run-user-scope-tests.mjs`, `test:skills`, `test:app` and `test:held-out`) plus the panel app's own `test` target (`apps/angular-ai-devtools/project.json:127-138`, including `**/*.spec.ts` and excluding `**/*.node.test.ts`), and proves that no stage runs a Storybook test runner — no `test-storybook`, no `storybook test`, no `@storybook/addon-vitest` or `@storybook/test-runner` stage — and that no story file is matched by any glob the chain reads, the `.stories.` suffix being matched by none of them, stated as a reading over the chain's own glob list. A mutant that wires a Storybook test stage into the `test` script, or that names a story file so a glob of the chain matches it (a `*.spec.ts` name under the panel app or under `src/`), reddens naming the stage or the glob it added.
4. The Storybook application that hosts the DS stories is one declared workspace project, authored as configuration and one pinned dependency rather than as a running server: its dependency pin appears identically in `package.json` and `package-lock.json` — both or neither, the M072 precedent of `e52a35e0` that added `@angular/cdk` to both — its configuration carries one story glob list read from the configuration text, and the files that list resolves to under the shipped tree are exactly the DS story files (five at this head) and no others; the same configuration names the design system's own token stylesheet (`apps/angular-ai-devtools/src/styles.css`) as a stylesheet the Storybook loads; and the Storybook project is reachable neither from the extension build nor from `npm test` — `npx nx run angular-ai-devtools:build-extension` keeps the panel initial bundle where the budget suite holds it and no script of the `test` chain imports Storybook. A mutant that points the story glob at a directory holding no stories, adds a second glob covering the panel's surfaces (M080's showcase stories), names a stylesheet the design system does not ship, or edits one pin file without the other reddens naming the glob, the path or the file pair it changed.
5. What a person sees at the panel is unchanged by this milestone: the panel renders the same 40 surfaces and the same 10 written routes (read from `apps/angular-ai-devtools/src/app/app.routes.ts`, `PANEL_SURFACES` at `:18` and the ten written `path: '` literals at `:114-140`, pinned by `scripts/panel-copy.test.mjs:987-988`), the five design-system declarations render the same output as before — the shell, answer-block, confirm, toast, tooltip, harness, token and surface suites pass unmodified — the panel's initial-bundle budget does not move (`EXPECTED_INITIAL_BUDGET` 520kb/1mb, `PRE_MILESTONE_INITIAL_KB` 535.44 kB and no growth of the declared cumulative move, `scripts/panel-bundle-budget.test.mjs:81`, `:103`, `:110-133`), and the panel's own entry imports no story file (`app.html:1` mounts `<app-panel-shell></app-panel-shell>` and `main.ts` boots `app.ts`). A mutant that changes a rendered value of a design-system component, adds a panel route or a surface, grows the panel initial bundle, or imports a story file from the panel's entry reddens naming the value, count, byte or import it moved.

## Edge coverage

| Edge | Criterion | Category | Disposition | Detail |
|------|-----------|----------|-------------|--------|
| E1 | SC1 | boundary | criterion SC1 | The design-system inventory boundary is the five measured declarations of C2 and nothing else: the panel's own surfaces, `panel-demo.ts`, `page-picker.component.ts`, `chat-entry.component.ts` and any `@angular/material` or `@angular/aria` component are outside it; a declaration with a sixth row, or with a measured row removed, reddens naming the row it added or dropped. SC1 states the five rows, the no-sixth-row rule and the mutant. |
| E2 | SC1 | adjacency | criterion SC1 | A row's story file must import the row's own component from the row's own source path: a story importing a neighbouring component, a component with a similar selector (`app-answer` against `app-answer-block`), a component re-exported through another file, or a copy declared inside the story reddens naming the story file, the path it imported and the path the row declares. SC1 states the import from that source path verbatim and the mutant. |
| E3 | SC1 | empty | criterion SC1 | An inventory row whose story file is absent, whose default export declares no `args` key, whose `args` object is empty, or whose declared arg value is `undefined` reddens naming the component, its selector and the file; an absent story, an empty `args` and an `args` of only undefined values are each a failure and never a pass. SC1 states the non-empty declared args and the mutant. |
| E4 | SC1 | encoding | criterion SC1 | Arg names, arg values, component class names, selectors and story file paths are reported as the exact code points the declaration and the story file carry — no trimming, case-folding, Unicode normalisation, HTML interpretation or numeric coercion — so an `args` value carrying markup, a combining code point or non-ASCII text stays verbatim in the answer. SC1 states the verbatim code-point reporting. |
| E5 | SC1 | precision | held-out | The declaration is the one place the five rows live: the suite answers the row count from the declaration and spells none of the rows itself, so a second copy of the row list in a suite or in another file under `apps/` or `scripts/` reddens naming both files, and a declaration carrying zero rows reddens naming the emptiness instead of agreeing with it. Pinned by a named test in the plan's Held-out checks. |
| E6 | SC2 | ordering | criterion SC2 | Variant rows are the story file's own named story exports in the file's own declaration order: never sorted, reversed, merged or deduplicated, and two exports under different names stay two rows in their own positions. SC2 states the file's own declaration order and one row per export. |
| E7 | SC2 | empty | criterion SC2 | A story file with only a default export and zero named story exports, or whose named exports are not story objects, reddens naming the file and its zero variants; the floor is one variant (a file with one variant passes) and a file with three answers three. SC2 states the at-least-one floor, the three-variant case and the mutant that drops the last variant. |
| E8 | SC2 | precision | criterion SC2 | Each variant row carries its own export name, the meta `args` it inherits and any arg it declares itself, verbatim: a variant override is reported beside the meta args rather than replacing or dropping them, no arg is invented, defaulted or coerced, and the count is the file's own export list length rather than a typed number, a story index count or the corpus total. SC2 states the inheritance, the count's source and the hardcoded-count mutant. |
| E9 | SC2 | encoding | criterion SC2 | A variant export name or an arg key that is a reserved word, a quoted or computed property name, markup-bearing or non-ASCII is reported as the file carries it, and a variant whose declared args differ only in case or whitespace from another's stays distinct. SC2 states that names, arg names and arg values are reported as the file carries them. |
| E10 | SC2 | idempotency | held-out | Reading the same declaration and the same story file texts twice answers deep-equal values — the same components in the same order, the same variant rows in the same order, the same args — and the reading writes nothing into the declaration objects or the file texts it is handed. Pinned by a named test in the plan's Held-out checks. |
| E11 | SC3 | boundary | criterion SC3 | The stage enumeration boundary: the check reads `scripts.test` and every script stage it calls, including the panel app's own `test` target options, so a Storybook test runner added as a new script, as a stage appended to `test`, or as a panel-app test option is found; the absent result is reported with the stages and globs it examined rather than as a vacuous pass. SC3 states the chain enumeration, the no-runner rules and the mutant that wires a stage in. |
| E12 | SC3 | adjacency | criterion SC3 | A story file is adjacent to the test chain and must not be matched by it: a story named `*.spec.ts` under the panel app (the `test:app` include `**/*.spec.ts`) or under `src/**/*.spec.ts` reddens naming the file and the glob that matched it, while a `.stories.ts` file is matched by none of the chain's globs and that match result is stated as a reading over the glob list. SC3 states the no-story-matched rule and the mutant that names a story file so a glob catches it. |
| E13 | SC4 | boundary | criterion SC4 | The story glob boundary: the configuration's story list is read from the configuration text and applied to the shipped tree, and the files it resolves to are exactly the DS story files and no others; a glob resolving to zero files, or a glob whose matches include a panel surface file, reddens naming the glob and the file it failed to reach or pulled in. SC4 states the resolve-to-exactly-the-DS-stories rule and the zero-file and second-glob mutants. |
| E14 | SC4 | precision | criterion SC4 | The dependency pin is one pair: the version appears in `package.json` and `package-lock.json` identically and both are changed together or neither is; the configuration names the DS token stylesheet at the path the design system ships it (`apps/angular-ai-devtools/src/styles.css`), never a second stylesheet or a copy. SC4 states the both-or-neither pin, the stylesheet path and the one-file-edit and unknown-stylesheet mutants. |
| E15 | SC4 | empty | criterion SC4 | A Storybook configuration with no story globs, with an empty story list, or whose globs point only at a directory the repository does not carry reddens as an empty configuration rather than passing on zero stories; a configuration text the suite cannot find is refused naming the missing path, never treated as a pass. SC4 states that the glob resolves to the DS story files and the mutant that points it where no story lives. |
| E16 | SC4 | concurrency | dismissed | The Storybook configuration, the manifests and the story files are static committed text read synchronously at suite time; this milestone starts no Storybook server, opens no port and runs no watcher, so no interleaving, race or teardown order exists to guard. The static reading itself is pinned by E13 and E15. |
| E17 | SC5 | boundary | criterion SC5 | The panel-unchanged boundary is the three counts that pin it: `PANEL_SURFACES` 40 and the 10 written routes read from `app.routes.ts`, and the panel initial bundle against `EXPECTED_INITIAL_BUDGET` 520kb/1mb, `PRE_MILESTONE_INITIAL_KB` 535.44 kB and the declared cumulative move; a mutant that adds a surface or a written route, or grows the measured initial bundle past the declared move, reddens naming the count or the byte. SC5 states the counts, the budget pin and the mutant. |
| E18 | SC5 | precision | criterion SC5 | What the five declarations render is not retuned to make a story render: the shell, answer-block, confirm, toast, tooltip, harness, token and surface suites pass unmodified, and the panel's entry imports no story file (`app.html:1` mounts the shell, `main.ts` boots `app.ts`); a mutant that changes a rendered value, edits one of those suites to pass, or imports a story from the panel's entry reddens naming the value, the suite or the import. SC5 states the unmodified suites and the no-story-import rule. |

## Prohibitions

| Prohibition | Criterion | Must not | Disposition | Detail |
|-------------|-----------|----------|-------------|--------|
| N1 | SC1 | invent a design-system component or a component-library member to give a story to | criterion SC1 | The inventory is the five measured declarations of C2; a sixth row for a panel surface, the demo, the page picker, the chat entry, or an `@angular/material` or `@angular/aria` component reddens naming the row added, and A11's subset stays the bound. |
| N2 | SC1 | re-declare or copy the component a story documents | judgment | The final reviewer reads each story file for a second component declaration, an inline template that re-implements the shipped one, or an import from a copy path; a drifted copy has no gate to notice it, which is the entry's own risk. |
| N3 | SC1 | state an arg a story file does not declare | criterion SC1 | Every declared arg is a name and value the story file's own default export carries; an invented, defaulted, coerced or index-read arg reddens naming it, and the story index the panel reads carries only `id` and `title` (C4), so nothing about args can come from it. |
| N4 | SC2 | count the default export or the meta object as a variant, or drop, merge or invent a variant | criterion SC2 | Variants are the file's own named story exports, counted from that list's length; a meta counted as a variant, a dropped export, a merged pair or a hardcoded count reddens naming the file and the variant or number it changed. |
| N5 | SC3 | wire an interaction test, a Storybook test runner or a vitest addon stage into `npm test`, or name a story file so a chain glob matches it | criterion SC3 | The chain is read stage by stage and every glob of it is applied to the story files; a `test-storybook` stage, a `storybook test` call, an `@storybook/addon-vitest` or `@storybook/test-runner` stage, or a story file named `*.spec.ts` reddens naming the stage or the glob, and the standing rule is that Storybook is a review surface, not a gate (backlog:269-271). |
| N6 | SC4 | mock `chrome.*` in a story, or add a page global, content script, manifest entry, message type or page read to reach a Storybook page | judgment | The roadmap's own scope-out vetoes Storybook mocks of `chrome.*` as a second unowned copy of the wire contract; the final reviewer looks for any `chrome.` member in a story file and for any change to `extension/` or the manifest, M075-M077's reading standing untouched. |
| N7 | SC4 | edit one pin file without the other, add a second Storybook application or a second story glob list, or add Storybook to the extension build | criterion SC4 | The pin is one pair in `package.json` and `package-lock.json` (the M072 precedent), one configuration with one story list, and the Storybook project is outside `build-extension` and outside the panel budget; any of the three reddens naming the file, the second list or the build path. |
| N8 | SC5 | change what the panel renders, its surfaces, its written routes or its initial bundle to make a story render | criterion SC5 | The panel stays at 40 surfaces, 10 written routes and the held budget with the existing suites unmodified; a retuned rendered value, an added route or a grown bundle reddens naming the value, count or byte, and AR-1's 520 KB budget stays binding. |
| N9 | SC5 | claim the DevTools panel was driven, a Storybook server was started, or a story was rendered in a browser | judgment | The final reviewer reads every new test title, assertion and annotation; `DEVTOOLS_PANEL_LIMIT` states the panel cannot be driven, the proof is text reading, and no criterion claims a rendered story or a running Storybook. |
| N10 | SC1 | add a runtime path, a surface or a command that writes, scaffolds or names a suggested story file | judgment | The charter's no-code-generation veto stands for the extension and its runtime; the final reviewer looks for any writer of `.stories.` files and for any surface answer naming a story file to create. |

## Scope: in

- One declaration enumerating the five design-system declarations C2 measured, one row each with
  class, selector and source path, read by every suite that names them.
- One `.stories.ts` file per row, importing the shipped component from its own source path, whose own
  default export declares a non-empty `args` object and which carries at least one named story export
  (the variant), the variant's own args verbatim.
- The Storybook application as a declared workspace project: one configuration carrying the story glob
  list that resolves to exactly the DS story files and naming the DS token stylesheet, and one
  dependency version pinned identically in `package.json` and `package-lock.json`.
- Suites proving that each declared component has a story with declared args, that every story
  declares at least one variant from its own declaration, that no Storybook test runs in `npm test`,
  that the Storybook configuration resolves exactly the DS story files, and that the panel is
  unchanged (surfaces, written routes, rendered output, budget).
- This milestone's verdict-claims census record, written by its own armed writer and declared in
  `scripts/recordings.json`, and the `SUITE_DIFF_REASONS` rows for every suite it adds.

## Scope: out (vetoes)

- An interaction test as a gate; Storybook is a review surface, not a gate (`ROADMAP.md:2662`) — no
  `@storybook/addon-vitest`, no `storybook test`, no `test-storybook` stage in `npm test`.
- Storybook mocks of `chrome.*`, which would be a second unowned copy of the wire contract
  (`ROADMAP.md:2663`).
- A complete component library, a theming system, or stories for components the tool does not
  consume — A11's subset stands (`plans/angular-ai-devtools-program-backlog.md:27`, `:247`); and
  `@angular/material`, `@angular/aria` or `@angular/animations` in the workspace.
- The six panel surfaces' showcase stories: M080 `show-1-showcase-stories` owns them
  (`ROADMAP.md:2705-2734`), and this milestone's story globs must not cover them.
- Any change to what the panel renders, its 40 surfaces, its 10 written routes or its initial bundle;
  any new page read, content script, manifest entry, message type or Storybook global read;
  `spikes/ng222-app` is never modified.
- A running Storybook server, a browser drive of a story, or a DevTools-panel drive claimed by any
  criterion, assertion or test title.
- Code generation of any kind in the extension or its runtime (`.project/CHARTER.md:58-60`), and any
  model download or automatic model call.

## Constraints

- The design-system inventory is the five measured declarations of C2 — `PanelShellComponent`
  (`app-panel-shell`), `AnswerBlockComponent` (`app-answer`), `PanelToastOutletComponent`
  (`app-panel-toast`), `PanelConfirmDialogComponent` (`app-panel-confirm-dialog`) and
  `PanelTooltipDirective` (`[appPanelTooltip]`) — and no other; the tokens are the 301-line stylesheet
  `apps/angular-ai-devtools/src/styles.css` and take a stylesheet entry in the Storybook
  configuration, not a component row. The inventory lives in one declaration read by every suite (the
  `PANEL_HARNESSES` pattern, `apps/angular-ai-devtools/src/app/panel-harnesses.ts:25-38`), so a
  second copy reddens.
- The story files are hand-authored CSF files: each names its component by importing it from the
  component's own source path, declares `args` in its own default export and carries at least one
  named story export beside it (A11(c)). Their args and variants are read from the files' own text
  and never from a rendered story, a story index, a preview global or a URL; the recorded M075
  fixture index carries only `id` and `title` (C4) and M075-M077 stand unchanged.
- The Storybook application is configuration plus one pinned dependency: the version appears in
  `package.json` and `package-lock.json` together (both or neither; the M072 precedent of `e52a35e0`
  adding `@angular/cdk`), one configuration carries one story glob list resolving to exactly the DS
  story files and names the DS token stylesheet, and the project is outside `build-extension` and
  outside `npm test`. The plan measures the install first: `@storybook/angular` 11.0.6 and
  `storybook` 11.0.6 are registry answers at this head and their peer ranges admit the workspace's
  `@angular/core ~22.1.0` and `typescript 6.0.3`, while their required peers
  `@angular-devkit/build-angular`, `@angular-devkit/architect` and `@angular/platform-browser-dynamic`
  are absent from this workspace and `zone.js`, `@angular/cli` and `@angular/animations` are optional
  peers it deliberately does not carry (C3); if the install cannot complete, the plan records the
  measured refusal rather than claiming a running Storybook.
- Every typecheck stays green: `apps/angular-ai-devtools/tsconfig.check.json` includes `src/**/*.ts`
  over the panel app, so a `.stories.ts` file placed inside `apps/angular-ai-devtools/src/` is
  type-checked by `npm run check:panel`, and it therefore imports only packages this workspace
  installs (C6). `npm run check`, `npm test` and `npx nx run angular-ai-devtools:build-extension`
  must pass, and the project verify is the last task, after the last landing that changes what a
  suite counts.
- Nothing is installed by this define. The panel's initial-bundle budget is not widened
  (`apps/angular-ai-devtools/project.json:89-100`, 520kb warning / 1mb error;
  `scripts/panel-bundle-budget.test.mjs:81`, `:103`, `:110-133` hold `EXPECTED_INITIAL_BUDGET`,
  `PRE_MILESTONE_INITIAL_KB` 535.44 kB and the declared cumulative move 68.41 kB); AR-1's 520 KB
  budget stays binding (`.project/CHARTER.md:336-337`) and the panel stays zoneless.
- The panel surface `panel` pays nothing: no panel route, no `panel-*.ts` surface and no
  `PANEL_SURFACES` row is added, so `PANEL_SURFACES` stays 40, the written routes stay 10, the
  copy-record walk and the 204 digest rows do not move, and no shape record it pins is staled. A new
  file under the panel app that the copy walk enumerates would owe its copy-record row and counts
  (C6).
- Every pinned suite the change touches is declared in the task that changes it (`AGENTS.md` rule "A
  task that changes a table declares every suite that enumerates it"), and every suite added or
  changed owes its `SUITE_DIFF_REASONS` row (`scripts/gate-integrity.test.mjs:3594`) in the same
  task. Any record this milestone writes is handwritten-nowhere: it is written by its own armed writer
  and declared as a row of `scripts/recordings.json` (the M075-M077 discipline, C8), including this
  milestone's verdict-claims census `research/raw/m078-verdict-claims.json`, and any shape record a
  landing stales is re-derived by its own writer in dependency order.
- `spikes/ng222-app` is never modified, no `@angular/material` or `@angular/aria` dependency is added
  to the workspace, no `chrome.*` mock is written and no extension file, manifest entry or message
  type is added (C3, C7).
- The roadmap entry's `Surfaces:` line reads `panel` (`ROADMAP.md:2649`) and this intent's
  `Surfaces: panel` matches it; no roadmap Surfaces edit is owed. `Review panel:` stays `off`
  (`.project/CHARTER.md:138-139`).
- No model name in a commit message, and no work address or domain anywhere.

## Open questions

- none for research or decide. The roadmap entry lists open questions `none`
  (`ROADMAP.md:2673-2674`), so planning follows define directly. The eight measurements this intent
  rests on are recorded in `## Corrections`: that no Storybook of any kind exists and none is read
  (C1), what the design system is at this head — five declarations and one stylesheet, with the
  panel's own components excluded (C2), that the Storybook application is installable in principle
  with measured peer consequences and is narrowed to configuration plus one pin (C3), what a story's
  own declaration can be held to and that no index carries args or variants (C4), what can observe
  this milestone and what cannot (C5), what a file added beside the panel owes (C6), the owner
  rulings inherited (C7), and the records and gates the milestone's new suites owe (C8). No
  `[RESEARCH]` or `[NEEDS-USER]` item remains open.
