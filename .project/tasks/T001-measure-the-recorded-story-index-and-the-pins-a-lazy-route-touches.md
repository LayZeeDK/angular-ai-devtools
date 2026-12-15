---
id: T001
title: Measure the recorded story index and the pins a new lazy route touches
wave: 1
status: done
deps: []
agent: build_T001
base: f950f778310136c5d7d791bdaabd442ce911bf05
worktree: null
task_branch: null
files:
  - apps/angular-ai-devtools-extension-e2e/src/extension.spec.ts
  - apps/angular-ai-devtools-extension-e2e/src/storybook-preview.spec.ts
  - apps/angular-ai-devtools/src/app/answer-block.component.spec.ts
  - apps/angular-ai-devtools/src/app/explainer-answer-record.spec.ts
  - apps/angular-ai-devtools/src/app/harness-loader-measure.spec.ts
  - apps/angular-ai-devtools/src/app/panel-demo.spec.ts
  - research/raw/m077-story-explain-inputs.json
  - scripts/answer-block.test.mjs
  - scripts/answer-record-shape.test.mjs
  - scripts/chunk-failure-claims.test.mjs
  - scripts/copy-check.test.mjs
  - scripts/ds-tokens.test.mjs
  - scripts/extension-playwright-assertions.test.mjs
  - scripts/gate-integrity-default-tasks.test.mjs
  - scripts/gate-integrity.test.mjs
  - scripts/guard-record-shapes.test.mjs
  - scripts/guard-verdict-claims.test.mjs
  - scripts/head-record.test.mjs
  - scripts/m067-verdict-claims.test.mjs
  - scripts/m068-verdict-claims.test.mjs
  - scripts/m069-verdict-claims.test.mjs
  - scripts/m072-verdict-claims.test.mjs
  - scripts/m073-verdict-claims.test.mjs
  - scripts/m074-verdict-claims.test.mjs
  - scripts/m075-verdict-claims.test.mjs
  - scripts/m076-verdict-claims.test.mjs
  - scripts/navigation-blocking.test.mjs
  - scripts/outlet-record-shapes.test.mjs
  - scripts/outlet-verdict-claims.test.mjs
  - scripts/recordings-manifest.test.mjs
  - scripts/recordings.json
  - scripts/story-explain-inputs.test.mjs
  - scripts/story-gap-inputs.test.mjs
  - scripts/story-gap-mutants.test.mjs
  - scripts/story-gap.test.mjs
  - scripts/storybook-index.test.mjs
  - scripts/storybook-mutants.test.mjs
  - scripts/storybook-reader.test.mjs
  - scripts/teardown-leak-shapes.test.mjs
  - scripts/teardown-leak.test.mjs
  - scripts/token-baseline.test.mjs
  - scripts/tutor-answer.test.mjs
  - scripts/tutor-record-shapes.test.mjs
  - scripts/tutor-signals-shapes.test.mjs
---

# T001 — Measure the recorded story index and the pins a new lazy route touches

## Context

M077 explains one story from the story index answer the panel already receives, and the story
index answer carries each story as only `{ id, title }` — no args, no argTypes and no variants
anywhere (INTENT C1, C2). `extension/storybook-index.js:147-169` reduces every index entry to those
two fields and `:198-207` builds the six-field answer. The recorded fixture index is
`research/raw/m075-storybook-preview.json`, `fixture.storyIndex`, and it holds three entries:
`storybook-fixture--default` and `storybook-fixture--labeled` sharing the title
`Storybook Fixture — café <b>bold</b>`, and `example--default` titled `storybook-fixture--labeled`
(INTENT C2). No Storybook application, package, configuration or `.stories.*` file exists; M078
`ds-story-variants` adds it (`.project/ROADMAP.md:2646-2659`), `research/raw/m076-story-gap-inputs.json`
`measured.storyFiles` is 0, and `grep -ic storybook package.json package-lock.json` prints
`package.json:0` and `package-lock.json:0` (INTENT C3).

The derivations this milestone's join will answer are stated now by measurement: a story's derived
component name is the leading segment of its `id` before the first `--` (the whole `id` where it
carries none), its derived variant name is the remainder after that first `--` or the named absence
`no-variant-in-id` where none or empty, and its variants are the index's own entries whose derived
component name equals that component, in the index's own order, with their count. Over the recorded
fixture index the three entries derive components `storybook-fixture`, `storybook-fixture` and
`example`, variants `default`, `labeled` and `default`, variant rows of length 2, 2 and 1 in the
index's own order, and the named absence of declared args `no-declared-args` (INTENT C2, SC3).

