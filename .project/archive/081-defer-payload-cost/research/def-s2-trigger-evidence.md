# DEF-S2 — What trigger evidence does the defer block record carry?

Recorded: 2026-12-17
Verdict: answered

## Question

The roadmap entry's gate question (`.project/ROADMAP.md:2795`, `:2799`): what trigger evidence does
the defer block record carry, so M082 can read "the trigger that fired and the block state it moved,
read from the defer block record" (`.project/ROADMAP.md:2779`) and avoid guessing which trigger
fired when the record carries none (`:2786`)?

## Method

Node-side reading of the installed Angular typings and defer runtime plus the committed SSR-fixture
observation `research/raw/ssr-defer.json`, which records `ng.ɵgetControlFlowBlocks` output before and
after the `@defer (hydrate on interaction)` trigger. No browser drive, no dependency install.

## Commands and output

```
$ grep -n "Stringified version of the block's triggers" -A1 node_modules/@angular/core/types/core.d.ts
8718:    /** Stringified version of the block's triggers. */
8719:    triggers: string[];

$ awk 'NR>=11095 && NR<=11100 {print NR": "$0}' node_modules/@angular/core/fesm2022/_debug_node-chunk.mjs
11095: function trackTriggerForDebugging(tView, tNode, textRepresentation) {
11096:   const tDetails = getTDeferBlockDetails(tView, tNode);
11097:   tDetails.debug ??= {};
11098:   tDetails.debug.triggers ??= new Set();
11099:   tDetails.debug.triggers.add(textRepresentation);
11100: }

$ awk 'NR>=11805 && NR<=11805 {print NR": "$0}' node_modules/@angular/core/fesm2022/_debug_node-chunk.mjs
11805:         triggers: tDetails.debug?.triggers ? Array.from(tDetails.debug.triggers).sort() : [],

$ node -e 'const r=require("./research/raw/ssr-defer.json"); const b=r.before.blocks["app-root"].find(x=>x.type===0); const a=r.after.blocks["app-root"].find(x=>x.type===0); console.log(JSON.stringify({beforeKeys:Object.keys(b),before:{state:b.state,incrementalHydrationState:b.incrementalHydrationState,triggers:b.triggers},after:{state:a.state,incrementalHydrationState:a.incrementalHydrationState,triggers:a.triggers}}));'
{"beforeKeys":["type","state","incrementalHydrationState","hasErrorBlock","loadingBlock","placeholderBlock","triggers","hostNode","rootNodes"],"before":{"state":"initial","incrementalHydrationState":"dehydrated","triggers":["hydrate on interaction","on idle"]},"after":{"state":"complete","incrementalHydrationState":"hydrated","triggers":["hydrate on interaction","on idle"]}}

$ git grep -in 'trigger' -- apps extension ':!*.spec.ts' | grep -i 'defer\|deferBlock'
(no output)
```

The matching `trigger` hits in `apps`/`extension` are N1's change-detection `trigger` record
(`apps/angular-ai-devtools/src/app/update-cause-chain.ts`, `extension/agent-main.js`) and prompt
capability trigger labels (`extension-prompt.service.ts`), not defer triggers.
`research/16-ssr-runtime.md:175-176` records that the defer record carries no timings — only
configured `minimumTime` and `afterTime` — and `docs/feature-proposals.md:624` records the same
correction.

## Verdict

answered

## What this settles

- The defer block record carries the **configured trigger strings only**, as a sorted string array:
  `tDetails.debug.triggers` is populated by `trackTriggerForDebugging` as the block's trigger
  instructions evaluate, and `getControlFlowBlocks` returns `Array.from(...).sort()` or `[]`. The
  measured SSR block has `["hydrate on interaction", "on idle"]` before and after hydration — the
  same two strings, unchanged by the firing.
- The record carries **no evidence of which trigger fired**, no per-trigger state, and no timestamp or
  event of the firing. `state` moves from `initial` to `complete` and `incrementalHydrationState`
  from `dehydrated` to `hydrated`, but neither field names a trigger.
- M082 is therefore shaped as a **cannot-tell for the firing trigger**: it may render the configured
  trigger strings and the block state that moved, and any attribution of "which trigger fired" must
  come from an observation this milestone records (a state transition observed in a window), never
  from the defer record claiming a fired trigger.

## What this does not settle

- Trigger firing order, real timestamps and per-trigger payoff are not in any committed recording and
  were not measured live.
- Trigger strings emitted by custom `when` conditions or every Angular trigger spelling were not
  measured; only the SSR fixture's `hydrate on interaction` and implicit `on idle` are measured.
- Whether `tDetails.debug.triggers` is populated in every production build was not measured; the
  committed observation is a dev-mode page (`research/16-ssr-runtime.md:6`).
