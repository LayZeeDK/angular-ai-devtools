---
id: T006
title: Prove the panel counts, budget, type-check scope and extension reading are unchanged, owning SC5 and the panel surface contract
wave: 6
status: done
deps: [T005]
agent: build_T006
base: 1c66298046286c0961339468c1bd15a6ee46076c
worktree: null
task_branch: null
files:
  - scripts/showcase-panel-unchanged.test.mjs
  - scripts/gate-integrity.test.mjs
  - research/raw/m080-showcase-stories-inputs.json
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

# T006 — Prove the panel counts, budget, type-check scope and extension reading are unchanged, owning SC5 and the panel surface contract

## Context

The panel the showcase stories must leave unchanged is pinned by its own committed text (INTENT SC5,
C7): `apps/angular-ai-devtools/src/app/app.routes.ts:18` declares `PANEL_SURFACES` with 40 names and
the same file writes 10 `path: '` literals at `:114-124`; `apps/angular-ai-devtools/src/app/panel-demo.ts`
carries 40 `LOADERS` keys and its `FACTS` at `:81` carries 37 keys naming none of the six surfaces;
`extension/copy-digest.json` carries 204 digest rows; `research/raw/m048-surface-copy.json` and
`research/raw/m061-surface.json` hold the copy record's 31 surfaces and 213 compared sentences and
`orderedPaths` 50; `scripts/panel-copy.test.mjs:987-988` pins the written routes at 10 and
`:1305-1366` holds the `panel-*.ts` copy-surface glob. `scripts/panel-bundle-budget.test.mjs:81-83,103,110-112`
holds `EXPECTED_INITIAL_BUDGET` `520kb`/`1mb`, `PRE_MILESTONE_INITIAL_KB` 535.44 kB and
`MILESTONE_BUDGET_MOVE` `{ milestone: 'M079', costKb: 75.95 }` at its 611.39 kB ceiling. The panel
entry is `apps/angular-ai-devtools/src/main.ts` booting `app.ts`, with
`apps/angular-ai-devtools/src/app/app.html:1` mounting `<app-panel-shell></app-panel-shell>`, and
`apps/angular-ai-devtools/tsconfig.check.json` includes `src/**/*.ts`, so `npm run check:panel`
type-checks every story placed under the panel app's `src`.

T002 landed the six showcase `.stories.ts` files and the one declaration under
`apps/angular-ai-devtools/src/showcase/`; T005 landed the one glob resolving to eleven story files
and re-baselined the M078 pins. T001 published the baseline at
`research/raw/m080-showcase-stories-inputs.json` with the six surface source hashes, the M079
prompt-capability files, M075-M079's extension reading and `spikes/ng222-app` hashes. No surface
component source changes in this milestone, so `research/raw/m073-harness-measurement.json` and
`research/raw/m046-pane-and-copy.json` do not stale and are untouched. This task lands the SC5 proof
(the panel surface contract) and its `SUITE_DIFF_REASONS` row and changes no product source, story,
manifest, configuration or record.

## Approach

- Write `scripts/showcase-panel-unchanged.test.mjs` as the SC5 proof over committed text through
  the pure readers of `scripts/showcase-stories-readers.mjs`, writing no file, building nothing and
  starting no browser, Storybook server or DevTools-panel drive.
- Prove the counts (E18): derive the 40 `PANEL_SURFACES` names and 10 written route literals from
  `app.routes.ts`, the 40 `LOADERS` keys from `panel-demo.ts`, the 204 digest rows from
  `extension/copy-digest.json`, `orderedPaths` 50 and the copy record's 31 surfaces and 213 compared
  sentences from the M048 and M061 records; report each count; a mutant adding a route, a surface, a
  loader key or a digest row reddens naming the count it moved.
- Prove the placement and type-check boundary (E19): every showcase story is a `.stories.ts` file
  and never a `panel-*.ts` file, so it adds no copy-record row and no surface; no panel entry
  (`main.ts`, `app.ts`, `app.html` or the route table) imports or names a story; each story imports
  only its shipped component and workspace modules and never a Storybook package; and
  `tsconfig.check.json` includes `src/**/*.ts`, so `npm run check:panel` type-checks every story
  against packages the workspace installs. Prove the budget constants unchanged — `EXPECTED_INITIAL_BUDGET`
  `520kb`/`1mb`, `PRE_MILESTONE_INITIAL_KB` 535.44 kB, `MILESTONE_BUDGET_MOVE` `{ milestone: 'M079',
  costKb: 75.95 }` at the 611.39 kB ceiling with no new share. A mutant naming a story `panel-*.ts`,
  importing a story from `main.ts` or `app.ts`, adding a Storybook import to a story, or growing the
  initial total past the declared ceiling or widening the budget reddens naming the file, import,
  byte or ceiling it moved.
