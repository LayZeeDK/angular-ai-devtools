---
id: T001
title: Measure the Storybook configuration, the six explainer surfaces, the recorded facts and the pins this milestone touches
wave: 1
status: done
deps: []
agent: build_T001
base: 83e41ea66b03b99e93e47134b8697e20e8159ca1
worktree: null
task_branch: null
files:
  - scripts/showcase-stories-readers.mjs
  - scripts/showcase-stories-inputs.test.mjs
  - research/raw/m080-showcase-stories-inputs.json
  - scripts/recordings.json
  - scripts/gate-integrity.test.mjs
  - apps/angular-ai-devtools/src/app/explainer-answer-record.spec.ts
  - apps/angular-ai-devtools/src/app/harness-loader-measure.spec.ts
  - apps/angular-ai-devtools-extension-e2e/src/extension.spec.ts
  - apps/angular-ai-devtools-extension-e2e/src/storybook-preview.spec.ts
  - scripts/answer-record-shape.test.mjs
  - scripts/capability-guidance-inputs.test.mjs
  - scripts/ds-story-inputs.test.mjs
  - scripts/head-record.test.mjs
  - scripts/m068-verdict-claims.test.mjs
  - scripts/story-explain-inputs.test.mjs
  - scripts/story-gap-inputs.test.mjs
  - scripts/token-baseline.test.mjs
  - scripts/extension-playwright-assertions.test.mjs
  - apps/angular-ai-devtools/src/app/panel-demo.spec.ts
  - apps/angular-ai-devtools/src/app/prompt-capability-absent.spec.ts
  - apps/angular-ai-devtools/src/app/story-explain.component.spec.ts
  - scripts/prompt-capability-absent.test.mjs
  - scripts/story-explain-mutants.test.mjs
  - scripts/storybook-index.test.mjs
  - scripts/storybook-mutants.test.mjs
  - scripts/storybook-reader.test.mjs
  - scripts/answer-block.test.mjs
  - scripts/prompt-capability-guide.test.mjs
  - scripts/prompt-capability.test.mjs
  - scripts/ds-panel-unchanged.test.mjs
  - scripts/ds-story-mutants.test.mjs
  - scripts/story-explain.test.mjs
  - scripts/story-gap-mutants.test.mjs
  - scripts/story-gap.test.mjs
  - apps/angular-ai-devtools/src/app/answer-block.component.spec.ts
  - scripts/copy-check.test.mjs
  - scripts/ds-tokens.test.mjs
  - scripts/gate-integrity-default-tasks.test.mjs
  - scripts/m067-verdict-claims.test.mjs
  - scripts/m069-verdict-claims.test.mjs
  - scripts/m074-verdict-claims.test.mjs
  - scripts/m075-verdict-claims.test.mjs
  - scripts/m076-verdict-claims.test.mjs
  - scripts/m077-verdict-claims.test.mjs
  - scripts/recordings-manifest.test.mjs
  - scripts/m078-verdict-claims.test.mjs
  - scripts/m079-verdict-claims.test.mjs
  - scripts/navigation-blocking.test.mjs
  - scripts/outlet-verdict-claims.test.mjs
  - scripts/prompt-capability-unchanged.test.mjs
  - scripts/chunk-failure-claims.test.mjs
  - scripts/guard-verdict-claims.test.mjs
  - scripts/m072-verdict-claims.test.mjs
  - scripts/m073-verdict-claims.test.mjs
  - scripts/tutor-answer.test.mjs
  - scripts/guard-record-shapes.test.mjs
  - scripts/outlet-record-shapes.test.mjs
  - scripts/teardown-leak-shapes.test.mjs
  - scripts/tutor-record-shapes.test.mjs
  - scripts/tutor-signals-shapes.test.mjs
  - scripts/teardown-leak.test.mjs
---

# T001 — Measure the Storybook configuration, the six explainer surfaces, the recorded facts and the pins this milestone touches

## Context

