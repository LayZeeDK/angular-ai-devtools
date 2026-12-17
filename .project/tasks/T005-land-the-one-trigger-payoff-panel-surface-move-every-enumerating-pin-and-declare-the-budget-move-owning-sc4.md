---
id: T005
title: Land the one trigger-payoff panel surface, move every enumerating pin and declare the budget move, owning SC4
wave: 5
status: done
deps: [T003, T004]
agent: build_T005
base: a2a8507cb43181eaa3fadb21d540fe1f596b6568
worktree: null
task_branch: null
files:
  - apps/angular-ai-devtools/src/app/panel-trigger-payoff.ts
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
  - scripts/trigger-payoff-pane.test.mjs
  - scripts/gate-integrity.test.mjs
  - extension/trigger-payoff.js
  - scripts/trigger-payoff-readers.mjs
  - apps/angular-ai-devtools-extension-e2e/src/extension-proof.spec.ts
  - scripts/ds-story-variants.test.mjs
  - scripts/m074-verdict-claims.test.mjs
  - scripts/m079-verdict-claims.test.mjs
  - scripts/prompt-capability-unchanged.test.mjs
  - scripts/tutor-record-shapes.test.mjs
  - scripts/recordings-manifest.test.mjs
  - scripts/defer-payload-unchanged.test.mjs
  - scripts/extension-playwright-assertions.test.mjs
  - scripts/prompt-capability-guide.test.mjs
  - scripts/defer-payload-record-shape.test.mjs
  - scripts/defer-payload-cost-inputs.test.mjs
  - scripts/showcase-panel-unchanged.test.mjs
  - scripts/capability-guidance-inputs.test.mjs
  - scripts/m081-verdict-claims.test.mjs
  - scripts/showcase-stories-inputs.test.mjs
  - scripts/prompt-capability.test.mjs
  - scripts/tutor-answer.test.mjs
  - scripts/defer-payload-pane.test.mjs
  - apps/angular-ai-devtools/src/app/panel-guard-phase.spec.ts
  - apps/angular-ai-devtools/src/app/panel-outlet.spec.ts
  - apps/angular-ai-devtools/src/app/story-explain.component.spec.ts
  - scripts/chunk-failure-claims.test.mjs
  - scripts/chunk-failure-copy.test.mjs
  - scripts/defer-payload-cannot-tell.test.mjs
  - scripts/defer-payload-cost.test.mjs
  - scripts/ds-panel-unchanged.test.mjs
  - scripts/ds-story-inputs.test.mjs
  - scripts/ds-story-mutants.test.mjs
  - apps/angular-ai-devtools-extension-e2e/src/extension.spec.ts
  - scripts/ds-tokens.test.mjs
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
  - scripts/story-gap-mutants.test.mjs
  - scripts/storybook-mutants.test.mjs
  - scripts/teardown-leak-shapes.test.mjs
  - scripts/token-baseline.test.mjs
  - scripts/tutor-signals-shapes.test.mjs
  - tests/held-out/fixture-explainers-unchanged.test.mjs
  - scripts/story-explain.test.mjs
  - scripts/story-gap.test.mjs
  - scripts/teardown-leak.test.mjs
  - scripts/trigger-payoff-inputs.test.mjs
  - scripts/trigger-payoff-record-shape.test.mjs
---

# T005 — Land the one trigger-payoff panel surface, move every enumerating pin and declare the budget move, owning SC4

## Context

A panel surface in this repository is one lazy route name plus one display module plus one demo fact
held to a pure join. At this head `apps/angular-ai-devtools/src/app/app.routes.ts` declares the 41
`PANEL_SURFACES` names and 10 written route literals and spreads the names through the one shared
`loadPanelDemo` loader; `apps/angular-ai-devtools/src/app/panel-demo.ts` declares the 41 `LOADERS`
keys and the 24 `FACTS` keys; `scripts/panel-routes.test.mjs` pins the surface list and loader
exports; `apps/angular-ai-devtools/src/app/app.spec.ts`, `chat-entry.component.spec.ts`,
`page-picker.component.spec.ts` and `panel-demo.spec.ts` each enumerate the surface list;
`scripts/component-search.test.mjs` pins the `appRoutes` declaration line; `scripts/panel-copy.test.mjs`
pins the counts and the `panel-*.ts` copy-surface glob; and `scripts/copy-check.test.mjs` walks the
`panel-*.ts` files on disk and writes both copy records.
`apps/angular-ai-devtools/src/app/panel-defer-payload-cost.ts` is the latest hide-no-sentence pane and
the shape to copy: a display module with no runtime imports and no global CSS, rendering only the
join's answer from a label table.

