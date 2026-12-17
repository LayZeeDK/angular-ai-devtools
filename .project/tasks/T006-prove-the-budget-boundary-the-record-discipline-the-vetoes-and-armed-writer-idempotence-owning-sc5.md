---
id: T006
title: Prove the budget boundary, the record discipline, the vetoes and armed-writer idempotence, owning SC5
wave: 6
status: done
deps: [T005]
agent: build_T006
base: be51e5b097da06960bdc415fde84d1dd8afdf7e6
worktree: null
task_branch: null
files:
  - scripts/trigger-payoff-unchanged.test.mjs
  - scripts/gate-integrity.test.mjs
  - scripts/trigger-payoff-readers.mjs
  - scripts/panel-bundle-budget.test.mjs
  - extension/trigger-payoff.js
  - scripts/capability-guidance-inputs.test.mjs
  - scripts/defer-payload-cannot-tell.test.mjs
  - scripts/defer-payload-cost-inputs.test.mjs
  - scripts/defer-payload-cost.test.mjs
  - scripts/defer-payload-pane.test.mjs
  - scripts/defer-payload-record-shape.test.mjs
  - scripts/defer-payload-unchanged.test.mjs
  - scripts/ds-panel-unchanged.test.mjs
  - scripts/ds-story-inputs.test.mjs
  - scripts/ds-story-mutants.test.mjs
  - scripts/prompt-capability-guide.test.mjs
  - apps/angular-ai-devtools/src/app/panel-demo.spec.ts
  - scripts/showcase-panel-unchanged.test.mjs
  - scripts/ds-story-variants.test.mjs
  - scripts/ds-tokens.test.mjs
  - scripts/gate-integrity-default-tasks.test.mjs
  - scripts/head-record.test.mjs
  - scripts/image-budget.test.mjs
  - scripts/prompt-capability.test.mjs
  - scripts/m081-verdict-claims.test.mjs
  - scripts/showcase-stories-inputs.test.mjs
  - scripts/recordings-manifest.test.mjs
  - scripts/copy-check.test.mjs
  - scripts/m067-verdict-claims.test.mjs
  - scripts/m068-verdict-claims.test.mjs
  - scripts/m069-verdict-claims.test.mjs
  - scripts/m075-verdict-claims.test.mjs
  - scripts/m076-verdict-claims.test.mjs
  - scripts/m078-verdict-claims.test.mjs
  - scripts/m079-verdict-claims.test.mjs
  - scripts/m080-verdict-claims.test.mjs
  - scripts/navigation-blocking.test.mjs
  - scripts/chunk-failure-claims.test.mjs
  - scripts/guard-verdict-claims.test.mjs
  - scripts/m072-verdict-claims.test.mjs
  - scripts/m073-verdict-claims.test.mjs
  - scripts/m074-verdict-claims.test.mjs
  - scripts/m077-verdict-claims.test.mjs
  - scripts/nx-config-policy.test.mjs
  - scripts/outlet-verdict-claims.test.mjs
  - scripts/panel-styles.test.mjs
  - scripts/prompt-capability-unchanged.test.mjs
  - scripts/story-explain-inputs.test.mjs
  - scripts/story-explain-mutants.test.mjs
  - scripts/story-gap-inputs.test.mjs
  - scripts/story-gap-mutants.test.mjs
  - scripts/storybook-mutants.test.mjs
  - scripts/token-baseline.test.mjs
  - scripts/tutor-answer.test.mjs
  - scripts/tutor-record-shapes.test.mjs
  - apps/angular-ai-devtools/src/app/story-explain.component.spec.ts
  - scripts/story-gap.test.mjs
  - scripts/guard-record-shapes.test.mjs
  - scripts/outlet-record-shapes.test.mjs
  - scripts/teardown-leak-shapes.test.mjs
  - scripts/tutor-signals-shapes.test.mjs
  - scripts/story-explain.test.mjs
  - scripts/teardown-leak.test.mjs
  - scripts/trigger-payoff-inputs.test.mjs
  - scripts/trigger-payoff-record-shape.test.mjs
---

# T006 — Prove the budget boundary, the record discipline, the vetoes and armed-writer idempotence, owning SC5

## Context

