---
id: T004
title: Add the mutants that prove each criterion's check bites
wave: 4
status: pending
deps: [T002, T003]
agent: null
base: null
worktree: null
task_branch: null
files:
  - apps/angular-ai-devtools/src/app/panel-demo.spec.ts
  - apps/angular-ai-devtools/src/app/panel-story-gap.ts
  - extension/story-gap.js
  - research/raw/m076-story-gap-inputs.json
  - scripts/chunk-failure-claims.test.mjs
  - scripts/copy-check.test.mjs
  - scripts/ds-tokens.test.mjs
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
  - scripts/navigation-blocking.test.mjs
  - scripts/outlet-record-shapes.test.mjs
  - scripts/outlet-verdict-claims.test.mjs
  - scripts/recordings-manifest.test.mjs
  - scripts/story-gap-mutants.test.mjs
  - scripts/storybook-mutants.test.mjs
  - scripts/teardown-leak-shapes.test.mjs
  - scripts/teardown-leak.test.mjs
  - scripts/token-baseline.test.mjs
  - scripts/tutor-answer.test.mjs
  - scripts/tutor-record-shapes.test.mjs
  - scripts/tutor-signals-shapes.test.mjs
  - scripts/story-gap-inputs.test.mjs
  - scripts/story-gap.test.mjs
---

# T004 — Add the mutants that prove each criterion's check bites

## Context

The intent names one mutant per criterion and none of them exists yet. SC1's: a mutant that reports an
uncovered component as covered — dropping it from the uncovered list or matching it by a title, a
substring, a case-fold or any key other than the derived key — reddens naming the component (E1, E4,
E6, N1, N5). SC2's: a mutant that drops an unknown-component story or joins by title reddens naming
its id (E7, E9, E11, N2). SC3's: a mutant that adds a remedy, a suggested story, a scaffolded file or
a generated file to the answer or the pane reddens naming it, and the charter veto "No code generation
of any kind" stands (`.project/CHARTER.md:58-60`, E12, E13, N3). SC4's: a mutant returning an empty
list, count 0 or every component uncovered in place of an absent input's reason word reddens naming
the absence it replaced (E14, E15, E16, E17, N4).

The two files the mutants act on are the pure join `extension/story-gap.js` T002 published — which
reads only the two inputs it is handed, no DOM, no page global, no URL, no network and no third
record (E21) — and the display module `apps/angular-ai-devtools/src/app/panel-story-gap.ts` T003
published, whose whole copy is a label table and which reads no page, record or global. The recorded
fixture pair `research/raw/m076-story-gap-inputs.json` T001 published supplies the inputs the mutants
are exercised over. The shape to copy is `scripts/storybook-mutants.test.mjs`: it bootstraps the
committed files from their own text, applies every mutation to an in-memory or temporary copy, proves
the untouched files pass first, and closes with a byte-identity check by sha256 and a cleanup of every
temporary copy. No DevTools-panel claim is made anywhere here (N6) and no fixture or page-side file is
written (N7).

## Approach

- Write `scripts/story-gap-mutants.test.mjs` as a `node:test` suite in the shape of
  `scripts/storybook-mutants.test.mjs`: it loads the committed `extension/story-gap.js` from its own
  text in a bare context, evaluates the committed `panel-story-gap.ts` under node's type stripping,
  reads the recorded fixture pair for its inputs, refuses an empty search space by name rather than
  passing over nothing, and holds every real file it read byte-identical by sha256 at the end with
  every throwaway copy removed.
- The SC1 and SC2 behavioral mutants act on in-memory copies of the join, each proved red against the
  untouched join first and naming the component or the id it moved: an uncovered component dropped
  from the uncovered list; a component matched by a story's `title`; a component matched by a
  substring or a case-fold; an unknown-component story dropped from the unknown list; an unknown story
  matched by its `title`; and a title-as-key join that covers a story whose derived name matches no
  component. Each mutates the derivation or the comparison in a copy and reddens a landed pin naming
  the component or the story id it reported wrong.
- The SC3 mutants act on in-memory copies of the join's answer and of the pane: a `remedy` field added
  to the join's answer; a `suggestedStory` field added; a `generatedFile` field added; and a sentence
  or row added to the pane that names a remedy, a suggested story or a file to generate. Each reddens
  a pin naming the offending key or string and the surface it was added to. The suite also holds that
  every line the pane writes is a label from its own table or a value the answer carries, and that a
  gap row carries only the component `name` or the story `id` and a named absence only its reason word
  (E12, E13, N3, N7).
- The absence mutants replace a named absence with an empty gap answer: an empty `uncovered` and
  `unknown` list, a count of 0, or every component named uncovered in place of a story index answer in
  M075's `storybook-absent` or `index-unreadable` state and in place of an unreadable component
  record; each reddens naming the absence word it replaced (E14, E15, E16, E17, N4).
- The purity scanner strips comments from the join's committed text and the pane's committed text and
  refuses the join any DOM access, page global, URL pattern or network call and the pane any page
  read, record read or global read, naming the file and the token it found; a mutant copy of the join
  adding a `document` read, a URL pattern such as `iframe.html`, or a `fetch(` call, and a mutant copy
  of the pane naming a global or a record path, each redden the scan naming what it found (E21). The
  join is never edited on disk and the recorded inputs are never written.
- Add the suite's `SUITE_DIFF_REASONS` row to `scripts/gate-integrity.test.mjs` in this same task,
  appended after its last block so no cited line above moves.
- Touch no product source, no record, no dependency and no manifest; nothing is installed and no record
  is re-derived here.

- Every suite the pinned-file closure names on a file this task changes is declared here and re-run
  where its assertion moves, so a landing cannot red a suite it did not declare; no earlier assertion
  is weakened and no expected count is loosened.

