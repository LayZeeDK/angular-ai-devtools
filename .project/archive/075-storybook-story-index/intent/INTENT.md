# INTENT — M075 storybook-story-index

Lane: standard · Milestone: storybook-story-index (M075) · Branch: gsd-path/M075
Review panel: off
Finding skeptics: off
Surfaces: panel, extension

## Goal

The panel detects a Storybook application and lists its stories, naming the
source it read and the count it read. Measured at HEAD `79d522c6` on
`gsd-path/M075`, this repository has no Storybook application, no `storybook`
package and no reader of any Storybook global, so the milestone adds the reading
of the documented global `window.__STORYBOOK_PREVIEW__` from a page's main
frame — through the extension's MAIN-world page script and isolated-world relay
into the background — and one panel surface, `story-index`, that lists every
story's id and title from the answer the pure join produces with the count the
page's own story index states, and that answers a named absence for every page
that is not a Storybook page.

## Verification target

The milestone is verified against the built extension loaded from `extension/`
in Playwright's bundled Chromium, in a throwaway profile under the already
ignored `tmp/` root through M074's own helpers
(`apps/angular-ai-devtools-extension-e2e/src/extension-context.ts`,
`profile-guard.ts`), against a fixture page served over `http://127.0.0.1` whose
main frame carries `window.__STORYBOOK_PREVIEW__` and a story index. No real
Storybook application exists in this repository at this boundary — `M078
ds-story-variants` is the milestone that adds the Storybook application
(`.project/ROADMAP.md:2659`) and no Storybook package is installed (measured in
C1) — so the fixture page is the Storybook page the criteria name, shaped from
the measured global names in `research/04-ecosystem.md:107-108`. The panel
surface `story-index` is proven the way every panel surface is: the route and
loader pins in `scripts/panel-routes.test.mjs`, the demo fact re-derived from
the shipped join over a recorded fixture in `panel-demo.spec.ts`, and the join's
own `node:test` suite. The DevTools panel is not driven and no criterion claims
it: `DEVTOOLS_PANEL_LIMIT` (`apps/angular-ai-devtools-extension-e2e/src/devtools-limit.ts:8-9`)
states that `chrome.devtools` is undefined outside DevTools and a `devtools://`
target is not a page Playwright surfaces, and the panel has no page-request
transport (`apps/angular-ai-devtools/src/app/page-reads.ts:91-92`).

## Corrections

