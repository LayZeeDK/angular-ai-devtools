---
id: T002
title: Land the one showcase inventory declaration and the six showcase stories, proving SC1
wave: 2
status: done
deps: [T001]
agent: build_T002
base: bc0dfc74ed3116f58793d43f0ff05a5454f5f770
worktree: null
task_branch: null
files:
  - apps/angular-ai-devtools/src/showcase/showcase-surfaces.ts
  - apps/angular-ai-devtools/src/showcase/n1-update-cause.stories.ts
  - apps/angular-ai-devtools/src/showcase/n2-signal-provenance.stories.ts
  - apps/angular-ai-devtools/src/showcase/n3-di-doctor.stories.ts
  - apps/angular-ai-devtools/src/showcase/error-explainer.stories.ts
  - apps/angular-ai-devtools/src/showcase/interop.stories.ts
  - apps/angular-ai-devtools/src/showcase/stale-view.stories.ts
  - scripts/showcase-inventory.test.mjs
  - scripts/gate-integrity.test.mjs
  - scripts/capability-guidance-inputs.test.mjs
  - scripts/ds-panel-unchanged.test.mjs
  - scripts/ds-story-inputs.test.mjs
  - scripts/ds-story-mutants.test.mjs
  - scripts/ds-tokens.test.mjs
  - scripts/prompt-capability-guide.test.mjs
  - scripts/prompt-capability.test.mjs
  - scripts/gate-integrity-default-tasks.test.mjs
  - scripts/head-record.test.mjs
  - scripts/m069-verdict-claims.test.mjs
  - scripts/m078-verdict-claims.test.mjs
  - scripts/outlet-verdict-claims.test.mjs
  - scripts/recordings-manifest.test.mjs
  - scripts/guard-verdict-claims.test.mjs
  - scripts/m067-verdict-claims.test.mjs
  - scripts/m068-verdict-claims.test.mjs
  - scripts/m079-verdict-claims.test.mjs
  - scripts/navigation-blocking.test.mjs
  - scripts/chunk-failure-claims.test.mjs
  - scripts/copy-check.test.mjs
  - scripts/m072-verdict-claims.test.mjs
  - scripts/m073-verdict-claims.test.mjs
  - scripts/m074-verdict-claims.test.mjs
  - scripts/m075-verdict-claims.test.mjs
  - scripts/m076-verdict-claims.test.mjs
  - scripts/m077-verdict-claims.test.mjs
  - scripts/prompt-capability-unchanged.test.mjs
  - scripts/story-explain-inputs.test.mjs
  - apps/angular-ai-devtools/src/app/story-explain.component.spec.ts
  - scripts/story-explain-mutants.test.mjs
  - scripts/story-explain.test.mjs
  - scripts/story-gap-inputs.test.mjs
  - scripts/story-gap-mutants.test.mjs
  - scripts/storybook-mutants.test.mjs
  - scripts/token-baseline.test.mjs
  - apps/angular-ai-devtools/src/app/panel-demo.spec.ts
  - scripts/story-gap.test.mjs
  - scripts/tutor-answer.test.mjs
  - scripts/tutor-record-shapes.test.mjs
  - scripts/guard-record-shapes.test.mjs
  - scripts/outlet-record-shapes.test.mjs
  - scripts/teardown-leak-shapes.test.mjs
  - scripts/tutor-signals-shapes.test.mjs
  - scripts/teardown-leak.test.mjs
  - scripts/showcase-stories-inputs.test.mjs
---

# T002 — Land the one showcase inventory declaration and the six showcase stories, proving SC1

## Context

