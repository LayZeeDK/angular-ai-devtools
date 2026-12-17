# DEF-S1 — What byte cost does the page expose for a deferred chunk?

Recorded: 2026-12-17
Verdict: answered

## Question

The roadmap entry's own gate question (`.project/ROADMAP.md:2762`, `:2766`): what byte cost does the
page expose for a deferred chunk, so that the milestone can read "the byte cost of the chunk a defer
block loaded, read from the defer block record and the loaded resource" (`.project/ROADMAP.md:2746`)
and decide whether a block with no loaded chunk reports cannot-tell (`:2759`)? Family gates
`DEF-S1..S5` are not rows of `docs/feature-proposals.md`'s `S1-S23` table (backlog `Gate spelling`,
`plans/angular-ai-devtools-program-backlog.md:58-62`); the question is carried in the entry's Risks
and Open questions only.

## Method

Node-side measurement of the repository only, no browser drive and no dependency install: search the
product sources for any defer/payload/resource-timing reading; read the installed Angular 22.1.8
package's public typings and defer implementation (`node_modules/@angular/core`); read the committed
SSR-fixture observations (`research/raw/ssr-defer.json`, measured against Angular 22.2.2 per
`research/16-ssr-runtime.md:8-10`, `:160-176`; `research/raw/ssr-transfer.json`) and the S13
resource-timing survey (`research/spikes/s13-answer.md:182-192`); inspect the fixture source and what
is installed in it. `lars-gsd.bat spikes --repo <root>` lists only `M037 signal-forms-doctor: S9
answered ...` because `DEF-S*` is not a bare `Gate: S<n>` line, and `lars-gsd.bat spike-record DEF-S1
--question ...` prints `usage: gsd.ts spike-record <S<n>> --question "<what the spike settles>"
[--apply]` (its regex accepts `S<n>` only), so this answer is written in the same skeleton shape at
the loop prompt's path `.project/research/<spike>-<slug>.md`.

## Commands and output

```
$ git rev-parse --abbrev-ref HEAD && git rev-parse --short HEAD && git status --short
gsd-path/M081
058c7568
(no output)

$ git grep -il -e deferBlock -e getControlFlowBlocks -e getDeferBlocks -e templateDefer \
    -e resourceTiming -e PerformanceResourceTiming -e transferSize -e encodedBodySize \
    -e initiatorType -- apps extension scripts | wc -l
0

$ git grep -il 'defer' -- apps extension scripts
apps/angular-ai-devtools/src/app/panel-demo.ts
extension/error-digest.json
scripts/after-render-fixture.test.mjs
scripts/docs-correction.test.mjs
scripts/generate-error-digest.mjs
scripts/held-out-corpus.mjs
scripts/held-out-corpus.test.mjs
scripts/stability-measure.test.mjs
```
The 8 `defer` files are unrelated to defer blocks: `panel-demo.ts:929` names the
`stale-view-deferred` fixture route, `extension/error-digest.json` and
`scripts/generate-error-digest.mjs` carry the NG0750/NG0751 message text, and the rest use "defer" as
a verb ("defer a test", "deferred snapshot").

