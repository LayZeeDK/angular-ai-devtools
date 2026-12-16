# Decision synthesis — M079 cap-1-capability-guidance

Written at the ship head `5196b0f6beaae07e253dddbc195381b21b5665b6` from evidence in the
tree. This milestone ran no separate research phase: INTENT.md's `## Open questions` answers
"none for research or decide" and states the eight measurements its own define raised in
`## Corrections` (C1-C8), so the questions this synthesis answers are the ones those
corrections and the landed tasks' measured verifies raised. Each is answered here from the
records T001 wrote and T006-T013 re-derived (`research/raw/m079-capability-guidance-inputs.json`,
`research/raw/m079-verdict-claims.json` and the fixture, shape and stability records they
cite), the modules and suites the tasks landed, the review artifacts collected at this head
and the project verify ledger entry at this head. Every reading below names the record, suite,
log or command that produced it; nothing here is recalled from memory.

## Settled

1. Is the backlog ruling's "older generation" state detectable, and does the prescribed CDK
   `Platform` browser selection work? Answer: both premises are falsified by measurement
   (INTENT C3, C4). `LanguageModel.availability()` returns only the four words `available`,
   `downloadable`, `downloading` and `unavailable` — the Edge documentation captured for this
   milestone (`https://learn.microsoft.com/en-us/microsoft-edge/web-platform/prompt-api`,
   status 200, last updated 2026-11-23, captured 2026-12-16) documents exactly those four
   answers and no generation field — so the backlog's fifth state (`older generation`,
   `plans/angular-ai-devtools-program-backlog.md:267`) is not a detectable state and is
   narrowed away: no state claims a generation the API does not report. The backlog's
   `EDGE`/`CHROME` route through `Platform` from `@angular/cdk/platform` is refuted by the
   installed library at this head: `node_modules/@angular/cdk/package.json` is version 22.1.8,
   `./fesm2022/platform.mjs` is 2,118 bytes and `./fesm2022/_platform-chunk.mjs` is 1,752
   bytes; the installed `Platform` class declares `isBrowser`, `EDGE`, `TRIDENT`, `BLINK`,
   `WEBKIT`, `IOS`, `FIREFOX`, `ANDROID` and `SAFARI` and no `CHROME` member (`CHROME` matches
   none of the three files), its `EDGE` is `/(edge)/i.test(navigator.userAgent)`, and that
   regex prints `EDGE: false` for every recorded `Edg/` token (`Edg/155.0.4283.62`,
   `Edg/156.0.4314.58`, `Edg/157.0.4329.0`, `Edg/158.0.4357.0`), true only for the legacy
   `Edge/18.19582` token. What the milestone therefore ships instead is the closed seven
   observations of the measured space: `no-prompt-api`, `prompt-api-unavailable`,
   `model-downloadable`, `model-downloading`, `advertised-but-failing`, `ready` and
   `capability-unreported`; and no browser detection selects a guidance row — `Platform` is
   not imported, no user agent is parsed, and the guide carries its rows under their own
   browser label (`Chrome`, `Edge`) rendered together for a state.
2. What is the pure capability module, and what does each state mean? Answer:
   `src/panel/prompt-capability.ts` (4,085 bytes, sha256
   `36497ad1675231af84a10efd24e1a5b8c1c68a6f656668b34a56e22cb4272945`, 98 lines) publishes
   one closed table `PROMPT_CAPABILITY_STATES` at `:32-40` in C3 order (`no-prompt-api`,
   `prompt-api-unavailable`, `model-downloadable`, `model-downloading`,
   `advertised-but-failing`, `ready`, `capability-unreported`) and one reader
   `readPromptCapability` at `:63-98` over the handed-in observation `{ globalPresent,
   availability, createRejected }` at `:51-55`. The decision table: a missing, null or array
   observation answers `capability-unreported` (`:66-71`); `globalPresent === false` answers
   `no-prompt-api` (`:74-75`); a non-boolean `globalPresent` is `capability-unreported`
   (`:77-79`); `unavailable` → `prompt-api-unavailable`; `downloadable` → `model-downloadable`;
   `downloading` → `model-downloading`; `available` with a `createRejected` that is neither
   absent, null nor false → `advertised-but-failing`, otherwise `ready` (`:90-95`); every other
   answer → `capability-unreported` (`:97`), so unreported and empty answers are never `ready`.
   Comparisons are exact code points with no trimming, case folding, normalisation or coercion,
   so `Available`, ` available`, `available ` and `AVAILABLE` are unreported answers. The
   module imports nothing, reads no DOM, page global, `navigator`, URL, clock or network, and
   writes nothing into its input; the purity scan of its committed text and the throw-on-touch
   host context find none of those tokens. `scripts/prompt-capability.test.mjs` (57,848 bytes,
   sha256 `592bf886bb5d552100a25fcbb5a708e8fff72329617a19368bbe966846fc9bae`, 1,682 lines)
   passes 27 tests in 8 groups, one test per state, the empty and failing observations, E3
   exact code points, E4 closed-set precision, the purity scan, held-out E5 idempotence and
   throw-on-touch, and the named mutants that redden the mapped state, the unreported-as-ready,
   the trim/case-fold, the global read and the kept-first-answer.
