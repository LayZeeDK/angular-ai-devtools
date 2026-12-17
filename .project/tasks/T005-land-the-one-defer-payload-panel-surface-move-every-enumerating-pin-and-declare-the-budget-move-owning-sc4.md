---
id: T005
title: Land the one defer-payload panel surface, move every enumerating pin and declare the budget move, owning SC4
wave: 5
status: pending
deps: [T003, T004]
agent: null
base: null
worktree: null
task_branch: null
files:
  - apps/angular-ai-devtools/src/app/panel-defer-payload-cost.ts
  - apps/angular-ai-devtools/src/app/app.routes.ts
  - apps/angular-ai-devtools/src/app/panel-demo.ts
  - apps/angular-ai-devtools/src/app/app.spec.ts
  - apps/angular-ai-devtools/src/app/chat-entry.component.spec.ts
  - apps/angular-ai-devtools/src/app/page-picker.component.spec.ts
  - apps/angular-ai-devtools/src/app/panel-demo.spec.ts
  - scripts/panel-routes.test.mjs
  - scripts/panel-copy.test.mjs
  - scripts/panel-bundle-budget.test.mjs
  - scripts/image-budget.test.mjs
  - scripts/component-search.test.mjs
  - scripts/copy-check.test.mjs
  - research/raw/m061-surface.json
  - extension/panel/index.html
  - scripts/defer-payload-pane.test.mjs
  - scripts/gate-integrity.test.mjs
  - extension/defer-payload-cost.js
  - scripts/defer-payload-readers.mjs
  - apps/angular-ai-devtools-extension-e2e/src/extension-proof.spec.ts
  - scripts/ds-story-variants.test.mjs
  - scripts/m074-verdict-claims.test.mjs
  - scripts/m079-verdict-claims.test.mjs
  - scripts/prompt-capability-unchanged.test.mjs
  - scripts/tutor-record-shapes.test.mjs
  - scripts/extension-playwright-assertions.test.mjs
  - scripts/prompt-capability-guide.test.mjs
  - scripts/recordings-manifest.test.mjs
  - scripts/showcase-panel-unchanged.test.mjs
  - apps/angular-ai-devtools/src/app/panel-guard-phase.spec.ts
  - apps/angular-ai-devtools/src/app/panel-outlet.spec.ts
  - apps/angular-ai-devtools/src/app/story-explain.component.spec.ts
  - scripts/capability-guidance-inputs.test.mjs
  - scripts/chunk-failure-claims.test.mjs
  - apps/angular-ai-devtools-extension-e2e/src/extension.spec.ts
  - scripts/prompt-capability.test.mjs
  - scripts/showcase-stories-inputs.test.mjs
  - scripts/chunk-failure-copy.test.mjs
  - scripts/ds-panel-unchanged.test.mjs
  - scripts/ds-story-inputs.test.mjs
  - scripts/ds-story-mutants.test.mjs
  - scripts/ds-tokens.test.mjs
  - scripts/tutor-answer.test.mjs
  - scripts/field-binder-record.test.mjs
  - scripts/gate-integrity-default-tasks.test.mjs
  - scripts/guard-record-shapes.test.mjs
  - scripts/guard-verdict-claims.test.mjs
  - scripts/head-record.test.mjs
  - scripts/locale-correctness-shapes.test.mjs
  - scripts/m067-verdict-claims.test.mjs
  - scripts/m068-verdict-claims.test.mjs
  - scripts/m069-verdict-claims.test.mjs
  - scripts/m072-verdict-claims.test.mjs
  - scripts/m073-verdict-claims.test.mjs
  - scripts/m075-verdict-claims.test.mjs
  - scripts/m076-verdict-claims.test.mjs
  - scripts/m077-verdict-claims.test.mjs
  - scripts/m078-verdict-claims.test.mjs
  - scripts/m080-verdict-claims.test.mjs
  - scripts/navigation-blocking.test.mjs
  - scripts/nx-config-policy.test.mjs
  - scripts/outlet-record-shapes.test.mjs
  - scripts/outlet-verdict-claims.test.mjs
  - scripts/panel-confirm-gate.test.mjs
  - scripts/panel-styles.test.mjs
  - scripts/showcase-data.test.mjs
  - scripts/showcase-inventory.test.mjs
  - scripts/story-explain-inputs.test.mjs
  - scripts/story-explain-mutants.test.mjs
  - scripts/story-gap-inputs.test.mjs
  - tests/held-out/fixture-explainers-unchanged.test.mjs
  - scripts/storybook-mutants.test.mjs
  - scripts/story-gap-mutants.test.mjs
  - scripts/token-baseline.test.mjs
  - scripts/teardown-leak-shapes.test.mjs
  - scripts/tutor-signals-shapes.test.mjs
  - scripts/story-explain.test.mjs
  - scripts/story-gap.test.mjs
  - scripts/teardown-leak.test.mjs
  - scripts/defer-payload-cost-inputs.test.mjs
  - scripts/defer-payload-record-shape.test.mjs
