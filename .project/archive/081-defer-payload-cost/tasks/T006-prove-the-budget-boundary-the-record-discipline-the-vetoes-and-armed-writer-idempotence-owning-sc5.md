---
id: T006
title: Prove the budget boundary, the record discipline, the vetoes and armed-writer idempotence, owning SC5
wave: 6
status: done
deps: [T005]
agent: build_T006
base: 0bc99e7b0c77859081329bc3199c5d571d131ab7
worktree: null
task_branch: null
files:
  - scripts/defer-payload-unchanged.test.mjs
  - scripts/gate-integrity.test.mjs
  - scripts/defer-payload-readers.mjs
  - scripts/panel-bundle-budget.test.mjs
  - extension/defer-payload-cost.js
  - scripts/capability-guidance-inputs.test.mjs
  - scripts/ds-panel-unchanged.test.mjs
  - scripts/ds-story-inputs.test.mjs
  - scripts/ds-story-mutants.test.mjs
  - scripts/ds-story-variants.test.mjs
  - scripts/prompt-capability-guide.test.mjs
  - scripts/showcase-stories-inputs.test.mjs
  - scripts/showcase-panel-unchanged.test.mjs
  - scripts/ds-tokens.test.mjs
  - scripts/gate-integrity-default-tasks.test.mjs
  - scripts/head-record.test.mjs
  - scripts/image-budget.test.mjs
  - scripts/m069-verdict-claims.test.mjs
  - scripts/prompt-capability.test.mjs
  - scripts/m068-verdict-claims.test.mjs
  - scripts/m078-verdict-claims.test.mjs
  - scripts/m079-verdict-claims.test.mjs
  - scripts/m080-verdict-claims.test.mjs
  - scripts/nx-config-policy.test.mjs
  - scripts/recordings-manifest.test.mjs
  - scripts/copy-check.test.mjs
  - scripts/outlet-verdict-claims.test.mjs
  - scripts/panel-styles.test.mjs
  - scripts/prompt-capability-unchanged.test.mjs
  - scripts/story-explain-inputs.test.mjs
  - apps/angular-ai-devtools/src/app/story-explain.component.spec.ts
  - scripts/story-explain-mutants.test.mjs
  - scripts/guard-verdict-claims.test.mjs
  - scripts/m067-verdict-claims.test.mjs
  - scripts/m077-verdict-claims.test.mjs
  - scripts/navigation-blocking.test.mjs
  - scripts/story-gap-inputs.test.mjs
  - scripts/story-explain.test.mjs
  - apps/angular-ai-devtools/src/app/panel-demo.spec.ts
  - scripts/m076-verdict-claims.test.mjs
  - scripts/story-gap-mutants.test.mjs
  - scripts/story-gap.test.mjs
  - scripts/chunk-failure-claims.test.mjs
  - scripts/m072-verdict-claims.test.mjs
  - scripts/m073-verdict-claims.test.mjs
  - scripts/m074-verdict-claims.test.mjs
  - scripts/m075-verdict-claims.test.mjs
  - scripts/storybook-mutants.test.mjs
  - scripts/token-baseline.test.mjs
  - scripts/tutor-answer.test.mjs
  - scripts/tutor-record-shapes.test.mjs
  - scripts/guard-record-shapes.test.mjs
  - scripts/outlet-record-shapes.test.mjs
  - scripts/teardown-leak-shapes.test.mjs
  - scripts/tutor-signals-shapes.test.mjs
  - scripts/teardown-leak.test.mjs
  - scripts/defer-payload-cost-inputs.test.mjs
  - scripts/defer-payload-record-shape.test.mjs
---

# T006 — Prove the budget boundary, the record discipline, the vetoes and armed-writer idempotence, owning SC5

## Context