Everything else the milestone touches must stay true (INTENT SC5, C5, N10, N11): the initial-bundle
budget keeps `EXPECTED_INITIAL_BUDGET` `520kb`/`1mb` and `PRE_MILESTONE_INITIAL_KB` 535.44 kB with
the new eager surface-name bytes declared in `MILESTONE_BUDGET_MOVE` at its measured ceiling rather
than a raised ceiling; every suite this milestone adds or changes carries its `SUITE_DIFF_REASONS`
row in `scripts/gate-integrity.test.mjs`; every record it writes or re-derives — the baseline inputs
record, the trigger-payoff record, the verdict-claims census, the re-derived surface record and the
staled fixture, shape and stability records — is declared in the recordings manifest with its own
armed writer, never hand-edited and re-derived in dependency order; no dependency is installed, no
fixture under `spikes/ng222-ssr` or `spikes/ng222-app` is modified, no `chrome.*` mock, manifest
entry or message type is added, the four pinned explainer sources stay unchanged and their pins keep
reddening, and no code generation or Tier 2 opt-in is added (INTENT C5, C6, N10).

The baseline this proof compares against is the head-pinned measurement record
research/raw/m082-trigger-payoff-inputs.json T001 published (read at its own `capture.head`), the
budget constants are parsed from `scripts/panel-bundle-budget.test.mjs` (which T005 moved to declare
M082), and the join is `extension/trigger-payoff.js` T002 landed. T007's census record and its
manifest row land after this task, so the manifest enumeration reads the rows on disk at each run:
this task's own E18 test names every armed writer the manifest declares for this milestone's records
plus the copy-check surface records, so it covers the census writer once T008 lands its row without
editing this suite. The DevTools panel is not driven and no assertion here claims it (N12).

## Approach

- Write `scripts/trigger-payoff-unchanged.test.mjs` as the SC5 proof over committed text through
  the pure readers of `scripts/trigger-payoff-readers.mjs`, reading the baseline record at its
  `capture.head` (through `git show` of that head) and the working tree's committed files; write no
  file except the temporary copies a mutant needs, build nothing and start no browser or panel drive.
- Prove the budget boundary (E15): read `EXPECTED_INITIAL_BUDGET`, `PRE_MILESTONE_INITIAL_KB` and
  `MILESTONE_BUDGET_MOVE` from `scripts/panel-bundle-budget.test.mjs`; assert the budget stays
  `520kb`/`1mb` and the baseline stays 535.44, `MILESTONE_BUDGET_MOVE.milestone` is `M082`,
  `costKb` is at least the M081 move 75.97 with M082's measured share stated in the `reason`, the
  reason carries the measured byte total and the eager file evidence, and the computed ceiling
  `(baseline + costKb).toFixed(2)` holds that measured byte total while one byte over the ceiling
  fails; a mutant raising the ceiling, editing the baseline or omitting the measured share reddens
  naming the byte or the value it moved.
- Prove the record discipline (E16): the recordings manifest carries a row with a writer suite and
  an armed `M0NN_CAPTURE=1` token for every record this milestone writes or re-derives — the
  baseline inputs record, the trigger-payoff record, the verdict-claims census when its row is
  present, the re-derived surface record and the staled fixture, shape and stability records — every
  such row's suite exists and reads its own arm, no baseline row from `capture.head` is dropped or
  changed, and every new suite this milestone adds that exists on disk carries a `SUITE_DIFF_REASONS`
  row appended after the last earlier block; a mutant adding a suite without its row, dropping a
  manifest row or hand-editing a record's capture block reddens naming the suite or record.
- Prove the vetoes (E17): compare the working tree's hashes for the four pinned explainer sources,
  `spikes/ng222-ssr`, `spikes/ng222-app`, `extension/manifest.json`, the extension runtime files and
  the package manifests' dependency and devDependency name sets against the baseline record, assert
  no manifest entry, message type, `chrome.*` mock, content script, code generator or Tier 2 opt-in
  token was added, assert the four held-out pins in
  `tests/held-out/fixture-explainers-unchanged.test.mjs` still name those sources and still redden
  when an in-memory copy is doctored, and assert `apps/angular-ai-devtools-extension-e2e/src/devtools-limit.ts`
  keeps the no-panel-drive reading; a mutant changing a fixture, explainer, dependency, mock,
  manifest entry or message type reddens naming the file, token or dependency.