```
$ node -p "require('./node_modules/@angular/core/package.json').version"
22.1.8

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

$ grep -n 'ɵgetControlFlowBlocks(node' node_modules/@angular/core/types/core.d.ts
8785:    ɵgetControlFlowBlocks(node: Node): ControlFlowBlock[];

$ awk 'NR>=11791 && NR<=11808 {print NR": "$0}' node_modules/@angular/core/fesm2022/_debug_node-chunk.mjs
11791:       return {
11792:         type: ControlFlowBlockType.Defer,
11793:         state: stringifyState(lDetails[DEFER_BLOCK_STATE]),
11794:         incrementalHydrationState: hydrationState,
11795:         hasErrorBlock: tDetails.errorTmplIndex !== null,
11796:         loadingBlock: {
11797:           exists: tDetails.loadingTmplIndex !== null,
11798:           minimumTime: tDetails.loadingBlockConfig?.[MINIMUM_SLOT] ?? null,
11799:           afterTime: tDetails.loadingBlockConfig?.[LOADING_AFTER_SLOT] ?? null
11800:         },
11801:         placeholderBlock: {
11802:           exists: tDetails.placeholderTmplIndex !== null,
11803:           minimumTime: tDetails.placeholderBlockConfig?.[MINIMUM_SLOT] ?? null
11804:         },
11805:         triggers: tDetails.debug?.triggers ? Array.from(tDetails.debug.triggers).sort() : [],
11806:         hostNode: lContainer[HOST],
11807:         rootNodes
11808:       };

$ awk 'NR>=3031 && NR<=3063 {print NR": "$0}' node_modules/@angular/core/types/_debug_node-chunk.d.ts
3031:     dependencyResolverFn: DependencyResolverFn | null;
3032:     /**
3033:      * Keeps track of the current loading state of defer block dependencies.
3034:      */
3035:     loadingState: DeferDependenciesLoadingState;
3036:     /**
3037:      * Dependency loading Promise. This Promise is helpful for cases when there
3038:      * are multiple instances of a defer block (e.g. if it was used inside of an *ngFor),
3039:      * which all await the same set of dependencies.
3040:      */
3041:     loadingPromise: Promise<unknown> | null;
3042:     /**
3043:      * List of providers collected from all NgModules that were imported by
3044:      * standalone components used within this defer block.
3045:      */
3046:     providers: Provider[] | null;
3047:     /**
3048:      * List of hydrate triggers for a given block
3049:      */
3050:     hydrateTriggers: Map<DeferBlockTrigger, HydrateTriggerDetails | null> | null;
3051:     /**
3052:      * Defer block flags, which should be used for all
3053:      * instances of a given defer block (the flags that should be
3054:      * placed into the `TDeferDetails` at runtime).
3055:      */
3056:     flags: TDeferDetailsFlags;
3057:     /**
3058:      * Tracks debugging information about the deferred block.
3059:      */
3060:     debug: {
3061:         /** Text representations of the block's triggers. */
3062:         triggers?: Set<string>;
3063:     } | null;

$ awk 'NR>=13257 && NR<=13277 {print NR": "$0}' node_modules/@angular/core/fesm2022/_debug_node-chunk.mjs
13257:   tDetails.loadingState = DeferDependenciesLoadingState.IN_PROGRESS;
13258:   invokeTriggerCleanupFns(1, lDetails);
13259:   let dependenciesFn = tDetails.dependencyResolverFn;
13260:   if (ngDevMode) {
13261:     const deferDependencyInterceptor = injector.get(DEFER_BLOCK_DEPENDENCY_INTERCEPTOR, null, {
13262:       optional: true
13263:     });
13264:     if (deferDependencyInterceptor) {
13265:       dependenciesFn = deferDependencyInterceptor.intercept(dependenciesFn);
13266:     }
13267:   }
13268:   const removeTask = injector.get(PendingTasks).add();
13269:   if (!dependenciesFn) {
13270:     tDetails.loadingPromise = Promise.resolve().then(() => {
13271:       tDetails.loadingPromise = null;
13272:       tDetails.loadingState = DeferDependenciesLoadingState.COMPLETE;
13273:       removeTask();
13274:     });
13275:     return tDetails.loadingPromise;
13276:   }
13277:   tDetails.loadingPromise = Promise.allSettled(dependenciesFn()).then(results => {
```
The internal `TDeferBlockDetails` fields (lines 3031-3063) are not returned by
`getControlFlowBlocks`; loading calls the compiler-generated `dependenciesFn()` (line 13277) and
stores only the loading state/promise, keeping no resource URL or byte count.