- Prove the untouched reading (E20): no `chrome.*` member, page global, page read, content script,
  manifest entry or message type appears in any showcase story or declaration; the six explainer
  surface sources, the M079 prompt-capability files (`src/panel/prompt-capability.ts`,
  `src/panel/prompt-capability-guide.ts` and `apps/angular-ai-devtools/src/app/prompt-capability-guidance.component.ts`),
  M075-M079's extension reading (`extension/manifest.json`, `extension/background.js`,
  `extension/relay.js` and the extension runtime files) and `spikes/ng222-app` hash to the baseline
  the measurement record carries; every suite this milestone adds is declared in `SUITE_DIFF_REASONS`
  and every record this milestone writes or re-derives — including the two records carrying
  `storyFiles: 5`, `research/raw/m076-story-gap-inputs.json` and
  `research/raw/m077-story-explain-inputs.json` — is declared in `scripts/recordings.json` with its
  own armed writer. A mutant adding a `chrome.` member to a story, changing a surface source,
  modifying `spikes/ng222-app`, hand-editing a record or adding a suite without its
  `SUITE_DIFF_REASONS` row reddens naming the token, file or record.
- State the no-drive reading: `apps/angular-ai-devtools-extension-e2e/src/devtools-limit.ts:8-9` is
  read and no test title, assertion or annotation claims the DevTools panel was driven, a Storybook
  server or manager page started, a story rendered in a browser or a capture taken.
- Carry the named in-memory mutants, each applied to an in-memory copy so the tree is never written;
  refuse every empty or comment-only search space by name; have the suite prove every real file it
  read byte-identical by sha256 at the end; and make it read the measurement record for the baseline
  hashes rather than spelling any of them itself.
- Append `scripts/showcase-panel-unchanged.test.mjs`'s `SUITE_DIFF_REASONS` row to
  `scripts/gate-integrity.test.mjs` after its last block so no cited line above moves. Touch no
  product source, story, declaration, manifest, configuration or record; install nothing.

- Every suite the pinned-file closure names on a file this task changes is declared here and re-run
  where its assertion moves, so a landing cannot red a suite it did not declare; no earlier assertion
  is weakened and no expected count is loosened.

## Interface contract

None

## Intent coverage

- SC5

## Acceptance criteria

1. `scripts/showcase-panel-unchanged.test.mjs` derives and reports the panel counts 40
   `PANEL_SURFACES` names, 10 written route literals, 40 `LOADERS` keys, 50 ordered paths, 204
   digest rows and the copy record's 31 surfaces and 213 compared sentences from their own
   declarations; a mutant adding a surface name, a written route literal, a loader key or a digest
   row reddens naming the count it moved (E18).
2. The suite holds SC5: what the panel ships is unchanged in every count that pins it, the showcase
   stories sit outside every gate that would charge the panel, and a mutant that adds a route,
   surface, loader key or digest row, grows the bundle past the declared ceiling, imports a story
   from the panel entry, names a story `panel-*.ts`, adds a Storybook import to a story, adds a
   `chrome.` member to a story, changes a surface source, modifies the fixture tree, hand-edits a
   record or adds a suite without its `SUITE_DIFF_REASONS` row reddens naming the count, byte,
   import, file or record it moved (E18, E19, E20).
3. The placement and type-check boundary holds (E19): every showcase story is a `.stories.ts` file
   and never `panel-*.ts`, outside the `panel-*.ts` copy-surface glob; no panel entry imports or
   names a story; each story imports only its shipped component and workspace modules and never a
   Storybook package; `tsconfig.check.json` includes `src/**/*.ts` so `npm run check:panel`
   type-checks every story; a mutant naming a story `panel-*.ts`, importing a story from `main.ts`
   or `app.ts`, or adding a Storybook import to a story reddens naming the file, import or entry.
4. The budget constants are unchanged: `EXPECTED_INITIAL_BUDGET` stays `520kb`/`1mb`,
   `PRE_MILESTONE_INITIAL_KB` stays 535.44 kB and `MILESTONE_BUDGET_MOVE` stays the declared M079
   move `{ milestone: 'M079', costKb: 75.95 }` at its 611.39 kB ceiling with no new share; a mutant
   growing the measured total one byte past the declared ceiling or widening the budget reddens
   naming the byte, ceiling or budget it moved.