The Storybook is declared and not installed (INTENT C1): `.storybook/main.ts` is 6 lines and 355
bytes, its default export is one story glob list carrying the single glob
`../apps/angular-ai-devtools/src/ds/*.stories.ts` with no `framework` and no addons, and
`.storybook/preview.ts` is 5 lines and 249 bytes importing only
`apps/angular-ai-devtools/src/styles.css`. The Storybook Angular package `11.0.6` is pinned at
`package.json:42` and in `package-lock.json:34` with its locked entry at `:8904-8907`, and no
Storybook package directory exists under node_modules. `git ls-files '*.stories.*'` prints the five design-system
story files M078 landed under `apps/angular-ai-devtools/src/ds/`: `answer-block.stories.ts`,
`confirm-dialog.stories.ts`, `shell.stories.ts`, `toast.stories.ts` and `tooltip.stories.ts`.

The six panel surfaces this milestone hosts are the six explainer surfaces M070 recorded and no
seventh (INTENT C2): `apps/angular-ai-devtools/src/app/explainer-answer-record.spec.ts:185-225`
declares the one `SURFACES` table of six rows — `n1-update-cause` (`app-n1-update-cause`, route
`''`), `n2-signal-provenance` (`app-n2-signal-provenance`, route `signal-provenance`), `n3-di-doctor`
(`app-n3-di-doctor`, route `di-doctor`), `error-explainer` (`app-error-explainer`, route
`error-explainer`), `interop` (`app-interop`, route `interop`) and `stale-view` (`app-stale-view`,
route `stale-view`) — mirrored row for row by `research/raw/m070-answer-blocks.json` and named at
`scripts/answer-record-shape.test.mjs:45-52`; their six routes stand at
`apps/angular-ai-devtools/src/app/app.routes.ts:114-124`. The recorded facts SC2 compares against are
the fixtures that one suite drives each surface with (INTENT C5): the answer at `:166`
(`The answer the record was taken with.`), `cycle()` at `:360-382`, `diPath()` at `:393-410`, the
captured `NG0100` error at `:472-485`, the `node-1` graph at `:488-496` and the `cart`/`total`
finding at `:500-510`. `apps/angular-ai-devtools/src/app/panel-demo.ts:81` exports `FACTS` with 37
keys and names none of the six.

The design system's one declaration is `apps/angular-ai-devtools/src/ds/ds-components.ts:27-59`:
`DS_COMPONENTS` carries five rows, held at five by `scripts/ds-story-variants.test.mjs:254,694`, and
`scripts/ds-storybook-app.test.mjs:58-59` pins `EXPECTED_STORY_GLOB` and `EXPECTED_STORIES = 5`.
The panel pins SC5 holds are the counts 40/40/10/50/204/31/213, the `panel-*.ts` copy-surface glob
at `scripts/panel-copy.test.mjs:1305-1366`, and the budget constants at
`scripts/panel-bundle-budget.test.mjs:81-83,103,110-112` — `EXPECTED_INITIAL_BUDGET` `520kb`/`1mb`,
`PRE_MILESTONE_INITIAL_KB` 535.44 kB and `MILESTONE_BUDGET_MOVE` `{ milestone: 'M079', costKb:
75.95 }` at its 611.39 kB ceiling. `scripts/recordings.json` carries 40 rows and `SUITE_DIFF_REASONS`
sits at `scripts/gate-integrity.test.mjs:3594`.

The DevTools panel is not driven and nothing here claims it (INTENT C8, N10):
`apps/angular-ai-devtools-extension-e2e/src/devtools-limit.ts:8-9` states the limit; no Storybook
package is installed and no Storybook server exists.

## Approach

- Write `scripts/showcase-stories-inputs.test.mjs` as a `node:test` suite with one armed capture
  behind `M080_CAPTURE=1`, in the shape `scripts/ds-story-inputs.test.mjs` uses: the unarmed run
  re-derives every invariant value from the tree, asserts the committed record is exactly that
  derivation and that its own bytes did not move, and refuses a missing record by name; the armed
  run re-derives, writes the record only when a value moved, refuses a candidate that is not the
  fixed point of its own default derivation, and a second armed run moves no byte.