- C1 2026-12-15: measured first, and the premise "a Storybook page yields its
  story index" has no real Storybook page in this repository at this boundary —
  which decides what "a Storybook page" can mean here.
  `git grep -n '__STORYBOOK_PREVIEW__' -- ':!.project'` prints 10 lines in 4
  files, all documents — `docs/feature-proposals.md` (4),
  `plans/angular-ai-devtools-program-backlog.md` (1),
  `research/04-ecosystem.md` (4), `research/spikes/sourcemap-future-scope.md`
  (1) — and zero in `apps/`, `extension/`, `scripts/` or `spikes/`;
  `git grep -n '__STORYBOOK_CLIENT_API__'` and `git grep -n 'stories\.json'`
  each exit 1 with no output; `git grep -in 'storybook' -- apps extension
  scripts spikes` exits 1 with no output; `grep -ic storybook package.json
  package-lock.json` prints `package.json:0` and `package-lock.json:0`;
  `ls node_modules | grep -i storybook` prints nothing;
  `ls -d .storybook apps/angular-ai-devtools/.storybook
  spikes/ng222-app/.storybook` reports all three absent.
  `spikes/ng222-app/src/app/app.routes.ts` lists 19 routes, none a Storybook
  application, and `apps/angular-ai-devtools/src/app/app.routes.ts` declares 38
  `PANEL_SURFACES` with 38 matching `LOADERS` in `panel-demo.ts`, none
  Storybook-related. The documented source is `research/04-ecosystem.md:107`:
  the measured preview-frame globals are `window.__STORYBOOK_PREVIEW__`
  (assigned in `PreviewWeb.tsx:19`), `__STORYBOOK_STORY_STORE__` (a proxy over
  `__STORYBOOK_PREVIEW__.storyStore`) and `globalThis.__STORYBOOK_ADDONS_PREVIEW`,
  with `currentSelection` at `:108`; `:114` marks the `storyStore` index shape
  `[inferred]` and `:116` marks `/index.json` `[inferred]`.
  `plans/angular-ai-devtools-program-backlog.md:243` names §6.2 as "detecting
  the preview through `window.__STORYBOOK_PREVIEW__`, reading the story index,
  the story-gap finder that lists components rendered without a story, asking
  about a story's component like any app, and 'why does this story differ'.
  Tier 1, third-party reads of globals"; A10 (`:241`) moved Generation 4 after
  `angular/components`, A11 (`:247`) bounds the design system to a subset, and
  `:269-271` rules "Storybook keeps its stories and loses its gate … Storybook
  is a review surface, not a gate"; `docs/feature-proposals.md:1055` lists the
  `__STORYBOOK_PREVIEW__` read among the third-party lookups excluded from a
  Tier 0-only release and says "Storybook and Vitest detection then uses URLs
  only", which is that recorded alternative, not this roadmap's Tier 1 read.
  `.project/ROADMAP.md:2659` places the repository's Storybook application in
  M078 `ds-story-variants` ("The Storybook application that hosts them"), after
  this milestone. What it changed: "a Storybook page" in SC1 and SC2 is a
  fixture page whose main frame carries `window.__STORYBOOK_PREVIEW__` and an
  index of the documented global's shape — no real Storybook application exists
  to measure and none is installed — and the criteria name the global, never
  `/index.json` or `stories.json`.
- C2 2026-12-15: measured, and the Storybook global is a page MAIN-world
  property while content scripts run in the top frame only — so the reading is
  of the page whose own main frame carries the global, not of a manager page's
  preview iframe. `research/04-ecosystem.md:106-107` places
  `iframe.html?id=...` as the preview iframe and the globals "in the preview
  frame", the manager UI being the parent page. `extension/manifest.json`
  declares three content-script declarations, measured as
  `[['observer-filter.js', 'relay.js'] ISOLATED document_idle all_frames=None]`,
  `[['outlet-state.js', 'agent-main.js', 'guard-phase.js'] MAIN document_idle
  all_frames=None]` and `[['observer-filter.js', 'overlay-geometry.js',
  'overlay.js'] ISOLATED document_start all_frames=None]`;
  `extension/manifest.test.mjs:204-218` pins it — "it sets neither all_frames
  nor match_about_blank anywhere" and "no declaration may set all_frames (AR-5:
  one frame)" — against AR-5 (`.project/CHARTER.md:342-344`: cross-frame
  outlining is a non-goal for v1). `extension/agent-main.js:49-51` reads its
  page global through `globalThis` in the MAIN world; `extension/relay.js:35-40`
  latches only window `CustomEvent` payloads and sends them by
  `chrome.runtime.sendMessage`, so an isolated-world script cannot see a page
  JS property and the read must run in the MAIN-world declaration, bridged by a
  window `CustomEvent` to the isolated relay. What it changed: SC1, SC2 and SC3
  say "a page whose main frame carries `window.__STORYBOOK_PREVIEW__`", the
  constraints forbid adding `all_frames` or weakening
  `extension/manifest.test.mjs:204-218`, and no criterion claims a read inside a
  Storybook manager page's child preview iframe.
