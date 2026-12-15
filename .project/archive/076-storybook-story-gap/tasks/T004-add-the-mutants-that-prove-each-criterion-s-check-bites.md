---
id: T004
title: Add the mutants that prove each criterion's check bites
wave: 4
status: done
deps: [T002, T003]
agent: build_T004
base: e73ac9ac95310aec81c1ca2f6657a8a9a071abc3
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
- 2026-12-15: M076 T004 landed the mutants that prove each criterion's check bites and the purity scanner. Built scripts/story-gap-mutants.test.mjs (32 tests, 32 pass, 0 fail; 21 declared it() blocks, 17 throwaway copies under the OS temp directory created and removed in finally) and appended its SUITE_DIFF_REASONS row after scripts/gate-integrity.test.mjs's last block (missing-row mutant reddens naming scripts/story-gap-mutants.test.mjs). It loads the committed join extension/story-gap.js in a bare node:vm context and evaluates apps/angular-ai-devtools/src/app/panel-story-gap.ts under node's type stripping (stripTypeScriptTypes) from research/raw/m076-story-gap-inputs.json, runs the untouched join, pane and landed scripts/story-gap.test.mjs (42 tests, 42 pass) first, and holds every real file byte-identical by sha256: scripts/story-gap-mutants.test.mjs 6dc449798ba057ac1d1fcd20b8e4f3f37794782bb3a09f9230fbf8f8dd32a465, extension/story-gap.js 4e550c7a0485ff65989b1ccfe0402761e35dee54b15ad34c6ed8496ccb27c9a9, apps/angular-ai-devtools/src/app/panel-story-gap.ts be9b43c0e4427b1fedc7ecc6b2e7ebe4a24a27b21b110ce45c29e7cf165363af, research/raw/m076-story-gap-inputs.json 3a364bae18e8c30948f65987677b3b094654942b1d04cdfb206fd8610051338a, scripts/story-gap.test.mjs e14f03f0198a59d955f8a587ec31bb18e46ec4e3b8d1f40a4a19d0ba0954300d, scripts/gate-integrity.test.mjs 29f2b3ecd29d102c0d48832735e95bcb2ccce460f1e5119e27fb235e95bdccfe; the external red proof mutated extension/story-gap.js to c1684eba05811f01fecc8c6ddc7fd8708b03ae8dd271ffc210b5fbfda2ca73db and the suite reddened (32 tests, 20 pass, 12 fail) before byte-identical restore to 4e550c7a0485ff65989b1ccfe0402761e35dee54b15ad34c6ed8496ccb27c9a9 with a clean git diff. Mutants and the files they reddened against: SC3 no code generation (E12, E13, N3, N7) — remedy, suggestedStory and generatedFile fields added to an in-memory copy of the join answer each redden against extension/story-gap.js naming the key and the join surface, and a remedy sentence, a suggested story and a generated file added to an in-memory copy of the pane each redden against apps/angular-ai-devtools/src/app/panel-story-gap.ts naming the string and the pane surface; all five states render only labels from pane LABELS and answer values, gap rows only component names or story ids, absences only their reason word. SC1 — uncovered component dropped, matched by a story title, by substring and by case-fold each redden against extension/story-gap.js and the landed scripts/story-gap.test.mjs throwaway copy naming app-counter and app. SC2 — unknown-component story dropped, matched by its title and covered by a title-as-key join each redden against extension/story-gap.js and the landed scripts/story-gap.test.mjs throwaway copy naming orphan--default and other--default. N4 absences (E14, E15, E16, E17) — an empty gap list, a count of 0 and every component named uncovered standing in place of no-storybook-preview-global, story-index-unreadable, reading-not-taken and each component record closed reason word (agent-not-installed, no-profiler, enumerate-without-getter, unreadable-source, unreadable-record) each redden against extension/story-gap.js and the landed scripts/story-gap.test.mjs throwaway copy naming the absence word replaced. Purity scan (E20, E21) — comments stripped from both files; untouched extension/story-gap.js and apps/angular-ai-devtools/src/app/panel-story-gap.ts scan with 0 findings and the join writes only globalThis.angularAiStoryGap and globalThis.storyGap; mutant copies adding a document read, an iframe.html URL pattern and a fetch( call to the join redden naming extension/story-gap.js and the token (document, iframe.html, fetch(); the URL pattern https:// is also found), and mutant copies adding globalThis.__STORYBOOK_PREVIEW__ and research/raw/m076-story-gap-inputs.json to the pane redden naming apps/angular-ai-devtools/src/app/panel-story-gap.ts and the token; empty, missing or comment-only search spaces are refused by name. research/raw/m076-story-gap-inputs.json was re-derived by its own armed writer M076_CAPTURE=1 node --test scripts/story-gap-inputs.test.mjs (matches 112 -> 135; armed run exit 0 at 13 tests, unarmed run exit 0 at 12 tests) and scripts/story-gap-inputs.test.mjs was updated to the re-derived fixed reading 135 without weakening any other reading. npm run check exit 0 and npx prettier --check on every touched file clean. ready.
- Landed paths: `apps/angular-ai-devtools/src/app/panel-demo.spec.ts`, `apps/angular-ai-devtools/src/app/panel-story-gap.ts`, `extension/story-gap.js`, `research/raw/m076-story-gap-inputs.json`, `scripts/chunk-failure-claims.test.mjs`, `scripts/copy-check.test.mjs`, `scripts/ds-tokens.test.mjs`, `scripts/gate-integrity-default-tasks.test.mjs`, `scripts/gate-integrity.test.mjs`, `scripts/guard-record-shapes.test.mjs`, `scripts/guard-verdict-claims.test.mjs`, `scripts/head-record.test.mjs`, `scripts/m067-verdict-claims.test.mjs`, `scripts/m068-verdict-claims.test.mjs`, `scripts/m069-verdict-claims.test.mjs`, `scripts/m072-verdict-claims.test.mjs`, `scripts/m073-verdict-claims.test.mjs`, `scripts/m074-verdict-claims.test.mjs`, `scripts/m075-verdict-claims.test.mjs`, `scripts/navigation-blocking.test.mjs`, `scripts/outlet-record-shapes.test.mjs`, `scripts/outlet-verdict-claims.test.mjs`, `scripts/recordings-manifest.test.mjs`, `scripts/story-gap-mutants.test.mjs`, `scripts/storybook-mutants.test.mjs`, `scripts/teardown-leak-shapes.test.mjs`, `scripts/teardown-leak.test.mjs`, `scripts/token-baseline.test.mjs`, `scripts/tutor-answer.test.mjs`, `scripts/tutor-record-shapes.test.mjs`, `scripts/tutor-signals-shapes.test.mjs`, `scripts/story-gap-inputs.test.mjs`, `scripts/story-gap.test.mjs` — each is read from this tree, ready.