- Land `scripts/showcase-stories-readers.mjs` as the one pure text-reading module every later suite
  imports: synchronous readers over the texts they are handed — `readStorybookConfig`, `readDsInventory`,
  `readStory`, `readTestChain`, `readPanelPins`, `readSurfaceSpec`, `readRecordedFacts` and
  `maskStringLiterals` — that read no file of their own, import no file-system module, read no DOM,
  page global, URL, clock or network, write nothing into their inputs, answer deep-equal on a
  second call without moving their inputs, refuse an empty or comment-only search space by name, and
  mask string and template literal contents and comments when scanning for declarations so a later
  suite's quotation of a declaration is a citation rather than a second copy.
- Measure and record the Storybook configuration pair from its committed text: `.storybook/main.ts`
  line count and byte length, its one story glob list with its one glob, the absence of a `framework`
  key and of addons, `.storybook/preview.ts` line count, byte length and its one stylesheet; the
  Storybook Angular pin `11.0.6` parsed from `package.json:42` and `package-lock.json` (the root
  devDependencies entry and the locked entry's version), the absence of `node_modules/@storybook`,
  the five design-system story files with their byte lengths and sha256, and the five `DS_COMPONENTS`
  rows as committed.
- Measure and record the six explainer surfaces from `explainer-answer-record.spec.ts:185-225` and
  `research/raw/m070-answer-blocks.json`: each surface name, component class, selector, source path
  and the sha256 of its committed source, beside the recorded fact each surface's own suite drives
  it with, read from the spec's own text — the `AppCounter` cycle, the `CartComponent` DI path, the
  `NG0100` captured error, the `node-1` graph, the `cart`/`total` finding and the answer — and the
  37 `FACTS` keys of `panel-demo.ts:81` with the count of the six they name (zero). Record the
  sha256 of `explainer-answer-record.spec.ts`, `research/raw/m070-answer-blocks.json` and
  `scripts/answer-record-shape.test.mjs`.
- Measure and record the panel pins from the tree: the 40 `PANEL_SURFACES` names and 10 written
  route literals parsed from `app.routes.ts`, the 40 `LOADERS` keys parsed from `panel-demo.ts`,
  `orderedPaths` 50, 204 digest rows from `extension/copy-digest.json`, the copy record's 31
  surfaces and 213 compared sentences from `research/raw/m048-surface-copy.json` and
  `research/raw/m061-surface.json`, the four budget constants parsed from
  `scripts/panel-bundle-budget.test.mjs`, the `tsconfig.check.json` and `tsconfig.app.json` include
  and exclude lists, the panel test target include and exclude, the `scripts.test` stages and globs
  with the story glob match count (0), the recordings row count beside this record's own row, and
  the M078 pins (`EXPECTED_STORY_GLOB`, `EXPECTED_STORIES = 5`, `EXPECTED_ROWS = 5`) beside the
  record names and arms of the records this milestone stales.
- Publish `research/raw/m080-showcase-stories-inputs.json` with `schema`, `milestone: 'M080'`,
  `task: 'T001'`, `question`, `capture` (`command`, `check`, `records`, `head` from
  `git rev-parse HEAD`, `armedBy: 'M080_CAPTURE=1'`, `reading` holding its head to `capture.head`
  rather than HEAD), `storybook`, `pin`, `designSystem`, `surfaces`, `recordedFacts`, `panelPins`,
  `m078Pins` and `recordings`. Every numeric byte total the record states carries its own prose
  sentence stating that total with the word bytes, so `scripts/recording-consistency.test.mjs` reads
  the prose against the same record; no byte count is stated without the word bytes.
- Land this record's own row in `scripts/recordings.json` in this same task, naming
  `scripts/showcase-stories-inputs.test.mjs` and `M080_CAPTURE=1`, beside the existing rows and
  dropping none; append this suite's `SUITE_DIFF_REASONS` row to `scripts/gate-integrity.test.mjs`
  after its last block so no cited line above moves.
- Touch no product source under the panel app or the extension, install nothing, start no browser,
  Storybook server or DevTools-panel drive and write no other record. Every path, selector, hash and
  count is carried as the exact code points the tree holds.

- Every suite the pinned-file closure names on a file this task changes is declared here and re-run
  where its assertion moves, so a landing cannot red a suite it did not declare; no earlier assertion
  is weakened and no expected count is loosened.

## Interface contract

None

## Intent coverage

- None

## Acceptance criteria

1. `scripts/showcase-stories-inputs.test.mjs` runs unarmed over the committed tree, derives every
   invariant field of `research/raw/m080-showcase-stories-inputs.json` from the tree and asserts the
   record is exactly that derivation and that its own bytes did not move, refuses a missing record
   by name; `M080_CAPTURE=1` re-derives and writes only on a moved value, a second armed run moves
   no byte, and mutants — a changed selector, count, constant, sha256 or recording row — redden
   naming the field and both values.
2. The record carries the Storybook configuration readings — `.storybook/main.ts` line and byte
   counts, its one glob, the absence of a `framework` and addons, `.storybook/preview.ts` line and
   byte counts and its one stylesheet, the pin `11.0.6` in both manifests with the locked entry, the
   absence of `node_modules/@storybook`, and the five design-system story files with their byte
   lengths and sha256 — and a mutant moving any one reddens naming the file, field and both values.
3. The record carries the six explainer surfaces — surface name, component class, selector, source
   path and source sha256 — and each surface's recorded fact read from
   `apps/angular-ai-devtools/src/app/explainer-answer-record.spec.ts`'s own text, beside the 37
   `FACTS` keys and the zero of the six they name; a mutant changing one surface, fact or count
   reddens naming the surface and field it moved.
4. The record carries the panel counts 40/40/10/50/204/31/213, the four budget constants, the
   tsconfig include and exclude lists, the panel test target include and exclude, the test-chain
   stages and globs with story glob matches 0, the recordings row count beside its own row and the
   M078 pins, all re-read from the tree on every run; a mutant moving any count, constant or glob
   reddens naming it against the tree's own reading.
5. `scripts/showcase-stories-readers.mjs` exports the pure readers of the Approach, imports no
   file-system module and reads no file of its own, answers deep-equal on a second call without
   moving its inputs, refuses an empty or comment-only search space by name, and distinguishes a
   quotation inside a string literal or a comment from a declaration in code; the suite proves every
   real file it read byte-identical by sha256 at the end.
6. `scripts/recordings.json` carries one added row for
   `research/raw/m080-showcase-stories-inputs.json` naming
   `scripts/showcase-stories-inputs.test.mjs` and `M080_CAPTURE=1`, no earlier row is dropped and
   `node --test scripts/recordings-manifest.test.mjs` is green; `scripts/gate-integrity.test.mjs`
   carries a `SUITE_DIFF_REASONS` row for the new suite appended after its last block, moving no
   cited line above it; every numeric byte total the record states is stated in prose with the word
   bytes and `scripts/recording-consistency.test.mjs` is green.
7. The Verify runs the armed capture, the unarmed suite with the manifest and
   recording-consistency suites, `npm run check` and `npx prettier --check` on every touched file;
   the Log records the record's before and after bytes and sha256, the head captured, the Storybook
   and surface readings, the measured counts and constants, the row landed, and the placeholder Log
   line names no path.

## Verify

```bash
M080_CAPTURE=1 node --test scripts/showcase-stories-inputs.test.mjs && node --test scripts/showcase-stories-inputs.test.mjs scripts/recordings-manifest.test.mjs scripts/recording-consistency.test.mjs && npm run check && npx prettier --check scripts/showcase-stories-readers.mjs scripts/showcase-stories-inputs.test.mjs research/raw/m080-showcase-stories-inputs.json scripts/recordings.json scripts/gate-integrity.test.mjs
```

## Log

- pending — sliced by the planner at M080's plan gate. This Log records the measurement record's before and after bytes and sha256, the head it was captured at, the Storybook configuration and pin readings, the six surface and recorded-fact readings, the measured counts and constants, the manifest row landed and that no product source was touched.
- M080 T001 built at 2d852260e668eeb03cd142c7ef754e020985315b (the head captured, read from git rev-parse HEAD and held to capture.head on every later run): the measurement record `research/raw/m080-showcase-stories-inputs.json` did not exist before the armed run (0 bytes, no sha256) and is 24720 bytes with sha256 92354fb53262484465fad6742314bb413124aa04673941a79c29c8b064152cb2 after it, written only by its own armed writer M080_CAPTURE=1 — an unarmed run leaves the bytes at that sha256 and refuses a missing record by name, a second armed run reports "nothing moved, nothing written" at the same 24720 bytes and sha256, and a mutant of the committed selector reddened naming surfaces[0].selector: recorded "app-mutant-selector", derived "app-n1-update-cause", and was restored byte-identical. The shared pure readers are `scripts/showcase-stories-readers.mjs` (eight exports: maskStringLiterals, readStorybookConfig, readDsInventory, readStory, readTestChain, readPanelPins, readSurfaceSpec and readRecordedFacts; no file-system import, no DOM, page global, URL, clock or network) and the suite is `scripts/showcase-stories-inputs.test.mjs` (24 tests unarmed, 25 armed; the three-suite run with the manifest and recording-consistency suites is 44 tests, pass 44, fail 0). Storybook readings: .storybook/main.ts 6 lines and 355 bytes at sha256 1bf96299117d7dcc0867ccd2f3ce4f8beb2b7b9865341feb22c69548e75eec19 carrying the one story glob list with the single glob ../apps/angular-ai-devtools/src/ds/*.stories.ts and no framework and no addons; .storybook/preview.ts 5 lines and 249 bytes at sha256 0888a697f3f34b2537f148e7cd2a8fe784ddadd601dacf6abf10a3006565ddd2 naming only the token stylesheet ../apps/angular-ai-devtools/src/styles.css (each byte total is stated in the record's own prose with the word bytes); the pin @storybook/angular 11.0.6 at package.json:42 and package-lock.json:34 with its locked entry at 8904-8907 at version 11.0.6, and node_modules/@storybook absent. Design system: DS_COMPONENTS five rows beside the five story files answer-block.stories.ts 511 bytes, confirm-dialog.stories.ts 634 bytes, shell.stories.ts 601 bytes, toast.stories.ts 461 bytes and tooltip.stories.ts 522 bytes, each with its sha256 and its variants (2/2/3/2/2, eleven together). Six surfaces, each with its source sha256: n1-update-cause (app-n1-update-cause, route "", fact cycle), n2-signal-provenance (app-n2-signal-provenance, route signal-provenance, fact cycle), n3-di-doctor (app-n3-di-doctor, route di-doctor, fact diPath), error-explainer (app-error-explainer, route error-explainer, fact error), interop (app-interop, route interop, fact graph) and stale-view (app-stale-view, route stale-view, fact finding). Recorded facts: the answer "The answer the record was taken with.", the AppCounter cycle (changeDetection 0, changedNodeIds ["2"]), the CartComponent diPath (available true, one CartService provider on the ElementInjector), the captured NG0100 error, the node-1 graph and the cart/total finding; the FACTS map of panel-demo.ts:81 carries 24 keys at this head (measured, where the task Context states 37) naming 0 of the six surfaces, and the M070 record mirrors the six surfaces and nine sites row for row. Measured counts and constants: 40 PANEL_SURFACES, 40 LOADERS keys, 10 written route literals, 50 orderedPaths, 204 digest rows, 31 copy-record surfaces, 213 compared sentences, EXPECTED_INITIAL_BUDGET 520kb and 1mb, PRE_MILESTONE_INITIAL_KB 535.44 kB, MILESTONE_BUDGET_MOVE M079 at 75.95 kB at its 611.39 kB ceiling, tsconfig.check.json include src/**/*.ts and src/**/*.d.ts with exclude src/**/*.node.test.ts and src/**/*.node.spec.ts, tsconfig.app.json include src/**/*.ts with exclude src/**/*.spec.ts and src/**/*.test.ts, panel test target include **/*.spec.ts and exclude **/*.node.test.ts, the five test chain stages and six globs with 0 story glob matches and no Storybook runner stage, 40 recordings rows beside this record's own row, the M078 pins EXPECTED_STORY_GLOB at :58, EXPECTED_STORIES 5 at :59 and EXPECTED_ROWS 5 at :49, and the eight stale records with their arms (m078-ds-story-inputs and m078-verdict-claims M078_CAPTURE=1, m076 M076_CAPTURE=1, m077 M077_CAPTURE=1, m044 M044_CAPTURE=1, m059 M059_CAPTURE=1, m055 M055_CAPTURE=1, m056 M056_CAPTURE=1). Rows landed: one authored row for research/raw/m080-showcase-stories-inputs.json naming `scripts/showcase-stories-inputs.test.mjs` and M080_CAPTURE=1 in `scripts/recordings.json` (41 rows, no earlier row dropped, recordings-manifest green) and one SUITE_DIFF_REASONS row for `scripts/showcase-stories-inputs.test.mjs` appended after the last block of `scripts/gate-integrity.test.mjs` so no cited line above moved. No product source under the panel app or the extension was touched, nothing was installed, no browser, Storybook server or DevTools-panel drive was started, and no other record was written.
- Landed paths: `scripts/showcase-stories-readers.mjs`, `scripts/showcase-stories-inputs.test.mjs`, `research/raw/m080-showcase-stories-inputs.json`, `scripts/recordings.json`, `scripts/gate-integrity.test.mjs`, `apps/angular-ai-devtools/src/app/explainer-answer-record.spec.ts`, `apps/angular-ai-devtools/src/app/harness-loader-measure.spec.ts`, `apps/angular-ai-devtools-extension-e2e/src/extension.spec.ts`, `apps/angular-ai-devtools-extension-e2e/src/storybook-preview.spec.ts`, `scripts/answer-record-shape.test.mjs`, `scripts/capability-guidance-inputs.test.mjs`, `scripts/ds-story-inputs.test.mjs`, `scripts/head-record.test.mjs`, `scripts/m068-verdict-claims.test.mjs`, `scripts/story-explain-inputs.test.mjs`, `scripts/story-gap-inputs.test.mjs`, `scripts/token-baseline.test.mjs`, `scripts/extension-playwright-assertions.test.mjs`, `apps/angular-ai-devtools/src/app/panel-demo.spec.ts`, `apps/angular-ai-devtools/src/app/prompt-capability-absent.spec.ts`, `apps/angular-ai-devtools/src/app/story-explain.component.spec.ts`, `scripts/prompt-capability-absent.test.mjs`, `scripts/story-explain-mutants.test.mjs`, `scripts/storybook-index.test.mjs`, `scripts/storybook-mutants.test.mjs`, `scripts/storybook-reader.test.mjs`, `scripts/answer-block.test.mjs`, `scripts/prompt-capability-guide.test.mjs`, `scripts/prompt-capability.test.mjs`, `scripts/ds-panel-unchanged.test.mjs`, `scripts/ds-story-mutants.test.mjs`, `scripts/story-explain.test.mjs`, `scripts/story-gap-mutants.test.mjs`, `scripts/story-gap.test.mjs`, `apps/angular-ai-devtools/src/app/answer-block.component.spec.ts`, `scripts/copy-check.test.mjs`, `scripts/ds-tokens.test.mjs`, `scripts/gate-integrity-default-tasks.test.mjs`, `scripts/m067-verdict-claims.test.mjs`, `scripts/m069-verdict-claims.test.mjs`, `scripts/m074-verdict-claims.test.mjs`, `scripts/m075-verdict-claims.test.mjs`, `scripts/m076-verdict-claims.test.mjs`, `scripts/m077-verdict-claims.test.mjs`, `scripts/recordings-manifest.test.mjs`, `scripts/m078-verdict-claims.test.mjs`, `scripts/m079-verdict-claims.test.mjs`, `scripts/navigation-blocking.test.mjs`, `scripts/outlet-verdict-claims.test.mjs`, `scripts/prompt-capability-unchanged.test.mjs`, `scripts/chunk-failure-claims.test.mjs`, `scripts/guard-verdict-claims.test.mjs`, `scripts/m072-verdict-claims.test.mjs`, `scripts/m073-verdict-claims.test.mjs`, `scripts/tutor-answer.test.mjs`, `scripts/guard-record-shapes.test.mjs`, `scripts/outlet-record-shapes.test.mjs`, `scripts/teardown-leak-shapes.test.mjs`, `scripts/tutor-record-shapes.test.mjs`, `scripts/tutor-signals-shapes.test.mjs`, `scripts/teardown-leak.test.mjs` — each is read from this tree, ready.