---

# T005 — Land the one defer-payload panel surface, move every enumerating pin and declare the budget move, owning SC4

## Context

A panel surface in this repository is one lazy route name plus one display module plus one demo fact
held to a pure join. At this head `apps/angular-ai-devtools/src/app/app.routes.ts` declares the 40
`PANEL_SURFACES` names and 10 written route literals and spreads the names through the one shared
`loadPanelDemo` loader; `apps/angular-ai-devtools/src/app/panel-demo.ts` declares the 40 `LOADERS`
keys and the `FACTS` map; `scripts/panel-routes.test.mjs` pins the surface list and loader exports;
`apps/angular-ai-devtools/src/app/app.spec.ts`, `chat-entry.component.spec.ts`,
`page-picker.component.spec.ts` and `panel-demo.spec.ts` each enumerate the surface list;
`scripts/component-search.test.mjs` pins the `appRoutes` declaration line; `scripts/panel-copy.test.mjs`
pins the counts and the `panel-*.ts` copy-surface glob; and `scripts/copy-check.test.mjs` walks the
`panel-*.ts` files on disk and writes both copy records. `apps/angular-ai-devtools/src/app/panel-story-gap.ts`
is the latest hide-no-sentence pane and the shape to copy: a display module with no runtime imports
and no global CSS, rendering only the join's answer from a label table.

The join this pane renders is `extension/defer-payload-cost.js` T002 landed, whose contract T002, T003,
this task and T004 share byte-identically, and the record the sample fact is derived from is the one
T002 wrote at research/raw/m081-defer-payload-record.json. The M061 surface record
`research/raw/m061-surface.json` is re-derived by `M061_CAPTURE=1 node --test scripts/copy-check.test.mjs`
(its `surfaces` list gains the new pane's row, and its counts block and revision prose move to 41
surfaces, 41 loader keys and 51 ordered paths with the 204 digest rows and the copy record's 31
surfaces and 213 sentences unchanged, as M075-M077 moved them); every line earlier records cite in
`app.routes.ts` and `panel-demo.ts` keeps its number because the new entry pays for its own lines out
of the notes above them. The budget pins `EXPECTED_INITIAL_BUDGET` `520kb`/`1mb`,
`PRE_MILESTONE_INITIAL_KB` 535.44 and `MILESTONE_BUDGET_MOVE` `{ milestone: 'M079', costKb: 75.95 }`
at the 611.39 kB ceiling in `scripts/panel-bundle-budget.test.mjs` (imported by
`scripts/image-budget.test.mjs`). The DevTools panel is not driven and no assertion here claims it:
`apps/angular-ai-devtools-extension-e2e/src/devtools-limit.ts:8-9` states the limit.

## Approach

- Write `apps/angular-ai-devtools/src/app/panel-defer-payload-cost.ts` in the shape of
  `apps/angular-ai-devtools/src/app/panel-story-gap.ts`: no runtime imports, no global CSS, no DOM
  access, no record or page read, one exported renderer that takes the join's answer and returns the
  surface `{ state, kind, message, lines, text }` the demo renders, exported `STATES`, `FIELDS`,
  `LABELS` and `REASONS` tables enumerated once, and no sentence of its own beyond its labels. Every
  line it writes is a label from `LABELS` and a value the answer carries, verbatim: the join's state
  word as `state` and `data-state`; for each block row in the answer's own order the block facts
  (`state`, `incrementalHydrationState`, each trigger as its own line), and only on a `cost` row the
  entry's `name` verbatim, its `transferSize` value verbatim and the field word `transferSize`, and
  only on a `cannot-tell` row the closed reason word with no cost and no URL beside it; the join's
  `limit` word where the answer carries one. It renders no cause, no remedy, no schematic, no
  suggestion, no identity the answer did not carry, no line the join did not produce and no
  formatting, rounding, trimming, case folding, locale grouping or HTML interpretation of any value.
