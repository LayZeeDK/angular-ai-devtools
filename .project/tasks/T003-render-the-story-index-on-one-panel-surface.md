---
id: T003
title: Render the story index on one panel surface and move every pin with it
wave: 2
status: in-progress
deps: [T002]
agent: build_T003
base: 4fcc6164ea62075d9fb89abcfa743bdf63c835b1
worktree: D:\projects\sandbox\angular-ai-devtools
task_branch: null
files:
  - apps/angular-ai-devtools-extension-e2e/src/extension.spec.ts
  - apps/angular-ai-devtools/src/app/app.routes.ts
  - apps/angular-ai-devtools/src/app/app.spec.ts
  - apps/angular-ai-devtools/src/app/chat-entry.component.spec.ts
  - apps/angular-ai-devtools/src/app/page-picker.component.spec.ts
  - apps/angular-ai-devtools/src/app/panel-demo.spec.ts
  - apps/angular-ai-devtools/src/app/panel-demo.ts
  - apps/angular-ai-devtools/src/app/panel-guard-phase.spec.ts
  - apps/angular-ai-devtools/src/app/panel-outlet.spec.ts
  - apps/angular-ai-devtools/src/app/panel-story-index.ts
  - extension/panel/index.html
  - extension/storybook-index.js
  - research/raw/m055-record-shapes.json
  - research/raw/m061-surface.json
  - research/raw/m074-extension-probe.json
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
  - scripts/locale-correctness-shapes.test.mjs
  - scripts/m067-verdict-claims.test.mjs
  - scripts/m068-verdict-claims.test.mjs
  - scripts/m069-verdict-claims.test.mjs
  - scripts/m072-verdict-claims.test.mjs
  - scripts/m073-verdict-claims.test.mjs
  - scripts/m074-verdict-claims.test.mjs
  - scripts/navigation-blocking.test.mjs
  - scripts/outlet-record-shapes.test.mjs
  - scripts/outlet-verdict-claims.test.mjs
  - scripts/panel-confirm-gate.test.mjs
  - scripts/panel-copy.test.mjs
  - scripts/panel-routes.test.mjs
  - scripts/recordings-manifest.test.mjs
  - scripts/teardown-leak-shapes.test.mjs
  - scripts/teardown-leak.test.mjs
  - scripts/token-baseline.test.mjs
  - scripts/tutor-answer.test.mjs
  - scripts/tutor-record-shapes.test.mjs
  - scripts/tutor-signals-shapes.test.mjs
  - tests/held-out/fixture-explainers-unchanged.test.mjs
---

# T003 — Render the story index on one panel surface and move every pin with it

## Context

A panel surface in this repository is one route plus one display module plus one demo fact held to a
pure join, and all 38 existing surfaces have that shape (INTENT C5).
`apps/angular-ai-devtools/src/app/app.routes.ts:20-112` declares the 38 `PANEL_SURFACES` names and
`:144-148` spreads them into `appRoutes` through the one shared `loadPanelDemo` loader;
`apps/angular-ai-devtools/src/app/panel-demo.ts:35-77` declares the 38 `LOADERS` keys and `:79` the
`FACTS` map; `scripts/panel-routes.test.mjs:17-56` pins every surface name and its position;
`apps/angular-ai-devtools/src/app/app.spec.ts`, `page-picker.component.spec.ts` and
`chat-entry.component.spec.ts` each enumerate the surface list; and `scripts/component-search.test.mjs`
re-reads the `appRoutes` declaration line in `apps/angular-ai-devtools/src/app/app.routes.ts`.

`apps/angular-ai-devtools/src/app/panel-head-state.ts` is the newest pane and the shape to copy: a
display module with no runtime imports (`:88-92` states the rule) that renders the join's answer and
writes no sentence of its own, so a suite can execute it under node's type stripping and the copy
digest gains no row. The census that pays for adding one surface is
`research/raw/m061-surface.json`, written by `scripts/copy-check.test.mjs` under `M061_CAPTURE=1`:
it pins 38 surfaces, 38 loader keys, 47 ordered paths and 204 digest rows (`:18`, `:779`), and
`scripts/panel-copy.test.mjs:56` holds the same record beside `scripts/copy-check.test.mjs:754`.

