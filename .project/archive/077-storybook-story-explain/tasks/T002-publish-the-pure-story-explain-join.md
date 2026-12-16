---
id: T002
title: Publish the pure story-explain join that answers one story's fields or a named absence
wave: 2
status: done
deps: [T001]
agent: build_T002
base: dc5df56e837567dea32c0eb7827ddcba75c45ff8
worktree: null
task_branch: null
files:
  - apps/angular-ai-devtools/src/app/panel-demo.spec.ts
  - extension/story-explain.js
  - research/raw/m077-story-explain-inputs.json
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
  - scripts/m076-verdict-claims.test.mjs
  - scripts/navigation-blocking.test.mjs
  - scripts/outlet-record-shapes.test.mjs
  - scripts/outlet-verdict-claims.test.mjs
  - scripts/recordings-manifest.test.mjs
  - scripts/story-explain-inputs.test.mjs
  - scripts/story-explain.test.mjs
  - scripts/story-gap-inputs.test.mjs
  - scripts/story-gap-mutants.test.mjs
  - scripts/story-gap.test.mjs
  - scripts/storybook-mutants.test.mjs
  - scripts/teardown-leak-shapes.test.mjs
  - scripts/teardown-leak.test.mjs
  - scripts/token-baseline.test.mjs
  - scripts/tutor-answer.test.mjs
  - scripts/tutor-record-shapes.test.mjs
  - scripts/tutor-signals-shapes.test.mjs
---

# T002 — Publish the pure story-explain join that answers one story's fields or a named absence

## Context

The two inputs the join is handed are M075's six-field story index answer — whose `stories` rows
carry each story's own `id` and `title` (`extension/storybook-index.js:147-169`, `:198-207`) — and
one story id. The recorded fixture index is `research/raw/m075-storybook-preview.json`,
`fixture.storyIndex`: three entries carrying only `id` and `title`, with `storybook-fixture--default`
and `storybook-fixture--labeled` sharing the markup-bearing title `Storybook Fixture — café <b>bold</b>`
and `example--default` carrying the odd title `storybook-fixture--labeled` (INTENT C2). No entry
carries `args`, `argTypes` or `variants` anywhere, and no Storybook application exists yet (INTENT
C1, C3); T001 published the measured facts in `research/raw/m077-story-explain-inputs.json`.

The derivation is stated, never assumed (INTENT C2, N9): a story's derived component name is the
leading segment of its `id` before the first `--` (the whole `id` where it carries none — M076's key
rule), its derived variant name is the remainder after that first `--` or the named absence
`no-variant-in-id` where the id carries none or that remainder is empty, and its variants are the
index's own entries whose derived component name equals this story's derived component name, in the
index's own order, including the story's own entry. No title, substring, case-fold, selector, file
path, `importPath` or DOM value is a key, and every value is the exact code points the index carries
or the index's own text yields.

The join carries the named absence of declared args as the closed word `no-declared-args` in
`argsAbsence` for every explained story, never an empty list, an empty object, a count 0 or an
invented arg (INTENT SC2), and it states the input absences each with its own word: M075's
`storybook-absent` answers `storybook-absent` with `no-storybook-preview-global`, M075's
`index-unreadable` answers `index-unreadable` with `story-index-unreadable` (or `reading-not-taken`
where no readable M075 answer was handed), and a readable index with no entry whose id equals the
requested story id exactly answers `story-not-in-index` with reason `story-not-in-index` (INTENT
SC4). Nothing publishes a story-explain join at this head: `git grep -n -E 'story-explain|story explain' -- . ':!.project'`
exits 1. The DevTools panel is not driven and no assertion here claims it
(`apps/angular-ai-devtools-extension-e2e/src/devtools-limit.ts:8-9`).

## Approach

- Write `extension/story-explain.js` in the published-global style of `extension/story-gap.js`: one
  pure synchronous function `storyExplain(storyIndexAnswer, storyId)` over exactly the two inputs it
  is handed, answering one object with exactly the seven keys the interface contract names and no
  eighth, published on `globalThis.angularAiStoryExplain` and `globalThis.storyExplain`. It reads no
  DOM, no page global, no URL, no clock, no network and no third record, and writes nothing into
  either input.
