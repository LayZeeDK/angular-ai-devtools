# Decision synthesis — M078 ds-story-variants

Written at the ship head `efeb60086e94c1f6d3c7583e8a3dbb8644f92229` from evidence in the
tree. This milestone ran no separate research phase: INTENT.md's `## Open questions` answers
"none for research or decide" and states the eight measurements its own define raised in
`## Corrections` (C1-C8), so the questions this synthesis answers are the ones those
corrections and the landed tasks' measured verifies raised. Each is answered here from the
records T001 wrote and T003/T008/T009/T010/T011 re-derived
(`research/raw/m078-ds-story-inputs.json`, `research/raw/m078-verdict-claims.json` and the
fixture, shape and stability records they cite), the modules and suites the tasks landed, the
review artifacts collected at this head and the project verify ledger entry at this head.
Every reading below names the record, suite, log or command that produced it; nothing here is
recalled from memory.

## Settled

1. Does a Storybook application or any story exist at this boundary, and what is the design
   system? Answer: the roadmap entry's premise is falsified by measurement (INTENT C1, C2). At
   `530e04e7` on `gsd-path/M078`, `grep -ic storybook package.json package-lock.json` printed
   `package.json:0` and `package-lock.json:0`, `ls node_modules | grep -ic storybook` printed
   `0`, `node_modules/@storybook` was absent, `.storybook`, `apps/*/.storybook` and
   `spikes/*/.storybook` were all three absent and `git ls-files '*.stories.*' | wc -l` printed
   `0`. M078 therefore authored the repository's Storybook package pin, its configuration and
   its story corpus from nothing; no earlier story file, story index, manager page or iframe
   was read, edited or extended, and the recorded M075 fixture index
   (`research/raw/m075-storybook-preview.json`) stays M075's. The baseline record
   `research/raw/m078-ds-story-inputs.json` (6786 bytes, sha256
   `23a6bba0567d2e7b6c55e5ee6070d0153a33b5d66723f2014127b40027457311`, schema
   `m078-ds-story-inputs/v1`, `capture.command`
   `M078_CAPTURE=1 node --test scripts/ds-story-inputs.test.mjs`, `capture.head`
   `839fc320d1f792216e347daf35b16df77a3deaf6`) freezes that pre-milestone absence at
   `preMilestone`: 0 `.stories.*` files, 0 Storybook mentions in `package.json` and
   `package-lock.json` (`packageJson` 0, `packageLockJson` 0, `total` 0), 0 `.storybook`
   directories under `.`, `apps` and `spikes`, and 36 recordings rows. The design system at
   this head is five shipped declarations and one stylesheet and no other: `PanelShellComponent`
   (`app-panel-shell`, `apps/angular-ai-devtools/src/app/panel-shell.component.ts`, sha256
   `0235f0b3…`), `AnswerBlockComponent` (`app-answer`, `answer-block.component.ts`,
   `a99eb221…`), `PanelToastOutletComponent` (`app-panel-toast`, `panel-toast.service.ts`,
   `e5c0f235…`), `PanelConfirmDialogComponent` (`app-panel-confirm-dialog`,
   `panel-confirm-dialog.component.ts`, `468ce356…`) and `PanelTooltipDirective`
   (`[appPanelTooltip]`, `panel-tooltip.ts`, `429619d4…`); the token layer is M069's
   `apps/angular-ai-devtools/src/styles.css` (301 lines, 11648 bytes, sha256
   `4926ba86a8553bb2216247e1fc5459026af0eac680fd0f0ad8a65e3eb05ec799`), which takes a
   stylesheet entry in the Storybook configuration rather than a component row. The panel's
   own surfaces, `panel-demo.ts`, `page-picker.component.ts`, `chat-entry.component.ts` and any
   `@angular/material` or `@angular/aria` component are outside the design system (C2, N1).
   `@angular/cdk` `~22.1.0` is present at `package.json:53` (added by M072 at `e52a35e0` in
   both manifests) while `@angular/material` is not in the workspace (`grep -ic material
   package.json package-lock.json` printed 0 and 0; the only Material in the tree is the
   counter fixture's own in `spikes/ng222-app/package.json`, C3). Verification is node-side
   reading of committed text plus in-memory mutants: no Storybook package is installed, no
   Storybook server is started, no story page and no DevTools panel is driven —
   `DEVTOOLS_PANEL_LIMIT`
   (`apps/angular-ai-devtools-extension-e2e/src/devtools-limit.ts:8-9`) states `chrome.devtools`
   is undefined outside DevTools and a `devtools://` target is not a page Playwright surfaces —
   and no criterion, assertion or test title claims otherwise (C5, N9).
2. What is the one declaration and what do the five story files declare? Answer:
   `apps/angular-ai-devtools/src/ds/ds-components.ts` (2586 bytes, sha256
   `643b86784210a55751a4b85e1703e52e1db3074efe555faea0ec34422abbe742`, 59 lines) publishes one
   `DS_COMPONENTS` array of five rows — the `PANEL_HARNESSES` pattern — each carrying the
   exported class or directive name, the selector its decorator carries verbatim, the shipped
   declaration's source path and its story path, with no sixth row. The reader `readDsInventory`
   (`scripts/ds-story-readers.mjs:439`) answers those rows from the text; no suite spells them
   itself, the E5 second-copy scan examined 369 code-bearing files and found the one
   declaration, and a planted second copy or a zero-row declaration reddens naming both files
   or the emptiness. The five hand-authored CSF story files sit under
   `apps/angular-ai-devtools/src/ds/`, import the shipped declaration from its row's source
   path verbatim (`../app/panel-shell.component`, `../app/answer-block.component`,
   `../app/panel-toast.service`, `../app/panel-confirm-dialog.component`,
   `../app/panel-tooltip`) and declare non-empty `args` in their own default export beside
   named story exports in the file's own declaration order: `shell.stories.ts` (601 bytes,
   sha256 `357e19c4…`) meta args `{ confirmTitle: 'Confirm action', toastMessage: 'Panel shell
   controls are ready' }` with 3 variants `Default`, `Confirming` (`{ confirmTitle: 'Delete the
   saved draft' }`) and `ToastRaised` (`{ toastMessage: 'Copied to the clipboard' }`);
   `answer-block.stories.ts` (511 bytes, `cb4f9869…`) meta args `{ value: 'The answer arrives as
   <b>text</b>, not markup — café', className: 'ai-answer' }` with 2 variants `Default` and
   `Unclassed` (`{ className: '' }`); `toast.stories.ts` (461 bytes, `81654b9a…`) meta args
   `{ message: 'Copied to the clipboard' }` with 2 variants `Default` and `Dismissed`
   (`{ message: '' }`); `confirm-dialog.stories.ts` (634 bytes, `048f82c3…`) meta args
   `{ title: 'Confirm action', body: 'Do you want to continue with this action?', acceptLabel:
   'Accept', dismissLabel: 'Dismiss' }` with 2 variants `Default` and `Destructive`
   (`{ title: 'Delete the saved draft', acceptLabel: 'Delete' }`); and `tooltip.stories.ts`
   (522 bytes, `319a18e9…`) meta args `{ appPanelTooltip: 'Copy the panel summary to the
   clipboard' }` with 2 variants `Default` and `NonAsciiSentence` (`{ appPanelTooltip: 'Copiez le
   résumé — appuyez sur Entrée' }`). Variant counts are 3/2/2/2/2 — 11 rows in all — each read
   from the file's own named exports, each row carrying its export name, the meta args it
   inherits and its own override verbatim beside them (E6-E9, N4); the default export and the
   meta object are never counted as variants; no arg name, variant name or value is trimmed,
   case-folded, Unicode-normalised, HTML-interpreted or numerically coerced (E4, E9); and a
   repeated reading answers deep-equal values while writing nothing into its inputs (E10, held
   out).