Everything else the milestone touches must stay true (INTENT SC5, C5, C7, N10, N11): the initial-bundle
budget keeps `EXPECTED_INITIAL_BUDGET` `520kb`/`1mb` and `PRE_MILESTONE_INITIAL_KB` 535.44 kB with the
new eager surface-name bytes declared in `MILESTONE_BUDGET_MOVE` at its measured ceiling rather than
a raised ceiling; every suite this milestone adds or changes carries its `SUITE_DIFF_REASONS` row in
`scripts/gate-integrity.test.mjs`; every record it writes or re-derives — the baseline inputs record,
the defer-payload record, the verdict-claims census, the re-derived surface record and the staled
fixture, shape and stability records — is declared in the recordings manifest with its own armed
writer, never hand-edited and re-derived in dependency order; no dependency is installed, no fixture
under `spikes/ng222-ssr` or `spikes/ng222-app` is modified, no `chrome.*` mock, manifest entry or
message type is added, the four pinned explainer sources stay unchanged and their pins keep reddening,
and no code generation or Tier 2 opt-in is added (INTENT C7, C8).

The baseline this proof compares against is the head-pinned measurement record
research/raw/m081-defer-payload-cost-inputs.json T001 published (read at its own `capture.head`),
the budget constants are parsed from `scripts/panel-bundle-budget.test.mjs` (which T005 moved to
declare M081), and the join is `extension/defer-payload-cost.js` T002 landed. T007's census record
and its manifest row land after this task, so the manifest enumeration reads the rows on disk at each
run: this task's own `E22` test names every armed writer the manifest declares for this milestone's
records plus the copy-check surface records, so it covers the census writer once T008 lands its row
without editing this suite. The DevTools panel is not driven and no assertion here claims it.

## Approach

- Write `scripts/defer-payload-unchanged.test.mjs` as the SC5 proof over committed text through the
  pure readers of `scripts/defer-payload-readers.mjs`, reading the baseline record at its
  `capture.head` (through `git show`) and the working tree's committed files; write no file except
  the temporary copies a mutant needs, build nothing and start no browser or panel drive.
- Prove the budget boundary (E19): read `EXPECTED_INITIAL_BUDGET`, `PRE_MILESTONE_INITIAL_KB` and
  `MILESTONE_BUDGET_MOVE` from `scripts/panel-bundle-budget.test.mjs`; assert the budget stays
  `520kb`/`1mb` and the baseline stays 535.44, `MILESTONE_BUDGET_MOVE.milestone` is `M081`,
  `costKb` is at least the M079 move 75.95 with M081's measured share stated in the `reason`, the
  reason carries the measured byte total and the eager file evidence, and the computed ceiling
  `(baseline + costKb).toFixed(2)` holds that measured byte total while one byte over the ceiling
  fails; a mutant raising the ceiling, editing the baseline or omitting the measured share reddens
  naming the byte or the value it moved.
- Prove the record discipline (E20): the recordings manifest carries a row with a writer suite and an
  armed `M0NN_CAPTURE=1` token for every record this milestone writes or re-derives — the baseline
  inputs record, the defer-payload record, the verdict-claims census when its row is present, the
  re-derived surface record and the staled fixture, shape and stability records — every such row's
  suite exists and reads its own arm, no baseline row from `capture.head` is dropped or changed, and
  every new suite this milestone adds that exists on disk carries a `SUITE_DIFF_REASONS` row appended
  after the last earlier block; a mutant adding a suite without its row, dropping a manifest row or
  hand-editing a record's capture block reddens naming the suite or record.
- Prove the vetoes (E21): compare the working tree's hashes for the four pinned explainer sources,
  `spikes/ng222-ssr`, `spikes/ng222-app`, `extension/manifest.json`, the extension runtime files and
  the package manifests' dependency and devDependency name sets against the baseline record, assert no
  manifest entry, message type, `chrome.*` mock, content script, code generator or Tier 2 opt-in token
  was added, assert the four held-out pins in `tests/held-out/fixture-explainers-unchanged.test.mjs`
  still name those sources and still redden when an in-memory copy is doctored, and assert
  `apps/angular-ai-devtools/src/app/page-reads.ts` and
  `apps/angular-ai-devtools-extension-e2e/src/devtools-limit.ts` keep the no-page-request and
  no-panel-drive readings; a mutant changing a fixture, explainer, dependency, mock, manifest entry or
  message type reddens naming the file, token or dependency.