- Prove held-out E18: enumerate the armed writers from the recordings manifest — every row whose
  recording names an m082 record (the baseline inputs record, the trigger-payoff record and,
  once T008 lands its row, the verdict-claims census) plus the rows for the copy-check surface
  records — and for each hold the record's bytes before, run its armed command twice and its unarmed
  check once, asserting the record is byte-identical by sha256 after each run, the second armed run
  writes nothing and the default run writes nothing; prove the rule bites with a writer mutant
  applied to an in-memory copy of the writer's text that writes on the second armed run or on the
  default run, which reddens naming the record and the run. No test title, assertion or annotation
  claims a browser drove the panel, the fixture was served or built, or a live capture was taken
  (N12).
- Carry every mutant in an in-memory or temporary copy that is removed afterwards, refuse every
  empty or comment-only search space by name, and have the suite's last test prove every real file
  it read byte-identical by sha256 (the armed writers write nothing at this head, which the test
  asserts).
- Append `scripts/trigger-payoff-unchanged.test.mjs`'s `SUITE_DIFF_REASONS` row to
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

1. `scripts/trigger-payoff-unchanged.test.mjs` proves the budget boundary:
   `EXPECTED_INITIAL_BUDGET` stays `520kb`/`1mb`, `PRE_MILESTONE_INITIAL_KB` stays 535.44,
   `MILESTONE_BUDGET_MOVE` names `M082` with its measured share and measured byte total and eager
   file evidence in its reason, and the computed ceiling holds the measured total while one byte over
   fails; a mutant raising the ceiling, editing the baseline or omitting the measured share reddens
   naming the byte or the value it moved (E15).
2. SC5 is held including held-out E18: the recordings manifest carries a row with a writer suite and
   an armed token for every record this milestone writes or re-derives, no baseline row from
   `capture.head` is dropped or changed, and every new suite on disk carries a `SUITE_DIFF_REASONS`
   row appended after the last earlier block; a mutant adding a suite without its row, dropping a
   manifest row or hand-editing a record's capture block reddens naming the suite or record (E16).
3. The vetoes hold: no dependency, fixture edit, `chrome.*` mock, manifest entry, message type,
   content script, code generator or Tier 2 opt-in is added, and the four pinned explainer sources,
   the two fixture trees, the extension manifest and runtime files and the package dependency sets
   hash to the baseline the measurement record carries; a mutant changing a fixture, explainer,
   dependency, mock, manifest entry or message type reddens naming the file, token or dependency
   (E17).
4. The held-out E18 test is named and passes: re-running each armed writer the manifest declares for
   this milestone's records beside the copy-check surface records twice and then unarmed leaves every
   record byte-identical by sha256 with no write on the second armed run and no write on the default
   run; a mutant writer that writes on the second armed run or on the default run reddens naming the
   record and the run.
5. The four held-out explainer pins in
   `tests/held-out/fixture-explainers-unchanged.test.mjs` still name the four sources and still
   redden when an in-memory copy is doctored, and the no-panel-drive reading in
   `apps/angular-ai-devtools-extension-e2e/src/devtools-limit.ts` is unchanged; a mutant title,
   assertion or annotation claiming the panel was driven, the fixture served or a live capture taken
   reddens naming the suite and the claim (N12).
6. Every mutant is applied to an in-memory or temporary copy that is removed afterwards, every empty
   or comment-only search space is refused by name, the suite imports the pure readers of
   `scripts/trigger-payoff-readers.mjs`, and its last test proves every real file it read
   byte-identical by sha256.
7. No record, product source, fixture, dependency or configuration file is edited by this task; a
   defect the suite finds is reported naming the file and field, never patched here.
8. `scripts/gate-integrity.test.mjs` carries a `SUITE_DIFF_REASONS` row for
   `scripts/trigger-payoff-unchanged.test.mjs` appended after its last block so no cited line above
   moves; the Verify runs the suite, `npm run check` and ends with `npx prettier --check` on every
   touched file; the Log records the budget readings, the manifest and gate readings, the E18 runs
   and that no record or product source was changed, and the placeholder Log line names no path.

## Verify

```bash
node --test scripts/trigger-payoff-unchanged.test.mjs && npm run check && npx prettier --check scripts/trigger-payoff-unchanged.test.mjs scripts/gate-integrity.test.mjs
```

## Log

