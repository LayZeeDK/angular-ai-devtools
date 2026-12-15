---
id: T005
title: Add the mutants that prove each criterion's check bites, and the scanner that holds the detection to one global
wave: 4
status: pending
deps: [T002, T003, T004]
agent: null
base: null
worktree: null
task_branch: null
files:
  - apps/angular-ai-devtools-extension-e2e/src/extension.spec.ts
  - apps/angular-ai-devtools/src/app/panel-demo.spec.ts
  - apps/angular-ai-devtools/src/app/panel-story-index.ts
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
  - scripts/storybook-mutants.test.mjs
  - scripts/teardown-leak-shapes.test.mjs
  - scripts/teardown-leak.test.mjs
  - scripts/token-baseline.test.mjs
  - scripts/tutor-answer.test.mjs
  - scripts/tutor-record-shapes.test.mjs
  - scripts/tutor-signals-shapes.test.mjs
  - scripts/what-changed.test.mjs
  - tests/held-out/fixture-explainers-unchanged.test.mjs
  - research/raw/m075-storybook-preview.json
  - apps/angular-ai-devtools-extension-e2e/src/storybook-preview.spec.ts
---

# T005 — Add the mutants that prove each criterion's check bites, and the scanner that holds the detection to one global

## Context

Three mutants are owed by the intent and none of them exists yet. SC1's: a count fabricated against
the index's own length reddens naming the number it reported (E2, N1). SC2's: an empty story list or
a count of 0 standing where the named absence belongs reddens naming the absence (E8, N3). SC3's: a
detection that reads a URL, fetches an index or reaches for a second global reddens naming the
global it bypassed (E12, N4).

What the detection may read is fixed and measured. `research/04-ecosystem.md:107-108` names
`window.__STORYBOOK_PREVIEW__` as the one documented global, records `__STORYBOOK_STORY_STORE__` as a
proxy over `__STORYBOOK_PREVIEW__.storyStore`, and `__STORYBOOK_CLIENT_API__` occurs zero times in
this repository (INTENT C4). `extension/manifest.test.mjs:204-218` pins `all_frames` absent from every
declaration against AR-5, so the reading is of the page's own main frame and never of a child preview
iframe (E13).

The files the mutants edit are the ones T002 and T004 landed: `extension/storybook-index.js` is the
join, `extension/storybook-preview.js` is the MAIN-world reader, `extension/relay.js` is the isolated
relay, `extension/background.js` holds the relayed-type set, `extension/manifest.json` is the
declaration, and `apps/angular-ai-devtools/src/app/panel-story-index.ts` is the pane. The suites they
redden are the join suite T002 landed, the reader suite T004 landed,
`apps/angular-ai-devtools/src/app/panel-demo.spec.ts` and the scanner this task adds — each mutant is
proved against the untouched source first, so a mutant that passes for the wrong reason reddens here.

## Approach

- Write `scripts/storybook-mutants.test.mjs` as the one suite that proves the mutants and the
  detection boundary. Every mutation is applied to an in-memory copy of the source or to a throwaway
  copy under the OS temp directory removed in `finally`; the tree is never mutated, and the last test
  proves every real file's bytes are unchanged.
- The detection-key scan is the named test E12 rests on: it scans `extension/storybook-index.js`,
  `extension/storybook-preview.js`, `extension/relay.js` and `extension/background.js` for the URL
  signals `iframe.html`, `index.json`, `stories.json` and `/mcp`, for a `fetch(`, an `XMLHttpRequest`
  or a `sendBeacon` anywhere in the detection or read path, and for `__STORYBOOK_CLIENT_API__` at any
  occurrence, and it names the one global the path does read. An empty or missing search space is an
  error naming the file, never a pass.
- The three mutants, each reddening by name against the suite that holds its criterion: an in-memory
  copy of the join that fabricates the count — count plus one, a literal, or the count of unique
  titles — reddens naming the number it reported against the index's own length (SC1); an in-memory
  copy of the join that answers an empty list or count 0 for a page carrying no global reddens naming
  the absence it replaced (SC2); an in-memory copy of the reader that adds a URL check, an
  `index.json` fetch or a `__STORYBOOK_STORY_STORE__` detection key reddens naming
  `window.__STORYBOOK_PREVIEW__`, the global it bypassed (SC3).