- Add the one new surface in `apps/angular-ai-devtools/src/app/app.routes.ts` — the `defer-payload-cost`
  entry in `PANEL_SURFACES`, placed to pay for its lines out of the note above the list so every line
  earlier route records cite keeps its number — and in `apps/angular-ai-devtools/src/app/panel-demo.ts`
  the one `'defer-payload-cost'` key in `LOADERS` and its sample fact in `FACTS`, paying for the
  loader line and the fact key by folding earlier note lines so every cited line keeps its number. The
  sample fact is the shipped join's own answer over `research/raw/m081-defer-payload-record.json`: it
  carries the `answered` state, the `cost` row for the labelled sample block with its URL, its
  `transferSize` value and `field`, the `cannot-tell` row for the SSR block with `no-paired-entry`,
  the observation-window limit word and the `observed` quote, field for field.
- Move every enumerating pin in the same landing, preserving every cited line above each edit: the
  surface list and loader pins in `scripts/panel-routes.test.mjs`; the surface list and lazy path pins
  in `apps/angular-ai-devtools/src/app/app.spec.ts`, `chat-entry.component.spec.ts`,
  `page-picker.component.spec.ts` and `panel-demo.spec.ts`; the `appRoutes` declaration pin in
  `scripts/component-search.test.mjs`; the new pane's pin and counts in `scripts/panel-copy.test.mjs`;
  and `apps/angular-ai-devtools/src/app/panel-demo.spec.ts` re-derives the sample fact from the record
  and the shipped join from its committed text field for field, so a fact the join did not answer
  reddens there.
- Re-derive `research/raw/m061-surface.json` through its own armed writer
  `M061_CAPTURE=1 node --test scripts/copy-check.test.mjs` so the `surfaces` list gains the new pane's
  row and the armed walk writes only on a moved value; move the record's counts block and its revision
  prose honestly to 41 surfaces, 41 loader keys and 51 ordered paths with the 204 digest rows, 31 copy
  record surfaces and 213 sentences unchanged, a second armed run moving no byte, and the unarmed runs
  of `scripts/copy-check.test.mjs` and `scripts/panel-copy.test.mjs` green.
- Declare the bundle move rather than widen the budget: build the extension with a plain
  `npx nx run angular-ai-devtools:build-extension`, read the fresh eager-file byte total from
  `extension/panel`, and update `MILESTONE_BUDGET_MOVE` in `scripts/panel-bundle-budget.test.mjs` to
  name `M081`, carry the cumulative cost with M081's measured share stated and its measured byte total
  and eager file evidence stated in the reason, and keep `PRE_MILESTONE_INITIAL_KB` at 535.44,
  `EXPECTED_INITIAL_BUDGET` at 520kb/1mb and `MILESTONE_INITIAL_KB` derived as baseline plus declared
  cost, so `scripts/panel-bundle-budget.test.mjs` and `scripts/image-budget.test.mjs` are green on the
  fresh build; restore `extension/panel/index.html` with `git checkout -- extension/panel/index.html`
  after the build and say so in the Log.
- Write `scripts/defer-payload-pane.test.mjs` as the SC4 proof over committed text through the pure
  readers of `scripts/defer-payload-readers.mjs`: it reads the 41 `PANEL_SURFACES` names and 10
  written route literals from the route table, the 41 `LOADERS` keys and the sample fact from the demo,
  the 204 digest rows from `extension/copy-digest.json`, the copy record and M061 counts, the budget
  constants and the pane and join texts; it executes the pane over the join's answer and over crafted
  answers and asserts every rendered line is one of its labels joined to a value the answer carries,
  the `cost` values render verbatim and the `cannot-tell` reason word prints with no cost; and it
  carries the named in-memory mutants of the contract and of E15-E18 and the dismissed concurrency edge
  E23: an added or omitted route entry, loader key, fact, ordered path, M061 count or copy-record row,
  a second surface or digest row, a sentence, cause, remedy or schematic in the pane, a trimmed or
  rounded value, a fact inlined from another answer, and a pane line the join did not produce — each
  redden naming the item it changed; the suite writes no file, builds nothing and starts no browser or
  panel drive.
- Append `scripts/defer-payload-pane.test.mjs`'s `SUITE_DIFF_REASONS` row to
  `scripts/gate-integrity.test.mjs` after its last block so no cited line above moves. Touch no
  fixture, install nothing, add no dependency and add no `chrome.*` mock, manifest entry or message
  type.

- Every suite the pinned-file closure names on a file this task changes is declared here and re-run
  where its assertion moves, so a landing cannot red a suite it did not declare; no earlier assertion
  is weakened and no expected count is loosened.

## Interface contract

Byte-identical across the tasks that share it:

```js
// extension/defer-payload-cost.js — the pure defer-payload-cost join over the record M081 writes
function deferPayloadCost(record) {
  return { state, blocks, limit, reason, observed };
}
```

`state` is one of `answered` or `cannot-tell`.