- C3 2026-12-15: measured, and the roadmap's `Surfaces: panel`
  (`.project/ROADMAP.md:2562`) cannot carry the Storybook page reading — the
  panel has no way to ask the page and the DevTools panel is not drivable by
  Playwright; the reachable reading surface is the extension's
  content-script/relay path in an ordinary tab, and the panel surface
  `story-index` is still delivered as a panel route.
  `apps/angular-ai-devtools/src/app/page-reads.ts:91-92` exports
  `PAGE_HOST_UNAVAILABLE_REASON = 'no page-request transport exists in this
  build: the panel has no channel that carries a request to the inspected page,
  so the page could not be asked and this is not an empty read'`, with
  `PAGE_HOST` at `:112-116` defaulting to `UNAVAILABLE_PAGE_HOST`.
  `apps/angular-ai-devtools/src/app/extension-message.service.ts:156` reads
  `chrome?.devtools?.inspectedWindow?.tabId` and `:186` sends
  `{ type: 'angular-ai:state-request', tabId: this.inspectedTabId }`;
  `extension/background.js:42-47` answers
  `{ ok: false, reason: 'angular-ai:state-request: no inspected tab named' }`
  when no number is named, and M074 measured `chrome.devtools` `undefined` in
  the panel document opened as an ordinary tab
  (`.project/archive/074-ds-playwright/intent/INTENT.md:110-113`).
  `apps/angular-ai-devtools-extension-e2e/src/devtools-limit.ts:8-9` states the
  limit once: "chrome.devtools is undefined outside DevTools, and a devtools://
  target is not a page Playwright surfaces, so the DevTools panel cannot be
  driven", enforced by `scripts/extension-playwright-limit.test.mjs`;
  `extension/devtools.js:2` (`chrome.devtools.panels.create`) is the only panel
  entry. `extension/background.js:21-25` forwards the `RELAYED_TYPES` a content
  script sends, and M074 measured an ordinary `http://127.0.0.1` tab's id from
  `chrome.tabs.query`, `{ ok: true }` for `angular-ai:state-request`, and the
  re-emitted `angular-detected` (`074 INTENT.md:42-45`). What it changed: the
  intent's `Surfaces:` is `panel, extension` instead of the roadmap's `panel`;
  the panel surface `story-index` (a route and rendered states, proven by the
  panel component spec and node suites as every panel surface is) carries its
  criteria, and the page reading — detection of the global and the index read —
  is observable at the extension surface in an ordinary tab with the extension
  loaded; no criterion, assertion or test claims the DevTools panel was driven;
  and the roadmap entry's `Surfaces:` line is updated at plan approval as
  M074's was (`4dcbe9af plan: build plan approved`, `Surfaces: panel` →
  `Surfaces: extension`).
- C4 2026-12-15: measured, and the roadmap SC3 "reads only the documented
  global" names one measured global and no measured second source, while the
  goal's word "resume" has no referent. `research/04-ecosystem.md:107` measures
  `window.__STORYBOOK_PREVIEW__` by name and records
  `__STORYBOOK_STORY_STORE__` as a proxy over
  `__STORYBOOK_PREVIEW__.storyStore`; `git grep -n '__STORYBOOK_CLIENT_API__'`
  exits 1 with no match anywhere; `git grep -n 'stories\.json'` exits 1 with no
  match anywhere; `git grep -n 'index\.json' -- ':!.project'` matches 6 lines
  in 3 documents (`docs/feature-proposals.md`, `research/04-ecosystem.md`,
  `research/14-ai-devtools-prior-art.md`), none of them code;
  `grep -n 'resume' .project/ROADMAP.md` returns only `2567:Goal: The panel
  detects a Storybook application and lists its stories, naming the resume it
  used and the count it read.` What it changed: SC3 names
  `window.__STORYBOOK_PREVIEW__` as the one detection key, forbids URL sniffing
  (`iframe.html`, `index.json`, `stories.json`, `/mcp`), forbids an HTTP fetch
  of an index, and forbids `__STORYBOOK_CLIENT_API__` and
  `__STORYBOOK_STORY_STORE__` as detection keys; SC1 and SC2 replace "the
  resume it used" with "the source it read — `window.__STORYBOOK_PREVIEW__` —
  and the count the index itself states", which is what the measured source
  supports.
