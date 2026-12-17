# Archive — 080-show-1-showcase-stories

Milestone: show-1-showcase-stories
Shipped: 2026-12-17
Final verdict: all criteria met; project verify passed
Waves: 13  Tasks: 13 done / 13 total  Review cycles used: 1/1/1/1/1/1/1/1/1/1/1/1/1
Carried forward: 47 DOCS-AUDIT ruling(s)

## Success criteria at ship

| Criterion | Verdict | Evidence |
|-----------|---------|----------|
| Each of the six measured panel surfaces — `n1-update-cause` (`apps/angular-ai-devtools/src/app/n1-update-cause.component.ts`, selector `app-n1-update-cause`, route `''`), `n2-signal-provenance` (`n2-signal-provenance.component.ts`, `app-n2-signal-provenance`, route `signal-provenance`), `n3-di-doctor` (`n3-di-doctor.component.ts`, `app-n3-di-doctor`, route `di-doctor`), `error-explainer` (`error-explainer.component.ts`, `app-error-explainer`, route `error-explainer`), `interop` (`interop.component.ts`, `app-interop`, route `interop`) and `stale-view` (`stale-view.component.ts`, `app-stale-view`, route `stale-view`), the six explainer surfaces C2 measured — has one showcase story file enumerated from one declaration the suite reads (one row each with the surface name, the component class, the selector, the source path and the story path, the pattern of `DS_COMPONENTS` at `apps/angular-ai-devtools/src/ds/ds-components.ts:27-59`), with no seventh row and no second copy of the row list; the story file exists under the shipped tree as a `.stories.ts` file, imports the shipped component from that row's source path verbatim (never a copy, never a re-declaration, never a neighbouring component), names that component as its default export's `component`, and declares its recorded data (SC2); a mutant that removes one surface's story file, empties or removes the declaration's row, adds a seventh row (a `story-explain` or panel-demo surface row), points a story at a copy or a neighbouring component, or declares a second row list reddens naming the surface, its selector and the file. | met | apps/angular-ai-devtools/src/showcase/showcase-surfaces.ts:20-78`; the six `apps/angular-ai-devtools/src/showcase/*.stories.ts` files; `scripts/showcase-inventory.test.mjs:908-1560`; `research/raw/m080-verdict-claims.json`; `.project/review/wave-2.cycle1.md |
| Each showcase story's declared data is the recorded fact the surface's own suite uses, reported verbatim from the story file's own declaration — measured as the fixture the one six-surface suite drives that surface with (C5): `n1-update-cause` and `n2-signal-provenance` the recorded cycle `cycle()` (`AppCounter`, template node `1`, signal `count`, edge consumer `1` producer `2`, changed node `2`, picker `AppCounter`; `explainer-answer-record.spec.ts:360-382`), `n3-di-doctor` the DI path `diPath()` (`CartComponent`, two injectors, `CartService` provider, `available: true`; `:393-410`), `error-explainer` the captured error `{code: 'NG0100', message: 'expression changed after it was checked', component: 'CartComponent', timestamp: 1}` (`:472-485`), `interop` the graph `{nodes: [{id: 'node-1', label: 'toSignal.source'}], edges: []}` (`:488-496`), `stale-view` the finding `{nodeLabel: 'cart', field: 'total', component: 'CartComponent', pattern: 'direct write in subscribe callback'}` (`:500-510`) and every surface the answer `'The answer the record was taken with.'` (`:166`); the suite reads each story file and the surface's own suite as committed text, reports the story's declared data value for value as exact code points (no trimming, case folding, Unicode normalisation, HTML interpretation or coercion), and requires it to equal the surface's own recorded fact; no fact from another surface, from `panel-demo.ts`'s `FACTS` (which carries no key for any of the six, C5) or invented by the story is accepted; a story with no declared data, an empty data object or a fact no surface suite records reddens naming the story and the missing fact; a mutant that inlines different data in a story's declaration reddens naming both the story and the recorded fact it changed. | met | scripts/showcase-data.test.mjs:1058-2170`; `apps/angular-ai-devtools/src/app/explainer-answer-record.spec.ts:166,360-410,472-510`; the six `apps/angular-ai-devtools/src/showcase/*.stories.ts` files; `apps/angular-ai-devtools/src/app/panel-demo.ts:81`; `research/raw/m080-verdict-claims.json`; `.project/review/wave-3.cycle1.md |
| No showcase story runs in `npm test`, proved by reading the chain as text: `package.json`'s `scripts.test` and every stage it calls (`node --experimental-strip-types --test "scripts/**/*.test.mjs" "extension/**/*.test.mjs" "src/**/*.test.ts" "src/**/*.spec.ts"`, `node scripts/run-user-scope-tests.mjs`, `npm run test:skills`, `npm run test:app`, `npm run test:held-out`) plus the panel app's own test target (`apps/angular-ai-devtools/project.json`, `@angular/build:unit-test`, `include: ["**/*.spec.ts"]`, `exclude: ["**/*.node.test.ts"]`); no stage runs a Storybook test runner (no `test-storybook`, `storybook test`, `@storybook/addon-vitest` or `@storybook/test-runner` stage, and no `test:stories` script) and every one of the chain's globs is applied to the showcase story files proving zero matches (the `.stories.` suffix is matched by none of them; the reading states the stages and globs examined rather than passing on nothing); no showcase story carries a `play` function or an interaction test, and no npm script or configuration names a Storybook addon; a mutant that wires a Storybook test stage into `scripts.test` or into the panel test target, adds a `test:stories` script, or names a showcase story so a chain glob matches it (a `*.spec.ts` file under the panel app or under `src/`) reddens naming the stage or the glob it added. | met | scripts/showcase-test-chain.test.mjs:1183-1830`; `package.json`; `apps/angular-ai-devtools/project.json`; `scripts/held-out-corpus.mjs`; `research/raw/m080-verdict-claims.json`; `.project/review/wave-4.cycle1.md |
| The one Storybook configuration hosts the showcase stories beside the design system's: `.storybook/main.ts` keeps one story glob list over one `.storybook` directory (never a second glob and never a second configuration), and the one glob resolves from `.storybook` to the five design-system story files `DS_COMPONENTS` names plus the six showcase story files — eleven files — and no other file; `.storybook/preview.ts` still imports only `../apps/angular-ai-devtools/src/styles.css`; `@storybook/angular` stays pinned at 11.0.6 identically in `package.json` and `package-lock.json` (both or neither, the locked `node_modules/@storybook/angular` entry at 11.0.6) and no Storybook package is installed; the M078 pins this moves are re-baselined in the same landing — `scripts/ds-storybook-app.test.mjs` (`EXPECTED_STORY_GLOB` and `EXPECTED_STORIES`, with its mutants), `scripts/ds-story-mutants.test.mjs`, `scripts/m078-verdict-claims.test.mjs`, and `research/raw/m078-ds-story-inputs.json` re-derived by its own armed writer — while `DS_COMPONENTS` keeps exactly its five rows and no showcase story is a design-system component row; a mutant that adds a second glob or a second `.storybook` directory, points the glob at a directory holding no stories, removes a showcase story from the glob's match, adds a file to the glob's match, names a stylesheet the design system does not ship, or edits one pin manifest without the other reddens naming the glob, path or file pair it changed. | met | scripts/showcase-storybook.test.mjs:656-1146`; `.storybook/main.ts:7`; `.storybook/preview.ts:3`; `scripts/ds-storybook-app.test.mjs:69-72`; `scripts/ds-story-variants.test.mjs:52`; `research/raw/m078-ds-story-inputs.json`; `research/raw/m078-verdict-claims.json`; `research/raw/m080-verdict-claims.json`; `.project/review/wave-5.cycle1.md |
| What the panel ships is unchanged in every count that pins it, and the showcase stories sit outside every gate that would charge the panel: `PANEL_SURFACES` stays 40 and `LOADERS` 40 (`apps/angular-ai-devtools/src/app/app.routes.ts:18`, `panel-demo.ts`), the written routes stay 10 (`scripts/panel-copy.test.mjs:987-988`), `orderedPaths` stays 50, the digest rows stay 204 and the copy record's 31 surfaces and 213 sentences stay (`research/raw/m061-surface.json` `counts`, C7); the showcase story files are named `.stories.ts` and never `panel-*.ts` (outside the `panel-*.ts` copy-surface glob, `scripts/panel-copy.test.mjs:1305-1366`), are imported by no panel entry (`apps/angular-ai-devtools/src/main.ts` boots `app.ts`), and import only the shipped component and workspace modules — never `@storybook/angular` — so `npm run check:panel` type-checks them green and the initial bundle keeps `EXPECTED_INITIAL_BUDGET` `520kb`/`1mb`, `PRE_MILESTONE_INITIAL_KB` 535.44 kB and the declared cumulative move `{milestone: 'M079', costKb: 75.95}` at its 611.39 kB ceiling (`scripts/panel-bundle-budget.test.mjs:81-83,103,110-112`) with no new share; no `chrome.*` mock, page global, content script, manifest entry or message type appears in any story, and the six surface sources, the M079 prompt-capability files, M075-M079's extension reading and `spikes/ng222-app` are untouched; every suite this milestone adds is declared in `SUITE_DIFF_REASONS` (`scripts/gate-integrity.test.mjs:3594`) and every record it writes or re-derives — including the two records carrying `storyFiles: 5` (`research/raw/m076-story-gap-inputs.json`, `research/raw/m077-story-explain-inputs.json`) — is written by its own armed writer and declared in `scripts/recordings.json` (40 rows at this head), never hand-edited; a mutant that adds a route, surface, loader key or digest row, grows the bundle past the declared ceiling, imports a story from the panel entry, names a story `panel-*.ts`, adds a `@storybook/angular` import to a story, adds a `chrome.` member to a story, changes a surface source or hand-edits a record reddens naming the count, byte, import, file or record it moved. | met | scripts/showcase-panel-unchanged.test.mjs:1945-2730`; `research/raw/m080-showcase-stories-inputs.json`; `research/raw/m061-surface.json`; `research/raw/m048-surface-copy.json`; `scripts/panel-bundle-budget.test.mjs:81-112`; `apps/angular-ai-devtools/src/app/app.routes.ts:18`; `apps/angular-ai-devtools/src/app/panel-demo.ts:35,:81`; `apps/angular-ai-devtools/src/main.ts`; `apps/angular-ai-devtools/src/app/app.html:1`; `apps/angular-ai-devtools/tsconfig.check.json`; `apps/angular-ai-devtools/tsconfig.app.json`; `scripts/recordings.json`; `scripts/gate-integrity.test.mjs:3594`; `research/raw/m080-verdict-claims.json`; `.project/plan/PLAN.md` `## Surface contract` panel — T006; `.project/review/wave-6.cycle1.md |

