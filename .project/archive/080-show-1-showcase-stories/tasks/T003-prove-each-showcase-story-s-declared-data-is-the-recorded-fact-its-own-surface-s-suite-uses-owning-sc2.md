---
id: T003
title: Prove each showcase story's declared data is the recorded fact its own surface's suite uses, owning SC2
wave: 3
status: done
deps: [T002]
agent: build_T003
base: b07d9d38754fc69b153669ed39f503115ff093ba
worktree: null
task_branch: null
files:
  - scripts/showcase-data.test.mjs
  - scripts/gate-integrity.test.mjs
  - apps/angular-ai-devtools/src/showcase/showcase-surfaces.ts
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

# T003 — Prove each showcase story's declared data is the recorded fact its own surface's suite uses, owning SC2

## Context

Each showcase story T002 landed declares its surface's recorded data; this task proves the data is
the recorded fact the surface's own suite uses (INTENT SC2, C5). The one suite that mounts all six
surfaces is `apps/angular-ai-devtools/src/app/explainer-answer-record.spec.ts`, and the facts it
drives each surface with are its committed text: the answer `'The answer the record was taken
with.'` at `:166`; `cycle()` at `:360-382` (`cycleId: 1`, `startedAt: 0`, trigger `{ kind: 'output',
listenerName: 'click' }`, check `AppCounter`, `changeDetection: 0`, graph nodes `[{ id: 1, kind:
'template', label: 'AppCounter template' }, { id: 2, kind: 'signal', label: 'count' }]`, edge
`{ consumer: 1, producer: 2 }`, `changedNodeIds: ['2']`) for `n1-update-cause` and
`n2-signal-provenance`; `diPath()` at `:393-410` (`CartComponent`, two injectors — `ElementInjector`
with the `CartService` provider and `EnvironmentInjector` — `available: true`) for `n3-di-doctor`;
the captured error `{ code: 'NG0100', message: 'expression changed after it was checked', component:
'CartComponent', timestamp: 1 }` at `:472-485` for `error-explainer`; the graph `{ nodes: [{ id:
'node-1', label: 'toSignal.source' }], edges: [] }` at `:488-496` for `interop`; and the finding
`{ nodeLabel: 'cart', field: 'total', component: 'CartComponent', pattern: 'direct write in
subscribe callback' }` at `:500-510` for `stale-view`. `apps/angular-ai-devtools/src/app/panel-demo.ts:81`
exports `FACTS` carrying 37 keys and naming none of the six (C5), so no fact may come from it.

The six stories T002 landed live under `apps/angular-ai-devtools/src/showcase/`, enumerated from the
declaration at `apps/angular-ai-devtools/src/showcase/showcase-surfaces.ts`, and T001 published the
baseline measurement record with the recorded-fact readings. This
task changes no story, component, declaration or record: it lands the SC2 proof and its
`SUITE_DIFF_REASONS` row and nothing else.

## Approach

- Write `scripts/showcase-data.test.mjs` as the SC2 proof over committed text through the pure
  readers of `scripts/showcase-stories-readers.mjs`, writing no file and building nothing: it reads
  the one declaration, the six showcase story texts, `apps/angular-ai-devtools/src/app/explainer-answer-record.spec.ts`
  and `apps/angular-ai-devtools/src/app/panel-demo.ts` as static text.
- Derive each surface's recorded fact from the one six-surface suite's own committed text — parse
  the answer constant, the `cycle()` object, the `diPath()` object, the `capturedErrors` entry, the
  `processGraph` argument and the `findings` entry from their own lines — and read each showcase
  story's declared data from its own `args` declaration in the story file. Report the story's
  declared data value for value as exact code points, with no trimming, case folding, Unicode
  normalisation, HTML interpretation or coercion, and require it to equal the surface's own recorded
  fact.
- Keep the recorded-fact boundary per surface (E6): each story's declared data must equal the fact
  its own suite drives — the `AppCounter` cycle for `n1-update-cause` and `n2-signal-provenance`,
  the `CartComponent` DI path for `n3-di-doctor`, the `NG0100` captured error for `error-explainer`,
  the `node-1`/`toSignal.source` graph for `interop`, the `cart`/`total` finding for `stale-view` —
  and the answer `'The answer the record was taken with.'` on every surface. No fact from another
  surface, from `panel-demo.ts`'s `FACTS` (which names none of the six) or from a record holding
  markups rather than facts is accepted (E7).
