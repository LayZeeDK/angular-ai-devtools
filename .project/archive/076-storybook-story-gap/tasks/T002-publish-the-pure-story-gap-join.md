---
id: T002
title: Publish the pure story-gap join that answers the two gap kinds or a named absence
wave: 2
status: done
deps: [T001]
agent: build_T002
base: 329eab247ab4dad60a48ceccd0c872acf35f7b9a
worktree: null
task_branch: null
files:
  - apps/angular-ai-devtools/src/app/panel-demo.spec.ts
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
  - scripts/story-gap.test.mjs
  - scripts/storybook-mutants.test.mjs
  - scripts/teardown-leak-shapes.test.mjs
  - scripts/teardown-leak.test.mjs
  - scripts/token-baseline.test.mjs
  - scripts/tutor-answer.test.mjs
  - scripts/tutor-record-shapes.test.mjs
  - scripts/tutor-signals-shapes.test.mjs
---

# T002 — Publish the pure story-gap join that answers the two gap kinds or a named absence

## Context

The two inputs the join is handed are both recorded. The story side is M075's six-field story index
answer (`extension/storybook-index.js:198-207`), whose `stories` rows carry each story's own `id` and
`title` (`:162-166`); the component side is the record shape `extension/component-search.js:11-28`
already reads — `{ components: [{ name, instanceCount }], source }` — with its closed reason set at
`:48-54` and `source` readable exactly at `{ state: 'read' }` (`:70-76`). T001 published the recorded
fixture pair in `research/raw/m076-story-gap-inputs.json`: the recorded M075 index
(`research/raw/m075-storybook-preview.json`, `fixture.storyIndex`) beside the recorded component
record carrying the two names `app-counter` and `app` that `research/raw/m047-names-and-absences.json`
measured.

The join key is the roadmap's own Risk and INTENT SC1 and SC2: a story's derived component name is
the leading segment of its `id` before the first `--` — the whole `id` where it carries no `--` —
compared code-point for code-point with a component's `name`, with no trimming, case-folding, Unicode
normalisation, substring matching or title matching (N5). No selector, file path, `ɵcmp.debugInfo`,
`importPath` or DOM value exists on either input; the join reads only the two inputs it is handed and
never a page global, a URL, the network or a third record (E21). Nothing publishes a story-gap join
at this head: `git grep -n -i 'story-gap\|story gap' -- extension apps scripts` exits 1.

## Approach

- Write `extension/story-gap.js` in the published-global style of `extension/storybook-index.js`: one
  pure synchronous function `storyGap(storyIndexAnswer, componentRecord)` over exactly the two inputs
  it is handed, answering one object with exactly the five keys the interface contract names and no
  sixth, published on `globalThis.angularAiStoryGap` and `globalThis.storyGap`. It reads no DOM, no
  page global, no URL, no clock, no network and no third record, and writes nothing into either input.
- Derive each story's component name from its own `id` alone — the segment before the first `--`, the
  whole `id` where it carries none — and compare it verbatim with each component's `name`; never read
  the `title` as a key, never trim, fold, normalise or match a substring, and never dedupe or reorder
  the index's rows. An id beginning with `--` derives the empty string, which matches no usable
  component name and is therefore an unknown-component story named by its own `id`.
- Answer the component side: an entry whose `name` is not a string or whose trimmed form is empty
  makes the record `unreadable-record` rather than being dropped, and every usable name is carried and
  rendered as the exact code points the record holds; uncovered components are the record's names
  that no story's derived name equals, one row per distinct name at its first occurrence in the
  record's own order.
- Answer the story side: unknown-component stories are the index's entries whose derived name equals
  no component `name`, one row per index entry in the index's own order; two entries sharing an `id`
  or a `title` stay separate rows, and an entry whose `title` equals a component's `name` is still
  named by its `id` when its derived name matches none.
- Answer the absences: a story index answer in M075's `storybook-absent` state answers
  `storybook-absent` with `no-storybook-preview-global`; one in M075's `index-unreadable` state
  answers `index-unreadable` with its own reason word; no readable story index answer at all, or one
  outside M075's closed set, answers `index-unreadable` with `reading-not-taken`; an unreadable
  component record answers `record-unreadable` with its own closed reason word; where both inputs are
  unreadable the story index absence is answered first. Every absence carries `null` for both row
  lists and never an empty list, count 0 or every component uncovered; a readable pair with zero
  stories names every component uncovered, a readable pair with zero components names every story
  unknown, and a readable pair with both lists empty answers `covered` with two empty lists.
- Write `scripts/story-gap.test.mjs`: it runs the committed module in a bare context, reads
  `research/raw/m076-story-gap-inputs.json` for the recorded pair, and holds the join to every rule
  above — the fixture pair's two uncovered components and three unknown stories, the zero, one,
  several and duplicate cases, the derived-key boundaries (no `--`, several `--`, leading `--`), the
  title-is-never-the-key cases, every absence and each precedence, and the exact code points of both
  sides. Each mutant the intent names for this join is proved against the untouched module first,
  applied to an in-memory copy, and a last test proves the committed file's bytes are unchanged.