- C5 2026-12-15: measured, and a panel surface in this repository is a route
  plus a display module plus a demo fact held to a pure join, and every one of
  the 38 surfaces follows that shape.
  `apps/angular-ai-devtools/src/app/app.routes.ts` declares `PANEL_SURFACES`
  (38 names, measured) and installs the shared loader `loadPanelDemo`
  (`:14-15`); `apps/angular-ai-devtools/src/app/panel-demo.ts` declares 38
  `LOADERS` and a `FACTS` map whose notes pin line numbers from 427 down,
  paying for each new line by folding an earlier note (`:78`, `:156`);
  `scripts/panel-routes.test.mjs:17-56` pins every surface name and its
  position; `apps/angular-ai-devtools/src/app/panel-demo.spec.ts` re-derives a
  sample fact by running the shipped join over a recorded fixture, never
  hand-writing the answer; `apps/angular-ai-devtools/src/app/panel-head-state.ts:88-92`
  records the no-runtime-imports rule so a surface module runs under node's
  type stripping. What it changed: SC1 is worded so the `story-index` surface
  lists the stories and the count the join answered from the page's index, the
  fixture for `panel-demo.spec.ts` is a recorded fixture under `research/raw/`,
  and the constraints carry the line-budget and pinned-suite obligations that
  adding a surface pays.

## Success criteria

1. A page whose main frame carries `window.__STORYBOOK_PREVIEW__` — the
   documented global measured by name in `research/04-ecosystem.md:107`
   (assigned in Storybook's `PreviewWeb.tsx:19`) — yields its story index
   through the extension: the MAIN-world page script (`extension/agent-main.js`
   or a sibling declared `world: "MAIN"` in `extension/manifest.json`) reads the
   global with no page-side instrumentation, the isolated-world relay
   (`extension/relay.js`) carries the answer to the background
   (`extension/background.js`), and the panel surface `story-index` (a route
   declared in `PANEL_SURFACES` and installed by the shared loader in
   `panel-demo.ts`, rendered by `panel-story-index.ts`) lists every story's id
   and title in the order the index carries them, naming the source it read
   (`window.__STORYBOOK_PREVIEW__`) and the count the index itself states (the
   number of stories the index carries). Because no Storybook application
   exists in this repository yet (M078 `ds-story-variants` adds it,
   `.project/ROADMAP.md:2659`), the Storybook page is a fixture page whose main
   frame carries that global and an index of that shape; an index carrying zero
   stories answers the index answer with count 0 and no story rows, and a page
   whose global carries no readable index answers the named absence instead. A
   mutant that fabricates the count — answers a number other than the number of
   stories the index carries — reddens naming the count it fabricated.
2. A page whose main frame carries no `window.__STORYBOOK_PREVIEW__` —
   including an ordinary non-Angular page, the fixture pages that carry no such
   global, and a page whose URL looks like a Storybook preview
   (`iframe.html?id=...`) without the global — answers one named absence on
   both the extension reading and the panel surface, and never an empty story
   list: the absence carries its own reason word and no story rows, no count
   and no remedy. A page whose global exists but does not carry a readable
   story index answers a named absence of its own, never an empty list and
   never count 0. A mutant that returns an empty list (or count 0) for the
   non-Storybook page reddens naming the absence.
3. The detection reads only the documented global `window.__STORYBOOK_PREVIEW__`
   from the page's main frame: it never sniffs the URL (`iframe.html`,
   `index.json`, `stories.json`, `/mcp`), never fetches a story index over
   HTTP, and never detects through a second global (`__STORYBOOK_CLIENT_API__`,
   which occurs zero times in this repository, or `__STORYBOOK_STORY_STORE__`,
   which is a proxy over `__STORYBOOK_PREVIEW__.storyStore` per
   `research/04-ecosystem.md:107` and is read at most as a property of the
   global, never as the detection key). The page's content script runs in the
   top frame only because `all_frames` is absent and pinned absent
   (`extension/manifest.test.mjs:204-218`; AR-5), so the reading is of a page
   whose own main frame carries the global and never claims a child preview
   iframe of a Storybook manager page. A mutant that detects by the URL instead
   of the global — a URL check, an `/index.json` fetch, or a sniff of
   `iframe.html` — reddens naming the global it bypassed.