The join this pane renders is `extension/trigger-payoff.js` T002 landed, whose contract T002, T003,
this task and T004 share byte-identically, and the record the sample fact is derived from is the one
T002 wrote at research/raw/m082-trigger-payoff-record.json. The M061 surface record
`research/raw/m061-surface.json` is re-derived by `M061_CAPTURE=1 node --test scripts/copy-check.test.mjs`
(its `surfaces` list gains the new pane's row, and its counts block and revision prose move to 42
surfaces, 42 loader keys and 52 ordered paths with the 204 digest rows and the copy record's 31
surfaces and 213 sentences unchanged, as M075-M081 moved them); every line earlier records cite in
`app.routes.ts` and `panel-demo.ts` keeps its number because the new entry pays for its own lines out
of the notes above them. The budget pins `EXPECTED_INITIAL_BUDGET` `520kb`/`1mb`,
`PRE_MILESTONE_INITIAL_KB` 535.44 and `MILESTONE_BUDGET_MOVE` `{ milestone: 'M081', costKb: 75.97 }`
at the 611.41 kB ceiling in `scripts/panel-bundle-budget.test.mjs` (imported by
`scripts/image-budget.test.mjs`). The DevTools panel is not driven and no assertion here claims it:
`apps/angular-ai-devtools-extension-e2e/src/devtools-limit.ts:8-9` states the limit (E19, N12).

## Approach

- Write `apps/angular-ai-devtools/src/app/panel-trigger-payoff.ts` in the shape of
  `apps/angular-ai-devtools/src/app/panel-defer-payload-cost.ts`: no runtime imports, no global CSS,
  no DOM access, no record or page read, one exported renderer that takes the join's answer and
  returns the surface `{ state, kind, message, lines, text }` the demo renders, exported `STATES`,
  `FIELDS`, `LABELS`, `REASONS` and `LIMIT` tables enumerated once, and no sentence of its own
  beyond its labels. Every line it writes is a label from `LABELS` and a value the answer carries,
  verbatim: the join's state word as `state` and `kind`; for each block row in the answer's own order
  the block's `id`, its configured trigger strings each as its own line, and on a `moved` row the
  before and after `state` words and the before and after `incrementalHydrationState` words, and on
  a `cannot-tell` row the closed reason word with no trigger string and no state value beside it; the
  join's `limit` word where the answer carries one and the join's own `reason` word where it carries
  one. It renders no cause, no remedy, no schematic, no suggestion, no fired-trigger claim, no
  identity the answer did not carry, no line the join did not produce and no formatting, rounding,
  trimming, case folding, locale grouping or HTML interpretation of any value (N9).
- Add the one new surface in `apps/angular-ai-devtools/src/app/app.routes.ts` — the `trigger-payoff`
  entry in `PANEL_SURFACES`, placed to pay for its lines out of the note above the list so every line
  earlier route records cite keeps its number — and in `apps/angular-ai-devtools/src/app/panel-demo.ts`
  the one `'trigger-payoff'` key in `LOADERS` and its sample fact in `FACTS`, paying for the loader
  line and the fact key by folding earlier note lines so every cited line keeps its number. The
  sample fact is the shipped join's own answer over `research/raw/m082-trigger-payoff-record.json`:
  it carries the `answered` state, the `moved` row for the SSR-fixture block with its configured
  trigger strings verbatim and its before and after states, the observation-window limit word, the
  `reason: null` and the `observed` quote, field for field.