3. What is the cited guide data file and the guidance component? Answer:
   `src/panel/prompt-capability-guide.ts` (8,291 bytes, sha256
   `ca74e6561a06de22a27156b413ee165c7208c8076697da3d65cf71aa98687d3c`, 215 lines) imports only
   the capability state type and publishes `GUIDE_STATES` at `:45-52` — the six guidance states
   in capability order (`no-prompt-api`, `prompt-api-unavailable`, `model-downloadable`,
   `model-downloading`, `advertised-but-failing`, `capability-unreported`, `ready` omitted as
   the one zero-row state) — `PROMPT_CAPABILITY_GUIDE` at `:55-191` with a `missing` statement
   and 15 rows in all (3 + 3 + 2 + 2 + 3 + 2), and `GUIDE_SOURCES` at `:193-215`. Every row
   carries its browser label (`Edge` or `Chrome`), step text, source URL and `captured:
   '2026-12-16'`; the two cited sources are `https://developer.chrome.com/docs/ai/prompt-api`
   (status 200, last updated 2026-11-23, captured 2026-12-16, 2 statements) and
   `https://learn.microsoft.com/en-us/microsoft-edge/web-platform/prompt-api` (status 200, last
   updated 2026-11-23, captured 2026-12-16, 5 statements). Both sources' statements were held to
   the T001 measurement record `research/raw/m079-capability-guidance-inputs.json` (22,059 bytes,
   sha256 `21279efec2aedf159dbb95868cedc3afa6f7a4a16252a43bd762f1d547a86815`, 649 lines, schema
   `m079-capability-guidance-inputs/v1`, `capture.command`
   `M079_CAPTURE=1 node --test scripts/capability-guidance-inputs.test.mjs`, `capture.head`
   `dcc75beac67d927bdc94efb5ee7c98da776d58c0`, armed writer byte-stable on a second run), and
   no row names a page edit, an app-code change, a dependency install or a schematic; no
   `navigator`, `Platform`, `userAgent`, `@angular/cdk`, `window` or `document` appears in the
   guide or the component. `apps/angular-ai-devtools/src/app/prompt-capability-guidance.component.ts`
   (2,473 bytes, sha256 `18f40a3c69a282f44a03fe6cb11d68b29aaa89eae01a79da6dee6659d549b185`,
   58 lines) has selector `app-prompt-capability-guidance`, a `state` input, a computed that
   returns null for `ready`, and a template interpolating the missing line and each row's
   label, step, source and captured date verbatim under the `capability-guidance*` test ids.
   `scripts/prompt-capability-guide.test.mjs` (62,864 bytes, sha256
   `27fb89da57005b2947a3f0643be57859bf34a477b956ea536cd0733a1f6afddf`, 1,727 lines) passes 18
   tests in 4 groups covering E6-E10 and N1-N2, and
   `apps/angular-ai-devtools/src/app/prompt-capability-guidance.component.spec.ts` passes 14
   tests.