The six measured explainer surfaces are the six rows of
`apps/angular-ai-devtools/src/app/explainer-answer-record.spec.ts:185-225` and no seventh (INTENT C2):
`n1-update-cause` (`apps/angular-ai-devtools/src/app/n1-update-cause.component.ts`, selector
`app-n1-update-cause`), `n2-signal-provenance` (`n2-signal-provenance.component.ts`, selector
`app-n2-signal-provenance`), `n3-di-doctor` (`n3-di-doctor.component.ts`, selector
`app-n3-di-doctor`), `error-explainer` (`error-explainer.component.ts`, selector
`app-error-explainer`), `interop` (`interop.component.ts`, selector `app-interop`) and `stale-view`
(`stale-view.component.ts`, selector `app-stale-view`). The pattern the one showcase declaration
copies is `apps/angular-ai-devtools/src/ds/ds-components.ts:27-59`, whose `DS_COMPONENTS` carries
five rows; that declaration stays at five rows and no showcase story becomes a design-system
component row (INTENT C4). `scripts/ds-story-variants.test.mjs:254,694` holds `DS_COMPONENTS` at five
rows and refuses a second copy of its row list. A Storybook story at this head is a plain CSF
`.stories.ts` file with no Storybook import: `apps/angular-ai-devtools/src/ds/shell.stories.ts`
imports only its own component and declares `title`, `component`, `args` and named
variant exports.

The recorded fact each story declares is the fixture the surface's own suite drives it with (INTENT
SC2, C5), measured at `explainer-answer-record.spec.ts:166,360-382,393-410,472-485,488-496,500-510`
and published by T001 as the milestone's measurement record. The files this task lands
are new: `apps/angular-ai-devtools/src/showcase/showcase-surfaces.ts`, the six `.stories.ts` files
under `apps/angular-ai-devtools/src/showcase/` and `scripts/showcase-inventory.test.mjs`. The
storybook story glob still resolves only the five design-system files at this task's base; T005
re-baselines the one glob and the M078 pins that its resolution moves.

## Approach

- Write `apps/angular-ai-devtools/src/showcase/showcase-surfaces.ts` as the one declaration: an
  exported `ShowcaseSurfaceRow` interface with the five fields in the order the intent names them —
  `surface` (the surface name), `component` (the exported class), `selector` (the decorator selector
  verbatim), `source` (the shipped declaration's path from the repository root) and `story` (the
  `.stories.ts` path from the repository root) — and `export const SHOWCASE_SURFACES:
  readonly ShowcaseSurfaceRow[]` with exactly the six rows of C2 in that order and no seventh. Each
  row's `surface` field stands first so the object literal does not carry the DS row shape
  `scripts/ds-story-variants.test.mjs` counts; the file is imported by no panel entry so the initial
  bundle moves no byte, and it carries no second copy of the row list anywhere.
- Write one plain CSF story file per surface under `apps/angular-ai-devtools/src/showcase/`, named
  after its surface: `n1-update-cause.stories.ts`, `n2-signal-provenance.stories.ts`,
  `n3-di-doctor.stories.ts`, `error-explainer.stories.ts`, `interop.stories.ts` and
  `stale-view.stories.ts`. Each file opens with a comment naming its own story path, imports the
  shipped component from the row's own source path through the one relative import
  `../app/<component>.component` (never a copy, never a re-declaration, never a neighbouring
  component), and exports a default object carrying `title: 'Panel Showcase/<Surface>'`, `component:
  <ShippedClass>` and an `args` object holding the recorded data; named variant exports carry their
  own args overrides. Each `args` carries the surface's recorded fact exactly as the T001 record and
  the surface's own suite hold it — the `AppCounter` cycle for `n1-update-cause` and
  `n2-signal-provenance`, the `CartComponent` DI path for `n3-di-doctor`, the `NG0100` captured error
  for `error-explainer`, the `node-1`/`toSignal.source` graph for `interop`, the `cart`/`total`
  finding for `stale-view` — and the answer `'The answer the record was taken with.'` on every
  surface. No story imports any Storybook package, declares a `play` function or interaction test,
  carries a `chrome.` member, a page global or a `stories:` key, or writes a signal assignment,
  `writeText(` call, `dialog.open<` call or tooltip directive that `scripts/panel-services-guard.test.mjs`
  counts; the recorded data is a plain fact list and claims no live capture and no real model answer.