- Add the suite's `SUITE_DIFF_REASONS` row to `scripts/gate-integrity.test.mjs` in this same task,
  appended after its last block so no cited line above moves.
- Touch no panel source, no record, no dependency and no extension declaration; no record is
  re-derived in this task and nothing is installed.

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

- SC1
- SC2

## Acceptance criteria

1. `extension/story-gap.js` publishes one pure synchronous join answering one object with exactly the
   five keys of the interface contract and no sixth: a sixth key added to an in-memory copy reddens
   naming it; the module writes nothing into either input, reads no DOM, page global, URL, network or
   third record, and a mutant adding a `document` read, a `window.__STORYBOOK_PREVIEW__` read, a URL
   pattern or a `fetch(` call reddens naming it; running it twice over the same pair answers
   deep-equal values (E21).
2. SC1 lands as the join's derived-key answer: a component is named uncovered when the record carries
   it and no story's derived component name equals its `name` verbatim, one row per distinct name at
   its first occurrence in the record's own order; a story whose derived name differs only in case, is
   a superstring or substring, or whose `title` alone equals the component's name does not cover it;
   `app` beside `app-counter` leaves both uncovered when no story derives either; the recorded
   fixture pair leaves `app-counter` and `app` uncovered in that order; a mutant reporting an
   uncovered component as covered, or matching it by title, substring or case-fold, reddens naming
   the component (E1, E3, E4, E6, N1, N5).
3. SC2 lands as the join's unknown-component answer: a story is named with its own `id` verbatim when
   its derived component name equals no component `name` the record carries, one row per index entry
   in the index's own order, never merged or dropped; two entries sharing an `id` or a `title` stay
   separate rows; the `title` is never the key — an entry whose `title` equals a component's `name`
   but whose id's derived segment matches none is named by its `id`, and an entry whose derived name
   matches a component is covered even with an unrelated `title`; an `id` with no `--`, with several
   `--`, or beginning with `--` derives the whole id, the first segment or the empty string; a readable
   index with zero stories names no unknown story as zero unknown stories and never an absence; a
   mutant that joins by title or drops an unknown story reddens naming its id (E7, E9, E10, E11, N2).
4. Every input the join cannot read answers a named absence with `null` for both row lists and never
   an empty list, count 0 or every component uncovered: `storybook-absent` with
   `no-storybook-preview-global`; `index-unreadable` with `story-index-unreadable` or, for no readable
   story index answer or one outside M075's closed set, `reading-not-taken`; `record-unreadable` with
   each of `agent-not-installed`, `no-profiler`, `enumerate-without-getter`, `unreadable-source` and
   `unreadable-record`; an entry with no usable `name` makes the record `unreadable-record` rather
   than being dropped; where both inputs are unreadable the story index absence is answered first; a
   readable pair with zero stories names every component uncovered, with zero components names every
   story unknown, and with both lists empty answers `covered` with two empty lists; a mutant returning
   an empty list or count 0 for either absence reddens naming the absence it replaced (E5, E14, E15,
   E16, E17, N4).
5. Component names and story ids are carried as the exact code points of their inputs, the held-out E2 and E8 — no trimming, case-folding, Unicode normalisation, substring matching or HTML
   interpretation — a component name
   with surrounding whitespace, non-ASCII characters or markup stays verbatim, a whitespace-only name
   makes the record `unreadable-record`, an id such as `example--default` and one carrying non-ASCII
   or markup characters stay verbatim, and a story id differing from a component name only in case is
   an unknown-component story; the held-out edges E2 and E8 are stated as words in this criterion
   (E2, E8).
6. `scripts/story-gap.test.mjs` runs the committed module in a bare context, reads the recorded
   fixture pair, applies every mutant to an in-memory copy and proves the committed module's bytes
   unchanged afterwards; `scripts/gate-integrity.test.mjs` carries its `SUITE_DIFF_REASONS` row in
   this same task; no panel file, record or dependency is touched, and no answer contains a remedy, a
   suggested story or a generated file.
7. The Verify runs the suite, `npm run check` and `npx prettier --check` on every touched file; the
   Log records the recorded fixture pair's counts, the declaration count, and every mutant that
   reddened naming what it moved.

## Verify

```bash
node --test scripts/story-gap.test.mjs && npm run check && npx prettier --check extension/story-gap.js scripts/story-gap.test.mjs scripts/gate-integrity.test.mjs research/raw/m076-story-gap-inputs.json
```

## Log

