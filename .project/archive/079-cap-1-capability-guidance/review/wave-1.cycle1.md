# Review — wave 1, cycle 1

Cycle: 1
Depth: full
Wave verdict: pass
Tasks reviewed: 1
Reviewed HEAD: 165cb1d16d9c7eb98ac153d8f87836df650bedd7

## T001 — Measure the panel prompt capability, the seven surfaces and the pins this milestone touches: pass

- ✅ `M079_CAPTURE=1 node --test scripts/capability-guidance-inputs.test.mjs && node --test scripts/capability-guidance-inputs.test.mjs scripts/recordings-manifest.test.mjs scripts/recording-consistency.test.mjs && npm run check && npx prettier --check scripts/capability-guidance-readers.mjs scripts/capability-guidance-inputs.test.mjs research/raw/m079-capability-guidance-inputs.json scripts/recordings.json scripts/gate-integrity.test.mjs` passed at dcc75bea (verify ledger entry 1); at review head 165cb1d1 `node --test scripts/capability-guidance-inputs.test.mjs scripts/recordings-manifest.test.mjs scripts/recording-consistency.test.mjs` passed 41 tests, 41 pass, 0 fail.

- ✅ `scripts/capability-guidance-readers.mjs` is 47824 bytes sha256 `07e7f1d973b9577051dd2a32e719095995ca9bc82b472368b20e9204606f1f91` and exports the six pure readers `readCapabilityService` at `scripts/capability-guidance-readers.mjs:674`, `readSurfaceWiring` at `:904`, `readGuide` at `:1099`, `readGuidanceRender` at `:1162`, `readPanelCounts` at `:1248` and `readBudgetPins` at `:1430`, with `SURFACE_FILES` at `:35` and `AVAILABILITY_WORDS` at `:75`; `scripts/capability-guidance-inputs.test.mjs:1514-1532` proves the module imports no `node:fs`, `require`, `process`, `fetch`, `readFile` or `writeFile`, and the suite proves the readers answer deep-equal on a second call without moving their inputs.

- ✅ `scripts/capability-guidance-inputs.test.mjs` is 90674 bytes sha256 `1aee1c8536bfd2638e0c323d6f0cd55e4260d892c9857db5bb941b858b2d85a5`; the arm constant is at `:107`, the armed writer test is at `:818` behind `M079_CAPTURE=1`, the describes sit at `:817`, `:851`, `:1495` and `:1816`, and the closing read-only byte-identity test is at `:1795`; `research/raw/m079-capability-guidance-inputs.json` is 22059 bytes sha256 `21279efec2aedf159dbb95868cedc3afa6f7a4a16252a43bd762f1d547a86815` with `capture.head` `dcc75beac67d927bdc94efb5ee7c98da776d58c0` at `:10`, the seven surface readings at `:83-399`, the four held-out pin sha256 values at `:411`, `:416`, `:421` and `:426`, the measured counts 40/40/10/50/204/31/213 at `:432-541`, the four budget constants at `:545-553`, the row count 38 at `:602`, and the two captured sources at `:610` and `:623` (status 200 at `:612` and `:625`, captured 2026-12-16 at `:614` and `:627`).

- ✅ The Log records the record before the first armed write was absent (0 bytes) and after it is 22059 bytes sha256 `21279efec2aedf159dbb95868cedc3afa6f7a4a16252a43bd762f1d547a86815`, a second armed run moved no byte, and the unarmed run wrote nothing; the mutant result it names is quoted: `changed-selector mutant red: a changed selector: the recorded value and the capture head's reading first differ at selector.value: recorded "app-prompt-capability-guidance", derived "app-mutant-guidance"`, and the Log also records the panel-surface mutant `measured.panelSurfaces: recorded 41, derived 40`.

- ✅ `scripts/recordings.json:192-196` adds the row naming `research/raw/m079-capability-guidance-inputs.json`, suite `scripts/capability-guidance-inputs.test.mjs` and arm `M079_CAPTURE=1` with no earlier row dropped; `scripts/gate-integrity.test.mjs:6371` carries the suite's `SUITE_DIFF_REASONS` row; landing `3f686e59a3820123a7e982e6a29944208bfe5e35` (3f686e59) changes 6 files — the two scripts, the record, `scripts/recordings.json`, `scripts/gate-integrity.test.mjs` and the task file — with no product source touched.

## Intent coverage