- Write `scripts/showcase-inventory.test.mjs` as the SC1 proof over committed text through the pure
  readers of `scripts/showcase-stories-readers.mjs` (never a file write, no build, no browser): it
  reads the declaration and derives the six rows from it without spelling any row itself, asserts
  exactly six rows with no seventh, reads each row's story file from the shipped tree, parses the
  story's import specifier and resolves it to the row's source path verbatim, reads the default
  export's `component` and the story's declared data, and reports every surface name, component
  class, selector, source path and story path as the exact code points the file carries — no
  trimming, case folding, Unicode normalisation, HTML interpretation or coercion.
- Prove the SC1 boundary, adjacency, empty and encoding cases (E1-E4) and the held-out E5 test: the
  six rows are exactly the six measured explainer surfaces and no seventh (a `story-explain` row, a
  panel-demo surface row or a material/aria component row is refused naming the row added); a story
  pointing at another surface's component, a re-export or an in-story copy reddens naming the story
  file, the path it imported and the path the row declares; an inventory row whose story file is
  absent, a story whose default export names no `component` or a story pointing at a missing file
  reddens naming the surface and the file; the exact code points stay verbatim. E5 names the rule
  that the suite answers every row from the declaration, that a second copy of the row list under
  `apps/` or `scripts/` reddens naming both files, and that a declaration carrying zero rows reddens
  naming the emptiness.
- Carry the named in-memory mutants in the same suite, each applied to an in-memory copy so the tree
  is never written: a removed surface story file, an emptied or removed declaration row, a seventh
  row added, a story pointed at a copy or a neighbouring component, a story importing a re-export,
  a component copy declared inside a story, and a second row list declared in another file — each
  reddens naming the surface, its selector and the file; an empty or comment-only search space is
  refused by name and the suite proves every real file it read byte-identical by sha256 at the end.
- Append `scripts/showcase-inventory.test.mjs`'s `SUITE_DIFF_REASONS` row to
  `scripts/gate-integrity.test.mjs` after its last block so no cited line above moves, and name the
  selector, path and row readings in that row. Touch no component, service, route, manifest, record
  or configuration file; install nothing; claim no rendering, server or capture.

- Every suite the pinned-file closure names on a file this task changes is declared here and re-run
  where its assertion moves, so a landing cannot red a suite it did not declare; no earlier assertion
  is weakened and no expected count is loosened.

## Interface contract

None

## Intent coverage

- SC1

## Acceptance criteria

1. `apps/angular-ai-devtools/src/showcase/showcase-surfaces.ts` declares `SHOWCASE_SURFACES` with
   exactly six rows — the six measured explainer surfaces of C2 in their measured order, each row
   carrying the surface name, the component class, the selector, the source path and the story path
   as the exact code points the sources hold — with no seventh row, no second copy of the row list
   under `apps/` or `scripts/`, and no panel entry importing it; a mutant adding a seventh row
   (`story-explain`, a panel-demo surface or a material/aria component), removing a row or emptying
   the declaration reddens naming the row, surface or emptiness it moved.
2. SC1 is held by `scripts/showcase-inventory.test.mjs` including held-out E5: each of the six
   measured panel surfaces has one showcase story file enumerated from the one declaration, with no
   seventh row and no second copy of the row list; a mutant that removes one surface's story file,
   empties or removes the declaration's row, adds a seventh row, points a story at a copy or a
   neighbouring component, or declares a second row list reddens naming the surface, its selector
   and the file (E1, E2, E3, E4 and held-out E5).
3. Each of the six showcase story files exists under the shipped tree as a `.stories.ts` file,
   imports the shipped component from that row's source path verbatim (never a copy, never a
   re-declaration, never a neighbouring component), names that component as its default export's
   `component`, and declares its recorded data; a mutant pointing a story at a copy, a re-export or
   a neighbour reddens naming the story file, the path it imported and the path the row declares
   (E2); an absent story file or a story naming no `component` reddens naming the surface and the
   file, never passing vacuously (E3).
4. The suite answers every row from the declaration and spells none of them itself; a second copy of
   the row list under `apps/` or `scripts/` reddens naming both files, and a declaration carrying
   zero rows reddens naming the emptiness; the held-out E5 test proves both by in-memory mutants and
   names the declaration as the one place the rows live.
