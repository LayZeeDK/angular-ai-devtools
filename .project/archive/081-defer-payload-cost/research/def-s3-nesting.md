# DEF-S3 — Does the defer block record expose nesting?

Recorded: 2026-12-17
Verdict: answered

## Question

The roadmap entry's gate question (`.project/ROADMAP.md:2828`, `:2832`): whether the defer block
record exposes nesting, so M083 can explain "the parent and child relationship among nested defer
blocks and their recorded states" (`.project/ROADMAP.md:2812`) and not infer an order the record does
not carry (`:2819`).

## Method

Node-side reading of the installed Angular typings, the `getControlFlowBlocks`/`deferBlockFinder`
implementation, the committed SSR-fixture observation `research/raw/ssr-defer.json`, and a search of
the fixture for nested `@defer` blocks. No browser drive.

## Commands and output

```
$ awk 'NR>=8694 && NR<=8720 {print NR": "$0}' node_modules/@angular/core/types/core.d.ts
8694: interface DeferBlockData extends ControlFlowBlockDataBase {
8695:     type: ControlFlowBlockType.Defer;
8696:     /** Current state of the block. */
8697:     state: 'placeholder' | 'loading' | 'complete' | 'error' | 'initial';
8698:     /** Hydration state of the block. */
8699:     incrementalHydrationState: 'not-configured' | 'hydrated' | 'dehydrated';
8700:     /** Wherther the block has a connected `@error` block. */
8701:     hasErrorBlock: boolean;
8702:     /** Information about the connected `@loading` block. */
8703:     loadingBlock: {
8704:         /** Whether the block is defined. */
8705:         exists: boolean;
8706:         /** Minimum amount of milliseconds that the block should be shown. */
8707:         minimumTime: number | null;
8708:         /** Amount of time after which the block should be shown. */
8709:         afterTime: number | null;
8710:     };
8711:     /** Information about the connected `@placeholder` block. */
8712:     placeholderBlock: {
8713:         /** Whether the block is defined. */
8714:         exists: boolean;
8715:         /** Minimum amount of time that block should be shown. */
8716:         minimumTime: number | null;
8717:     };
8718:     /** Stringified version of the block's triggers. */
8719:     triggers: string[];
8720: }

$ awk 'NR>=11739 && NR<=11746 {print NR": "$0}' node_modules/@angular/core/fesm2022/_debug_node-chunk.mjs
11739: function getControlFlowBlocks(node) {
11740:   const lView = getLContext(node)?.lView;
11741:   if (lView) {
11742:     return findControlFlowBlocks(node, lView);
11743:   }
11744:   return [];
11745: }
11746: const deferBlockFinder = ({

$ awk 'NR>=11806 && NR<=11808 {print NR": "$0}' node_modules/@angular/core/fesm2022/_debug_node-chunk.mjs
11806:         hostNode: lContainer[HOST],
11807:         rootNodes
11808:       };

$ node -e 'const r=require("./research/raw/ssr-defer.json"); for (const phase of ["before","after"]){ console.log(phase); for (const [sel, blocks] of Object.entries(r[phase].blocks)) console.log(" ", JSON.stringify(sel), blocks.map(b=>b.type===0?{type:b.type,state:b.state}:{type:b.type,items:b.items.length})); }'
before
   "body" []
   "app-root" [ { type: 1, items: 3 }, { type: 0, state: 'initial' } ]
   "app-page" [ { type: 1, items: 3 }, { type: 0, state: 'initial' } ]
   "app-page h1" [ { type: 1, items: 3 } ]
after
   "body" []
   "app-root" [ { type: 1, items: 3 }, { type: 0, state: 'complete' } ]
   "app-page" [ { type: 1, items: 3 }, { type: 0, state: 'complete' } ]
   "app-page h1" [ { type: 1, items: 3 } ]

$ grep -rn '@defer\|@placeholder' spikes/ng222-ssr/src
spikes/ng222-ssr/src/app/page.ts:15:    @defer (hydrate on interaction) {
spikes/ng222-ssr/src/app/page.ts:17:    } @placeholder {
```

The `DeferBlockData` keys are exactly `["type", "state", "incrementalHydrationState",
"hasErrorBlock", "loadingBlock", "placeholderBlock", "triggers", "hostNode", "rootNodes"]`; there is
no parent id, child list, depth or nesting field. `findControlFlowBlocks` recurses into view
containers (`_debug_node-chunk.mjs:11870-11878`), and the same block is returned under both
`app-root` and `app-page` because both views contain its host node; `app-page h1` returns only the
`@for` block because the defer block's native host is not contained in the `h1`. The SSR fixture has
exactly one `@defer` block and no `@defer` inside it.

## Verdict

answered

## What this settles

- The defer block record carries **no explicit nesting identifier**: no parent/child field, no depth,
  no sibling list, and no load order or timing (the record's only times are configured
  `minimumTime`/`afterTime`, `research/16-ssr-runtime.md:175-176`).
- The only nesting evidence the record carries is structural: each block reports `hostNode` and
  `rootNodes`. A parent/child relation is observable only when a query returns both blocks and one
  block's `hostNode` is contained in (or equal to a node inside) another block's `rootNodes`; the same
  block can appear once per queried ancestor, so results must be de-duplicated by host identity before
  containment is read.
- Any "which loaded first" claim is not in the record: ordering among nested blocks is **cannot-tell**
  unless a record observes state transitions over a window and states that it is an observation, not a
  recorded load order. M083 is narrowed to DOM-containment nesting with a named cannot-tell for load
  order.

## What this does not settle

- How a nested block inside a dehydrated/incremental-hydration parent appears was not measured: the
  SSR fixture has one block only, and `ngh`/transfer-state root collection for a nested block is
  unobserved.
- Real nesting on the portal or fixture was not driven; the containment rule is derived from the
  record's own two node fields and the committed single-block observation.