3. What is the Storybook application, and what is its pin? Answer: one declared workspace
   project authored as configuration plus one pinned devDependency, rather than a running
   server (C3, SC4). `.storybook/main.ts` (355 bytes, sha256
   `1bf96299117d7dcc0867ccd2f3ce4f8beb2b7b9865341feb22c69548e75eec19`, 6 lines) carries exactly
   one story glob list, `['../apps/angular-ai-devtools/src/ds/*.stories.ts']`, which resolves
   under the shipped tree to exactly the five DS story files and no others (E13);
   `.storybook/preview.ts` (249 bytes, `0888a697…`, 5 lines) names the design system's own
   token stylesheet `../apps/angular-ai-devtools/src/styles.css` as the one stylesheet the
   Storybook loads (E14). `@storybook/angular` `11.0.6` appears identically in `package.json:42`
   (`devDependencies`), as the lockfile root manifest at `package-lock.json:34` and as
   `node_modules/@storybook/angular` `{ "version": "11.0.6", "dev": true }` at `:8904-8905` —
   both or neither (N7). Nothing was installed: no `npm install` ran, `node_modules/@storybook`
   is absent, and the lock entry carries no `resolved` or `integrity` field because no fetch
   produced one; the entry went in `devDependencies` because `panel-confirm-gate.test.mjs`
   pins the exact `dependencies` set. The Storybook project is reachable from neither the
   extension build nor `npm test`: the `test` chain was read as 8 stages and 6 globs, which
   matched 271 files and 0 `.stories.*` files, and no stage runs `test-storybook`,
   `storybook test`, `@storybook/addon-vitest` or `@storybook/test-runner` (E11, E12, N5);
   `build-extension` carries 19 string options and none names `.storybook` or `.stories`, and
   the second-story-glob scan examined 608 code-bearing files and found the one list
   `.storybook/main.ts` only (N7). A configuration with no globs, an empty list, a missing file
   or a glob reaching no story reddens as an empty configuration and never passes on zero
   stories (E15); the dismissed concurrency edge E16 is carried verbatim in the census and its
   test proves the configuration, manifests and stories are static committed text read
   synchronously with no listener, port or watcher.