## Interface contract

Byte-identical across the tasks that share it:

```js
// extension/story-gap.js — the pure story-gap join over the panel's component record and M075's story index answer
function storyGap(storyIndexAnswer, componentRecord) {
  return { state, uncovered, unknown, reason, observed };
}
```

`state` is one of `gap`, `covered`, `storybook-absent`, `index-unreadable` or `record-unreadable`: `gap` and `covered` answer a readable pair — the story index answer is M075's `index` state with string `id` rows and the component record's `source` is `{ state: 'read' }` with every entry carrying a usable string `name` — with `gap` when `uncovered` or `unknown` holds at least one row and `covered` when both are empty; the other three states are the named absences.

`uncovered` is the component `name` strings the record carries that no story's derived component name equals, one row per distinct name at its first occurrence in the record's own order, and `null` in every absence state.

`unknown` is the story `id` strings whose derived component name equals no component `name` the record carries, one row per index entry in the index's own order, and `null` in every absence state.

The join key is derived, never assumed: a story's derived component name is the leading segment of its `id` before the first `--` (the whole `id` where it carries no `--`), compared code-point for code-point with a component's `name`, with no trimming, case-folding, Unicode normalisation, substring matching or title matching.

`reason` is `null` exactly in the `gap` and `covered` states and one of the closed reason words below otherwise.

Reason words, closed set: `no-storybook-preview-global` for a story index answer in M075's `storybook-absent` state; `story-index-unreadable` for a story index answer in M075's `index-unreadable` state; `reading-not-taken` where the join was given no readable story index answer, including a state or shape outside M075's closed set; `agent-not-installed`, `no-profiler`, `enumerate-without-getter`, `unreadable-source` and `unreadable-record` for an unreadable component record, with `unreadable-record` also where an entry carries no usable `name`. Where both inputs are unreadable, the story index absence is answered first.

`observed` quotes the two inputs the join was handed and adds nothing.

The join reads only the two inputs it is handed — no DOM, no page global, no URL, no network and no third record — and is published on the global object of whatever world loaded it as `globalThis.angularAiStoryGap` and `globalThis.storyGap`.

## Intent coverage

- SC3

## Acceptance criteria

1. `scripts/story-gap-mutants.test.mjs` loads the committed join from its own text and the committed
   pane under type stripping, reads the recorded fixture pair, runs the untouched files first so a pin
   that was never green reddens here, proves every real file it read byte-identical by sha256 and
   removes every throwaway copy; an empty or missing search space is refused by name rather than
   passing over nothing.
2. SC3 lands as the no-code-generation proof: a mutant adding a `remedy`, a `suggestedStory` or a
   `generatedFile` field to an in-memory copy of the join's answer reddens naming the key it added,
   and a mutant adding a remedy sentence, a suggested story or a file to generate to an in-memory copy
   of the pane reddens naming the string and the surface; every line the pane writes is a label from
   its own table or a value the answer carries, a gap row carries only the component `name` or the
   story `id` and a named absence carries only its reason word; no remedy, suggested story, scaffolded
   file, generated file, template, cause or command is named (E12, E13, N3, N7).
3. The SC1 and SC2 mutants redden by name against the untouched join: an uncovered component dropped
   from the uncovered list, matched by a story's `title`, by a substring or by a case-fold each redden
   naming the component; an unknown-component story dropped from the unknown list, matched by its
   `title`, or covered by a title-as-key join each redden naming its id (E1, E4, E6, E7, E9, E11, N1,
   N2, N5).
4. The absence mutants redden by name: an empty gap list, a count of 0 or every component named
   uncovered standing in place of `no-storybook-preview-global`, `story-index-unreadable`,
   `reading-not-taken` or a component record's closed reason word reddens naming the absence word it
   replaced (E14, E15, E16, E17, N4).
5. The purity scan refuses the join any DOM access, page global, URL pattern or network call and the
   pane any page, record or global read, naming the file and the token; a mutant copy of the join
   adding a `document` read, a URL pattern or a `fetch(` call and a mutant copy of the pane naming a
   global or a record redden the scan naming what it found (E21, E20).
6. `scripts/gate-integrity.test.mjs` carries a `SUITE_DIFF_REASONS` row for the mutants suite in this
   same task, appended after its last block so no cited line above moves; no product source, record,
   dependency or manifest is changed.
7. The Verify runs the mutants suite and the join suite, `npm run check` and `npx prettier --check` on
   every touched file; the Log records each mutant that reddened, the file it reddened against, the
   byte-identity readings and that every throwaway copy was removed.

## Verify

```bash
node --test scripts/story-gap-mutants.test.mjs scripts/story-gap.test.mjs && npm run check && npx prettier --check scripts/story-gap-mutants.test.mjs scripts/gate-integrity.test.mjs extension/story-gap.js apps/angular-ai-devtools/src/app/panel-story-gap.ts research/raw/m076-story-gap-inputs.json
```

## Log

- pending — sliced by the planner at M076's plan gate. This Log records every mutant that reddened and the file it reddened against, the byte-identity readings, the scanner's token readings and that every throwaway copy was removed.
- 2026-12-15: task reset to pending — T004 declared files lacked the two script suites plan-files names in the fixture-pair closure; reset so files: can grow through the sanctioned verb
- 2026-12-15: task reset to pending — plan-files closure: T004 reads research/raw/m076-story-gap-inputs.json via scripts/story-gap-inputs.test.mjs
- 2026-12-15: task reset to pending — plan-files closure: T004 reads research/raw/m076-story-gap-inputs.json via scripts/story-gap.test.mjs
