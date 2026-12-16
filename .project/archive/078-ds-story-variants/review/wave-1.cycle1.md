# Review — wave 1, cycle 1

Cycle: 1
Depth: full
Wave verdict: pass
Tasks reviewed: 1
Reviewed HEAD: 6b91019ebe922ed72fffcb17350aae5a929cea41

## T001 — Measure the five design-system declarations and the pins a Storybook application touches: pass

- ✅ `M078_CAPTURE=1 node --test scripts/ds-story-inputs.test.mjs && node --test scripts/ds-story-inputs.test.mjs scripts/recordings-manifest.test.mjs && npm run check && npx prettier --check scripts/ds-story-inputs.test.mjs research/raw/m078-ds-story-inputs.json scripts/recordings.json scripts/gate-integrity.test.mjs` passed at 839fc320 (verify ledger)

- ✅ `scripts/ds-story-inputs.test.mjs` is 1796 lines sha256 `9298bf1ea4b4cda9b1e27a94c73ab2b29040baa170034db54a7ca346092df97c` and `node --test scripts/ds-story-inputs.test.mjs` passes at review head 6b91019e (13 tests, 13 pass, 0 fail): the armed writer sits behind `M078_CAPTURE=1` at `scripts/ds-story-inputs.test.mjs:887`, the unarmed run asserts the record is exactly this head's derivation at `:921`, the five declarations are checked at `:965`, the eight pin suites and stylesheet at `:1057`, the measured panel pins at `:1103`, the frozen pre-milestone absence at `:1225`, the manifest and census rows at `:1274`, the default read-only hash at `:1328`, and the mutants at `:1345`, `:1368`, `:1440`, `:1471`, `:1519` and `:1711`.

- ✅ `research/raw/m078-ds-story-inputs.json` is 6786 bytes sha256 `23a6bba0567d2e7b6c55e5ee6070d0153a33b5d66723f2014127b40027457311`; its capture block at `research/raw/m078-ds-story-inputs.json:6-12` names `M078_CAPTURE=1 node --test scripts/ds-story-inputs.test.mjs`, the unarmed check, the recorded head `839fc320d1f792216e347daf35b16df77a3deaf6` and `armedBy` `M078_CAPTURE=1`; its declarations at `:14-44` carry the five rows verbatim with the source-file sha256 values — `PanelShellComponent`/`app-panel-shell` `0235f0b3e4e6dc71a13cd398fda95b7d43b1fe022dd9163367e9e3586e0128c3`, `AnswerBlockComponent`/`app-answer` `a99eb221725322c4da022ea2e9f08d2eb54788d350e0d25fa3598847c95ade0f`, `PanelToastOutletComponent`/`app-panel-toast` `e5c0f235c5171ec415b68661e9a962b438559008b4c9ad9d3bbe024770db0f07`, `PanelConfirmDialogComponent`/`app-panel-confirm-dialog` `468ce356febeaf798428c9e88b6ab6dc549a8e26adc12d1855c6f07bf4dd5f67` and `PanelTooltipDirective`/`[appPanelTooltip]` `429619d4970f61e124afa05d22487f4e6ca43ed6523bea7940ce5c56049bdbd8` — and its pin suites at `:46-78` name the eight suites with their sha256 values, beside the token stylesheet at `:80-85` reading 301 lines, 11648 bytes, sha256 `4926ba86a8553bb2216247e1fc5459026af0eac680fd0f0ad8a65e3eb05ec799` and the byte statement at `:85`.

- ✅ The measured pins at `research/raw/m078-ds-story-inputs.json:87-157` are re-read from the tree: 40 `PANEL_SURFACES` names at `:88` and 10 written route literals at `:89`; `EXPECTED_INITIAL_BUDGET` 520kb/1mb at `:93-94`, `PRE_MILESTONE_INITIAL_KB` 535.44 at `:96` and the M077 `MILESTONE_BUDGET_MOVE` 68.41 kB to the 603.85 kB ceiling at `:97-100`; the two tsconfig include/exclude sets at `:107-127`; the panel test target include/exclude at `:128-137`; the test chain's five stages and six globs at `:138-156` with `storyGlobMatches` 0 at `:155`; and 37 recordings rows beside this record's own row at `:157`.

- ✅ The pre-milestone Storybook absence is frozen provenance at `research/raw/m078-ds-story-inputs.json:159-182`: 0 `.stories.*` files at `:161`, 0 Storybook mentions in `package.json` and `package-lock.json` at `:162-169`, the `.storybook` directory absent under root, apps and spikes at `:171-180`, and 36 recordings rows at `:181`, the absence re-derived at `capture.head` and never from a later tree.

- ✅ `scripts/recordings.json:182-186` carries the one added row naming `research/raw/m078-ds-story-inputs.json`, suite `scripts/ds-story-inputs.test.mjs` and arm `M078_CAPTURE=1`, beside all earlier rows in the 192-line manifest (sha256 `bc9dc3c492aba2c93a5226688c6e2380379fce08db92a350856fc57da313324e`); `scripts/gate-integrity.test.mjs:6310-6312` carries the `SUITE_DIFF_REASONS` row for the new suite appended after its last block; `node --test scripts/recordings-manifest.test.mjs` passes at review head 6b91019e (11 tests, 11 pass, 0 fail).

## Intent coverage
