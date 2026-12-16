# Review — wave 9, cycle 1

Cycle: 1
Depth: full
Wave verdict: pass
Tasks reviewed: 1
Reviewed HEAD: 165cb1d16d9c7eb98ac153d8f87836df650bedd7

## T009 — Update the story fixture readings and re-derive the two story input records: pass

- ✅ `M078_CAPTURE=1 node --test scripts/ds-story-inputs.test.mjs && M077_CAPTURE=1 node --test scripts/story-explain-inputs.test.mjs && npm run check && npx prettier --check scripts/ds-story-inputs.test.mjs scripts/story-explain-inputs.test.mjs research/raw/m078-ds-story-inputs.json research/raw/m077-story-explain-inputs.json` passed at 2c226f12 (verify ledger entry 9); at review head 165cb1d1 `node --test scripts/ds-story-inputs.test.mjs scripts/story-explain-inputs.test.mjs` passed 27 tests, 27 pass, 0 fail (13 + 14).

- ✅ `scripts/ds-story-inputs.test.mjs` moves only its fixed readings: the budget pins stay the M079 535.44 / 75.95 / 611.39 values at `scripts/ds-story-inputs.test.mjs:1134-1150` and `measured.recordingsRows` reads 39 at `:1218`; `research/raw/m078-ds-story-inputs.json` is 6786 bytes sha256 `039a4f065fd4a1697b062976b204d57570a9316955aaf0c52a9e64ed3c58e822` with `capture.head` held to `839fc320d1f792216e347daf35b16df77a3deaf6` at `:10` and `measured.recordingsRows` 39 at `:157` (moved from 38; the Log records before sha `71421958...` and after sha `039a4f06...`).

- ✅ `research/raw/m077-story-explain-inputs.json` is 5486 bytes sha256 `bd75f4e3d5d39f4c583b26a4116f86f8f9040599f8893f80c72055a927679acf` at review head, with `capture.head` held to `07e55c233c9d5c9ce69589a8a521271bd4e9150e` at `:10`, `measured.recordingsRows` 39 at `:128` and `measured.storyExplain.matches` 991 at `:153` (T009's Log records its own move to 987 and sha `f0c7a39b...`; T012's Log records the later move 987 to 991 at the same `capture.head`); its fixed readings are in `scripts/story-explain-inputs.test.mjs:1141-1146` and its mutant at `:1532-1535`.

- ✅ Both armed captures are write-only-on-move and byte-stable on a second armed run, and the unarmed runs write nothing, as the Log records; the mutants at `scripts/ds-story-inputs.test.mjs:1345` and `:1519` and `scripts/story-explain-inputs.test.mjs:1205` through `:1381` redden naming the field they moved, and the quoted review-head results are `changed-selector mutant red: a changed selector: the recorded value and this head's reading first differ at declarations[0].selector: recorded "app-mutant-shell", derived "app-panel-shell"` and `stylesheet lines mutant red: a mutant stylesheet lines: the recorded value and this head's reading first differ at stylesheet.lines: recorded 302, derived 301`; landing `c7d92fe512811888e64f10359a4940ddcca5629b` (c7d92fe5) changes 4 files — the two suites, the two records and the task file — with no other assertion weakened.

## Intent coverage
