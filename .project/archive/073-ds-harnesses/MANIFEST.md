# Archive — 073-ds-harnesses

Milestone: ds-harnesses
Shipped: 2026-12-15
Final verdict: all criteria met; project verify passed
Waves: 5  Tasks: 5 done / 5 total  Review cycles used: 1/1/1/1/1
Carried forward: 47 DOCS-AUDIT ruling(s)

## Success criteria at ship

| Criterion | Verdict | Evidence |
|-----------|---------|----------|
| Each of the two claimed harnesses loads through `TestbedHarnessEnvironment` against the surface it claims and drives that surface's rendered output: the shell harness clicks the confirm, toast and copy controls that `app.html:1` mounts and reads the answer and the toast message the DOM renders, and the answer-block harness writes an answer into a mounted `app-answer` and reads the paragraph it renders. Each harness resolves its subject from the mount the tree ships rather than from a selector it invented, and a mutant that points either harness at the other's surface reddens naming the harness, the surface it was pointed at, and the surface it claims. | met | apps/angular-ai-devtools/src/app/panel-shell.harness.spec.ts:67-227, apps/angular-ai-devtools/src/app/answer-block.harness.spec.ts:79-247, apps/angular-ai-devtools/src/app/panel-harnesses.ts:25-38, research/raw/m073-harness-measurement.json (groups `loader`, `shell`, `answerBlock`), .project/build/verify-T002.log:87-103, .project/build/verify-T003.log:26 and :90-92, .project/build/verify-T005.log:5835-5842 (43 files, 469 tests, 0 fail), .project/review/final-gap-1.md (Risk: project Verify, Gap verdict: pass) |
| No harness claims HAR-3 or HAR-4, and the declaration carries exactly HAR-1 and HAR-2. The absence is bounded three ways: the search space is the one declaration together with every `@angular/cdk/testing` import under `apps/`, the check reads both sides, and the absent result is a declaration naming two harnesses and two claims with no import under `apps/` that no row names. A mutant that adds a HAR-3 or HAR-4 claim reddens naming the claim and the harness that made it, and a mutant that adds a harness no row declares reddens naming the file. | met | scripts/panel-harness-claims.test.mjs, apps/angular-ai-devtools/src/app/panel-harnesses.ts:9-12 (the scope-out comment naming HAR-3 and HAR-4 as M023's), .project/build/verify-T003.log:105-117 (the search space, the reading and the three mutants), .project/build/verify-T005.log:5859-5862 (M023's held-out suites still green), research/raw/m073-verdict-claims.json (group `ruling`: required 0 driver rows, reasons naming why a page reading would be the wrong instrument) |
| The harness list is one declaration, read by the suite rather than restated: one source constant naming each harness, the component it drives and the HAR claim it carries, with every other reader — the suite, the documents — reading that constant. A mutant that duplicates the declaration — a second constant, a second table, or the suite spelling the two claims itself — reddens naming both copies, and a declaration carrying zero harnesses reddens naming the emptiness rather than passing as agreement. | met | apps/angular-ai-devtools/src/app/panel-harnesses.ts:25-38, scripts/panel-harness-declaration.test.mjs, .project/build/verify-T002.log:104-120 (the guard and its two mutants), .project/build/verify-T004.log:1-13 and :36-41 (the census idempotence and its mutants), research/raw/m073-verdict-claims.json (3 claims, 8 edge claims, edges E7/E8 held by scripts/panel-harness-declaration.test.mjs) |

## Contents

- build/verify-T001.log
- build/verify-T002.log
- build/verify-T003.log
- build/verify-T004.log
- build/verify-T005.log
- build/verify-ledger.jsonl
- intent/INTENT.md
- plan/PLAN.md
- research/DOCS-AUDIT.md
- research/INSPECT-DELTA.md
- research/SYNTHESIS.md
- review/FINAL.md
- review/final-gap-1.md
- review/wave-1.cycle1.md
- review/wave-2.cycle1.md
- review/wave-3.cycle1.md
- review/wave-4.cycle1.md
- review/wave-5.cycle1.md
- tasks/T001-measure-the-harness-loader-in-the-app-test-run-and-the-two-surfaces-mounts.md
- tasks/T002-declare-the-two-harnesses-and-land-the-shell-harness-that-drives-its-rendered-output.md
- tasks/T003-land-the-answer-block-harness-and-bound-the-two-claims.md
- tasks/T004-add-the-declaration-mutants-and-write-this-milestones-claims-census.md
- tasks/T005-re-derive-the-two-gate-records-then-run-the-project-verify.md

## Notes

- none
