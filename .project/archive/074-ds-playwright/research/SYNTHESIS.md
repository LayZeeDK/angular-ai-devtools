# Decision synthesis — M074 ds-playwright

Written at the ship head `5c2533cd1768a53e9cf5dd3c83173f1784ee453c` from evidence
in the tree. This milestone ran no separate research phase: INTENT.md's
`## Open questions` states "none for research" and answers the four questions
the intent's own measurement raised in `## Corrections` (C1-C4), so the
questions this synthesis answers are the ones those corrections and the
landed tasks' measured verifies raised. Each is answered here from the record
T001 wrote and T008 re-derived (`research/raw/m074-extension-probe.json`), the
census T006 wrote (`research/raw/m074-verdict-claims.json`), the modules and
suites the tasks landed, and the task and project verify logs. Every reading
below names the record, suite, log or command that produced it; nothing here
is recalled from memory.

## Settled

Five questions were open when the plan was written, and all five are settled by
measurement, not by argument:

1. Does the built extension load in Playwright and what does it answer over
   `chrome-extension://<id>/`? Answer: yes, measured in a real headed
   persistent context over Playwright's bundled Chromium, and the record of
   that run is `research/raw/m074-extension-probe.json` (5246 bytes, sha256
   `71bb73e2b4a128b9002140770f1a245c2df137ab203ab31d6191d4fda63675b5`;
   T008 re-derived it from T001's 4813 bytes, sha256 `fe431b07…`, through the
   armed writer `M074_CAPTURE=1 npx playwright test --config
   apps/angular-ai-devtools-extension-e2e/playwright.config.mts
   apps/angular-ai-devtools-extension-e2e/src/extension.spec.ts`). The
   normalized readings are: the service worker at
   `chrome-extension://<id>/background.js`, `manifest.json` 200 with version
   `0.3.0`, the panel document at `chrome-extension://<id>/panel/index.html`
   reporting `document.baseURI` `chrome-extension://<id>/panel/` and resolving
   `main.js` to `chrome-extension://<id>/panel/main.js`, all 10 entry-named
   assets answering 200 with a non-empty body (`main.js` 160694 decoded bytes,
   `styles.css` 7246 decoded bytes, eight `chunk-*.js` modulepreloads), the
   ordinary tab answered `{ "ok": true }` and re-emitted `angular-detected`
   with version `20.0.0` and that tab's id, and the relay-less panel tab
   refused with `angular-ai:state-request: no relay answered for tab
   <panelTabId>`. In the proof run the same 8 assertion ids were reported with
   their evidence and `assertAllAssertionsPresent(report)` accepted the report
   (`apps/angular-ai-devtools-extension-e2e/src/extension-proof.spec.ts:460-724`;
   one Playwright test, 1 passed in `.project/build/verify-T002.log:129`).
2. Does Playwright prove the DevTools panel can be driven? Answer: no, and the
   suite states that limit once rather than claiming it. `chrome.devtools` is
   undefined outside DevTools (measured in an ordinary tab; INTENT C3), so the
   limit is the one named constant `DEVTOOLS_PANEL_LIMIT`
   (`apps/angular-ai-devtools-extension-e2e/src/devtools-limit.ts:8-9`) and
   `scripts/extension-playwright-limit.test.mjs` (18 tests, 0 fail) scans all 8
   files of `apps/angular-ai-devtools-extension-e2e/` and reads
   `chrome.devtools: 1 inside / 0 outside` and `devtools://: 1 inside / 0
   outside` (`.project/build/verify-T005.log:45-47`, `.project/review/FINAL.md`
   SC2 Observed). The constant is attached to the proof run as a test
   annotation only (`src/extension-proof.spec.ts:463`); no test title,
   assertion, fixture or `evaluate` body claims the panel (E6), and a missing
   or empty search space is an error naming the directory, never a pass (E7).