4. What are the suites and the shared readers, and what does each prove? Answer:
   `scripts/ds-story-readers.mjs` (39016 bytes, sha256
   `ccef1e99ca56fae129a809834ad5c70354ab69c90c22fc488727375f3961c2bc`, 1119 lines) publishes six
   pure synchronous text readers — `readDsInventory` (`:439`), `readStory` (`:664`),
   `readStorybookConfig` (`:791`), `readTestChain` (`:899`), `readDependencyPin` (`:962`) and
   `readPanelPins` (`:1095`) — over the declaration, story, configuration, chain, pin and panel
   texts, and all six M078 suites read their subjects through them rather than re-implementing
   the parse. The six suites and their unarmed readings at this head:
   `scripts/ds-story-variants.test.mjs` (69128 bytes, sha256
   `29fb69d944b4ba9dd81c82f64110a882a9998b84a6821a5bcdab9644b33fd854`, 1980 lines) 14 tests, 14
   pass — SC1 with held-out E5 and SC2 with held-out E10; `scripts/ds-storybook-app.test.mjs`
   (63170 bytes, `50ae4dbff9348a332ecf2d33dacad7d5f0fcd39958de74ed134788146b8b06a2`, 1851 lines)
   12 tests, 12 pass — SC3, SC4 and E11-E16; `scripts/ds-panel-unchanged.test.mjs` (45732
   bytes, `828473095b7fbddc9dc513ce45ee41cc0ba5c5cdbb56a9ae52a1394cb0f554f2`, 1158 lines) 10
   tests in 3 groups, 10 pass — SC5, E17 and E18; `scripts/ds-story-mutants.test.mjs` (126130
   bytes, `c1c53459222551a3cffb0cd46aa658fe8ecb7fea9d47f754431e1a0851ca4380`, 3441 lines) 22
   tests in 7 groups, 22 pass — every SC1-SC5 mutant; `scripts/ds-story-inputs.test.mjs` (64974
   bytes, `9298bf1ea4b4cda9b1e27a94c73ab2b29040baa170034db54a7ca346092df97c`, 1796 lines) 13
   tests in 2 groups, 13 pass unarmed and 14 armed (the armed writer is one extra `it` behind
   `M078_CAPTURE=1`, `:887`); and `scripts/m078-verdict-claims.test.mjs` (183062 bytes,
   `cfeeceee3b26054fd3d904e3d45368b73bc393976bbd3e2f0f33d3a4d3416d2b`, 4025 lines) 16 tests in 4
   groups, 16 pass unarmed and 17 armed. Every suite reads its files as static text and closes
   with a byte-identity check; the mutants suite read 31 real files and held each sha256
   identical at first read and at the end, made one throwaway copy under the OS temp directory
   and removed it in `finally`, and refuses an empty, missing or comment-only search space by
   name.
5. What does the panel side carry, and does it move? Answer: it is unchanged, and the milestone
   pays it nothing (C6, SC5). `apps/angular-ai-devtools/src/app/app.routes.ts:18` declares
   `PANEL_SURFACES` with 40 names and the same file writes 10 non-surface `path: '` literals.
   The surface census `research/raw/m061-surface.json` (66497 bytes, sha256
   `cfed1c563fbc7d7210df83c3467a1ae83be85887701f642ffb2279426bcc577c`) reads `panelSurfaces` 40,
   `loaderKeys` 40, `orderedPaths` 50 (the ten written routes after M077), 204 digest rows, 0
   pane sentences and the copy record's 31 surfaces and 213 sentences; M078 adds no surface, no
   loader key, no route, no `panel-*.ts` file and no copy-record row, so none of those counts
   moves. The budget is unmoved: `scripts/panel-bundle-budget.test.mjs:81`, `:103` and
   `:110-133` hold `EXPECTED_INITIAL_BUDGET` 520kb warning / 1mb error, `PRE_MILESTONE_INITIAL_KB`
   535.44 kB and `MILESTONE_BUDGET_MOVE` naming M077 with `costKb` 68.41 kB and a 603.85 kB
   ceiling, all read from the suite's own constants (E17).
   `scripts/ds-panel-unchanged.test.mjs` reads 13 sha256 baseline readings — the five
   design-system declarations and the eight pin suites (`panel-shell.component.spec.ts`,
   `answer-block.component.spec.ts`, `panel-confirm.service.spec.ts`,
   `panel-toast.service.spec.ts`, `panel-tooltip.spec.ts`,
   `scripts/panel-harness-declaration.test.mjs`, `scripts/ds-tokens.test.mjs`,
   `scripts/panel-copy.test.mjs`) — from `research/raw/m078-ds-story-inputs.json`, and all 13
   match, so the shell, answer block, confirm dialog, toast, tooltip, harness, token layer and
   copy surface render byte-for-byte what shipped (E18);
   `apps/angular-ai-devtools/src/app/app.html:1` mounts `<app-panel-shell></app-panel-shell>`
   once, `main.ts` boots `app.ts` and `entryImportsStory` is false (N8). The PLAN.md
   `## Surface contract` `panel` walkthrough re-derives the 40 surfaces, 10 routes, the budget
   constants and the hashes node-side, and its in-memory mutants redden naming the count, byte,
   sha256 or import they moved; the panel is not driven and no step claims it.
