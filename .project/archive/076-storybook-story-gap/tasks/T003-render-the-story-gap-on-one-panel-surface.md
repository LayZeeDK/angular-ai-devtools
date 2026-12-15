---
id: T003
title: Render the story gap on one panel surface, move every pin and declare the budget move
wave: 3
status: done
deps: [T002]
agent: build_T003
base: de05084d5954516c984ca2068576dc7b5fe9a555
worktree: null
task_branch: null
files:
  - apps/angular-ai-devtools-extension-e2e/src/extension-proof.spec.ts
  - apps/angular-ai-devtools-extension-e2e/src/extension.spec.ts
  - apps/angular-ai-devtools/src/app/app.routes.ts
  - apps/angular-ai-devtools/src/app/app.spec.ts
  - apps/angular-ai-devtools/src/app/chat-entry.component.spec.ts
  - apps/angular-ai-devtools/src/app/page-picker.component.spec.ts
  - apps/angular-ai-devtools/src/app/panel-demo.spec.ts
  - apps/angular-ai-devtools/src/app/panel-demo.ts
  - apps/angular-ai-devtools/src/app/panel-guard-phase.spec.ts
  - apps/angular-ai-devtools/src/app/panel-outlet.spec.ts
  - apps/angular-ai-devtools/src/app/panel-story-gap.ts
  - extension/panel/index.html
  - extension/story-gap.js
  - research/raw/m061-surface.json
  - scripts/chunk-failure-claims.test.mjs
  - scripts/chunk-failure-copy.test.mjs
  - scripts/component-search.test.mjs
  - scripts/copy-check.test.mjs
  - scripts/ds-tokens.test.mjs
  - scripts/extension-playwright-assertions.test.mjs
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
  - scripts/navigation-blocking.test.mjs
  - scripts/nx-config-policy.test.mjs
  - scripts/outlet-record-shapes.test.mjs
  - scripts/outlet-verdict-claims.test.mjs
  - scripts/panel-bundle-budget.test.mjs
  - scripts/panel-confirm-gate.test.mjs
  - scripts/panel-copy.test.mjs
  - scripts/panel-routes.test.mjs
  - scripts/panel-styles.test.mjs
  - scripts/recordings-manifest.test.mjs
  - scripts/storybook-mutants.test.mjs
  - scripts/teardown-leak-shapes.test.mjs
  - scripts/teardown-leak.test.mjs
  - scripts/token-baseline.test.mjs
  - scripts/tutor-answer.test.mjs
  - scripts/tutor-record-shapes.test.mjs
  - scripts/tutor-signals-shapes.test.mjs
  - tests/held-out/fixture-explainers-unchanged.test.mjs
  - scripts/story-gap-inputs.test.mjs
  - research/raw/m076-story-gap-inputs.json
---

# T003 — Render the story gap on one panel surface, move every pin and declare the budget move

## Context

A panel surface in this repository is one route plus one display module plus one demo fact held to a
pure join, and all 39 existing surfaces have that shape (INTENT C5, C6).
`apps/angular-ai-devtools/src/app/app.routes.ts:18-112` declares the 39 `PANEL_SURFACES` names and
`:144-148` spreads them into `appRoutes` through the one shared `loadPanelDemo` loader;
`apps/angular-ai-devtools/src/app/panel-demo.ts:35-77` declares the 39 `LOADERS` keys, `:80` the
`FACTS` map and `:1437` M075's `story-index` fact; `scripts/panel-routes.test.mjs:17-56` pins every
surface name and its position and `:706` the loader export pins; `apps/angular-ai-devtools/src/app/app.spec.ts:108`,
`page-picker.component.spec.ts:541`, `chat-entry.component.spec.ts:720` and
`panel-demo.spec.ts:3109` each enumerate the surface list; and
`apps/angular-ai-devtools/src/app/panel-story-index.ts` is the newest pane and the shape to copy: a
display module with no runtime imports and no global CSS that renders the join's answer and writes no
sentence of its own, so the copy digest gains no row. The census that pays for adding one surface is
`research/raw/m061-surface.json`, written by `scripts/copy-check.test.mjs` under `M061_CAPTURE=1`: it
pins 39 surfaces, 39 loader keys, 48 ordered paths, 204 digest rows and 0 pane sentences.