3. Is the profile throwaway and git-ignored, and does a shared or
   account-bearing profile refuse before driving? Answer: yes. Every run
   creates a fresh `mkdtemp` directory under the ignored `tmp/` root
   (`.gitignore:17`), removes it at teardown with the bounded Windows
   `EPERM`/`EBUSY` retry and removes the empty throwaway root
   (`apps/angular-ai-devtools-extension-e2e/src/profile-guard.ts:327-433`);
   before any launch `guardProfile` refuses a profile path resolving inside the
   shared instance root `.browsers/` (`.gitignore:11`, `instances.json:2`
   `profilesRoot`) or an instance state directory, and refuses a
   `Default/Preferences` that records an `account_info` entry or a completed
   sync setup or cannot be read (`.project/review/FINAL.md` SC3 Observed).
   The account rule is `accountState` imported from
   `.commandcode/skills/control-ai-browsers/scripts/control.mjs`
   (`src/profile-guard.ts:31,265`) rather than a second copy, and
   `scripts/extension-profile-guard.test.mjs` (20 tests, 0 fail) proves every
   refusal with the counting fake launch still at 0 calls
   (`.project/build/verify-T005.log`, `.project/build/verify-T010.log`).
4. What does the verdict-claims census rule, and does every citation resolve?
   Answer: the census `scripts/m074-verdict-claims.test.mjs` rules one claim per
   criterion for the 3 criteria (`SC1`, `SC2`, `SC3`) and one edge claim per row
   of the intent's five-column table for the 10 edges (`E1`-`E10`), quoting each
   criterion character for character and each edge row verbatim, over 4 pinned
   suites (`extension-proof.spec.ts` 1 test, `extension-playwright-assertions.test.mjs`
   19 tests, `extension-playwright-limit.test.mjs` 18 tests,
   `extension-profile-guard.test.mjs` 20 tests) with 29 test-declaration
   citations and 83 further line citations, each re-opened and read back at
   capture. The record is `research/raw/m074-verdict-claims.json` (90347 bytes,
   sha256 `47ab00926585bc76300fbbb48fc006fd8b8f1ad5760ed136b8dfa6fe50f8c37e`,
   schema `m074-verdict-claims/v1`, `capture.head`
   `06d49afb27dbd44c7d47a9318faf2c57c7d74e24`) and its ruling is
   `required: 0`, `notRequired: 3` — no driver row, because every fact the three
   criteria are written about is a fact about the built extension, its suites
   and the profile guard, which no insurance-portal route produces
   (`research/raw/m074-verdict-claims.json` groups `ruling` and
   `evidence.suites`).
5. Did the milestone move the bundle or weaken a check to reach green? Answer:
   no. No panel source under `apps/angular-ai-devtools/src` changed and no
   dependency was installed; the project verify at the reviewed head rebuilt
   the extension with the same budget reading — "Budget 520.00 kB was not met
   by 83.71 kB with a total of 603.71 kB" — and `extension/panel/index.html`
   was restored with `git checkout -- extension/panel/index.html` after each
   rebuild because the build reproduces the committed bytes (T001, T002, T008
   Logs; `.project/build/verify-ledger.jsonl:12`). The project verify at
   `5c2533cd1768a53e9cf5dd3c83173f1784ee453c` passed in the verify sidecar
   `gsd-path-verify/project-verify` with execution `exit_code: 0`, held-out
   corpus 22 suites / 85 tests all passed, and 469 app tests passed
   (`.project/build/verify-ledger.jsonl:12`, `.project/review/final-gap-1.md`).

## Decisions

### The proof is one Playwright run of the built extension in an ordinary browser, never the dev server or the DevTools panel

- **Decision**: SC1 is proved by one headed Playwright run
  (`apps/angular-ai-devtools-extension-e2e/src/extension-proof.spec.ts:460`)
  that loads the built unpacked extension from `extension/` in a persistent
  context over Playwright's bundled Chromium with
  `--disable-extensions-except` and `--load-extension`, and reports each fact
  through the pure assertion catalogue
  (`src/extension-assertions.ts:21-30`, 8 frozen ids), ending with
  `assertAllAssertionsPresent(report)` so a dropped assertion reddens naming
  the id dropped.
- **Runner-up**: run against `angular-ai-devtools:serve` at
  `http://localhost:4200` (root base, where the panel's own route base reads
  `/` and not `/panel/`), or drive the DevTools panel.
