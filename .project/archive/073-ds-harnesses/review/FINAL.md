# Final Review — M073 ds-harnesses

<!-- Every command below was run in the review-final verify sidecar checked out at
     the reviewed head, against the tree it contains: `node scripts/ensure-sidecar-deps.mjs`
     bridged the dependencies, `npx nx run angular-ai-devtools:build-extension` built the
     panel (initial total 603.71 kB, the 520kb warning and 1mb error kept), then the two
     harness suites `npx nx run angular-ai-devtools:test --include=**/panel-shell.harness.spec.ts
     --include=**/answer-block.harness.spec.ts` (2 files, 10 tests, all passed), then the full
     app run `npx nx run angular-ai-devtools:test` (43 files, 469 tests, 0 fail). The sidecar
     carried no other uncommitted change: `git status` in it is empty after the build. The
     project Verify evidence is .project/build/verify-ledger.jsonl's entry at
     1d38bc73e575485b1b3755affe8d22806857b7ad (exit 0: app 43 files/469 tests, node suites 2487,
     skills 60, user-scope 320, held-out corpus 22 suites/22 passed/85 tests in 17m 5s — 3,421
     tests, 0 fail) and the ship path's own prepare-final entry at this reviewed head
     (971843d209c80072a1ecc06f4d7dc2a6e1fcba52, same chain, exit 0, run in the project-verify
     sidecar checked out at this head; the state commit between the two rows touches only
     .project/STATE.md). LIMIT STATED ON PURPOSE: every harness reading here is a jsdom/TestBed proof
     inside the panel's own vitest project, which is exactly the instrument the intent names
     (`TestbedHarnessEnvironment` in the app's own run); no browser instance and no Insurance
     Portal page was driven, so nothing here is a browser proof of the extension. The one
     numbered gap, .project/review/final-gap-1.md (Risk: project Verify), passes at the same
     head. The five wave reviews wave-1..wave-5.cycle1.md all carry Wave verdict: pass at this
     head, and the synthesis .project/research/SYNTHESIS.md is written at it. -->

Reviewed HEAD: 971843d209c80072a1ecc06f4d7dc2a6e1fcba52
Overall verdict: pass

## Success criteria

### SC1 — Each of the two claimed harnesses loads through `TestbedHarnessEnvironment` against the surface it claims and drives that surface's rendered output: the shell harness clicks the confirm, toast and copy controls that `app.html:1` mounts and reads the answer and the toast message the DOM renders, and the answer-block harness writes an answer into a mounted `app-answer` and reads the paragraph it renders. Each harness resolves its subject from the mount the tree ships rather than from a selector it invented, and a mutant that points either harness at the other's surface reddens naming the harness, the surface it was pointed at, and the surface it claims.

- **Verdict**: met
- **Surface**: panel
- **Check**: the plan's panel walkthrough, driven at the reviewed head in the review-final sidecar as the panel's own test project mounts it — `npx nx run angular-ai-devtools:build-extension` built the panel, then the two harness suites `npx nx run angular-ai-devtools:test --include=**/panel-shell.harness.spec.ts --include=**/answer-block.harness.spec.ts` walked the walkthrough's items 1 to 4 through `TestbedHarnessEnvironment.loader(fixture)` inside the app's own nx/vitest run (walkthrough step 4's mutant is the E1 wrong-surface test inside that same suite), then the full app run `npx nx run angular-ai-devtools:test` over every `**/*.spec.ts` the project includes. This is a jsdom/TestBed proof, not a browser proof: no browser instance and no Insurance Portal page was in scope, per the intent's own limit, and the suites state that limit in their own header text
- **Observed**: the shell harness loaded through the loader for a fixture mounting `PanelShellComponent`, its host is the declared mount `section.panel-shell` read from `PANEL_HARNESSES` rather than an invented selector (`apps/angular-ai-devtools/src/app/panel-shell.harness.ts:19-29`, `:37`), and driving it read rendered output — the toast control's message ("Panel shell controls are ready"), the copy control's toast only after the awaited answer landed ("Copied to the clipboard"; a synchronous pre-click read would redden, E4), the cannot-tell toast word, and the confirm answer true and false through both dialog answers. The answer-block harness wrote an answer into a mounted `app-answer` through the host's input binding and read the paragraph it renders (text and class), reported an empty answer as a named absence naming the mount, the selector examined and the element count, and the E1 mutant pointed each harness at the other's mount and reddened naming the harness, the pointed-at surface and the claimed surface (three names machine-checked by `namedWrongSurfaceFailure`, `apps/angular-ai-devtools/src/app/answer-block.harness.spec.ts:165-247`, `:256-277`). The two harness suites closed 2 files, 10 tests, 0 fail, and the full app run closed 43 files, 469 tests, 0 fail. The record discipline of N2 holds on this surface's evidence: the T001 measurement behind the mount readings (`research/raw/m073-harness-measurement.json`) is written only by its own armed writer under `M073_CAPTURE=1` and re-derived by every default run, and the recording manifest's reverse derivation polices that row
- **Reference**: apps/angular-ai-devtools/src/app/panel-shell.harness.spec.ts:67-227, apps/angular-ai-devtools/src/app/answer-block.harness.spec.ts:79-247, apps/angular-ai-devtools/src/app/panel-harnesses.ts:25-38, research/raw/m073-harness-measurement.json (groups `loader`, `shell`, `answerBlock`), .project/build/verify-T002.log:87-103, .project/build/verify-T003.log:26 and :90-92, .project/build/verify-T005.log:5835-5842 (43 files, 469 tests, 0 fail), .project/review/final-gap-1.md (Risk: project Verify, Gap verdict: pass)
- **Finding**: none
- **Fix direction**: none

### SC2 — No harness claims HAR-3 or HAR-4, and the declaration carries exactly HAR-1 and HAR-2. The absence is bounded three ways: the search space is the one declaration together with every `@angular/cdk/testing` import under `apps/`, the check reads both sides, and the absent result is a declaration naming two harnesses and two claims with no import under `apps/` that no row names. A mutant that adds a HAR-3 or HAR-4 claim reddens naming the claim and the harness that made it, and a mutant that adds a harness no row declares reddens naming the file.

- **Verdict**: met
- **Check**: `node --test scripts/panel-harness-claims.test.mjs` at the reviewed head (its bound reading and its in-memory mutants applied through the real checker), with the T003 verify log holding the same suite's green run and the printed search space
- **Observed**: the guard's own reading states the search space it examined — the declaration plus 144 files under `apps/`, 5 files importing the CDK harness family, 0 undeclared-harness refusals — and the absent result is a named reading: the declaration carries exactly two harnesses, `PanelShellHarness` with HAR-1 and `AnswerBlockHarness` with HAR-2, and no import under `apps/` is unnamed. The mutants bite: a HAR-3 claim added to the declaration reddens naming the claim and the row, an undeclared harness file under `apps/` reddens naming the file, and the mutant applied through the real checker reddens the same way (9 guard tests, 0 fail in `.project/build/verify-T003.log:108-117`). The scope-out is the intent's own: M023's four held-out fixture suites remain green in the project verify (`.project/build/verify-T005.log:5859-5862`), and the M023 precedent N4 carries verbatim — no ambiguity case was made resolvable and no action was observed by reading component state, because the two harnesses here have no ambiguous host and every reading comes from the rendered element inside the declared mount (`apps/angular-ai-devtools/src/app/answer-block.harness.ts:8-15`)
- **Reference**: scripts/panel-harness-claims.test.mjs, apps/angular-ai-devtools/src/app/panel-harnesses.ts:9-12 (the scope-out comment naming HAR-3 and HAR-4 as M023's), .project/build/verify-T003.log:105-117 (the search space, the reading and the three mutants), .project/build/verify-T005.log:5859-5862 (M023's held-out suites still green), research/raw/m073-verdict-claims.json (group `ruling`: required 0 driver rows, reasons naming why a page reading would be the wrong instrument)
- **Finding**: none
- **Fix direction**: none

### SC3 — The harness list is one declaration, read by the suite rather than restated: one source constant naming each harness, the component it drives and the HAR claim it carries, with every other reader — the suite, the documents — reading that constant. A mutant that duplicates the declaration — a second constant, a second table, or the suite spelling the two claims itself — reddens naming both copies, and a declaration carrying zero harnesses reddens naming the emptiness rather than passing as agreement.

- **Verdict**: met
- **Check**: `node --test scripts/panel-harness-declaration.test.mjs` at the reviewed head (the one-declaration guard and its duplicate and emptied mutants), with `node --test scripts/m073-verdict-claims.test.mjs` reading the same declaration through the census suite and re-deriving `research/raw/m073-verdict-claims.json` on every run
- **Observed**: the constant is declared once at `apps/angular-ai-devtools/src/app/panel-harnesses.ts:25-38` — two rows, each naming the harness class, the component it drives, the mount the tree ships and the HAR claim — and every reader resolves from it: both harness classes find their mount and claim in `PANEL_HARNESSES` (`panel-shell.harness.ts:21-29`, `answer-block.harness.ts:24-33`), both specs read their claim from it rather than spelling the id (`panel-shell.harness.spec.ts:24-31`, `answer-block.harness.spec.ts:24-41`), and the guard refuses a spec or script that spells both claim ids as its own literals. The mutants bite: the duplicate-declaration mutant reddens naming both copies and the emptied-declaration mutant reddens naming the emptiness instead of walking a list of nothing (8 guard tests, 0 fail in `.project/build/verify-T002.log:104-120`, re-run green at T004's verify). N7's pinned-suite rule is discharged in the same tasks: every suite the milestone added or touched is declared in the task that changed it and owes `SUITE_DIFF_REASONS` its row, which `plan-lint`'s `pinned-file` gate and the gate census enforce — the T004 census suite closed 16 tests, 0 fail (`.project/build/verify-T004.log:45-52`) and the census record is idempotent, sha256 bc82cd550760a991d6bd414d464f5d1dc01cfd07e813a199b13fbac4a42854e8 before and after a second armed run (`.project/build/verify-T004.log:1-8`)
- **Reference**: apps/angular-ai-devtools/src/app/panel-harnesses.ts:25-38, scripts/panel-harness-declaration.test.mjs, .project/build/verify-T002.log:104-120 (the guard and its two mutants), .project/build/verify-T004.log:1-13 and :36-41 (the census idempotence and its mutants), research/raw/m073-verdict-claims.json (3 claims, 8 edge claims, edges E7/E8 held by scripts/panel-harness-declaration.test.mjs)
- **Finding**: none
- **Fix direction**: none
