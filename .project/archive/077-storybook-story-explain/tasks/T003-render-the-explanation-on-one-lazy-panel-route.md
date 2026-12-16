---
id: T003
title: Render the explanation on one lazy panel route, move every pin and declare the budget move
wave: 3
status: done
deps: [T002]
agent: build_T003
base: d1d557eaee2d043380c80364c446ef0b4e128c46
worktree: null
task_branch: null
files:
  - apps/angular-ai-devtools/src/app/app.routes.ts
  - apps/angular-ai-devtools/src/app/app.spec.ts
  - apps/angular-ai-devtools/src/app/chat-entry.component.spec.ts
  - apps/angular-ai-devtools/src/app/page-picker.component.spec.ts
  - apps/angular-ai-devtools/src/app/panel-demo.spec.ts
  - apps/angular-ai-devtools/src/app/panel-guard-phase.spec.ts
  - apps/angular-ai-devtools/src/app/panel-outlet.spec.ts
  - apps/angular-ai-devtools/src/app/story-explain.component.spec.ts
  - apps/angular-ai-devtools/src/app/story-explain.component.ts
  - extension/story-explain.js
  - research/raw/m061-surface.json
  - research/raw/m077-story-explain-inputs.json
  - scripts/chunk-failure-claims.test.mjs
  - scripts/chunk-failure-copy.test.mjs
  - scripts/component-search.test.mjs
  - scripts/copy-check.test.mjs
  - scripts/ds-tokens.test.mjs
  - scripts/field-binder-record.test.mjs
  - scripts/gate-integrity-default-tasks.test.mjs
  - scripts/gate-integrity.test.mjs
  - scripts/guard-record-shapes.test.mjs
  - scripts/guard-verdict-claims.test.mjs
  - scripts/head-record.test.mjs
  - scripts/image-budget.test.mjs
  - scripts/locale-correctness-shapes.test.mjs
  - scripts/m067-verdict-claims.test.mjs
  - scripts/m068-verdict-claims.test.mjs
  - scripts/m069-verdict-claims.test.mjs
  - scripts/m072-verdict-claims.test.mjs
  - scripts/m073-verdict-claims.test.mjs
  - scripts/m074-verdict-claims.test.mjs
  - scripts/m075-verdict-claims.test.mjs
  - scripts/m076-verdict-claims.test.mjs
  - scripts/navigation-blocking.test.mjs
  - scripts/nx-config-policy.test.mjs
  - scripts/outlet-record-shapes.test.mjs
  - scripts/outlet-verdict-claims.test.mjs
  - scripts/panel-bundle-budget.test.mjs
  - scripts/panel-confirm-gate.test.mjs
  - scripts/panel-copy.test.mjs
  - scripts/panel-styles.test.mjs
  - scripts/recordings-manifest.test.mjs
  - scripts/story-explain-inputs.test.mjs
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
  - src/panel/story-explain-view.ts
  - tests/held-out/fixture-explainers-unchanged.test.mjs
  - research/raw/m076-story-gap-inputs.json
---

# T003 — Render the explanation on one lazy panel route, move every pin and declare the budget move

## Context

A new panel route in this repository pays what a route pays (INTENT C6). The panel's surface table
is `apps/angular-ai-devtools/src/app/app.routes.ts:18-112` (`PANEL_SURFACES`, 40 names) spread into
`appRoutes` at `:144-148` through the shared `loadPanelDemo` loader, and
`apps/angular-ai-devtools/src/app/panel-demo.ts` declares the 40 `LOADERS` keys. The table writes out
nine non-surface route literals — `''`, `signal-provenance`, `di-doctor`, `error-explainer`,
`stale-view`, `interop`, `chat`, `picker` and `image-budget` — so `orderedPaths` is 49, pinned by
`scripts/panel-copy.test.mjs:987-988`; `research/raw/m061-surface.json` `counts` read
`panelSurfaces` 40, `loaderKeys` 40, `orderedPaths` 49, `digestRows` 204, `paneSentences` 0,
`copyRecordSurfaces` 31 and `copyRecordSentencesCompared` 213. Earlier surface records cite
`apps/angular-ai-devtools/src/app/app.routes.ts` lines 14-15, 113, 146 and 147, and
`scripts/component-search.test.mjs` pins the `appRoutes` declaration line (113), so the new written
route's five lines are paid for out of the picker note and the spread note so every cited line keeps
its number.