- **Evidence**: INTENT C1-C3 rule out the dev server and the panel from
  measurement: `chrome.devtools` is `undefined` in an ordinary tab, the dev
  server proves nothing about `baseHref`, and the relay needs no Angular dev
  server. T002's verify passed the proof spec (1 Playwright test, 1 passed,
  `.project/build/verify-T002.log:129`) and the assertion catalogue suite
  (19 tests, `scripts/extension-playwright-assertions.test.mjs`); the final
  review's Surface walkthrough re-ran the proof spec, the missing-`main.js`
  mutant, the `file://` mutant and the panel-tab relay mutant and recorded each
  observed refusal (`.project/review/FINAL.md` SC1 Check/Observed).
- **Confidence**: high

### The DevTools-panel limit is stated once as one named constant and scanned by identifier

- **Decision**: `apps/angular-ai-devtools-extension-e2e/src/devtools-limit.ts:8-9`
  exports `DEVTOOLS_PANEL_LIMIT` carrying `chrome.devtools` and `devtools://`
  exactly once each, and `scripts/extension-playwright-limit.test.mjs` requires
  each token exactly once inside that constant's initializer by its identifier
  and zero times anywhere else in the Playwright project, refusing a missing or
  empty search space by name and naming the constant, the file and the 1-based
  line for every offending occurrence.
- **Runner-up**: let a test title or comment state the limit a second time, or
  exclude the constant by line number.
- **Evidence**: INTENT N4 quotes the one-declaration rule
  (`scripts/verdict-claims-intent.mjs:24-26`); the scanner prints its reading
  `apps/angular-ai-devtools-extension-e2e/ (8 file(s))` with `1 inside / 0
  outside` for both tokens (`.project/review/FINAL.md` SC2 Observed). T005
  appended the two remaining placements — a `chrome.devtools.panels.create`
  call in a fixture file and inside an `evaluate` body — moving the suite from
  16 to 18 tests, each red message naming `DEVTOOLS_PANEL_LIMIT`, the file and
  the line (`.project/tasks/T005-…md` Log;
  `.project/build/verify-T005.log:76-78`).
- **Confidence**: high

### The profile guard adopts control-ai-browsers' `accountState` rather than a second copy of the rule

- **Decision**: `apps/angular-ai-devtools-extension-e2e/src/profile-guard.ts`
  exports `createThrowawayProfile`, `guardProfile` and `removeThrowawayProfile`
  and imports `accountState` from
  `.commandcode/skills/control-ai-browsers/scripts/control.mjs:844`
  (`src/profile-guard.ts:31,265`); `src/extension-context.ts`'s
  `openExtensionContext` calls `guardProfile` before invoking its injected
  launch, so every refusal happens before any browser launches.
- **Runner-up**: re-implement the account/sync check inside the new project, or
  reuse a `control-ai-browsers` instance (INTENT N1, N5).
- **Evidence**: INTENT C4 names the existing rule (`SKILL.md:319-321`,
  `control.mjs:838-905`) and the CLI main-module guard that lets a suite import
  `accountState`. `scripts/extension-profile-guard.test.mjs` grew from 19 tests
  in T004 to 20 in T005 (junction mutant appended); every refusal leaves the
  counting fake launch at 0 calls, including `.browsers/chrome-stable-nano`, a
  parent traversal, the shared state directory, an outside-this-checkout
  `.browsers/` path, `account_info`, `sync.has_setup_completed: true`, an
  unreadable `Default/Preferences`, a reused path (E9), two distinct fresh
  directories (E10), and the junction into the shared instance root (E8)
  (`.project/build/verify-T005.log:57-78`, `.project/review/FINAL.md` SC3).
- **Confidence**: high

### A record is written only by its own armed writer, and the probe record states its measured byte totals in prose