## Edge coverage

| Edge | Criterion | Category | Disposition | Detail |
|------|-----------|----------|-------------|--------|
| E1 | SC1 | empty | criterion SC1 | A page whose `window.__STORYBOOK_PREVIEW__` carries an index with zero stories answers the index answer with count 0 and no story rows, never the non-Storybook absence and never a fabricated count; a page whose global carries no readable index answers the named absence. SC1 states both sides, so a pane that renders count 0 for a missing index reddens. |
| E2 | SC1 | precision | criterion SC1 | The count is the length of the story list the index carries, read from the index and never written by the pane, fixture or join; an index of one, two and three stories reports one, two and three. A mutant that returns any other number — count plus one, a literal, or the count of unique titles — reddens naming the number it reported against the index's own length. |
| E3 | SC1 | ordering | criterion SC1 | Stories render in the order the index lists them, and two stories sharing a title stay separate rows because their ids differ; the pane prints each row's own id and title, never one row merged by title and never one dropped as a duplicate. SC1 states the order is the index's own and each story is listed. |
| E4 | SC1 | adjacency | criterion SC1 | An index entry whose title equals another entry's id, or whose id carries the separator characters Storybook ids use (`--`, `:`, `-`), stays one row per entry with both fields printed as the index carries them; nothing splits an id or dedupes a title. SC1 states every story's id and title as the index carries them, so a row that collides or merges reddens. |
| E5 | SC1 | encoding | held-out | Story ids and titles are carried and rendered as the exact code points of the index's strings — no trimming, case-folding, Unicode normalisation or HTML interpretation; an id such as `example--default` and a title carrying non-ASCII and markup characters appear verbatim on their own row. Pinned by a named test in the plan's Held-out checks. |
| E6 | SC1 | idempotency | held-out | Reading the same page twice yields the same answer — the same count, the same story order, the same named source — and the reader writes nothing into the page; a second read with the global unchanged is deep-equal to the first. Pinned by a named test in the plan's Held-out checks. |
| E7 | SC1 | concurrency | held-out | A page that assigns `window.__STORYBOOK_PREVIEW__` after the content script starts is still read: the reader observes the global with a deadline on the observable (polling or a window mutation observer), never a fixed sleep, and a page that never assigns it answers the named absence rather than an empty list at timeout. Pinned by a named test in the plan's Held-out checks. |
| E8 | SC2 | empty | criterion SC2 | A page whose main frame carries no `window.__STORYBOOK_PREVIEW__` answers the named absence with no story rows, no count and no remedy, and never an empty story list; the absence's reason word is rendered verbatim. SC2 states it; a mutant returning an empty list or count 0 reddens naming the absence. |
| E9 | SC2 | boundary | criterion SC2 | The boundary is the global, not the URL and not Angular: a page at a URL that looks like a Storybook preview (`iframe.html?id=...`) with no global answers the named absence, and a page whose global exists but carries no readable index answers its own named absence (the index-unreadable word), never the non-Storybook word and never an empty list. SC2 states both cases. |
| E10 | SC2 | encoding | criterion SC2 | The absence is a stable reason word rendered verbatim and carries no URL, no remedy, no suggestion to add an addon and no count; the second, index-unreadable absence is named separately from the non-Storybook absence. SC2 states the absence carries only its own reason word and no story rows, count or remedy. |
| E11 | SC3 | encoding | criterion SC3 | The detection key is the exact identifier `window.__STORYBOOK_PREVIEW__`; the reader names that global and no other as the detection key — `__STORYBOOK_CLIENT_API__` occurs zero times in this repository and `__STORYBOOK_STORY_STORE__` is read only as a property of the global (`research/04-ecosystem.md:107`). SC3 states the one documented global. |
| E12 | SC3 | boundary | held-out | The boundary is the global against every URL-shaped signal: no `iframe.html`, `index.json`, `stories.json` or `/mcp` match and no HTTP fetch of an index anywhere in the detection or read path; a page with a Storybook-looking URL but no global is not detected. Pinned by a named test that scans the reader and the MAIN-world script for URL patterns and network calls; a mutant adding a URL sniff or an index fetch reddens naming the global. |
| E13 | SC3 | boundary | criterion SC3 | The frame boundary is the top frame: the content scripts carry no `all_frames` key, pinned absent by `extension/manifest.test.mjs:204-218` (AR-5), so a page whose main frame has no global is not read from a child frame and no criterion claims a reading inside a Storybook manager page's preview iframe. SC3 states the top-frame scope. |

