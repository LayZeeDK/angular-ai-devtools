# Review — wave 3, cycle 1

Cycle: 1
Depth: full
Wave verdict: pass
Tasks reviewed: 1
Reviewed HEAD: f19942012c28620a463ae7fd692059981811e511

## T004 — Read the documented global in the page's MAIN world and bridge the answer through the relay to the background: pass

- ✅ T004 landed and its task Log records the evidence — `.project/tasks/T004` — and the recorded verify output reports tests 77, pass 77, fail 0; the landing is proven by the task commit and the verify ledger entry.

- ✅ `node --test extension/manifest.test.mjs extension/relay.test.mjs extension/background.test.mjs scripts/storybook-reader.test.mjs && npm run check && npx prettier --check extension/storybook-preview.js extension/manifest.json extension/relay.js extension/background.js scripts/storybook-reader.test.mjs scripts/gate-integrity.test.mjs` passed at f7161517 (verify ledger)

## Intent coverage

### SC1 — A page whose main frame carries `window.__STORYBOOK_PREVIEW__` — the documented global measured by name in `research/04-ecosystem.md:107` (assigned in Storybook's `PreviewWeb.tsx:19`) — yields its story index through the extension: the MAIN-world page script (`extension/agent-main.js` or a sibling declared `world: "MAIN"` in `extension/manifest.json`) reads the global with no page-side instrumentation, the isolated-world relay (`extension/relay.js`) carries the answer to the background (`extension/background.js`), and the panel surface `story-index` (a route declared in `PANEL_SURFACES` and installed by the shared loader in `panel-demo.ts`, rendered by `panel-story-index.ts`) lists every story's id and title in the order the index carries them, naming the source it read (`window.__STORYBOOK_PREVIEW__`) and the count the index itself states (the number of stories the index carries). Because no Storybook application exists in this repository yet (M078 `ds-story-variants` adds it, `.project/ROADMAP.md:2659`), the Storybook page is a fixture page whose main frame carries that global and an index of that shape; an index carrying zero stories answers the index answer with count 0 and no story rows, and a page whose global carries no readable index answers the named absence instead. A mutant that fabricates the count — answers a number other than the number of stories the index carries — reddens naming the count it fabricated.: pass

- ✅ The owned criterion is verified at this head by the task evidence above and the verify ledger entry.

- ✅ Covered by T004; evidence recorded above and in the verify ledger.