- pending — sliced by the planner at M076's plan gate. This Log records the join's declaration count, the recorded fixture pair's own story and component counts, the derived key readings, and every mutant that reddened naming the component, the story id or the absence it moved.
- T002 publishes the pure join `extension/story-gap.js` (`sha256 4e550c7a0485ff65989b1ccfe0402761e35dee54b15ad34c6ed8496ccb27c9a9`, 14974 bytes) — one synchronous function `storyGap(storyIndexAnswer, componentRecord)` over exactly the two inputs it is handed, answering exactly the five contract keys `{ state, uncovered, unknown, reason, observed }`, published on `globalThis.angularAiStoryGap` and `globalThis.storyGap`; its `SUITE_DIFF_REASONS` row is appended to `scripts/gate-integrity.test.mjs`, and the recorded fixture pair `research/raw/m076-story-gap-inputs.json` is read and never written (`sha256 7a5c98b37fbdae4e7fb668067b0655c47a3eb2fb4fd9f564a82ada6f9dcde51b`, 3822 bytes, untouched).
- Declaration count: `scripts/story-gap.test.mjs` declares 42 tests in 5 suites, all 42 passing in a bare node:vm context (`sha256 e14f03f0198a59d955f8a587ec31bb18e46ec4e3b8d1f40a4a19d0ba0954300d`, 85909 bytes, unchanged after every mutant). Recorded fixture pair: 2 components (`app-counter`, `app`) and 3 stories (`storybook-fixture--default` deriving `storybook-fixture`, `storybook-fixture--labeled` deriving `storybook-fixture`, `example--default` deriving `example`); the join answers `gap` with uncovered `["app-counter","app"]` in record order and unknown `["storybook-fixture--default","storybook-fixture--labeled","example--default"]` in index order. Derived-key boundary readings: `plain` derives `plain` (no `--`), `scope:a--variants--v2` and `scope:a--b--c` derive `scope:a` (before the first `--`), `--orphan` derives the empty string, and `whole--id` derives `whole` (the whole id is never the key).
- Mutants each ran against the untouched module first, then on an in-memory copy, and each reddened naming what it moved: a sixth key `surface`; a document read; a window.__STORYBOOK_PREVIEW__ read; an `iframe.html` URL pattern; a `fetch(` call; a write into `storyIndexAnswer`; an uncovered component reported as covered naming `app-counter`; a component matched by a story title naming `app`; a component matched by substring naming `app`; a component case-folded naming `app-counter` and `App-Counter--default`; a title-as-key join naming `other--default`; a dropped unknown story naming `orphan--default`; merged duplicate unknown rows naming `["dup--one","dup--one"]`; an empty gap answer and every component uncovered in place of `storybook-absent` naming `no-storybook-preview-global`; an empty gap answer in place of `index-unreadable` naming `story-index-unreadable` and `reading-not-taken`; an empty gap answer in place of `record-unreadable` naming each of `agent-not-installed`, `no-profiler`, `enumerate-without-getter`, `unreadable-source` and `unreadable-record`; trimming a component name naming `"  app  "`; Unicode-normalising a story id naming `Cafe\u0301--default`; and stripping markup from a component name naming `<b>app</b>`. The on-disk case-fold mutant run exited 1 red and `extension/story-gap.js` was restored byte-identical (before and after `sha256 4e550c7a0485ff65989b1ccfe0402761e35dee54b15ad34c6ed8496ccb27c9a9`, 14974 bytes, `cmp` exit 0).
- Landed paths: `apps/angular-ai-devtools/src/app/panel-demo.spec.ts`, `extension/story-gap.js`, `research/raw/m076-story-gap-inputs.json`, `scripts/chunk-failure-claims.test.mjs`, `scripts/copy-check.test.mjs`, `scripts/ds-tokens.test.mjs`, `scripts/gate-integrity-default-tasks.test.mjs`, `scripts/gate-integrity.test.mjs`, `scripts/guard-record-shapes.test.mjs`, `scripts/guard-verdict-claims.test.mjs`, `scripts/head-record.test.mjs`, `scripts/m067-verdict-claims.test.mjs`, `scripts/m068-verdict-claims.test.mjs`, `scripts/m069-verdict-claims.test.mjs`, `scripts/m072-verdict-claims.test.mjs`, `scripts/m073-verdict-claims.test.mjs`, `scripts/m074-verdict-claims.test.mjs`, `scripts/m075-verdict-claims.test.mjs`, `scripts/navigation-blocking.test.mjs`, `scripts/outlet-record-shapes.test.mjs`, `scripts/outlet-verdict-claims.test.mjs`, `scripts/recordings-manifest.test.mjs`, `scripts/story-gap.test.mjs`, `scripts/storybook-mutants.test.mjs`, `scripts/teardown-leak-shapes.test.mjs`, `scripts/teardown-leak.test.mjs`, `scripts/token-baseline.test.mjs`, `scripts/tutor-answer.test.mjs`, `scripts/tutor-record-shapes.test.mjs`, `scripts/tutor-signals-shapes.test.mjs` — each is read from this tree, ready.