The surface is the pattern of the lazy `interop` route (INTENT SC4): a written lazy route
`story-explain` with its own component `apps/angular-ai-devtools/src/app/story-explain.component.ts`
installed through its own `loadComponent`, plus a pure view module outside the `src/app/panel-*.ts`
copy-surface glob — the precedent is `src/panel/error-explainer-view.ts` — so `PANEL_SURFACES` stays
40, `LOADERS` stays 40, the written routes move 9 to 10 and `orderedPaths` moves 49 to 50; the 204
digest rows and the copy-record counts do not move. The route enumerations in
`apps/angular-ai-devtools/src/app/app.spec.ts:76-124`,
`apps/angular-ai-devtools/src/app/page-picker.component.spec.ts:420-560` and
`apps/angular-ai-devtools/src/app/chat-entry.component.spec.ts:687-850` gain `story-explain`.

The panel-local Prompt API is the panel's own `ExtensionPromptService` and `globalThis.LanguageModel`
(INTENT C4, SC5): `apps/angular-ai-devtools/src/app/extension-prompt.service.ts:38-44` reads the
panel's `LanguageModel`, `:122-176` expose `explainVersion`, `explainFacts` and `explain`, and
`apps/angular-ai-devtools/src/app/error-explainer.component.ts:34` and `:60-70` show the explicit
`data-testid="explain"` request pattern; the explainer specs substitute `ExtensionPromptService` as
`apps/angular-ai-devtools/src/app/explainer-answer-record.spec.ts:247-253` does. The surface's
sample explanation is the shipped join's own answer over the recorded M075 fixture index
(`research/raw/m075-storybook-preview.json`, `fixture.storyIndex`) re-derived node-side by its own
spec, carrying `storybook-fixture--default` with variant count 2, rows `default` then `labeled`, and
`no-declared-args`. The DevTools panel is not driven and no assertion here claims it
(`apps/angular-ai-devtools-extension-e2e/src/devtools-limit.ts:8-9`,
`apps/angular-ai-devtools/src/app/page-reads.ts:91-92`).

The initial-bundle budget is a declared move, not a widened ceiling: `scripts/panel-bundle-budget.test.mjs:110-134`
declares M076's cumulative 68.30 kB over the 535.44 kB baseline (603.74 kB ceiling), keeps
`PRE_MILESTONE_INITIAL_KB` 535.44 kB and `EXPECTED_INITIAL_BUDGET` 520kb/1mb, and
`scripts/image-budget.test.mjs` imports the same constant. The new lazy route name sits in the eager
route table, so T003 measures the fresh build and declares M077's share.

## Approach

- Write the pure view module `src/panel/story-explain-view.ts` outside the `src/app/panel-*.ts`
  copy-surface glob: no runtime imports, no global CSS, one exported renderer that takes the join's
  answer and returns the surface the component renders, plus `FIELDS`, `STATES` and a `LABELS`
  table enumerated once. Every line it writes is a label from its table joined to a value the answer
  carries: the state word, the story's `id`, `title`, `component` and `variant` (or
  `no-variant-in-id`), every variant row's `id` and `variant` in the answer's own order, the variant
  count and `no-declared-args`; no remedy, suggested story, scaffolded file, generated file, template,
  cause or command, and no page, record or global read.
