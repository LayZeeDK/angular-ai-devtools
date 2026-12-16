# Decision synthesis — M077 storybook-story-explain

Written at the ship head `736038aec09da052f98b6985881cc663d618a159` from evidence
in the tree. This milestone ran no separate research phase: INTENT.md's
`## Open questions` states "none for research" and answers the six questions
its own measurement raised in `## Corrections` (C1-C6), so the questions this
synthesis answers are the ones those corrections and the landed tasks' measured
verifies raised. Each is answered here from the records T001 wrote and T003/T008
re-derived (`research/raw/m077-story-explain-inputs.json`), the census T005
wrote and T008 re-captured (`research/raw/m077-verdict-claims.json`), the
modules and suites the tasks landed, the shape records T007 re-derived, the
stability record T008 re-derived and the project verify ledger entry at this
head. Every reading below names the record, suite, log or command that produced
it; nothing here is recalled from memory.

## Settled

Six questions were open when the intent was written, and all six are settled by
measurement, not by argument:

1. Does a real Storybook application exist at this boundary, and what does a
   story row actually carry? Answer: the roadmap's premise that a story carries
   args and that they can be explained is falsified by measurement (INTENT C1,
   C2, C3). `grep -ic storybook package.json package-lock.json` prints
   `package.json:0` and `package-lock.json:0`, `git ls-files '*.stories.*' | wc
   -l` prints `0`, `.storybook`, `apps/angular-ai-devtools/.storybook` and
   `spikes/ng222-app/.storybook` are all absent, and `.project/ROADMAP.md:2646-2659`
   places the repository's Storybook application in M078 `ds-story-variants`
   ("The Storybook application that hosts them", `:2659`) after this milestone
   (M077's entry is `:2617-2645`). Every story row the index carries carries
   only `{ id, title }`: `extension/storybook-index.js:147-169` reduces each
   index entry to those two fields (`rows.push({ id: id, title: title })` at
   `:166`) and `:198-207` builds the six-field answer;
   `git grep -n -E 'args|argTypes|variants' -- extension/storybook-index.js
   extension/story-gap.js extension/storybook-preview.js
   apps/angular-ai-devtools/src/app/panel-story-index.ts
   apps/angular-ai-devtools/src/app/panel-story-gap.ts` exits 1 with no output;
   and `node` over `research/raw/m075-storybook-preview.json` prints the three
   `fixture.storyIndex` entries with row keys `id,title` and
   `/args|argTypes|variants/i.test(JSON.stringify(record))` false. So the story
   side is the recorded M075 fixture index (`fixture.storyIndex`: three entries
   — `storybook-fixture--default` and `storybook-fixture--labeled` sharing the
   title `Storybook Fixture — café <b>bold</b>`, and `example--default` titled
   `storybook-fixture--labeled`), and the absence of declared args is named
   `no-declared-args` rather than filled with an empty list, an empty object, a
   count 0 or an invented arg. The milestone reads no live Storybook page, waits
   for no M078 application and adds no page reading of its own. The measurement
   record is `research/raw/m077-story-explain-inputs.json` (5486 bytes, sha256
   `e09361aa95935ee1120328a147ce97e4138f5531dfef234e2d09cda95a8be701`, schema
   `m077-story-explain-inputs/v1`, `capture.head`
   `07e55c233c9d5c9ce69589a8a521271bd4e9150e`, `capture.command`
   `M077_CAPTURE=1 node --test scripts/story-explain-inputs.test.mjs`), whose
   `measured` block reads `panelSurfaces` 40, `loaderKeys` 40,
   `writtenRouteLiterals` 10, `orderedPaths` 50, `digestRows` 204,
   `copyRecordSurfaces` 31, `copyRecordSentencesCompared` 213, `bundle`
   `{ milestone: M077, baselineKb: 535.44, declaredMoveKb: 68.41, ceilingKb:
   603.85 }`, `recordingsRows` 35, `storyFiles` 0, `storybookPackage`
   `{ packageJson: 0, packageLockJson: 0, total: 0 }`, `contentScripts`
   `{ declarations: 3, allFramesDeclarations: 0 }` and `storyExplain`
   `{ exitCode: 0, matches: 852 }`.
2. What are the fixture index's entries, and what do the derivation, the variant
   rows and their counts truthfully yield? Answer: the derivation is stated and
   asserted, never assumed (INTENT C2, N9): a story's derived component name is
   the leading segment of its `id` before the first `--` (the whole `id` where
   it carries none — M076's key rule), its derived variant name is the remainder
   after that first `--` or the named absence `no-variant-in-id` where there is
   none or that remainder is empty, and its variants are the index's own entries
   whose derived component name equals this story's derived component name in
   the index's own order. On the recorded fixture: `storybook-fixture--default`
   and `storybook-fixture--labeled` derive component `storybook-fixture` with
   variants `default` and `labeled` and each report `variantCount` 2 with the
   two rows `storybook-fixture--default`/`default` then
   `storybook-fixture--labeled`/`labeled` in the index's own order, while
   `example--default` derives component `example`, variant `default` and reports
   `variantCount` 1 with the one row `example--default`/`default`; the fixture
   index's own total count of 3 is no story's variant count (fixture counts
   2/2/1). The derived boundary readings the suites hold by name: an `id`
   carrying no `--` derives the whole id and `no-variant-in-id`; several `--`
   (`a--b--c`) derives `a` and `b--c`; a trailing `--` derives the leading
   segment and `no-variant-in-id`; a leading `--lead` derives the empty
   component and `lead`. The title is never a key, no value is trimmed,
   case-folded, Unicode-normalised, HTML-interpreted or numerically coerced, and
   two entries sharing an id or a title stay separate rows. The pair is
   published in `research/raw/m077-story-explain-inputs.json` (`derived`).
3. What does the pure join answer? Answer: `extension/story-explain.js` (13537
   bytes, sha256
   `7748a62371f77d2e2b0e01d2a5ca10045536f11acb888ef8ca050f3b0592b1ce`, 360
   lines) publishes one pure synchronous `storyExplain(storyIndexAnswer,
   storyId)` (`:282`) on `globalThis.angularAiStoryExplain` and
   `globalThis.storyExplain` (`:358-359`), returning exactly the seven keys
   `{ state, story, variants, variantCount, argsAbsence, reason, observed }`
   built in one `answer()` (`:149-167`) and no eighth. Its states are
   `explained`, `story-not-in-index`, `storybook-absent` and `index-unreadable`;
   `derivedComponentName` is `:256-259` and `derivedVariantName` is `:268-273`;
   `readStoryIndex` (`:207-247`) answers M075's two absence states with their
   own words (`no-storybook-preview-global`, `story-index-unreadable`) and any
   other unreadable or absent answer with `index-unreadable` / `reading-not-taken`,
   never the other absence's word; every absence carries `story`, `variants`,
   `variantCount` and `argsAbsence` `null`, never an empty list or count 0;
   `argsAbsence` is `no-declared-args` in `explained` (`:350`) and `null`
   otherwise. `scripts/story-explain.test.mjs` (90272 bytes, sha256
   `7792ef8b123310b80ca545ac5e144d6e979f7f0bb40199552d2baff26bf5b40e`, 2540
   lines) declares 32 tests in 4 describe blocks, evaluating the committed
   module from its text in a bare `node:vm` context and in contexts whose host
   globals are throw-on-touch traps, including the exact-code-point held-out
   edge E2.
4. What does the panel surface carry, and what does it cost? Answer: the
   `story-explain` surface is the tenth written lazy route in
   `apps/angular-ai-devtools/src/app/app.routes.ts:140-143`, placed between
   `image-budget` and the `...PANEL_SURFACES.map` spread (`:144-148`), with its
   own `loadComponent` installing `StoryExplainComponent`
   (`import('./story-explain.component').then((m) => m.StoryExplainComponent)`),
   and it is not a `PANEL_SURFACES` entry — `app.routes.ts:17` states that M077
   adds no surface. The component
   `apps/angular-ai-devtools/src/app/story-explain.component.ts` (6659 bytes,
   sha256 `6e777c6423deff5a86792eb14e2f15f5ac55de58ea639f9838fd8874b832edef`,
   188 lines) injects the panel's own `ExtensionPromptService` and offers one
   `data-testid="explain"` affordance whose handler calls
   `checkAvailability` and `explainFacts` only on the explicit click; the pure
   view `src/panel/story-explain-view.ts` (10186 bytes, sha256
   `83106917d9af5f0d6b1cc69cbfc303f6fa4011d646a323d19eb41ed35e7e2c33`, 233
   lines) imports nothing at runtime and renders only its labels and the values
   the answer carries (no remedy, suggested story, scaffolded or generated file,
   template, cause or command). Its own spec
   `apps/angular-ai-devtools/src/app/story-explain.component.spec.ts` (62052
   bytes, sha256
   `7f1baa5dead0255cdee038d48dc780433654afd1ef1aa236d2bc3e2ae89b417a`, 1679
   lines) declares 12 tests, re-derives its sample explanation node-side from
   the shipped join's own committed text over
   `research/raw/m075-storybook-preview.json`'s `fixture.storyIndex`, and
   substitutes `ExtensionPromptService`. The surface census
   `research/raw/m061-surface.json` (66497 bytes, sha256
   `cfed1c563fbc7d7210df83c3467a1ae83be85887701f642ffb2279426bcc577c`,
   re-derived by `M061_CAPTURE=1 node --test scripts/copy-check.test.mjs` from
   64036 bytes sha256 `e5d47301…`) now reads `panelSurfaces` 40, `loaderKeys`
   40, `orderedPaths` 50 (written route literals 9 → 10), with 204 digest rows,
   0 pane sentences, and the copy record's 31 surfaces and 213 sentences
   unchanged. The bundle move is declared, not widened:
   `scripts/panel-bundle-budget.test.mjs` names `MILESTONE_BUDGET_MOVE.milestone`
   `M077` with `costKb: 68.41` — cumulative 68.41 kB (M077's 0.11 kB share over
   68.30 kB) over the untouched 535.44 kB `PRE_MILESTONE_INITIAL_KB`, giving the
   603.85 kB ceiling that holds the measured 603,843 B (603.84 kB) with 7 B of
   slack, `extension/panel/main.js` 160,720 B → 160,824 B (+104 B), over 10
   eager files — while `EXPECTED_INITIAL_BUDGET` stays 520kb/1mb
   (`apps/angular-ai-devtools/project.json:89-100`).
5. What does the verdict-claims census rule, and does the plan disagree with
   itself? Answer: `scripts/m077-verdict-claims.test.mjs` (187250 bytes, sha256
   `b9d74241a5c007644cdb53cef181f249f5184e7521d20d9ad07c31d17906e181`, 4198
   lines; 16 tests unarmed, 17 armed) rules 5 criterion claims (SC1 1859
   characters, SC2 962, SC3 1258, SC4 2442, SC5 1475, quoting each criterion
   character for character) and 20 edge claims (E1-E20, the dismissed
   concurrency edge E16 carried verbatim with disposition `dismissed`) over 3
   pinned suites — `scripts/story-explain.test.mjs` 32 tests in 4 groups,
   `scripts/story-explain-mutants.test.mjs` 27 tests in 8 groups, and
   `apps/angular-ai-devtools/src/app/story-explain.component.spec.ts` 12 tests
   in 1 group — with every citation re-opened and read back at capture. Its
   ruling is `required: 0`, `notRequired: 5` (no driver, instance or verdict
   path is named because no row is required), and `evidence.plan.disagreements`
   is `[]` — the plan maps every criterion and edge with no cross-table
   disagreement. The record is `research/raw/m077-verdict-claims.json` (171844
   bytes, sha256
   `6cfc29a23a25d62dd4e55608e156531d2614e396635f753bbcf1b96028e28389`, schema
   `m077-verdict-claims/v1`, `capture.head`
   `ca4ab71ed9df2f507e96318550bf654c4db50217`, `capture.command`
   `M077_CAPTURE=1 node --test scripts/m077-verdict-claims.test.mjs`,
   `capture.capturedAt` `2026-12-16T01:02:15.155Z`).
6. Did the mutants prove each criterion's check bites, and were the staled
   records re-derived rather than hand-edited? Answer:
   `scripts/story-explain-mutants.test.mjs` (138812 bytes, sha256
   `8d081011f389f6e312e44da6554c60992970e5c050234fad17ec24d516bcb787`, 3662
   lines) declares 27 mutants and runs 27 tests in 8 groups against in-memory or
   throwaway copies of the join, the view, the component and the recorded
   inputs, holding every real file byte-identical by sha256 and refusing an
   empty, missing or comment-only search space by name. Its SC1 mutants (dropped
   `observed` and `reason`, an eighth key, dropped variant row naming
   `storybook-fixture--labeled`, merged duplicate naming `dupe--default`,
   trimmed/case-folded/Unicode-normalised/HTML-interpreted values, invented
   title and title-derived component) redden naming the field, row or value
   moved; its SC2 mutants (`argsAbsence` `[]`, `{}`, `0` and `"label"`) redden
   naming `no-declared-args`; its SC3 mutants (hardcoded `variantCount` 3 and 2)
   redden naming `variantCount`, the number and the component; its SC4 mutants
   (a remedy, suggested story and generated file field on the answer; seven
   sentences on the view and component; an absence replaced with `{}`, `[]` and
   count `0`) redden naming the string or absence word replaced; its SC5
   mutants (automatic `explainFacts` call, missing `explain` affordance,
   page/record/user fact-list values, invented answer) redden naming it. Its
   purity scanner reads 6125 code characters of the join, 3911 of the view and
   4379 of the component with 0 findings, pins the join's global writes to
   `["globalThis.angularAiStoryExplain","globalThis.storyExplain"]`, names each
   added token with its file, and its four throwaway copies were removed in
   `finally`. `scripts/recordings.json` (5398 bytes, sha256
   `51aa24836d5ec502d76a544d34fdd4b4e9f20139827f870545cb496511a8bfde`) carries
   36 rows with M077's two rows last:
   `research/raw/m077-story-explain-inputs.json` →
   `scripts/story-explain-inputs.test.mjs` / `M077_CAPTURE=1` and
   `research/raw/m077-verdict-claims.json` →
   `scripts/m077-verdict-claims.test.mjs` / `M077_CAPTURE=1`. T007 re-derived
   the three shape records at head `4a78c60fa7fc6000200a03efe4ece93d5df482e9` in
   dependency order, each byte-stable on a second armed run:
   `research/raw/m044-gate-shapes.json` 324745 bytes sha256
   `28d468b0fbf2e3d1539bea9be7ecde6c4d66048b02daf4b89244984d92b10659` (was
   306250 bytes sha256 `9a3bf02c…`; `archiveReferences.suitesExamined` 241 over
   448 files, 242 `.project` references, `suiteDiff.examined` 271 of which 123
   differ, `wholeTree` 271 suites — scripts 180, extension 11, apps 50, src 2,
   skills 28 — with 3629 tests; armed 41/41, unarmed 40/40),
   `research/raw/m059-record-shapes.json` 59302 bytes sha256
   `7e4c395b07ab58898f1cc6a31f728ed412937ff8bcd10fd4c0940ee140d6f5cf` (was
   59302 bytes sha256 `7d9c6e47…`; extension files 54, scripts 196, records
   186; armed 14/14, unarmed 13/13) and `research/raw/m055-record-shapes.json`
   309690 bytes sha256
   `4e1ac1900f15cee210769b2e2487f39c142d7b13beee3ecd6039ba56fadc2f78` (was
   309690 bytes sha256 `2a383e33…`; the map holds 38 verdict-claims and 9
   surface records, 172 claims, 60 artefact paths in 16 records; armed 19/19,
   unarmed 19/19). T008 re-derived
   `research/raw/m056-gate-stability.json` at head `ca4ab71e`: 6567 bytes sha256
   `306c59e6654450a51ef8339170088e2e1b415bd80862fc522148dc295b09d0d4` before,
   6568 bytes sha256
   `ee037772e8d24451eab35d7bf407d0e3e2e162be7438c1adf0e58dd0adc8fcbe` after, a
   second armed run moving no byte, its `capture.head` staying the pinned
   measured head `5290d939497448823ca0f5d1ce5c1d777805ddb8`, its live
   `archive.detail.plainRun` reading milestone M077 with `gate-integrity: pass -
   0 finding(s), 28 mention(s)` (was M076, 7 mentions), and the unarmed run 8
   tests, 8 pass, 0 fail. The project verify at this head (`736038ae`, ledger
   entry 9, schema `gsd-path/verify-ledger/v2`, recorded
   `2026-12-16T03:18:03+00:00`, branch `gsd-path-verify/project-verify`, command
   `node scripts/ensure-sidecar-deps.mjs && npx nx run
   angular-ai-devtools:build-extension && npm run check && npm test`) records
   `result: pass`, `exit_code: 0`: the build printed `Initial total 603.84 kB`;
   `npm run check` passed every stage including `gate:fix-record` (0 findings,
   28 mentions) and `format:check`; `npm test` reported node `--test` 2788 tests
   in 391 suites, 2788 pass, 0 fail, 0 skipped, 0 todo; `run-user-scope-tests` 60
   tests, 60 pass; `test:skills` 320 tests, 320 pass; `test:app` 44 test files,
   490 tests passed; `test:held-out` 22 suites, 22 passed, 0 failed, 85 tests,
   85 passed in 12m 45s. `extension/panel/index.html` was restored with
   `git checkout -- extension/panel/index.html` after the rebuild because the
   rebuild rewrote tracked output and reproduced the committed bytes.

## Decisions

### The explain answer is a pure two-input join with seven closed fields, and the panel surface renders only what it answers

- **Decision**: `extension/story-explain.js:282-354` publishes
  `storyExplain(storyIndexAnswer, storyId)` returning exactly
  `{ state, story, variants, variantCount, argsAbsence, reason, observed }`:
  states `explained`, `story-not-in-index`, `storybook-absent`,
  `index-unreadable`; in `explained`, `story` is `{ id, title, component,
  variant }` with `id` and `title` copied verbatim and the component and variant
  names derived from the id alone (`:256-273`) and the title never a key;
  `variants` is one `{ id, variant }` row per index entry whose derived
  component name equals the story's, in the index's own order, this story's own
  entry included; `variantCount` is `variants.length`; `argsAbsence` is the
  closed word `no-declared-args`; `reason` is `null` in `explained` and one of
  the closed absence words otherwise; `observed` is a bounded quote of the two
  inputs. The surface `story-explain` writes only its labels and the values the
  answer carries, and every absence carries null fields rather than an empty
  list or count.
- **Runner-up**: explain args the index does not carry, treat the index's total
  count as each story's variant count, match by title or substring, or let the
  surface invent an explanation for an unreadable input.
- **Evidence**: `scripts/story-explain.test.mjs` (32 tests, 32 pass) holds the
  seven fields, the derivation boundaries, the title-never-key cases, ordering
  and duplicates, the fixture counts 2/2/1, every absence word and the held-out
  E2 exact-code-point test; `scripts/story-explain-mutants.test.mjs` (27 tests,
  27 pass) reddens on each stated mutant naming the field, row, count or
  absence; `story-explain.component.spec.ts` re-derives the sample explanation
  from the shipped join's committed text over the recorded fixture (FINAL.md
  SC1/SC2/SC3).
- **Confidence**: high

### The explanation is a tenth written lazy panel route outside `PANEL_SURFACES` with a pure view module, and the budget move is declared on a measurement

- **Decision**: `story-explain` sits at `app.routes.ts:140-143` between
  `image-budget` and the `...PANEL_SURFACES.map` spread with its own
  `loadComponent` to `StoryExplainComponent` and a pure view module
  `src/panel/story-explain-view.ts` kept out of the `panel-*.ts` copy-surface
  glob, so `PANEL_SURFACES` and `LOADERS` stay 40 while the written route
  literals move 9 → 10 and `orderedPaths` moves 49 → 50; the route enumerations
  in `app.spec.ts`, `page-picker.component.spec.ts` and
  `chat-entry.component.spec.ts` gain `story-explain`; the surface census
  `research/raw/m061-surface.json` moves to 40 surfaces, 40 loader keys and 50
  ordered paths with 204 digest rows, 0 pane sentences and the copy record's 31
  surfaces / 213 sentences unchanged; `MILESTONE_BUDGET_MOVE` in
  `scripts/panel-bundle-budget.test.mjs` declares M077's 0.11 kB share at a
  cumulative 68.41 kB over the 535.44 kB baseline, a 603.85 kB ceiling, the
  measured 603,843 B (603.84 kB) and `main.js` 160,720 B → 160,824 B, with the
  520kb/1mb budget and 535.44 kB baseline kept.
- **Runner-up**: add a `panel-*.ts` surface and pay the copy-record row and
  digest instead, widen the budget ceiling without a declared move, raise
  `EXPECTED_INITIAL_BUDGET`, or hand-edit `m061-surface.json`.
- **Evidence**: `research/raw/m061-surface.json` re-derived through
  `M061_CAPTURE=1 node --test scripts/copy-check.test.mjs` (64036 bytes sha256
  `e5d47301…` → 66497 bytes sha256 `cfed1c56…`, second armed run byte-stable);
  `scripts/panel-routes.test.mjs`, `scripts/panel-copy.test.mjs`,
  `scripts/panel-bundle-budget.test.mjs`, `scripts/image-budget.test.mjs` and
  `scripts/component-search.test.mjs` pass; T003's Log records the budget
  reading after the rebuild and the `git checkout -- extension/panel/index.html`
  restore; FINAL.md SC4/SC5 `Surface: panel`.
- **Confidence**: high

### The args absence is a named word and never an empty stand-in, and a story's variants and count are the index's own entries

- **Decision**: every `explained` answer carries `argsAbsence:
  no-declared-args` and no args row and no args count, and the surface renders
  it verbatim; the answer claims nothing beyond the index's own absence — no
  default, control, type, exercise or coverage statement. `variants` is the
  index's own entries sharing the story's derived component name in the index's
  own order and `variantCount` is that list's length, never typed, cached or
  taken from the index's `count` field, so the fixture's 3 total is no story's
  count where the component owns fewer.
- **Runner-up**: return an empty arg list, empty object or count `0` in place of
  the absence, or hardcode counts including the index total for every story.
- **Evidence**: `scripts/story-explain.test.mjs` passes its SC2 and SC3 mutants
  (an empty list, empty object, zero count or invented arg reddens naming
  `no-declared-args`; a hardcoded count or the index total reddens naming the
  number against the index's own entries), the mutant suite's SC2 and SC3 blocks
  cover E6-E10 and N2/N3, and `story-explain.component.spec.ts` renders the
  absence verbatim (FINAL.md SC2/SC3).
- **Confidence**: high

### The panel-local Prompt API answer is obtained only on an explicit user action through the panel's own service over the shaped fact list

- **Decision**: `StoryExplainComponent` renders one `data-testid="explain"`
  affordance and on that explicit click calls the panel's own
  `ExtensionPromptService` (`explainFacts`) with exactly the short fact list
  shaped from the explain answer's own fields — story id, title, derived
  component, derived variant or `no-variant-in-id`, each variant row's id and
  variant name, the variant count, and `no-declared-args`; no call lands on
  load, render or route entry; with no panel `LanguageModel` it makes no call,
  states `no-language-model` and invents no answer; an absence-state answer
  offers no request and makes no call.
- **Runner-up**: call the model on render or route entry, send page or record
  data in the fact list, read the page's `LanguageModel`, or render a
  fabricated answer.
- **Evidence**: `story-explain.component.spec.ts` (12/12) substitutes
  `ExtensionPromptService` with `useValue`, names no real model, and holds
  `prompt.calls=[]` on render, exactly one `explainFacts` call on the click with
  the 10-item fact list, `explainFactsCalls=0` and `no-language-model` when
  unavailable, and no affordance or call on an absence answer; the mutant
  suite's SC5 block reddens an automatic call, a value outside the fact list
  and an invented answer; FINAL.md SC5 walked the `panel` surface (E18-E20,
  N7/N8).
- **Confidence**: high

### The mutants prove each criterion's check bites, the repairs re-derived records rather than hand-editing them, and the evidence receipts stay uncommitted until the ship commit

- **Decision**: `scripts/story-explain-mutants.test.mjs` loads the committed
  join, view and component from their own text, runs the untouched suites first
  and applies every mutation to an in-memory or throwaway copy (4 throwaway
  copies removed in `finally`), proving every real file byte-identical; the
  purity scanner refuses an empty, missing or comment-only search space by name.
  Records are written only by their own armed writers; where a declared-files
  list or an assertion had to change the task was reset and amended through the
  sanctioned verb and the record re-derived through its writer. The final review
  is proved at the exact reviewed head
  `736038aec09da052f98b6985881cc663d618a159` and `.project/review/FINAL.md`,
  `.project/review/final-gap-1.md` and `.project/build/verify-ledger.jsonl`
  remain uncommitted until the single ship commit, so the commit that carries
  them is the ship commit and no commit after the reviewed head invalidates
  `prepare`. The ROADMAP entry is moved to `Status: active` before
  `record-shipment`, which requires `active` or `shipped`.
- **Runner-up**: hand-edit a record or a count because its suite was outside the
  milestone diff, let an empty scan pass vacuously, commit evidence before
  archiving (which makes `prepare` refuse a reviewed head that no longer equals
  `HEAD`), or seed `record-shipment` with a `pending` roadmap row (which it
  refuses).
- **Evidence**: T004's closure amendment `ad64c2a5` declared
  `story-explain.component.spec.ts`, `story-explain-inputs.test.mjs` and
  `story-explain.test.mjs`; T006's plan-files closure (`e13ce130`) declared six
  paths before landing `4a78c60f` (35 → 36 manifest rows, sha256 `51aa2483…` in
  and out); T008's closure amendments `9790bf06` and `ca4ab71e` re-derived the
  stale fixtures through their own armed writers
  (`research/raw/m077-story-explain-inputs.json` 5486 bytes sha256
  `fbabf951…` → `e09361aa…`, `measured.recordingsRows` 34 → 35 and
  `measured.storyExplain.matches` 166 → 852;
  `research/raw/m076-story-gap-inputs.json` 3824 bytes sha256 `e3be73e4…` →
  `d7b706ab…`, `measured.storyGap.matches` 269 → 270 with
  `scripts/story-gap-inputs.test.mjs`'s fixed reading updated 269 → 270),
  re-captured the census (`capture.head` `db6146191dc2…` → `ca4ab71ed9df…`,
  171844 bytes before and after, sha256 `8c70f386…` → `6cfc29a2…`), and
  narrowed the `outlet-verdict-claims.test.mjs` SC5 guard to
  `!CLAIMS_OWNED_ELSEWHERE` (line 1210; same 1890 lines and assertion lines,
  net-zero lines, M062's owned case unchanged; suite 9/9 and
  `scripts/gate-integrity.test.mjs` 40/40 green). FINAL.md 26315 bytes sha256
  `529188fd9928b5d51bdc4f1d3a2b8ac2f84acde63941fb0adbe22cbf5cc2dcd4`, Reviewed
  HEAD `736038ae…`, Overall verdict `pass`, SC1-SC5 `met`, SC4/SC5
  `Surface: panel`; `final-gap-1.md` 620 bytes sha256 `cc7717e7…`, Gap verdict
  `pass` over waves 1-8; `wave-1.cycle1.md` … `wave-8.cycle1.md` each record
  `Wave verdict: pass` at reviewed HEAD
  `41d907a77a5502c37e6ec817b18e9b96063bc16b` with no findings; the ledger entry
  at `736038ae…` records `result: pass`, `exit_code: 0`.
- **Confidence**: high

## For the planner

- **No real Storybook application to build against yet**: M078
  `ds-story-variants` adds the repository's Storybook application
  (`.project/ROADMAP.md:2646-2659`). Until then a story row carries only `id`
  and `title` and any explanation of args is the named absence
  `no-declared-args`.
- **Walking skeleton**: T001 measured the recorded story index and the pins a
  lazy route touches and published `research/raw/m077-story-explain-inputs.json`;
  T002 landed the pure join `extension/story-explain.js` and its 32-test suite;
  T003 landed `story-explain.component.ts`, `src/panel/story-explain-view.ts`,
  the lazy route at `app.routes.ts:140-143`, the 40/40/50 census move and the
  declared budget move (68.41 kB cumulative, 603.85 kB ceiling, 603,843 B
  measured, `main.js` 160,720 B → 160,824 B); T004 landed the 27-test mutant
  suite and purity scanner; T005 wrote the verdict-claims census
  (`scripts/m077-verdict-claims.test.mjs`) and its 171844-byte record; T006
  landed the census record's row in `scripts/recordings.json` (36 rows) and
  proved the manifest; T007 re-derived the three shape records; T008 re-derived
  the stability record and the two stale fixtures, re-captured the census, ran
  the project verify and restored `extension/panel/index.html`.
- **Pitfalls → tasks**: "explain a story" at this head is a per-story reading of
  the one row the index carries plus the values derived from its id — a later
  milestone that meets real declared args must not assume this join reads them.
  The E16 concurrency edge is dismissed in the intent's own table and carried
  verbatim in the census; the census pins 32 / 27 / 12 tests over the three
  cited suites, and `research/raw/m077-story-explain-inputs.json` pins
  `measured.recordingsRows` (35) and `measured.storyExplain.matches` (852), so
  any suite or record addition moves them and requires the record's armed
  writer; `research/raw/m076-story-gap-inputs.json` pins `storyGap.matches`
  (270) with its suite's fixed reading. The census record's `capture.head` is
  the head it was captured at, not `HEAD`, and moved at T008's re-capture; do
  not hand-edit it. `scripts/outlet-verdict-claims.test.mjs` skips a criterion
  its table never wrote only when the bound list is owned elsewhere
  (`!CLAIMS_OWNED_ELSEWHERE`). `extension/panel/index.html` is tracked build
  output no task owns; every task whose Verify rebuilds the panel restores it
  with `git checkout -- extension/panel/index.html`.
- **Ship gate**: `check_handoffs final` exits 0 and `review-check` validates all
  review artifacts at `736038ae`; FINAL.md records Reviewed HEAD
  `736038aec09da052f98b6985881cc663d618a159`, Overall verdict `pass`, SC1-SC5
  `met`, and `final-gap-1.md` records the project Verify gap `pass`.

## User rulings

- No milestone-specific user ruling is recorded in INTENT.md or STATE.md for
  this milestone. STATE.md records the pre-approval
  `{"kinds": ["intent", "plan"]}` at inspection, and the owner's standing grant
  in the project AGENTS.md ("A fresh session should be able to run … to complete
  the next milestone end-to-end without a human-in-the-loop, with full milestone
  decision authority") together with the owner's grant pre-approving this
  milestone's ship gate is the authority under which the ship gate proceeds.
  The build-repair resets (T003's declared story-gap re-derivation record, T004
  and T006 plan-files closures, T008's declared-files amendments for the stale
  fixture counts) were routed by land and project-verify refusals back through
  the plan rather than by an owner decision.

## Still unknown

- The DevTools panel side is a stated limit, not a hidden gap.
  `chrome.devtools` is undefined outside DevTools and a `devtools://` target is
  not a page Playwright surfaces
  (`apps/angular-ai-devtools-extension-e2e/src/devtools-limit.ts:8-9`), and the
  panel has no page-request transport
  (`apps/angular-ai-devtools/src/app/page-reads.ts:91-92`); no criterion,
  assertion or test claims the DevTools panel was driven. No
  `control-ai-browsers` instance, no Angular dev server and no real Storybook
  application were used — all out of scope or absent at this boundary (INTENT
  C3, C5). The five-state capability guidance is M079's
  (`.project/ROADMAP.md:2676-2703`). The census ruling `required: 0`,
  `notRequired: 5` leaves the portal clause answered by the suites' own claims
  rather than by a page driver reading. Everything this milestone measured is
  settled: the measurement record is 5486 bytes sha256 `e09361aa…` at this head,
  the verdict-claims record is 171844 bytes sha256 `6cfc29a2…` with 5 criteria,
  20 edges, 3 suites and no plan disagreement, the join, mutants, component and
  census suites pass (32 + 27 + 12 + 16 tests), the surface census is 40/40/50
  with 204 digest rows and the declared 68.41 kB budget move (603.85 kB
  ceiling, 603,843 B measured), the three shape records and the stability record
  are re-derived and byte-stable on second armed runs, and the project verify at
  `736038aec09da052f98b6985881cc663d618a159` passed in the verify sidecar (2788
  node tests in 391 suites, 60 user-scope tests, 320 skill tests, 490 app tests
  in 44 files, held-out 22 suites / 85 tests, exit 0).
