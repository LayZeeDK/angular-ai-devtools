---
id: T008
title: Re-derive the stability record and run the project verify
wave: 7
status: done
deps: [T007]
agent: build_T008
base: 593fcf7fb5ef12784af6243dcd6f521891008a42
worktree: null
task_branch: null
files:
  - apps/angular-ai-devtools/src/app/panel-demo.spec.ts
  - extension/panel/index.html
  - research/raw/m056-gate-stability.json
  - research/raw/m059-record-shapes.json
  - research/raw/m074-verdict-claims.json
  - scripts/chunk-failure-claims.test.mjs
  - scripts/copy-check.test.mjs
  - scripts/ds-tokens.test.mjs
  - scripts/gate-integrity-default-tasks.test.mjs
  - scripts/gate-integrity.test.mjs
  - scripts/gate-stability-record.test.mjs
  - scripts/guard-record-shapes.test.mjs
  - scripts/guard-verdict-claims.test.mjs
  - scripts/head-record.test.mjs
  - scripts/locale-correctness-shapes.test.mjs
  - scripts/m067-verdict-claims.test.mjs
  - scripts/m068-verdict-claims.test.mjs
  - scripts/m069-verdict-claims.test.mjs
  - scripts/m072-verdict-claims.test.mjs
  - scripts/m073-verdict-claims.test.mjs
  - scripts/navigation-blocking.test.mjs
  - scripts/outlet-record-shapes.test.mjs
  - scripts/outlet-verdict-claims.test.mjs
  - scripts/recordings-manifest.test.mjs
  - scripts/teardown-leak-shapes.test.mjs
  - scripts/teardown-leak.test.mjs
  - scripts/token-baseline.test.mjs
  - scripts/tutor-answer.test.mjs
  - scripts/tutor-record-shapes.test.mjs
  - scripts/tutor-signals-shapes.test.mjs
  - research/raw/m074-extension-probe.json
  - apps/angular-ai-devtools-extension-e2e/src/extension-proof.spec.ts
  - apps/angular-ai-devtools-extension-e2e/src/extension.spec.ts
  - scripts/extension-playwright-assertions.test.mjs
  - scripts/m074-verdict-claims.test.mjs
  - research/raw/m044-gate-shapes.json
---

# T008 — Re-derive the stability record and run the project verify

## Context

`research/raw/m056-gate-stability.json` is the last record this milestone stales. It is written by
`M056_CAPTURE=1 node --test scripts/gate-stability-record.test.mjs`, records three spawned stage
runs — `npm run gate:fix-record`, `node --test scripts/gate-integrity.test.mjs` and the
predecessor check — with the counts and summaries this head produces, and pins the head it was
measured at rather than HEAD (its `capture.reading` states the two stage runs are held to
`capture.head` rather than HEAD, so the commit that carries the record cannot move the range it
pins). Every suite-changing task landed before this one: T006 added the census suite and moved the
claim-list counts, T007 re-derived `m044-gate-shapes.json` and `m059-record-shapes.json`; this task
changes no suite. It writes its Log first, then re-derives the stability record, then runs the
project verify.

`research/raw/m074-verdict-claims.json` is declared here because the project verify's `npm test`
opens it: `scripts/overlay-verdict-claims.test.mjs` and `scripts/guard-verdict-claims.test.mjs`
resolve the bound milestone's claim list and fail on a missing record, and `lars-gsd plan-lint`
refuses a task that runs the project verify without declaring the verdict-claims record. Its
`capture.reading` holds its head to `capture.head` rather than HEAD, so landing this declaration
does not require re-capturing it; its unarmed check (`node --test scripts/m074-verdict-claims.test.mjs`)
must pass at this head and is run before the project verify.

`extension/panel/index.html` is tracked build output that no task owns and `build-extension`
rewrites on every run. The project verify line rebuilds the panel first; after the verify the file
is restored with `git checkout -- extension/panel/index.html` and the Log says so. It is not
committed as a product change: this milestone changes no panel source and the build reproduces the
committed bytes; if the rebuild genuinely changed it, the Log states the reason and the change is
declared here, but the expected reading is a restore.

## Approach

1. Write this task's Log entry first with the claims it will make (the stability record re-derived,
   the claims record's unarmed check green at this head, the project verify exit code, the panel
   restore decision). The stability record reads the tree and the task Logs; a Log written after the
   capture would leave it stale.