- Move every enumerating pin in the same landing, preserving every cited line above each edit: the
  surface list and loader pins in `scripts/panel-routes.test.mjs`; the surface list and lazy path
  pins in `apps/angular-ai-devtools/src/app/app.spec.ts`, `chat-entry.component.spec.ts`,
  `page-picker.component.spec.ts` and `panel-demo.spec.ts`; the `appRoutes` declaration pin in
  `scripts/component-search.test.mjs`; the new pane's pin and counts in `scripts/panel-copy.test.mjs`;
  and `apps/angular-ai-devtools/src/app/panel-demo.spec.ts` re-derives the sample fact from the
  record and the shipped join from its committed text field for field, so a fact the join did not
  answer reddens there.
- Re-derive `research/raw/m061-surface.json` through its own armed writer
  `M061_CAPTURE=1 node --test scripts/copy-check.test.mjs` so the `surfaces` list gains the new pane's
  row and the armed walk writes only on a moved value; move the record's counts block and its
  revision prose honestly to 42 surfaces, 42 loader keys and 52 ordered paths with the 204 digest
  rows, 31 copy record surfaces and 213 sentences unchanged, a second armed run moving no byte, and
  the unarmed runs of `scripts/copy-check.test.mjs` and `scripts/panel-copy.test.mjs` green.
- Declare the bundle move rather than widen the budget: build the extension with a plain
  `npx nx run angular-ai-devtools:build-extension`, read the fresh eager-file byte total from
  `extension/panel`, and update `MILESTONE_BUDGET_MOVE` in `scripts/panel-bundle-budget.test.mjs` to
  name `M082`, carry the cumulative cost with M082's measured share stated and its measured byte
  total and eager file evidence stated in the reason, and keep `PRE_MILESTONE_INITIAL_KB` at 535.44,
  `EXPECTED_INITIAL_BUDGET` at 520kb/1mb and `MILESTONE_INITIAL_KB` derived as baseline plus declared
  cost, so `scripts/panel-bundle-budget.test.mjs` and `scripts/image-budget.test.mjs` are green on the
  fresh build; restore `extension/panel/index.html` with `git checkout -- extension/panel/index.html`
  after the build and say so in the Log.
- Write `scripts/trigger-payoff-pane.test.mjs` as the SC4 proof over committed text through the pure
  readers of `scripts/trigger-payoff-readers.mjs`: it reads the 42 `PANEL_SURFACES` names and 10
  written route literals from the route table, the 42 `LOADERS` keys and the sample fact from the
  demo, the 204 digest rows from `extension/copy-digest.json`, the copy record and M061 counts, the
  budget constants and the pane and join texts; it executes the pane over the join's answer and over
  crafted answers and asserts every rendered line is one of its labels joined to a value the answer
  carries, the `moved` values render verbatim and the `cannot-tell` reason word prints with no
  trigger string and no state movement; and it carries the named in-memory mutants of the contract
  and of E13, E14 and the dismissed edge E19: an added or omitted route entry, loader key, fact,
  ordered path, M061 count or copy-record row, a second surface or digest row, a sentence, cause,
  remedy or schematic in the pane, a trimmed or rounded value, a fact inlined from another answer, a
  pane line the join did not produce and a title, assertion or annotation claiming the panel was
  driven or a live capture taken — each redden naming the item it changed; the suite writes no file,
  builds nothing and starts no browser or panel drive.
- Append `scripts/trigger-payoff-pane.test.mjs`'s `SUITE_DIFF_REASONS` row to
  `scripts/gate-integrity.test.mjs` after its last block so no cited line above moves. Touch no
  fixture, install nothing, add no dependency and add no `chrome.*` mock, manifest entry or message
  type (N10).

- Every suite the pinned-file closure names on a file this task changes is declared here and re-run
  where its assertion moves, so a landing cannot red a suite it did not declare; no earlier assertion
  is weakened and no expected count is loosened.

## Interface contract

Byte-identical across the tasks that share it:

```js
// extension/trigger-payoff.js — the pure trigger-payoff join over the record M082 writes
function triggerPayoff(record) {
  return { state, blocks, limit, reason, observed };
}
```

`state` is one of `answered` or `cannot-tell`.