The join this pane renders is `extension/story-gap.js`, published by T002, whose full contract T002,
this task and T004 share byte-identically. The fixture pair the demo fact is the join's own answer
over is the record T001 publishes, which holds the recorded M075 story index
(`research/raw/m075-storybook-preview.json`, `fixture.storyIndex`) beside a recorded component record
carrying the names `app-counter` and `app`. The DevTools panel is not driven
and no assertion here claims it: `apps/angular-ai-devtools-extension-e2e/src/devtools-limit.ts:8-9`
states that limit and `apps/angular-ai-devtools/src/app/page-reads.ts:91-92` states that the panel has
no page-request transport.

The panel initial bundle is a declared move at `scripts/panel-bundle-budget.test.mjs:110-134`:
`MILESTONE_BUDGET_MOVE` names M075 with the cumulative 68.29 kB over the 535.44 kB baseline, a
603.73 kB ceiling and the measured 603,727 B after M075's 14-byte `story-index` route name, and
`scripts/image-budget.test.mjs` imports the same constant. The new `story-gap` route name sits in the
same eager table, so it adds bytes and must be declared the same way — never a silent raise.

## Approach

- Write `apps/angular-ai-devtools/src/app/panel-story-gap.ts` in the shape of
  `apps/angular-ai-devtools/src/app/panel-story-index.ts`: no runtime imports, no global CSS, one
  exported renderer that takes the join's answer and returns the surface the demo renders, a `STATES`
  list and a `LABELS` table enumerated once, and no sentence of its own beyond its labels. Every line
  it writes is a label from its table and a value the answer carries: a gap row carries only the
  component `name` or the story `id`, and a named absence carries only its reason word — no remedy,
  no suggested story, no scaffolded file, no generated file, no cause, no template and no command
  (N3, SC3). It reads no page, record or global, and writes nothing the answer did not carry.
- The pane renders five states and nothing else: `gap` prints the uncovered component rows under one
  label and the unknown-component story rows under another, each verbatim in the answer's own order;
  `covered` prints its state word with no row of either kind and never an absence; `storybook-absent`
  prints its state word and `no-storybook-preview-global` verbatim with no row; `index-unreadable`
  prints its state word and its own reason word (`story-index-unreadable` or `reading-not-taken`) and
  never `no-storybook-preview-global` and never an empty list; `record-unreadable` prints its state
  word and its own closed reason word with no row of either kind (E5, E14, E15, E16, E17, E18).
- Add the `story-gap` name to `PANEL_SURFACES` in `apps/angular-ai-devtools/src/app/app.routes.ts`
  beside `story-index` and pay for its lines out of the note above the list, the way M075 paid for
  `story-index`, so every line an earlier record cites keeps its number; add `'story-gap'` to
  `LOADERS` and its sample fact to `FACTS` in `apps/angular-ai-devtools/src/app/panel-demo.ts`,
  paying for the loader line and the fact key by folding one line of an earlier note so every cited
  line from the loader resolution down keeps its number, the fact placed after the component the way
  M075's `story-index` fact is.
- The sample fact is the shipped join's own answer over the recorded fixture pair T001 published:
  `apps/angular-ai-devtools/src/app/panel-demo.spec.ts` re-reads
  `research/raw/m076-story-gap-inputs.json` (which holds the recorded index and the recorded
  component record), evaluates `extension/story-gap.js` from its committed text and holds the fact
  field for field, carrying at least one component with no story and at least one story naming an
  unknown component (SC4). The same spec proves the join's idempotency — running the join twice over
  the same recorded pair answers deep-equal values and moves no byte of either input (held-out E19) —
  and that the join's committed text contains no DOM access, page global, URL pattern or network
  call while the pane reads no page, record or global, with an in-memory mutant adding a DOM, URL or
  network read reddening naming it (held-out E21). It also holds each absence, zero and covered case
  through the join from its committed text (E5, E14, E15, E16, E17, E18, E20).