- Answer the explained state: find the first story index entry whose `id` equals the requested story
  id exactly (code point for code point, a string), copy its `id` and `title` verbatim, derive
  `component` as the leading segment before the first `--` (the whole id where none) and `variant` as
  the remainder after that first `--` or `no-variant-in-id` where none or empty. Build `variants`
  as one row `{ id, variant }` per index entry whose derived component name equals this story's
  derived component name, in the index's own order, including the story's own entry, keeping two
  entries that share an id or a title as separate rows; `variantCount` is that list's length — never
  typed, never cached, never the index's own `count` field. Set `argsAbsence: 'no-declared-args'`,
  `reason: null`.
- Answer the absences: a readable M075 `index` answer with no exact-id match — including zero
  stories, a missing id, a non-string id, an id equal only to a title or differing only in case —
  answers `story-not-in-index` with reason `story-not-in-index`; two entries sharing the requested
  id explain the first in index order and list both among the variants; M075's `storybook-absent`
  answers `storybook-absent` with `no-storybook-preview-global`; M075's `index-unreadable` answers
  `index-unreadable` with `story-index-unreadable`; no readable M075 answer at all, or a shape or
  cause outside that closed set, answers `index-unreadable` with `reading-not-taken`; every absence
  carries `story: null`, `variants: null`, `variantCount: null`, `argsAbsence: null`, and never the
  other absence's word, an empty list or a count 0.
- Write `scripts/story-explain.test.mjs`: it runs the committed module in a bare `node:vm` context
  (and in contexts whose host globals are throw-on-touch traps), reads the recorded fixture index
  from `research/raw/m075-storybook-preview.json` and the measured facts from
  `research/raw/m077-story-explain-inputs.json`, and holds the join to every rule above — the
  fixture's three explained answers with their variant rows and counts 2, 2 and 1; the zero, one and
  multiple variant cases and the three-under-one-component index reporting 3; the derived-name
  boundaries (no `--`, several `--`, leading `--`); the title-is-never-a-key cases; the exact code
  points of ids, titles and derived names with no trim, case-fold, Unicode normalisation, HTML
  interpretation or numeric coercion; and every absence state with its null fields. Each mutant the
  intent names for this join is proved against the untouched module first, applied to an in-memory
  copy, and a last test proves the committed file's bytes are unchanged.
- Append the suite's `SUITE_DIFF_REASONS` row to `scripts/gate-integrity.test.mjs` in this same task,
  after its last block so no cited line above moves.
- Touch no panel source, no record, no dependency and no extension declaration; no record is
  re-derived in this task and nothing is installed.

- Every suite the pinned-file closure names on a file this task changes is declared here and re-run
  where its assertion moves, so a landing cannot red a suite it did not declare; no earlier assertion
  is weakened and no expected count is loosened.

## Interface contract

Byte-identical across the tasks that share it:

```js
// extension/story-explain.js — the pure story-explain join over M075's story index answer and one story id
function storyExplain(storyIndexAnswer, storyId) {
  return { state, story, variants, variantCount, argsAbsence, reason, observed };
}
```

`state` is one of `explained`, `story-not-in-index`, `storybook-absent` or `index-unreadable`; the answer carries exactly the seven keys `state`, `story`, `variants`, `variantCount`, `argsAbsence`, `reason` and `observed`, and no eighth.

