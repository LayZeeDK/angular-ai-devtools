---
id: T006
title: Prove the budget boundary, the record discipline, the vetoes and armed-writer idempotence, owning SC5
wave: 6
status: pending
deps: [T005]
agent: null
base: null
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