6. What does the verdict-claims census rule, and does the plan disagree with itself? Answer:
   `scripts/m078-verdict-claims.test.mjs` (183062 bytes, sha256
   `cfeeceee3b26054fd3d904e3d45368b73bc393976bbd3e2f0f33d3a4d3416d2b`, 4025 lines; 16 tests
   unarmed, 17 armed) rules 5 criterion claims — SC1 1494 characters, SC2 1184, SC3 1090, SC4
   1257, SC5 1108, each quoting its criterion character for character with its length and
   ruling `not-required` — and 18 edge claims (E1-E18, the dismissed concurrency edge E16
   carried verbatim with disposition `dismissed`) over 4 pinned suites —
   `scripts/ds-story-variants.test.mjs` 14 tests, `scripts/ds-storybook-app.test.mjs` 12,
   `scripts/ds-panel-unchanged.test.mjs` 10, `scripts/ds-story-mutants.test.mjs` 22 — with
   every one of 40 test-declaration citations and 185 line citations re-opened and read back at
   capture. Its ruling is `required: 0`, `notRequired: 5` (no driver, instance or verdict path
   is named because no row is required), and `evidence.plan.disagreements` is `[]` — the plan's
   `## Intent coverage` table, its `## Held-out checks` two-row table and its sixteen bullets
   map every criterion and edge with no cross-table disagreement. The record is
   `research/raw/m078-verdict-claims.json` (160681 bytes, sha256
   `6179c952bc1a27a7d98f162e85131a23141b2896c30214c86f74dcc98b20a831`, schema
   `m078-verdict-claims/v1`, `capture.command`
   `M078_CAPTURE=1 node --test scripts/m078-verdict-claims.test.mjs`, `capture.head`
   `f6a0ff66d1f49ab976a8642b5ce47e4e44713d25`, `capture.capturedAt`
   `2026-12-16T06:23:15.265Z`); it was re-captured through its own armed writer twice — at
   T007's land head (`capture.head` `4635a0ad884c` → `78f51e4111b0`, sha256 `99deba7a…` →
   `2f23a2a2…`, only `capture.head` moving) and at T011's head (`2f23a2a2…` → `6179c952…`) —
   each time with a second armed run moving no byte.
7. Did the mutants prove each criterion's check bites, and were the staled records re-derived
   rather than hand-edited? Answer: `scripts/ds-story-mutants.test.mjs` runs the untouched files
   first so a pin that was never green reddens there, then applies every mutant to an in-memory
   copy (one throwaway copy under the OS temp directory, removed in `finally`) through the same
   six pure readers the owner suites use, holding every real file byte-identical by sha256 (31
   files read). Its SC1 mutants — a removed row, an added sixth row, a zero-row declaration, an
   absent story, emptied, dropped or `undefined`-only args, a neighbour import with a similar
   selector (`app-answer` against `app-answer-block`), a re-export and a component copy
   declared inside the story — redden naming the component, selector and file; its SC2 mutants
   — a dropped last variant `ToastRaised`, a default-export-only story refused naming zero
   variants, an invented variant, two variants merged, a typed count or the corpus total of
   five hardcoded against the 3 rows, an override replacing the meta args, a case-folded
   variant name or arg key, a trimmed value, a case-folded value, a Unicode-normalised value,
   an HTML-interpreted value and a numeric coercion `42` — redden naming the file and the
   variant or number; its SC3 mutants (`test-storybook`, `storybook test`,
   `@storybook/addon-vitest` and `@storybook/test-runner` stages, and story files named
   `*.spec.ts` under the panel app or under `src/`) redden naming the stage or the glob; its
   SC4 mutants (an empty story list, a glob at a directory holding no stories, a missing `main`
   or `preview`, a second glob covering panel showcase stories, an unshipped stylesheet, one
   pin manifest edited alone in either direction, a throwaway copy with `main.ts` removed)
   redden naming the glob, path or pair; its SC5 mutants (a surface added to `PANEL_SURFACES`,
   41 against 40; a written `path: '` literal added, 11 against 10; a rendered value changed in
   `panel-shell.component.ts` naming sha256 `23502c0b…` against the recorded `0235f0b3…`; an
   assertion line changed in `panel-shell.component.spec.ts` naming `7225d680…` against
   `35c44374…`; `costKb` grown 68.41 → 68.51 with the ceiling 603.85 → 603.95; and a `.stories`
   import added to `main.ts`) redden naming the value, count, byte or import; and the empty,
   comment-only or missing search-space refusals fire by name for the declaration, a story,
   `package.json`, `package-lock.json`, `project.json`, the configuration pair, the baseline
   record, `app.routes.ts`, the budget suite, `main.ts`, `app.html` and an empty tree list.
   Records were written only by their own armed writers and re-derived in dependency order,
   never hand-edited: `research/raw/m077-story-explain-inputs.json` moved 5486 bytes sha256
   `e09361aa…` → `a2948fae…` at T008 → `4b6f2bf1593ce295928a2b07208edb3ee0fc65417c9bb42f5c93657b8e0dd8fe`
   at T010 with `capture.head` `07e55c233c9d5c9ce69589a8a521271bd4e9150e` held, moving
   `measured.storyFiles` 0 → 5, `recordingsRows` 35 → 37, `storybookPackage` 0/0/0 → 1/2/3 and
   `storyExplain.matches` 852 → 854 → 855; `research/raw/m076-story-gap-inputs.json` (3824
   bytes, sha256 `02c1382e2d4398974dcb9407b9734b8f4f46080e746954762bc8db0347d4f27a`, was
   `d7b706ab…`) holds `capture.head` `f76befa78cf3ef1e8f2d6ac48defc4975e1723f3` with
   `measured.storyFiles` 0 → 5 and `storyGap.matches` 270 unchanged; the fixed readings in
   `scripts/story-explain-inputs.test.mjs` and `scripts/story-gap-inputs.test.mjs` carry the
   new values honestly with no other assertion weakened. `research/raw/m067-field-binder.json`
   (9362 bytes, sha256 `7d8a8cfc6ec11a03693e402cc9283d8057b1b71b08627ebf247c16e799850202`) was
   re-derived by T003 at `M067_CAPTURE=1` from `0f52eab5…` because T003's devDependency moved
   the declared package count 31 → 32, and each of its four field reasons now reads
   `package.json declares 32 packages of which 1 is @angular/material or @angular/cdk`.
   `research/raw/m078-ds-story-inputs.json` moved 6328 bytes `29aa49d6…` at T001 → 6328 bytes
   `bdacc75f…` at T010 (`measured.recordingsRows` 36 → 37, the census row T007 landed) → 6786
   bytes `23a6bba0…` at T011 (the armed writer now emitting the `byteStatement` prose sentence
   `scripts/recording-consistency.test.mjs` reads, `11,648` bytes named against `11,649` in a
   mutant run, then restored and re-derived). `scripts/recordings.json` (5691 bytes, sha256
   `bc9dc3c492aba2c93a5226688c6e2380379fce08db92a350856fc57da313324e`, 192 lines) carries 38
   rows with M078's two rows last — `research/raw/m078-ds-story-inputs.json` →
   `scripts/ds-story-inputs.test.mjs` / `M078_CAPTURE=1` and
   `research/raw/m078-verdict-claims.json` → `scripts/m078-verdict-claims.test.mjs` /
   `M078_CAPTURE=1`; both new claim-list enumerators name the census
   (`scripts/tutor-answer.test.mjs`'s self-held list, `scripts/tutor-signals-shapes.test.mjs`'s
   `LANDED_SINCE`), and every new suite's `SUITE_DIFF_REASONS` row was appended after the last
   block of `scripts/gate-integrity.test.mjs` so no cited line above it moved. Where a task's
   declared files had to widen, the task was reset and amended through the sanctioned verb
   (`reset:` and `chore(M078):` commits: T002 `fde504dd`, T003 `c92e2c0b` and `2501f62e`, T004
   `86c806a8`, T005 `db6cd155`, T006 `4635a0ad`, T007 `78f51e41`, T008 `9ce06fbe`, T009
   `4454bf04` and `0d155fef`, T010 `8cd1c735`, `18377e08`, `4bed9559` and `5cab8f54`, T011
   `bcabe9a5`, `42da4ee4`, `15ce5b90` and `f6a0ff66`), never by editing an active contract in
   place; every armed re-derivation was proven byte-stable on a second armed run and every
   unarmed suite stayed green.