- Write the lazy route's own component `apps/angular-ai-devtools/src/app/story-explain.component.ts`
  in the pattern of `apps/angular-ai-devtools/src/app/error-explainer.component.ts`: it injects the
  panel's `ExtensionPromptService` (never the page's `LanguageModel`), carries the sample explanation
  constant that is the shipped join's own answer over the recorded M075 fixture index (no record read
  at runtime), renders the view's lines, and offers one `data-testid="explain"` affordance. On click
  it hands `ExtensionPromptService.explainFacts` exactly the short fact list shaped from the answer's
  own fields — the story's `id`, `title`, component and variant name, each variant row's `id` and
  variant name, the `variantCount`, and `no-declared-args` — and nothing else; it renders the answer
  when one arrives; it calls nothing on load, render or route entry; with no `LanguageModel` in the
  panel it makes no call, states the capability absence and invents no answer; and an absence-state
  answer offers no request and makes no call.
- Add the `story-explain` lazy route to `apps/angular-ai-devtools/src/app/app.routes.ts` after
  `image-budget` and before the `...PANEL_SURFACES.map` spread, with its own `loadComponent` dynamic
  import of `story-explain.component`, paying for its five lines out of the picker note and the
  spread note so lines 113, 144-148 keep their numbers; `PANEL_SURFACES` and `LOADERS` are not edited.
- Write `apps/angular-ai-devtools/src/app/story-explain.component.spec.ts` and hold the surface to
  every statement above: re-derive the sample explanation node-side by evaluating
  `extension/story-explain.js` from its committed text over `research/raw/m075-storybook-preview.json`'s
  `fixture.storyIndex` and assert the component's constant field for field; evaluate
  `src/panel/story-explain-view.ts` node-side and hold every rendered line to a label from its own
  table and a value the answer carries across the explained and every absence state; drive the
  component with `ExtensionPromptService` substituted to prove no call on render, one call on
  `data-testid="explain"` with exactly the shaped fact list, the rendered answer, the no-capability
  case and the absence-state no-request case; and prove the join idempotent with inputs unchanged
  (held-out E15) and pure with the view and component reading no page, record or global, with an
  in-memory mutant adding a DOM, URL, network or global read reddening naming the token (held-out
  E17).
- Move every pin in the same landing: add `story-explain` to the route enumerations in
  `apps/angular-ai-devtools/src/app/app.spec.ts`, `page-picker.component.spec.ts` and
  `chat-entry.component.spec.ts`; move the written-route pin in `scripts/panel-copy.test.mjs:987-988`
  from 9 to 10; re-derive `research/raw/m061-surface.json` by its own armed writer
  (`M061_CAPTURE=1 node --test scripts/copy-check.test.mjs`) so its counts read 40 surfaces, 40
  loader keys and 50 ordered paths with the 204 digest rows and the copy-record counts unchanged, and
  a second armed run moves no byte; and declare M077's measured share in `MILESTONE_BUDGET_MOVE` in
  `scripts/panel-bundle-budget.test.mjs` after a plain `npx nx run angular-ai-devtools:build-extension`,
  keeping `PRE_MILESTONE_INITIAL_KB` 535.44 kB, `EXPECTED_INITIAL_BUDGET` 520kb/1mb and
  `MILESTONE_INITIAL_KB` derived as baseline plus declared cost, so `scripts/panel-bundle-budget.test.mjs`
  and `scripts/image-budget.test.mjs` are green on the fresh build. Do not widen
  `apps/angular-ai-devtools/project.json`.
- Re-derive the measurement record `research/raw/m077-story-explain-inputs.json` with its own armed
  writer (`M077_CAPTURE=1 node --test scripts/story-explain-inputs.test.mjs`) before moving the pins:
  the pre-route absence and the pin counts T001 recorded move with this landing; update
  `scripts/story-explain-inputs.test.mjs`'s fixed readings to match the re-derived record without
  weakening what it asserts about the fixture's own entries and derivations.
- Restore `extension/panel/index.html` with `git checkout -- extension/panel/index.html` after the
  build and say so in the Log; do not install anything and do not edit `extension/story-explain.js`.

- Every suite the pinned-file closure names on a file this task changes is declared here and re-run
  where its assertion moves, so a landing cannot red a suite it did not declare; no earlier assertion
  is weakened and no expected count is loosened.

