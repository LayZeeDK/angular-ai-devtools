---
id: T002
title: Publish the pure join that answers a page's story index or names the absence
wave: 2
status: pending
deps: []
agent: null
base: null
worktree: null
task_branch: null
files:
  - apps/angular-ai-devtools/src/app/panel-demo.spec.ts
  - extension/storybook-index.js
  - research/raw/m075-storybook-preview.json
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
  - scripts/navigation-blocking.test.mjs
  - scripts/outlet-record-shapes.test.mjs
  - scripts/outlet-verdict-claims.test.mjs
  - scripts/recordings-manifest.test.mjs
  - scripts/storybook-index.test.mjs
  - scripts/teardown-leak-shapes.test.mjs
  - scripts/teardown-leak.test.mjs
  - scripts/token-baseline.test.mjs
  - scripts/tutor-answer.test.mjs
  - scripts/tutor-record-shapes.test.mjs
  - scripts/tutor-signals-shapes.test.mjs
---

# T002 — Publish the pure join that answers a page's story index or names the absence

## Context

`research/raw/m075-storybook-preview.json` is the record T001 publishes: it holds the fixture page's
story index verbatim, the world split measured in the loaded browser and the manifest's own
content-script declarations. Everything this milestone answers is a join over a reading of the page's
one documented global — `window.__STORYBOOK_PREVIEW__`, measured by name in
`research/04-ecosystem.md:107-108` — and nothing in this repository answers it yet.

The join is the shape the panel's newest surfaces already use: `extension/outlet-answer.js` publishes
one function on the global object and is loaded in a bare context by its suite, and
`extension/head-state.js` exports one pure function that returns a fixed key set. Neither imports a
panel module nor touches the DOM, and the panel bundle never imports a join at run time
(`apps/angular-ai-devtools/src/app/panel-head-state.ts` states that rule at its own header).

The count is the index's own length, never a number this module, a fixture or a pane writes: SC1 of
the intent says the answer names the count the index itself states, and E2 says a mutant answering
any other number reddens naming the number it reported against the index's own length. Detection is
by the presence of the one global and by nothing else: SC3 forbids a URL sniff, an HTTP fetch of an
index and a second global, and `research/04-ecosystem.md:107` records
`__STORYBOOK_STORY_STORE__` as a proxy over `__STORYBOOK_PREVIEW__.storyStore`, so it may be read at
most as a property of that global and never as the detection key.

## Approach

- Write `extension/storybook-index.js` as one pure join in the published-global style of
  `extension/outlet-answer.js`, so the MAIN-world content script T004 adds can load it ahead of
  itself and a node suite can run it from its committed text: `storybookIndex(reading)` over one
  reading object, answering one object with exactly the six keys the interface contract names and no
  seventh.
- The reading is the raw observation, not a decision: whether the page's main frame carried the
  documented global, and — where it did — the value the index was read from, which is the global's
  own `storyStore`, or the global's own index where the store carries one. The join decides; the
  caller only hands it what the page carried.
- The index answer: `state` is `index`, `source` is the one documented global's own name,
  `count` is the number of entries the index carries — read from the index and never written here —
  and `stories` is the index's own entries in the index's own order, each reduced to the two fields
  a row prints, its own `id` and its own `title`, copied as the index carried them. Nothing is
  trimmed, case-folded, normalised or interpreted as markup (E5), and two entries sharing a title
  stay two rows because their ids differ (E3): the join dedupes nothing and merges nothing.
- The two absences, each its own reason word, each stable and rendered verbatim (E8, E9, E10): a
  reading whose page carried no global answers the non-Storybook word and carries no count, no story
  row and no remedy; a page whose global exists but carries no readable index — not an object, no
  readable store, no entries — answers the index-unreadable word, never the non-Storybook word and
  never an empty list. An index carrying zero stories is the index answer with count 0 and no story
  rows (E1), which is a different answer from either absence. A reading the join was not given at all
  answers the reading-not-taken word rather than a made-up index.
- No remedy, no cause and no suggestion to install, configure or add anything: the join writes none
  of the three, and the reason word is the whole of what it says (N6).