- **Decision**: `research/raw/m074-extension-probe.json` is written only under
  `M074_CAPTURE=1` by `apps/angular-ai-devtools-extension-e2e/src/extension.spec.ts`
  and read back by the unarmed run, which compares the live normalized
  observations against the record bytes and writes nothing. T008's repair made
  the writer derive a prose `summary` naming `main.js` 160694 bytes,
  `styles.css` 7246 bytes and the ten entry-named asset byte totals
  (`src/extension.spec.ts:725-742`), and restored the worker-URL binding the
  armed writer reads.
- **Runner-up**: hand-edit the record to add a summary, or leave the record with
  byte totals only in JSON fields (the first project verify was red on the
  recording-consistency non-vacuity of this record).
- **Evidence**: T008 re-derived the probe record through its own armed writer:
  before 4813 bytes sha256 `fe431b0769c5cd44b695af38edc76705f832a50b3e1be032a9696101790a6d68`,
  after 5246 bytes sha256 `71bb73e2b4a128b9002140770f1a245c2df137ab203ab31d6191d4fda63675b5`,
  `capture.head` `06d49afb27dbd44c7d47a9318faf2c57c7d74e24`; a second armed run
  was byte-identical by `cmp`, and the unarmed run passed 5 tests with the same
  bytes and sha256 (`.project/tasks/T008-…md:162`). The claims record obeys the
  same rule through `M074_CAPTURE=1 node --test scripts/m074-verdict-claims.test.mjs`
  (T006 Log; re-captured at T008 for the head refusal).
- **Confidence**: high

### The census rules no required driver row because no portal route produces these facts

- **Decision**: `research/raw/m074-verdict-claims.json` sets `ruling.required:
  0` and `ruling.notRequired: 3`, names no driver, instance or verdict path, and
  answers the portal clause with the intent's 10 edge rows mapped to the 4
  suites that hold them.
- **Runner-up**: name a `control-ai-browsers` driver row so the wave gate runs
  a page reading.
- **Evidence**: the ruling's own reason states the gate's driver returns only
  `toolElements`, `drawnRect`, `descriptor` and `noDevContext`, none of which
  can say whether the extension loaded, whether the committed panel bundle and
  `baseHref` fetched 200, whether the background relay answered an ordinary tab
  or refused a relay-less one, or how many times a shared profile was refused
  before launch (`research/raw/m074-verdict-claims.json` group `ruling.why`);
  `scripts/overlay-verdict-claims.test.mjs` refuses a list with no required row
  that names a driver. The plan's `## Held-out checks` and `## Intent coverage`
  agree at 0 disagreements (`evidence.plan.disagreements: []`).
- **Confidence**: high

### A mutant that needs a gitignored directory to pre-exist creates the root it points at and removes only what it created

- **Decision**: T010's patch changed the SC3 junction mutant of
  `scripts/extension-profile-guard.test.mjs:903-1002` so that when
  `.commandcode/worktrees/.browsers` is absent it records every missing ancestor
  deepest-first, creates the chain, and in an outer `finally` removes exactly
  the recorded directories and asserts them gone; when the shared root already
  exists it creates and removes nothing.
- **Runner-up**: keep the precondition assertion that the shared root exists, or
  simply skip the mutant when the checkout lacks the ignored area.
- **Evidence**: the patch finding P001 recorded that the project verify passed
  in the primary checkout (where `.commandcode/worktrees/.browsers` exists) but
  failed in the clean verify sidecar `gsd-path-verify/project-verify`, which
  carries no `.commandcode` area (`.project/review/PATCH-FINDINGS.md`). T010's
  Log records 20 tests, 20 pass, 0 fail in both the primary checkout (shared
  root metadata snapshot equal before and after) and a tracked-files-only
  checkout (created chain gone afterwards), plus a scratch copy throwing
  mid-body leaving no created directory behind; the red proof and all pinned
  line numbers above `:904` are intact (`.project/tasks/T010-…md:180`,
  `.project/review/wave-8.cycle1.md`). The three staled records were re-derived
  by their own armed writers — `m044` 279911 → 279912 bytes sha256
  `a5316f8b…` → `27bdec3e…`, `m059` 59302 bytes sha256 `f4268df7…` →
  `242eeb2c…`, `m056` unchanged at 6568 bytes sha256 `698f005a…`
  (T010 Log).