5. Surface names, component class names, selectors, source paths and story paths are reported and
   compared as the exact code points the declaration and files carry — no trimming, case folding,
   Unicode normalisation, HTML interpretation or coercion — and a mutant that trims, folds or
   normalises one reddens naming the field and both values (E4).
6. Every mutant is applied to an in-memory copy (the tree is never written), every empty or
   comment-only search space is refused by name, the suite imports the pure readers of
   `scripts/showcase-stories-readers.mjs`, and its last test proves every real file it read
   byte-identical by sha256.
7. `scripts/gate-integrity.test.mjs` carries a `SUITE_DIFF_REASONS` row for
   `scripts/showcase-inventory.test.mjs` appended after its last block so no cited line above moves;
   the Verify runs the suite, `npm run check` and ends with `npx prettier --check` on every touched
   file; the Log records the six rows, the stories landed, the mutants and that no component,
   service, route, manifest, record or configuration was changed.

## Verify

```bash
node --test scripts/showcase-inventory.test.mjs && npm run check && npx prettier --check apps/angular-ai-devtools/src/showcase/showcase-surfaces.ts apps/angular-ai-devtools/src/showcase/n1-update-cause.stories.ts apps/angular-ai-devtools/src/showcase/n2-signal-provenance.stories.ts apps/angular-ai-devtools/src/showcase/n3-di-doctor.stories.ts apps/angular-ai-devtools/src/showcase/error-explainer.stories.ts apps/angular-ai-devtools/src/showcase/interop.stories.ts apps/angular-ai-devtools/src/showcase/stale-view.stories.ts scripts/showcase-inventory.test.mjs scripts/gate-integrity.test.mjs
```

## Log

