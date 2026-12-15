# INTENT — M076 storybook-story-gap

Lane: standard · Milestone: storybook-story-gap (M076) · Branch: gsd-path/M076
Review panel: off
Finding skeptics: off
Surfaces: panel

## Goal

The panel names the components the panel's own component record carries that no
story in the story index matches, and the stories whose derived component name
matches no component the record carries. Measured at HEAD `ab4b536c` on
`gsd-path/M076`, M075 has shipped the Storybook story index reading
(`extension/storybook-preview.js` in the page's MAIN world announcing
`angular-ai:storybook-index`, `extension/relay.js` and `extension/background.js`
carrying it, `extension/storybook-index.js` answering the six-field story index
answer or a named absence, and the panel surface `story-index` rendering it),
but the answer carries only each story's `id` and `title`, the component record
`extension/component-search.js` reads carries only each component's `name` and
`instanceCount`, no Storybook application exists in this repository yet (M078
`ds-story-variants` adds it, `.project/ROADMAP.md:2659`), and no story-gap join,
route, pane, message or record exists (`git grep -n -i 'story-gap\|story gap' --
extension apps scripts` exits 1 with no output). This milestone adds one pure
coverage join over those two recorded inputs — deriving the join key as the
component `name` against the stories' own `id`, never assuming it — and one
panel surface, `story-gap`, that renders the two gap kinds separately and names
each input's absence when either cannot be read, with no remedy, no suggested
story and no generated file.

## Verification target

The milestone is verified node-side over the shipped join and the panel surface
the way every panel surface in this repository is verified: the join is a pure
module in `extension/` evaluated from its committed text by a `node:test` suite
(the pattern of `scripts/storybook-index.test.mjs` and
`scripts/component-search.test.mjs`) over the recorded M075 story index
(`research/raw/m075-storybook-preview.json`, `fixture.storyIndex`) beside a
recorded component record, with mutant tests proving each criterion's check
bites; the panel surface `story-gap` is proven by its route and loader pins in
`scripts/panel-routes.test.mjs`, by its sample fact in `apps/angular-ai-devtools/src/app/panel-demo.ts`
re-derived by `apps/angular-ai-devtools/src/app/panel-demo.spec.ts` from the
shipped join's own committed text over the recorded fixture pair, by the surface
enumerations in `apps/angular-ai-devtools/src/app/app.spec.ts`,
`page-picker.component.spec.ts`, `chat-entry.component.spec.ts` and
`panel-demo.spec.ts`, and by the surface census `research/raw/m061-surface.json`
and copy records re-derived by their own armed writers. No real Storybook
application exists in this repository at this boundary — M078 `ds-story-variants`
adds it (`.project/ROADMAP.md:2659`) — so the story index is the recorded M075
fixture index and the component record is a recorded record in the shape
`extension/component-search.js` already reads (`research/raw/m047-names-and-absences.json`
carries the measured names `app-counter` and `app`). The DevTools panel is not
driven and no criterion, assertion or test title claims it:
`DEVTOOLS_PANEL_LIMIT` (`apps/angular-ai-devtools-extension-e2e/src/devtools-limit.ts:8-9`)
states that `chrome.devtools` is undefined outside DevTools and a `devtools://`
target is not a page Playwright surfaces; the panel has no page-request transport
(`apps/angular-ai-devtools/src/app/page-reads.ts:91-92`); the content scripts run
in the top frame only with `all_frames` pinned absent
(`extension/manifest.test.mjs:204-218`; AR-5), and the one page global M075 reads
lives in the page's MAIN world (`research/raw/m075-storybook-preview.json`,
`worldSplit`: storybook MAIN `object`, ISOLATED `undefined`). M076 adds no new
page reading; the extension surface reading is M075's and stays proved by
`apps/angular-ai-devtools-extension-e2e/src/storybook-preview.spec.ts`.

## Corrections

