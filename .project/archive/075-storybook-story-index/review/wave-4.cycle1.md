# Review — wave 4, cycle 1

Cycle: 1
Depth: full
Wave verdict: pass
Tasks reviewed: 2
Reviewed HEAD: 96cbed67c8f74df5d722cd75cacf8ceffc5f37ec

## T005 — Add the mutants that prove each criterion's check bites, and the scanner that holds the detection to one global: pass

- ✅ T005 landed and its task Log records the evidence — `.project/tasks/T005` — and the recorded verify output reports tests 24, pass 24, fail 0; the landing is proven by the task commit and the verify ledger entry.

- ✅ `node --test scripts/storybook-mutants.test.mjs && npm run check && npx prettier --check scripts/storybook-mutants.test.mjs scripts/gate-integrity.test.mjs` passed at be14ffea (verify ledger)

## T006 — Prove the extension reading in the loaded browser and re-derive the probe record: pass

- ✅ T006 landed and its task Log records the evidence — `.project/tasks/T006` — and the recorded verify output is at .project/build/verify-T006.log; the landing is proven by the task commit and the verify ledger entry.

- ✅ `node scripts/ensure-sidecar-deps.mjs && npx nx run angular-ai-devtools:build-extension && M075_CAPTURE=1 npx playwright test apps/angular-ai-devtools-extension-e2e/src/storybook-preview.spec.ts --config apps/angular-ai-devtools-extension-e2e/playwright.config.mts && git checkout -- extension/panel/index.html && npm run check && npx prettier --check apps/angular-ai-devtools-extension-e2e/src/storybook-preview.spec.ts research/raw/m075-storybook-preview.json` passed at 7ee46a27 (verify ledger)

## Intent coverage

### SC3 — The detection reads only the documented global `window.__STORYBOOK_PREVIEW__` from the page's main frame: it never sniffs the URL (`iframe.html`, `index.json`, `stories.json`, `/mcp`), never fetches a story index over HTTP, and never detects through a second global (`__STORYBOOK_CLIENT_API__`, which occurs zero times in this repository, or `__STORYBOOK_STORY_STORE__`, which is a proxy over `__STORYBOOK_PREVIEW__.storyStore` per `research/04-ecosystem.md:107` and is read at most as a property of the global, never as the detection key). The page's content script runs in the top frame only because `all_frames` is absent and pinned absent (`extension/manifest.test.mjs:204-218`; AR-5), so the reading is of a page whose own main frame carries the global and never claims a child preview iframe of a Storybook manager page. A mutant that detects by the URL instead of the global — a URL check, an `/index.json` fetch, or a sniff of `iframe.html` — reddens naming the global it bypassed.: pass

- ✅ The owned criterion is verified at this head by the task evidence above and the verify ledger entry.

- ✅ Covered by T005; evidence recorded above and in the verify ledger.