## Interface contract

Byte-identical across the tasks that share it:

```js
// extension/story-explain.js — the pure story-explain join over M075's story index answer and one story id
function storyExplain(storyIndexAnswer, storyId) {
  return { state, story, variants, variantCount, argsAbsence, reason, observed };
}
```

`state` is one of `explained`, `story-not-in-index`, `storybook-absent` or `index-unreadable`; the answer carries exactly the seven keys `state`, `story`, `variants`, `variantCount`, `argsAbsence`, `reason` and `observed`, and no eighth.

In the `explained` state `story` is `{ id, title, component, variant }`: `id` and `title` are the matched entry's own strings copied verbatim, `component` is the leading segment of the story's `id` before the first `--` (the whole `id` where it carries none — M076's key rule), and `variant` is the remainder after that first `--` or the named absence `no-variant-in-id` where the id carries no `--` or that remainder is empty. `variants` is one row per story index entry whose derived component name equals this story's derived component name, in the index's own order, each row `{ id, variant }` carrying that entry's own `id` verbatim and its derived variant name or `no-variant-in-id`, including this story's own entry, with two entries sharing an id or a title kept as separate rows; `variantCount` is the number of those rows. `argsAbsence` is the closed absence word `no-declared-args`; `reason` is `null`.

Every value is the exact code points the index carries or the index's own text yields — no trimming, case-folding, Unicode normalisation, HTML interpretation or numeric coercion — and the human `title` is never a key.

`story-not-in-index` answers a readable story index answer (M075's `index` state with string `id` rows) carrying no entry whose `id` equals the requested story id exactly — including a readable index carrying zero stories, a missing id, a non-string id, an id equal only to a title or differing only in case — with `reason` `story-not-in-index`; two entries sharing the requested id explain the first entry in the index's own order and list both among the variants.

`storybook-absent` answers M075's `storybook-absent` answer with `reason` `no-storybook-preview-global`; `index-unreadable` answers M075's `index-unreadable` answer with `reason` `story-index-unreadable`, or any other unreadable or absent answer with `reason` `reading-not-taken`, and never the other absence's word. Every absence state carries `story: null`, `variants: null`, `variantCount: null` and `argsAbsence: null`, never an empty list, an empty object or a count 0.

`observed` quotes the two inputs the join was handed and adds nothing.

The prompt fact list a surface hands the panel-local Prompt API on an explicit request is shaped only from the explained answer's own fields — the story's `id`, `title`, component and variant name (or `no-variant-in-id`), each variant row's `id` and variant name, the `variantCount`, and the named absence `no-declared-args` — and nothing else: no page data, no record and no user data beyond that fact list.

The join reads only the two inputs it is handed — no DOM, no page global, no URL, no clock, no network and no third record — writes nothing into either input, answers deep-equal on a second run, and is published on the global object of whatever world loaded it as `globalThis.angularAiStoryExplain` and `globalThis.storyExplain`. The pure view module and the surface read no page, record or global.

## Intent coverage

- SC4
- SC5

## Acceptance criteria

1. `apps/angular-ai-devtools/src/app/story-explain.component.ts` and
   `src/panel/story-explain-view.ts` land the lazy route's own component and pure view module: the
   view imports nothing at runtime, declares no global CSS and writes no sentence of its own — its
   whole copy is a label table, so the copy digest gains no row and the copy record gains no sentence
   — and every line it writes is a label from `LABELS` joined to a value the answer carries, naming
   no remedy, suggested story, scaffolded file, generated file, template, cause or command; the
   component and the view read no page, record or global; a mutant adding a sentence literal to an
   in-memory copy reddens naming the string and a mutant naming a remedy, a suggested story or a file
   reddens naming it (E14, N4).
2. SC4 lands as the lazy panel route `story-explain` rendering the join's answer verbatim: the route
   is written in `app.routes.ts` with its own `loadComponent` installing
   `StoryExplainComponent` (the pattern of `interop`, not the shared `loadPanelDemo` loader) and is
   not an entry of `PANEL_SURFACES`; the surface renders the state word, the story's `id`, `title`,
   derived component name and derived variant name or `no-variant-in-id`, every variant row in the
   index's own order, the variant count and `no-declared-args`; an absence answer renders
   `storybook-absent` with `no-storybook-preview-global`, `index-unreadable` with
   `story-index-unreadable` or `reading-not-taken` and never the other absence's word, and
   `story-not-in-index` with reason `story-not-in-index` and no story field, variant row or count
   (including zero stories, a missing or non-string id, an id equal only to a title or differing only
   in case), never an empty explanation or count 0; two entries sharing the requested id explain the
   first in index order and list both among the variants (E11, E12, E13).
3. The surface's sample explanation is the shipped join's own answer over the recorded M075 fixture
   index (`research/raw/m075-storybook-preview.json`, `fixture.storyIndex`), re-derived node-side by
   `apps/angular-ai-devtools/src/app/story-explain.component.spec.ts` evaluating
   `extension/story-explain.js` from its committed text and held to the component's constant field
   for field — `storybook-fixture--default` with variant count 2, the two rows `default` then
   `labeled`, and `no-declared-args`; a mutant dropping one variant row, changing the count or
   replacing the absence with an empty list reddens naming what it dropped or changed (E13, E14).
4. The held-out edges E15 and E17 are proved in
   `apps/angular-ai-devtools/src/app/story-explain.component.spec.ts`: running `extension/story-explain.js`
   twice over the same story index answer and story id answers deep-equal values with no byte of
   either input moved (E15); and the join's committed text is scanned for DOM access, page globals,
   URL patterns, clock reads, network calls and any third record while the view's and component's
   committed text is scanned for page, record and global reads, with an in-memory mutant adding a
   DOM, URL, network or global read reddening naming the token it added and an empty search space
   refused by name (E17).
5. SC5 lands as the explicit panel-local Prompt API request: the surface renders one request
   affordance `data-testid="explain"` and makes no call on load, render, route entry or any automatic
   path; on the request it hands the panel's own `ExtensionPromptService.explainFacts` exactly the
   short fact list shaped from the answer's own fields (the story's `id`, `title`, component and
   variant name or `no-variant-in-id`, each variant row's `id` and variant name, the variant count
   and `no-declared-args`) and nothing else — no page data, no record and no user data beyond it — and
   renders the answer when one arrives; with no `LanguageModel` in the panel (substituted service
   unavailable) it makes no call, states the capability absence and invents no answer; an
   absence-state answer offers no request and makes no call; the component spec substitutes
   `ExtensionPromptService` the way the explainer specs do and a mutant calling the model without a
   request, sending a value outside the fact list or rendering an answer when no call was made
   reddens naming it (E18, E19, E20, N7).
6. Every pin that enumerates the route table moves in this landing: `story-explain` is named in
   `apps/angular-ai-devtools/src/app/app.spec.ts`, `page-picker.component.spec.ts` and
   `chat-entry.component.spec.ts`; the written-route pin in `scripts/panel-copy.test.mjs` reads 10;
   `research/raw/m061-surface.json` is re-derived by its own armed writer at this head with counts 40
   surfaces, 40 loader keys and 50 ordered paths and the 204 digest rows and copy-record counts
   unchanged, a second armed run moves no byte, and `scripts/copy-check.test.mjs` and
   `scripts/panel-copy.test.mjs` are green unarmed; `MILESTONE_BUDGET_MOVE` in
   `scripts/panel-bundle-budget.test.mjs` names `M077`, states M077's measured share and the measured
   byte total with the eager file that moved, keeps the 535.44 kB baseline and the 520kb/1mb budget,
   and `scripts/panel-bundle-budget.test.mjs` and `scripts/image-budget.test.mjs` are green on the
   fresh build; and `research/raw/m077-story-explain-inputs.json` is re-derived by its own armed
   writer with `scripts/story-explain-inputs.test.mjs`'s fixed readings updated.
7. The Verify rebuilds the panel, re-derives the surface census and the measurement record, runs the
   route, copy, component and budget suites, runs `npx nx run angular-ai-devtools:test`, restores
   `extension/panel/index.html`, runs `npm run check` and runs `npx prettier --check` on every touched
   file; the Log records the moved counts, the census bytes and sha256 before and after, the budget
   reading after the rebuild, and that the tracked panel entry was restored.

## Verify

```bash
node scripts/ensure-sidecar-deps.mjs && npx nx run angular-ai-devtools:build-extension && M061_CAPTURE=1 M077_CAPTURE=1 node --experimental-strip-types --test scripts/copy-check.test.mjs scripts/story-explain-inputs.test.mjs scripts/panel-copy.test.mjs scripts/panel-routes.test.mjs scripts/panel-bundle-budget.test.mjs scripts/image-budget.test.mjs scripts/component-search.test.mjs && npx nx run angular-ai-devtools:test && git checkout -- extension/panel/index.html && npm run check && npx prettier --check apps/angular-ai-devtools/src/app/story-explain.component.ts apps/angular-ai-devtools/src/app/story-explain.component.spec.ts src/panel/story-explain-view.ts apps/angular-ai-devtools/src/app/app.routes.ts apps/angular-ai-devtools/src/app/app.spec.ts apps/angular-ai-devtools/src/app/page-picker.component.spec.ts apps/angular-ai-devtools/src/app/chat-entry.component.spec.ts scripts/panel-copy.test.mjs scripts/panel-bundle-budget.test.mjs scripts/story-explain-inputs.test.mjs research/raw/m061-surface.json research/raw/m077-story-explain-inputs.json
```

## Log

- pending — sliced by the planner at M077's plan gate. This Log records the moved surface, loader key, written-route and ordered path counts, the copy census readings before and after, the armed commands that re-derived the surface census and the measurement record, the declared budget move with its measured byte total, and the restore of the tracked panel entry.
- 2026-12-16: task reset to pending — the declared story-gap-inputs suite owns research/raw/m076-story-gap-inputs.json and T003 moved its measured orderedPaths 49 to 50, so the record is re-derived by its own armed writer and declared here
- T003 landed. Moved counts at this head: panel surfaces 40 -> 40, loader keys 40 -> 40, written route literals 9 -> 10 (the tenth written lazy route `story-explain`, its own `loadComponent` installing `story-explain.component.ts` after `image-budget` and before the `...PANEL_SURFACES.map` spread, with its five lines paid for out of the picker note and the spread note so app.routes.ts:14-15, 113 and 144-148 keep their numbers), ordered paths 49 -> 50, digest rows 204 -> 204, copy-record surfaces 31 -> 31 and copy-record sentences compared 213 -> 213; no `panel-*.ts` surface was added, so the copy-record walk and the digest did not move. `research/raw/m061-surface.json` was re-derived by its own armed writer (`M061_CAPTURE=1 node --test scripts/copy-check.test.mjs`): 64036 B sha256 `e5d47301792e8008156b899ec8e32aa7769a6490b452922f99d46ae538a4cd9b` before, 66497 B sha256 `cfed1c563fbc7d7210df83c3467a1ae83be85887701f642ffb2279426bcc577c` after, counts 40 surfaces / 40 loader keys / 50 ordered paths with 204 digest rows and 31 copy-record surfaces with 213 sentences, and a second armed run moved no byte. `research/raw/m077-story-explain-inputs.json` was re-derived by its own armed writer (`M077_CAPTURE=1 node --test scripts/story-explain-inputs.test.mjs`): 5482 B sha256 `8283b0ed1bc342b7582a66180c7d33612fca1b7c7a848f5f40c18274c230772e` before, 5486 B sha256 `fa59cedf8fc38bbbc45803b628c558dad757594704742438ad2655a6c94369af` after (recorded counts 40 surfaces, 40 loader keys, 10 written routes, 50 ordered paths, bundle milestone M077 with 68.41 kB declared move and 603.85 kB ceiling, story-explain grep exit 0 with 140 matches), and a second armed run moved no byte. The M076 fixture-pair record `research/raw/m076-story-gap-inputs.json` was re-derived by its own armed writer (`M076_CAPTURE=1 node --test scripts/story-gap-inputs.test.mjs`) because the declared story-gap-inputs suite measures ordered paths and the grep reading: 3823 B sha256 `c2b74133799bcac888fb9779b73f0f9e34c5a5c8ddac4eeef3f3b5bf1ee978e4` before, 3824 B sha256 `e3be73e489f4539cb0707689f69f82d916d728bf19412e360b292dd629314843` after (orderedPaths 49 -> 50), and a second armed run moved no byte; `scripts/story-gap-inputs.test.mjs`'s fixed grep reading was updated 268 -> 269. The budget move is declared rather than widened: `MILESTONE_BUDGET_MOVE` names M077 at a cumulative 68.41 kB (M077's 0.11 kB share over the prior 68.30 kB cumulative move) over the unchanged 535.44 kB baseline, so the ceiling is 603.85 kB (603,850 B) while `PRE_MILESTONE_INITIAL_KB` stays 535.44 kB and `EXPECTED_INITIAL_BUDGET` stays 520kb/1mb; after a plain `npx nx run angular-ai-devtools:build-extension` the measured eager initial total was 603,843 B (603.84 kB) over 10 eager files, with `extension/panel/main.js` growing 104 B (160,720 B -> 160,824 B). `extension/panel/index.html` was restored afterwards with `git checkout -- extension/panel/index.html` and is not committed. The new `story-explain.component.spec.ts` declares 12 tests (490 tests pass across 44 Angular spec files) and the node record/copy/budget/route/component suites ran 104 tests with 0 failures in the Verify; in-memory and on-disk mutants reddened by name (a view sentence at panel-copy and the component spec, a sample variant count 2 -> 3 at the component spec, a record orderedPaths 50 -> 49 at the story-explain-inputs suite, and a removed `story-explain` route at the app/chat-entry/page-picker/panel-demo/story-explain specs and panel-copy/panel-routes) and every mutated file was restored byte-identically (view sha256 `83106917d9af5f0d6b1cc69cbfc303f6fa4011d646a323d19eb41ed35e7e2c33`, component sha256 `6e777c6423deff5a86792eb14e2f15f5ac55de58ea639f9838fd8874b832edef`, m077 record sha256 `fa59cedf8fc38bbbc45803b628c558dad757594704742438ad2655a6c94369af`, app.routes.ts sha256 `cea8fc004ce547bf842eaab3eb697328b6d0a4a92a9eb27f35194b540731f2b9`). The Verify exited 0 (build-extension, the seven node suites, the Angular suite, `git checkout -- extension/panel/index.html`, `npm run check`, and `npx prettier --check` on every touched file all green), ready.
- Landed paths: `apps/angular-ai-devtools/src/app/app.routes.ts`, `apps/angular-ai-devtools/src/app/app.spec.ts`, `apps/angular-ai-devtools/src/app/chat-entry.component.spec.ts`, `apps/angular-ai-devtools/src/app/page-picker.component.spec.ts`, `apps/angular-ai-devtools/src/app/panel-demo.spec.ts`, `apps/angular-ai-devtools/src/app/story-explain.component.spec.ts`, `apps/angular-ai-devtools/src/app/story-explain.component.ts`, `research/raw/m061-surface.json`, `research/raw/m076-story-gap-inputs.json`, `research/raw/m077-story-explain-inputs.json`, `scripts/gate-integrity.test.mjs`, `scripts/panel-bundle-budget.test.mjs`, `scripts/panel-copy.test.mjs`, `scripts/story-explain-inputs.test.mjs`, `scripts/story-gap-inputs.test.mjs`, `src/panel/story-explain-view.ts` — each is read from this tree, ready.