8. What did the shape records, the stability record and the project verify measure at this
   head? Answer: T009 re-derived the three tracked-head shape records in dependency order
   (M044 first, M059 second because it cites the M044 record, M055 third because it maps every
   record on disk) and T011 re-derived the record its own suite repairs stale, each through
   its own armed writer with a second armed run moving no byte and each unarmed suite green.
   `research/raw/m044-gate-shapes.json` (345233 bytes, sha256
   `eb2fbe682b4fdeac68cf57b5b35d125dd9c6dfdc061ed7ccb92830932ffc2f93`, `capture.at`
   `2026-12-16T08:02:05.411Z`; 324745 bytes `28d468b0…` → `5f19d2ca…` at T009 → `eb2fbe68…`
   at T011 when four edited suites moved `archiveReferences.references[30].line` 1180 → 1181)
   reads 245 archive references in 247 suites of 461 listed files (archived-by-the-move 24,
   deliberate-archive-read 29, undecided 192), a suite diff of 277 suites examined and 129
   differing (21 edited, 108 added) with 198 assertion lines removed, 198 re-cut and 0 dropped,
   and a whole tree of 277 suites (scripts 186, extension 11, apps 50, src 2, skills 28) with
   3720 tests, 521 describes and 4241 declarations; `research/raw/m059-record-shapes.json`
   (59302 bytes, sha256 `0400a789e33cef223d9c86d20a9698bd74751ed984c81ac10dc7d4e5ad2b59ad`,
   `head` and `capture.head` `0d155fefe0461775039e8da2ef79be2c9a747425`; was `7e4c395b…`)
   reads 54 extension modules, 203 suites and 188 records with 37 citations all resolved;
   `research/raw/m055-record-shapes.json` (309690 bytes, sha256
   `43e15f7c0b84b858bf2a5a34e8c11bde2ca47baff35274b78c01faf55165c303`, the same head; was
   `4e1ac190…`) maps 38 verdict-claims records holding 172 claims and 9 surface records, with
   60 artefact-path claims in 16 records resolving to 24 distinct paths and 0 unresolved; and
   `research/raw/m056-gate-stability.json` (6568 bytes, sha256
   `7dfff6acad64ec18e8ee8d0317fa6cd1004ff47cc2e9321e5e6d40754980c9b1`; was `ee037772…`,
   `capture.head` fixed at the measured head `5290d939497448823ca0f5d1ce5c1d777805ddb8`) reads
   the archive stage `gate-integrity: pass - 0 finding(s), 7 mention(s)`, the live plain run
   over this branch as milestone M078 `gate-integrity: pass - 0 finding(s), 53 mention(s)`,
   fix-record 3 of 3 watched green and the predecessor `0 finding(s), 4 mention(s)`. The
   project verify at this head (`efeb6008`, `.project/build/verify-ledger.jsonl` line 12,
   schema `gsd-path/verify-ledger/v2`, recorded `2026-12-16T09:38:00+00:00`, branch
   `gsd-path-verify/project-verify`, command `node scripts/ensure-sidecar-deps.mjs && npx nx
   run angular-ai-devtools:build-extension && npm run check && npm test`) records `result:
   pass`, `exit_code: 0`: the build printed `Initial total 603.85 kB` with the 520 kB budget
   warning (within the declared 603.85 kB ceiling); `npm run check` passed every stage
   including `gate:archive-paths`, `gate:fix-record` and `format:check`; `npm test` reported
   node `--test` 2861 tests in 404 suites, 2861 pass, 0 fail; `run-user-scope-tests` 60 tests
   in 9 suites, 60 pass; `test:skills` 320 tests, 320 pass; `test:app` 44 test files, 490 tests
   passed; `test:held-out` 22 suites, 22 passed, 0 failed, 85 tests, 85 passed in 12m 37s.
   T011 restored the tracked `extension/panel/index.html` with `git checkout --
   extension/panel/index.html` because the rebuild reproduced the committed bytes, so the
   panel entry carries no change.

