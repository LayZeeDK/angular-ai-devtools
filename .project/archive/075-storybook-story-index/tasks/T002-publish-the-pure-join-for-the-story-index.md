---
id: T002
title: Publish the pure join that answers a page's story index or names the absence
wave: 2
status: done
deps: []
agent: build_T002
base: cff0a6ad68e5eca93ed1a0da48fbc46a6d5ad7cb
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
- 2026-12-15 — T002 written, measured and verified at head 7aa3351534ce613e7111ad98b43552755b1da6de (the base activate pinned). `extension/storybook-index.js` publishes one pure join `storybookIndex(reading)` on globalThis.angularAiStorybookIndex and, under the contract's own name, globalThis.storybookIndex: exactly the six keys state, source, count, stories, reason and observed; source window.__STORYBOOK_PREVIEW__ in the index state and null otherwise; count the index's own length read from the index; stories the index's own entries in the index's own order, each reduced to its own id and title copied as carried; reasons closed to no-storybook-preview-global, story-index-unreadable and reading-not-taken; observed the reading quoted and copied, adding nothing. The reading is the raw observation { carried, storyStore, index }: whether the main frame carried the global and, where it did, the global's own storyStore whose index is the index, or the global's own index where the store carries none; detection is by the one global and nothing else (no DOM, no network, no URL pattern, no second Storybook global). The suite `scripts/storybook-index.test.mjs` declares 26 test declarations in 4 describe groups (30 declarations); the recorded fixture `research/raw/m075-storybook-preview.json` carries fixture.storyIndex with 3 stories, and the join over it answers count 3, source window.__STORYBOOK_PREVIEW__ and the record's own three rows in its own order; indexes of zero, one, two and three stories report 0, 1, 2 and 3. Nine in-memory mutants each reddened the pin naming its defect against the untouched module first: (1) AC1 a seventh key `surface` — red naming the seventh key and the six contract keys; (2) E2 count plus one — red 'the join reports count 4 where the index's own length is 3'; (3) E2 a literal count 3 on a two-story index — red 'count 3 where the index's own length is 2'; (4) E2 the count of unique titles — red 'count 2 where the index's own length is 3'; (5) AC4/N3 an empty list and count 0 standing for the non-Storybook absence — red naming the absence 'no-storybook-preview-global' it replaced; (6) AC4/N3 an empty list and count 0 standing for the index-unreadable absence — red naming 'story-index-unreadable'; (7) N6 a remedy sentence 'install Storybook and add its addon' — red on the six-key pin naming the remedy key and on the remedy scan naming the sentence; (8) E3 merging entries by title — red '2 story row(s) where the index carries 3'; (9) E5 trimming and case-folding a title — red naming '  <b>Bold</b> Café  ' against '<b>bold</b> café' (E5). An in-place count+1 mutation of `extension/storybook-index.js` reddened 13 of the 26 tests (exit 1) and the module was restored byte-identical (sha256 4d5e72744e8f144c99c3e484148f1f7efb81d645b75d555432f0729be320833c, 10858 bytes; git diff empty); the suite's last test proves the committed module and record bytes unchanged after every mutant. `scripts/gate-integrity.test.mjs` carries the suite's SUITE_DIFF_REASONS row. `npx prettier --check` is clean on `extension/storybook-index.js`, `scripts/storybook-index.test.mjs`, `scripts/gate-integrity.test.mjs` and `research/raw/m075-storybook-preview.json`.
- 2026-12-15 — T002 declared closure re-run: 18 of the 24 declared suites exit 0; 4 red only on the missing research/raw/m075-verdict-claims.json (guard-verdict-claims, m067-verdict-claims, navigation-blocking and outlet-verdict-claims — the bound milestone's claims census T007 writes, red at this head before this task), and 2 red only on shape records this head's new module and suite stale (`scripts/gate-integrity.test.mjs` names archiveReferences.suitesExamined 227 -> 229 and wholeTree 259 suites, `scripts/teardown-leak-shapes.test.mjs` names extension modules 50 -> 51 and suites 184 -> 185; T009 re-derives both records by their own armed commands, and no record was hand-edited). Verify ran literally: `node --test scripts/storybook-index.test.mjs` 26 tests, 26 pass, 0 fail in 4 groups and `npm run check` passes (archive-paths clean over 229 suites, fix-record clean, format clean).
- Landed paths: `apps/angular-ai-devtools/src/app/panel-demo.spec.ts`, `extension/storybook-index.js`, `research/raw/m075-storybook-preview.json`, `scripts/chunk-failure-claims.test.mjs`, `scripts/copy-check.test.mjs`, `scripts/ds-tokens.test.mjs`, `scripts/gate-integrity-default-tasks.test.mjs`, `scripts/gate-integrity.test.mjs`, `scripts/guard-record-shapes.test.mjs`, `scripts/guard-verdict-claims.test.mjs`, `scripts/head-record.test.mjs`, `scripts/m067-verdict-claims.test.mjs`, `scripts/m068-verdict-claims.test.mjs`, `scripts/m069-verdict-claims.test.mjs`, `scripts/m072-verdict-claims.test.mjs`, `scripts/m073-verdict-claims.test.mjs`, `scripts/m074-verdict-claims.test.mjs`, `scripts/navigation-blocking.test.mjs`, `scripts/outlet-record-shapes.test.mjs`, `scripts/outlet-verdict-claims.test.mjs`, `scripts/recordings-manifest.test.mjs`, `scripts/storybook-index.test.mjs`, `scripts/teardown-leak-shapes.test.mjs`, `scripts/teardown-leak.test.mjs`, `scripts/token-baseline.test.mjs`, `scripts/tutor-answer.test.mjs`, `scripts/tutor-record-shapes.test.mjs`, `scripts/tutor-signals-shapes.test.mjs` — each is read from this tree, ready.