- Move every pin in the same landing: the surface row and loader export pins in
  `scripts/panel-routes.test.mjs`, the surface list and lazy path pins in
  `apps/angular-ai-devtools/src/app/app.spec.ts`, `page-picker.component.spec.ts`,
  `chat-entry.component.spec.ts` and `panel-demo.spec.ts`, the `appRoutes` declaration pin in
  `scripts/component-search.test.mjs`, and the surface census in `research/raw/m061-surface.json`
  re-derived by its own armed writer (`M061_CAPTURE=1 node --test scripts/copy-check.test.mjs`) — 40
  surfaces, 40 loader keys and 49 ordered paths, with the 204 digest rows and the sentence counts
  unchanged because this pane declares no sentence. A second armed run must move no byte and the
  unarmed runs of `scripts/copy-check.test.mjs` and `scripts/panel-copy.test.mjs` must be green.
- Declare the bundle move rather than widen the budget: build the extension with a plain
  `npx nx run angular-ai-devtools:build-extension`, read the fresh eager-file byte total from
  `extension/panel`, and update `MILESTONE_BUDGET_MOVE` in `scripts/panel-bundle-budget.test.mjs` to
  name `M076`, carry the cumulative cost with both M075's share and M076's measured share stated in
  the reason, and state the measured byte total and the eager file that moved — keeping
  `PRE_MILESTONE_INITIAL_KB` at 535.44, `EXPECTED_INITIAL_BUDGET` at 520kb/1mb and
  `MILESTONE_INITIAL_KB` derived as baseline plus declared cost, so
  `scripts/panel-bundle-budget.test.mjs` and `scripts/image-budget.test.mjs` are green on the fresh
  build. Do not widen `apps/angular-ai-devtools/project.json`.
- Restore `extension/panel/index.html` with `git checkout -- extension/panel/index.html` after the
  build and say so in the Log; do not install anything, do not edit `extension/story-gap.js` and do
  not touch a record under `research/raw/` other than the surface census this landing stales.

- Every suite the pinned-file closure names on a file this task changes is declared here and re-run
  where its assertion moves, so a landing cannot red a suite it did not declare; no earlier assertion
  is weakened and no expected count is loosened.
- Re-derive the fixture-pair record with its declared armed writer
  (`M076_CAPTURE=1 node --test scripts/story-gap-inputs.test.mjs`) before touching the suite: the
  recorded pre-join absence measurement (`storyGap.exitCode` 1, 0 grep matches) was taken before
  `extension/story-gap.js` carried the join, so it is historical and changes once the join exists;
  update the suite's fixed readings to match the re-derived record without weakening what the suite
  asserts about the record's other readings.

## Interface contract

Byte-identical across the tasks that share it:

```js
// extension/story-gap.js — the pure story-gap join over the panel's component record and M075's story index answer
function storyGap(storyIndexAnswer, componentRecord) {
  return { state, uncovered, unknown, reason, observed };
}
```

`state` is one of `gap`, `covered`, `storybook-absent`, `index-unreadable` or `record-unreadable`: `gap` and `covered` answer a readable pair — the story index answer is M075's `index` state with string `id` rows and the component record's `source` is `{ state: 'read' }` with every entry carrying a usable string `name` — with `gap` when `uncovered` or `unknown` holds at least one row and `covered` when both are empty; the other three states are the named absences.

`uncovered` is the component `name` strings the record carries that no story's derived component name equals, one row per distinct name at its first occurrence in the record's own order, and `null` in every absence state.

`unknown` is the story `id` strings whose derived component name equals no component `name` the record carries, one row per index entry in the index's own order, and `null` in every absence state.

The join key is derived, never assumed: a story's derived component name is the leading segment of its `id` before the first `--` (the whole `id` where it carries no `--`), compared code-point for code-point with a component's `name`, with no trimming, case-folding, Unicode normalisation, substring matching or title matching.

`reason` is `null` exactly in the `gap` and `covered` states and one of the closed reason words below otherwise.