The join this pane renders is `extension/storybook-index.js`, published by T002, and the fixture the
demo fact is the join's own answer over is the story index T001 recorded verbatim in the probe record
research/raw/m075-storybook-preview.json. The DevTools panel is not driven and no assertion here
claims it: `apps/angular-ai-devtools-extension-e2e/src/devtools-limit.ts:8-9` states that limit and
`apps/angular-ai-devtools/src/app/page-reads.ts:91-92` states that the panel has no page-request
transport.

## Approach

- Write `apps/angular-ai-devtools/src/app/panel-story-index.ts` in the shape of
  `apps/angular-ai-devtools/src/app/panel-head-state.ts`: no runtime imports, no global CSS, one
  exported renderer that takes the join's answer and returns the surface the demo renders, a
  `STATES` list and a `LABELS` table enumerated once, and no sentence of its own beyond its labels.
  It writes no string the answer did not carry, so the copy digest gains no row.
- The pane renders the four states and nothing else: the `index` answer prints the named source
  `window.__STORYBOOK_PREVIEW__`, the count the index itself states, and one row per story carrying
  that story's own id and title in the index's own order — never a row merged by title, never a row
  dropped, and never an id or a title the index did not carry; a zero-story index prints the same
  index answer with count 0 and no story row; the `storybook-absent` answer prints its one reason
  word verbatim with no story row, no count and no remedy; the `index-unreadable` answer prints its
  own reason word and never the non-Storybook word and never an empty list (E8, E9, E10).
- Add the `story-index` name to `PANEL_SURFACES` in `apps/angular-ai-devtools/src/app/app.routes.ts`
  and pay for its lines out of the note above the list, the way M068's `head-state` did, so every
  line an earlier record cites keeps its number; add `'story-index'` to `LOADERS` and its sample fact
  to `FACTS` in `apps/angular-ai-devtools/src/app/panel-demo.ts`, paying for the loader line by
  folding one line of an earlier note so every cited line from the loader resolution down keeps its
  number.
- The sample fact is the shipped join's own answer over the recorded fixture: T001's record holds
  the fixture page's story index verbatim, and `apps/angular-ai-devtools/src/app/panel-demo.spec.ts`
  re-reads that record, evaluates `extension/storybook-index.js` from its committed text and holds
  the fact field for field — the count being the index's own length, the rows the index's own rows in
  order — rather than a fact typed for the pane. The spec also holds the produced count against the
  index's own length so a fact fabricating a count reddens naming the number it reported.
- Move every pin in the same landing: the surface row in `scripts/panel-routes.test.mjs`, the surface
  list and lazy path pins in `apps/angular-ai-devtools/src/app/app.spec.ts`,
  `page-picker.component.spec.ts` and `chat-entry.component.spec.ts`, and the surface census in
  `research/raw/m061-surface.json` re-derived by its own armed writer
  (`M061_CAPTURE=1 node --test scripts/copy-check.test.mjs`) — 39 surfaces, 39 loader keys and 48
  ordered paths, with 204 digest rows and the sentence counts unchanged because this pane declares
  no sentence. A second armed run must move no byte and the unarmed run of `scripts/copy-check.test.mjs`
  and `scripts/panel-copy.test.mjs` must be green.
- Do not widen the initial-bundle budget (`apps/angular-ai-devtools/project.json:89-98`), do not
  install anything, do not edit `extension/storybook-index.js` and do not touch a record under
  `research/raw/` other than the surface census this landing stales.

- Every suite the pinned-file closure names on a file this task changes is declared here and
  re-run where its assertion moves, so a landing cannot red a suite it did not declare; no earlier
  assertion is weakened and no expected count is loosened.

## Interface contract

Byte-identical across the tasks that share it:

```js
// extension/storybook-index.js — the only reader of a page's Storybook story index
function storybookIndex(reading) {
  return { state, source, count, stories, reason, observed }
}
```

`state` is one of `index`, `storybook-absent` or `index-unreadable`; `source` is the one documented
global's own name in the `index` state and null otherwise; `count` is the number of entries the index
carries and null where no index was read; `stories` is the index's own rows in its own order, each
`{ id, title }` copied verbatim, and empty only in the `index` state with a zero-story index;
`reason` is null exactly in the `index` state and one of the closed reason words below otherwise;
`observed` quotes the reading the join was given and adds nothing.