- Write `scripts/storybook-index.test.mjs`: it runs the committed module in a bare context, reads
  `research/raw/m075-storybook-preview.json` for the recorded fixture, and holds the join to the
  index's own rows. Zero, one, two and three story indexes report zero, one, two and three; the
  order is the index's; an entry whose title equals another entry's id and an id carrying the
  separator characters Storybook ids use stay one row each with both fields printed as carried
  (E4); a title carrying non-ASCII and markup characters is carried verbatim (E5); a page with no
  global answers the non-Storybook word with no count and no story row; a global carrying no readable
  index answers the index-unreadable word; neither absence carries a remedy. Each of the intent's
  mutants for this join is proved against the untouched module first, applied to an in-memory copy,
  and a last test proves the committed file's bytes are unchanged.
- Add the suite's `SUITE_DIFF_REASONS` row to `scripts/gate-integrity.test.mjs` in this same task.
- Touch nothing else: no page-side instrumentation, no addon, no dependency, no panel source and no
  record (T001 wrote the record and T006 re-derives it).

- Every suite the pinned-file closure names on a file this task changes is declared here and
  re-run where its assertion moves, so a landing cannot red a suite it did not declare; no earlier
  assertion is weakened and no expected count is loosened.

## Interface contract

Byte-identical across the tasks that share it:

```js
// extension/storybook-index.js — the only reader of a page's Storybook story index
function storybookIndex(reading) {
  return { state, source, count, stories, reason, observed }
}
```

`state` is one of `index`, `storybook-absent` or `index-unreadable`; `source` is the one documented
global's own name in the `index` state and null otherwise; `count` is the number of entries the index
carries and null where no index was read; `stories` is the index's own rows in its own order, each
`{ id, title }` copied verbatim, and empty only in the `index` state with a zero-story index;
`reason` is null exactly in the `index` state and one of the closed reason words below otherwise;
`observed` quotes the reading the join was given and adds nothing.

Reason words, closed set: `no-storybook-preview-global` for a page whose main frame carries no
`window.__STORYBOOK_PREVIEW__`; `story-index-unreadable` for a page whose global carries no readable
story index; `reading-not-taken` for a reading the join was not given.

The MAIN-world script announces the answer on `window` as the CustomEvent `angular-ai:storybook-index`
carrying the answer as its `detail`, and the isolated relay forwards that payload verbatim to the
background as a runtime message of the same type.

## Intent coverage

- None

## Acceptance criteria

1. `extension/storybook-index.js` publishes one pure join that answers one object with exactly the six
   keys of the interface contract and no seventh: a seventh key returns from an in-memory copy and the
   suite reddens naming it; the module writes nothing into the page and reads no DOM, no network and
   no second global.
2. The index answer carries the index's own entries in the index's own order, each row the two fields
   the index carried and nothing else; two entries sharing a title stay two rows because their ids
   differ, and an entry whose title equals another entry's id and an id carrying `--`, `:` and `-`
   stays one row with both fields printed as carried (E3, E4).
3. The count is the length of the story list the index carries and is read from the index: an index of
   zero, one, two and three stories reports zero, one, two and three; a mutant that answers count
   plus one, a literal, or the count of unique titles reddens naming the number it reported against
   the index's own length (E1, E2).
4. A reading whose page carried no global answers `no-storybook-preview-global` with no story row, no
   count and no remedy, and never an empty story list; a reading whose global carries no readable
   index answers `story-index-unreadable`, never the non-Storybook word and never count 0; a mutant
   that answers an empty list or count 0 for either reddens naming the absence it replaced (E8, E9,
   E10, N3, N6).
5. Identifiers and titles are carried as the exact code points of the index's strings — no trimming,
   no case-folding, no Unicode normalisation and no HTML interpretation — an id such as
   `example--default` and a title carrying non-ASCII and markup characters arriving verbatim (E5).
6. `scripts/storybook-index.test.mjs` runs the committed module in a bare context, reads the recorded
   fixture `research/raw/m075-storybook-preview.json` for the index it holds, applies every mutant to
   an in-memory copy and proves the committed module's bytes unchanged afterwards, and
   `scripts/gate-integrity.test.mjs` carries a `SUITE_DIFF_REASONS` row for it in this same task.
7. The Verify runs the suite, `npm run check` and `npx prettier --check` on every touched file; the Log
   records the declaration count, the recorded fixture's own count and every mutant that reddened.

## Verify

```bash
node --test scripts/storybook-index.test.mjs && npm run check && npx prettier --check extension/storybook-index.js scripts/storybook-index.test.mjs scripts/gate-integrity.test.mjs research/raw/m075-storybook-preview.json
```

## Log

- pending — sliced by the planner at M075's plan gate. This Log records the join's declaration count, the recorded fixture's own story count and every mutant that reddened naming what it moved.