## Decisions

### The design system is five shipped declarations in one declaration, each row's story hand-authored with declared args and named variant exports

- **Decision**: `apps/angular-ai-devtools/src/ds/ds-components.ts` publishes one `DS_COMPONENTS`
  array of the five measured rows — `PanelShellComponent` (`app-panel-shell`),
  `AnswerBlockComponent` (`app-answer`), `PanelToastOutletComponent` (`app-panel-toast`),
  `PanelConfirmDialogComponent` (`app-panel-confirm-dialog`) and `PanelTooltipDirective`
  (`[appPanelTooltip]`) — with class, selector, source path and story path and no sixth row;
  the token layer stays the 301-line `apps/angular-ai-devtools/src/styles.css` stylesheet. One
  hand-authored CSF `.stories.ts` file per row lives under `apps/angular-ai-devtools/src/ds/`,
  imports the shipped declaration from its row's source path verbatim, declares non-empty
  `args` in its own default export and carries named story exports in its own declaration
  order — 11 variants over the five files, counts 3/2/2/2/2 — each variant row reporting its
  export name, the meta args it inherits and its own override verbatim.
- **Runner-up**: give stories to the panel's own surfaces, the demo, the picker or the chat
  entry, invent a `@angular/material` or `@angular/aria` component, copy or re-declare a
  component inside its story, or read args from a story index or rendered iframe.
- **Evidence**: `scripts/ds-story-variants.test.mjs` (14 tests, 14 pass) holds the rows, the
  imports, the code points, E5 and E10; `scripts/ds-story-mutants.test.mjs` (22 tests, 22
  pass) reddens a removed row, an added sixth row, an absent story, emptied args, a neighbour
  import, a re-export and an in-story copy naming the component, selector and file;
  `research/raw/m078-ds-story-inputs.json` carries the five declarations' selectors and sha256
  values; FINAL.md SC1/SC2.
- **Confidence**: high

### The Storybook application is configuration plus one identical pin in both manifests, outside the extension build and the npm test chain

- **Decision**: `.storybook/main.ts` carries one story glob list,
  `['../apps/angular-ai-devtools/src/ds/*.stories.ts']`, resolving to exactly the five DS story
  files; `.storybook/preview.ts` names `apps/angular-ai-devtools/src/styles.css` as the one
  stylesheet; `@storybook/angular` `11.0.6` sits in `package.json` `devDependencies` and
  identically in `package-lock.json`'s root manifest and `node_modules/@storybook/angular`
  entry, changed together or neither, with no install and no fabricated `resolved` or
  `integrity`; and no `.storybook` or `.stories` option, test stage or glob joins
  `build-extension` or the `test` chain.
- **Runner-up**: install the package, fabricate lock integrity fields, add a second Storybook
  application or second glob covering M080's showcase stories, wire a `test-storybook` or
  `@storybook/addon-vitest` stage into `npm test`, or name a story `*.spec.ts`.
- **Evidence**: `scripts/ds-storybook-app.test.mjs` (12 tests, 12 pass) holds SC3 with E11 and
  E12 and SC4 with E13-E16; the mutants suite reddens every named SC3/SC4 mutant naming the
  stage, glob, path or pair; the verify stdout at this head records `@storybook/angular` pin
  `11.0.6` in `package.json`, the lockfile root and the locked entry, 8 chain stages and 6
  globs matching 271 files with 0 story matches, and `build-extension` carrying 19 string
  options none naming `.storybook` or `.stories`; FINAL.md SC3/SC4.
- **Confidence**: high

### Verification is node-side text reading over one shared set of pure readers, plus in-memory mutants; no server, no page, no panel drive

- **Decision**: `scripts/ds-story-readers.mjs` publishes six pure synchronous text readers over
  the declaration, story, configuration, chain, pin and panel texts; every M078 suite reads its
  files as committed text and closes with a byte-identity check; every criterion's check is
  proven to bite by mutants applied to in-memory or throwaway copies, with the untouched files
  run first; no Storybook server is started, no port is opened, no watcher runs, no story is
  rendered in a browser and the DevTools panel is not driven, and no test title or assertion
  claims otherwise.
- **Runner-up**: drive a Storybook server or preview iframe, start a dev server, claim a panel
  drive, or write a mutant that edits a real file on disk without restoring it.