- The boundary assertions, each its own test: the detection key is the exact identifier
  `window.__STORYBOOK_PREVIEW__` and no other global is named as a detection key (E11); a page at a
  URL that looks like a Storybook preview without the global is not detected; no declaration in
  `extension/manifest.json` carries `all_frames` or `match_about_blank` and the pin at
  `extension/manifest.test.mjs:204-218` is read and unweakened (E13); the isolated relay path reads no
  page JS property and adds the new event by name to the forwarded types (N4).
- Run the suites each mutant reddens, and read their own failure text rather than this file's: the
  mutant is proved only when the message names the number, the absence or the global it moved.
- Add the suite's `SUITE_DIFF_REASONS` row to `scripts/gate-integrity.test.mjs` in this same task.
- Touch no record, no dependency, no fixture and no page-side file; the mutants live in memory.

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

- SC3

## Acceptance criteria

1. SC3's mutants are proved: an in-memory copy of the join that fabricates the count — count plus
   one, a literal, or the count of unique titles — reddens naming the number it reported against the
   index's own length, and an in-memory copy that answers an empty list or count 0 for a page carrying
   no global reddens naming the absence it replaced (N1, N3).
2. SC3 lands as the detection-key boundary (E11, E12): the detection key is the exact identifier
   `window.__STORYBOOK_PREVIEW__` and no second global is named as a detection key in the join, the
   reader, the relay or the background (E11); the scan finds no `iframe.html`, `index.json`,
   `stories.json` or `/mcp` match and no `fetch(`, `XMLHttpRequest` or `sendBeacon` in the detection
   or read path, refuses an empty or missing search space by name (E12); and an in-memory copy of the
   reader that adds a URL check, an `index.json` fetch or a `__STORYBOOK_STORY_STORE__` detection key
   reddens naming `window.__STORYBOOK_PREVIEW__`, the global it bypassed (N2, N4).
3. The frame boundary is asserted: no declaration in `extension/manifest.json` carries `all_frames` or
   `match_about_blank`, the pin at `extension/manifest.test.mjs:204-218` is read and unweakened, and a
   page whose main frame carries no global is not detected from a child frame (E13).
4. The masked-URL and second-global checks are proved against the untouched files first: the scan over
   the untouched join, reader, relay and background passes, and the same scan over each mutated copy
   reddens naming what it found and the file it found it in.
5. Every mutation is applied to an in-memory copy or a throwaway temp copy removed in `finally`, and
   the last test proves every real file's bytes unchanged; no record, dependency, fixture or page-side
   file is touched.
6. `scripts/storybook-mutants.test.mjs` is added with its `SUITE_DIFF_REASONS` row in
   `scripts/gate-integrity.test.mjs` in this same task; the Verify runs the suite, `npm run check` and
   `npx prettier --check` on every touched file, and the Log names each mutant and the message that
   reddened for it.

## Verify

```bash
node --test scripts/storybook-mutants.test.mjs && npm run check && npx prettier --check scripts/storybook-mutants.test.mjs scripts/gate-integrity.test.mjs
```

## Log

- pending — sliced by the planner at M075's plan gate. This Log records the declaration count of this task's new suite, the search space the scan examined, and for each of the three mutants the exact message that reddened naming the number, the absence or the global it moved.
- 2026-12-15: task reset to pending — plan-files: T005 must declare research/raw/m075-storybook-preview.json because apps/angular-ai-devtools-extension-e2e/src/storybook-preview.spec.ts writes it with M075_CAPTURE=1 and scripts/storybook-index.test.mjs reads it
- 2026-12-15: task reset to pending — plan-files: T005 adds the scan and mutants that read extension/manifest.json, so the pinned closure names the e2e spec that reads it; declare it here