Reason words, closed set: `no-storybook-preview-global` for a page whose main frame carries no
`window.__STORYBOOK_PREVIEW__`; `story-index-unreadable` for a page whose global carries no readable
story index; `reading-not-taken` for a reading the join was not given.

The MAIN-world script announces the answer on `window` as the CustomEvent `angular-ai:storybook-index`
carrying the answer as its `detail`, and the isolated relay forwards that payload verbatim to the
background as a runtime message of the same type.

## Intent coverage

- SC2

## Acceptance criteria

1. `apps/angular-ai-devtools/src/app/panel-story-index.ts` imports nothing at runtime, declares no
   global CSS and writes no sentence of its own: its whole copy is a label table, so
   `research/raw/m048-surface-copy.json` gains no sentence and `extension/copy-digest.json` gains no
   row; a mutant adding a sentence reddens the copy suite naming the string and the surface.
2. SC2 lands as this one surface: the `story-index` route is declared in `PANEL_SURFACES` and
   installed by the shared loader in `apps/angular-ai-devtools/src/app/panel-demo.ts`, and the pane
   renders the absence's own reason word verbatim with no story row, no count and no remedy for a
   page carrying no global, and the index-unreadable word for a global carrying no readable index,
   never the non-Storybook word and never an empty story list (E8, E9, E10, N3, N6).
3. The `index` answer renders the named source `window.__STORYBOOK_PREVIEW__`, the count the index
   itself states and one row per story carrying that story's own id and title in the index's own
   order; a zero-story index renders the index answer with count 0 and no story row, and never the
   non-Storybook absence.
4. The sample fact in `apps/angular-ai-devtools/src/app/panel-demo.ts` is the shipped join's own
   answer over the story index recorded in `research/raw/m075-storybook-preview.json`,
   `apps/angular-ai-devtools/src/app/panel-demo.spec.ts` re-derives it by evaluating
   `extension/storybook-index.js` from its committed text, and a mutant that fabricates the count
   reddens naming the number it reported against the index's own length.
5. Every pin that enumerates the surface list or the route table moves in this landing:
   `scripts/panel-routes.test.mjs`, `apps/angular-ai-devtools/src/app/app.spec.ts`,
   `page-picker.component.spec.ts` and `chat-entry.component.spec.ts` all name `story-index`, and a
   mutant that drops it from `PANEL_SURFACES` reddens naming the surface it could not find.
6. `research/raw/m061-surface.json` is re-derived by its own armed writer at this head — the counts
   read 39 surfaces, 39 loader keys and 48 ordered paths with the digest row count and the sentence
   counts unchanged — a second armed run moves no byte, and `scripts/copy-check.test.mjs` and
   `scripts/panel-copy.test.mjs` are green unarmed.
7. The Verify re-derives the surface census, runs the route and copy suites, runs
   `npx nx run angular-ai-devtools:test`, runs `npm run check` and runs `npx prettier --check` on every
   touched file; the Log records the moved counts and the bundle reading after the rebuild.

## Verify

```bash
node scripts/ensure-sidecar-deps.mjs && M061_CAPTURE=1 node --test scripts/copy-check.test.mjs scripts/panel-routes.test.mjs scripts/panel-copy.test.mjs && npx nx run angular-ai-devtools:test && npm run check && npx prettier --check apps/angular-ai-devtools/src/app/panel-story-index.ts apps/angular-ai-devtools/src/app/app.routes.ts apps/angular-ai-devtools/src/app/panel-demo.ts apps/angular-ai-devtools/src/app/panel-demo.spec.ts apps/angular-ai-devtools/src/app/app.spec.ts apps/angular-ai-devtools/src/app/page-picker.component.spec.ts apps/angular-ai-devtools/src/app/chat-entry.component.spec.ts scripts/panel-routes.test.mjs scripts/copy-check.test.mjs scripts/panel-copy.test.mjs research/raw/m061-surface.json
```

## Log

- pending — sliced by the planner at M075's plan gate. This Log records the moved surface, loader key and ordered path counts, the copy census readings before and after, the armed command that re-derived `research/raw/m061-surface.json`, and the bundle reading after the rebuild.