```
$ node -e 'const r=require("./research/raw/ssr-defer.json"); const b=r.before.blocks["app-root"].find(x=>x.type===0); const a=r.after.blocks["app-root"].find(x=>x.type===0); console.log(JSON.stringify({beforeKeys:Object.keys(b),before:{state:b.state,incrementalHydrationState:b.incrementalHydrationState,triggers:b.triggers,hasErrorBlock:b.hasErrorBlock,loadingBlock:b.loadingBlock,placeholderBlock:b.placeholderBlock,hostNode:b.hostNode,rootNodes:b.rootNodes},after:{state:a.state,incrementalHydrationState:a.incrementalHydrationState,triggers:a.triggers}}));'
{"beforeKeys":["type","state","incrementalHydrationState","hasErrorBlock","loadingBlock","placeholderBlock","triggers","hostNode","rootNodes"],"before":{"state":"initial","incrementalHydrationState":"dehydrated","triggers":["hydrate on interaction","on idle"],"hasErrorBlock":false,"loadingBlock":{"exists":false,"minimumTime":null,"afterTime":null},"placeholderBlock":{"exists":true,"minimumTime":null},"hostNode":"<!--ngh=d0-->","rootNodes":["<app-deferred>"]},"after":{"state":"complete","incrementalHydrationState":"hydrated","triggers":["hydrate on interaction","on idle"]}}

$ node -e 'const r=require("./research/raw/ssr-transfer.json"); console.log(JSON.stringify(r.results.map(x=>({path:x.path,resourceTimingApi:x.resourceTimingApi}))));'
[{"path":"/","resourceTimingApi":[]},{"path":"/?transfer=0","resourceTimingApi":[{"name":"http://localhost:4223/api/items","initiatorType":"fetch","startTime":51,"duration":5,"transferSize":372,"responseStatus":200}]},{"path":"/client","resourceTimingApi":[{"name":"http://localhost:4223/api/items","initiatorType":"fetch","startTime":49,"duration":7,"transferSize":300,"responseStatus":200}]}]

$ grep -n '@defer\|@placeholder' spikes/ng222-ssr/src/app/page.ts
15:    @defer (hydrate on interaction) {
17:    } @placeholder {

$ ls spikes/ng222-ssr/node_modules
ls: cannot access 'spikes/ng222-ssr/node_modules': No such file or directory

$ find spikes/ng222-ssr -maxdepth 2 -name dist
(no output)
```

`research/spikes/s13-answer.md:186,188,190` measured the browser's Resource Timing surface on the
portal at attach: `performance.getEntriesByType('resource')` handed over the whole page-load history
including `main.js`, `styles.css`, `client`, `env.mjs` with `start`, `duration`, `initiatorType` and
`transferSize`; the buffer is capped at 250 entries, oldest kept and newest dropped, with
`resource-buffer-full` the named absence when an entry was dropped. `research/16-ssr-runtime.md:175`
records "No timings: the block reports configured `minimumTime` and `afterTime`, not when it loaded
or hydrated".

## Verdict

answered

## What this settles

- The defer block record available on the page — `ng.ɵgetControlFlowBlocks(node)`'s `DeferBlockData` —
  exposes **no byte cost, no chunk name or URL, and no timing**. It exposes only `type`, `state`,
  `incrementalHydrationState`, `hasErrorBlock`, `loadingBlock`, `placeholderBlock`, `triggers`,
  `hostNode` and `rootNodes`.
- The page's only byte-cost observable is the browser's **Resource Timing** entries, per loaded
  resource: the committed shape is `{ name, initiatorType, startTime, duration, transferSize,
  responseStatus }` (`research/raw/ssr-transfer.json`). The browser API also defines
  `encodedBodySize` and `decodedBodySize`, but no committed recording in this repository carries
  them, so `transferSize` is the byte field this milestone can read as measured data.
- There is **no recorded join** from a defer block to a loaded resource: neither side carries the
  other's identity, and no product source reads either side today (`apps`, `extension` and `scripts`
  match 0 files for `PerformanceObserver`, `getEntriesByType`, `transferSize`, `encodedBodySize`,
  `initiatorType`).
- The SSR fixture's committed defer observation (`research/raw/ssr-defer.json`) carries the block
  before and after hydration and **no resource entry** for it; the fixture has no installed
  `node_modules` and no built output at this head, and changing the fixture or build to make a payload
  appear is a roadmap scope-out (`.project/ROADMAP.md:2753`).
- Therefore M081 is re-scoped by this answer: the milestone writes the record from the two existing
  reads (`ng.ɵgetControlFlowBlocks` and Resource Timing), pairs a block with a completed entry only by
  its own recorded observation window and states that attribution limit, reads the byte cost from the
  paired entry's `transferSize`, and reports `cannot-tell` (never zero) for a block with no loaded
  chunk, a non-numeric `transferSize` or an unattributable/shared entry. The SSR fixture's recorded
  block is the cannot-tell case; the positive case is proven node-side over the record's labelled
  paired sample.

## What this does not settle

- The actual byte size of the SSR fixture's deferred chunk was not measured: no live capture was
  taken, the fixture has no installed dependencies or build here, and a browser drive is not part of
  this boundary.
- Whether a live observation window on the SSR fixture captures exactly one resource entry for the
  defer block (and whether that entry's `transferSize` is non-zero under the dev server or cache) is
  unmeasured.
- The values of `encodedBodySize` / `decodedBodySize` and cross-origin Resource Timing exposure
  without `Timing-Allow-Origin` are not measured in this repository.
