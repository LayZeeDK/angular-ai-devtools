# Review — wave 1, cycle 1

Cycle: 1
Depth: full
Wave verdict: pass
Tasks reviewed: 1
Reviewed HEAD: e1f63bce8a774397cfc7a94844bb1f6ed933faa6

## T001 — Measure the Storybook configuration, the six explainer surfaces, the recorded facts and the pins this milestone touches: pass

- ✅ Verify ledger entry 1: `M080_CAPTURE=1 node --test scripts/showcase-stories-inputs.test.mjs && node --test scripts/showcase-stories-inputs.test.mjs scripts/recordings-manifest.test.mjs scripts/recording-consistency.test.mjs && npm run check && npx prettier --check scripts/showcase-stories-readers.mjs scripts/showcase-stories-inputs.test.mjs research/raw/m080-showcase-stories-inputs.json scripts/recordings.json scripts/gate-integrity.test.mjs` passed at `2d852260e668eeb03cd142c7ef754e020985315b` (`pass`, recorded `2026-12-16T19:24:50+00:00`); `.project/build/verify-T001.log` records `ℹ tests 25` / `ℹ pass 25` for the armed suite and `ℹ tests 44` / `ℹ pass 44` for the three-suite group, with `ℹ armed run: nothing moved, nothing written` and `ℹ armed idempotence: 24720 bytes, sha256 92354fb53262484465fad6742314bb413124aa04673941a79c29c8b064152cb2 before and after the second run`; at review head `node --test scripts/showcase-stories-inputs.test.mjs` passed 24 tests, 24 pass, 0 fail, and the waves 1-7 suite run passed 101 tests, 101 pass, 0 fail.

- ✅ `scripts/showcase-stories-readers.mjs` is 63568 bytes, sha256 `6c3a5de21a9453ae13dddab38d3148a5657ba737b9086219550e6df1899e4ae6` and exports the eight pure readers `maskStringLiterals` at `scripts/showcase-stories-readers.mjs:867`, `readStorybookConfig` at `:885`, `readDsInventory` at `:944`, `readStory` at `:1006`, `readTestChain` at `:1163`, `readPanelPins` at `:1384`, `readSurfaceSpec` at `:1568` and `readRecordedFacts` at `:1796`.

- ✅ `scripts/showcase-stories-inputs.test.mjs` is 122444 bytes, sha256 `48de5d122472b085cf8e4f3650092b66a05ecc183c57b80d3b0a8365592682db` with `CAPTURE_ENV = 'M080_CAPTURE'` at `scripts/showcase-stories-inputs.test.mjs:129` and describes at `:1036` (armed) and `:1070` (unarmed); `research/raw/m080-showcase-stories-inputs.json` is 24720 bytes, sha256 `92354fb53262484465fad6742314bb413124aa04673941a79c29c8b064152cb2` with `capture.head` `2d852260e668eeb03cd142c7ef754e020985315b` at `research/raw/m080-showcase-stories-inputs.json:10`, storybook at `:14`, pin at `:38`, surfaces at `:208`, recordedFacts at `:264`, panelPins at `:419`, recordingsRows at `:618` and m078Pins at `:620`.

- ✅ The record carries the measured baseline: `.storybook/main.ts` 355 bytes with the one glob `../apps/angular-ai-devtools/src/ds/*.stories.ts` and no framework or addon; `@storybook/angular` 11.0.6 at `package.json:42` and `package-lock.json:34` with the locked entry at `:8904-8907`; `node_modules/@storybook` absent; 40 `PANEL_SURFACES`, 40 `LOADERS`, 10 written route literals, 50 `orderedPaths`, 204 digest rows, 31 copy-record surfaces, 213 compared sentences, budget 520kb/1mb with 535.44 kB baseline and the declared M079 75.95 kB move to the 611.39 kB ceiling; the numbers are printed by the review-head run as `panelPins: 40/40/10/50/204/31/213, budget 520kb/1mb baseline 535.44 kB move M079 75.95 kB ceiling 611.39 kB, test chain 5 stages and 6 globs with 0 story matches, 40 recordings rows beside this record's own`.

- ✅ Mutants quoted from the review-head suite output: `changed-selector mutant red: a changed selector: the recorded value and this head's reading first differ at surfaces[0].selector: recorded "app-mutant-shell", derived "app-n1-update-cause"` and `panel surfaces mutant red: a mutant panel surfaces pin: the recorded value and this head's reading first differ at panelPins.panelSurfaces: recorded 41, derived 40`.

- ✅ `scripts/recordings.json:202-206` lands the row naming `research/raw/m080-showcase-stories-inputs.json`, suite `scripts/showcase-stories-inputs.test.mjs` and arm `M080_CAPTURE=1` (42 rows at review head with the verdict-claims row at `:207-211`, no earlier row dropped); `scripts/gate-integrity.test.mjs:6481` carries the suite's `SUITE_DIFF_REASONS` row; landing `6edf2d87a0dbf2cdf4533acb22f215270c1df662` changes 6 files — `scripts/showcase-stories-readers.mjs`, `scripts/showcase-stories-inputs.test.mjs`, `research/raw/m080-showcase-stories-inputs.json`, `scripts/recordings.json`, `scripts/gate-integrity.test.mjs` and the task file — with no product source under the panel app or extension touched and nothing installed.

## Intent coverage