- **Evidence**: the six suites pass at this head with their counts (14, 12, 10, 22, 13 unarmed
  / 14 armed, 16 unarmed / 17 armed); the mutants suite read 31 real files byte-identically,
  removed its one throwaway copy in `finally`, and refuses an empty, missing or comment-only
  search space by name; `DEVTOOLS_PANEL_LIMIT` states the panel cannot be driven; FINAL.md
  SC1-SC5 walk only node-side commands.
- **Confidence**: high

### The panel is proved unchanged by the pins the suites already hold, and it pays nothing

- **Decision**: M078 adds no panel route, no `panel-*.ts` surface, no `PANEL_SURFACES` row and
  no import of a story file from the panel entry, so `PANEL_SURFACES` stays 40, the written
  route literals stay 10 (50 ordered paths after M077), the copy-record walk and its 204
  digest rows do not move, `EXPECTED_INITIAL_BUDGET` stays 520kb/1mb with
  `PRE_MILESTONE_INITIAL_KB` 535.44 kB and the M077 68.41 kB move to the 603.85 kB ceiling, and
  the five design-system declarations and eight pin suites hash to their recorded baseline.
- **Runner-up**: retune a rendered value, add a route or surface, widen the budget or the
  declared move, import a story from `main.ts`/`app.ts`, or edit one pin suite to pass.
- **Evidence**: `scripts/ds-panel-unchanged.test.mjs` (10 tests, 10 pass in 3 groups) with 13
  of 13 sha256 readings matching `research/raw/m078-ds-story-inputs.json` and its mutants
  reddening 41/40, 11/10, the byte, the ceiling, the budget string, the rendered value, the
  pin assertion and the story import; `research/raw/m061-surface.json` reads 40/40/50 with 204
  digest rows; the mutants suite's SC5 block; FINAL.md SC5 (`Surface: panel`).
- **Confidence**: high

### Records are written only by their own armed writers, repairs re-derived them, and the evidence receipts stay uncommitted until the ship commit

- **Decision**: every record M078 writes or stales is produced by its own armed writer, with a
  second armed run moving no byte and an unarmed run asserting the committed bytes are the
  head's own derivation; the shape records are re-derived in dependency order; the two M078
  suites' `SUITE_DIFF_REASONS` rows are appended after the last block; and
  `.project/review/FINAL.md`, `.project/review/final-gap-1.md`,
  `.project/build/verify-ledger.jsonl`, `.project/research/SYNTHESIS.md` and the rest of the
  milestone evidence stay uncommitted until the single ship commit that carries them, so the
  commit after the reviewed head is the ship commit and no other commit can make `prepare`
  refuse.
- **Runner-up**: hand-edit a record or a count, edit a task contract in place, let an empty
  scan pass vacuously, commit evidence before archiving (which invalidates the reviewed head
  `prepare` requires), or leave the ROADMAP entry `pending` (which `record-shipment` refuses).
- **Evidence**: T008/T010's fixture re-derivations, T009's three shape records and T011's m044
  and stability re-derivations with their before/after bytes and sha256 values; T011's five
  cross-suite repairs — the string-masked scans in `scripts/ds-story-variants.test.mjs` E5 and
  `scripts/ds-storybook-app.test.mjs` SC4, the tooltip definition shape in
  `scripts/panel-services-guard.test.mjs`, the `byteStatement` prose via the armed writer in
  `scripts/recording-consistency.test.mjs` (`research/raw/m078-ds-story-inputs.json`
  re-derived), the m044 shape record re-derived, and the panel-demo fixture sentence in
  `apps/angular-ai-devtools/src/app/panel-demo.ts` changed from 31 packages to 32 so
  `panel-demo.spec.ts` passes 61/61 and the app target 490/490 in 44 files; T007's land-head
  re-capture of the census; the ledger entry at `efeb6008` recording `result: pass`,
  `exit_code: 0`.
- **Confidence**: high

## For the planner

- **M079 and M080 meet a real Storybook application and a real story corpus for the first
  time**: M078 added `.storybook/main.ts` and `.storybook/preview.ts`, the five `*.stories.ts`
  files under `apps/angular-ai-devtools/src/ds/` (11 variants, counts 3/2/2/2/2) and the
  `@storybook/angular` `11.0.6` pin in both manifests. The panel's own M075 story reading is
  untouched and the recorded M075 fixture index still carries only `id` and `title`; nothing in
  M078 claims the panel reads the new corpus. M079 `cap-1-capability-guidance` owns the
  five-state capability guidance and M080 `show-1-showcase-stories` owns the six panel
  surfaces' showcase stories — whose glob must not be reached by `.storybook/main.ts`'s one
  story list.
- **Walking skeleton**: T001 measured the five declarations, the eight pin suites, the token
  stylesheet, the panel surface, route and budget pins and the pre-milestone Storybook absence,
  and published `research/raw/m078-ds-story-inputs.json` (6786 bytes, sha256 `23a6bba0…`);
  T002 landed `ds-components.ts`, the five story files, the six pure readers of
  `scripts/ds-story-readers.mjs` and `scripts/ds-story-variants.test.mjs` (14 tests); T003
  landed `.storybook/main.ts`, `.storybook/preview.ts`, the `@storybook/angular` `11.0.6` pin
  in both manifests, `scripts/ds-storybook-app.test.mjs` (12 tests) and the re-derived
  `m067-field-binder` record (31 → 32 packages); T004 landed
  `scripts/ds-panel-unchanged.test.mjs` (10 tests); T005 landed `scripts/ds-story-mutants.test.mjs`
  (22 tests); T006 wrote `scripts/m078-verdict-claims.test.mjs` (16 unarmed / 17 armed) and the
  160681-byte census record; T007 landed the census row in `scripts/recordings.json` (38 rows);
  T008 re-derived the two story fixture records; T009 re-derived the three shape records; T010
  re-derived the two fixture records again and the baseline record's `recordingsRows`; T011
  re-derived the stability record, repaired the five cross-suite failures and the panel-demo
  fixture sentence, and ran the project verify green.