- Refuse an empty or absent fact by name (E8): a story with no declared data, an empty data object,
  or a fact no surface suite records reddens naming the story and the missing fact; a surface
  suite whose recorded fact cannot be found is refused by name rather than compared against an
  empty string. Compare and report as exact code points (E9): quotes, whitespace, markup, non-ASCII
  and punctuation stay as written, so `NG0100`, `toSignal.source`, `AppCounter` and `'The answer the
  record was taken with.'` match only on exact equality.
- Prove the held-out E10 test as a named test: reading the declaration, the six showcase story texts
  and the surface's own suite text twice answers deep-equal rows and facts in the same order, and
  the reading writes nothing into the declaration, the story texts, the suite text or the row
  objects it is handed; a mutant reader that mutates its input or answers in a different order
  reddens naming the field and the second reading.
- Carry the named in-memory mutants, each applied to an in-memory copy so the tree is never written:
  a mutant that inlines different data in a story's declaration reddens naming both the story and
  the recorded fact it changed; a fact borrowed from another surface or from `FACTS` reddens naming
  both the story and the surface whose fact it borrowed; a story with no declared data or an empty
  data object reddens naming the story and the missing fact; a comparison that trims, folds,
  normalises, interprets HTML or coerces reddens naming the field and both values; every empty or
  comment-only search space is refused by name and the suite proves every real file it read
  byte-identical by sha256 at the end.
- Append `scripts/showcase-data.test.mjs`'s `SUITE_DIFF_REASONS` row to
  `scripts/gate-integrity.test.mjs` after its last block so no cited line above moves. Touch no
  story, component, declaration, configuration, manifest or record; install nothing; claim no live
  capture, real model answer, rendered story or driven panel.

- Every suite the pinned-file closure names on a file this task changes is declared here and re-run
  where its assertion moves, so a landing cannot red a suite it did not declare; no earlier assertion
  is weakened and no expected count is loosened.

## Interface contract

None

## Intent coverage

- SC2

## Acceptance criteria

1. `scripts/showcase-data.test.mjs` derives each of the six surfaces' recorded facts from
   `apps/angular-ai-devtools/src/app/explainer-answer-record.spec.ts`'s own committed text and reads
   each showcase story's declared data from its own declaration, reporting the declared data value
   for value as exact code points: the `AppCounter` cycle for `n1-update-cause` and
   `n2-signal-provenance`, the `CartComponent` DI path for `n3-di-doctor`, the `NG0100` captured
   error for `error-explainer`, the `node-1`/`toSignal.source` graph for `interop`, the `cart`/`total`
   finding for `stale-view`, and the answer `'The answer the record was taken with.'` on every
   surface.
2. SC2 is held by `scripts/showcase-data.test.mjs` including held-out E10: each story's declared
   data must equal the recorded fact its own suite drives it with; a mutant that inlines different
   data in a story's declaration reddens naming both the story and the recorded fact it changed
   (E6, E7, E8, E9 and held-out E10).
3. The per-surface boundary holds: a fact borrowed from another surface's suite, from `panel-demo.ts`'s
   `FACTS` (which carries no key for any of the six) or from a record holding markups rather than
   facts reddens naming both the story and the surface whose fact it borrowed; no invented,
   defaulted or coerced fact is accepted (E7).
4. A story with no declared data, an empty data object or a fact no surface suite records reddens
   naming the story and the missing fact, and a surface suite whose recorded fact cannot be found is
   refused by name rather than compared against an empty string (E8).
5. Story data and the recorded fact are compared and reported as exact code points — quotes,
   whitespace, markup, non-ASCII and punctuation stay as written, so `NG0100`, `toSignal.source`,
   `AppCounter` and `'The answer the record was taken with.'` match only on exact equality with no
   trimming, case folding, normalisation or coercion; a mutant comparison that trims, folds,
   normalises, interprets HTML or coerces reddens naming the field and both values (E9).
6. The held-out E10 test proves two readings of the declaration, the six story texts and the surface
   suite text answer deep-equal rows and facts in the same order and that the reading writes nothing
   into the declaration, story texts, suite text or row objects it is handed; a mutant reader that
   mutates its input or reorders its answer reddens naming the field and the second reading.
7. Every mutant is applied to an in-memory copy (the tree is never written), every empty or
   comment-only search space is refused by name, the suite imports the pure readers of
   `scripts/showcase-stories-readers.mjs`, and its last test proves every real file it read
   byte-identical by sha256; `scripts/gate-integrity.test.mjs` carries the suite's
   `SUITE_DIFF_REASONS` row appended after its last block, moving no cited line above it.
