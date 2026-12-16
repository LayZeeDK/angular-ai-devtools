---
id: T005
title: Prove the one Storybook configuration hosts eleven story files and re-baseline the M078 pins, owning SC4
wave: 5
status: pending
deps: [T002]
agent: null
base: null
worktree: null
task_branch: null
files:
  - .storybook/main.ts
  - scripts/ds-storybook-app.test.mjs
  - scripts/ds-story-mutants.test.mjs
  - scripts/ds-story-variants.test.mjs
  - scripts/ds-story-readers.mjs
  - scripts/m078-verdict-claims.test.mjs
  - research/raw/m078-verdict-claims.json
  - scripts/ds-story-inputs.test.mjs
  - research/raw/m078-ds-story-inputs.json
  - scripts/showcase-storybook.test.mjs
  - scripts/gate-integrity.test.mjs
  - scripts/capability-guidance-inputs.test.mjs
  - scripts/ds-panel-unchanged.test.mjs
  - scripts/recordings-manifest.test.mjs
  - scripts/prompt-capability-guide.test.mjs
  - scripts/prompt-capability.test.mjs
  - scripts/copy-check.test.mjs
  - scripts/ds-tokens.test.mjs
  - scripts/gate-integrity-default-tasks.test.mjs
  - scripts/head-record.test.mjs
  - scripts/m079-verdict-claims.test.mjs
  - scripts/m068-verdict-claims.test.mjs
  - scripts/m069-verdict-claims.test.mjs
  - scripts/outlet-verdict-claims.test.mjs
  - scripts/prompt-capability-unchanged.test.mjs
  - scripts/story-explain-inputs.test.mjs
  - apps/angular-ai-devtools/src/app/story-explain.component.spec.ts
  - scripts/story-explain-mutants.test.mjs
  - scripts/story-explain.test.mjs
  - scripts/m077-verdict-claims.test.mjs
  - scripts/guard-verdict-claims.test.mjs
  - scripts/m067-verdict-claims.test.mjs
  - scripts/navigation-blocking.test.mjs
  - scripts/story-gap-inputs.test.mjs
  - apps/angular-ai-devtools/src/app/panel-demo.spec.ts
  - scripts/story-gap-mutants.test.mjs
  - scripts/story-gap.test.mjs
  - scripts/m076-verdict-claims.test.mjs
  - scripts/chunk-failure-claims.test.mjs
  - scripts/m072-verdict-claims.test.mjs
  - scripts/m073-verdict-claims.test.mjs
  - scripts/m074-verdict-claims.test.mjs
  - scripts/m075-verdict-claims.test.mjs
  - scripts/storybook-mutants.test.mjs
  - scripts/token-baseline.test.mjs
  - scripts/tutor-answer.test.mjs
  - scripts/tutor-record-shapes.test.mjs
  - scripts/guard-record-shapes.test.mjs
  - scripts/outlet-record-shapes.test.mjs
  - scripts/teardown-leak-shapes.test.mjs
  - scripts/tutor-signals-shapes.test.mjs
  - scripts/teardown-leak.test.mjs
  - scripts/showcase-stories-inputs.test.mjs
  - scripts/showcase-inventory.test.mjs
---

# T005 — Prove the one Storybook configuration hosts eleven story files and re-baseline the M078 pins, owning SC4

## Context

The one Storybook configuration pair is `.storybook/main.ts` (6 lines, 355 bytes, one story glob list
with the one glob `../apps/angular-ai-devtools/src/ds/*.stories.ts` and no `framework` and no
addons) and `.storybook/preview.ts` (5 lines, 249 bytes, importing only
`apps/angular-ai-devtools/src/styles.css`). The Storybook Angular package `11.0.6` is pinned at
`package.json:42` and in `package-lock.json:34` with its locked entry at `:8904-8907`; nothing is
installed and no Storybook package directory exists under node_modules (INTENT C1).