## Prohibitions

| Prohibition | Criterion | Must not | Disposition | Detail |
|-------------|-----------|----------|-------------|--------|
| N1 | SC1 | fabricate a count, an id or a title the page's index does not carry | criterion SC1 | The count is the index's own length and every row's id and title is a string the index carries; a pane, fixture or join that answers a number or string absent from the index reddens SC1's mutant naming it. |
| N2 | SC2 | report a page as a Storybook application when its main frame carries no `window.__STORYBOOK_PREVIEW__` | criterion SC2 | Presence of the global is the only detection; a URL match, an Angular marker or a title check that reports a Storybook application without the global reddens naming the absence. |
| N3 | SC2 | answer an empty story list or count 0 in place of the named absence for a non-Storybook page | criterion SC2 | The empty list is the quiet failure the named absence exists to prevent; a mutant returning an empty list or count 0 reddens naming the absence. |
| N4 | SC3 | read a second source of truth — a URL, `/index.json`, `stories.json`, `__STORYBOOK_CLIENT_API__` — for detection or for the index | criterion SC3 | `window.__STORYBOOK_PREVIEW__` is the only detection key and the index is read from it; a URL sniff or a network fetch of an index reddens naming the global it bypassed. |
| N5 | SC3 | add page-side instrumentation — a Storybook addon, a `preview.ts` decorator or an app-side export — or add `all_frames` to reach a child preview iframe | judgment | The reviewer looks for any edit to the inspected page's own files, any new `all_frames` or `match_about_blank` key in `extension/manifest.json`, and any weakened assertion in `extension/manifest.test.mjs:204-218` (AR-5); the reading is the extension's own MAIN-world content script in the page's main frame. |
| N6 | SC2 | turn the absence into a remedy, a suggestion to install or configure Storybook, or a generated story | criterion SC2 | The absence carries its reason word and nothing to do; a line suggesting an addon, a URL or a scaffold reddens; the charter veto "No code generation of any kind" stands (`.project/CHARTER.md:58-60`). |
| N7 | SC1 | claim the DevTools panel was driven or that Playwright reached it | judgment | The reviewer reads every new test title, assertion and annotation for a DevTools-panel claim; `DEVTOOLS_PANEL_LIMIT` (`apps/angular-ai-devtools-extension-e2e/src/devtools-limit.ts:8-9`) says the panel cannot be driven, and the page reading is proved at the extension surface in an ordinary tab. |

## Constraints

- Nothing is installed. No Storybook package is in `package.json` or
  `node_modules` (measured: `grep -ic storybook package.json
  package-lock.json` prints `package.json:0`, `package-lock.json:0`; `ls
  node_modules | grep -i storybook` prints nothing), so no `npm install`, no
  `npx storybook init` and no new Storybook dependency is in this milestone.
  M078 `ds-story-variants` owns the repository's Storybook application
  (`.project/ROADMAP.md:2659`); M075's Storybook page is a fixture page.
- The fixture page that carries `window.__STORYBOOK_PREVIEW__` is served by the
  milestone's own suite (the way M074 served a plain `http://127.0.0.1` page),
  never by modifying `spikes/ng222-app`: the counter fixture is not modified to
  help a feature (`.project/CHARTER.md:60-62`, A2's two declared exceptions
  aside).