`blocks` is one row per block the record carries, in the record's own `blocks` order and never
re-sorted, each row `{ id, triggers, beforeState, beforeIncrementalHydrationState, afterState,
afterIncrementalHydrationState, outcome, reason }`: `id` is the block's `blockId` verbatim; `outcome`
is `moved` or `cannot-tell`. On a `moved` row `triggers` is the configured trigger strings array the
block's `after` observation carries, verbatim and in the record's own order, `beforeState`,
`beforeIncrementalHydrationState`, `afterState` and `afterIncrementalHydrationState` are the two
observations' own `state` and `incrementalHydrationState` values verbatim, and `reason` is `null`. On
a `cannot-tell` row `triggers` and the four state values are `null` and `reason` is one closed reason
word.

`state` is `answered` when the record is readable and at least one block row has outcome `moved`; it
is `cannot-tell` otherwise.

`limit` is `observation-window-pairing-no-recorded-fired-trigger` when `state` is `answered`, else
`null`.

`reason` is `null` when `state` is `answered`; otherwise one closed reason word:
`no-observed-move`, `no-paired-observation`, `zero-configured-triggers`,
`shared-or-unreadable-observation` or `record-unreadable`, the record's own first cannot-tell cause
in its block order, and `record-unreadable` when the record or a row cannot be read.

`observed` quotes the inputs the join was handed and adds nothing: `{ blockCount, observationCount,
observation }` with `observation` the record's observation object verbatim or `null`.

A block answers a `moved` row only when the record is readable, the block row carries string
`blockId`, `beforeId` and `afterId`, both referenced observations exist and are unshared, the
`before` observation carries `side: 'before'` and the `after` observation carries `side: 'after'`,
each observation carries exactly the nine `DEFER_FIELDS`, the `after` observation's `triggers` array
carries at least one string, and the two observations' `state` or `incrementalHydrationState` differ.
The pairing is the record's own before/after observation pairing, never a fired-trigger claim the
defer record does not carry. The join reads only the record it is handed — no DOM, no page global
(`ng`, `performance`, `window`, `document`), no `chrome.*`, no clock, no URL, no network, no
`process` or `require` and no second record — and writes nothing into the record it is handed.

The join publishes on the global object of whatever world loaded it
`globalThis.angularAiTriggerPayoff` and `globalThis.triggerPayoff` (the same function), beside
`DEFER_FIELDS` (the nine defer-record fields `type`, `state`, `incrementalHydrationState`,
`hasErrorBlock`, `loadingBlock`, `placeholderBlock`, `triggers`, `hostNode`, `rootNodes`),
`PAIRING_FIELDS` (`observation`, `observations`, `blocks`, `blockId`, `observationId`, `beforeId`,
`afterId`, `side`), `STATES`, `OUTCOMES` and `REASONS` (the closed lists above), and `LIMIT` (the
limit word above).

## Intent coverage

- SC4

## Acceptance criteria

1. `apps/angular-ai-devtools/src/app/panel-trigger-payoff.ts` imports nothing at runtime, declares
   no global CSS, reads no page, record or global, declares no sentence of its own (its whole copy is
   a label table, `extension/copy-digest.json` stays at 204 rows and the copy record keeps 31
   surfaces and 213 sentences), and renders the join's state word, the block's configured trigger
   strings each on its own line, the before and after states only where the join answered a move,
   the stated limit where carried and the named cannot-tell reason otherwise; a mutant adding a
   sentence, cause, remedy, schematic, suggestion or unreturned line reddens naming the pane and the
   line (E14).
2. SC4 is held and `scripts/trigger-payoff-pane.test.mjs` proves it: the pane renders exactly the
   join's answer from a short fact list, values verbatim, every line it writes is one of its labels
   joined to a value the answer carries, and a mutant formatting, rounding, trimming, case-folding or
   HTML-escaping a value or rendering a line the join did not produce reddens naming the line and the
   value it changed (E13, E14).
3. Every enumerating pin moves in one landing: `PANEL_SURFACES` carries 42 names, `LOADERS` 42 keys,
   the written route literals stay 10 and `orderedPaths` is 52; `research/raw/m061-surface.json`'s
   counts read 42 surfaces, 42 loader keys and 52 ordered paths with 204 digest rows and the copy
   record's 31 surfaces and 213 sentences unchanged, and its `surfaces` list gains the one new row,
   re-derived by its own armed writer `M061_CAPTURE=1 node --test scripts/copy-check.test.mjs`; a
   second armed run moves no byte and the unarmed `scripts/copy-check.test.mjs` and
   `scripts/panel-copy.test.mjs` are green; a mutant omitting any one route entry, loader key, fact,
   ordered path, census count or copy-record row, or adding a second surface or digest row, reddens
   naming the missing or added item (E13).
