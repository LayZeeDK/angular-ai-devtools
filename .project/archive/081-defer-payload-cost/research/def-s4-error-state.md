# DEF-S4 — Whether an @error block's state is readable

Recorded: 2026-12-17
Verdict: answered

## Question

The roadmap entry's gate question (`.project/ROADMAP.md:2861`, `:2865`): whether an `@error` block's
state is readable from the defer block record, so M084 can report "an @error block that showed,
naming its block and the error state it renders" (`.project/ROADMAP.md:2836`) without reporting an
error the record does not carry (`:2852`).

## Method

Node-side reading of the installed Angular typings and defer runtime, the committed SSR-fixture
observation `research/raw/ssr-defer.json`, and a search of the fixture for an `@error` block. No
browser drive.

## Commands and output

```
$ grep -n "state: 'placeholder'\|hasErrorBlock: boolean" node_modules/@angular/core/types/core.d.ts
8697:    state: 'placeholder' | 'loading' | 'complete' | 'error' | 'initial';
8701:    hasErrorBlock: boolean;

$ awk 'NR>=11791 && NR<=11796 {print NR": "$0}' node_modules/@angular/core/fesm2022/_debug_node-chunk.mjs
11791:       return {
11792:         type: ControlFlowBlockType.Defer,
11793:         state: stringifyState(lDetails[DEFER_BLOCK_STATE]),
11794:         incrementalHydrationState: hydrationState,
11795:         hasErrorBlock: tDetails.errorTmplIndex !== null,
11796:         loadingBlock: {

$ awk 'NR>=11882 && NR<=11897 {print NR": "$0}' node_modules/@angular/core/fesm2022/_debug_node-chunk.mjs
11882: function stringifyState(state) {
11883:   switch (state) {
11884:     case DeferBlockState.Complete:
11885:       return 'complete';
11886:     case DeferBlockState.Loading:
11887:       return 'loading';
11888:     case DeferBlockState.Placeholder:
11889:       return 'placeholder';
11890:     case DeferBlockState.Error:
11891:       return 'error';
11892:     case DeferBlockInternalState.Initial:
11893:       return 'initial';
11894:     default:
11895:       throw new Error(`Unrecognized state ${state}`);
11896:   }
11897: }

$ node -e 'const r=require("./research/raw/ssr-defer.json"); const b=r.before.blocks["app-root"].find(x=>x.type===0); const a=r.after.blocks["app-root"].find(x=>x.type===0); console.log(JSON.stringify({beforeKeys:Object.keys(b),before:{state:b.state,incrementalHydrationState:b.incrementalHydrationState,hasErrorBlock:b.hasErrorBlock,loadingBlock:b.loadingBlock,placeholderBlock:b.placeholderBlock,triggers:b.triggers,hostNode:b.hostNode,rootNodes:b.rootNodes},after:{state:a.state,incrementalHydrationState:a.incrementalHydrationState,hasErrorBlock:a.hasErrorBlock,triggers:a.triggers}}));'
{"beforeKeys":["type","state","incrementalHydrationState","hasErrorBlock","loadingBlock","placeholderBlock","triggers","hostNode","rootNodes"],"before":{"state":"initial","incrementalHydrationState":"dehydrated","hasErrorBlock":false,"loadingBlock":{"exists":false,"minimumTime":null,"afterTime":null},"placeholderBlock":{"exists":true,"minimumTime":null},"triggers":["hydrate on interaction","on idle"],"hostNode":"<!--ngh=d0-->","rootNodes":["<app-deferred>"]},"after":{"state":"complete","incrementalHydrationState":"hydrated","hasErrorBlock":false,"triggers":["hydrate on interaction","on idle"]}}

$ grep -rn '@defer\|@error\|@loading\|@placeholder' spikes/ng222-ssr/src
spikes/ng222-ssr/src/app/page.ts:15:    @defer (hydrate on interaction) {
spikes/ng222-ssr/src/app/page.ts:17:    } @placeholder {
```

The `DeferBlockData` keys are `["type", "state", "incrementalHydrationState", "hasErrorBlock",
"loadingBlock", "placeholderBlock", "triggers", "hostNode", "rootNodes"]`: there is no error object,
error message, thrown value or failure reason field. The fixture source has no `@error` block, so its
committed observation has `hasErrorBlock: false` and never enters `state: "error"`.

## Verdict

answered

## What this settles

- **The error state is readable**: `state` is one of `placeholder | loading | complete | error |
  initial` and `stringifyState` maps `DeferBlockState.Error` to `"error"`; `hasErrorBlock` is
  `true` when the block has an `@error` template (`tDetails.errorTmplIndex !== null`).
- **The error cause is not**: the record carries no error message, error object or failed-dependency
  detail. M084 can name the block and its `state: "error"` and whether an `@error` block exists, and
  must not report an error the record does not carry.
- The SSR fixture configures no `@error` block, so a positive `error` finding cannot be observed on
  its committed recordings; a labelled record sample can exercise the path, and the fixture's actual
  record is a cannot-tell/no-error-block case.

## What this does not settle

- Whether an `@error` block's error state persists, what triggers the transition (dependency failure
  versus a thrown error in the primary block), and whether the client-only branch renders the error
  state in every mode were not measured live.
- The actual thrown error/dependency-failure message is not present in `DeferBlockData` and was not
  measured through another source.