2. Confirm `node --test scripts/m074-verdict-claims.test.mjs` is green at this head unarmed and that
   `research/raw/m074-verdict-claims.json` is exactly what the census suite derives; do not edit the
   record here (N3, N7).
3. `M056_CAPTURE=1 node --test scripts/gate-stability-record.test.mjs`, twice: the first armed run
   re-derives `research/raw/m056-gate-stability.json` at this head, the second must move no byte, and
   the unarmed run of the same suite must be green. The record's `capture.head` is this landing's
   head and its three stage summaries are the stages this head prints. The pinned closure also
   declares `research/raw/m059-record-shapes.json`, which is tracked-head, so re-derive it at this
   head with its own armed command (`M059_CAPTURE=1 node --experimental-strip-types --test scripts/teardown-leak-shapes.test.mjs`)
   before the stability record; neither record is hand-edited (N3).
4. Run the project verify exactly as the plan's `Project verify:` line states it:
   `node scripts/ensure-sidecar-deps.mjs && npx nx run angular-ai-devtools:build-extension && npm run check && npm test`.
   It runs in a fresh tree with dependency bridging first, builds the extension before anything
   measures it, then `npm run check` and `npm test` (which includes the held-out corpus).
5. Restore `extension/panel/index.html` with `git checkout -- extension/panel/index.html` after the
   project verify (the rebuild reproduces the committed bytes because no panel source changes) and
   say so in the Log; commit it only if the build genuinely changed it, which would be stated with
   the reason and the diff.
6. Nothing is weakened to reach the green: no suite, tolerance, timeout, budget or pin is widened,
   no record is hand-edited, no dependency is installed, and no product source under
   `apps/angular-ai-devtools/src` or `extension/` is changed. The project verify is the last task
   of the plan (N7).

## Interface contract

None

## Intent coverage

- None

## Acceptance criteria

1. `research/raw/m056-gate-stability.json` is re-derived at this head by
   `M056_CAPTURE=1 node --test scripts/gate-stability-record.test.mjs` after this task's Log is
   written; a second armed run moves no byte; an unarmed run is green; its three stage runs and
   counts are the ones this head produces and its recorded head is this landing's base head.
   `research/raw/m059-record-shapes.json` is re-derived at this head by its own armed command and its
   `capture.head` is this landing's base head; no record is hand-edited (N3).
2. `node --test scripts/m074-verdict-claims.test.mjs` is green unarmed at this head (the declared
   claims record is exactly what the census derives and its bytes do not move in this task); the
   record is declared beside the project verify because `npm test` reads it.
3. The project verify `node scripts/ensure-sidecar-deps.mjs && npx nx run angular-ai-devtools:build-extension && npm run check && npm test`
   exits 0 at this head, with the held-out corpus among the suites it runs and no suite, tolerance,
   budget or pin weakened to get there.
4. `extension/panel/index.html` is restored with `git checkout -- extension/panel/index.html` after
   the rebuild (the build reproduces the committed bytes; the file is not committed) or, if the
   rebuild genuinely changed it, that is stated with the reason in the Log; the Log states which.
5. The Log records the stability record's before/after byte count and sha256, the recorded head, the
   claims-check reading, the project verify's exit status and tail, and that the panel entry was
   restored; no product source and no dependency changed.
6. No suite is changed in this task and the project verify runs after every suite-changing task
   (N7); the Verify runs the armed stability capture, the declared project verify line, the restore,
   and `npx prettier --check` on every touched file.

## Verify

```bash
M056_CAPTURE=1 M059_CAPTURE=1 node --test --test-concurrency=1 scripts/teardown-leak-shapes.test.mjs scripts/gate-stability-record.test.mjs && node scripts/ensure-sidecar-deps.mjs && npx nx run angular-ai-devtools:build-extension && npm run check && npm test && git checkout -- extension/panel/index.html && npx prettier --check research/raw/m056-gate-stability.json research/raw/m059-record-shapes.json research/raw/m074-verdict-claims.json scripts/gate-stability-record.test.mjs scripts/m074-verdict-claims.test.mjs
```

Heavy: yes

## Log