- **Pitfalls → tasks**: any suite or record added on this branch moves counts those pinned
  records hold — `research/raw/m078-ds-story-inputs.json` pins `measured.recordingsRows` (37
  rows beside its own) and `scripts/recordings.json` carries 38 rows, `research/raw/m077-story-explain-inputs.json`
  pins `storyFiles` 5, `storybookPackage` 1/2/3, `recordingsRows` 37 and `storyExplain.matches`
  855, `research/raw/m076-story-gap-inputs.json` pins `storyGap.matches` 270, and
  `research/raw/m044-gate-shapes.json` pins 277 suites and 3720 test declarations, so each
  needs its own armed writer rather than a hand edit. The two scan-based checks now mask string
  and template literal contents (`scripts/ds-story-variants.test.mjs` E5 and
  `scripts/ds-storybook-app.test.mjs` SC4), so a verdict-claims record quoting a declaration
  line or a configuration glob is a citation rather than a second copy; a genuine second
  declaration or second glob in code still reddens. `scripts/panel-services-guard.test.mjs`
  counts a tooltip definition only where the selector sits inside an `@Directive` decorator.
  `apps/angular-ai-devtools/tsconfig.check.json` includes `src/**/*.ts` over the panel app, so
  a `.stories.ts` file placed under `apps/angular-ai-devtools/src/` is type-checked by
  `npm run check:panel` and must import only packages the workspace installs; a file named
  `panel-*.ts` would owe a copy-record row, which is why the stories live in
  `apps/angular-ai-devtools/src/ds/`. `extension/panel/index.html` is tracked build output no
  task owns; every task whose Verify rebuilds the extension restores it with
  `git checkout -- extension/panel/index.html`. `panel-demo.ts`'s fixture sentence and
  `research/raw/m067-field-binder.json` both carry the 32-package reading M078's pin produced.
- **Ship gate**: `check_handoffs final` exits 0 and `review-check` validates all review
  artifacts at `efeb6008`; FINAL.md records Reviewed HEAD
  `efeb60086e94c1f6d3c7583e8a3dbb8644f92229`, Overall verdict `pass`, SC1-SC5 `met`, SC5
  `Surface: panel`, and `final-gap-1.md` records the project Verify gap `pass`.

## User rulings

- No milestone-specific user ruling is recorded in INTENT.md or STATE.md for this milestone.
  STATE.md records the pre-approval `{"kinds": ["intent", "plan"]}` at inspection, and the
  owner's standing grant in the project AGENTS.md ("A fresh session should be able to run … to
  complete the next milestone end-to-end without a human-in-the-loop, with full milestone
  decision authority") together with the owner's grant pre-approving this milestone's ship gate
  is the authority under which the ship gate proceeds. The build-repair resets (the
  declared-files closures, the fixture and shape re-derivations and T011's cross-suite repairs)
  were routed by land and project-verify refusals back through the plan rather than by an owner
  decision.

## Still unknown

- The DevTools panel side is a stated limit, not a hidden gap. `chrome.devtools` is undefined
  outside DevTools and a `devtools://` target is not a page Playwright surfaces
  (`apps/angular-ai-devtools-extension-e2e/src/devtools-limit.ts:8-9`), and the panel has no
  page-request transport (`apps/angular-ai-devtools/src/app/page-reads.ts:91-92`); no
  criterion, assertion or test claims the DevTools panel was driven. No `control-ai-browsers`
  instance, no Angular dev server, no Storybook server and no rendered story or preview iframe
  were used — no Storybook package is installed at this head and none is claimed installed
  (INTENT C1, C3, C5). The census ruling `required: 0`, `notRequired: 5` leaves the portal
  clause answered by the suites' own claims rather than by a page driver reading. Whether a
  later milestone installs Storybook and runs it is M079's and M080's to decide; this milestone
  proves the application as configuration only. Everything this milestone measured is settled:
  the baseline record is 6786 bytes sha256 `23a6bba0…` at this head, the verdict-claims record
  is 160681 bytes sha256 `6179c952…` with 5 criteria, 18 edges, 4 suites and no plan
  disagreement, the six M078 suites pass (14 + 12 + 10 + 22 + 13 unarmed/14 armed + 16
  unarmed/17 armed tests), the surface census is 40/40/50 with 204 digest rows and the budget
  move is the unchanged M077 68.41 kB to a 603.85 kB ceiling over the 535.44 kB baseline, the
  three shape records and the stability record are re-derived and byte-stable on second armed
  runs, and the project verify at `efeb60086e94c1f6d3c7583e8a3dbb8644f92229` passed in the
  verify sidecar (2861 node tests in 404 suites, 60 user-scope tests in 9 suites, 320 skill
  tests, 490 app tests in 44 files, held-out 22 suites / 85 tests, exit 0).