`blocks` is one row per block the record carries, in the record's own `blocks` order and never
re-sorted, each row `{ id, state, incrementalHydrationState, triggers, outcome, name, transferSize,
field, reason }`: `id` is the block's `blockId` verbatim; `state`, `incrementalHydrationState` and
`triggers` are the block's own defer-record fields verbatim; `outcome` is `cost` or `cannot-tell`. On
a `cost` row `name` is the paired entry's `name` verbatim, `transferSize` its `transferSize` value
verbatim, `field` is `transferSize`, and `reason` is `null`. On a `cannot-tell` row `name`,
`transferSize` and `field` are `null` and `reason` is one closed reason word.

`state` is `answered` when the record is readable and at least one block row has outcome `cost`; it
is `cannot-tell` otherwise.

`limit` is `observation-window-pairing-no-recorded-chunk-identity` when `state` is `answered`, else
`null`.

`reason` is `null` when `state` is `answered`; otherwise one closed reason word: `no-paired-entry`,
`block-not-loaded`, `missing-or-non-numeric-size`, `shared-entry-or-block` or `record-unreadable`,
the record's own first cannot-tell cause in its block order, and `record-unreadable` when the record
or a row cannot be read.

`observed` quotes the inputs the join was handed and adds nothing: `{ blockCount, resourceCount,
window }` with `window` the record's observation-window object verbatim or `null`.

A block answers a `cost` row only when its `state` is `complete` and its
`incrementalHydrationState` is `hydrated`, it is paired with exactly one completed entry whose
`startTime` lies inside the record's observation window, that entry is paired with no other block,
and the entry's `transferSize` is a non-negative finite number; the pairing is the record's
observation-window pairing, never a chunk identity the defer record names. A measured `transferSize`
of `0` is answered as `0` with `field: 'transferSize'`, never as an absence. The join reads only the
record it is handed — no DOM, no page global (`ng`, `performance`, `window`, `document`), no
`chrome.*`, no clock, no URL, no network, no `process` or `require` and no second record — and writes
nothing into the record it is handed.

The join publishes on the global object of whatever world loaded it
`globalThis.angularAiDeferPayloadCost` and `globalThis.deferPayloadCost` (the same function), beside
`DEFER_FIELDS` (the nine defer-record fields `type`, `state`, `incrementalHydrationState`,
`hasErrorBlock`, `loadingBlock`, `placeholderBlock`, `triggers`, `hostNode`, `rootNodes`),
`RESOURCE_FIELDS` (the six resource-entry fields `name`, `initiatorType`, `startTime`, `duration`,
`transferSize`, `responseStatus`), `PAIRING_FIELDS` (`observation`, `pairs`, `blockId`, `entryId`,
`completed`), `STATES` and `REASONS` (the closed lists above), and `LIMIT` (the limit word above).

## Intent coverage

- SC4

## Acceptance criteria

1. `apps/angular-ai-devtools/src/app/panel-defer-payload-cost.ts` imports nothing at runtime, declares
   no global CSS, reads no page, record or global, declares no sentence of its own (its whole copy is
   a label table, `extension/copy-digest.json` stays at 204 rows and the copy record keeps 31
   surfaces and 213 sentences), and renders the join's state word, the block facts, the resource URL
   plus `transferSize` only where the join answered them, the stated limit where carried and the named
   cannot-tell reason otherwise; a mutant adding a sentence, cause, remedy, schematic, suggestion or
   unreturned line reddens naming the pane and the line (E15, E18).
2. SC4 is held including the dismissed concurrency edge E23 and `scripts/defer-payload-pane.test.mjs`
   proves it: the pane renders exactly the join's answer from a short fact list, values verbatim, and
   every line it writes is one of its labels joined to a value the answer carries; a mutant formatting,
   rounding, trimming, case-folding or HTML-escaping a value or rendering a line the join did not
   produce reddens naming the line and the value it changed (E15, E18, E23).
3. Every enumerating pin moves in one landing: `PANEL_SURFACES` carries 41 names, `LOADERS` 41 keys,
   the written route literals stay 10 and `orderedPaths` is 51; `research/raw/m061-surface.json`'s
   counts read 41 surfaces, 41 loader keys and 51 ordered paths with 204 digest rows and the copy
   record's 31 surfaces and 213 sentences unchanged, and its `surfaces` list gains the one new row,
   re-derived by its own armed writer `M061_CAPTURE=1 node --test scripts/copy-check.test.mjs`; a
   second armed run moves no byte and the unarmed `scripts/copy-check.test.mjs` and
   `scripts/panel-copy.test.mjs` are green; a mutant omitting any one route entry, loader key, fact,
   ordered path, census count or copy-record row, or adding a second surface or digest row, reddens
   naming the missing or added item (E16, E17).