5. The untouched reading holds (E20): no `chrome.*` mock, page global, page read, content script,
   manifest entry or message type appears in any showcase story or declaration; the six explainer
   surface sources, the M079 prompt-capability files, M075-M079's extension reading and
   `spikes/ng222-app` hash to the baseline the measurement record carries; a mutant adding a
   `chrome.` member to a story, changing a surface source or modifying `spikes/ng222-app` reddens
   naming the token or file it changed.
6. The record discipline holds: every suite this milestone adds is declared in `SUITE_DIFF_REASONS`
   and every record it writes or re-derives — including the two records carrying `storyFiles: 5` —
   is declared in `scripts/recordings.json` with its own armed writer; a mutant adding a suite
   without its `SUITE_DIFF_REASONS` row or naming a record with no manifest row reddens naming the
   suite or record.
7. The suite reads the measurement record for the baseline hashes, spells no count or hash itself,
   refuses every empty or comment-only search space by name, writes no file, applies every mutant to
   an in-memory copy and proves every real file it read byte-identical by sha256; no test title or
   assertion claims the DevTools panel was driven, a Storybook server started or a story rendered.
8. `scripts/gate-integrity.test.mjs` carries a `SUITE_DIFF_REASONS` row for
   `scripts/showcase-panel-unchanged.test.mjs` appended after its last block so no cited line above
   moves; the Verify runs the suite, `npm run check`, which runs `check:panel` over every story,
   and ends with `npx prettier --check` on every touched file; the Log records the counts, budget,
   hashes and green readings and that no product source, story, manifest, configuration or record
   was changed.

## Verify

```bash
node --test scripts/showcase-panel-unchanged.test.mjs && npm run check && npx prettier --check scripts/showcase-panel-unchanged.test.mjs scripts/gate-integrity.test.mjs research/raw/m080-showcase-stories-inputs.json
```

## Log