- C1 2026-12-15: measured at HEAD `ab4b536c` on `gsd-path/M076`, M075 is shipped and its story index answer carries only story `id` and `title`: `ls extension/` lists `storybook-index.js` and `storybook-preview.js`; `ls scripts/ | grep -i story` prints `interaction-story.test.mjs`, `storybook-index.test.mjs`, `storybook-mutants.test.mjs`, `storybook-reader.test.mjs`; `ls apps/angular-ai-devtools-extension-e2e/src/ | grep -i -E 'story|devtools'` prints `devtools-limit.ts` and `storybook-preview.spec.ts`; `ls research/raw/ | grep m075` prints `m075-storybook-preview.json` and `m075-verdict-claims.json`; `node -e` on `research/raw/m075-storybook-preview.json` prints `fixture.storyIndex` as three entries (`storybook-fixture--default` and `storybook-fixture--labeled` sharing title `Storybook Fixture — café <b>bold</b>`, and `example--default` titled `storybook-fixture--labeled`), `worldSplit` storybook MAIN `{ world: 'MAIN', answered: 'object' }` and ISOLATED `{ world: 'ISOLATED', answered: 'undefined' }`, plain MAIN `{ world: 'MAIN', answered: 'undefined' }`, `manifest.contentScripts.count` 3 with `allFramesAbsent: true`, and the published answer state `index` count 3; `extension/storybook-index.js:69` states `SOURCE = 'window.__STORYBOOK_PREVIEW__'`, `:71-77` the three states and three reason words, `:147-169` reduces every index entry to `{ id, title }` (`rowsOfIndex` pushes `{ id: id, title: title }` at `:166`), `:198-207` builds the six-field answer, and `:264-265` publishes `angularAiStorybookIndex` and `storybookIndex`; `git grep -n 'importPath' -- extension/storybook-index.js` exits 1 with no output; `extension/relay.js:46-56` listens for `angular-ai:storybook-index` and forwards it and `extension/background.js:11-19` carries it in the seven-type `RELAYED_TYPES`; `extension/manifest.json:31-42` declares the `world: "MAIN"` content-script block carrying `storybook-index.js` (`:37`) and `storybook-preview.js` (`:38`) at `:41`, and no declaration carries `all_frames` (node manifest read prints `allFrames: false` three times; `extension/manifest.test.mjs:204-218` pins AR-5); `apps/angular-ai-devtools/src/app/panel-story-index.ts` renders `FIELDS` `state, source, count, stories, reason` (`:93-99`), its three states (`:77-81`), reasons (`:120-124`) and has no runtime imports (`grep -n '^import'` prints nothing); its route is `'story-index'` at `apps/angular-ai-devtools/src/app/app.routes.ts:79`, its loader key at `apps/angular-ai-devtools/src/app/panel-demo.ts:77`, its fact at `panel-demo.ts:1437`, and its row at `scripts/panel-routes.test.mjs:40`; `git grep -n -i 'story-gap\|story gap' -- extension apps scripts` exits 1 with no output. What it changed: M076 consumes M075's six-field answer as its story-side input and adds the coverage join and the `story-gap` panel surface; it does not change `extension/storybook-index.js`'s contract, states, reason words or publication, and does not claim a page reading of its own.
- C2 2026-12-15: measured, no Storybook application exists at this head and M078 adds the repository's own Storybook after this milestone, so "a Storybook application" in the goal and criteria is a recorded fixture pair, not a live Storybook: `grep -ic storybook package.json package-lock.json` prints `package.json:0` and `package-lock.json:0`; `ls node_modules | grep -i storybook` prints nothing; `.storybook`, `apps/angular-ai-devtools/.storybook` and `spikes/ng222-app/.storybook` are all absent; `find apps extension spikes -path '*/node_modules' -prune -o -name '*.stories.*' -print` prints nothing; `git grep -l '__STORYBOOK_PREVIEW__' -- ':!.project'` names only M075's own code, tests and records plus documents (`docs/feature-proposals.md`, `plans/angular-ai-devtools-program-backlog.md`, `research/04-ecosystem.md`, `research/spikes/sourcemap-future-scope.md`), no app side; `.project/ROADMAP.md:2646-2659` places the Storybook application in M078 `ds-story-variants` ("The Storybook application that hosts them", `:2659`), and `.project/ROADMAP.md:2588-2615` is the M076 entry; `plans/angular-ai-devtools-program-backlog.md:243` names §6.2 "the story-gap finder that lists components rendered without a story … Tier 1, third-party reads of globals", and A11 at `:27` rules "the story-gap finder is only meaningful against a Storybook with real gaps and the DS's is the owned one", while the owned Storybook does not exist yet; `research/04-ecosystem.md:107-108,114,116` records the preview global by name and marks the `storyStore` index shape and `/index.json` `[inferred]`. What it changed: the story side of the join is the M075 recorded story index (`research/raw/m075-storybook-preview.json`, `fixture.storyIndex`, three `id`/`title` entries) paired with a recorded component record; the milestone reads no live Storybook page and does not wait for M078's application.
- C3 2026-12-15: measured, the component side is the panel's existing component record shape and its only identifier is `name`, with no selector, no source file path and no template coverage anywhere in this repository: `extension/component-search.js:11-28` defines the record `{ components, source }` and the answer `{ state, rows, matched, reason }`, `:48-54` the closed reason set `agent-not-installed, no-profiler, enumerate-without-getter, unreadable-source, unreadable-record`, and `:91-102` keeps each entry's `name` (a string whose trimmed form is non-empty) and `instanceCount` (a non-negative integer or `null`); `research/raw/m047-names-and-absences.json` `sources` records `per-check-host-tag` giving "the instance's DOM host element tagName, lowercased — \"app-counter\" for the fixture's counter component", `per-check-class-name` giving "the instance's constructor name, lowercased — \"app\" for the fixture's App class", `pick-host-tag` and `pick-class-name`, and `enumerated-node-class` giving the class name and `label` from `el.tagName.toLowerCase()`; `extension/agent-main.js:1294-1295` comments "The identifier the panel already lists components by: the owning instance's host tag name lowercased, with the class name lowercased as the fallback the shipped records use" and `:1296-1311` implements `pickComponentName`, while `enumerateComponentNodes()` at `:851-908` yields `{ id: 'cmp:' + cls, kind: 'template', label: tagName.toLowerCase() else cls.toLowerCase(), component: cls }` deduplicated by class name; `git grep -n 'selector' -- extension/component-search.js extension/agent-main.js extension/storybook-index.js apps/angular-ai-devtools/src/app/panel-components.ts apps/angular-ai-devtools/src/app/panel-story-index.ts` matches one line, `panel-story-index.ts:22` ("no selector"), and zero in the component modules; `git grep -n 'debugInfo' -- extension apps scripts` exits 1 with no output; `grep -rn 'coverage' extension/*.js` prints nothing; `extension/outlet-answer.js:1-57` joins the router outlet record `{ state, routes: [{ requested, matched, path }], absences }`, unrelated to component coverage; `grep -n 'components' extension/relay.js extension/background.js` matches nothing, so no live component-list message type exists (relay message types are `record`, `di-graph`, `error-capture`, `state`, `storybook-index`, `picker-state`, `picked`), and the `components` surface fact is the hand-built fixture `FACTS['components']` at `apps/angular-ai-devtools/src/app/panel-demo.ts:433-441` (`app-counter` count 2, `app` count `null`, query `app`) re-derived by `apps/angular-ai-devtools/src/app/panel-demo.spec.ts:3424-3452`; `research/14-ai-devtools-prior-art.md:76` records matching `ɵcmp.debugInfo.filePath` against the index's `importPath` only as `[inferred]`. What it changed: roadmap SC1's "named with its selector" is narrowed to the component `name` the component record carries (the host element's tag name lowercased, else the constructor's class name lowercased); the join takes the component record `{ components: [{ name, instanceCount }], source }` as its component-side input and never claims a selector, a file path, a template coverage record or a live component-list transport.
- C4 2026-12-15: measured, the story side carries only `id` and `title` and the component side only `name`, so the join key is derived from those two strings and stated and asserted rather than assumed (the roadmap's own Risk at `.project/ROADMAP.md:2612`): `extension/storybook-index.js:162-166` reduces every index entry to `{ id, title }` and `git grep -n 'importPath' -- extension/storybook-index.js` exits 1; the recorded index's ids are `storybook-fixture--default`, `storybook-fixture--labeled` and `example--default` (`research/raw/m075-storybook-preview.json`, `fixture.storyIndex`), each carrying `--` between a leading segment and a story segment, while titles are human text (two `Storybook Fixture — café <b>bold</b>` entries and one `storybook-fixture--labeled`); `extension/component-search.js` carries no file path, no selector and no story binding for any component, and `git grep -n 'debugInfo' -- extension apps scripts` exits 1 with no output. What it changed: SC1 and SC2 state the derivation explicitly — a story's derived component name is the leading segment of its `id` before the first `--` (the whole `id` where it carries no `--`), compared code-point for code-point with a component's `name` with no trimming, case-folding, Unicode normalisation, substring matching or title matching, and the human `title` is never the join key; the key rule is pinned by the plan's held-out tests, and a story naming an unknown component means a story whose derived name matches no component `name` in the record.
- C5 2026-12-15: measured, the roadmap's `Surfaces: panel` (`.project/ROADMAP.md:2591`) stays `panel` because M076 delivers one new observable, the panel surface `story-gap`, and adds no page reading of its own: the panel surface is reachable as a route and proven the way every panel surface is (`apps/angular-ai-devtools/src/app/app.routes.ts:18-125` declares 39 `PANEL_SURFACES` names, measured by a node read printing 39, and `panel-demo.ts` declares 39 `LOADERS` keys), while the extension story-index reading is M075's already-proved surface in an ordinary `http://127.0.0.1` tab (`apps/angular-ai-devtools-extension-e2e/src/storybook-preview.spec.ts`) and is not re-delivered here; the panel has no page-request transport (`apps/angular-ai-devtools/src/app/page-reads.ts:91-92`: `PAGE_HOST_UNAVAILABLE_REASON = 'no page-request transport exists in this build: the panel has no channel that carries a request to the inspected page, so the page could not be asked and this is not an empty read'`); the DevTools panel is not Playwright-drivable (`apps/angular-ai-devtools-extension-e2e/src/devtools-limit.ts:8-9`: `DEVTOOLS_PANEL_LIMIT = 'chrome.devtools is undefined outside DevTools, and a devtools:// target is not a page Playwright surfaces, so the DevTools panel cannot be driven.'`, enforced by `scripts/extension-playwright-limit.test.mjs`); content scripts run in the top frame only because no declaration carries `all_frames` (`extension/manifest.test.mjs:204-218`, AR-5), and the Storybook global is a MAIN-world page property (`research/raw/m075-storybook-preview.json` `worldSplit`: MAIN `object`, ISOLATED `undefined`). What it changed: the intent's `Surfaces:` is `panel`, matching the roadmap entry, with no roadmap Surfaces edit owed; no criterion, assertion or test title claims the DevTools panel was driven or that Playwright reached it, and the extension reading remains M075's.
- C6 2026-12-15: measured, a new panel surface pays the existing panel's pins and counts and the count records are re-derived by their own armed writers: `research/raw/m061-surface.json` counts currently read 39 surfaces, 39 loader keys, 48 ordered paths, 204 digest rows and 0 pane sentences for the M075 `story-index` surface (`node -e` on its `counts` prints those values), and `scripts/copy-check.test.mjs` writes that record under `M061_CAPTURE=1 node --test scripts/copy-check.test.mjs` (`:792`, `:1250`); `scripts/panel-routes.test.mjs:17-56` pins every surface name and position and `:706` pins loader exports; `apps/angular-ai-devtools/src/app/app.spec.ts`, `page-picker.component.spec.ts`, `chat-entry.component.spec.ts` and `panel-demo.spec.ts:3109` each enumerate the surface list; `apps/angular-ai-devtools/src/app/app.routes.ts:20-37` states that every entry added to `PANEL_SURFACES` pays for its own lines out of the note paragraph so no cited line below it moves, and `scripts/component-search.test.mjs` re-reads the `appRoutes` declaration line; `apps/angular-ai-devtools/project.json:89-98` sets the initial budget at 520kb warning and 1mb error; the shape records `research/raw/m044-gate-shapes.json` (written by `scripts/gate-integrity.test.mjs`), `research/raw/m059-record-shapes.json` (written by `scripts/teardown-leak-shapes.test.mjs`) and `research/raw/m056-gate-stability.json` (written by `scripts/gate-stability-record.test.mjs`) each enumerate the suites, records and stages a new suite, record and surface move. What it changed: the intent names the new panel surface `story-gap` (a route in `PANEL_SURFACES`, a loader key and a sample fact in `panel-demo.ts`, a display module `panel-story-gap.ts` with no runtime imports, a row in `scripts/panel-routes.test.mjs` and the surface enumerations) and requires the surface census, copy records, shape records and stability record to be re-derived by their own armed writers in the plan's dependency order rather than hand-edited.

## Success criteria

1. A component is named as having no story when the component record names it and
   no story in the story index answer matches it through the derived join key:
   the component record is the shape `extension/component-search.js` already
   reads (`{ components: [{ name, instanceCount }], source }` — the record the
   panel's `components` surface lists), each entry's `name` is the identifier
   the panel already carries (the host element's tag name lowercased, or the
   constructor's class name lowercased where no host element is available:
   `research/raw/m047-names-and-absences.json`; `extension/agent-main.js:1294-1311`),
   and the story index answer is the six-field answer M075 ships
   (`extension/storybook-index.js:198-207`) whose rows carry each story's own
   `id` and `title`. The join key is derived and asserted, never assumed: a
   story's derived component name is the leading segment of its `id` before the
   first `--` (the whole `id` where it carries no `--`), compared code-point for
   code-point with a component's `name` — no trimming, case-folding, Unicode
   normalisation, substring matching or title matching. A component the record
   names whose `name` no story's derived name equals is named on the join's
   answer and rendered by the panel surface `story-gap` (a route declared in
   `PANEL_SURFACES` and installed by the shared loader in `panel-demo.ts`,
   rendered by a display module with no runtime imports) with that component's
   own `name` as the record carries it, once per distinct name in the component
   record's own order; a component whose name a story's derived name equals is
   not named there. No component record in this repository carries a selector
   field at this head (measured in C3), so the roadmap's "selector" is the
   component `name` the record carries. A mutant that reports an uncovered
   component as covered — dropping it from the uncovered list or matching it by
   a title, a substring, a case-fold or any key other than the derived key —
   reddens naming the component.
2. A story in the story index answer whose derived component name matches no
   component `name` the component record carries is named with its own `id`
   verbatim on the join's answer and rendered by the panel surface `story-gap`,
   one row per index entry in the index's own order, never merged or dropped;
   two entries sharing an `id` or a `title` stay separate rows because they are
   separate entries, and the human `title` is never the join key (an entry whose
   `title` equals a component's `name` but whose id's derived name matches no
   component is named by its `id`, and an entry whose id's derived name matches
   a component is covered even when its `title` is unrelated). A story whose
   derived name equals a component's `name` is not named there, and a readable
   index carrying zero stories names no unknown-component story, stated as zero
   unknown stories and never as an input absence. A mutant that drops an
   unknown-component story reddens naming its `id`.
3. The join's answer and the panel surface `story-gap` name no remedy, no
   suggested story, no scaffolded file and no generated file — and no cause,
   template or instruction to write one: every line the pane writes is a label
   or a value the answer carries, a gap row carries only the component `name` or
   the story `id`, and a named absence carries only its reason word. A mutant
   that adds a remedy, a suggested story or a generated file to the answer or
   the pane reddens naming it; the charter veto "No code generation of any
   kind" stands (`.project/CHARTER.md:58-60`).
4. An input the join cannot read answers a named absence, never an empty gap
   answer, and a readable pair answers its gap or covered state, never an
   absence: a story index answer in M075's `storybook-absent` or
   `index-unreadable` state answers that state's own reason word
   (`no-storybook-preview-global`, `story-index-unreadable`, or
   `reading-not-taken` where the join was given no readable story index answer)
   with no component row and no story row and never every component uncovered; a
   component record whose `source` is not readable answers its own closed reason
   word (`agent-not-installed`, `no-profiler`, `enumerate-without-getter`,
   `unreadable-source`, `unreadable-record` — `extension/component-search.js:48-54`)
   with no row of either kind, and a record entry with no usable `name` makes
   the record `unreadable-record`, never dropped; where both inputs are
   unreadable the story index absence is answered first; a readable index
   carrying zero stories names every component the record carries as having no
   story; a readable record carrying zero components names every story as naming
   an unknown component; a readable pair where every component matches a story
   and every story matches a component answers both lists empty as a stated
   covered answer and never as an absence. The join reads only the two inputs it
   is handed — no DOM, no page global, no URL, no network, no third record — and
   the pane reads no page, record or global. The panel surface `story-gap`
   renders each of these states and both gap rows verbatim, and its sample fact
   is the shipped join's own answer over a recorded fixture pair — the recorded
   story index `research/raw/m075-storybook-preview.json` (`fixture.storyIndex`)
   beside a recorded component record — re-derived node-side by
   `panel-demo.spec.ts` and carrying at least one component with no story and at
   least one story naming an unknown component.

## Edge coverage

| Edge | Criterion | Category | Disposition | Detail |
|------|-----------|----------|-------------|--------|
| E1 | SC1 | boundary | criterion SC1 | The join key boundary on the component side: a component `name` matches a story only when the name equals the leading segment of that story's `id` before the first `--`; a story whose derived name differs only in case, in a superstring or substring, or whose `title` alone equals the name, does not match the component. SC1 states the derived key and that it is asserted, not assumed. |
| E2 | SC1 | encoding | held-out | Component names are carried and rendered as the exact code points of the component record's strings — no trimming, case-folding, Unicode normalisation or HTML interpretation; a name carrying leading or trailing whitespace, non-ASCII characters or markup stays verbatim, and a whitespace-only name makes the record `unreadable-record`, never dropped. Pinned by a named test in the plan's Held-out checks. |
| E3 | SC1 | ordering | criterion SC1 | Uncovered components are named in the component record's own order, one row per distinct name at its first occurrence; the order is the record's and never sorted, reversed or regrouped. SC1 states the record's own order and once per distinct name. |
| E4 | SC1 | adjacency | criterion SC1 | Two component entries sharing a name collapse to one uncovered row at the first occurrence; a component name that is a prefix or superstring of another (for example `app` beside `app-counter`) is matched only by exact equality of the derived key, so `app` never matches a story whose derived name is `app-counter` and neither name is dropped. SC1 states exact comparison and one row per distinct name. |
| E5 | SC1 | empty | criterion SC4 | A readable component record carrying zero components names no uncovered component row; the zero-components case is stated in SC4 and is a readable covered answer's empty list, never an absence and never an invented name. SC4 states the readable pair's empty and covered answers. |
| E6 | SC1 | precision | criterion SC1 | Every component an uncovered answer names is a component the record carries that no story matches, and no component a story does match is named as uncovered; the roadmap's mutant that reports an uncovered component as covered reddens naming the component. SC1 states the naming and the mutant. |
| E7 | SC2 | boundary | criterion SC2 | The derived-name boundaries on the story side: an `id` carrying no `--` has the whole `id` as its derived component name; an `id` with more than one `--` uses only the segment before the first `--`; an `id` beginning with `--` has an empty derived name that matches no component name and is therefore named as an unknown-component story by its own `id`. SC2 states the derivation. |
| E8 | SC2 | encoding | held-out | Story ids are carried and rendered as the exact code points the index answer carries — no trimming, case-folding, Unicode normalisation or HTML interpretation; an id such as `example--default` and one carrying non-ASCII or markup characters stay verbatim, and a story id whose derived name differs from a component name only in case is an unknown-component story because the comparison is verbatim. Pinned by a named test in the plan's Held-out checks. |
| E9 | SC2 | ordering | criterion SC2 | Unknown-component stories are named in the story index's own order, one row per index entry; two entries sharing an `id` or a `title` stay separate rows because they are separate entries, and no entry is merged, deduplicated or dropped. SC2 states the index's own order and one row per entry. |
| E10 | SC2 | empty | criterion SC2 | A readable index carrying zero stories names no unknown-component story, and a readable index whose every story's derived name matches a component has an empty unknown list stated as zero unknown stories; neither is an input absence. SC2 states zero stories as zero unknown stories. |
| E11 | SC2 | precision | criterion SC2 | The human `title` is never the join key: an entry whose `title` equals a component `name` but whose id's derived name matches no component is named by its `id`, and an entry whose id's derived name matches a component is covered even when its `title` is unrelated; a mutant that joins by title reddens naming the id and title it matched. SC2 states the title is never the key. |
| E12 | SC3 | encoding | criterion SC3 | The panel surface `story-gap` writes no sentence of its own beyond its labels and the values the answer carries: no line names a remedy, a suggested story, a scaffolded file, a generated file, a template, a cause or a command; a mutant that adds a remedy, a suggested story or a generated file to the answer or the pane reddens naming it. SC3 states the absence of each and the mutant. |
| E13 | SC3 | boundary | criterion SC3 | A gap row carries only the component `name` or the story `id`, and a named absence carries only its reason word; no file path, suggested story id, scaffolded file, template or command stands beside either. SC3 states that every line is a label or an answer value and that no file is generated or suggested. |
| E14 | SC4 | empty | criterion SC4 | No story index answer at all — a missing or non-answer input — answers `reading-not-taken` with no component row and no story row, never every component uncovered and never an empty gap list standing in for the absence. SC4 states the missing-input absence. |
| E15 | SC4 | boundary | criterion SC4 | A M075 `storybook-absent` answer (`no-storybook-preview-global`) or `index-unreadable` answer (`story-index-unreadable`) answers that state's own reason word with no row of either kind and never the other absence's word or an empty list; a story index answer in a state or shape outside M075's closed set answers `reading-not-taken`; where both inputs are unreadable the story index absence is answered first. SC4 states each. |
| E16 | SC4 | boundary | criterion SC4 | A component record whose `source` is not readable answers its own closed reason word (`agent-not-installed`, `no-profiler`, `enumerate-without-getter`, `unreadable-source`, `unreadable-record`), a record whose `source.state` is `read` answers the gap or covered state, and an entry with no usable `name` makes the record `unreadable-record` rather than being dropped. SC4 states the closed set and the usable-name rule. |
| E17 | SC4 | empty | criterion SC4 | A readable story index carrying zero stories names every component the record carries as having no story; a readable component record carrying zero components names every story as naming an unknown component; a readable pair where every component matches a story and every story matches a component answers both lists empty as a stated covered answer, never an absence. SC4 states each. |
| E18 | SC4 | precision | criterion SC4 | The panel surface `story-gap`'s sample fact is the shipped join's own answer over the recorded fixture pair (the recorded M075 story index beside a recorded component record), re-derived node-side by `panel-demo.spec.ts`, carrying at least one component with no story and at least one story naming an unknown component; the surface is a route in `PANEL_SURFACES` installed by `loadPanelDemo`, its display module has no runtime imports, and the pane reads no page, record or global. SC4 states the surface and its fact. |
| E19 | SC4 | idempotency | held-out | Running the join twice over the same two inputs answers equal values — the same state, the same rows in the same order, the same absence word — and the join writes nothing into either input; a second run with the inputs unchanged is deep-equal to the first. Pinned by a named test in the plan's Held-out checks. |
| E20 | SC4 | concurrency | dismissed | The join is a pure synchronous function of two already-captured inputs — it schedules no timer, opens no network, reads no live page and latches nothing across calls — so no interleaving exists to guard; its purity is pinned by the held-out edge E21. |
| E21 | SC4 | boundary | held-out | The join reads only the two inputs it is handed and the pane reads no page, record or global: the join's committed text contains no DOM access, no page global, no URL pattern, no network call and no third record, and a mutant adding a DOM, URL or network read reddens naming it. Pinned by a named test in the plan's Held-out checks. |

## Prohibitions

| Prohibition | Criterion | Must not | Disposition | Detail |
|-------------|-----------|----------|-------------|--------|
| N1 | SC1 | fabricate a component name, a covered verdict or a match the inputs do not carry | criterion SC1 | Every uncovered component row is a `name` the component record carries that no story matches through the derived key; a pane, fixture or join that prints a name the record lacks or reports an uncovered component as covered reddens SC1's mutant naming the component. |
| N2 | SC2 | invent, merge or drop a story id, or match a story by a key the inputs do not carry | criterion SC2 | Every unknown-component row is an `id` the story index answer carries, one per entry in the index's own order; a story matched by its human `title`, a substring or a case-fold, or an entry merged or dropped, reddens naming the id. |
| N3 | SC3 | name a remedy, a suggested story, a scaffolded file, a generated file, a template or a cause | criterion SC3 | Every line the pane writes is a label or a value the answer carries; a line suggesting a story, a file, a scaffold, a command, a fix or a cause reddens naming it; the charter veto "No code generation of any kind" stands (`.project/CHARTER.md:58-60`). |
| N4 | SC4 | answer an empty gap list or every component uncovered where an input is unreadable | criterion SC4 | An unreadable story index answer or an unreadable component record answers its own reason word with no row of either kind; a mutant returning an empty list, count 0 or every component uncovered in place of the absence reddens naming the absence it replaced. |
| N5 | SC1 | assume the join key by matching a title, a substring or a case-fold, or by reading a selector, a file path, `ɵcmp.debugInfo.filePath`, `importPath` or a DOM value the inputs do not carry | judgment | The reviewer reads the join's own code and tests for the derived key rule — the story id's leading segment before the first `--` compared verbatim with the component `name` — and looks for any second key or source; a title, substring, case-fold or file-path match reddens naming the key it used. |
| N6 | SC4 | claim the DevTools panel was driven or that Playwright reached it | judgment | The reviewer reads every new test title, assertion and annotation for a DevTools-panel claim; `DEVTOOLS_PANEL_LIMIT` (`apps/angular-ai-devtools-extension-e2e/src/devtools-limit.ts:8-9`) states the panel cannot be driven, `apps/angular-ai-devtools/src/app/page-reads.ts:91-92` states the panel has no page-request transport, and this milestone adds no page reading. |
| N7 | SC3 | write a generated or scaffolded file into the inspected page's or a Storybook application's files, or add page-side instrumentation or `all_frames` to reach one | judgment | The reviewer looks for any write to the inspected page's own files, any `.stories.*` file created or edited, any Storybook configuration added, any new `all_frames` or `match_about_blank` key in `extension/manifest.json`, and any weakened assertion in `extension/manifest.test.mjs:204-218` (AR-5); the fix, when a gap exists, is never a file this milestone writes. |

## Constraints

- Nothing is installed. `grep -ic storybook package.json package-lock.json` prints
  `package.json:0` and `package-lock.json:0`, `ls node_modules | grep -i storybook`
  prints nothing, and no `.stories.*` file or `.storybook` configuration exists
  (C2). No `npm install`, no `npx storybook init`, no new Storybook dependency
  and no Storybook application are in this milestone; M078 `ds-story-variants`
  owns the repository's Storybook application (`.project/ROADMAP.md:2659`).
- The story-side input is the M075 six-field answer and M075's contract stands
  unchanged: `extension/storybook-index.js` keeps its one documented global
  `window.__STORYBOOK_PREVIEW__`, its three states, its three reason words, its
  six fields and its publication; the gap join reads that answer and never
  re-reads the page global, sniffs a URL, fetches an index or detects through a
  second global (M075 SC3 stays in force).
- The component-side input is the record shape `extension/component-search.js`
  already reads (`{ components: [{ name, instanceCount }], source }`) and its
  `name` is the one identifier used; no selector, source file path, template
  coverage record or live component-list transport is claimed (measured in C3).
- The join key is derived exactly as SC1 and SC2 state and is asserted by tests;
  it is never assumed from the story `title`, a substring, a case-fold, a
  selector, a file path, `ɵcmp.debugInfo.filePath` or an `importPath`
  (`.project/ROADMAP.md:2612`).
- The recorded fixture pair is the recorded M075 story index
  (`research/raw/m075-storybook-preview.json`, `fixture.storyIndex`) beside a
  recorded component record; any record this milestone writes is written by its
  own armed writer and declared as a row of `scripts/recordings.json` (the M075
  discipline), and `spikes/ng222-app` is never modified.
- No code generation of any kind: the answer and the pane name no remedy, no
  suggested story and no scaffolded or generated file
  (`.project/CHARTER.md:58-60`).
- The panel surface `story-gap` pays what every panel surface pays: its name in
  `PANEL_SURFACES` in `apps/angular-ai-devtools/src/app/app.routes.ts` (entered
  so it pays for its own lines out of the note paragraph and moves no cited
  line), its loader key and sample fact in
  `apps/angular-ai-devtools/src/app/panel-demo.ts` (the fact placed after the
  component the way M075's `story-index` fact is), its row in
  `scripts/panel-routes.test.mjs:17-56` and `:706`, its display module
  `apps/angular-ai-devtools/src/app/panel-story-gap.ts` with no runtime imports
  and no global CSS (`panel-head-state.ts:88-92` states the rule), the surface
  enumerations in `apps/angular-ai-devtools/src/app/app.spec.ts`,
  `page-picker.component.spec.ts`, `chat-entry.component.spec.ts` and
  `panel-demo.spec.ts:3109`, and the surface census
  `research/raw/m061-surface.json` re-derived by its own armed writer
  (`M061_CAPTURE=1 node --test scripts/copy-check.test.mjs`); the census
  currently records 39 surfaces, 39 loader keys, 48 ordered paths, 204 digest
  rows and 0 sentences for the M075 pane (C6), and it moves to 40 surfaces, 40
  loader keys and 49 ordered paths with the digest rows unchanged only if the
  new pane declares no sentence; a pane that declares a sentence owes its copy
  digest and copy record row as well.
- The initial-bundle budget (`apps/angular-ai-devtools/project.json:89-98`,
  520kb warning / 1mb error) is not widened; the surface is lazy through the
  shared `loadPanelDemo` loader and stays out of the eager graph.
- Every pinned suite the change touches is declared in the task that changes it
  (`AGENTS.md` rule "A task that changes a table declares every suite that
  enumerates it"), and every suite added or changed owes its
  `SUITE_DIFF_REASONS` row (`scripts/gate-integrity.test.mjs:3594`) in the same
  task.
- Any shape record this milestone's suites and files stale —
  `research/raw/m044-gate-shapes.json` (written by
  `scripts/gate-integrity.test.mjs` under `M044_CAPTURE=1`),
  `research/raw/m059-record-shapes.json` (written by
  `scripts/teardown-leak-shapes.test.mjs` under `M059_CAPTURE=1`) and
  `research/raw/m056-gate-stability.json` (written by
  `scripts/gate-stability-record.test.mjs` under `M056_CAPTURE=1`) — is
  re-derived by its own armed writer in dependency order, never hand-edited.
- This milestone's verdict-claims census and its record
  (`research/raw/m076-verdict-claims.json`, written by
  `scripts/m076-verdict-claims.test.mjs` under `M076_CAPTURE=1`) are declared in
  `scripts/recordings.json` and pass `scripts/recordings-manifest.test.mjs`, the
  way M075's did.
- `npm run check`, `npm test` and
  `npx nx run angular-ai-devtools:build-extension` must pass, and the project
  verify is the last task, after the last landing that changes what a suite
  counts.
- The roadmap entry's `Surfaces:` line reads `panel`
  (`.project/ROADMAP.md:2591`) and this intent's `Surfaces: panel` matches it;
  no roadmap Surfaces edit is owed (C5).
- No model name in a commit message, and no work address or domain anywhere.

## Open questions

- none for research. The six questions the measurement raised are answered in
  `## Corrections`: what M075 ships and what its answer carries (C1), that no
  Storybook application exists yet and M078 adds it (C2), what the component
  record carries and that no selector, file path or template coverage exists
  (C3), how the join key is derived and asserted from the two strings each side
  carries (C4), that the reachable surface is the panel route `story-gap` while
  the extension reading remains M075's and the DevTools panel is not drivable
  (C5), and what the new panel surface pays in pins, counts and re-derived
  records (C6). No `[RESEARCH]` or `[NEEDS-USER]` item remains open; the roadmap
  entry lists open questions `none` (`.project/ROADMAP.md:2614-2615`).