Reason words, closed set: `no-storybook-preview-global` for a story index answer in M075's `storybook-absent` state; `story-index-unreadable` for a story index answer in M075's `index-unreadable` state; `reading-not-taken` where the join was given no readable story index answer, including a state or shape outside M075's closed set; `agent-not-installed`, `no-profiler`, `enumerate-without-getter`, `unreadable-source` and `unreadable-record` for an unreadable component record, with `unreadable-record` also where an entry carries no usable `name`. Where both inputs are unreadable, the story index absence is answered first.

`observed` quotes the two inputs the join was handed and adds nothing.

The join reads only the two inputs it is handed — no DOM, no page global, no URL, no network and no third record — and is published on the global object of whatever world loaded it as `globalThis.angularAiStoryGap` and `globalThis.storyGap`.

## Intent coverage

- SC4

## Acceptance criteria

1. `apps/angular-ai-devtools/src/app/panel-story-gap.ts` imports nothing at runtime, declares no
   global CSS and writes no sentence of its own: its whole copy is a label table, so
   `extension/copy-digest.json` gains no row and the copy record gains no sentence; a mutant adding a
   sentence literal to an in-memory copy reddens the copy pin naming the string and the surface; the
   pane reads no page, record or global and names no remedy, suggested story, scaffolded file or
   generated file.