M078 pinned that configuration and the design system's inventory: `scripts/ds-storybook-app.test.mjs:58-59`
pins `EXPECTED_STORY_GLOB` and `EXPECTED_STORIES = 5`, `:573-590` refuses a story glob list carrying
more than one glob, `:600-640` refuses a glob that differs or resolves to anything but exactly those
five files, `:297` asserts one `.storybook` directory in the tree, and `:1309-1343` plants a
panel-demo story file under a second glob as the SC4 mutant.
`scripts/ds-story-mutants.test.mjs` re-runs the same checks over in-memory mutants, and its own
planted showcase story sits at `:2926-2948`. `scripts/ds-story-variants.test.mjs:254,694` holds
`DS_COMPONENTS` at five rows and its second-copy scanner (`:574-610`) refuses a second DS row list
under `apps/` and `scripts/`. `scripts/m078-verdict-claims.test.mjs` pins the M078 criteria and edges
and quotes those tests, and its record is `research/raw/m078-verdict-claims.json`.
`research/raw/m078-ds-story-inputs.json` records `measured.testChain.storyGlobMatches` 0 and the
recordings rows beside its own row, its `capture.head` `839fc320d1f792216e347daf35b16df77a3deaf6` and
its pre-milestone absence block frozen at that head.

T002 landed the one showcase declaration and the six showcase story files under
`apps/angular-ai-devtools/src/showcase/`, so the one glob must now resolve to the five design-system
story files `DS_COMPONENTS` names plus the six showcase story files `SHOWCASE_SURFACES` names —
eleven files — and no other file, while `DS_COMPONENTS` keeps exactly five rows and no showcase
story is a design-system component row (INTENT SC4, C4, C6). This task changes the one glob and
re-baselines the M078 pins and records the resolution moves, in the same landing.

## Approach

- Change `.storybook/main.ts` to keep one story glob list over the one `.storybook` directory with
  exactly one glob, `'../apps/angular-ai-devtools/src/**/*.stories.ts'`, and no `framework` and no
  addons; it resolves from `.storybook` to exactly the five design-system story files plus the six
  showcase story files — eleven files — and no other file. Keep `.storybook/preview.ts` unchanged,
  naming only `apps/angular-ai-devtools/src/styles.css`; keep `@storybook/angular` at `11.0.6`
  identically in `package.json` and `package-lock.json`, install nothing and edit neither manifest.
- Re-baseline `scripts/ds-storybook-app.test.mjs` honestly: `EXPECTED_STORY_GLOB` becomes the one
  new glob and `EXPECTED_STORIES = 11`; the expected story paths are the five design-system story
  paths read from `DS_COMPONENTS` in `apps/angular-ai-devtools/src/ds/ds-components.ts` plus the six
  showcase story paths read from `SHOWCASE_SURFACES` in the declaration T002 landed, through the
  readers, never spelled twice in the suite; its refusal messages name eleven story files and the
  one-glob rule. Re-cut its mutants honestly: a second glob is still refused naming the extra glob
  and the file it pulls in (the planted showcase story path moves outside the one glob's own match
  so a second glob still reddens without colliding with the legitimate eleven), a glob at a
  directory holding no stories is refused, a story file removed from or added to the glob's match
  is refused, an unshipped stylesheet is refused, one pin manifest edited without the other is
  refused, and a second `.storybook` directory is refused. No assertion is weakened; the tests still
  read one configuration pair and one glob list.
- Re-baseline `scripts/ds-story-mutants.test.mjs` in-memory mutants to the same eleven-file expected
  set through the same readers — its planted showcase story path moves outside the one glob's match
  and its mutants still redden naming the glob, path or file pair they changed — with no mutant
  dropped or weakened.
- Re-baseline `scripts/ds-story-variants.test.mjs` honestly: `DS_COMPONENTS` stays at exactly five
  rows; its second-copy scanner recognises the showcase declaration as its own separate inventory
  (not a second copy of the DS row list) and refuses a second copy of either row list under `apps/`
  and `scripts/`, with its real-run reading and mutants still biting.
