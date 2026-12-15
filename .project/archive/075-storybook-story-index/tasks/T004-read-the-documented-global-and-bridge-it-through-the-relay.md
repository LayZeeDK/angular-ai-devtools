---
id: T004
title: Read the documented global in the page's MAIN world and bridge the answer through the relay to the background
wave: 3
status: done
deps: [T002]
agent: build_T004
base: 2334c5ed841b2a9cf053eea9ece2c601dfbe4d6c
worktree: null
task_branch: null
files:
  - apps/angular-ai-devtools-extension-e2e/src/extension.spec.ts
  - apps/angular-ai-devtools/src/app/panel-demo.spec.ts
  - extension/background.js
  - extension/background.test.mjs
  - extension/manifest.json
  - extension/manifest.test.mjs
  - extension/overlay.test.mjs
  - extension/page-footprint.test.mjs
  - extension/relay.js
  - extension/relay.test.mjs
  - extension/storybook-index.js
  - extension/storybook-preview.js
  - research/raw/m074-extension-probe.json
  - research/raw/m075-storybook-preview.json
  - scripts/chunk-failure-capture.test.mjs
  - scripts/chunk-failure-claims.test.mjs
  - scripts/copy-check.test.mjs
  - scripts/docs-correction.test.mjs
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
  - scripts/navigation-blocking.test.mjs
  - scripts/outlet-record-shapes.test.mjs
  - scripts/outlet-verdict-claims.test.mjs
  - scripts/recordings-manifest.test.mjs
  - scripts/storybook-reader.test.mjs
  - scripts/teardown-leak-shapes.test.mjs
  - scripts/teardown-leak.test.mjs
  - scripts/token-baseline.test.mjs
  - scripts/tutor-answer.test.mjs
  - scripts/tutor-record-shapes.test.mjs
  - scripts/tutor-signals-shapes.test.mjs
  - scripts/what-changed.test.mjs
  - tests/held-out/fixture-explainers-unchanged.test.mjs
---

# T004 — Read the documented global in the page's MAIN world and bridge the answer through the relay to the background

## Context

`window.__STORYBOOK_PREVIEW__` is a page MAIN-world property, and every content script this extension
declares runs in the page's top frame only (INTENT C2). `extension/manifest.json:18-52` declares the
ISOLATED `observer-filter.js` and `relay.js` at `document_idle`, the MAIN `outlet-state.js`,
`agent-main.js` and `guard-phase.js` at `document_idle`, and the ISOLATED `observer-filter.js`,
`overlay-geometry.js` and `overlay.js` at `document_start`; no declaration carries `all_frames` and
`extension/manifest.test.mjs:204-218` pins it absent against AR-5, which is a pin this task must leave
unweakened. `extension/agent-main.js:49-51` reads its page global through `globalThis`, and T001's
record `research/raw/m075-storybook-preview.json` holds the measured split: the same read of the same
expression answers the global in the `MAIN` world and `undefined` in the `ISOLATED` world.

The bridge already exists and is not reimplemented. `extension/relay.js:35-40` latches a window
`CustomEvent` payload verbatim and sends it by `chrome.runtime.sendMessage`, and `:66-85` answers the
replay request from its latch; `extension/background.js:12-19` re-broadcasts every type in its
`RELAYED_TYPES` set with the sender's tab id, and `:42-47` refuses a request that names no tab. The
isolated relay never reads a page JS property — the read has to run in the MAIN-world declaration
and cross as a window event.

`extension/storybook-index.js` is the join T002 publishes: the reader applies it to what the page
carried and announces the answer. The panel's own reading of that answer is T003's surface. No
page-side instrumentation is added: no addon, no decorator, no app-side export and no edit to any
inspected page (N5).

## Approach

- Write `extension/storybook-preview.js` as one MAIN-world content script, declared beside the two
  files it needs in the existing `world: "MAIN"` declaration of `extension/manifest.json`, ahead of
  nothing and behind `storybook-index.js` so the join is loaded when it runs. It reads only the one
  documented global — `window.__STORYBOOK_PREVIEW__` from the page's own main frame — through
  `globalThis`, never the URL, never an HTTP fetch of an index, and never a second global as the
  detection key (SC3, N2, N4).
