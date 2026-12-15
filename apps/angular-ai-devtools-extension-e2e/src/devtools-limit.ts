/**
 * M074 SC2 — the one named constant this Playwright project states the DevTools-panel limit in.
 *
 * `scripts/extension-playwright-limit.test.mjs` scans every file of this project and requires both
 * restricted tokens to occur exactly once each inside this constant's initializer and zero times
 * anywhere else, so the limit is stated here and nowhere else in the project (N4).
 */
export const DEVTOOLS_PANEL_LIMIT =
  'chrome.devtools is undefined outside DevTools, and a devtools:// target is not a page Playwright surfaces, so the DevTools panel cannot be driven.';