4. The sample fact in `apps/angular-ai-devtools/src/app/panel-demo.ts` `FACTS` is the shipped
   join's own answer over `research/raw/m082-trigger-payoff-record.json`; `panel-demo.spec.ts`
   re-derives it by evaluating `extension/trigger-payoff.js` from its committed text and holds the
   fact field for field; a mutant inlining a different fact reddens naming both the record and the
   fact it changed.
5. `apps/angular-ai-devtools/src/app/app.spec.ts`, `chat-entry.component.spec.ts`,
   `page-picker.component.spec.ts`, `panel-demo.spec.ts`, `scripts/panel-routes.test.mjs`,
   `scripts/panel-copy.test.mjs` and `scripts/component-search.test.mjs` carry the moved surface
   list, written route and citation lines, with every earlier cited line above each edit kept at its
   number and no earlier assertion weakened or expected count loosened.
6. `MILESTONE_BUDGET_MOVE` in `scripts/panel-bundle-budget.test.mjs` names `M082`, states M082's
   measured eager share and its measured byte total with the eager file evidence, keeps
   `PRE_MILESTONE_INITIAL_KB` at 535.44 kB and `EXPECTED_INITIAL_BUDGET` at 520kb/1mb, and
   `scripts/panel-bundle-budget.test.mjs` and `scripts/image-budget.test.mjs` are green on the fresh
   build; `extension/panel/index.html` is restored with
   `git checkout -- extension/panel/index.html` after the rebuild and the Log says so.
7. `scripts/gate-integrity.test.mjs` carries a `SUITE_DIFF_REASONS` row for
   `scripts/trigger-payoff-pane.test.mjs` appended after its last block, moving no cited line above
   it; the Verify runs the build, the armed copy-check re-derivation and the node suites,
   `npx nx run angular-ai-devtools:test`, the restore, `npm run check` and ends with
   `npx prettier --check` on every touched file; the Log records the moved counts, the census bytes
   and sha256 before and after, the budget reading after the rebuild and that no fixture, dependency,
   mock, manifest entry or message type was added, and the placeholder Log line names no path.
8. The Verify exits 0 over the built tree and every mutant is applied to an in-memory copy so the
   tree is never written; no test title, assertion or annotation claims the DevTools panel was
   driven, a browser was opened, the SSR fixture was served or a live capture was taken (E19, N12).

## Verify

```bash
node scripts/ensure-sidecar-deps.mjs && npx nx run angular-ai-devtools:build-extension && M061_CAPTURE=1 node --experimental-strip-types --test scripts/copy-check.test.mjs scripts/trigger-payoff-pane.test.mjs scripts/panel-routes.test.mjs scripts/panel-copy.test.mjs scripts/panel-bundle-budget.test.mjs scripts/image-budget.test.mjs scripts/component-search.test.mjs && npx nx run angular-ai-devtools:test && git checkout -- extension/panel/index.html && npm run check && npx prettier --check apps/angular-ai-devtools/src/app/panel-trigger-payoff.ts apps/angular-ai-devtools/src/app/app.routes.ts apps/angular-ai-devtools/src/app/panel-demo.ts apps/angular-ai-devtools/src/app/app.spec.ts apps/angular-ai-devtools/src/app/chat-entry.component.spec.ts apps/angular-ai-devtools/src/app/page-picker.component.spec.ts apps/angular-ai-devtools/src/app/panel-demo.spec.ts scripts/panel-routes.test.mjs scripts/panel-copy.test.mjs scripts/panel-bundle-budget.test.mjs scripts/image-budget.test.mjs scripts/component-search.test.mjs scripts/copy-check.test.mjs scripts/trigger-payoff-pane.test.mjs scripts/gate-integrity.test.mjs research/raw/m061-surface.json
```

## Log