- Detection is the presence of that global and nothing else. The reader observes the global with a
  deadline on the observable — a window observer and a bounded re-read — and never a fixed sleep: a
  page that assigns `window.__STORYBOOK_PREVIEW__` after the content script starts is still read, and
  a page that never assigns it answers the named absence at the deadline rather than an empty list
  (E7).
- The reader writes nothing into the page: it assigns no property, mutates no object the page owns
  and keeps no latch on the page's own value, so a second read of the same page answers a value
  deep-equal to the first — the same count, the same story order, the same named source (E6). It
  hands the join the raw reading and takes the answer, count and rows as the index carried them,
  including an id such as `example--default` and a title carrying non-ASCII and markup characters
  verbatim (E5), and it derives no count of its own (E1, E2, E3, E4).
- The answer crosses the world boundary as one window `CustomEvent` named `angular-ai:storybook-index`
  carrying the answer as its `detail`; add the listener for that event to `extension/relay.js`,
  forwarding the payload verbatim by `chrome.runtime.sendMessage` and answering the replay request
  from a latch of the same shape the relay already keeps, and add the type to the
  `RELAYED_TYPES` set in `extension/background.js` so it is re-broadcast with the sender's tab id.
  Nothing at either hop reinterprets the payload.
- Write `scripts/storybook-reader.test.mjs`: it runs the committed `extension/storybook-index.js` and
  `extension/storybook-preview.js` in a bare context with a stub window, reads
  `research/raw/m075-storybook-preview.json` for the recorded fixture, and holds the reader to the
  index's own answer. It proves the index answer over the recorded fixture carries the index's own
  stories in the index's own order, its own count and the named source, and the same over an index of
  zero, one, two and three stories (E1, E2); that two entries sharing a title stay two rows and an
  entry whose title equals another entry's id stays one row with both fields as carried (E3, E4); that
  ids and titles arrive as the exact code points of the index's strings (E5); that two reads of one
  page are deep-equal and that nothing is written into the page (E6); that a global assigned after the
  script starts is still read through the observer within the deadline and that a page which never
  assigns it answers the named absence at the deadline, with no fixed sleep anywhere in the file
  (E7); that a global carrying no readable index answers the index-unreadable word rather than the
  non-Storybook one; and that the reader contains no URL pattern and no network call.
- Add the suite's `SUITE_DIFF_REASONS` row to `scripts/gate-integrity.test.mjs` in this same task.
- Do not touch `extension/manifest.test.mjs`'s `all_frames` pin, do not add `all_frames` or
  `match_about_blank` to `extension/manifest.json`, and do not install anything. The record
  `research/raw/m075-storybook-preview.json` is declared here because the reader suite reads it; it is
  re-derived by T006, not here.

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

- SC1

## Acceptance criteria

1. SC1 lands as this reading path: the MAIN-world content script reads the documented global
   `window.__STORYBOOK_PREVIEW__` from the page's own main frame with no page-side instrumentation,
   applies the join T002 publishes, and announces one answer as the window CustomEvent
   `angular-ai:storybook-index`; the isolated relay forwards that payload verbatim to the background,
   which re-broadcasts it with the sender's tab id, and no hop reads a page JS property.
2. The index answer carries the stories the index carries in the index's own order, each row with
   that story's own id and title, the named source `window.__STORYBOOK_PREVIEW__` and the count the
   index itself states: an index of zero, one, two and three stories answers zero, one, two and three
   (E1, E2), two entries sharing a title stay two rows and an entry whose title equals another
   entry's id stays one row with both fields as carried (E3, E4).
3. Ids and titles arrive as the exact code points of the index's strings (E5) — no trim, no case fold,
   no Unicode normalisation and no HTML interpretation — an id such as `example--default` and a title
   carrying non-ASCII and markup characters landing verbatim on their own row.
4. Reading the same page twice answers a value deep-equal to the first (E6) — the same count, the
   same order, the same named source — and the reader writes nothing into the page: no property
   assigned, no page object mutated.
5. A page that assigns `window.__STORYBOOK_PREVIEW__` after the content script starts is still read (E7),
   through a window observer under a deadline and never a fixed sleep, and a page that never assigns it
   answers the named absence at the deadline rather than an empty list, while a page whose global
   carries no readable story index answers the index-unreadable word (N3).