- Prove held-out E22: enumerate the armed writers from the recordings manifest — every row whose
  recording is under `research/raw/m081-` (the baseline inputs record, the defer-payload record and,
  once T008 lands its row, the verdict-claims census) plus the rows for the copy-check surface records
  — and for each hold the record's bytes before, run its armed command twice and its unarmed check
  once, asserting the record is byte-identical by sha256 after each run, the second armed run writes
  nothing and the default run writes nothing; prove the rule bites with a writer mutant applied to an
  in-memory copy of the writer's text that writes on the second armed run or on the default run, which
  reddens naming the record and the run. No test title, assertion or annotation claims a browser drove
  the panel, the fixture was served or built, or a live capture was taken (N12).
- Carry every mutant in an in-memory or temporary copy that is removed afterwards, refuse every
  empty or comment-only search space by name, and have the suite's last test prove every real file it
  read byte-identical by sha256 (the armed writers write nothing at this head, which the test
  asserts).
- Append `scripts/defer-payload-unchanged.test.mjs`'s `SUITE_DIFF_REASONS` row to
  `scripts/gate-integrity.test.mjs` after its last block so no cited line above moves. Touch no
  record, product source, fixture, dependency or configuration file; do not edit the join, the pane
  or any record.

- Every suite the pinned-file closure names on a file this task changes is declared here and re-run
  where its assertion moves, so a landing cannot red a suite it did not declare; no earlier assertion
  is weakened and no expected count is loosened.

## Interface contract

None

## Intent coverage

- SC5

## Acceptance criteria

1. `scripts/defer-payload-unchanged.test.mjs` proves the budget boundary: `EXPECTED_INITIAL_BUDGET`
   stays `520kb`/`1mb`, `PRE_MILESTONE_INITIAL_KB` stays 535.44, `MILESTONE_BUDGET_MOVE` names `M081`
   with its measured share and measured byte total and eager file evidence in its reason, and the
   computed ceiling holds the measured total while one byte over fails; a mutant raising the ceiling,
   editing the baseline or omitting the measured share reddens naming the byte or the value it moved
   (E19).
2. SC5 is held: the recordings manifest carries a row with a writer suite and an armed token for every
   record this milestone writes or re-derives, no baseline row from `capture.head` is dropped or
   changed, and every new suite on disk carries a `SUITE_DIFF_REASONS` row appended after the last
   earlier block; a mutant adding a suite without its row, dropping a manifest row or hand-editing a
   record's capture block reddens naming the suite or record (E20).
3. The vetoes hold: no dependency, fixture edit, `chrome.*` mock, manifest entry, message type,
   content script, code generator or Tier 2 opt-in is added, and the four pinned explainer sources,
   the two fixture trees, the extension manifest and runtime files and the package dependency sets
   hash to the baseline the measurement record carries; a mutant changing a fixture, explainer,
   dependency, mock, manifest entry or message type reddens naming the file, token or dependency
   (E21).
4. The held-out E22 test is named and passes: re-running each armed writer the manifest declares for
   this milestone's records beside the copy-check surface records twice and then unarmed leaves every
   record byte-identical by sha256 with no write on the second armed run and no write on the default
   run; a mutant writer that writes on the second armed run or on the default run reddens naming the
   record and the run.
5. The four held-out explainer pins in `tests/held-out/fixture-explainers-unchanged.test.mjs` still
   name the four sources and still redden when an in-memory copy is doctored, and the no-page-request
   and no-panel-drive readings in `apps/angular-ai-devtools/src/app/page-reads.ts` and
   `apps/angular-ai-devtools-extension-e2e/src/devtools-limit.ts` are unchanged; a mutant title,
   assertion or annotation claiming the panel was driven, the fixture served or a live capture taken
   reddens naming the suite and the claim (N12).
6. Every mutant is applied to an in-memory or temporary copy that is removed afterwards, every empty
   or comment-only search space is refused by name, the suite imports the pure readers of
   `scripts/defer-payload-readers.mjs`, and its last test proves every real file it read byte-identical
   by sha256.
7. No record, product source, fixture, dependency or configuration file is edited by this task; a
   defect the suite finds is reported naming the file and field, never patched here.
8. `scripts/gate-integrity.test.mjs` carries a `SUITE_DIFF_REASONS` row for
   `scripts/defer-payload-unchanged.test.mjs` appended after its last block so no cited line above
   moves; the Verify runs the suite, `npm run check` and ends with `npx prettier --check` on every
   touched file; the Log records the budget readings, the manifest and gate readings, the E22 runs and
   that no record or product source was changed, and the placeholder Log line names no path.