- Re-baseline `scripts/m078-verdict-claims.test.mjs` where this head moved a cited test, line or
  declaration count and re-derive `research/raw/m078-verdict-claims.json` through its own armed
  writer `M078_CAPTURE=1 node --test scripts/m078-verdict-claims.test.mjs`; a second armed run moves
  no byte and the unarmed run is green.
- Update `scripts/ds-story-inputs.test.mjs` where a fixed reading moved honestly (its recorded
  recordings-row count beside its own row and the M078 pin values it derives; the test-chain story
  glob match count stays 0 and its pre-milestone absence block stays frozen at `capture.head`) and
  re-derive `research/raw/m078-ds-story-inputs.json` through its own armed writer `M078_CAPTURE=1
  node --test scripts/ds-story-inputs.test.mjs`; a second armed run moves no byte.
- Write `scripts/showcase-storybook.test.mjs` as the SC4 proof over committed text through the pure
  readers of `scripts/showcase-stories-readers.mjs`: one `.storybook` directory in the tree, one
  story glob list in `.storybook/main.ts` with exactly one glob and no framework or addons, the glob
  resolving from `.storybook` to exactly eleven files — the five `DS_COMPONENTS` stories plus the six
  `SHOWCASE_SURFACES` stories and no other — `.storybook/preview.ts` naming only the token
  stylesheet, `@storybook/angular` 11.0.6 identically in the root devDependencies and the locked
  entry, no Storybook package installed, and `DS_COMPONENTS` at exactly five rows with no showcase
  story as a DS row. Prove E15-E17 with the named in-memory mutants: a second glob or a second
  `.storybook` directory, a glob at a directory holding no stories, a glob whose match omits a
  showcase story or a DS story or includes a file outside the eleven, a stylesheet the design system
  does not ship, and one pin manifest edited without the other — each reddening naming the glob,
  path or file pair it changed; an absent or empty configuration reddens naming the missing path;
  every empty or comment-only search space is refused by name and the suite proves every real file
  it read byte-identical by sha256 at the end.
- Append `scripts/showcase-storybook.test.mjs`'s `SUITE_DIFF_REASONS` row to
  `scripts/gate-integrity.test.mjs` after its last block so no cited line above moves. No other
  record, manifest, product source or story is touched; nothing is installed and no Storybook
  server, manager page or preview iframe is started or claimed.

- Every suite the pinned-file closure names on a file this task changes is declared here and re-run
  where its assertion moves, so a landing cannot red a suite it did not declare; no earlier assertion
  is weakened and no expected count is loosened.

## Interface contract

None

## Intent coverage

- SC4

## Acceptance criteria

1. `.storybook/main.ts` keeps one story glob list over one `.storybook` directory with one glob
   resolving from `.storybook` to exactly eleven `.stories.ts` files — the five design-system story
   files `DS_COMPONENTS` names plus the six showcase story files `SHOWCASE_SURFACES` names — and no
   other file; `.storybook/preview.ts` names only `apps/angular-ai-devtools/src/styles.css`; the
   Storybook Angular package stays pinned at 11.0.6 identically in `package.json` and
   `package-lock.json` with nothing installed; `DS_COMPONENTS` keeps exactly five rows and no
   showcase story is a design-system component row.
2. `scripts/showcase-storybook.test.mjs` holds SC4 with E15-E17: the one configuration pair and the
   one glob, the eleven-file resolution, the preview stylesheet, the unchanged pin pair and the
   non-empty configuration; a mutant adding a second glob or a second `.storybook` directory,
   pointing the glob at a directory holding no stories, removing a showcase or DS story from the
   glob's match, adding a file to the glob's match, naming a stylesheet the design system does not
   ship, or editing one pin manifest without the other reddens naming the glob, path or file pair it
   changed (E15, E16, E17).
3. `scripts/ds-storybook-app.test.mjs` is re-baselined in this same landing: `EXPECTED_STORY_GLOB`
   and `EXPECTED_STORIES = 11`, its expected story paths read from `DS_COMPONENTS` and
   `SHOWCASE_SURFACES` through the readers and never spelled twice, and its mutants re-cut honestly
   so a second glob, a glob at an empty directory, an extra or missing match, an unshipped stylesheet,
   one pin manifest edited without the other and a second `.storybook` directory each still redden
   naming what they changed; no assertion is weakened.