6. `extension/manifest.json` gains the reader and the join in its existing `world: "MAIN"`
   declaration with no `all_frames` and no `match_about_blank` key; `node --test extension/manifest.test.mjs`
   is green with the pin at `extension/manifest.test.mjs:204-218` unweakened, and
   `extension/relay.test.mjs` and `extension/background.test.mjs` are green.
7. `scripts/storybook-reader.test.mjs` runs the two committed modules from their text with a stub
   window, reads `research/raw/m075-storybook-preview.json` for the recorded fixture, carries no fixed
   sleep and no URL pattern, and `scripts/gate-integrity.test.mjs` carries a `SUITE_DIFF_REASONS` row
   for it in this same task; the Verify runs the manifest, relay, background and reader suites,
   `npm run check` and `npx prettier --check` on every touched file.

## Verify

```bash
node --test extension/manifest.test.mjs extension/relay.test.mjs extension/background.test.mjs scripts/storybook-reader.test.mjs && npm run check && npx prettier --check extension/storybook-preview.js extension/manifest.json extension/relay.js extension/background.js scripts/storybook-reader.test.mjs scripts/gate-integrity.test.mjs
```

## Log

- pending — sliced by the planner at M075's plan gate. This Log records the declaration count of this task's new suite, the answer the recorded fixture produced (source, count and order), the deadline the reader observed the global under, and that `extension/manifest.test.mjs`'s `all_frames` pin is unweakened.
- 2026-12-15: task reset to pending — re-activate at the head after the plan-files amendment commit declared the M075 preview record in T005 and T008
- 2026-12-15 — T004 written and measured at head 89eb969a7e4cfd4631dac6ed1c205429eefefc54. extension/storybook-preview.js is the one MAIN-world reader: it reads only window.__STORYBOOK_PREVIEW__ through globalThis (no URL, no network call, no second Storybook global), hands the raw reading { carried, storyStore, index } to the join extension/storybook-index.js publishes, and announces the join's answer as the window CustomEvent angular-ai:storybook-index with the answer as detail; it writes no page property and keeps no latch. The deadline is DEADLINE_MS 1500 ms with RECHECK_MS 50 ms bounded re-read and window events DOMContentLoaded, load, readystatechange and pageshow; a page that never assigns the global answers storybook-absent with no-storybook-preview-global at the deadline rather than an empty list. extension/manifest.json appends storybook-index.js then storybook-preview.js to the existing world MAIN document_idle declaration with no all_frames and no match_about_blank; extension/manifest.test.mjs's first 224 lines are byte-identical to the base, so the all_frames pin at lines 204-223 is unweakened, and the new declaration pin sits in a second describe block after it. extension/relay.js registers one listener for angular-ai:storybook-index, forwards detail verbatim as a runtime message of the same type, latches it in lastStorybookIndex and returns it from angular-ai:replay-request beside state and version; extension/background.js adds angular-ai:storybook-index to RELAYED_TYPES so it is re-broadcast with the sender's tab id; the record's cited lines relay.js:14 and background.js:23 keep their exact text and number. scripts/storybook-reader.test.mjs declares 18 test declarations in 5 describe groups and reads research/raw/m075-storybook-preview.json: over the recorded fixture the answer is state index, source window.__STORYBOOK_PREVIEW__, count 3, and the record's three rows in its own order — storybook-fixture--default (title Storybook Fixture — café <b>bold</b>), storybook-fixture--labeled (same title), example--default (title storybook-fixture--labeled); indexes of zero, one, two and three stories answer 0, 1, 2 and 3. It pins shared titles as two rows, a colliding title and id as one row with both fields, exact code points, two reads deep-equal, no page write or mutation, late assignment through each window event and the bounded re-read, the deadline absence, index-unreadable for a global carrying no readable index including a throwing property read, no URL pattern, network call, second global or fixed wait, and unchanged committed bytes. Suite counts: extension/manifest.test.mjs 8, extension/relay.test.mjs 25, extension/background.test.mjs 26, scripts/storybook-reader.test.mjs 18 — 77 tests, 77 pass, 0 fail. Mutants each restored byte-identical: manifest.json reader ahead of join reddened manifest.test.mjs 1 of 8; relay.js latch forced null reddened relay.test.mjs 1 of 25; background.js type removed reddened background.test.mjs 3 of 26; storybook-preview.js storyStore read removed reddened storybook-reader.test.mjs 7 of 18; restored sha256 manifest.json 866ebef1f624a3a77e4713f57895d16c8ee9ec0e0039588e40a8e0ccd97c3c8e, relay.js 0a4764068679778518ee97f3736d7d775c69d2bd9ab3897ce7ae43d9822dda3d, background.js 1cfdacb7ce68289c3119144a1c8173531b03e828d9f48710317956f6094d0732, storybook-preview.js 7596f574afcb88d5551a5a4af16258dadfd9416020992d81a108265139db4f7d. scripts/gate-integrity.test.mjs adds SUITE_DIFF_REASONS rows for scripts/storybook-reader.test.mjs, extension/relay.test.mjs and extension/background.test.mjs, and its T004 AC4 suite-diff pin passes. Declared closure re-run: overlay, page-footprint, what-changed, extension-playwright-assertions, chunk-failure-capture, docs-correction, fixture-explainers, storybook-index, copy-check, ds-tokens, gate-integrity-default-tasks, guard-record-shapes, head-record, m068, m069, m072, m073, m074, outlet-record-shapes, recordings-manifest, teardown-leak, token-baseline, tutor-answer, tutor-record-shapes, tutor-signals-shapes pass; red only on records owned elsewhere: gate-integrity.test.mjs and teardown-leak-shapes.test.mjs on the not-yet-derived m044 and m059 shape records (T009), and guard-verdict-claims.test.mjs, m067-verdict-claims.test.mjs, navigation-blocking.test.mjs, outlet-verdict-claims.test.mjs and chunk-failure-claims.test.mjs on missing or stale verdict-claims records (T007 and T009); no record was hand-edited.
- Landed paths: `apps/angular-ai-devtools-extension-e2e/src/extension.spec.ts`, `apps/angular-ai-devtools/src/app/panel-demo.spec.ts`, `extension/background.js`, `extension/background.test.mjs`, `extension/manifest.json`, `extension/manifest.test.mjs`, `extension/overlay.test.mjs`, `extension/page-footprint.test.mjs`, `extension/relay.js`, `extension/relay.test.mjs`, `extension/storybook-index.js`, `extension/storybook-preview.js`, `research/raw/m074-extension-probe.json`, `research/raw/m075-storybook-preview.json`, `scripts/chunk-failure-capture.test.mjs`, `scripts/chunk-failure-claims.test.mjs`, `scripts/copy-check.test.mjs`, `scripts/docs-correction.test.mjs`, `scripts/ds-tokens.test.mjs`, `scripts/extension-playwright-assertions.test.mjs`, `scripts/gate-integrity-default-tasks.test.mjs`, `scripts/gate-integrity.test.mjs`, `scripts/guard-record-shapes.test.mjs`, `scripts/guard-verdict-claims.test.mjs`, `scripts/head-record.test.mjs`, `scripts/m067-verdict-claims.test.mjs`, `scripts/m068-verdict-claims.test.mjs`, `scripts/m069-verdict-claims.test.mjs`, `scripts/m072-verdict-claims.test.mjs`, `scripts/m073-verdict-claims.test.mjs`, `scripts/m074-verdict-claims.test.mjs`, `scripts/navigation-blocking.test.mjs`, `scripts/outlet-record-shapes.test.mjs`, `scripts/outlet-verdict-claims.test.mjs`, `scripts/recordings-manifest.test.mjs`, `scripts/storybook-reader.test.mjs`, `scripts/teardown-leak-shapes.test.mjs`, `scripts/teardown-leak.test.mjs`, `scripts/token-baseline.test.mjs`, `scripts/tutor-answer.test.mjs`, `scripts/tutor-record-shapes.test.mjs`, `scripts/tutor-signals-shapes.test.mjs`, `scripts/what-changed.test.mjs`, `tests/held-out/fixture-explainers-unchanged.test.mjs` — each is read from this tree, ready.
- 2026-12-15: task reset to pending — worktree conflict; re-base after T003 lands
