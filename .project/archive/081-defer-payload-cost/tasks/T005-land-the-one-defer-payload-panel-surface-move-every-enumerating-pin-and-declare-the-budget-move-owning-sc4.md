---
id: T005
title: Land the one defer-payload panel surface, move every enumerating pin and declare the budget move, owning SC4
wave: 5
status: done
deps: [T003, T004]
agent: build_T005
base: 392adfba44a798ae1cdc182b6a8fb1b0c30e47ee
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
- M081 T005 landed the one lazy panel surface `apps/angular-ai-devtools/src/app/panel-defer-payload-cost.ts` with its `defer-payload-cost` entry in `PANEL_SURFACES` (`apps/angular-ai-devtools/src/app/app.routes.ts`), its one `LOADERS` key and its sample fact in `apps/angular-ai-devtools/src/app/panel-demo.ts`, and moved every enumerating pin with it: `PANEL_SURFACES` 40 → 41, `LOADERS` 40 → 41, the written route literals stay 10, `orderedPaths` 50 → 51, the copy digest stays 204 rows, the copy record stays 31 surfaces and 213 compared sentences, and `research/raw/m061-surface.json` moves to 41 surfaces, 41 loader keys and 51 ordered paths with 18 → 19 surface rows.
- The pane renders the join’s own answer and nothing else: its state word as `state` and `kind` (the `data-state`), then per block row in the answer’s own order the block’s `id`, its `state`, its `incrementalHydrationState` and each trigger as its own line, then on a `cost` row only the entry’s `name` verbatim, its `transferSize` value verbatim and the field word `transferSize` under `field`, on a `cannot-tell` row only the closed reason word with no cost and no URL beside it, and the answer’s stated `limit` word and its own `reason` where the answer carries one. It exports `STATES` (`answered`, `cannot-tell`), `FIELDS` (`state`, `blocks`, `limit`, `reason`), `LABELS` (nine), `REASONS` (the five closed reason words), `LIMIT` and one renderer `deferPayloadCostPanel`; it imports nothing at runtime, declares no global CSS, reads no page, record or global and writes no sentence of its own. Every value is printed verbatim: no trimming, rounding, locale grouping, case folding or HTML interpretation.
- The sample fact is the shipped join’s own answer over `research/raw/m081-defer-payload-record.json`, field for field — the `answered` state, the `cannot-tell` row for `ssr-fixture-b0` with `no-paired-entry` and no cost and no URL, the `cost` row for `labelled-sample-b0` carrying that entry’s `name` `http://localhost:4223/api/items`, its `transferSize` 372 and the field word `transferSize`, the limit `observation-window-pairing-no-recorded-chunk-identity`, `reason: null` and the `observed` quote `{ blockCount: 2, resourceCount: 3, window: { startTime: 51, endTime: 56 } }` — and `apps/angular-ai-devtools/src/app/panel-demo.spec.ts` re-derives it by evaluating `extension/defer-payload-cost.js` from its committed text and holds it to the fact row for row.
- The M061 census was re-derived by its own armed writer `M061_CAPTURE=1 node --test scripts/copy-check.test.mjs` (a second armed run moved no byte and the unarmed run is green) and its counts block and revision prose moved honestly to 41 surfaces, 41 loader keys and 51 ordered paths beside the 204 digest rows and the copy record’s 31 surfaces and 213 sentences. Census readings before: `research/raw/m061-surface.json` 66,497 bytes, sha256 cfed1c563fbc7d7210df83c3467a1ae83be85887701f642ffb2279426bcc577c, 18 surface rows and counts 40/40/50/204/31/213. After: 68,976 bytes, sha256 46f651a8b06657b897c8575587d09ae15635975381cc8a25eb7ba94192835f7e, 19 surface rows and counts 41/41/51/204/31/213. `research/raw/m048-surface-copy.json` moved neither byte nor hash: 279,376 bytes, sha256 41f462bfdfd602df38f02a2d08f0a547ae305fed9643f6133f72ed37f3e9b047 before and after.
- The budget move is declared, not widened: `MILESTONE_BUDGET_MOVE` in `scripts/panel-bundle-budget.test.mjs` now names `M081`, states M081’s measured eager share of 0.02 kB (20 B) and its measured byte total with the eager file evidence in its reason, and keeps `PRE_MILESTONE_INITIAL_KB` at 535.44 kB, `EXPECTED_INITIAL_BUDGET` at 520kb/1mb, the derived `MILESTONE_INITIAL_KB` as baseline plus declared cost and the cumulative cost at 75.97 kB. Budget reading after the plain `npx nx run angular-ai-devtools:build-extension` rebuild: `extension/panel` initial total 611,406 B (611.41 kB) over the same eleven eager files — `main.js` grew 20 B from 162,334 B to 162,354 B — against the 611.41 kB ceiling (535.44 kB measured + M081’s declared move), 4 B of slack. `extension/panel/index.html` was restored with `git checkout -- extension/panel/index.html` after the build, so the tracked panel entry carries no build output.
- Enumerating pins moved in this landing: `apps/angular-ai-devtools/src/app/app.spec.ts`, `apps/angular-ai-devtools/src/app/chat-entry.component.spec.ts`, `apps/angular-ai-devtools/src/app/page-picker.component.spec.ts`, `apps/angular-ai-devtools/src/app/panel-demo.spec.ts`, `apps/angular-ai-devtools/src/app/story-explain.component.spec.ts` (the ordered-path count 50 → 51), `scripts/panel-routes.test.mjs` (the surface list, the loader pin and an E4 block appended at the end of the body, so `E1:` stays on 224 and `E4:` on 817), `scripts/panel-copy.test.mjs` (a pin that the pane declares no sentence, with its sentence mutant), and `scripts/component-search.test.mjs` needed no edit because the `appRoutes` declaration line it pins kept its number. Every line a record cites kept its number: the new app and spec entries are paid for out of the spread lines and the notes above the lists, and the chat-entry, page-picker, panel-demo, panel-routes and panel-demo.spec.ts lines the M064 and M068 claims records cite are unchanged.
- The SC4 proof is `scripts/defer-payload-pane.test.mjs` (15 tests in 8 suites, all passing): it reads the 41 `PANEL_SURFACES` names and 10 written route literals from the route table, the 41 `LOADERS` keys and the sample fact from the demo, the 204 digest rows, the copy record and the M061 counts, the budget constants and the pane and join texts through `maskStringLiterals`, `readPanelPins`, `readBudgetConstants` and `readGateReasons` of `scripts/defer-payload-readers.mjs`, executes the pane module this tree ships and the join from its committed text in bare `node:vm` contexts, and carries named in-memory mutants of E15–E18 and the dismissed concurrency edge E23 — an omitted route entry, a second surface entry, an omitted loader key, an omitted ordered path, a moved M061 count, an omitted census row, a second census row, an omitted copy-record row, a second digest row, a sentence, a cause, a remedy, a schematic file, an unlabelled line and a page read in the pane, a fact inlined from another answer and the sample fact dropped, a trimmed, rounded, locale-grouped, case-folded and escaped value, a raised ceiling, a widened warning, an edited baseline, a stale milestone and a ceiling set independently of its reason — each reddening naming the item it changed; it writes no file, builds nothing and starts no browser or panel drive, and its last test proves every file it read byte-identical by sha256.
- Mutant proof with byte-identical restores: removing `  'defer-payload-cost',` from `apps/angular-ai-devtools/src/app/app.routes.ts` reddened `scripts/panel-routes.test.mjs` (`route defer-payload-cost must exist exactly once in PANEL_SURFACES`, 4 tests / 2 fail), restored sha256 b29d71d6bf1d4bafa56f7f9bb1cca734fb47801b6564f4fe8bbf1fbec1f97707 before and after; adding a sentence to the pane reddened `scripts/panel-copy.test.mjs` (`the defer-payload-cost pane writes no sentence-shaped literal, so its whole copy is a label table; it carries ["preload the paired chunk to shrink the transfer size"]`, 14 tests / 1 fail), restored sha256 be6a1edcde75df7478730655cdd0746befae1c9fbd4b88861a57dee10f5e76fd before and after; inlining the sample fact’s `transferSize: 372` as `300` in `apps/angular-ai-devtools/src/app/panel-demo.ts` reddened `scripts/defer-payload-pane.test.mjs` (E17, 15 tests / 2 fail), restored sha256 cfc297d2e37f61f614730190bd28ea89f4473eb293fceef0a6774831ed2b4fbd before and after; and raising `costKb` to 76.97 in `scripts/panel-bundle-budget.test.mjs` reddened `scripts/defer-payload-pane.test.mjs` (E19, 15 tests / 1 fail), restored sha256 10ec1f91093fb055ea2ea44519f6116e41990feafac08929a2ca3e83f040d161 before and after.
- `scripts/gate-integrity.test.mjs` carries a `SUITE_DIFF_REASONS` row for `scripts/defer-payload-pane.test.mjs` appended after its last block plus ten lines, so no cited line above it moved; `scripts/defer-payload-cost-inputs.test.mjs` was amended only where that row moved its assertion (the working gate row count from + 4 to + 5 and one assertion that the new suite’s row is present). No earlier assertion was weakened and no expected count was loosened.
- No fixture, dependency, `chrome.*` mock, manifest entry or message type was added, no code generation and no page-side control: `spikes/ng222-ssr` and `spikes/ng222-app`, `extension/manifest.json`, the four held-out pinned explainer sources and the dependency snapshot are untouched, nothing was installed and `extension/defer-payload-cost.js` was read only.
- Suites re-run with their counts: `scripts/defer-payload-pane.test.mjs` 15 tests in 8 suites, 15 pass; `scripts/copy-check.test.mjs` 34 tests armed (a second armed run moves no byte) and 33 unarmed, all passing; `scripts/panel-routes.test.mjs` 4 pass; `scripts/panel-copy.test.mjs` 14 pass; `scripts/panel-bundle-budget.test.mjs` 6 pass and `scripts/image-budget.test.mjs` 16 pass on the fresh build; `scripts/component-search.test.mjs` 16 pass; `scripts/defer-payload-cost-inputs.test.mjs`, `scripts/defer-payload-record-shape.test.mjs`, `scripts/defer-payload-cannot-tell.test.mjs` and `scripts/defer-payload-cost.test.mjs` 69 pass; `scripts/chunk-failure-claims.test.mjs` and `scripts/m068-verdict-claims.test.mjs` pass on the lines they cite; `npx nx run angular-ai-devtools:test` 47 files and 531 tests, all passing.
- Suites outside this landing’s ownership stay red and were not edited: the unchanged-panel and measurement-input records `research/raw/m076-story-gap-inputs.json`, `research/raw/m077-story-explain-inputs.json`, `research/raw/m078-ds-story-inputs.json` and `research/raw/m080-showcase-stories-inputs.json` with the suites that re-derive them (`scripts/story-gap-inputs.test.mjs`, `scripts/story-explain-inputs.test.mjs`, `scripts/ds-story-inputs.test.mjs`, `scripts/ds-story-mutants.test.mjs`, `scripts/ds-panel-unchanged.test.mjs`, `scripts/prompt-capability-unchanged.test.mjs`, `scripts/showcase-panel-unchanged.test.mjs`, `scripts/showcase-stories-inputs.test.mjs`) are T009’s to re-baseline and re-capture, the gate-shape and record-shape records are T010’s, the tutor shape record is T011’s, the two story fixture records are T012’s, the stability record is T013’s and this milestone’s verdict-claims census and recordings manifest row are T007’s and T008’s.
- Landed paths: `apps/angular-ai-devtools/src/app/panel-defer-payload-cost.ts`, `apps/angular-ai-devtools/src/app/app.routes.ts`, `apps/angular-ai-devtools/src/app/panel-demo.ts`, `apps/angular-ai-devtools/src/app/app.spec.ts`, `apps/angular-ai-devtools/src/app/chat-entry.component.spec.ts`, `apps/angular-ai-devtools/src/app/page-picker.component.spec.ts`, `apps/angular-ai-devtools/src/app/panel-demo.spec.ts`, `scripts/panel-routes.test.mjs`, `scripts/panel-copy.test.mjs`, `scripts/panel-bundle-budget.test.mjs`, `scripts/image-budget.test.mjs`, `scripts/component-search.test.mjs`, `scripts/copy-check.test.mjs`, `research/raw/m061-surface.json`, `extension/panel/index.html`, `scripts/defer-payload-pane.test.mjs`, `scripts/gate-integrity.test.mjs`, `extension/defer-payload-cost.js`, `scripts/defer-payload-readers.mjs`, `apps/angular-ai-devtools-extension-e2e/src/extension-proof.spec.ts`, `scripts/ds-story-variants.test.mjs`, `scripts/m074-verdict-claims.test.mjs`, `scripts/m079-verdict-claims.test.mjs`, `scripts/prompt-capability-unchanged.test.mjs`, `scripts/tutor-record-shapes.test.mjs`, `scripts/extension-playwright-assertions.test.mjs`, `scripts/prompt-capability-guide.test.mjs`, `scripts/recordings-manifest.test.mjs`, `scripts/showcase-panel-unchanged.test.mjs`, `apps/angular-ai-devtools/src/app/panel-guard-phase.spec.ts`, `apps/angular-ai-devtools/src/app/panel-outlet.spec.ts`, `apps/angular-ai-devtools/src/app/story-explain.component.spec.ts`, `scripts/capability-guidance-inputs.test.mjs`, `scripts/chunk-failure-claims.test.mjs`, `apps/angular-ai-devtools-extension-e2e/src/extension.spec.ts`, `scripts/prompt-capability.test.mjs`, `scripts/showcase-stories-inputs.test.mjs`, `scripts/chunk-failure-copy.test.mjs`, `scripts/ds-panel-unchanged.test.mjs`, `scripts/ds-story-inputs.test.mjs`, `scripts/ds-story-mutants.test.mjs`, `scripts/ds-tokens.test.mjs`, `scripts/tutor-answer.test.mjs`, `scripts/field-binder-record.test.mjs`, `scripts/gate-integrity-default-tasks.test.mjs`, `scripts/guard-record-shapes.test.mjs`, `scripts/guard-verdict-claims.test.mjs`, `scripts/head-record.test.mjs`, `scripts/locale-correctness-shapes.test.mjs`, `scripts/m067-verdict-claims.test.mjs`, `scripts/m068-verdict-claims.test.mjs`, `scripts/m069-verdict-claims.test.mjs`, `scripts/m072-verdict-claims.test.mjs`, `scripts/m073-verdict-claims.test.mjs`, `scripts/m075-verdict-claims.test.mjs`, `scripts/m076-verdict-claims.test.mjs`, `scripts/m077-verdict-claims.test.mjs`, `scripts/m078-verdict-claims.test.mjs`, `scripts/m080-verdict-claims.test.mjs`, `scripts/navigation-blocking.test.mjs`, `scripts/nx-config-policy.test.mjs`, `scripts/outlet-record-shapes.test.mjs`, `scripts/outlet-verdict-claims.test.mjs`, `scripts/panel-confirm-gate.test.mjs`, `scripts/panel-styles.test.mjs`, `scripts/showcase-data.test.mjs`, `scripts/showcase-inventory.test.mjs`, `scripts/story-explain-inputs.test.mjs`, `scripts/story-explain-mutants.test.mjs`, `scripts/story-gap-inputs.test.mjs`, `tests/held-out/fixture-explainers-unchanged.test.mjs`, `scripts/storybook-mutants.test.mjs`, `scripts/story-gap-mutants.test.mjs`, `scripts/token-baseline.test.mjs`, `scripts/teardown-leak-shapes.test.mjs`, `scripts/tutor-signals-shapes.test.mjs`, `scripts/story-explain.test.mjs`, `scripts/story-gap.test.mjs`, `scripts/teardown-leak.test.mjs`, `scripts/defer-payload-cost-inputs.test.mjs`, `scripts/defer-payload-record-shape.test.mjs` — each is read from this tree, ready.