- pending — sliced by the planner at M082's plan gate. This Log records the moved surface, loader key and ordered path counts, the M061 census readings before and after, the arm that re-derived it, the declared budget move with its measured byte total, the restore of the tracked panel entry and that no fixture, dependency or mock was added, with no path named here.
- 2026-12-17: task reset to pending — plan-files named head-pinned research/raw/m081-verdict-claims.json (capture.head b334115bb2094b0797307cd6dac5faca87f1a6ec, captured at M081, capture contract not pinned by T005): declaring its reader suite scripts/trigger-payoff-inputs.test.mjs instead of the record
- 2026-12-17: task reset to pending — plan-files named head-pinned research/raw/m082-trigger-payoff-inputs.json (capture.head bcab982ab0aa17c5a61c0c7c61dfbe21f4981ec2, captured at M082 T001, capture contract not pinned by T005): declaring its reader suite scripts/trigger-payoff-record-shape.test.mjs instead of the record
- 2026-12-17: landed T005 (SC4). Added the one lazy panel surface `trigger-payoff` (`apps/angular-ai-devtools/src/app/panel-trigger-payoff.ts`), its route in `apps/angular-ai-devtools/src/app/app.routes.ts` and its key and sample fact in `apps/angular-ai-devtools/src/app/panel-demo.ts`; moved `PANEL_SURFACES` 41 -> 42 names, `LOADERS` 41 -> 42 keys, written routes stay 10, ordered paths 51 -> 52, digest rows stay 204, copy record stays 31 surfaces / 213 sentences. Re-derived the M061 census `research/raw/m061-surface.json` with its own armed writer `M061_CAPTURE=1 node --test scripts/copy-check.test.mjs`: counts moved to 42 surfaces / 42 loader keys / 52 ordered paths with 204 digest rows, 31 copy-record surfaces and 213 sentences, the revision prose and `counts.what` state the M082 move, the `surfaces` list gained the twentieth row for `panel-trigger-payoff.ts`, and a second armed run moved no byte; census bytes and sha256 before the armed write were 70,755 B / `540964ca7058e2104a5e5b1452bda2130e3463811a9691ad8637e9408fa4b2` (HEAD baseline 68,976 B / `46f651a8b06657b897c8575587d09ae15635975381cc8a25eb7ba94192835f7e`) and after it 71,472 B / `91c886d9ccf12867981aaf8eb45698863247e609ccc52e6366934d52cca2e0da`; the unarmed `scripts/copy-check.test.mjs` and `scripts/panel-copy.test.mjs` are green. Declared the bundle move in `scripts/panel-bundle-budget.test.mjs`: `MILESTONE_BUDGET_MOVE` names `M082` with costKb 75.99 (0.02 kB M082 share), cumulative ceiling 611.43 kB; `PRE_MILESTONE_INITIAL_KB` stays 535.44 kB and `EXPECTED_INITIAL_BUDGET` stays 520kb/1mb; a plain `npx nx run angular-ai-devtools:build-extension` measured 611,424 B (611.42 kB) over the eleven eager files with `main.js` 162,372 B (grew 18 B from 162,354 B). After the build and tests, `extension/panel/index.html` was restored with `git checkout -- extension/panel/index.html` as required. Added the SC4 proof `scripts/trigger-payoff-pane.test.mjs` (10 tests: E14 rendering and contract mutants, E13 pin/fact/budget mutants, E19 static/claim mutants and the read-only seal) and appended its `SUITE_DIFF_REASONS` row to `scripts/gate-integrity.test.mjs`; no fixture, dependency, `chrome.*` mock, manifest entry or message type was added, and no record was hand-edited.
- Landed paths: `apps/angular-ai-devtools/src/app/panel-trigger-payoff.ts`, `apps/angular-ai-devtools/src/app/app.routes.ts`, `apps/angular-ai-devtools/src/app/panel-demo.ts`, `apps/angular-ai-devtools/src/app/app.spec.ts`, `apps/angular-ai-devtools/src/app/chat-entry.component.spec.ts`, `apps/angular-ai-devtools/src/app/page-picker.component.spec.ts`, `apps/angular-ai-devtools/src/app/panel-demo.spec.ts`, `scripts/panel-routes.test.mjs`, `scripts/panel-copy.test.mjs`, `scripts/panel-bundle-budget.test.mjs`, `scripts/image-budget.test.mjs`, `scripts/component-search.test.mjs`, `scripts/copy-check.test.mjs`, `research/raw/m061-surface.json`, `extension/panel/index.html`, `scripts/trigger-payoff-pane.test.mjs`, `scripts/gate-integrity.test.mjs`, `extension/trigger-payoff.js`, `scripts/trigger-payoff-readers.mjs`, `apps/angular-ai-devtools-extension-e2e/src/extension-proof.spec.ts`, `scripts/ds-story-variants.test.mjs`, `scripts/m074-verdict-claims.test.mjs`, `scripts/m079-verdict-claims.test.mjs`, `scripts/prompt-capability-unchanged.test.mjs`, `scripts/tutor-record-shapes.test.mjs`, `scripts/recordings-manifest.test.mjs`, `scripts/defer-payload-unchanged.test.mjs`, `scripts/extension-playwright-assertions.test.mjs`, `scripts/prompt-capability-guide.test.mjs`, `scripts/defer-payload-record-shape.test.mjs`, `scripts/defer-payload-cost-inputs.test.mjs`, `scripts/showcase-panel-unchanged.test.mjs`, `scripts/capability-guidance-inputs.test.mjs`, `scripts/m081-verdict-claims.test.mjs`, `scripts/showcase-stories-inputs.test.mjs`, `scripts/prompt-capability.test.mjs`, `scripts/tutor-answer.test.mjs`, `scripts/defer-payload-pane.test.mjs`, `apps/angular-ai-devtools/src/app/panel-guard-phase.spec.ts`, `apps/angular-ai-devtools/src/app/panel-outlet.spec.ts`, `apps/angular-ai-devtools/src/app/story-explain.component.spec.ts`, `scripts/chunk-failure-claims.test.mjs`, `scripts/chunk-failure-copy.test.mjs`, `scripts/defer-payload-cannot-tell.test.mjs`, `scripts/defer-payload-cost.test.mjs`, `scripts/ds-panel-unchanged.test.mjs`, `scripts/ds-story-inputs.test.mjs`, `scripts/ds-story-mutants.test.mjs`, `apps/angular-ai-devtools-extension-e2e/src/extension.spec.ts`, `scripts/ds-tokens.test.mjs`, `scripts/field-binder-record.test.mjs`, `scripts/gate-integrity-default-tasks.test.mjs`, `scripts/guard-record-shapes.test.mjs`, `scripts/guard-verdict-claims.test.mjs`, `scripts/head-record.test.mjs`, `scripts/locale-correctness-shapes.test.mjs`, `scripts/m067-verdict-claims.test.mjs`, `scripts/m068-verdict-claims.test.mjs`, `scripts/m069-verdict-claims.test.mjs`, `scripts/m072-verdict-claims.test.mjs`, `scripts/m073-verdict-claims.test.mjs`, `scripts/m075-verdict-claims.test.mjs`, `scripts/m076-verdict-claims.test.mjs`, `scripts/m077-verdict-claims.test.mjs`, `scripts/m078-verdict-claims.test.mjs`, `scripts/m080-verdict-claims.test.mjs`, `scripts/navigation-blocking.test.mjs`, `scripts/nx-config-policy.test.mjs`, `scripts/outlet-record-shapes.test.mjs`, `scripts/outlet-verdict-claims.test.mjs`, `scripts/panel-confirm-gate.test.mjs`, `scripts/panel-styles.test.mjs`, `scripts/showcase-data.test.mjs`, `scripts/showcase-inventory.test.mjs`, `scripts/story-explain-inputs.test.mjs`, `scripts/story-explain-mutants.test.mjs`, `scripts/story-gap-inputs.test.mjs`, `scripts/story-gap-mutants.test.mjs`, `scripts/storybook-mutants.test.mjs`, `scripts/teardown-leak-shapes.test.mjs`, `scripts/token-baseline.test.mjs`, `scripts/tutor-signals-shapes.test.mjs`, `tests/held-out/fixture-explainers-unchanged.test.mjs`, `scripts/story-explain.test.mjs`, `scripts/story-gap.test.mjs`, `scripts/teardown-leak.test.mjs`, `scripts/trigger-payoff-inputs.test.mjs`, `scripts/trigger-payoff-record-shape.test.mjs` — each is read from this tree, ready.