- pending — sliced by the planner at M082's plan gate. This Log records the budget constants and measured byte evidence read, the manifest and gate rows read, the armed-writer idempotence runs of the held-out E18, the vetoes checked and that no record or product source was changed.
- 2026-12-17: task reset to pending — plan-files named head-pinned research/raw/m081-verdict-claims.json (capture.head b334115bb2094b0797307cd6dac5faca87f1a6ec, captured at M081, capture contract not pinned by T006): declaring its reader suite scripts/trigger-payoff-inputs.test.mjs instead of the record
- 2026-12-17: task reset to pending — plan-files named head-pinned research/raw/m082-trigger-payoff-inputs.json (capture.head bcab982ab0aa17c5a61c0c7c61dfbe21f4981ec2, captured at M082 T001, capture contract not pinned by T006): declaring its reader suite scripts/trigger-payoff-record-shape.test.mjs instead of the record
- 2026-12-17: landed T006 (SC5). Added the SC5 proof `scripts/trigger-payoff-unchanged.test.mjs` (20 tests, 3,558 lines, 133,492 B, sha256 d9f48d259a07b46f61c4d5ce4254c4067d9991129115b6f7de9816670e5c244b) over committed text through the pure readers of `scripts/trigger-payoff-readers.mjs`, reading the baseline record `research/raw/m082-trigger-payoff-inputs.json` at its own capture.head bcab982ab0aa17c5a61c0c7c61dfbe21f4981ec2 through git ls-tree and git cat-file, building nothing and driving no browser or panel. E15 budget readings from `scripts/panel-bundle-budget.test.mjs` (35,971 B, sha256 f0156f9bb47af426a1b914a98a5b5b2d4df86261b51a95d145698599b5aab6cc): EXPECTED_INITIAL_BUDGET stays 520kb/1mb, PRE_MILESTONE_INITIAL_KB stays 535.44 kB, MILESTONE_BUDGET_MOVE names M082 with its measured 0.02 kB eager share over the 75.97 kB M081 move at costKb 75.99 and the derived ceiling 611.43 kB (611,430 B), the reason stating the measured 611,424 B (611.42 kB) total and the eager file evidence main.js grew 18 B (162,354 B to 162,372 B), so the ceiling holds the measured total with 6 B of slack while one byte over at 611,431 B fails naming the byte and the ceiling; the four E15 mutants, a raised costKb of 76.99, an edited baseline of 545.44, an omitted measured share and a widened warning of 600kb, each redden naming the value they moved.
- 2026-12-17: T006 E16 manifest and gate readings. `scripts/recordings.json` (7,088 B, sha256 cc79abf9af31e675364deea6bd2e21fd3ac162cb83d1e521df59fa53cd7a87bf) carries 47 rows: the 45 rows the baseline record carries from capture.head unchanged in order and content, the appended `research/raw/m082-trigger-payoff-inputs.json` and `research/raw/m082-trigger-payoff-record.json` both armed M082_CAPTURE=1, and the verdict-claims census row `research/raw/m082-verdict-claims.json` read off the manifest at each run so the census writer is covered once T008 lands its row without editing this suite. Every record this milestone writes or re-derives carries a row whose writer suite exists on disk and reads its own M0NN_CAPTURE=1 arm: the baseline inputs record, the trigger-payoff record, the re-derived surface record `research/raw/m061-surface.json`, the copy-check surface-copy record `research/raw/m048-surface-copy.json`, and the staled gate-shape `research/raw/m044-gate-shapes.json`, stability `research/raw/m056-gate-stability.json`, record-shape `research/raw/m059-record-shapes.json` and `research/raw/m055-record-shapes.json` and fixture `research/raw/m076-story-gap-inputs.json`, `research/raw/m077-story-explain-inputs.json` and `research/raw/m078-ds-story-inputs.json`. `scripts/gate-integrity.test.mjs` (516,482 B, sha256 f6045db5abd78acead86ce62f67b7ec98d84748592e38ac2b3093f3fcafc3a65) carries 161 SUITE_DIFF_REASONS rows over the 155 baseline rows unchanged, the anchor still line 3594, and this suite row appended after the last earlier block at index 160 following `scripts/trigger-payoff-pane.test.mjs` at 159, so no cited line above moved; all six M082-header suites carry a non-empty row.
- 2026-12-17: T006 E17 vetoes and N12. Hash-identical to the baseline at capture.head: the four pinned explainer sources `apps/angular-ai-devtools/src/app/n1-update-cause.component.ts`, `apps/angular-ai-devtools/src/app/n2-signal-provenance.component.ts`, `apps/angular-ai-devtools/src/app/n3-di-doctor.component.ts` and `apps/angular-ai-devtools/src/app/error-explainer.component.ts`, the two fixture trees spikes/ng222-ssr (7db0d1b35915fcff34d8bc42ceafaa28ef1beabe, 29 files) and spikes/ng222-app (f91dafbfaf01d24f000cbb3230405ac95d772713, 53 files), the extension manifest `extension/manifest.json` with 10 entries and 3 content_scripts, the 57 baseline extension runtime files, 7 RELAYED_TYPES and 12 message types, the package dependency sets of 9 dependencies and 23 devDependencies matching the lock root, `apps/angular-ai-devtools/src/app/page-reads.ts` with the no-page-request reading, and `apps/angular-ai-devtools-extension-e2e/src/devtools-limit.ts` with the no-panel-drive line pair at lines 8-9 (sha256 653b006a08f970323de874ee9e1e6a7bc3a27282d7e3105654c9550c55aa2f3f). `extension/trigger-payoff.js` (18,292 B, sha256 3da9500e385c684a5254224057b84fcb3e4bb01a73d9dbbf56628e20f58e33ce) is the one added extension runtime file; the held-out pin suite `tests/held-out/fixture-explainers-unchanged.test.mjs` still names the four sources and still reddens on an in-memory doctored hash; no chrome member or mock, message send or listener, content script, manifest entry, message type, dependency, code generator or Tier 2 opt-in token is added. N12: 108 test titles over the 6 M082-header suites scanned for claim patterns and 30 joined claim needles scanned, a pair behind a negation cue read as the prohibition it states, none claimed; mutant titles and annotations redden naming the suite and the claim.
- 2026-12-17: T006 held-out E18 armed-writer idempotence runs and the red proofs. Each writer the manifest declares for this milestone records beside both copy-check surface records was run twice armed and once unarmed as its own node process, every record byte-identical by sha256 after each run and written by none of them: `research/raw/m082-trigger-payoff-inputs.json` (35,043 B, sha256 5834b3a42c79692563582d5fdb65ad09c0f85b9e21831fcb2e36fcbdab081b6c, M082_CAPTURE=1 via `scripts/trigger-payoff-inputs.test.mjs`, 20/20/19 passing tests), `research/raw/m082-trigger-payoff-record.json` (3,053 B, sha256 82f4d2b07003d21870bbdd3a26efc736d4cf64684ee0f031990691645d31900a, M082_CAPTURE=1 via `scripts/trigger-payoff.test.mjs`, 29/29/28), `research/raw/m048-surface-copy.json` (279,376 B, sha256 41f462bfdfd602df38f02a2d08f0a547ae305fed9643f6133f72ed37f3e9b047, M048_CAPTURE=1 via `scripts/copy-check.test.mjs`, 34/34/33) and `research/raw/m061-surface.json` (71,472 B, sha256 91c886d9ccf12867981aaf8eb45698863247e609ccc52e6366934d52cca2e0da, M061_CAPTURE=1 via `scripts/copy-check.test.mjs`, 34/34/33); the writer mutants read all 4 writer texts from in-memory copies, and removing the write-only-when-moved guard or pinning the armed flag true reddens naming the record, the second armed run and the default run. A runner defect was found and handled here: a nested node --test handed the runner NODE_TEST_CONTEXT skips its files and still exits 0, so the child writer runs have that variable removed and their passing test count read back and required above zero. Red proofs with byte-identical restore: costKb 76.99 in `scripts/panel-bundle-budget.test.mjs` reddened `scripts/trigger-payoff-unchanged.test.mjs` 17 of 20 tests and `scripts/trigger-payoff-pane.test.mjs` 1 of 10, restored sha256 f0156f9bb47af426a1b914a98a5b5b2d4df86261b51a95d145698599b5aab6cc unchanged; unmasking maskStringLiterals in `scripts/trigger-payoff-readers.mjs` reddened all six M082 suites, restored sha256 36d0a8f2ee5c1db7c52ceb203d04eee24889a7f0d958b70bfb61257e71a5c71f unchanged. No record, product source, fixture, dependency or configuration file was changed by this task, no dependency was installed, no record was hand-edited, and `extension/panel/index.html` was neither rebuilt nor touched since no build was run. Known pre-existing red outside this task: `scripts/gate-integrity.test.mjs` fails on the stale `research/raw/m044-gate-shapes.json` its own armed writer re-derives, owned by T010, and `npm run check` passes without it. Every mutant is applied to an in-memory copy, every empty or comment-only search space is refused by name, and the last test proves all 376 real files the suite read byte-identical by sha256 at the end.
- T006 landed paths: `scripts/trigger-payoff-unchanged.test.mjs`, `scripts/gate-integrity.test.mjs` — the two files this task changes; every other declared path, among them `scripts/trigger-payoff-readers.mjs`, `scripts/panel-bundle-budget.test.mjs`, `extension/trigger-payoff.js`, `scripts/trigger-payoff-inputs.test.mjs` and `scripts/trigger-payoff-record-shape.test.mjs` (the two reader suites this task declared in place of the head-pinned records research/raw/m081-verdict-claims.json and research/raw/m082-trigger-payoff-inputs.json whose capture.head is not this landing head), was read from this tree and left byte-identical.
- Landed paths: `scripts/trigger-payoff-unchanged.test.mjs`, `scripts/gate-integrity.test.mjs`, `scripts/trigger-payoff-readers.mjs`, `scripts/panel-bundle-budget.test.mjs`, `extension/trigger-payoff.js`, `scripts/capability-guidance-inputs.test.mjs`, `scripts/defer-payload-cannot-tell.test.mjs`, `scripts/defer-payload-cost-inputs.test.mjs`, `scripts/defer-payload-cost.test.mjs`, `scripts/defer-payload-pane.test.mjs`, `scripts/defer-payload-record-shape.test.mjs`, `scripts/defer-payload-unchanged.test.mjs`, `scripts/ds-panel-unchanged.test.mjs`, `scripts/ds-story-inputs.test.mjs`, `scripts/ds-story-mutants.test.mjs`, `scripts/prompt-capability-guide.test.mjs`, `apps/angular-ai-devtools/src/app/panel-demo.spec.ts`, `scripts/showcase-panel-unchanged.test.mjs`, `scripts/ds-story-variants.test.mjs`, `scripts/ds-tokens.test.mjs`, `scripts/gate-integrity-default-tasks.test.mjs`, `scripts/head-record.test.mjs`, `scripts/image-budget.test.mjs`, `scripts/prompt-capability.test.mjs`, `scripts/m081-verdict-claims.test.mjs`, `scripts/showcase-stories-inputs.test.mjs`, `scripts/recordings-manifest.test.mjs`, `scripts/copy-check.test.mjs`, `scripts/m067-verdict-claims.test.mjs`, `scripts/m068-verdict-claims.test.mjs`, `scripts/m069-verdict-claims.test.mjs`, `scripts/m075-verdict-claims.test.mjs`, `scripts/m076-verdict-claims.test.mjs`, `scripts/m078-verdict-claims.test.mjs`, `scripts/m079-verdict-claims.test.mjs`, `scripts/m080-verdict-claims.test.mjs`, `scripts/navigation-blocking.test.mjs`, `scripts/chunk-failure-claims.test.mjs`, `scripts/guard-verdict-claims.test.mjs`, `scripts/m072-verdict-claims.test.mjs`, `scripts/m073-verdict-claims.test.mjs`, `scripts/m074-verdict-claims.test.mjs`, `scripts/m077-verdict-claims.test.mjs`, `scripts/nx-config-policy.test.mjs`, `scripts/outlet-verdict-claims.test.mjs`, `scripts/panel-styles.test.mjs`, `scripts/prompt-capability-unchanged.test.mjs`, `scripts/story-explain-inputs.test.mjs`, `scripts/story-explain-mutants.test.mjs`, `scripts/story-gap-inputs.test.mjs`, `scripts/story-gap-mutants.test.mjs`, `scripts/storybook-mutants.test.mjs`, `scripts/token-baseline.test.mjs`, `scripts/tutor-answer.test.mjs`, `scripts/tutor-record-shapes.test.mjs`, `apps/angular-ai-devtools/src/app/story-explain.component.spec.ts`, `scripts/story-gap.test.mjs`, `scripts/guard-record-shapes.test.mjs`, `scripts/outlet-record-shapes.test.mjs`, `scripts/teardown-leak-shapes.test.mjs`, `scripts/tutor-signals-shapes.test.mjs`, `scripts/story-explain.test.mjs`, `scripts/teardown-leak.test.mjs`, `scripts/trigger-payoff-inputs.test.mjs`, `scripts/trigger-payoff-record-shape.test.mjs` — each is read from this tree, ready.