## Contents

- build/evidence.json
- build/verify-T001.log
- build/verify-T002.log
- build/verify-T003.log
- build/verify-T004.log
- build/verify-T005.log
- build/verify-T006.log
- build/verify-T007.log
- build/verify-T008.log
- build/verify-T009.log
- build/verify-T010.log
- build/verify-T011.log
- build/verify-T012.log
- build/verify-T013.log
- build/verify-ledger.jsonl
- intent/INTENT.md
- plan/PLAN.md
- research/DOCS-AUDIT.md
- research/INSPECT-DELTA.md
- research/SYNTHESIS.md
- review/FINAL.md
- review/final-gap-1.md
- review/wave-1.cycle1.md
- review/wave-10.cycle1.md
- review/wave-11.cycle1.md
- review/wave-12.cycle1.md
- review/wave-13.cycle1.md
- review/wave-2.cycle1.md
- review/wave-3.cycle1.md
- review/wave-4.cycle1.md
- review/wave-5.cycle1.md
- review/wave-6.cycle1.md
- review/wave-7.cycle1.md
- review/wave-8.cycle1.md
- review/wave-9.cycle1.md
- tasks/T001-measure-the-storybook-configuration-the-six-explainer-surfaces-the-recorded-facts-and-the-pins-this-milestone-touches.md
- tasks/T002-land-the-one-showcase-inventory-declaration-and-the-six-showcase-stories-proving-sc1.md
- tasks/T003-prove-each-showcase-story-s-declared-data-is-the-recorded-fact-its-own-surface-s-suite-uses-owning-sc2.md
- tasks/T004-prove-no-showcase-story-runs-in-npm-test-owning-sc3.md
- tasks/T005-prove-the-one-storybook-configuration-hosts-eleven-story-files-and-re-baseline-the-m078-pins-owning-sc4.md
- tasks/T006-prove-the-panel-counts-budget-type-check-scope-and-extension-reading-are-unchanged-owning-sc5-and-the-panel-surface-contract.md
- tasks/T007-write-this-milestone-s-verdict-claims-census-and-its-record.md
- tasks/T008-land-this-milestone-s-verdict-claims-recordings-manifest-row-and-prove-the-manifest.md
- tasks/T009-update-the-story-fixture-readings-and-re-derive-the-two-story-input-records.md
- tasks/T010-re-derive-the-gate-shape-and-record-shape-records-this-milestone-s-suites-stale.md
- tasks/T011-re-derive-the-tutor-shape-record-after-the-gate-and-record-shape-records.md
- tasks/T012-re-derive-the-two-story-fixture-records-after-the-shape-records.md
- tasks/T013-re-derive-the-stability-record-and-run-the-project-verify.md

## Notes

- none