- pending — sliced by the planner at M080's plan gate. This Log records the panel counts as read from their own declarations, the placement and type-check readings, the budget constants, the untouched hashes, the manifest and gate readings, the named mutants and that no product source, story, manifest, configuration or record was changed.
- 2026-12-16: task reset to pending — plan-files named six head-pinned records undeclared by T006 (research/raw/m078-ds-story-inputs.json, m078-verdict-claims.json, m077-story-explain-inputs.json, m076-story-gap-inputs.json, m059-record-shapes.json and m055-record-shapes.json, written by armed writer suites T006 declares and read by scripts/showcase-stories-inputs.test.mjs) and land refuses a declared recording whose capture.head is not the landing head, so this task declares the one reader suite scripts/showcase-stories-inputs.test.mjs instead and exempts the six records in this Log, touching no record
- 2026-12-16: landed `scripts/showcase-panel-unchanged.test.mjs` as SC5's proof over committed text through the pure readers of `scripts/showcase-stories-readers.mjs` (readPanelPins, readSurfaceSpec, readRecordedFacts, readStory and maskStringLiterals) beside readShowcaseInventory of `scripts/ds-story-readers.mjs` and the read-only git ls-tree and git cat-file baseline the measurement record `research/raw/m080-showcase-stories-inputs.json` names at its capture.head 2d852260e668eeb03cd142c7ef754e020985315b, writing no file, building nothing and starting no browser, Storybook server or DevTools panel — the suite spells no panel count and no baseline hash itself: it reads the panel counts from the measurement record and re-derives them from their own declarations: 40 PANEL_SURFACES names and 10 written route literals from apps/angular-ai-devtools/src/app/app.routes.ts, 40 LOADERS keys from apps/angular-ai-devtools/src/app/panel-demo.ts, 204 digest rows from extension/copy-digest.json, 50 ordered paths, the copy record's 31 surfaces and 213 compared sentences from research/raw/m048-surface-copy.json and research/raw/m061-surface.json and the M061 counts block agreeing with them; the budget constants read from scripts/panel-bundle-budget.test.mjs and the record stay EXPECTED_INITIAL_BUDGET 520kb/1mb, PRE_MILESTONE_INITIAL_KB 535.44 kB and MILESTONE_BUDGET_MOVE { milestone: 'M079', costKb: 75.95 } at the 611.39 kB ceiling (611390 B) with the measured 611386 B inside it and no new share; the type-check scope holds: tsconfig.check.json includes src/**/*.ts (and src/**/*.d.ts) with exclude src/**/*.node.test.ts and src/**/*.node.spec.ts, tsconfig.app.json includes src/**/*.ts and excludes src/**/*.spec.ts and src/**/*.test.ts and not stories, npm run check:panel is tsc -p apps/angular-ai-devtools/tsconfig.check.json and npm run check names it, the panel test target include **/*.spec.ts charges no story, and every showcase story matches an include glob and no exclude glob of both configs; every showcase story of the six rows of apps/angular-ai-devtools/src/showcase/showcase-surfaces.ts is a .stories.ts file under apps/angular-ai-devtools/src/showcase/ and never a panel-*.ts file in the copy-surface glob apps/angular-ai-devtools/src/app/panel-*.ts, carried by no copy-record, M061 or digest row, imported or named by no panel entry (apps/angular-ai-devtools/src/main.ts, app.ts, app.html and app.routes.ts; app.html still mounts <app-panel-shell></app-panel-shell>), imports only its one shipped component from ../app/<surface>.component as one named binding naming the row's class with three variants each and never a @storybook package, and carries no chrome.* member, page global, page read, content script, manifest entry or message type in the six story files or the declaration; the untouched reading holds against the baseline: the six explainer surface sources hash to the measurement record's surfaces[].sha256 and to capture.head — n1-update-cause caa3823db08959531520d39fe4618d836f0393dca495cd7ad1f6fec5bf3b9ce9, n2-signal-provenance f1f79b9be62a18e9440514b6e5b347a270aadc49a5d95174dab0868e6b46f98a, n3-di-doctor 198d09f4278a30d1170baae0c33e6a183707a27cfc4d638abb4685383cd08ef1, error-explainer 2d7dc542b76e01a75fb23f1b96cc767aa4106c195ee6e9244ad1a7c49eaf365c, interop a28aaba1f5d3c9c6e937fce5d4f5684a7826081b59caa52b8aaa56a90b558053 and stale-view 3ec06d98feeaa11e16955f53d9f2fa09edc61a330632338d7b63e2c72e39687a — the M079 prompt-capability files hash to capture.head (src/panel/prompt-capability.ts 36497ad1675231af84a10efd24e1a5b8c1c68a6f656668b34a56e22cb4272945, src/panel/prompt-capability-guide.ts ca74e6561a06de22a27156b413ee165c7208c8076697da3d65cf71aa98687d3c, apps/angular-ai-devtools/src/app/prompt-capability-guidance.component.ts 18f40a3c69a282f44a03fe6cb11d68b29aaa89eae01a79da6dee6659d549b185), M075-M079's extension reading is untouched with 3 content_scripts declarations, 10 manifest entries, 7 RELAYED_TYPES and 12 message types derived from extension/manifest.json, extension/background.js and extension/relay.js and 56 extension runtime files hashed to capture.head, `spikes/ng222-app` 53 tracked files hash to capture.head, and FACTS carries 24 keys naming none of the six surfaces; record discipline holds: `scripts/recordings.json` carries 41 rows at this head with a row and its own armed writer suite and arm for the measurement record and the 8 staleRecords (including research/raw/m076-story-gap-inputs.json and research/raw/m077-story-explain-inputs.json carrying storyFiles: 5), every suite this milestone adds (6: scripts/showcase-data.test.mjs, scripts/showcase-inventory.test.mjs, scripts/showcase-panel-unchanged.test.mjs, scripts/showcase-stories-inputs.test.mjs, scripts/showcase-storybook.test.mjs and scripts/showcase-test-chain.test.mjs) carries its SUITE_DIFF_REASONS row appended after its last block in `scripts/gate-integrity.test.mjs` with no cited line above moved, and apps/angular-ai-devtools-extension-e2e/src/devtools-limit.ts:8-9 is read stating chrome.devtools is undefined outside DevTools, a devtools:// target is not a page Playwright surfaces and the DevTools panel cannot be driven, with 86 test titles over the 6 added suites claiming no drive; named in-memory mutants (tree never written) each redden naming the count, byte, token, file, entry, suite or record it moved: a surface name, a written route literal, a loader key, a digest row, a panel-*.ts story name, a story imported from main.ts and from app.ts, a @storybook/angular import, a chrome member, a story excluded from the type-check, a widened maximumWarning, a widened costKb and a measured total one byte past the declared ceiling (611391 B against 611390 B), an added manifest entry, content script, RELAYED_TYPE and message type, a changed surface source, prompt-capability file, extension runtime file and spikes/ng222-app file, a hand-edited measurement record, a hand-edited declared record, a record with no manifest row, a suite without its SUITE_DIFF_REASONS row and a title claiming a panel drive; every empty or comment-only search space is refused by name, two readings answer deep-equal with the inputs unchanged, and every real file read (348) is proved byte-identical by sha256; green reading: node --test scripts/showcase-panel-unchanged.test.mjs 14 tests, pass 14, fail 0; one real-tree mutant was run and restored byte-identical by sha256: adding 'showcase-extra-surface' to PANEL_SURFACES in apps/angular-ai-devtools/src/app/app.routes.ts reddened naming the panelSurfaceNames count 40 -> 41 and the added name (cea8fc004ce547bf842eaab3eb697328b6d0a4a92a9eb27f35194b540731f2b9 before and after); npx prettier --check passed on `scripts/showcase-panel-unchanged.test.mjs`, `scripts/gate-integrity.test.mjs` and `research/raw/m080-showcase-stories-inputs.json`, and npm run check passed including check:panel, gate:fix-record (0 findings) and format:check; plan-files named six head-pinned records undeclared by T006 (research/raw/m078-ds-story-inputs.json, m078-verdict-claims.json, m077-story-explain-inputs.json, m076-story-gap-inputs.json, m059-record-shapes.json and m055-record-shapes.json), so this task was reset once and declared the one reader suite `scripts/showcase-stories-inputs.test.mjs` by `task-reset --amend-files` in state commit ffb76976 instead, exempting the six records in this Log and touching none of them, while `research/raw/m080-showcase-stories-inputs.json` stays declared as the measurement record because it head-pins itself by design (not compared to HEAD) and is untouched; no product source, story, declaration, manifest, configuration or record was changed, nothing was installed, no browser, Storybook server, manager page or DevTools panel was driven, and extension/panel/index.html was not rebuilt — ready.
- Landed paths: `scripts/showcase-panel-unchanged.test.mjs`, `scripts/gate-integrity.test.mjs`, `research/raw/m080-showcase-stories-inputs.json`, `scripts/capability-guidance-inputs.test.mjs`, `scripts/ds-panel-unchanged.test.mjs`, `scripts/ds-story-inputs.test.mjs`, `scripts/ds-story-mutants.test.mjs`, `scripts/ds-tokens.test.mjs`, `scripts/prompt-capability-guide.test.mjs`, `scripts/prompt-capability.test.mjs`, `scripts/gate-integrity-default-tasks.test.mjs`, `scripts/head-record.test.mjs`, `scripts/m069-verdict-claims.test.mjs`, `scripts/m078-verdict-claims.test.mjs`, `scripts/outlet-verdict-claims.test.mjs`, `scripts/recordings-manifest.test.mjs`, `scripts/guard-verdict-claims.test.mjs`, `scripts/m067-verdict-claims.test.mjs`, `scripts/m068-verdict-claims.test.mjs`, `scripts/m079-verdict-claims.test.mjs`, `scripts/navigation-blocking.test.mjs`, `scripts/chunk-failure-claims.test.mjs`, `scripts/copy-check.test.mjs`, `scripts/m072-verdict-claims.test.mjs`, `scripts/m073-verdict-claims.test.mjs`, `scripts/m074-verdict-claims.test.mjs`, `scripts/m075-verdict-claims.test.mjs`, `scripts/m076-verdict-claims.test.mjs`, `scripts/m077-verdict-claims.test.mjs`, `scripts/prompt-capability-unchanged.test.mjs`, `scripts/story-explain-inputs.test.mjs`, `apps/angular-ai-devtools/src/app/story-explain.component.spec.ts`, `scripts/story-explain-mutants.test.mjs`, `scripts/story-explain.test.mjs`, `scripts/story-gap-inputs.test.mjs`, `scripts/story-gap-mutants.test.mjs`, `scripts/storybook-mutants.test.mjs`, `scripts/token-baseline.test.mjs`, `apps/angular-ai-devtools/src/app/panel-demo.spec.ts`, `scripts/story-gap.test.mjs`, `scripts/tutor-answer.test.mjs`, `scripts/tutor-record-shapes.test.mjs`, `scripts/guard-record-shapes.test.mjs`, `scripts/outlet-record-shapes.test.mjs`, `scripts/teardown-leak-shapes.test.mjs`, `scripts/tutor-signals-shapes.test.mjs`, `scripts/teardown-leak.test.mjs`, `scripts/showcase-stories-inputs.test.mjs` — each is read from this tree, ready.