4. How do the seven panel surfaces read the capability and render the guidance? Answer: T004
   moved the capability read into `apps/angular-ai-devtools/src/app/extension-prompt.service.ts`
   (8,084 bytes, sha256 `04e8afe284e985a299ae673101b1993f9c1c286955dc92ed890eba847a72d70d`,
   230 lines; `capability` declared at `:53` starting `capability-unreported`, `ready` computed
   at `:56`, `readCapability()` at `:71-112` observing the panel-local
   `globalThis.LanguageModel` afresh through `readPromptCapability`, with
   `advertised-but-failing` marked when an explicit `create()` rejects at `:157-166`). All seven
   measured surfaces — `error-explainer`, `interop` (through `interop.service.ts`),
   `n1-update-cause`, `n2-signal-provenance`, `n3-di-doctor`, `stale-view` (through
   `stale-view.service.ts`) and `story-explain` — mount `app-prompt-capability-guidance` in the
   `@else` of a `prompt.capability() === 'ready'` guard, gate their `data-testid="explain"`
   affordance behind ready, and call `readCapability()` before any call. The four behaviours C2
   measured are replaced: the two silent returns (`error-explainer`, `n3-di-doctor`) and the two
   bare `Prompt API: <word>` lines (`n1-update-cause`, `n2-signal-provenance`) are gone, and
   `signal graph destroyed` no longer appears for a prompt absence in `interop` or `stale-view`;
   `story-explain` keeps its closed `no-language-model` state word verbatim with the guidance
   beside it, so M077's pinned states hold. The four held-out source pins in
   `tests/held-out/fixture-explainers-unchanged.test.mjs:79-88` were re-baselined in the same
   landing to the four edited sources' new bytes
   (`n1-update-cause.component.ts` `caa3823d…`, `n2-signal-provenance.component.ts`
   `f1f79b9b…`, `n3-di-doctor.component.ts` `198d09f4…`, `error-explainer.component.ts`
   `2d7dc542…`, from the T001 baseline pins `a1d72dbb…`, `6c38e530…`, `45931e31…`,
   `ee616093…`), with the four pinned questions whole. `scripts/prompt-capability-absent.test.mjs`
   (29,115 bytes, sha256 `146c3e73d12eae6a285d07a02c0b08df3d5e7196506406962479e31077556af7`, 698
   lines) passes 13 tests, `apps/angular-ai-devtools/src/app/prompt-capability-absent.spec.ts`
   passes 14 tests and `tests/held-out/fixture-explainers-unchanged.test.mjs` passes 10 tests,
   covering E11-E15 and N3-N7; the suite's mutants call the model anyway, render an answer,
   restore the old words, add a page read and drop the guidance, each reddening naming the call,
   answer, word or token.
5. Does the ready state keep today's request path and the live read? Answer: yes, measured by
   T005. With `ready` none of the seven surfaces renders a guidance word, row or URL; each
   renders its existing `data-testid="explain"` affordance, the explicit click is the only call
   site (no call on load, render or route entry), the questions are the ones each surface sends
   today (the four held-out pinned questions whole, 27 pinned question lines), and with ready
   and no answer yet nothing is invented. The capability is read at the moment of the call
   through `readCapability()` and never latched at startup, construction or module load: a
   surface moving from `model-downloadable` to `ready` moves from guidance to affordance on the
   next read, and `ready` then `prompt-api-unavailable` moves it back, with no reload.
   `scripts/prompt-capability-ready.test.mjs` (43,059 bytes, sha256
   `829dfa86884a0b1b1bdf4f528b4a53b1db3a68282f3c56ba190bf91c24190ec4`, 1,065 lines) passes 13
   tests in 5 groups and
   `apps/angular-ai-devtools/src/app/prompt-capability-ready.spec.ts` (44,431 bytes, sha256
   `195387ba87b82d032852f9016633223b7188d4251f152e95675cbd8e6c9e180d`, 1,257 lines) passes 8
   tests, covering E16, E18 and held-out E17 plus N6 and N8; the mutants render guidance beside
   the affordance, call without the click, change a question, latch the read, read at module
   load and read at construction, each reddening naming what it moved.