The pins a new lazy panel route touches are measured at this head (INTENT C6):
`apps/angular-ai-devtools/src/app/app.routes.ts:18-112` declares the 40 `PANEL_SURFACES` names and
`:144-148` spreads them into `appRoutes`; `apps/angular-ai-devtools/src/app/panel-demo.ts` declares
the 40 `LOADERS` keys; the table writes out nine non-surface route literals, so `orderedPaths` is 49;
`research/raw/m061-surface.json` `counts` read `panelSurfaces` 40, `loaderKeys` 40, `orderedPaths` 49,
`digestRows` 204, `paneSentences` 0, `copyRecordSurfaces` 31 and `copyRecordSentencesCompared` 213;
`scripts/panel-bundle-budget.test.mjs:110-134` declares M076's cumulative 68.30 kB over the 535.44 kB
baseline with a 603.74 kB ceiling; `scripts/recordings.json` carries 34 rows. No story-explain code,
route, view or record exists at this head: `git grep -n -E 'story-explain|story explain' -- . ':!.project'`
exits 1. The DevTools panel is not driven and no assertion here claims it: its limit is stated at
`apps/angular-ai-devtools-extension-e2e/src/devtools-limit.ts:8-9` and the panel's lack of a
page-request transport at `apps/angular-ai-devtools/src/app/page-reads.ts:91-92`.

## Approach

- Write `scripts/story-explain-inputs.test.mjs` as a `node:test` suite with one armed capture behind
  `M077_CAPTURE=1`, in the shape `scripts/story-gap-inputs.test.mjs` uses: the unarmed run derives
  every value from the records and the tree and asserts the committed record is exactly what this
  head derives and that its own bytes did not move; the armed run re-derives, writes the record only
  when a value moved, and a second armed run moves no byte.
- Read `research/raw/m075-storybook-preview.json`'s `fixture.storyIndex` verbatim and record the three
  entries as the index carries them, each with its derived component name and derived variant name
  (`storybook-fixture`/`default`, `storybook-fixture`/`labeled`, `example`/`default`), and record what
  the index carries and does not carry: every entry has exactly `id` and `title`, no entry carries
  `args`, `argTypes` or `variants`, and `no-declared-args` is the named absence of declared args.
- Derive and record, per entry, the variants the index's own entries yield for its derived component
  in the index's own order — `storybook-fixture--default` and `storybook-fixture--labeled` each carry
  the two rows `default` then `labeled` with count 2, and `example--default` carries the one row
  `default` with count 1 — and assert the fixture's total count of 3 is no story's variant count
  except where a component owns all three entries.