- **Confidence**: high

## For the planner

- **Wave-1 blockers**: none remain. The risk the plan flagged — whether a
  headed persistent context over Playwright's bundled Chromium registers the
  service worker at all (`headless: true` waited 15 s and never got one;
  `headless: false` with `--disable-extensions-except` and `--load-extension`
  did) — was measured before anything was built on it: T001 landed the new
  project, the armed probe and `research/raw/m074-extension-probe.json`
  (`.project/tasks/T001-…md` Log; PLAN.md measured notes).
- **Walking skeleton**: T001 measured the loaded extension and published the
  probe record; T003 stated the limit constant and the scanner
  (`scripts/extension-playwright-limit.test.mjs`); T004 landed the profile guard
  and the guarded launch helper (`src/extension-context.ts`); T002 landed the
  pure assertion catalogue and the one Playwright proof run; T005 appended the
  four mutants that moved the three suites from 53 to 57 tests; T006 wrote the
  census and its record and T009 landed its `scripts/recordings.json` row; T007
  re-derived `m044-gate-shapes.json` and `m059-record-shapes.json`, and T008
  re-derived `m056-gate-stability.json` and ran the project verify; T010's
  patch wave repaired the junction mutant and re-derived the three records it
  staled.
- **Pitfalls → tasks**: `npm test` was red at the base head for one reason —
  two verdict-claims readers resolve the bound milestone's claims record and
  failed on missing `research/raw/m074-verdict-claims.json` — and the plan made
  that T006 rather than a hand edit. T008's first project verify was red on two
  defects, repaired in their declared owners rather than waived: the extension
  probe writer now derives the prose byte totals the recording check requires
  (`src/extension.spec.ts:725-742`), and
  `scripts/navigation-blocking.test.mjs:3430-3444` refuses a held-out mutant
  naming `## Held-out checks` when a plan's empty three-column table is
  overridden by its bullet mapping; the two affected records were then
  re-derived through their own armed writers (T008 Log; wave-7 review). The
  first ship attempt then blocked on P001: the junction mutant required the
  gitignored shared instance root to pre-exist, which the clean verify sidecar
  lacks, so T010 was cut as wave 8 patch mode. `extension/panel/index.html` is
  tracked build output no task owns; every task whose Verify rebuilds the panel
  restores it with `git checkout -- extension/panel/index.html` and says so in
  its Log instead of committing it, because this milestone changes no panel
  source.

## User rulings

- None: no user ruling is recorded in INTENT.md or STATE.md for this milestone.
  The build-repair cycles were routed by measured project-verify failures back
  through the plan rather than by an owner decision, and each pinned-suite touch
  was declared in the task that made it (`scripts/gate-integrity.test.mjs`
  carries the `SUITE_DIFF_REASONS` rows the tasks added).

## Still unknown

- The DevTools panel side is a stated limit, not a hidden gap. `chrome.devtools`
  measured `undefined` in the panel document opened as an ordinary tab, and no
  assertion, task or criterion drives the panel; the other side of that limit —
  that a `devtools://` panel target cannot be driven by Playwright — is accepted
  from `.project/ROADMAP.md:2545` rather than re-measured, because the roadmap's
  own scope forbids driving it (INTENT `## Open questions`). No
  `control-ai-browsers` instance and no Angular dev server were used, both
  scope-out. The `angular-ai:state` message is not re-emitted from a plain
  fixture page (`extension/agent-main.js` publishes it only in a real Angular
  app), so no assertion requires it there (INTENT C2/C3). Everything this
  milestone measured is settled: the probe record is 5246 bytes sha256
  `71bb73e2…` and re-derives byte-identically, the proof and three suites are
  green (1 Playwright test plus 19 + 18 + 20 `node:test` assertions, 57 tests
  across the three suites at T005), the census rules all 3 criteria and 10 edges
  with 29 test citations, and the project verify at
  `5c2533cd1768a53e9cf5dd3c83173f1784ee453c` passed in the verify sidecar with
  22 held-out suites / 85 tests passed and a clean worktree.