4. `scripts/ds-story-mutants.test.mjs` is re-baselined to the same eleven-file expected set with its
   planted showcase story path outside the one glob's match and no mutant dropped or weakened;
   `scripts/ds-story-variants.test.mjs` keeps `EXPECTED_ROWS = 5` and its second-copy scanner does
   not read the showcase declaration as a copy of the DS row list while still refusing a second copy
   of either row list under `apps/` and `scripts/`.
5. `scripts/m078-verdict-claims.test.mjs` is re-baselined where this head moved a cited test, line or
   declaration count and `research/raw/m078-verdict-claims.json` is re-derived through its own armed
   writer `M078_CAPTURE=1 node --test scripts/m078-verdict-claims.test.mjs`; a second armed run moves
   no byte, the unarmed run is green, and every citation resolves at this head.
6. `scripts/ds-story-inputs.test.mjs` carries the readings this head measures, honestly updated where
   a fixed reading moved, and `research/raw/m078-ds-story-inputs.json` is re-derived through its own
   armed writer `M078_CAPTURE=1 node --test scripts/ds-story-inputs.test.mjs`; a second armed run
   moves no byte, the unarmed run is green, its story glob match count stays 0 and its pre-milestone
   absence block stays frozen at `capture.head`.
7. Neither record is hand-edited, no other record, manifest, product source or story is touched,
   nothing is installed and no Storybook server, manager page or preview iframe is started or
   claimed; `scripts/gate-integrity.test.mjs` carries the new suite's `SUITE_DIFF_REASONS` row
   appended after its last block moving no cited line above it.
8. The Verify runs the armed re-derivations and the new suite in one armed `node --test` group, the
   unarmed reader suites, `npm run check` and ends with `npx prettier --check` on every touched file;
   the Log records each record's before and after bytes and sha256, the heads recorded, the moved
   readings, the mutants and the suites' green readings.

## Verify

```bash
M078_CAPTURE=1 node --test scripts/m078-verdict-claims.test.mjs scripts/ds-story-inputs.test.mjs scripts/showcase-storybook.test.mjs && node --test scripts/ds-storybook-app.test.mjs scripts/ds-story-mutants.test.mjs scripts/ds-story-variants.test.mjs && npm run check && npx prettier --check .storybook/main.ts scripts/ds-storybook-app.test.mjs scripts/ds-story-mutants.test.mjs scripts/ds-story-variants.test.mjs scripts/ds-story-readers.mjs scripts/m078-verdict-claims.test.mjs research/raw/m078-verdict-claims.json scripts/ds-story-inputs.test.mjs research/raw/m078-ds-story-inputs.json scripts/showcase-storybook.test.mjs scripts/gate-integrity.test.mjs
```

## Log

- pending — sliced by the planner at M080's plan gate. This Log records the one glob landed and the eleven files it resolves to, the M078 pins re-baselined, both re-derived records' before and after bytes and sha256, the heads recorded, the named mutants and that no other record, manifest or product source was changed.
- 2026-12-16: task reset to pending — plan-files named four head-pinned records undeclared by T005 (research/raw/m077-story-explain-inputs.json, m076-story-gap-inputs.json, m059-record-shapes.json and m055-record-shapes.json, written by armed writer suites T005 declares and read by scripts/showcase-stories-inputs.test.mjs) and land refuses a declared recording whose capture.head is not the landing head, so this task declares the one reader suite scripts/showcase-stories-inputs.test.mjs instead and exempts the four records in this Log, touching no record
- 2026-12-16: task reset to pending — T005 also declares scripts/showcase-inventory.test.mjs: the second-copy scanner now refuses a second copy of either inventory row list and T002 seventh-row mutant fixtures in scripts/showcase-inventory.test.mjs spell three showcase-shaped row literals, so this task reshapes those fixtures to tuples and keeps them under apps/ and scripts/ honest