4. The sample fact in `apps/angular-ai-devtools/src/app/panel-demo.ts` `FACTS` is the shipped join's
   own answer over `research/raw/m081-defer-payload-record.json`; `panel-demo.spec.ts` re-derives it by
   evaluating `extension/defer-payload-cost.js` from its committed text and holds the fact field for
   field; a mutant inlining a different fact reddens naming both the record and the fact it changed
   (E17).
5. `apps/angular-ai-devtools/src/app/app.spec.ts`, `chat-entry.component.spec.ts`,
   `page-picker.component.spec.ts`, `panel-demo.spec.ts`, `scripts/panel-routes.test.mjs`,
   `scripts/panel-copy.test.mjs` and `scripts/component-search.test.mjs` carry the moved surface list,
   written route and citation lines, with every earlier cited line above each edit kept at its number
   and no earlier assertion weakened or expected count loosened (E16).
6. `MILESTONE_BUDGET_MOVE` in `scripts/panel-bundle-budget.test.mjs` names `M081`, states M081's
   measured eager share and its measured byte total with the eager file evidence, keeps
   `PRE_MILESTONE_INITIAL_KB` at 535.44 kB and `EXPECTED_INITIAL_BUDGET` at 520kb/1mb, and
   `scripts/panel-bundle-budget.test.mjs` and `scripts/image-budget.test.mjs` are green on the fresh
   build; `extension/panel/index.html` is restored with `git checkout -- extension/panel/index.html`
   after the rebuild and the Log says so (E19).
7. `scripts/gate-integrity.test.mjs` carries a `SUITE_DIFF_REASONS` row for
   `scripts/defer-payload-pane.test.mjs` appended after its last block, moving no cited line above it;
   the Verify runs the build, the armed copy-check re-derivation and the node suites, `npx nx run
   angular-ai-devtools:test`, the restore, `npm run check` and ends with `npx prettier --check` on
   every touched file; the Log records the moved counts, the census bytes and sha256 before and after,
   the budget reading after the rebuild and that no fixture, dependency, mock, manifest entry or
   message type was added, and the placeholder Log line names no path.
8. The Verify exits 0 over the built tree and every mutant is applied to an in-memory copy so the
   tree is never written; no test title, assertion or annotation claims the DevTools panel was
   driven, a browser was opened or a live capture was taken (N12).

## Verify

```bash
node scripts/ensure-sidecar-deps.mjs && npx nx run angular-ai-devtools:build-extension && M061_CAPTURE=1 node --experimental-strip-types --test scripts/copy-check.test.mjs scripts/defer-payload-pane.test.mjs scripts/panel-routes.test.mjs scripts/panel-copy.test.mjs scripts/panel-bundle-budget.test.mjs scripts/image-budget.test.mjs scripts/component-search.test.mjs && npx nx run angular-ai-devtools:test && git checkout -- extension/panel/index.html && npm run check && npx prettier --check apps/angular-ai-devtools/src/app/panel-defer-payload-cost.ts apps/angular-ai-devtools/src/app/app.routes.ts apps/angular-ai-devtools/src/app/panel-demo.ts apps/angular-ai-devtools/src/app/app.spec.ts apps/angular-ai-devtools/src/app/chat-entry.component.spec.ts apps/angular-ai-devtools/src/app/page-picker.component.spec.ts apps/angular-ai-devtools/src/app/panel-demo.spec.ts scripts/panel-routes.test.mjs scripts/panel-copy.test.mjs scripts/panel-bundle-budget.test.mjs scripts/image-budget.test.mjs scripts/component-search.test.mjs scripts/copy-check.test.mjs scripts/defer-payload-pane.test.mjs scripts/gate-integrity.test.mjs research/raw/m061-surface.json
```

## Log

- pending — sliced by the planner at M081's plan gate. This Log records the moved surface, loader key and ordered path counts, the M061 census readings before and after, the arm that re-derived it, the declared budget move with its measured byte total, the restore of the tracked panel entry and that no fixture, dependency or mock was added, with no path named here.
- 2026-12-17: task reset to pending — plan-files named head-pinned research/raw/m080-verdict-claims.json (M080 capture, not T005 to re-derive); declare its reader suite scripts/defer-payload-cost-inputs.test.mjs instead
- 2026-12-17: task reset to pending — plan-files named head-pinned research/raw/m081-defer-payload-cost-inputs.json (M081 capture, not T005 to re-derive); declare its reader suite scripts/defer-payload-record-shape.test.mjs instead