- No `all_frames` and no `match_about_blank`: `extension/manifest.test.mjs:204-218`
  pins both absent ("no declaration may set all_frames (AR-5: one frame)") and
  that pin is not weakened. The reading stays in the page's top frame, which is
  the Storybook preview document (`iframe.html`) or the fixture page.
- `window.__STORYBOOK_PREVIEW__` is a MAIN-world page global: the read is by a
  MAIN-world content script (`extension/agent-main.js` or a sibling declared
  `world: "MAIN"`) in the existing `document_idle` declaration, bridged by a
  window `CustomEvent` to the isolated relay (`extension/relay.js`) and
  forwarded by `extension/background.js`; the isolated relay never reads a page
  JS property.
- No page-side instrumentation: no Storybook addon, no `preview.ts` decorator,
  no app-side export and no change to the inspected page's own files. The
  extension's own content script is the extension's, not the page's.
- `chrome.devtools` is undefined outside DevTools and the DevTools panel is not
  drivable by Playwright (`apps/angular-ai-devtools-extension-e2e/src/devtools-limit.ts:8-9`,
  enforced by `scripts/extension-playwright-limit.test.mjs`); the panel also has
  no page-request transport
  (`apps/angular-ai-devtools/src/app/page-reads.ts:91-92`). No criterion,
  assertion or test title claims the DevTools panel was driven, and the page
  reading is proved at the extension surface in an ordinary tab with the
  extension loaded.
- The panel surface `story-index` pays what every panel surface pays: its route
  name in `PANEL_SURFACES` (`apps/angular-ai-devtools/src/app/app.routes.ts`,
  whose comment pins cited line numbers for `m047..m055` and which
  `scripts/component-search.test.mjs` re-reads), its loader and sample fact in
  `panel-demo.ts` (whose notes pin line numbers from 427 down, so an added line
  is paid for by folding an earlier note), its row in
  `scripts/panel-routes.test.mjs:17-56`, its demo fact held by
  `panel-demo.spec.ts`, and its strings in any copy census that counts the
  surfaces' copy. Its display module has no runtime imports
  (`apps/angular-ai-devtools/src/app/panel-head-state.ts:88-92`) so suites can
  execute it under node's type stripping, and no global CSS.
- The initial-bundle budget (`apps/angular-ai-devtools/project.json:89-98`,
  520kb warning / 1mb error) is not widened; the surface is lazy through the
  shared `loadPanelDemo` loader and stays out of the eager graph.
- Every pinned suite the change touches is declared in the task that changes it
  (`AGENTS.md:302`), and every suite added or changed owes its
  `SUITE_DIFF_REASONS` row (`scripts/gate-integrity.test.mjs:3594`) in the same
  task.
- Any record this milestone writes is written by its own armed writer and
  declared as a row of `scripts/recordings.json`.
- `npm run check`, `npm test` and
  `npx nx run angular-ai-devtools:build-extension` must pass, and the project
  verify is the last task, after the last landing that changes what a suite
  counts.
- The roadmap entry's `Surfaces:` line still reads `panel` during define; this
  intent's `Surfaces: panel, extension` is the measured correction from C3, and
  the roadmap line is updated at plan approval as M074's was (`4dcbe9af`).
- No model name in a commit message, and no work address or domain anywhere.

## Open questions

- none for research. The five questions the measurement raised are answered in
  `## Corrections`: no Storybook application or package exists (C1), the global
  lives in the page's main world and content scripts are top-frame only with
  `all_frames` pinned absent (C2), the panel has no page-request transport and
  the DevTools panel is not drivable so the reading is at the extension surface
  (C3), the one measured global and the goal's "resume" wording (C4), and the
  panel surface and fact discipline (C5). No `[RESEARCH]` or `[NEEDS-USER]`
  item remains open; the roadmap entry lists open questions `none`
  (`.project/ROADMAP.md:2585-2586`).
