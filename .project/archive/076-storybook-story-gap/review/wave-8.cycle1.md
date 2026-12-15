# Review — wave 8, cycle 1

Cycle: 1
Depth: full
Wave verdict: pass
Tasks reviewed: 1
Reviewed HEAD: 0fa18250ebba2eabd3b8668f96f176311acd8182

## T008 — Re-derive the stability record and run the project verify: pass

- ✅ `M056_CAPTURE=1 node --test scripts/gate-stability-record.test.mjs && node scripts/ensure-sidecar-deps.mjs && npx nx run angular-ai-devtools:build-extension && npm run check && npm test && git checkout -- extension/panel/index.html && npx prettier --check research/raw/m056-gate-stability.json research/raw/m076-verdict-claims.json scripts/gate-stability-record.test.mjs scripts/m076-verdict-claims.test.mjs` passed at a8b76edb (verify ledger)

- ✅ The full project verify line `node scripts/ensure-sidecar-deps.mjs && npx nx run angular-ai-devtools:build-extension && npm run check && npm test` exited 0 at head a8b76edb (verify ledger pass, output in `.project/build/verify-T008.log`): the node `--test` stage 2712 tests, 2712 pass, 0 fail, 0 skipped, 0 todo; `test:app` 43 files and 478 tests passed; `test:held-out` 22 suites, 22 passed, 85 tests, 85 passed; `npm run check` green including `gate:fix-record` (0 findings, 7 mentions) and `format:check`; the rebuild reported bundle 603.74 kB at the declared ceiling and `extension/panel/index.html` was restored with `git checkout -- extension/panel/index.html` showing no diff because the rebuild reproduced the committed bytes.

- ✅ `research/raw/m056-gate-stability.json` was re-derived at head a8b76edb by `M056_CAPTURE=1 node --test scripts/gate-stability-record.test.mjs`: 6567 bytes sha256 `306c59e6654450a51ef8339170088e2e1b415bd80862fc522148dc295b09d0d4`, its `archive.detail.plainRun` carries milestone `M076` with 7 mentions at `research/raw/m056-gate-stability.json:28-35`, its recorded stage head is `5290d939497448823ca0f5d1ce5c1d777805ddb8` (`:87`), a second armed run moved no byte and the unarmed run passes at review head 0fa18250 (8 tests, 8 pass, 0 fail).

- ✅ `research/raw/m076-verdict-claims.json` was re-captured at head a8b76edb through its own armed writer `M076_CAPTURE=1 node --test scripts/m076-verdict-claims.test.mjs`, moving `capture.head` only (`research/raw/m076-verdict-claims.json:143`), and lands at 121637 bytes sha256 `16d1c086f5303fda7de6496b7e3aa84999d683f48ffba797d75d7c49dee35f76`; `node --test scripts/m076-verdict-claims.test.mjs` passes unarmed at review head 0fa18250 (16 tests, 16 pass, 0 fail) with bytes unchanged. The stale fixture count was re-derived through its own armed writer to `measured.storyGap.matches` 268 (`research/raw/m076-story-gap-inputs.json:102-111`; record 3823 bytes sha256 `c2b74133799bcac888fb9779b73f0f9e34c5a5c8ddac4eeef3f3b5bf1ee978e4`) and the AC6 pin was restored to an exactly-once presence check without touching the order of `scripts/gate-integrity.test.mjs`.

- ✅ Targeted suites re-run at review head 0fa18250 and green: `node --test scripts/story-gap.test.mjs` 42/42, `node --test scripts/story-gap-mutants.test.mjs` 32/32, `node --test scripts/story-gap-inputs.test.mjs` 12/12, `node --test scripts/m076-verdict-claims.test.mjs` 16/16, `node --test scripts/recordings-manifest.test.mjs` 7/7, `node --experimental-strip-types --test scripts/panel-routes.test.mjs` 4/4, `node --test scripts/copy-check.test.mjs scripts/panel-copy.test.mjs` 45/45, `node --experimental-strip-types --test scripts/gate-integrity.test.mjs` 40/40, `node --test scripts/teardown-leak.test.mjs` 18/18, `node --experimental-strip-types --test scripts/teardown-leak-shapes.test.mjs` 13/13, `node --test scripts/tutor-record-shapes.test.mjs` 19/19 and `npx nx run angular-ai-devtools:test --skip-nx-cache` 43 files / 478 tests. No suite, assertion, tolerance, timeout, budget or pin was widened, no dependency installed and no product source changed.

## Intent coverage