- pending — sliced by the planner at M074's plan gate. This Log is written before the stability capture and states the record's before/after byte count and sha256, the recorded head, the claims record's unarmed check, the project verify's exit code and output tail, and whether `extension/panel/index.html` was restored with `git checkout -- extension/panel/index.html` or committed with its reason.
- 2026-12-15 — build — T008 is the last work of the build: it re-derives the stability record and runs the project verify, at base head 566b6a2f8d1ed7b2b7fd76d31cdcd2a9cc2a6f78. This Log entry is written first, before any capture, because `research/raw/m056-gate-stability.json` reads the tree and the task Logs. `research/raw/m059-record-shapes.json` is re-derived first at this head through its own armed writer `M059_CAPTURE=1 node --experimental-strip-types --test scripts/teardown-leak-shapes.test.mjs` (before: 59302 bytes, sha256 e85c7cb417e261380583f62730f87325c0ad4cf4f917bfe84b6ccfa8c7836a97). `research/raw/m056-gate-stability.json` is then re-derived through its own armed writer `M056_CAPTURE=1 node --test scripts/gate-stability-record.test.mjs` (before: 6567 bytes, sha256 e0161c906d1ec5afb41bb62af771ca07617e56198ecd1c81e6e6833a62ad8b42), a second armed run moves no byte, and the unarmed run of both suites is green. `node --test scripts/m074-verdict-claims.test.mjs` runs unarmed at this head and is green, and `research/raw/m074-verdict-claims.json` is neither edited nor moved. The project verify line the task states runs literally and is expected to exit 0 with no suite, tolerance, budget or pin widened and no dependency installed. `extension/panel/index.html` is restored with `git checkout -- extension/panel/index.html` after the rebuild because this milestone changes no panel source and the build reproduces the committed bytes, and it is not committed. After values, counts, the recorded head, the project verify exit code and output tail are recorded below once measured.
- 2026-12-15: task reset to pending — plan-files closure: they read extension/panel/index.html and the probe record the milestone now writes
- 2026-12-15: task reset to pending — plan-files closure: reads extension/panel/index.html and the probe record
- 2026-12-15: task reset to pending — plan-files closure: reads extension/panel/index.html and the probe record
- 2026-12-15: task reset to pending — plan-files closure: reads extension/panel/index.html and the probe record
- 2026-12-15: task reset to pending — plan-files closure: m074-verdict-claims.test.mjs reads extension/panel/index.html
- 2026-12-15 — build — T008 re-derived both records through their own armed writers and then ran the project verify literally; the verify is RED, so nothing is landed and the task stops with this diagnosis. `research/raw/m059-record-shapes.json` (re-derived first, at head 566b6a2f8d1ed7b2b7fd76d31cdcd2a9cc2a6f78): before 59302 bytes sha256 e85c7cb417e261380583f62730f87325c0ad4cf4f917bfe84b6ccfa8c7836a97, after 59302 bytes sha256 474d148b59093de204983d86524ac36f9a3d6859b041e944186428a9c5f8052b (the recorded head moved a90f5381 to 566b6a2f, 14 tests 14 pass 0 fail); the second armed run reported "nothing moved, nothing written" and 59302 bytes / sha256 474d148b59093de204983d86524ac36f9a3d6859b041e944186428a9c5f8052b before and after; the unarmed run 13 tests 13 pass 0 fail with the sha unchanged. `research/raw/m056-gate-stability.json` (re-derived after this Log was written): before 6567 bytes sha256 e0161c906d1ec5afb41bb62af771ca07617e56198ecd1c81e6e6833a62ad8b42, after 6568 bytes sha256 698f005acb92b4d6638fef3c1421c9b9d3557ab108202a8da81f7638156b545e (recorded head 5290d939497448823ca0f5d1ce5c1d777805ddb8 pinned, plainRun milestone M073 to M074 and summary 4 to 18 mention(s), 9 tests 9 pass 0 fail); the second armed run reported "nothing moved, nothing written" and 6568 bytes / sha256 698f005acb92b4d6638fef3c1421c9b9d3557ab108202a8da81f7638156b545e before and after; the unarmed run 8 tests 8 pass 0 fail with the sha unchanged. `node --test scripts/m074-verdict-claims.test.mjs` unarmed is green at this head (16 tests, 16 pass, 0 fail) and `research/raw/m074-verdict-claims.json` did not move (90347 bytes, sha256 2f1fe5032b14edd8bf6270923baf55bed2875d598c7363f984e0244098ccf654). The project verify line ran literally: armed captures 23 tests 23 pass 0 fail; ensure-sidecar-deps and build-extension succeeded (the build reproduced the committed `extension/panel/index.html` bytes); npm run check exit 0 (verification gate (structure): pass; gate-integrity archive-paths pass - 0 finding(s); gate-integrity fix-record pass - 0 finding(s), 18 mention(s); format:check "All matched files use Prettier code style!"); npm test FAILED with exit 1 (tests 2546, pass 2544, fail 2) for two defects in earlier-landed artefacts, with no suite, tolerance or pin widened: (1) scripts/recording-consistency.test.mjs:278 refuses `research/raw/m074-extension-probe.json` (written by T001 through `apps/angular-ai-devtools-extension-e2e/src/extension.spec.ts`): its 10 numeric decodedBytes totals carry no "N bytes" sentence in prose, so the suite's per-file non-vacuity assertion (checked > 0) reddens; (2) `scripts/navigation-blocking.test.mjs:4417` (test at :4391, "refuses a held-out test this checkout does not carry") expects a plan with no seedable table row to refuse, but the M074 plan's Held-out checks section carries an empty three-column table plus the bullet mapping, so replaceFirstHeldOutTest seeds a table row behind the separator, the bullets override it in heldOutChecks, and derivedClaimsFrom returns without the expected refusal (message ''). `extension/panel/index.html` was restored with `git checkout -- extension/panel/index.html` after the rebuild; git status confirms the build reproduced the committed bytes (no change to that file). npx prettier --check on `research/raw/m056-gate-stability.json`, `research/raw/m059-record-shapes.json`, `research/raw/m074-verdict-claims.json`, `scripts/gate-stability-record.test.mjs` and `scripts/m074-verdict-claims.test.mjs` reports "All matched files use Prettier code style!". Because the project verify is red, T008 is NOT landed and remains in-progress: a red project verify is a build blocker.
- 2026-12-15: task reset to pending — T008 did not land: project verify red; build blocked for repair
- 2026-12-15 — build — T008 re-entered after the repair cycle at base head 0b36c95482772df983042cce39178649af52aeb6. This entry is written before any capture because research/raw/m056-gate-stability.json reads the tree and the task Logs. The two defects the failed project verify named are repaired in their declared owners: the extension probe writer now derives a prose summary of its measured byte totals and restores the worker-URL binding the armed writer reads, and the navigation-blocking held-out helper refuses a plan whose bullet mapping overrides a row seeded behind an empty three-column table, naming the held-out section and the unseeded table row. The probe record is re-derived through its own armed writer, twice byte-identical, with the unarmed run writing nothing. research/raw/m059-record-shapes.json is re-derived first at this head through its own armed writer (before: 59302 bytes, sha256 e85c7cb417e261380583f62730f87325c0ad4cf4f917bfe84b6ccfa8c7836a97). research/raw/m056-gate-stability.json is then re-derived through its own armed writer (before: 6567 bytes, sha256 e0161c906d1ec5afb41bb62af771ca07617e56198ecd1c81e6e6833a62ad8b42), a second armed run moves no byte, and the unarmed run of both suites is green. node --test scripts/m074-verdict-claims.test.mjs runs unarmed at this head and is green (16 tests, 16 pass, 0 fail), and research/raw/m074-verdict-claims.json is neither edited nor moved (90347 bytes, sha256 2f1fe5032b14edd8bf6270923baf55bed2875d598c7363f984e0244098ccf654). The project verify line the task states runs literally and is expected to exit 0 with no suite, tolerance, budget or pin widened and no dependency installed. extension/panel/index.html is restored with git checkout -- extension/panel/index.html after the rebuild because this milestone changes no panel source and the build reproduces the committed bytes, and it is not committed. After values, counts, the recorded head, the project verify exit code and output tail are recorded below once measured.
- 2026-12-15: task reset to pending — build repair: re-derive the gate-shape record after the extension probe writer and held-out refusal fixes change two suite diffs
- 2026-12-15 — build — T008 repair landed its work at base head 06d49afb27dbd44c7d47a9318faf2c57c7d74e24. The probe record research/raw/m074-extension-probe.json was re-derived through its own armed writer M074_CAPTURE=1 npx playwright test --config apps/angular-ai-devtools-extension-e2e/playwright.config.mts apps/angular-ai-devtools-extension-e2e/src/extension.spec.ts: before 4813 bytes sha256 fe431b0769c5cd44b695af38edc76705f832a50b3e1be032a9696101790a6d68, after 5246 bytes sha256 71bb73e2b4a128b9002140770f1a245c2df137ab203ab31d6191d4fda63675b5 (capture.head moved e15ab636 to 06d49afb; the writer now derives a prose summary naming main.js 160694 bytes and styles.css 7246 bytes and the ten entry-named asset byte totals, and restores the worker-URL binding the armed run needed; 5 tests 5 pass 0 fail); a second armed run wrote 5246 bytes sha256 71bb73e2b4a128b9002140770f1a245c2df137ab203ab31d6191d4fda63675b5 and the bytes were identical by cmp, and the unarmed run passed 5 tests 5 pass 0 fail with the same 5246 bytes and sha256 and identical bytes by cmp. research/raw/m044-gate-shapes.json was re-derived through its own armed writer M044_CAPTURE=1 node --experimental-strip-types --test scripts/gate-integrity.test.mjs because the two suite fixes move the suiteDiff counts: before 279911 bytes sha256 995b10d59008f5c20585c550e8bd1e3ae7a46317172b81a33cfc165904cbe697, after 279911 bytes sha256 a5316f8ba52af30bc5f2ad7b8588b22725eb219007c08372422596a892dd36ec (extension.spec.ts addedLines 1073 to 1092, navigation-blocking.test.mjs addedLines 2340 to 2352 and addedAssertionLines 129 to 130, total addedAssertionLines 10692 to 10693; 41 tests 41 pass 0 fail); a second armed run produced the same 279911 bytes sha256 a5316f8ba52af30bc5f2ad7b8588b22725eb219007c08372422596a892dd36ec. research/raw/m059-record-shapes.json was re-derived through its own armed writer M059_CAPTURE=1 node --experimental-strip-types --test scripts/teardown-leak-shapes.test.mjs: before 59302 bytes sha256 e85c7cb417e261380583f62730f87325c0ad4cf4f917bfe84b6ccfa8c7836a97, after 59302 bytes sha256 f4268df70fc7f664864646d467c346bae47c0cd13df0f573c484f9b0b7b79cbf (recorded head 06d49afb27dbd44c7d47a9318faf2c57c7d74e24; armed run 14 tests 14 pass 0 fail); the second armed run reported the same 59302 bytes sha256 f4268df70fc7f664864646d467c346bae47c0cd13df0f573c484f9b0b7b79cbf and the bytes were identical by cmp; the unarmed run passed 13 tests 13 pass 0 fail with the same bytes and sha256. research/raw/m056-gate-stability.json was re-derived after this Log was written through its own armed writer M056_CAPTURE=1 node --test scripts/gate-stability-record.test.mjs: before 6567 bytes sha256 e0161c906d1ec5afb41bb62af771ca07617e56198ecd1c81e6e6833a62ad8b42, after 6568 bytes sha256 698f005acb92b4d6638fef3c1421c9b9d3557ab108202a8da81f7638156b545e (capture.head 5290d939497448823ca0f5d1ce5c1d777805ddb8 pinned; plainRun milestone M073 to M074 and summary 4 to 18 mention(s), gate-integrity pass 0 finding(s) 18 mention(s); fixRecord exit 0 3 of 3 watched green; predecessor exit 0 0 finding(s); armed run 9 tests 9 pass 0 fail); the second armed run reported the same 6568 bytes sha256 698f005acb92b4d6638fef3c1421c9b9d3557ab108202a8da81f7638156b545e with identical bytes by cmp; the unarmed run passed 8 tests 8 pass 0 fail with the same bytes and sha256. node --test scripts/m074-verdict-claims.test.mjs was run unarmed at this head and is green 16 tests 16 pass 0 fail, and research/raw/m074-verdict-claims.json did not move at 90347 bytes sha256 2f1fe5032b14edd8bf6270923baf55bed2875d598c7363f984e0244098ccf654. The project verify line was then run literally and exited 0: the armed captures passed 23 tests 23 pass 0 fail; ensure-sidecar-deps and ng build-extension succeeded; npm run check exited 0 with verification gate structure pass, gate-integrity archive-paths pass 0 finding(s), gate-integrity fix-record pass 0 finding(s) 18 mention(s), and format:check All matched files use Prettier code style; npm test passed with 2546 tests 2546 pass 0 fail, run-user-scope-tests 60 tests 60 pass 0 fail, test:skills 320 tests 320 pass 0 fail, test:app 43 test files 469 tests passed, and test:held-out 22 suites 22 passed 0 failed 85 tests 85 passed in 12m 4s; git checkout -- extension/panel/index.html then restored the panel entry after the rebuild, the build reproduced the committed bytes and the file is not committed; and npx prettier --check on research/raw/m056-gate-stability.json, research/raw/m059-record-shapes.json, research/raw/m074-verdict-claims.json, scripts/gate-stability-record.test.mjs and scripts/m074-verdict-claims.test.mjs reported All matched files use Prettier code style. npx prettier --check on every touched file reported All matched files use Prettier code style. The navigation-blocking held-out refusal fix was proven red before green after and the seeded-row branch still passed its control test; the recording-consistency repair was proven by its suite passing 7 tests 7 pass 0 fail after re-derivation. No product source under apps/angular-ai-devtools/src or extension/ was changed, no dependency was installed, and no suite, tolerance, budget or pin was widened.
- 2026-12-15 — build — The first land attempt was refused verbatim with: research/raw/m074-verdict-claims.json: capture.head d3a4ee956fca is not this head 06d49afb27db; the recording claims the tree it was captured at, and this Verify would judge a different one. re-capture it at this head, then land again: M074_CAPTURE=1 node --test scripts/m074-verdict-claims.test.mjs. The declared claims record was therefore re-captured through its own armed writer and not hand-edited: before 90347 bytes sha256 2f1fe5032b14edd8bf6270923baf55bed2875d598c7363f984e0244098ccf654, after 90347 bytes sha256 47ab00926585bc76300fbbb48fc006fd8b8f1ad5760ed136b8dfa6fe50f8c37e (capture.head d3a4ee956fca to 06d49afb27db, capturedAt 2026-12-15T05:11:17.787Z carried; armed run 17 tests 17 pass 0 fail); a second armed run produced the same 90347 bytes sha256 47ab00926585bc76300fbbb48fc006fd8b8f1ad5760ed136b8dfa6fe50f8c37e and the bytes were identical by cmp; the unarmed run passed 16 tests 16 pass 0 fail with the same bytes and sha256. The project verify was green at exit 0 before this re-capture and the claims record's own suite stays green at this head; the other records and values recorded above did not move.
- Landed paths: `apps/angular-ai-devtools/src/app/panel-demo.spec.ts`, `extension/panel/index.html`, `research/raw/m056-gate-stability.json`, `research/raw/m059-record-shapes.json`, `research/raw/m074-verdict-claims.json`, `scripts/chunk-failure-claims.test.mjs`, `scripts/copy-check.test.mjs`, `scripts/ds-tokens.test.mjs`, `scripts/gate-integrity-default-tasks.test.mjs`, `scripts/gate-integrity.test.mjs`, `scripts/gate-stability-record.test.mjs`, `scripts/guard-record-shapes.test.mjs`, `scripts/guard-verdict-claims.test.mjs`, `scripts/head-record.test.mjs`, `scripts/locale-correctness-shapes.test.mjs`, `scripts/m067-verdict-claims.test.mjs`, `scripts/m068-verdict-claims.test.mjs`, `scripts/m069-verdict-claims.test.mjs`, `scripts/m072-verdict-claims.test.mjs`, `scripts/m073-verdict-claims.test.mjs`, `scripts/navigation-blocking.test.mjs`, `scripts/outlet-record-shapes.test.mjs`, `scripts/outlet-verdict-claims.test.mjs`, `scripts/recordings-manifest.test.mjs`, `scripts/teardown-leak-shapes.test.mjs`, `scripts/teardown-leak.test.mjs`, `scripts/token-baseline.test.mjs`, `scripts/tutor-answer.test.mjs`, `scripts/tutor-record-shapes.test.mjs`, `scripts/tutor-signals-shapes.test.mjs`, `research/raw/m074-extension-probe.json`, `apps/angular-ai-devtools-extension-e2e/src/extension-proof.spec.ts`, `apps/angular-ai-devtools-extension-e2e/src/extension.spec.ts`, `scripts/extension-playwright-assertions.test.mjs`, `scripts/m074-verdict-claims.test.mjs`, `research/raw/m044-gate-shapes.json` — each is read from this tree, ready.
