# Archive — 075-storybook-story-index

Milestone: storybook-story-index
Shipped: 2026-12-15
Final verdict: all criteria met; project verify passed
Waves: 10  Tasks: 12 done / 12 total  Review cycles used: 1/1/1/1/1/1/1/1/1/1
Carried forward: 47 DOCS-AUDIT ruling(s)

## Success criteria at ship

| Criterion | Verdict | Evidence |
|-----------|---------|----------|
| A page whose main frame carries `window.__STORYBOOK_PREVIEW__` — the documented global measured by name in `research/04-ecosystem.md:107` (assigned in Storybook's `PreviewWeb.tsx:19`) — yields its story index through the extension: the MAIN-world page script (`extension/agent-main.js` or a sibling declared `world: "MAIN"` in `extension/manifest.json`) reads the global with no page-side instrumentation, the isolated-world relay (`extension/relay.js`) carries the answer to the background (`extension/background.js`), and the panel surface `story-index` (a route declared in `PANEL_SURFACES` and installed by the shared loader in `panel-demo.ts`, rendered by `panel-story-index.ts`) lists every story's id and title in the order the index carries them, naming the source it read (`window.__STORYBOOK_PREVIEW__`) and the count the index itself states (the number of stories the index carries). Because no Storybook application exists in this repository yet (M078 `ds-story-variants` adds it, `.project/ROADMAP.md:2659`), the Storybook page is a fixture page whose main frame carries that global and an index of that shape; an index carrying zero stories answers the index answer with count 0 and no story rows, and a page whose global carries no readable index answers the named absence instead. A mutant that fabricates the count — answers a number other than the number of stories the index carries — reddens naming the count it fabricated. | met | .project/review/final-gap-1.md; .project/build/verify-ledger.jsonl entry 683206e5166d97567df0485c42b3abb68df5da6a; extension/storybook-preview.js:63-111,156-237; extension/storybook-index.js:147-169,214-260; extension/manifest.json:29-42; extension/relay.js:45-56; extension/background.js:11-26; research/raw/m075-storybook-preview.json:12-242; scripts/storybook-reader.test.mjs; scripts/storybook-mutants.test.mjs; apps/angular-ai-devtools-extension-e2e/src/storybook-preview.spec.ts:1669-1988; apps/angular-ai-devtools/src/app/panel-demo.spec.ts:11142-11479; scripts/panel-bundle-budget.test.mjs:110-134 |
| A page whose main frame carries no `window.__STORYBOOK_PREVIEW__` — including an ordinary non-Angular page, the fixture pages that carry no such global, and a page whose URL looks like a Storybook preview (`iframe.html?id=...`) without the global — answers one named absence on both the extension reading and the panel surface, and never an empty story list: the absence carries its own reason word and no story rows, no count and no remedy. A page whose global exists but does not carry a readable story index answers a named absence of its own, never an empty list and never count 0. A mutant that returns an empty list (or count 0) for the non-Storybook page reddens naming the absence. | met | .project/review/final-gap-1.md; apps/angular-ai-devtools/src/app/panel-story-index.ts:93-124,161-231; apps/angular-ai-devtools/src/app/app.routes.ts:78-79; apps/angular-ai-devtools/src/app/panel-demo.ts:77,1437-1469; apps/angular-ai-devtools/src/app/panel-demo.spec.ts:11142-11479; apps/angular-ai-devtools/src/app/app.spec.ts:551-562; scripts/panel-routes.test.mjs:40,706,1844-1914; scripts/panel-copy.test.mjs:1148-1217; scripts/copy-check.test.mjs; research/raw/m061-surface.json; scripts/panel-bundle-budget.test.mjs:110-134; research/raw/m054-style-read.json; research/raw/m052-webmcp-api.json |
| The detection reads only the documented global `window.__STORYBOOK_PREVIEW__` from the page's main frame: it never sniffs the URL (`iframe.html`, `index.json`, `stories.json`, `/mcp`), never fetches a story index over HTTP, and never detects through a second global (`__STORYBOOK_CLIENT_API__`, which occurs zero times in this repository, or `__STORYBOOK_STORY_STORE__`, which is a proxy over `__STORYBOOK_PREVIEW__.storyStore` per `research/04-ecosystem.md:107` and is read at most as a property of the global, never as the detection key). The page's content script runs in the top frame only because `all_frames` is absent and pinned absent (`extension/manifest.test.mjs:204-218`; AR-5), so the reading is of a page whose own main frame carries the global and never claims a child preview iframe of a Storybook manager page. A mutant that detects by the URL instead of the global — a URL check, an `/index.json` fetch, or a sniff of `iframe.html` — reddens naming the global it bypassed. | met | scripts/storybook-mutants.test.mjs; scripts/storybook-index.test.mjs; extension/storybook-preview.js:49-111,156-237; extension/storybook-index.js:63-266; extension/relay.js:45-56; extension/background.js:11-26; extension/manifest.json:18-54; extension/manifest.test.mjs:204-271; scripts/outlet-verdict-claims.test.mjs:1774-1880; scripts/m075-verdict-claims.test.mjs |

## Contents

- build/evidence.json
- build/verify-T001.log
- build/verify-T002.log
- build/verify-T003.log
- build/verify-T004.log
- build/verify-T005.log
- build/verify-T006.log
- build/verify-T007.log
- build/verify-T008.log
- build/verify-T009.log
- build/verify-T010.log
- build/verify-T011.log
- build/verify-T012.log
- build/verify-ledger.jsonl
- intent/INTENT.md
- plan/PLAN.md
- research/DOCS-AUDIT.md
- research/INSPECT-DELTA.md
- research/SYNTHESIS.md
- review/FINAL.md
- review/final-gap-1.md
- review/wave-1.cycle1.md
- review/wave-10.cycle1.md
- review/wave-2.cycle1.md
- review/wave-3.cycle1.md
- review/wave-4.cycle1.md
- review/wave-5.cycle1.md
- review/wave-6.cycle1.md
- review/wave-7.cycle1.md
- review/wave-8.cycle1.md
- review/wave-9.cycle1.md
- tasks/T001-measure-the-storybook-global-and-the-loaded-extension.md
- tasks/T002-publish-the-pure-join-for-the-story-index.md
- tasks/T003-render-the-story-index-on-one-panel-surface.md
- tasks/T004-read-the-documented-global-and-bridge-it-through-the-relay.md
- tasks/T005-add-the-mutants-that-prove-each-criterion-s-check-bites.md
- tasks/T006-prove-the-extension-reading-and-re-derive-the-probe-record.md
- tasks/T007-write-this-milestone-s-verdict-claims-census-and-its-record.md
- tasks/T008-land-the-recordings-manifest-row-and-prove-the-manifest.md
- tasks/T009-re-derive-the-two-shape-records-the-milestone-stales.md
- tasks/T010-re-derive-the-stability-record-and-run-the-project-verify.md
- tasks/T011-repair-the-budget-move-the-held-out-mutant-and-the-stale-citations.md
- tasks/T012-re-derive-the-shape-records-the-repairs-stale.md

## Notes

- none
