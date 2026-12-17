import { Route } from '@angular/router';
import { N1UpdateCauseComponent } from './n1-update-cause.component';
import { N2SignalProvenanceComponent } from './n2-signal-provenance.component';
import { N3DiDoctorComponent } from './n3-di-doctor.component';
import { ErrorExplainerComponent } from './error-explainer.component';
import { StaleViewComponent } from './stale-view.component';

// Every panel surface route installs the same component through the same dynamic import, so the
// loader is defined once and referenced by each of those routes. Thirteen copies of one closure in
// the route table were thirteen copies of its bytes in the eager bundle — which is exactly what put
// the initial total over the recorded baseline when the last surface was registered. Defined here,
// not per route: the dynamic import below stays the only reference to the demo module, so the lazy
// boundary is unchanged and the demo stays out of the eager graph.
const loadPanelDemo = () =>
  import('./panel-demo').then((m) => m.PanelDemoComponent);

/** The panel's surfaces, in the order their routes sit in `appRoutes` below; each name is both the route's path and its `data.surface`, so the two readings of a surface cannot drift apart. A list mapped over one object literal rather than twenty-one literals: the route object is eager even though its component is lazy, because the table lives in the entry chunk, so every entry carried its own copy of the property names and the minifier's per-entry renames; every route here is lazy — installed through `loadPanelDemo`, never a surface function — so the initial bundle stays inside its baseline. Every citation in this file is pinned to its line by `m047..m055`, which is why `webmcp-rehearsal` sits between `console-read` and `webmcp`, `webmcp` sits between it and `components`, and `what-changed` carries no comment: an entry added here pays for its own lines out of this paragraph, so no cited line below it moves. M054's `visual-qa` is paid for the same way, which is why it sits between `console-read` and `webmcp-rehearsal` rather than after `what-changed`: `scripts/component-search.test.mjs` re-reads the `appRoutes` declaration line below this list, and an append after `what-changed` would move it by the entry's own lines. The M053 entry registers nothing (its page is `REHEARSAL_PAGE` in `panel-webmcp-rehearsal.ts`), and the M054 entry measures nothing at render time: its reading is T001's (`research/raw/m054-style-read.json`). M055's `tutor-foundations` follows `visual-qa` for the same reason and pays for its two lines out of the two this paragraph gave up: every entry `scripts/copy-check.test.mjs` re-reads — `copy-check`, `interaction-story`, `dead-click` — keeps its number, and the declaration line `scripts/component-search.test.mjs` pins moves not at all. The M055 entry asks nothing of a page at render time either: its answer is the shipped join's own, derived node-side by `panel-demo.spec.ts`. M057's `tutor-signals` entry follows `tutor-foundations` for the reason its neighbours do and is paid for by folding the M053 note's two lines into one, so it costs this list one line and no cited line anywhere in it moves: its answer is the shipped join's own over the record T003 pins, `research/raw/m039-render-phase.json`'s `/effect/freshRead`, derived node-side by `panel-demo.spec.ts`. The M053 surface is the tool the model chose, named by the awaited list, beside the result the tool returned — or the absent handle, the tool's refusal, the unreadable list, each in its own words: that note's own line is folded into this paragraph and deleted, which is what pays for M058's `tutor-routing` entry, so the entry costs the list one line and no cited line moves. The M058 entry follows `tutor-signals` for the reason its neighbours do, and its answer is the shipped join's own over the two records T001 pins — `research/raw/m041-navigation.json`'s redirect frame beside `research/raw/m030-router-config.json`'s config — derived node-side by `panel-demo.spec.ts`. M059's `teardown-leak` follows `webmcp` for the reason its neighbours do and is paid for by folding the M047 `components` note's three lines into one, so it costs the list no line and no cited line anywhere in it moves: its answer is the shipped join's own over a console record in the shape `research/raw/m059-record-shapes.json` measures beside the digest `extension/error-digest.json`, derived node-side by `panel-demo.spec.ts`. M060's `error-routing` entry sits between `interaction-story` and `dead-click` rather than after `what-changed`, for the reason its neighbours have: the `m048`/`m049`/`m050` route records cite the loader's two lines, the `copy-check`, `interaction-story` and `dead-click` path lines and the declaration and mapped-literal lines below the list, so the entry's one line is paid for by folding two lines of the M050 note into their neighbours' text and no line those records cite moves. Its answer is the shipped join's own over a record in the shape `research/raw/m060-record-shapes.json` measures, derived node-side by `panel-demo.spec.ts`. M061's `locale-correctness` entry sits between `error-routing` and the dead-click note, for the reason its neighbours do: the `m047..m060` route records cite the loader's two lines, the `visual-qa`, `tutor-foundations`, `tutor-signals`, `tutor-routing`, `webmcp-rehearsal`, `webmcp`, `teardown-leak`, `components`, `copy-check`, `interaction-story` and `error-routing` path lines above the entry, the `dead-click` and `what-changed` path lines below it and the declaration and mapped-literal lines below the list — so the entry's two lines (its note and the name) are paid for by folding the M050 note's four lines into two, and no line those records cite moves. Its answer is the shipped join's own over the provider entries `research/raw/m061-record-shapes.json` measures, derived node-side by `panel-demo.spec.ts`. M063's `guard-phase` follows `locale-correctness` for the same reason and carries a single line, its own name and no note of its own — the way `what-changed` carries none, this paragraph stating what it is — paid for by folding the M050 note's two lines into one, so every cited line below it — the `dead-click` and `what-changed` path lines, the declaration line and the mapped literal included — keeps its number; its answer is the shipped join's own over the record `extension/guard-phase.js` writes, derived node-side by `panel-demo.spec.ts`. M064's `chunk-failure` takes the line the M050 note stood on, so the entry costs the list no line at all — its own note and the M050 note's are stated here instead — and every cited line below it, the `dead-click` and `what-changed` path lines, the declaration line and the mapped literal included, keeps its number: the M050 `dead-click` surface is each start whose terminal is absent from the window it was judged over, quoting the fields the start recorded beside the window itself — its list, its kind, its length and the `final: false` that says no finding is settled — then the count compared when every start holds its terminal, then the reason word when the judgement cannot bound its window or pair a start, and, in every state, the two chains the judgement refused, named as not judged with their own reasons; the M064 surface is the import specifier the router could not load, the route path that owns it, the response status and the content hash the attempt carried — or the named absence where the request never completed — one row per attempt in router order, and no cause, no remedy and no version drift; its answer is the shipped join's own over the attempt record `extension/import-failure.js` writes, derived node-side by `panel-demo.spec.ts`. M065's `title-input` follows `console-read` for the reason its neighbours do and carries a single line, its own name and no note of its own — the way `what-changed` carries none, this paragraph stating what it is — paid for by folding the M046 note's two lines into one, so the entry costs the list no line at all and every cited line below it — the `outlet`, `visual-qa`, `tutor-foundations`, `tutor-signals`, `tutor-routing`, `webmcp-rehearsal`, `webmcp`, `teardown-leak`, `components`, `copy-check`, `interaction-story`, `error-routing`, `locale-correctness`, `guard-phase`, `chunk-failure`, `dead-click` and `what-changed` path lines, the declaration line and the mapped literal included — keeps its number: the M065 surface is the four states the title join answers — whether the title the document carried differs from the title the route implies, agrees with it, cannot be told, or was not recorded — with the strategy, the document's title, the implied title and the count of writes the observation saw beside it, and no cause, no remedy and no title the answer did not carry; its answer is the shipped join's own over the title record `research/raw/m065-title-record.json` carries, derived node-side by `panel-demo.spec.ts`. M066's `schema` entry follows `title-input` for the reason its neighbours do and carries a single line, its own name and no note of its own — the way `what-changed` and `title-input` carry none, this paragraph stating what it is — paid for by folding the M054 note's two lines into one, so the entry costs this list one line and every cited line below it — the `outlet`, `visual-qa`, `tutor-foundations`, `tutor-signals`, `tutor-routing`, `webmcp-rehearsal`, `webmcp`, `teardown-leak`, `components`, `copy-check`, `interaction-story`, `error-routing`, `locale-correctness`, `guard-phase`, `chunk-failure`, `dead-click` and `what-changed` path lines, the declaration line and the mapped literal included — keeps its number: the M066 surface is the attribution the join answers for one field — the state, the field, the schema node and the input that node read where a declaration carries them, the reason the join published, and the keys the record's own field row carries — and no cause, no remedy and no node the answer did not give it; its answer is the shipped join's own over the schema record `research/raw/m066-schema-record.json` carries, which states the schema is absent, derived node-side by `panel-demo.spec.ts`. M067's `field-binder` follows `schema` for the reason its neighbours do and carries a single line, its own name and no note of its own — the way `what-changed`, `title-input` and `schema` carry none, this paragraph stating what it is — paid for by folding the M032 note's two lines above it into one, so the entry costs the list no line at all and every cited line below it — the `visual-qa`, `tutor-foundations`, `tutor-signals`, `tutor-routing`, `webmcp-rehearsal`, `webmcp`, `teardown-leak`, `components`, `copy-check`, `interaction-story`, `error-routing`, `locale-correctness`, `guard-phase`, `chunk-failure`, `dead-click` and `what-changed` path lines, the declaration line and the mapped literal included — keeps its number: the M067 surface is the join's own answer for one form field — the state, the identity the row is keyed by, the hosted control the record read, the control the record expects and the reason when the comparison could not be made, each absence in the place the fact would stand — and no cause, no remedy, no inferred control and no advice; its answer is the shipped join's own over the field row `research/raw/m067-field-binder.json` carries, derived node-side by `panel-demo.spec.ts`. M075's `story-index` follows `outlet` and pays for its two lines out of this note: the three lines this paragraph stood on are one now, so every line an earlier record cites below it keeps its number. The surface is the story index one page's main frame carries — the named source `window.__STORYBOOK_PREVIEW__`, the count the index itself states and one row per story carrying that story's own id and title in the index's own order — or the named absence the join answered, rendered by `panel-story-index.ts` and derived node-side by `panel-demo.spec.ts`. M076's `story-gap` follows `story-index` and pays for its two lines out of this list's comment block above it: the M033 note and the M038 note each give up one line, so every line an earlier record cites below it keeps its number. The surface is the components no story names and the stories naming an unknown component — each uncovered component `name` and each unknown-component story `id` verbatim in its own order — or the named absence the join answered, rendered by `panel-story-gap.ts` and derived node-side by `panel-demo.spec.ts`. M077 adds no surface: its `story-explain` surface is the tenth written lazy route below, reached by its own component `story-explain.component.ts` and pure view `src/panel/story-explain-view.ts`, and paid for out of the picker note and the spread note this paragraph now carries so every cited line below keeps its number. M081's `defer-payload-cost` follows `story-gap` and pays for its two lines out of two folds above it — the M034 note and the M035 note each give up one line — so every cited line below it, the loader's two lines above it and the declaration and mapped-literal lines included, keeps its number. The surface is the defer-payload-cost join's own answer, rendered by `panel-defer-payload-cost.ts` and derived node-side by `panel-demo.spec.ts`. M082's `trigger-payoff` follows `defer-payload-cost` and pays for its two lines out of two folds above it — the M036 note and the M038 note each give up one line — so every cited line below it, the loader's two lines above it and the declaration and mapped-literal lines included, keeps its number. The surface is the trigger-payoff join's own answer, rendered by `panel-trigger-payoff.ts` and derived node-side by `panel-demo.spec.ts`. */
const PANEL_SURFACES = [
  // The M028 SC4 surface: the ordered after-render chain, or the state that names its absence.
  'after-render',
  // The M029 SC4 surface: the sanitizer finding from a fact list, or the state that names the absence it renders.
  'sanitizer',
  // The M030 SC4 surface: the walked redirect chain, or the state that names its absence.
  'redirect',
  // The M031 SC4 surface: the field set, or the state that names its absence.
  'fields',
  // The M032 SC4 surface: the diagnostic joined to the input its own text names, or the state that names why it could not be joined.
  'lint',
  // The M033 SC4 surface: the router finding — the unmatched segment, or the state that names why it cannot be told.
  'router',
  // The M034 SC4 surface: the selected component's structure and the modern form the cited table sources for it — or the absence it can name instead.
  'legacy',
  // The M035 SC4 surface: the change-detection strategy the component def reports, with the readiness facts the metadata carries — or the state that names why it cannot be told.
  'onpush',
  // The M036 SC5 surface: the resource the graph named, the state it reports and the params status beside it — or the state that names why it cannot be told.
  'resource',
  // The M038 SC4 surface: the linked signal and the source it follows, both stored values and the agreement the join reads between them — matching or differing — or the state that names why it cannot be told.
  'linked-state',
  // The M039 SC5 surface: the effect the graph carries with the signals its edges name, the phase
  // as the absence the join published, and the change-detection finding — three blocks, each
  // rendering only its own text.
  'render-phase',
  // The M040 SC5 surface: the frame's ordered work — each interval's component identity in one
  // column and the cost the page measured in another — and nothing the answer did not carry.
  'performance',
  // The M041 SC1-SC3 surface: one block per recorded navigation. An open navigation renders the
  // stage it reached, its last event and the holder it cannot name; an ended one renders its
  // terminal class and only that class's own fields; the guard aggregate and the resolve stage
  // render their own named absences; and each route-config load renders by its own route with its
  // measured interval.
  'navigation',
  // The M042 SC1-SC4 surface: the declaring component and the throwing component as two separate
  // facts, the error's own name, message and cause, the content the boundary rendered instead under
  // its own fallback label, and every named absence — the replaced subtree included — in its own
  // sentence.
  'error-boundary',
  // The M043 SC5 surface: the stability state and the emission it was read from, the settle time or
  // its named absence, and the repeated work the frame recorded — three readings, each in its own
  // block, and every named absence in its own sentence.
  'stability',
  // The M045 SC3-SC5 surface: the console join's own answer — the state the capture reported and one block of lines per captured diagnostic, each named by the code it carried — and nothing else: no cause, no element and no remedy, because the capture records none of the three. M068's `head-state` entry below is paid for by folding this note's three lines into one.
  'console',
  // The M046 SC1-SC3 surface: the hand-off the join `extension/copy-to-agent.js` answers for the text a pane drew — the control sentence naming what will be sent and the body itself as the pane rendered it, the same with the absence a finding names still stated, or the `cannot-tell` reason and nothing beside it.
  'console-read',
  'title-input',
  'schema',
  'field-binder',
  // The M068 SC4 surface: one head entry's state against the entry still present for the navigation the record read it at — the state, the entry the record observed, the entry still present with the page that carries it, the writing navigation and the reason the comparison could not be made — each absence under the label of the fact it is about, and no cause, no remedy and no navigation the record did not carry.
  'head-state',
  // The M062 SC4 surface: the outlet a route's own configuration requested, the outlet name the router state matched for it, that route's own path and every absence the record states about it — each under its own label, and no cause, no remedy and no outlet the answer did not carry.
  'outlet',
  // The M075 SC2 surface: the story index one page's main frame carries — the named source `window.__STORYBOOK_PREVIEW__`, the count the index itself states and one row per story carrying that story's own id and title in the index's own order — or the named absence the join answered, with no story row, no count, no remedy and no sentence of its own.
  'story-index',
  // The M076 SC4 surface: the components no story names and the stories naming an unknown component — each uncovered component `name` and each unknown-component story `id` verbatim in its own order — or the named absence the join answered, with no row of either kind, no remedy and no sentence of its own.
  'story-gap',
  // The M081 SC4 surface: the defer-payload-cost join's own answer — its state word, one row per block carrying that block's `id`, `state`, `incrementalHydrationState` and each of its `triggers` words, the paired entry's `name` and `transferSize` value with the field word `transferSize` on a `cost` row only, the closed reason word on a `cannot-tell` row only with no cost and no URL beside it, and the stated limit word — with no cause, no remedy and no sentence of its own.
  'defer-payload-cost',
  // The M082 SC4 surface: the trigger-payoff join's own answer — its state word, one row per block carrying that block's `id`, its configured `triggers` strings each on its own line and, on a `moved` row only, the before and after `state` and `incrementalHydrationState` words, the closed reason word on a `cannot-tell` row only with no trigger string and no state value beside it, and the stated limit word — with no cause, no remedy and no sentence of its own.
  'trigger-payoff',
  // The M054 SC1-SC3 surface: each measured property's computed value beside the baseline stylesheet's declared value, each under its own label — or the three absences, named apart.
  'visual-qa',
  // The M055 SC1-SC3 surface: the artefact file, the milestone and the criterion a record states for a question — or the four absences, each named in its own sentence.
  'tutor-foundations',
  'tutor-signals',
  'tutor-routing',
  'webmcp-rehearsal',
  // The M052 SC1-SC2 surface: each declared tool with the name and the description the API reported,
  // an empty list it answered, or the reason's code and detail verbatim.
  'webmcp',
  // The M059 SC1, SC3 surface: the console code and the body the record carries, the owner only where a message field names one, both absences as their own lines, and the release then the diagnostic — or the code searched for and the count read.
  'teardown-leak',
  // The M047 SC1-SC2 surface: the components the record names, filtered by the text a user typed and counted by the rows the join kept — or the record's own statement that the page rendered none, or the reason its source could not be read, each in a sentence of its own.
  'components',
  // The M048 SC1-SC2 surface: every string the surfaces declare compared against the copy digest
  // — the count compared when all are explained, each string the digest does not carry named with
  // the surface that renders it, or the reason one side is missing — and nothing read off a page.
  'copy-check',
  // The M049 SC1-SC2 surface: the record's steps in the order its shared `at` reading supports,
  // each naming its stream and quoting its recorded fields, the streams that were empty named
  // beside the story — never as quiet — and the joined-with-nothing state stating the narration's
  // own reason word, with the bound that says a story is what the record kept and not what the page
  // did.
  'interaction-story',
  // The M060 SC6 surface, whose one line the dead-click note above it pays for by its own fold: the message and the code an uncaught error's own text carried, the owner the arrival's own field named or `owner-not-in-the-message`, the phase the records decided or `phase-not-recorded`, and each absence of the join as its own line — or the cannot-tell state that names what the records did not carry, with no remedy, no cause and no handler identity the answer did not state.
  'error-routing',
  // The M061 SC4, SC2 surface: the token, the kind and the import path the provider entry the record carries names — or the absence that stands where no entry carries the token, or the two absences a record that names no formatter leaves — each in its own line, and no locale value, because the value is in no field this tree records.
  'locale-correctness',
  'guard-phase',
  'chunk-failure',
  'dead-click',
  'what-changed',
];
export const appRoutes: Route[] = [
  { path: '', component: N1UpdateCauseComponent },
  { path: 'signal-provenance', component: N2SignalProvenanceComponent },
  { path: 'di-doctor', component: N3DiDoctorComponent },
  { path: 'error-explainer', component: ErrorExplainerComponent },
  { path: 'stale-view', component: StaleViewComponent },
  {
    path: 'interop',
    loadComponent: () =>
      import('./interop.component').then((m) => m.InteropComponent),
  },
  {
    path: 'chat',
    loadComponent: () =>
      import('./chat-entry.component').then((m) => m.ChatEntryComponent),
  },
  {
    path: 'picker',
    loadComponent: () =>
      import('./page-picker.component').then((m) => m.PagePickerComponent),
  },
  {
    path: 'image-budget',
    loadComponent: () =>
      import('./image-budget').then((m) => m.imageBudget as any),
  },
  {
    path: 'story-explain',
    loadComponent: () =>
      import('./story-explain.component').then((m) => m.StoryExplainComponent),
  },
  ...PANEL_SURFACES.map((surface): Route => ({
    path: surface,
    loadComponent: loadPanelDemo,
    data: { surface },
  })),
];