In the `explained` state `story` is `{ id, title, component, variant }`: `id` and `title` are the matched entry's own strings copied verbatim, `component` is the leading segment of the story's `id` before the first `--` (the whole `id` where it carries none — M076's key rule), and `variant` is the remainder after that first `--` or the named absence `no-variant-in-id` where the id carries no `--` or that remainder is empty. `variants` is one row per story index entry whose derived component name equals this story's derived component name, in the index's own order, each row `{ id, variant }` carrying that entry's own `id` verbatim and its derived variant name or `no-variant-in-id`, including this story's own entry, with two entries sharing an id or a title kept as separate rows; `variantCount` is the number of those rows. `argsAbsence` is the closed absence word `no-declared-args`; `reason` is `null`.

Every value is the exact code points the index carries or the index's own text yields — no trimming, case-folding, Unicode normalisation, HTML interpretation or numeric coercion — and the human `title` is never a key.

`story-not-in-index` answers a readable story index answer (M075's `index` state with string `id` rows) carrying no entry whose `id` equals the requested story id exactly — including a readable index carrying zero stories, a missing id, a non-string id, an id equal only to a title or differing only in case — with `reason` `story-not-in-index`; two entries sharing the requested id explain the first entry in the index's own order and list both among the variants.

`storybook-absent` answers M075's `storybook-absent` answer with `reason` `no-storybook-preview-global`; `index-unreadable` answers M075's `index-unreadable` answer with `reason` `story-index-unreadable`, or any other unreadable or absent answer with `reason` `reading-not-taken`, and never the other absence's word. Every absence state carries `story: null`, `variants: null`, `variantCount: null` and `argsAbsence: null`, never an empty list, an empty object or a count 0.

`observed` quotes the two inputs the join was handed and adds nothing.

The prompt fact list a surface hands the panel-local Prompt API on an explicit request is shaped only from the explained answer's own fields — the story's `id`, `title`, component and variant name (or `no-variant-in-id`), each variant row's `id` and variant name, the `variantCount`, and the named absence `no-declared-args` — and nothing else: no page data, no record and no user data beyond that fact list.

The join reads only the two inputs it is handed — no DOM, no page global, no URL, no clock, no network and no third record — writes nothing into either input, answers deep-equal on a second run, and is published on the global object of whatever world loaded it as `globalThis.angularAiStoryExplain` and `globalThis.storyExplain`. The pure view module and the surface read no page, record or global.

## Intent coverage

- SC1
- SC2
- SC3

## Acceptance criteria

1. `extension/story-explain.js` publishes one pure synchronous join answering one object with exactly
   the seven keys of the interface contract and no eighth: a sixth or eighth key added to an
   in-memory copy reddens naming it; the module writes nothing into either input, reads no DOM, page
   global, URL, clock, network or third record, and a mutant adding a `document` read, a
   `window.__STORYBOOK_PREVIEW__` read, a URL pattern or a `fetch(` call reddens naming it; running it
   twice over the same inputs answers deep-equal values.
2. SC1 lands as the join's explained answer, including the held-out edge E2: `story` is
   `{ id, title, component, variant }` where `id` and `title` are the matched entry's own strings
   verbatim, `component` is the leading segment before the first `--` (the whole id where none) and
   `variant` is the remainder after that first `--` or `no-variant-in-id`; `variants` is one row
   `{ id, variant }` per index entry with the same derived component in the index's own order,
   including the story's own entry, with duplicate ids or titles kept as separate rows;
   `variantCount` is that list's length; the title is never a key and the component match is exact
   equality, never prefix or substring. Every id, title, derived component name, derived variant name
   and variant row is the exact code points the index carries — the fixture's two shared
   markup-bearing titles, the odd title equal to another entry's id, non-ASCII characters and a
   combining code point stay verbatim, with no trim, case-fold, Unicode normalisation, HTML
   interpretation or numeric coercion. A mutant dropping any field or row, or reporting a coerced,
   normalised or invented value, reddens naming the field or value it changed (E1, E2, E3, E4, E5,
   N1, N9).
3. SC2 lands as the named absence of declared args: every explained answer carries
   `argsAbsence: 'no-declared-args'`, never an empty list, an empty object, a count 0 or an invented
   arg, default, control or type, and carries no args row and no args count; the answer claims nothing
   about what the story exercises beyond the index's own absence; a mutant returning an empty list, an
   empty object, a zero count or an invented arg in place of the absence reddens naming the absence
   it replaced (E6, E7, N2).
4. SC3 lands as the variants and count read from the index's own entries: on the recorded fixture
   `storybook-fixture--default` and `storybook-fixture--labeled` each report `variantCount` 2 with the
   two rows `default` then `labeled` in the index's own order, and `example--default` reports
   `variantCount` 1 with its one row; an index putting three stories under this story's derived
   component reports 3, while the fixture index's total count of 3 is no story's variant count except
   where the component owns all three entries; the count is the variant row list's length in the
   index's own order, duplicates counted as separate entries and never typed, cached or taken from the
   index's `count` field; a mutant hardcoding a count — including reporting the index total 3 for
   every story — reddens naming the number it reported against the index's own entries (E8, E9, E10,
   N3).
5. The absence answers keep each word and no other: a readable index with no entry whose id equals the
   requested id exactly — including zero stories, a missing id, a non-string id, an id equal only to a
   title or differing only in case — answers `story-not-in-index` with reason `story-not-in-index`;
   two entries sharing the requested id explain the first in index order and list both among the
   variants; M075 `storybook-absent` answers `no-storybook-preview-global`; M075 `index-unreadable`
   answers `story-index-unreadable`, and no readable M075 answer or a shape outside that closed set
   answers `reading-not-taken`, never the other absence's word; every absence carries `story: null`,
   `variants: null`, `variantCount: null` and `argsAbsence: null`, never an empty list or count 0; a
   mutant returning an empty explanation or count 0 for an absence reddens naming the absence it
   replaced.
6. `scripts/story-explain.test.mjs` runs the committed module in a bare context, reads the recorded
   fixture index and the measurement record, applies every mutant to an in-memory copy and proves the
   committed module's bytes unchanged afterwards; `scripts/gate-integrity.test.mjs` carries its
   `SUITE_DIFF_REASONS` row appended after its last block in this same task; no panel file, record or
   dependency is touched, and no answer contains a remedy, a suggested story, a scaffolded file or a
   generated file.
7. The Verify runs the suite, `npm run check` and `npx prettier --check` on every touched file; the
   Log records the declaration count, the fixture's three explained readings and variant counts, the
   derived-name boundary readings, and every mutant that reddened naming what it moved.

## Verify

```bash
node --test scripts/story-explain.test.mjs && npm run check && npx prettier --check extension/story-explain.js scripts/story-explain.test.mjs scripts/gate-integrity.test.mjs research/raw/m077-story-explain-inputs.json
```

## Log

- pending — sliced by the planner at M077's plan gate. This Log records the join's declaration count, the recorded fixture's three explained readings with their variant rows and counts, the derived-key boundary readings, and every mutant that reddened naming the field, row, number or absence it moved.
- T002 landed. `extension/story-explain.js` publishes one pure synchronous join `storyExplain(storyIndexAnswer, storyId)` on `globalThis.angularAiStoryExplain` and `globalThis.storyExplain`, 13519 bytes, sha256 `7748a62371f77d2e2b0e01d2a5ca10045536f11acb888ef8ca050f3b0592b1ce`, answering exactly the seven keys `state`, `story`, `variants`, `variantCount`, `argsAbsence`, `reason` and `observed` and no eighth, in the four states `explained`, `story-not-in-index`, `storybook-absent` and `index-unreadable`; it reads only its two inputs, writes nothing into either, answers deep-equal on a second run and throws on no input. `scripts/story-explain.test.mjs` declares 32 tests in 4 describe blocks (32 pass, 0 fail, `node --test` reporting 32 tests) and evaluates the committed module from its text in a bare `node:vm` context and in contexts whose host globals are throw-on-touch traps, reading `research/raw/m077-story-explain-inputs.json` for the three recorded entries and their derived readings. The recorded fixture's three explained readings, re-derived from the record on every run: `storybook-fixture--default` with component `storybook-fixture`, variant `default`, variant rows `default` then `labeled` in the index's own order and `variantCount` 2; `storybook-fixture--labeled` with the same two rows and `variantCount` 2; `example--default` with component `example`, variant `default`, its one row `example--default`/`default` and `variantCount` 1 — counts 2, 2 and 1 where the fixture's total is 3 and no derived component owns all three entries; every explained story carries `argsAbsence: 'no-declared-args'` and no args row and no args count; an index putting three entries under one derived component reports 3, and two entries sharing an id stay two rows. Derived-key boundary readings held by name: no `--` (`example`) derives the whole id and `no-variant-in-id`; several `--` (`a--b--c`) derives `a` and `b--c`; a trailing `--` (`a--`) derives `a` and `no-variant-in-id`; a leading `--` (`--default`) derives the empty component and `default`; `--` alone derives the empty component and `no-variant-in-id`; the title is never a key, the component match is exact equality (the prefix `app-counter` never joins `app`), and the exact code points stay verbatim (whitespace, the markup-bearing `Storybook Fixture — café <b>bold</b>` title, the odd title equal to another entry's id, the combining code point distinct from its precomposed form, `007` still a string). Every mutant reddened against the untouched module first and was applied to an in-memory copy: an eighth key `notes`; the dropped `variantCount` field; a `document` read; a `window.__STORYBOOK_PREVIEW__` read; an `iframe.html` URL pattern; a `fetch(` call; a write into `storyIndexAnswer`; a dropped variant row (`storybook-fixture--labeled`); two rows sharing an id merged; a title-derived component, a whitespace-trimmed component (`app`), a case-folded variant (`DEFAULT`), a Unicode-normalised story id (`é--default`) and a markup-stripped title; a prefix-matched component (`app-counter--default`) and a title-matched row; an empty list, an empty object, a zero count and an invented arg in place of `no-declared-args`; a hardcoded count 2, the index total 3 for every story and the index's own stale count field 97; an empty explanation in place of `story-not-in-index`, `storybook-absent` and `index-unreadable`; a borrowed absence word and a flattened `reading-not-taken`. An external mutant of the committed module (`argsAbsence` answered `[]`) reddened 14 of the 32 tests naming `no-declared-args` and `[]`, and the module was restored byte-identically to sha256 `7748a62371f77d2e2b0e01d2a5ca10045536f11acb888ef8ca050f3b0592b1ce` with all 32 tests green again. `research/raw/m077-story-explain-inputs.json` was re-derived by its own armed writer behind `M077_CAPTURE=1` and is 5482 bytes, sha256 `8283b0ed1bc342b7582a66180c7d33612fca1b7c7a848f5f40c18274c230772e`: the story-explain `git grep` reading moved from exit 1 with 0 matches to exit 0 with 6 matches now that the join and its suite name `story-explain`, and a second armed run moved no byte; `scripts/story-explain-inputs.test.mjs` passes 15 armed and 14 unarmed. The suite's `SUITE_DIFF_REASONS` row landed in `scripts/gate-integrity.test.mjs` appended after its last block, moving no cited line above it. The Verify ran literally: `node --test scripts/story-explain.test.mjs` (32 tests, 32 pass, 0 fail), `npm run check` (0 findings), and `npx prettier --check` on the join, its suite, `scripts/gate-integrity.test.mjs` and the record (all matched files use Prettier code style). No panel source, no manifest, no dependency and no other record was touched, nothing was installed and `extension/panel/index.html` was not rebuilt.
- Landed paths: `apps/angular-ai-devtools/src/app/panel-demo.spec.ts`, `extension/story-explain.js`, `research/raw/m077-story-explain-inputs.json`, `scripts/chunk-failure-claims.test.mjs`, `scripts/copy-check.test.mjs`, `scripts/ds-tokens.test.mjs`, `scripts/gate-integrity-default-tasks.test.mjs`, `scripts/gate-integrity.test.mjs`, `scripts/guard-record-shapes.test.mjs`, `scripts/guard-verdict-claims.test.mjs`, `scripts/head-record.test.mjs`, `scripts/m067-verdict-claims.test.mjs`, `scripts/m068-verdict-claims.test.mjs`, `scripts/m069-verdict-claims.test.mjs`, `scripts/m072-verdict-claims.test.mjs`, `scripts/m073-verdict-claims.test.mjs`, `scripts/m074-verdict-claims.test.mjs`, `scripts/m075-verdict-claims.test.mjs`, `scripts/m076-verdict-claims.test.mjs`, `scripts/navigation-blocking.test.mjs`, `scripts/outlet-record-shapes.test.mjs`, `scripts/outlet-verdict-claims.test.mjs`, `scripts/recordings-manifest.test.mjs`, `scripts/story-explain-inputs.test.mjs`, `scripts/story-explain.test.mjs`, `scripts/story-gap-inputs.test.mjs`, `scripts/story-gap-mutants.test.mjs`, `scripts/story-gap.test.mjs`, `scripts/storybook-mutants.test.mjs`, `scripts/teardown-leak-shapes.test.mjs`, `scripts/teardown-leak.test.mjs`, `scripts/token-baseline.test.mjs`, `scripts/tutor-answer.test.mjs`, `scripts/tutor-record-shapes.test.mjs`, `scripts/tutor-signals-shapes.test.mjs` — each is read from this tree, ready.