2. SC4 lands as this one surface: the `story-gap` route is declared in `PANEL_SURFACES` and installed
   by the shared loader in `apps/angular-ai-devtools/src/app/panel-demo.ts`, and the pane renders
   `gap` with both gap kinds apart and verbatim (each uncovered component `name` once per distinct
   name in the record's own order, each unknown-component story `id` once per index entry in the
   index's own order), `covered` with both lists empty and never an absence, `storybook-absent` with
   `no-storybook-preview-global`, `index-unreadable` with `story-index-unreadable` or
   `reading-not-taken`, and `record-unreadable` with its own closed reason word — each absence with
   no row of either kind and never an empty gap list (E14, E15, E16, E17, E18).
3. The sample fact in `apps/angular-ai-devtools/src/app/panel-demo.ts` is the shipped join's own
   answer over the recorded fixture pair `research/raw/m076-story-gap-inputs.json` (the recorded
   index beside the recorded component record), carrying at least one component with no story and at
   least one story naming an unknown component; `panel-demo.spec.ts` re-derives it by evaluating
   `extension/story-gap.js` from its committed text, and a mutant dropping one story id or one
   component name from an in-memory copy reddens naming what it dropped (E5, E18).
4. The join is idempotent over the recorded pair and reads only what it is handed, the held-out E19 and E21: `panel-demo.spec.ts` runs `extension/story-gap.js` twice over the same two recorded inputs
   and asserts the answers are deep-equal and no byte of either input moved, and scans the join's
   committed text for DOM access, page globals, URL patterns and network calls and the pane's
   committed text for page, record and global reads, an in-memory mutant adding a DOM, URL or network
   read reddening naming it (E19, E21, E20).
5. Every pin that enumerates the surface list or the route table moves in this landing:
   `scripts/panel-routes.test.mjs`, `apps/angular-ai-devtools/src/app/app.spec.ts`,
   `page-picker.component.spec.ts`, `chat-entry.component.spec.ts`, `panel-demo.spec.ts` and
   `scripts/component-search.test.mjs` all name `story-gap`, and a mutant that drops it from
   `PANEL_SURFACES` reddens naming the surface it could not find.
6. `research/raw/m061-surface.json` is re-derived by its own armed writer at this head — the counts
   read 40 surfaces, 40 loader keys and 49 ordered paths with the 204 digest rows and the sentence
   counts unchanged — a second armed run moves no byte, and `scripts/copy-check.test.mjs` and
   `scripts/panel-copy.test.mjs` are green unarmed; `MILESTONE_BUDGET_MOVE` in
   `scripts/panel-bundle-budget.test.mjs` names `M076`, states M076's measured share and the measured
   byte total with the eager file that moved, keeps the 535.44 kB baseline and the 520kb/1mb budget,
   and `scripts/panel-bundle-budget.test.mjs` and `scripts/image-budget.test.mjs` are green on the
   fresh build.
7. The Verify rebuilds the panel, re-derives the surface census, runs the route, copy, component and
   budget suites, runs `npx nx run angular-ai-devtools:test`, restores
   `extension/panel/index.html`, runs `npm run check` and runs `npx prettier --check` on every touched
   file; the Log records the moved counts, the census bytes and sha256 before and after, and the
   bundle reading after the rebuild.

## Verify

```bash
node scripts/ensure-sidecar-deps.mjs && npx nx run angular-ai-devtools:build-extension && M061_CAPTURE=1 node --experimental-strip-types --test scripts/copy-check.test.mjs scripts/panel-routes.test.mjs scripts/panel-copy.test.mjs scripts/panel-bundle-budget.test.mjs scripts/image-budget.test.mjs scripts/component-search.test.mjs && npx nx run angular-ai-devtools:test && git checkout -- extension/panel/index.html && npm run check && npx prettier --check apps/angular-ai-devtools/src/app/panel-story-gap.ts apps/angular-ai-devtools/src/app/app.routes.ts apps/angular-ai-devtools/src/app/panel-demo.ts apps/angular-ai-devtools/src/app/panel-demo.spec.ts apps/angular-ai-devtools/src/app/app.spec.ts apps/angular-ai-devtools/src/app/page-picker.component.spec.ts apps/angular-ai-devtools/src/app/chat-entry.component.spec.ts scripts/panel-routes.test.mjs scripts/copy-check.test.mjs scripts/panel-copy.test.mjs scripts/panel-bundle-budget.test.mjs scripts/image-budget.test.mjs scripts/component-search.test.mjs research/raw/m061-surface.json
```

## Log

- pending — sliced by the planner at M076's plan gate. This Log records the moved surface, loader key and ordered path counts, the copy census readings before and after, the armed command that re-derived the surface census, the declared budget move with its measured byte total, and the restore of the tracked panel entry.
- 2026-12-15: task reset to pending — T001 suite scripts/story-gap-inputs.test.mjs is red at HEAD because its fixture-pair record research/raw/m076-story-gap-inputs.json measured storyGap.exitCode 1 before extension/story-gap.js existed; T003 owns re-deriving that record with its armed writer, so both belong in T003 declared files
- 2026-12-15: task reset to pending — the fixture-pair record research/raw/m076-story-gap-inputs.json must be re-derived at this head by its armed writer M076_CAPTURE=1 node --test scripts/story-gap-inputs.test.mjs so T003 can update the suite to the re-derived readings
- 2026-12-15: M076 T003 landed the story-gap surface. Moved counts: panel surfaces 39 -> 40, loader keys 39 -> 40, ordered paths 48 -> 49; the 204 digest rows and the 0 pane sentences are unchanged, and the copy record still holds 31 surfaces and 213 sentences. The surface census research/raw/m061-surface.json was re-derived by its own armed writer (`M061_CAPTURE=1 node --test scripts/copy-check.test.mjs`): 61055 B sha256 5e6c80ab8ce60d56afc0f50aa50986e3b57751e7512737f77eab423dd3d77c0e before, 64036 B sha256 e5d47301792e8008156b899ec8e32aa7769a6490b452922f99d46ae538a4cd9b after, and a second armed run moved no byte. The fixture-pair record research/raw/m076-story-gap-inputs.json was re-derived by its armed writer (`M076_CAPTURE=1 node --test scripts/story-gap-inputs.test.mjs`) because its pre-join absence reading was historical: 3822 B sha256 7a5c98b37fbdae4e7fb668067b0655c47a3eb2fb4fd9f564a82ada6f9dcde51b before, 3823 B sha256 d71a693837b9a4429b89aa00be63de950888b5f2638950fad4fd26fb88c83a52 after (storyGap.exitCode 0, 112 matches at the historical capture.head), a second armed run moved no byte, and the suite fixed readings were updated to match without weakening the records other readings. After a plain `npx nx run angular-ai-devtools:build-extension` with MILESTONE_BUDGET_MOVE declared for M076 at a cumulative 68.30 kB (M075 share 0.01 kB + M076 share 0.01 kB, 535.44 kB baseline + 68.30 kB = 603.74 kB ceiling, keeping the 520kb/1mb budget), the eager initial total was 603,739 B (603.74 kB) over 9 eager files with extension/panel/main.js growing 12 B (160,708 B -> 160,720 B); extension/panel/index.html was restored afterwards with `git checkout -- extension/panel/index.html`. Every touched file passes `npx prettier --check`. ready.
- Landed paths: `apps/angular-ai-devtools-extension-e2e/src/extension-proof.spec.ts`, `apps/angular-ai-devtools-extension-e2e/src/extension.spec.ts`, `apps/angular-ai-devtools/src/app/app.routes.ts`, `apps/angular-ai-devtools/src/app/app.spec.ts`, `apps/angular-ai-devtools/src/app/chat-entry.component.spec.ts`, `apps/angular-ai-devtools/src/app/page-picker.component.spec.ts`, `apps/angular-ai-devtools/src/app/panel-demo.spec.ts`, `apps/angular-ai-devtools/src/app/panel-demo.ts`, `apps/angular-ai-devtools/src/app/panel-guard-phase.spec.ts`, `apps/angular-ai-devtools/src/app/panel-outlet.spec.ts`, `apps/angular-ai-devtools/src/app/panel-story-gap.ts`, `extension/panel/index.html`, `extension/story-gap.js`, `research/raw/m061-surface.json`, `scripts/chunk-failure-claims.test.mjs`, `scripts/chunk-failure-copy.test.mjs`, `scripts/component-search.test.mjs`, `scripts/copy-check.test.mjs`, `scripts/ds-tokens.test.mjs`, `scripts/extension-playwright-assertions.test.mjs`, `scripts/field-binder-record.test.mjs`, `scripts/gate-integrity-default-tasks.test.mjs`, `scripts/gate-integrity.test.mjs`, `scripts/guard-record-shapes.test.mjs`, `scripts/guard-verdict-claims.test.mjs`, `scripts/head-record.test.mjs`, `scripts/image-budget.test.mjs`, `scripts/locale-correctness-shapes.test.mjs`, `scripts/m067-verdict-claims.test.mjs`, `scripts/m068-verdict-claims.test.mjs`, `scripts/m069-verdict-claims.test.mjs`, `scripts/m072-verdict-claims.test.mjs`, `scripts/m073-verdict-claims.test.mjs`, `scripts/m074-verdict-claims.test.mjs`, `scripts/m075-verdict-claims.test.mjs`, `scripts/navigation-blocking.test.mjs`, `scripts/nx-config-policy.test.mjs`, `scripts/outlet-record-shapes.test.mjs`, `scripts/outlet-verdict-claims.test.mjs`, `scripts/panel-bundle-budget.test.mjs`, `scripts/panel-confirm-gate.test.mjs`, `scripts/panel-copy.test.mjs`, `scripts/panel-routes.test.mjs`, `scripts/panel-styles.test.mjs`, `scripts/recordings-manifest.test.mjs`, `scripts/storybook-mutants.test.mjs`, `scripts/teardown-leak-shapes.test.mjs`, `scripts/teardown-leak.test.mjs`, `scripts/token-baseline.test.mjs`, `scripts/tutor-answer.test.mjs`, `scripts/tutor-record-shapes.test.mjs`, `scripts/tutor-signals-shapes.test.mjs`, `tests/held-out/fixture-explainers-unchanged.test.mjs`, `scripts/story-gap-inputs.test.mjs`, `research/raw/m076-story-gap-inputs.json` — each is read from this tree, ready.
- 2026-12-15: task reset to pending — T003's declared files carried one mistyped duplicate path that exists nowhere at base and is not in this landing, so land refused the declaration as a phantom; the real extension-proof spec path stays declared and this resets the task so its files list can shrink through the sanctioned verb