- Measure and record the pins a new lazy route touches, re-measured from the tree on every run rather
  than typed: 40 panel surfaces, 40 loader keys, 9 written route literals, 49 ordered paths, 204
  digest rows, 31 copy-record surfaces and 213 sentences compared, the declared 603.74 kB ceiling over
  the 535.44 kB baseline parsed from the budget suite's own constants, 34 recordings rows, no
  `.stories.*` file, no Storybook package, no content-script declaration carrying `all_frames`, and
  the pre-join absence of any story-explain code (a `git grep` over the tree excluding the
  project-directory and this task's own files exits 1 with 0 matches).
- Publish `research/raw/m077-story-explain-inputs.json` with `schema`, `milestone: 'M077'`,
  `task: 'T001'`, `question`, `capture` (`command`, `check`, `records`, `head` from
  `git rev-parse HEAD`, `armedBy: 'M077_CAPTURE=1'`, `reading` holding `head` to `capture.head` rather
  than HEAD), `storyIndex` (the three entries verbatim with the record and pointer they come from and
  their derived names), `derived` (per-id explanation yields: story fields, variant rows in index
  order, variant counts, and the args absence `no-declared-args`) and `measured` (the counts and
  absences above).
- Land this record's own row in `scripts/recordings.json` in this same task, naming
  `scripts/story-explain-inputs.test.mjs` and `M077_CAPTURE=1`, beside the existing rows and dropping
  none — `scripts/recordings-manifest.test.mjs` requires a row for every record carrying an armed
  capture. Append this suite's `SUITE_DIFF_REASONS` row to `scripts/gate-integrity.test.mjs` after the
  last `Object.assign` block, so no cited line above moves.
- Touch no product source under the panel app or the extension, install nothing, and write no other
  record. The ids, titles and derived names are carried as the exact code points the record holds —
  nothing trimmed, folded, normalised or interpreted.

- Every suite the pinned-file closure names on a file this task changes is declared here and re-run
  where its assertion moves, so a landing cannot red a suite it did not declare; no earlier assertion
  is weakened and no expected count is loosened.

## Interface contract

None

## Intent coverage

- None

## Acceptance criteria

1. `scripts/story-explain-inputs.test.mjs` runs unarmed over the committed tree and derives every
   field of `research/raw/m077-story-explain-inputs.json` from
   `research/raw/m075-storybook-preview.json` and the tree, asserting the record is exactly what this
   head derives and that its own bytes did not move; the arm `M077_CAPTURE=1` re-derives and writes
   only on a moved value, a second armed run moves no byte, and its own mutants — a changed derived
   name, a changed variant count, a dropped story entry or a fabricated pin — redden naming the value
   that moved.
2. The recorded fixture facts are the M075 `fixture.storyIndex` entries verbatim with the derived
   component names `storybook-fixture`, `storybook-fixture`, `example` and variant names `default`,
   `labeled`, `default`; every entry carries exactly `id` and `title` and no `args`, `argTypes` or
   `variants`; the named absence `no-declared-args` is recorded; the per-entry variants rows are the
   two `storybook-fixture` entries in index order (count 2) and the one `example` entry (count 1);
   the title is never a key; and a mutant deriving a value from a title, a substring or a case-fold
   reddens naming the entry it changed.
3. The measured pins are re-measured from the tree and recorded: 40 panel surfaces, 40 loader keys,
   9 written route literals, 49 ordered paths, 204 digest rows, 31 copy-record surfaces, 213
   sentences compared, the 603.74 kB ceiling over the 535.44 kB baseline, 34 recordings rows, 0
   `.stories.*` files, 0 Storybook package entries, 0 content-script declarations carrying
   `all_frames`, and the pre-join story-explain `git grep` exit code 1 with 0 matches; a mutant
   changing any count reddens naming the count it reported against the tree's own reading.
4. `scripts/recordings.json` carries one added row for `research/raw/m077-story-explain-inputs.json`
   naming `scripts/story-explain-inputs.test.mjs` and `M077_CAPTURE=1`, no earlier row is dropped and
   `node --test scripts/recordings-manifest.test.mjs` is green; `scripts/gate-integrity.test.mjs`
   carries a `SUITE_DIFF_REASONS` row for the new suite appended after its last block, moving no cited
   line above it.
5. The Verify runs the armed capture and the unarmed suite and manifest suite, `npm run check` and
   `npx prettier --check` on every touched file; the Log records the before and after bytes and
   sha256 of the record, the head captured, the derived component and variant names, the variant
   counts and every measured pin, the row landed, and that the placeholder Log names no path.

## Verify

```bash
M077_CAPTURE=1 node --test scripts/story-explain-inputs.test.mjs && node --test scripts/story-explain-inputs.test.mjs scripts/recordings-manifest.test.mjs && npm run check && npx prettier --check scripts/story-explain-inputs.test.mjs research/raw/m077-story-explain-inputs.json scripts/recordings.json scripts/gate-integrity.test.mjs
```

## Log

- pending — sliced by the planner at M077's plan gate. This Log records the before and after bytes and sha256 of the measurement record, the head it was captured at, the three entries' derived component and variant names and variant counts, the measured surface, route, digest and budget counts, the manifest row landed, and that the unarmed run and the manifest suite passed.
- T001 landed. The measurement record `research/raw/m077-story-explain-inputs.json` was absent before its first armed capture (0 bytes, no sha256) and is 5482 bytes with sha256 `993eabe75fc8e72d28864b82e6e43ba30f6f1f61d4b9692da4afd006a5957683` after it; the unarmed run and a second and third armed run left those 5482 bytes and that sha256 unchanged. Captured head `07e55c233c9d5c9ce69589a8a521271bd4e9150e` (`M077_CAPTURE=1` armed the only write; the unarmed run wrote nothing). Story index: the three entries of the M075 record's `fixture.storyIndex` verbatim — `storybook-fixture--default` and `storybook-fixture--labeled` sharing the title `Storybook Fixture — café <b>bold</b>`, and `example--default` carrying the title `storybook-fixture--labeled` — with derived component names `storybook-fixture`, `storybook-fixture` and `example` (the leading segment before the first `--`, or the whole id where it carries none) and derived variant names `default`, `labeled` and `default` (the remainder after that first `--`, or `no-variant-in-id` where none or empty); every entry carries exactly id and title and no args, argTypes or variants, and the named absence `no-declared-args` is recorded for every story. Variant rows in the index's own order: `default` then `labeled` for each of the two `storybook-fixture` stories (counts 2 and 2) and `default` for `example--default` (count 1), with the fixture's total 3 no story's variant count. Measured from the tree: 40 panel surfaces, 40 loader keys, 9 written route literals, 49 ordered paths, 204 digest rows, 31 copy-record surfaces and 213 sentences compared; declared bundle ceiling 603.74 kB over the 535.44 kB baseline (M076 cumulative move 68.30 kB); 34 recordings rows beside this record's own row; 0 `.stories.*` files; 0 Storybook package mentions (package.json 0, package-lock.json 0); 3 content-script declarations with 0 carrying `all_frames`; and the story-explain `git grep` over the tree excluding `.project` and this task's own four files exited 1 with 0 matches. Manifest row landed in `scripts/recordings.json` for `research/raw/m077-story-explain-inputs.json` naming suite `scripts/story-explain-inputs.test.mjs` and arm `M077_CAPTURE=1`, beside all 34 earlier rows with none dropped (35 rows total); the census reason row landed in `scripts/gate-integrity.test.mjs` appended after its last block, moving no cited line above it. `scripts/story-explain-inputs.test.mjs` (15 tests armed, 14 unarmed, 0 failures) and `node --test scripts/recordings-manifest.test.mjs` (7 tests, 0 failures) passed, with all mutants reddening by name (a changed derived component name, a changed derived variant name, a changed variant count, a dropped story entry, a title-derived, substring and case-folded derivation, and every measured pin reported against the tree's own reading); a mutant of the record's first variant count (2 to 3) reddened the unarmed suite naming `derived.stories[0].variantCount` and was restored byte-identically to the same sha256. The placeholder Log line above names no path.
- Landed paths: `apps/angular-ai-devtools-extension-e2e/src/extension.spec.ts`, `apps/angular-ai-devtools-extension-e2e/src/storybook-preview.spec.ts`, `apps/angular-ai-devtools/src/app/answer-block.component.spec.ts`, `apps/angular-ai-devtools/src/app/explainer-answer-record.spec.ts`, `apps/angular-ai-devtools/src/app/harness-loader-measure.spec.ts`, `apps/angular-ai-devtools/src/app/panel-demo.spec.ts`, `research/raw/m077-story-explain-inputs.json`, `scripts/answer-block.test.mjs`, `scripts/answer-record-shape.test.mjs`, `scripts/chunk-failure-claims.test.mjs`, `scripts/copy-check.test.mjs`, `scripts/ds-tokens.test.mjs`, `scripts/extension-playwright-assertions.test.mjs`, `scripts/gate-integrity-default-tasks.test.mjs`, `scripts/gate-integrity.test.mjs`, `scripts/guard-record-shapes.test.mjs`, `scripts/guard-verdict-claims.test.mjs`, `scripts/head-record.test.mjs`, `scripts/m067-verdict-claims.test.mjs`, `scripts/m068-verdict-claims.test.mjs`, `scripts/m069-verdict-claims.test.mjs`, `scripts/m072-verdict-claims.test.mjs`, `scripts/m073-verdict-claims.test.mjs`, `scripts/m074-verdict-claims.test.mjs`, `scripts/m075-verdict-claims.test.mjs`, `scripts/m076-verdict-claims.test.mjs`, `scripts/navigation-blocking.test.mjs`, `scripts/outlet-record-shapes.test.mjs`, `scripts/outlet-verdict-claims.test.mjs`, `scripts/recordings-manifest.test.mjs`, `scripts/recordings.json`, `scripts/story-explain-inputs.test.mjs`, `scripts/story-gap-inputs.test.mjs`, `scripts/story-gap-mutants.test.mjs`, `scripts/story-gap.test.mjs`, `scripts/storybook-index.test.mjs`, `scripts/storybook-mutants.test.mjs`, `scripts/storybook-reader.test.mjs`, `scripts/teardown-leak-shapes.test.mjs`, `scripts/teardown-leak.test.mjs`, `scripts/token-baseline.test.mjs`, `scripts/tutor-answer.test.mjs`, `scripts/tutor-record-shapes.test.mjs`, `scripts/tutor-signals-shapes.test.mjs` — each is read from this tree, ready.