## Verify

```bash
node --test scripts/defer-payload-unchanged.test.mjs && npm run check && npx prettier --check scripts/defer-payload-unchanged.test.mjs scripts/gate-integrity.test.mjs
```

## Log

- pending — sliced by the planner at M081's plan gate. This Log records the budget constants and measured byte evidence read, the manifest and gate rows read, the armed-writer idempotence runs of the held-out E22, the vetoes checked and that no record or product source was changed.
- 2026-12-17: task reset to pending — plan-files named head-pinned research/raw/m080-verdict-claims.json (M080 capture, not T006 to re-derive); declare its reader suite scripts/defer-payload-cost-inputs.test.mjs instead
- 2026-12-17: task reset to pending — plan-files named head-pinned research/raw/m081-defer-payload-cost-inputs.json (M081 capture, not T006 to re-derive); declare its reader suite scripts/defer-payload-record-shape.test.mjs instead
- Landed `scripts/defer-payload-unchanged.test.mjs` as SC5's proof over committed text through the pure readers of `scripts/defer-payload-readers.mjs` (`maskStringLiterals`, `readBudgetConstants`, `readGateReasons`, `readHeldOutPins`, `readManifestRows` and `readPackageSnapshot`), reading the baseline measurement record `research/raw/m081-defer-payload-cost-inputs.json` at its own `capture.head` 425fb5d27b887eca6555d4cab4dab485221882fa through read-only `git ls-tree` and `git cat-file`, writing no file, building nothing and starting no browser, Storybook server or DevTools panel — 19 tests, 19 pass, 0 fail (0 suites: top-level `test` cases).
- E19 budget readings: `scripts/panel-bundle-budget.test.mjs` keeps `EXPECTED_INITIAL_BUDGET` 520kb/1mb, `PRE_MILESTONE_INITIAL_KB` 535.44 kB and `MILESTONE_BUDGET_MOVE` naming M081 at `costKb` 75.97 over the M079 move `{ milestone: 'M079', costKb: 75.95, ceilingKb: 611.39 }` the baseline record carries; M081's measured eager share is 0.02 kB, the measured total 611,406 B (611.41 kB), the eager `main.js` grew 20 B (162,334 B → 162,354 B), the derived ceiling (535.44 + 75.97).toFixed(2) is 611.41 kB (611,410 B) with 4 B of slack while one byte over the ceiling fails; mutants raising `costKb` to 76.97, editing the baseline to 545.44 and omitting the measured share each redden naming the value moved.
- E20 manifest and gate readings: `scripts/recordings.json` carries 44 rows with the 42 baseline rows from `capture.head` unchanged in order and the two appended rows `research/raw/m081-defer-payload-cost-inputs.json` (`scripts/defer-payload-cost-inputs.test.mjs`, M081_CAPTURE=1) and `research/raw/m081-defer-payload-record.json` (`scripts/defer-payload-cost.test.mjs`, M081_CAPTURE=1), the verdict-claims census row absent at this head; the eleven records this milestone writes or re-derives each carry a writer suite and an armed M0NN_CAPTURE=1 token whose suite exists and reads its own arm; `scripts/gate-integrity.test.mjs` carries 154 SUITE_DIFF_REASONS rows (24 literal) with the 148 baseline rows unchanged and the `scripts/defer-payload-unchanged.test.mjs` row appended at row 153 after `scripts/defer-payload-pane.test.mjs` at row 152, every M081 suite's row present and non-empty; mutants adding a suite without its row, dropping the manifest row for `research/raw/m081-defer-payload-record.json`, changing the `research/raw/m044-gate-shapes.json` baseline row and hand-editing the baseline record capture block each redden naming the suite or record.
- E21 vetoes checked: the four pinned explainer sources, the two fixture trees `spikes/ng222-ssr` (7db0d1b35915fcff34d8bc42ceafaa28ef1beabe, 29 files) and `spikes/ng222-app` (f91dafbfaf01d24f000cbb3230405ac95d772713, 53 files), the extension manifest and 56 baseline runtime files, `extension/defer-payload-cost.js` as the only added extension runtime file, the package dependency (9) and devDependency (23) name sets, `apps/angular-ai-devtools/src/app/page-reads.ts` and `apps/angular-ai-devtools-extension-e2e/src/devtools-limit.ts` (lines 8-9) all hash to the baseline; the extension reading keeps 10 manifest entries, 3 content_scripts declarations, 7 RELAYED_TYPES and 12 message types; the four held-out pins in `tests/held-out/fixture-explainers-unchanged.test.mjs` still name those sources and redden on a doctored in-memory copy; no chrome member or mock, message send or listener, content script, code generator or Tier 2 opt-in token appears in the 8 milestone sources scanned; mutants changing a fixture, explainer source, dependency, extension runtime file, manifest entry, content script, message type, chrome member, chrome mock, code generator or Tier 2 token each redden naming the file, token or dependency.
- Held-out E22 armed-writer runs: each of the four rows the manifest declares for this milestone's records beside the copy-check surface records was run armed twice and unarmed once — `research/raw/m048-surface-copy.json` (279,376 B, sha256 41f462bfdfd602df38f02a2d08f0a547ae305fed9643f6133f72ed37f3e9b047, `scripts/copy-check.test.mjs` M048_CAPTURE=1), `research/raw/m061-surface.json` (68,976 B, sha256 46f651a8b06657b897c8575587d09ae15635975381cc8a25eb7ba94192835f7e, `scripts/copy-check.test.mjs` M061_CAPTURE=1), `research/raw/m081-defer-payload-cost-inputs.json` (30,982 B, sha256 5f0bdde1fc13149c670cb646ce8ecbeef601e194604acdeee1be12783a5fcb7f, `scripts/defer-payload-cost-inputs.test.mjs` M081_CAPTURE=1) and `research/raw/m081-defer-payload-record.json` (3,542 B, sha256 86a985bd4298e5705e734c5a0790a6b3d6be4cc5694844369ae42b42fd10164b, `scripts/defer-payload-cost.test.mjs` M081_CAPTURE=1) — every record byte-identical by sha256 after each run with wrote [false, false, false] (no write on the second armed run and none on the default run); in-memory writer mutants removing the write-only-when-moved guard and pinning the armed flag true redden naming each record, the second armed run and the default run.
- `scripts/defer-payload-cost-inputs.test.mjs` was amended only where this landing moved its assertion: its working gate row count moved from `capture.head` + 5 to + 6 and it now names the `scripts/defer-payload-unchanged.test.mjs` row T006 appended; no earlier assertion was weakened and no expected count was loosened.
- Mutant proof on real files with byte-identical restores: raising `costKb` to 76.97 in `scripts/panel-bundle-budget.test.mjs` reddened the suite naming 76.97 against the 0.02 kB share, restored sha256 10ec1f91093fb055ea2ea44519f6116e41990feafac08929a2ca3e83f040d161 before and after; removing the appended row block from `scripts/gate-integrity.test.mjs` reddened the suite naming `scripts/defer-payload-unchanged.test.mjs` and SUITE_DIFF_REASONS, restored sha256 3c08d7448fe9e57bd942da210b172fc8c82e8ba4691e5711e02751f6ebe5cb61 before and after.
- No record, product source, fixture, dependency or configuration file was changed: only `scripts/defer-payload-unchanged.test.mjs`, `scripts/gate-integrity.test.mjs` (row appended at the end, moving no cited line above it) and `scripts/defer-payload-cost-inputs.test.mjs` (the moved working gate row count) are edited; the task file was reset twice by plan-files for the head-pinned records and declares their reader suites `scripts/defer-payload-cost-inputs.test.mjs` and `scripts/defer-payload-record-shape.test.mjs` as the Log bullets above record; no suite title, assertion or annotation claims a driven panel, a served or built fixture or a live capture; the read-only seal proves 367 real files byte-identical by sha256; every empty or comment-only search space is refused by name; determinism holds.
- Landed paths: `scripts/defer-payload-unchanged.test.mjs`, `scripts/gate-integrity.test.mjs`, `scripts/defer-payload-cost-inputs.test.mjs` — each is in this tree, ready.