- pending — sliced by the planner at M080's plan gate. This Log records the six declaration rows, the six story files landed, the component imports and recorded data they carry, the named mutants, the suite's green readings and that no component, manifest, configuration or record was changed.
- 2026-12-16: task reset to pending — plan-files named the head-pinned record research/raw/m078-ds-story-inputs.json undeclared by T002 (written by an armed suite T002 declares, read by scripts/showcase-stories-inputs.test.mjs); declared so the closure is closed, and the file is not touched by this task
- 2026-12-16: task reset to pending — plan-files named the head-pinned record research/raw/m078-verdict-claims.json undeclared by T002 (written by an armed suite T002 declares, read by scripts/showcase-stories-inputs.test.mjs); declared so the closure is closed, and the file is not touched by this task
- 2026-12-16: task reset to pending — plan-files named the head-pinned record research/raw/m077-story-explain-inputs.json undeclared by T002 (written by an armed suite T002 declares, read by scripts/showcase-stories-inputs.test.mjs); declared so the closure is closed, and the file is not touched by this task
- 2026-12-16: task reset to pending — plan-files named the head-pinned record research/raw/m076-story-gap-inputs.json undeclared by T002 (written by an armed suite T002 declares, read by scripts/showcase-stories-inputs.test.mjs); declared so the closure is closed, and the file is not touched by this task
- 2026-12-16: task reset to pending — plan-files named the head-pinned record research/raw/m059-record-shapes.json undeclared by T002 (written by an armed suite T002 declares, read by scripts/showcase-stories-inputs.test.mjs); declared so the closure is closed, and the file is not touched by this task
- 2026-12-16: task reset to pending — plan-files named the head-pinned record research/raw/m055-record-shapes.json undeclared by T002 (written by an armed suite T002 declares, read by scripts/showcase-stories-inputs.test.mjs); declared so the closure is closed, and the file is not touched by this task
- 2026-12-16: task reset to pending — the six research/raw records the closure named are the head-pinned recordings this milestone's own later tasks re-capture, and land refuses a declared recording whose capture.head is not the landing head (captureContracts found research/raw/m078-verdict-claims.json, research/raw/m059-record-shapes.json and research/raw/m055-record-shapes.json unpinned and stale), so this task declares the one reader suite the closure names instead - scripts/showcase-stories-inputs.test.mjs - and touches no record
- M080 T002 built at a0026d59c705b1d775ece671970caf8aabc790f2: `apps/angular-ai-devtools/src/showcase/showcase-surfaces.ts` is the one showcase inventory declaration — `SHOWCASE_SURFACES` with exactly six rows and no seventh, in the measured order of the six explainer surfaces of `apps/angular-ai-devtools/src/app/explainer-answer-record.spec.ts`: n1-update-cause (app-n1-update-cause, N1UpdateCauseComponent, apps/angular-ai-devtools/src/app/n1-update-cause.component.ts), n2-signal-provenance (app-n2-signal-provenance, N2SignalProvenanceComponent), n3-di-doctor (app-n3-di-doctor, N3DiDoctorComponent), error-explainer (app-error-explainer, ErrorExplainerComponent), interop (app-interop, InteropComponent) and stale-view (app-stale-view, StaleViewComponent) — each row carrying its surface field first and then component, selector, source and story in the interface order, so no row carries the four-field DS row shape and `DS_COMPONENTS` stays at five rows, nothing under the panel entry imports the declaration, and the file declares no second copy of the row list. The six `apps/angular-ai-devtools/src/showcase/` story files landed as plain CSF with no Storybook import, no play function, no chrome member, no page global, no `stories:` key, no class or component decorator of their own and no second relative import: `apps/angular-ai-devtools/src/showcase/n1-update-cause.stories.ts`, `apps/angular-ai-devtools/src/showcase/n2-signal-provenance.stories.ts`, `apps/angular-ai-devtools/src/showcase/n3-di-doctor.stories.ts`, `apps/angular-ai-devtools/src/showcase/error-explainer.stories.ts`, `apps/angular-ai-devtools/src/showcase/interop.stories.ts` and `apps/angular-ai-devtools/src/showcase/stale-view.stories.ts` — each opening with its own `// story: <path>` line, importing the shipped component from the row own source path through the one relative import `../app/<surface>.component`, naming it as the default export component under the title Panel Showcase/<surface>, declaring the answer The answer the record was taken with. on every surface beside its own recorded fact (the AppCounter cycle of cycleId 1 with the click trigger, the AppCounter check (changeDetection 0, two graph nodes and changedNodeIds 2) for n1-update-cause and n2-signal-provenance, the CartComponent DI path with the CartService provider on the ElementInjector and available true for n3-di-doctor, the captured NG0100 error for error-explainer, the node-1 graph labelled toSignal.source with no edge for interop and the cart total finding written directly in a subscribe callback for stale-view) and carrying three named variants (Default, AnswerShown and its own fact variant) whose args override only declared args. `scripts/showcase-inventory.test.mjs` holds SC1 through the pure readers of `scripts/showcase-stories-readers.mjs` (maskStringLiterals, readStory, readSurfaceSpec and readRecordedFacts) over committed text with no file write, no build and no browser: 16 tests, pass 16, fail 0; it derives the six rows from the declaration without spelling one, resolves each story import to the row source path verbatim, re-reads each selector out of the shipped source, holds the rows to the six measured explainer surfaces and the recorded answer to the readings of the two readers, refuses a second copy of the row list under apps/ or scripts/ naming both files, refuses an empty, comment-only or zero-row search space by name, and proves every real file it read byte-identical by sha256 (391 files). Named mutants, every one applied to an in-memory copy so the tree is never written: a neighbouring component, a copy of the component, a re-export, a class copy declared inside a story, an absent story file, a story naming no component, a seventh row added as story-explain, panel-demo or material-aria, a row removed, a story field emptied, a trimmed, case-folded, Unicode-normalised, HTML-interpreted and coerced value, a second row list, a moved answer, a Storybook import, a chrome member, a page global, a stories key and a play function — each reddening naming the surface, its selector and the file. Three real-tree mutants were run and restored byte-identical by sha256: the interop story file removed (ac971bbe0bdaf48e6eb562eda1927fc689cf09abfeec781666a3446983eddf6c before and after), a story-explain seventh row spliced into the declaration (fcbfa658dc79515db4556292eaae0833eb1f3b1ccf67db4cba2cebc672eee58b before and after) and the n3 story pointed at the stale-view component (fc1ec54b29ebcdca71c1a78ee8e79a88b4434dd8af72bfd2aaa93b02be68d130 before and after). `scripts/gate-integrity.test.mjs` carries one SUITE_DIFF_REASONS row for `scripts/showcase-inventory.test.mjs` appended after its last block so no cited line above moved. No component, service, route, manifest, configuration or record was changed, nothing was installed, no Storybook server, browser or DevTools panel was driven, and the extension output `extension/panel/index.html` was not rebuilt. The one declared suite this task reads and never touches is `scripts/showcase-stories-inputs.test.mjs`: it is declared because plan-files named the six head-pinned records its armed writers hold and land refuses a declared recording whose capture.head is not the landing head, so this task declares the reader suite instead and touches no record — ready.
- Landed paths: `apps/angular-ai-devtools/src/showcase/showcase-surfaces.ts`, `apps/angular-ai-devtools/src/showcase/n1-update-cause.stories.ts`, `apps/angular-ai-devtools/src/showcase/n2-signal-provenance.stories.ts`, `apps/angular-ai-devtools/src/showcase/n3-di-doctor.stories.ts`, `apps/angular-ai-devtools/src/showcase/error-explainer.stories.ts`, `apps/angular-ai-devtools/src/showcase/interop.stories.ts`, `apps/angular-ai-devtools/src/showcase/stale-view.stories.ts`, `scripts/showcase-inventory.test.mjs`, `scripts/gate-integrity.test.mjs`, `scripts/capability-guidance-inputs.test.mjs`, `scripts/ds-panel-unchanged.test.mjs`, `scripts/ds-story-inputs.test.mjs`, `scripts/ds-story-mutants.test.mjs`, `scripts/ds-tokens.test.mjs`, `scripts/prompt-capability-guide.test.mjs`, `scripts/prompt-capability.test.mjs`, `scripts/gate-integrity-default-tasks.test.mjs`, `scripts/head-record.test.mjs`, `scripts/m069-verdict-claims.test.mjs`, `scripts/m078-verdict-claims.test.mjs`, `scripts/outlet-verdict-claims.test.mjs`, `scripts/recordings-manifest.test.mjs`, `scripts/guard-verdict-claims.test.mjs`, `scripts/m067-verdict-claims.test.mjs`, `scripts/m068-verdict-claims.test.mjs`, `scripts/m079-verdict-claims.test.mjs`, `scripts/navigation-blocking.test.mjs`, `scripts/chunk-failure-claims.test.mjs`, `scripts/copy-check.test.mjs`, `scripts/m072-verdict-claims.test.mjs`, `scripts/m073-verdict-claims.test.mjs`, `scripts/m074-verdict-claims.test.mjs`, `scripts/m075-verdict-claims.test.mjs`, `scripts/m076-verdict-claims.test.mjs`, `scripts/m077-verdict-claims.test.mjs`, `scripts/prompt-capability-unchanged.test.mjs`, `scripts/story-explain-inputs.test.mjs`, `apps/angular-ai-devtools/src/app/story-explain.component.spec.ts`, `scripts/story-explain-mutants.test.mjs`, `scripts/story-explain.test.mjs`, `scripts/story-gap-inputs.test.mjs`, `scripts/story-gap-mutants.test.mjs`, `scripts/storybook-mutants.test.mjs`, `scripts/token-baseline.test.mjs`, `apps/angular-ai-devtools/src/app/panel-demo.spec.ts`, `scripts/story-gap.test.mjs`, `scripts/tutor-answer.test.mjs`, `scripts/tutor-record-shapes.test.mjs`, `scripts/guard-record-shapes.test.mjs`, `scripts/outlet-record-shapes.test.mjs`, `scripts/teardown-leak-shapes.test.mjs`, `scripts/tutor-signals-shapes.test.mjs`, `scripts/teardown-leak.test.mjs`, `scripts/showcase-stories-inputs.test.mjs` — each is read from this tree, ready.