8. The Verify runs the suite, `npm run check` and ends with `npx prettier --check` on every touched
   file; the Log records the per-surface facts read, the named mutants, the green readings and that
   no story, component, declaration, configuration, manifest or record was changed.

## Verify

```bash
node --test scripts/showcase-data.test.mjs && npm run check && npx prettier --check scripts/showcase-data.test.mjs scripts/gate-integrity.test.mjs
```

## Log

- pending — sliced by the planner at M080's plan gate. This Log records the six surfaces' recorded facts as read from the surface suite, the stories' declared data readings, the named mutants, the held-out idempotency reading, the suite's green result and that no story, declaration, manifest or record was changed.
- 2026-12-16: task reset to pending — plan-files named six head-pinned records undeclared by T003 - research/raw/m078-ds-story-inputs.json, research/raw/m078-verdict-claims.json, research/raw/m077-story-explain-inputs.json, research/raw/m076-story-gap-inputs.json, research/raw/m059-record-shapes.json and research/raw/m055-record-shapes.json (written by armed writer suites T003 declares, read by scripts/showcase-stories-inputs.test.mjs) - and land refuses a declared recording whose capture.head is not the landing head, so this task declares the one reader suite scripts/showcase-stories-inputs.test.mjs instead and touches no record
- M080 T003 built on this task's reset commit: `scripts/showcase-data.test.mjs` holds SC2 (E6-E9 and held-out E10) over committed text through the pure readers of `scripts/showcase-stories-readers.mjs` (maskStringLiterals, readStory, readRecordedFacts and readSurfaceSpec) with no file write, no build and no browser. The recorded facts are derived from `apps/angular-ai-devtools/src/app/explainer-answer-record.spec.ts` own committed text: the answer "The answer the record was taken with."; the AppCounter cycle (cycleId 1, startedAt 0, trigger {kind: "output", listenerName: "click"}, one check componentName "AppCounter", className "AppCounter", changeDetection 0, graph nodes [{id: 1, kind: "template", label: "AppCounter template"}, {id: 2, kind: "signal", label: "count"}], edge {consumer: 1, producer: 2}, changedNodeIds ["2"]) for n1-update-cause and n2-signal-provenance; the CartComponent diPath (path[0] id 0 with metadata {source: "ElementInjector", type: "element"} and provider {token: "CartService", isViewProvider: false, provider: null}, path[1] id 1 with metadata {source: "EnvironmentInjector", type: "environment"} and no provider, available true) for n3-di-doctor; the captured NG0100 error ({code: "NG0100", message: "expression changed after it was checked", component: "CartComponent", timestamp: 1}) for error-explainer; the node-1/toSignal.source graph ({nodes: [{id: "node-1", label: "toSignal.source"}], edges: []}) for interop; the cart/total finding ({nodeLabel: "cart", field: "total", component: "CartComponent", pattern: "direct write in subscribe callback"}) for stale-view; and panel-demo.ts FACTS carries 24 keys as read through readRecordedFacts and names none of the six surfaces (FACTS 24 key(s), 0 naming a surface). Each showcase story enumerated from `apps/angular-ai-devtools/src/showcase/showcase-surfaces.ts` (n1-update-cause, n2-signal-provenance, n3-di-doctor, error-explainer, interop, stale-view) declares the recorded answer and its own surface recorded fact verbatim, reported value for value as exact code points with no trimming, case folding, Unicode normalisation, HTML interpretation or coercion. Named in-memory mutants, the tree never written: a story inlining different data at cycle.cycleId, cycle.startedAt, diPath.available, error.code, graph.nodes[0].label, finding.field and answer, plus an in-place cycleId mutant of the n1 story text; a fact borrowed from another surface (n3 declaring the n1/n2 cycle in place of diPath and as the diPath value, stale-view declaring the error-explainer error), an extra arg named by a panel-demo.ts FACTS key, and an answer borrowed from the markups record `research/raw/m070-answer-blocks.json`; a story with no args object, an empty args object, a missing graph arg, an unknown unrecordedFact arg and an absent story text; a surface suite whose cycle() or diPath() declaration is removed, whose recorded answer is emptied and whose recorded cycle object is emptied, each refused by name rather than compared against an empty string; and a trimmed, case-folded, Unicode-normalised (fullwidth e), HTML-entity, markup-wrapped and coerced (string for number) value beside the loosened trim, fold, normalise, HTML and coerce comparators proved to tolerate what the exact comparator refuses. Held-out E10: two readings of the declaration, the six story texts, the routes, panel-demo.ts and the markups record answer deep-equal rows and facts in the same order (6 rows, 7 recorded fact roots); the handed declaration rows, measured rows and recorded facts are deep-frozen and unchanged across two readings; a mutant reader reordering its answer on the second reading reddens naming rows[0].surface and the second reading, and a mutant reader mutating the measuredRows[0].selector it is handed reddens naming inputs.measuredRows[0].selector and the second reading. Green readings: node --test scripts/showcase-data.test.mjs 11 tests, pass 11, fail 0; `scripts/showcase-inventory.test.mjs` 16 tests pass 16 and `scripts/showcase-stories-inputs.test.mjs` 24 tests pass 24 still green; npm run check exit 0; prettier --check on the touched files clean. Real-tree mutants restored byte-identical by sha256: the n3 story available true to false mutation of `apps/angular-ai-devtools/src/showcase/n3-di-doctor.stories.ts` (fc1ec54b29ebcdca71c1a78ee8e79a88b4434dd8af72bfd2aaa93b02be68d130 before and after; 11 tests, pass 5, fail 6, naming the n3 story and diPath fact) and the appended SUITE_DIFF_REASONS row of `scripts/gate-integrity.test.mjs` stripped and restored (dbcb0efcb05955c33b30d86b5e51c5d773d8dd7f3216e20852183cf8cf31cf96 before and after; T004 AC4 reddened naming scripts/showcase-data.test.mjs as a suite with no SUITE_DIFF_REASONS row). `scripts/gate-integrity.test.mjs` carries the suite's SUITE_DIFF_REASONS row appended after its last block so no cited line above moved. No story, component, declaration, configuration, manifest or record was changed; nothing was installed; no browser, Storybook server or DevTools panel was driven; the extension panel output was not rebuilt. The one declared suite this task reads and never touches is `scripts/showcase-stories-inputs.test.mjs`: it is declared because plan-files named the six head-pinned records its armed writers hold and land refuses a declared recording whose capture.head is not the landing head, so this task declares the reader suite instead and touches no record — ready.
- Landed paths: `scripts/showcase-data.test.mjs`, `scripts/gate-integrity.test.mjs`, `apps/angular-ai-devtools/src/showcase/showcase-surfaces.ts`, `scripts/capability-guidance-inputs.test.mjs`, `scripts/ds-panel-unchanged.test.mjs`, `scripts/ds-story-inputs.test.mjs`, `scripts/ds-story-mutants.test.mjs`, `scripts/ds-tokens.test.mjs`, `scripts/prompt-capability-guide.test.mjs`, `scripts/prompt-capability.test.mjs`, `scripts/gate-integrity-default-tasks.test.mjs`, `scripts/head-record.test.mjs`, `scripts/m069-verdict-claims.test.mjs`, `scripts/m078-verdict-claims.test.mjs`, `scripts/outlet-verdict-claims.test.mjs`, `scripts/recordings-manifest.test.mjs`, `scripts/guard-verdict-claims.test.mjs`, `scripts/m067-verdict-claims.test.mjs`, `scripts/m068-verdict-claims.test.mjs`, `scripts/m079-verdict-claims.test.mjs`, `scripts/navigation-blocking.test.mjs`, `scripts/chunk-failure-claims.test.mjs`, `scripts/copy-check.test.mjs`, `scripts/m072-verdict-claims.test.mjs`, `scripts/m073-verdict-claims.test.mjs`, `scripts/m074-verdict-claims.test.mjs`, `scripts/m075-verdict-claims.test.mjs`, `scripts/m076-verdict-claims.test.mjs`, `scripts/m077-verdict-claims.test.mjs`, `scripts/prompt-capability-unchanged.test.mjs`, `scripts/story-explain-inputs.test.mjs`, `apps/angular-ai-devtools/src/app/story-explain.component.spec.ts`, `scripts/story-explain-mutants.test.mjs`, `scripts/story-explain.test.mjs`, `scripts/story-gap-inputs.test.mjs`, `scripts/story-gap-mutants.test.mjs`, `scripts/storybook-mutants.test.mjs`, `scripts/token-baseline.test.mjs`, `apps/angular-ai-devtools/src/app/panel-demo.spec.ts`, `scripts/story-gap.test.mjs`, `scripts/tutor-answer.test.mjs`, `scripts/tutor-record-shapes.test.mjs`, `scripts/guard-record-shapes.test.mjs`, `scripts/outlet-record-shapes.test.mjs`, `scripts/teardown-leak-shapes.test.mjs`, `scripts/tutor-signals-shapes.test.mjs`, `scripts/teardown-leak.test.mjs`, `scripts/showcase-stories-inputs.test.mjs` — each is read from this tree, ready.