6. What did the bundle measurement, the panel counts and the extension reading show? Answer:
   T006 rebuilt the panel with a plain `npx nx run angular-ai-devtools:build-extension` and
   read the printed Initial total of 611.39 kB, the eleven eager files summing 611,386 B —
   7,543 B over the 603,843 B M077 measured. `scripts/panel-bundle-budget.test.mjs` keeps
   `EXPECTED_INITIAL_BUDGET` `520kb`/`1mb` (`:81-83`) and `PRE_MILESTONE_INITIAL_KB` 535.44 kB
   (`:103`) unchanged and names `MILESTONE_BUDGET_MOVE` M079 with `costKb` 75.95 (a 7.54 kB
   share beside M077's 68.41 kB) at the computed 611.39 kB (611,390 B) ceiling, which holds
   the measured 611,386 B with 4 B of slack. The two records differ by one byte and both are
   recorded: T006's primary rebuild measured 611,386 B with 4 B of slack, while the
   project-verify sidecar's rebuild printed `measured initial total 611.38 kB (611385 B over
   11 eager files)`, 5 B of slack, as FINAL.md's notes record. The panel counts are unchanged
   and re-derived by `scripts/prompt-capability-unchanged.test.mjs` (65,253 bytes, sha256
   `6080e3738558dbc49152554bbaff6ee9bca75263bba7e9202298189b7f68c94f`, 1,642 lines; 15 tests in
   3 groups): 40 `PANEL_SURFACES` names, 40 `LOADERS` keys, 10 written route literals
   (`""`, `signal-provenance`, `di-doctor`, `error-explainer`, `stale-view`, `interop`, `chat`,
   `picker`, `image-budget`, `story-explain`), 50 `orderedPaths`, 204 digest rows, 31
   copy-record surfaces and 213 compared sentences, with
   `research/raw/m061-surface.json` agreeing on `40/40/50/204/31/213`. The three guidance files
   sit outside the `panel-*.ts` glob and add no route, surface, loader key or digest row. The
   M075-M078 extension reading is untouched: 3 `content_scripts` declarations, 10 manifest
   top-level entries, `extension/background.js`'s `RELAYED_TYPES` seven types and 12 quoted
   message types across `background.js` and `relay.js`, 55 extension runtime files carrying
   none of the forbidden guidance or page-read tokens, and 139 M079 test titles over 9 M079
   suites claiming no DevTools-panel drive or real model answer.
7. What does the verdict-claims census rule, and what does the recordings manifest carry?
   Answer: `scripts/m079-verdict-claims.test.mjs` (191,826 bytes, sha256
   `367199fe2053eb3a414a68be562c97e260becd50d94733118a82531a99c5167f`, 4,152 lines) rules 5
   criterion claims (SC1-SC5, each quoting its criterion character for character with its
   length — 1643, 1645, 2015, 1282 and 2001 characters — and ruling `not-required`) and 21
   edge claims (E1-E21 from the intent's five-column table with the detail cell verbatim, the
   dismissed concurrency edge E15 carried with its disposition cell as written), resolves all
   21 edges through the plan's held-out mapping, pins the seven cited suites to 27, 18, 13,
   14, 13, 8 and 15 test declarations, re-opens every citation and line on every run, and
   records `evidence.plan.disagreements` `[]`. Its record `research/raw/m079-verdict-claims.json`
   is 181,266 bytes, sha256
   `4ab5c5771e9be8da00dcc9f0702c8d3fb20f6eb0a8dfc9db155e05d1c68e87cc`, schema
   `m079-verdict-claims/v1`, `capture.command`
   `M079_CAPTURE=1 node --test scripts/m079-verdict-claims.test.mjs`, `capture.head`
   `c48b5625d367f8e3cf4b8eda48e469b036d54362`, `capture.capturedAt`
   `2026-12-16T14:00:09.457Z`; it was first written by T007 at `30d770c6` (181,266 bytes, sha256
   `4552a16b…`) and re-captured through its own armed writer at the carrier head `c48b5625`
   in T013, only `capture.head` moving. The manifest `scripts/recordings.json` (6,006 bytes,
   sha256 `692bbaafd2167272c1d4ce3a35d8fde01ae42631f3f0d2fcc2b15fa3b22dab5e`, 202 lines) carries
   40 rows, with M079's two rows last: `research/raw/m079-capability-guidance-inputs.json` →
   `scripts/capability-guidance-inputs.test.mjs` / `M079_CAPTURE=1` (T001) and
   `research/raw/m079-verdict-claims.json` → `scripts/m079-verdict-claims.test.mjs` /
   `M079_CAPTURE=1` (T008, 39 → 40 rows), and T008's manifest suite holds all four sides with
   the deleted-row and re-armed-row mutants reddening by name.
8. What did T009-T013 re-derive, and what did the project verify measure at this head? Answer:
   each staled record was re-derived only by its own armed writer, byte-stable on a second
   armed run and never hand-edited. T009 updated the story fixture readings and re-derived
   `research/raw/m078-ds-story-inputs.json` (6,786 bytes, sha256 `71421958…` → `039a4f06…`,
   `measured.recordingsRows` 38 → 39) and `research/raw/m077-story-explain-inputs.json` (5,486
   bytes, sha256 `4b6f2bf1…` → `f0c7a39b…`, moving `measured.bundle` to M079 75.95 / 611.39,
   `recordingsRows` 37 → 39 and `storyExplain.matches` 855 → 987). T010 re-derived in
   dependency order `research/raw/m044-gate-shapes.json` (345,233 bytes `eb2fbe68…` → 379,030
   bytes sha256 `6428c8ab…`, reading 247 archive references in 257 suites of 473 listed files,
   287 suites examined with 140 differing, 287 suites in the whole tree with 4,446
   declarations, and four new `SUITE_DIFF_REASONS` rows) and
   `research/raw/m059-record-shapes.json` (59,302 bytes `0400a789…` → 59,302 bytes sha256
   `522f369f…`, 54 extension modules, 211 suites, 190 records, 37 citations all resolving).
   T011 re-derived `research/raw/m055-record-shapes.json` (309,690 bytes `43e15f7c…` →
   309,690 bytes sha256 `0a6e41cc…`, 38 verdict-claims records and 9 surface records) and
   `research/raw/m076-story-gap-inputs.json` (3,824 bytes `02c1382e…` → 3,824 bytes sha256
   `695f2215…`, budget reading moved to M079, `storyGap.matches` 270 unchanged). T012 re-read
   `research/raw/m077-story-explain-inputs.json` once more (`f0c7a39b…` → `bd75f4e3…`, matches
   987 → 991 after the shape records landed) and re-derived
   `research/raw/m073-harness-measurement.json` (10,168 bytes `b25e7f38…` → 10,169 bytes
   sha256 `31aa70bc…`, `capture.head` `cb0fda99` → `2690c49b`, its `answerBlock.templates`
   lines moved by T004's line shifts — error-explainer 38 → 43, interop 47 → 48, n1 61/66/97 →
   58/63/101, n2 96/101 → 95/100, n3 62 → 69, stale-view 43 → 44) while `m078-ds-story-inputs`
   moved no byte. T013 re-derived `research/raw/m056-gate-stability.json` (7,201 bytes, sha256
   `a1c41f7092a81e478f0b8e0d3067b521d7998f18936c02c3d8ee92b1ae584a90`, `capture.head`
   `757420bbf962afe96cd344353552a78f48c812f2`) with the archive stage printing
   `gate-integrity: pass - 0 finding(s), 7 mention(s)`, the live M079 plain run
   `0 finding(s), 37 mention(s)`, the predecessor `0 finding(s), 4 mention(s)` and fix-record
   3 of 3 watched green, and repaired the stale `research/raw/m046-pane-and-copy.json` (4,396
   bytes, sha256 `f78263b8f38c1634bf6b888d1a366cfdf82d718894fc636c51bdf6fb1111dc10`): T004 had
   inserted lines in `extension-prompt.service.ts`, so the copy citation moved from lines
   85/86 to 127/128 (bullet prefix 85 → 127, template 86 → 128), and
   `scripts/copy-to-agent.test.mjs` passes 14/14 at this head. The project verify at
   `5196b0f6beaae07e253dddbc195381b21b5665b6` (`.project/build/verify-ledger.jsonl` line 14,
   schema `gsd-path/verify-ledger/v2`, recorded `2026-12-16T17:15:34+00:00`, command
   `node scripts/ensure-sidecar-deps.mjs && npx nx run angular-ai-devtools:build-extension &&
   npm run check && npm test`) records `result: pass`, `exit_code: 0`: the build printed
   `Initial total 611.38 kB` with the 520 kB budget warning (inside the declared 611.39 kB
   ceiling); `npm run check` passed every stage including `gate:verification`,
   `gate:archive-paths`, `gate:fix-record` and `format:check`; `npm test` reported node
   `--test` 2970 tests in 435 suites, 2970 pass, 0 fail; `run-user-scope-tests` 60 tests in 9
   suites, 60 pass; `test:skills` 320 tests, 320 pass; `test:app` 47 test files, 529 tests
   passed; `test:held-out` 22 suites, 22 passed, 0 failed, 85 tests, 85 passed in 12m 47s.
   The tracked `extension/panel/index.html` was restored with
   `git checkout -- extension/panel/index.html` after each rebuild.
9. Which gaps waited for later tasks, and how were the task closures amended? Answer: two
   out-of-scope gaps waited and landed in the tasks planned for them rather than by editing
   an active contract in place. T004's guidance insertion shifted line numbers in
   `research/raw/m073-harness-measurement.json`, a record T004 did not declare; the gap was
   carried to T012, which amended its declared files through the sanctioned `task-reset
   --amend-files` verb, declared `research/raw/m073-harness-measurement.json` and its armed
   writer `apps/angular-ai-devtools/src/app/harness-loader-measure.spec.ts`, and re-derived it
   at `2690c49b` (the log records the unarmed red run before the capture naming
   `answerBlock.templates[0].lines[0]: 38 -> 43`). T004's shift also staled
   `research/raw/m046-pane-and-copy.json`; that gap waited for T013, which declared the
   record and `scripts/copy-to-agent.test.mjs` through resets, repaired the citation to lines
   127/128 and proved the repair with a mutant record citing 127 reddening before the exact
   bytes were restored. Every task's closure amendment is a `reset:` commit in first-parent
   history: T002 3 resets (dropping the phantom interface-contract paths and declaring
   `research/raw/m078-ds-story-inputs.json`), T003 4 (story inputs, M079 inputs,
   `scripts/ds-story-variants.test.mjs`), T004 3, T005 3, T006 2, T007 2, T008 6 (declaring
   the four landed M079 suites and the measurement suite), T009 3, T010 5, T011 1, T012 6,
   T013 9 (including the `m046-pane-and-copy` reset and its readers); the reads are
   `git log --format='%s' | grep '^reset:'`, and no active contract was edited in place.
   T001-T013's landed heads in the ledger are `dcc75bea`, `2ef36e08`, `98da174e`, `207825b0`,
   `16f6d3a3`, `291ceaa4`, `30d770c6`, `ab5f8f84`, `2c226f12`, `044378ba`, `04ad4cc8`,
   `2690c49b` and `c48b5625` (ledger lines 1-13, each `result: pass`).

## Decisions

### One pure capability module answers the closed seven states from a handed-in observation, with no global, DOM, URL, clock or network read

- **Decision**: `src/panel/prompt-capability.ts` publishes `PROMPT_CAPABILITY_STATES` — the seven
  states C3 measured — and `readPromptCapability(observation)` over `{ globalPresent,
  availability, createRejected }`, comparing the availability word as exact code points so
  `Available`, ` available`, `available ` and `AVAILABLE` answer `capability-unreported`, never
  `ready`; the module reads nothing but its argument, writes nothing into it, and answers
  deep-equal on a second call.
- **Runner-up**: add an `older generation` state the API cannot report, trim or case-fold the
  answer, read `globalThis`, `navigator` or a record inside the module, or answer `ready` from
  an unreported word.
- **Evidence**: `scripts/prompt-capability.test.mjs` (27 tests in 8 groups, all pass) holds one
  test per state, the empty and failing observations, E1-E5 and the purity scan with a
  throw-on-touch host context; FINAL.md SC1.
- **Confidence**: high

### The guide is one cited data file with 15 rows over Chrome and Edge, and one component renders the rows verbatim with no browser detection

- **Decision**: `src/panel/prompt-capability-guide.ts` carries `GUIDE_STATES`, a `missing`
  statement and non-empty rows for every guidance state (every state but `ready`, which carries
  zero rows), 15 rows in all across the six states, each row naming its browser label, step,
  source URL and capture date `2026-12-16`, with the two sources recorded status 200 and their
  captured statements (2 Chrome, 5 Edge); `PromptCapabilityGuidanceComponent` renders those
  rows verbatim under their labels and nothing for `ready`; no row names a page edit and no
  `Platform` or user-agent read selects a row (C4).
- **Runner-up**: select a row by `Platform`/`EDGE`/`CHROME`, write a flag name or internal page
  from memory without a capture, add a page-edit or dependency remedy, or sort, merge or
  deduplicate a state's rows.
- **Evidence**: `scripts/prompt-capability-guide.test.mjs` (18 tests in 4 groups, all pass) and
  `prompt-capability-guidance.component.spec.ts` (14 tests, all pass) hold E6-E10, N1 and N2
  plus the page-edit, invented-flag, reordered, dropped-field, trim/case-fold and
  browser-detection mutants; `research/raw/m079-capability-guidance-inputs.json` holds the
  captured sources; FINAL.md SC2.
- **Confidence**: high

### Every one of the seven prompt-calling surfaces renders the guidance in place of the call when not ready, and keeps today's click-only request path when ready

- **Decision**: `ExtensionPromptService` exposes `capability`, `ready` and `readCapability()`,
  observing the panel-local `LanguageModel` afresh at every read through the pure module; all
  seven surfaces (`error-explainer`, `interop`, `n1-update-cause`, `n2-signal-provenance`,
  `n3-di-doctor`, `stale-view`, `story-explain`) render the guidance in the `@else` of the
  ready guard and gate their `data-testid="explain"` affordance behind ready; the four measured
  absent behaviours are replaced, `story-explain` keeps `no-language-model` verbatim, the four
  held-out source pins are re-baselined with the four questions whole, the click is the only
  call site, and the read is taken at the moment of the call and never latched.
- **Runner-up**: keep a silent return or a bare availability word, render `signal graph
  destroyed` for a prompt absence, render guidance and affordance together, latch the first
  answer at construction or module load, or change a pinned question.
- **Evidence**: `scripts/prompt-capability-absent.test.mjs` (13 tests), `prompt-capability-absent.spec.ts`
  (14 tests) and `fixture-explainers-unchanged.test.mjs` (10 tests) hold SC3 and E11-E15;
  `scripts/prompt-capability-ready.test.mjs` (13 tests) and `prompt-capability-ready.spec.ts`
  (8 tests) hold SC4, E16, E18 and held-out E17; FINAL.md SC3 and SC4.
- **Confidence**: high

### The panel ships unchanged in every pinned count and stays inside a measured, declared budget

- **Decision**: `PANEL_SURFACES` stays 40, `LOADERS` 40, written routes 10, `orderedPaths` 50,
  digest rows 204, copy-record surfaces 31 and sentences 213; the guidance's pure module,
  guide data and component sit outside the `panel-*.ts` glob; `EXPECTED_INITIAL_BUDGET` stays
  `520kb`/`1mb` and `PRE_MILESTONE_INITIAL_KB` 535.44 kB, with M079 declaring a 7.54 kB share
  and a cumulative `costKb` 75.95 (535.44 + 75.95 = 611.39 kB ceiling) holding the measured
  611,386 B (4 B of slack; the verify sidecar's rebuild measured 611,385 B, 5 B of slack); the
  extension reading (3 content scripts, 10 manifest entries, 7 `RELAYED_TYPES`, 12 message
  types) is untouched.
- **Runner-up**: add a route, surface, loader key or digest row to carry the guidance, widen
  the 520 kB budget or the ceiling without a measurement, put a guidance file inside the
  `panel-*.ts` glob, or edit an extension file to carry a step.
- **Evidence**: `scripts/prompt-capability-unchanged.test.mjs` (15 tests in 3 groups) and
  `scripts/panel-bundle-budget.test.mjs` (6 tests) hold SC5, E19-E21 and N10; the ledger's
  verify run prints the 611.38 kB build warning, the 611,385 B sidecar measurement and the
  counts 40/40/50/204/31/213; FINAL.md SC5 (`Surface: panel`).
- **Confidence**: high

### Every staled record is re-derived by its own armed writer, and the milestone's evidence stays uncommitted until the single ship commit

- **Decision**: every record M079 writes or stales — the measurement record, the verdict-claims
  census, the two story fixture records, the three shape records, the harness measurement and
  the stability record — is re-derived only by its own armed writer and is byte-stable on a
  second armed run, in dependency order where records cite each other; the four new/edited
  suites and specs carry their `SUITE_DIFF_REASONS` rows appended after the last block; and
  `.project/review/FINAL.md`, `.project/review/final-gap-1.md`,
  `.project/build/verify-ledger.jsonl`, this `SYNTHESIS.md` and STATE.md stay uncommitted until
  the single ship commit, so the commit after the reviewed head is the ship commit and
  `archive_milestone.py prepare` does not refuse.
- **Runner-up**: hand-edit a record or a count, edit an active task contract in place, commit
  evidence before archiving (which makes `prepare` refuse because the reviewed HEAD would
  differ from HEAD), or leave the roadmap entry `pending` (which `record-shipment` refuses).
- **Evidence**: T009's before/after bytes and sha256 values for `m078` and `m077`, T010's for
  `m044` and `m059`, T011's for `m055` and `m076`, T012's for `m077`, `m073` and `m078`, and
  T013's for `m056` and `m046`; the reset commits listed above; the ledger's fourteen entries,
  each `result: pass`; FINAL.md notes.
- **Confidence**: high

## For the planner

- **M080 `show-1-showcase-stories` meets a real guidance component and a real story corpus**:
  M079 added `src/panel/prompt-capability.ts`, `src/panel/prompt-capability-guide.ts`,
  `apps/angular-ai-devtools/src/app/prompt-capability-guidance.component.ts` and three component
  specs; M078's `.storybook/main.ts` one story glob still resolves to exactly the five DS story
  files, and M080 owns the six panel surfaces' showcase stories (including the guidance states
  A13(f)/A14(f) name). M079 added no showcase story and no Storybook stage.
- **Walking skeleton**: T001 measured the panel's capability detection, the seven surfaces,
  the panel counts, budget pins, held-out pins and cited sources, and published
  `research/raw/m079-capability-guidance-inputs.json` (22,059 bytes, sha256 `21279efe…`) with
  the shared readers `scripts/capability-guidance-readers.mjs`; T002 landed
  `src/panel/prompt-capability.ts` and `scripts/prompt-capability.test.mjs` (27 tests);
  T003 landed `src/panel/prompt-capability-guide.ts`, `PromptCapabilityGuidanceComponent`,
  `scripts/prompt-capability-guide.test.mjs` (18 tests) and the component spec (14 tests);
  T004 landed the `ExtensionPromptService` capability read and the seven-surface migration,
  re-baselined the four held-out pins, and added `scripts/prompt-capability-absent.test.mjs`
  (13 tests) and its spec (14 tests); T005 added `scripts/prompt-capability-ready.test.mjs`
  (13 tests) and its spec (8 tests); T006 measured the bundle share and added
  `scripts/prompt-capability-unchanged.test.mjs` (15 tests); T007 wrote the census suite and
  the 181,266-byte record; T008 landed the manifest row (40 rows); T009-T012 re-derived the
  fixture and shape records; T013 re-derived the stability record, repaired the m046 citation
  and ran the project verify green.
- **Pitfalls → tasks**: any suite or record added on this branch moves counts those pinned
  records hold — `research/raw/m079-capability-guidance-inputs.json` pins the baseline counts
  40/40/10/50/204/31/213 and the held-out pin hashes, `research/raw/m079-verdict-claims.json`
  pins the seven M079 suites' declaration counts (27, 18, 13, 14, 13, 8, 15), and
  `research/raw/m044-gate-shapes.json` enumerates every suite's declarations and cited lines —
  so each needs its own armed writer rather than a hand edit. `scripts/recordings.json` now
  carries 40 rows and `scripts/ds-story-inputs.test.mjs` reads 39 rows beside its own.
  `research/raw/m073-harness-measurement.json` carries the six explainer templates' line
  numbers, which move whenever a surface template changes; `research/raw/m046-pane-and-copy.json`
  cites `extension-prompt.service.ts` lines that moved with T004's insertion. The guidance files
  sit outside the `panel-*.ts` copy-surface glob; a file placed inside it owes its copy-record
  and digest rows. `extension/panel/index.html` is tracked build output that the extension
  rebuild rewrites; every task whose Verify rebuilds the extension restores it with
  `git checkout -- extension/panel/index.html`.
- **Ship gate**: `check_handoffs final` exits 0 and `review-check` validates all review
  artifacts at `5196b0f6`; FINAL.md records Reviewed HEAD
  `5196b0f6beaae07e253dddbc195381b21b5665b6`, Overall verdict `pass`, SC1-SC5 `met`, SC5
  `Surface: panel`, and `final-gap-1.md` records the project Verify gap `pass`.

## User rulings

- No milestone-specific user ruling is recorded in INTENT.md or STATE.md for this milestone.
  STATE.md records the pre-approval `{"kinds": ["intent", "plan"]}` at inspection, and the
  owner's standing grant in the project AGENTS.md ("A fresh session should be able to run … to
  complete the next milestone end-to-end without a human-in-the-loop, with full milestone
  decision authority") together with the owner's grant pre-approving this milestone's ship gate
  is the authority under which the ship gate proceeds. The task-reset closures (declared-file
  amendments and the m046 record repair) were routed by land and project-verify refusals back
  through the plan rather than by an owner decision.

## Still unknown

- The DevTools panel side is a stated limit, not a hidden gap. `chrome.devtools` is undefined
  outside DevTools and a `devtools://` target is not a page Playwright surfaces
  (`apps/angular-ai-devtools-extension-e2e/src/devtools-limit.ts:8-9`); no criterion, assertion
  or test claims the DevTools panel was driven or a real model answered. No browser profile,
  served page, Storybook server or rendered story was used — the proof is node-side text
  reading, in-runner component specs over substituted capability observations, and in-memory
  mutants. Whether a real browser's `LanguageModel` names a model generation, or whether a
  future browser exposes a different `availability()` vocabulary, cannot be decided from this
  tree: `LanguageModel.availability()` reports only the four words measured at this boundary,
  and the guide's rows are cited data that a browser rename updates in one file rather than
  in code. Everything this milestone measured is settled: the measurement record is 22,059
  bytes sha256 `21279efe…`, the verdict-claims record is 181,266 bytes sha256 `4ab5c577…` at
  `capture.head` `c48b5625` with 5 criteria, 21 edges and no plan disagreement, the seven M079
  suites pass (27 + 18 + 13 + 13 + 15 node tests, 14 + 14 + 8 component tests, 10 held-out
  tests), the panel counts are 40/40/10/50/204/31/213, the budget move is the declared M079
  7.54 kB share within the 75.95 kB cumulative move to 611.39 kB over the 535.44 kB baseline
  (611,386 B measured at T006 with 4 B of slack; 611,385 B in the verify sidecar with 5 B of
  slack), and the project verify at `5196b0f6beaae07e253dddbc195381b21b5665b6` passed in the
  verify sidecar (2970 node tests in 435 suites, 60 user-scope tests in 9 suites, 320 skill
  tests, 529 app tests in 47 files, held-out 22 suites / 85 tests, exit 0).
