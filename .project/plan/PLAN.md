# PLAN — M074 ds-playwright

Milestone: M074 — ds-playwright · Branch: gsd-path/M074 · Baseline: `main` at the binding commit fcce750

## Config

review_panel: off
finding_skeptics: off
max_review_cycles: 3

Project verify: `node scripts/ensure-sidecar-deps.mjs && npx nx run angular-ai-devtools:build-extension && npm run check && npm test`

Measured at this head before a task was sliced, and cited by the task that acts on it:

- The extension exists in git only as its committed panel entry. `git ls-files extension/panel`
  names exactly `extension/panel/index.html` and `extension/panel/favicon.ico`, while
  `.gitignore:33-35` ignores every other file of the 59-file bundle; `extension/panel/index.html:6`
  carries `<base href="/panel/"/>` and `:9`/`:12` name `styles.css`, `main.js` and eight
  `modulepreload` bundles that a fresh checkout does not carry until
  `npx nx run angular-ai-devtools:build-extension` runs (`apps/angular-ai-devtools/project.json:52-65`,
  `:78`, `:79`). So the run builds first and the bundle assertion is about every script and
  stylesheet the committed entry names answering 200 with a non-empty body from the extension
  origin (INTENT C1, E1).
- The extension id is a function of the checkout path: the first 16 bytes of SHA-256 over the
  extension folder's absolute path in UTF-16LE (`.commandcode/skills/control-ai-browsers/scripts/control.mjs:911-920`),
  so this checkout loads `mgkfgkdgobahfcgkdlokpoehblpbkfok` and a worktree loads another. The suite
  reads the id from the service worker's URL and never writes it as a literal (INTENT E4).
- The loaded extension needs a headed persistent context over Playwright's bundled Chromium.
  `@playwright/test` is installed at 1.64.1 (`package.json:40`), whose `browsers.json` names
  chromium revision 1248 (`%LOCALAPPDATA%\ms-playwright\chromium-1248` is present). Measured in
  this tree: `headless: true` waits 15 s for the service worker and never gets one; `headless: false`
  with `--disable-extensions-except=<dir>` and `--load-extension=<dir>` registers
  `chrome-extension://<id>/background.js`, its `manifest.json` answers 200 with version `0.3.0`,
  the panel at `chrome-extension://<id>/panel/index.html` reports `document.baseURI`
  `chrome-extension://<id>/panel/` and `fetch('main.js')` 200, a plain Node `http` page carrying
  `[ng-version="20.0.0"]` answers `angular-ai:state-request` with `{ ok: true }` plus a re-emitted
  `angular-detected` carrying version `20.0.0` and the ordinary tab's id, and a tab with no relay
  answers `{ ok: false, reason: 'angular-ai:state-request: no relay answered for tab <id>' }`
  (INTENT C3). No dev server, no Angular app and no `control-ai-browsers` instance is involved.
- The new Playwright project is a new directory, `apps/angular-ai-devtools-extension-e2e/`. The
  root `playwright.config.mts` serves `angular-ai-devtools:serve` at `http://localhost:4200`
  (`:14`) and carries four branded `channel:` projects (`:21,:25,:29,:33`) with no persistent
  context and no `--load-extension` (N1, N2); `apps/angular-ai-devtools-e2e/playwright.config.mts:25`
  is `nxE2EPreset` with chromium/firefox/webkit and a web server; `e2e/provenance.spec.ts` sits
  outside both testDirs. `nx.json:20-27` infers the `e2e` target through `@nx/playwright` 23.3.0
  for a project that carries a `playwright.config.mts`.
- The shared-profile guard already exists in this repository and is adopted, not reimplemented:
  `.commandcode/skills/control-ai-browsers/scripts/control.mjs:844` exports `accountState`;
  `:838-861` reads `account_info` and `sync.has_setup_completed`; `:864-881` treats an unreadable
  `Default/Preferences` as `readable: false`; `:884-905` refuses both with the message "an instance
  profile must never hold one" and the remedy delete-and-recreate. The shared roots are the
  registry's `profilesRoot: ".browsers"` (`.commandcode/skills/control-ai-browsers/instances.json:2`,
  `.gitignore:11`) and the shared artifact root `.commandcode/worktrees/` (`control.mjs:155-157`:
  profiles at `.browsers/<name>`, state at `tmp/control-ai-browsers`), while the throwaway root is
  the already-ignored `tmp/` (`.gitignore:17`). The CLI only runs under a main-module guard
  (`control.mjs:4317-4323`), so a suite may import `accountState` (INTENT C4, E8-E10).
- `npm test` is red at this head for one reason and it is this milestone's:
  `scripts/overlay-verdict-claims.test.mjs` and `scripts/guard-verdict-claims.test.mjs` resolve the
  bound milestone's claim list and fail on missing
  `research/raw/m074-verdict-claims.json`. Every milestone owes its own census, so T006 writes it.
- `npm run check` is red at this head too, at `gate:fix-record`: it examined 0 claim(s) in 0 task
  log(s) of `.project/tasks`; the task files and their landing Log lines are the fix.
- The build output is tracked at one path and ignored everywhere else.
  `extension/panel/index.html` is rewritten by `build-extension`; every task whose Verify rebuilds
  the panel (T001, T002, T008) declares it, restores it with `git checkout -- extension/panel/index.html`
  after the build reproduces the committed bytes, and says so in its Log; it is not committed as a
  product change because this milestone changes no panel source.
- `research/raw/m059-record-shapes.json` counts the `scripts/*.mjs` suites and `research/raw/*.json`
  records this tree carries and cites lines of `research/raw/m044-gate-shapes.json`, so both records
  are re-derived in T007 (m044 first, m059 after); `research/raw/m056-gate-stability.json` pins
  head-shaped facts and is re-derived last in T008, after every suite-changing task (N7).

## Waves

## Wave 1 — T001: Measure the loaded extension in Playwright and publish the probe record

Goal: The new Playwright project exists and a real loaded-browser run measures what the built
extension reports over `chrome-extension://<id>/` — service worker URL, manifest status and version,
the committed panel entry's named scripts and styles, `document.baseURI`, `main.js` resolution, the
relay reply, the re-emitted detection and the absence refusal — and publishes one normalized record
under `research/raw/` by its own armed writer, with the panel built first and its tracked entry
restored. If this measurement cannot load the extension headed over bundled Chromium, every later
task's premise changes.
Review depth: full

## Wave 2 — T003: State the DevTools-panel limit once and scan the new project for it

Goal: SC2 lands as one coherent slice: one named constant carrying the DevTools-panel limit with
each restricted token once, and a `node:test` scanner under `scripts/` that reads every file of the
new Playwright project and requires both tokens to occur exactly once each inside that constant by
its identifier and zero times elsewhere, refusing an empty or missing search space by name.
Review depth: full

## Wave 3 — T004: Give each run its own throwaway profile and refuse a shared profile before launch

Goal: SC3 lands as one coherent slice: a per-run unique profile directory under the ignored `tmp/`
root removed when the run ends, the guarded launch helper that refuses a profile inside the shared
instance root or an instance state directory or whose `Default/Preferences` records an account or a
completed sync or is unreadable (judged through `accountState` from `control.mjs:844`) before any
launch, and the guard suite that proves each refusal leaves the launch call at zero.
Review depth: full

## Wave 4 — T002: Prove the four extension facts in one Playwright run

Goal: The walking skeleton and the surface this milestone delivers: the proof run loads the built
extension in a headed persistent context over bundled Chromium, asserts extension load, panel bundle
presence, `baseHref` resolution and the relay path from an ordinary tab, each with its own assertion
and a completeness gate naming any assertion dropped (SC1, edges E1-E5).
Review depth: full

## Wave 5 — T005: Add the mutants that prove each criterion's check bites

Goal: Each criterion's stated mutant reddens by name — an assertion dropped from the SC1 report,
a `devtools://` navigation, a `chrome.devtools` call or a panel-claiming title added to the new
project, a constant moved or an empty search space (SC2), and a run pointed at `.browsers/` or a
profile holding an account, a completed sync or unreadable `Preferences` refusing before the
launch call (SC3) — with every mutation applied to in-memory or temporary copies, never to the tree.
Review depth: full

## Wave 6 — T006: Write this milestone's verdict-claims census and its record, T009: Land this milestone's recordings manifest row and prove the manifest

Goal: `scripts/m074-verdict-claims.test.mjs` rules one claim per criterion and one row per edge of
the intent's own table with every citation re-resolved on every run, writes
`research/raw/m074-verdict-claims.json` only under `M074_CAPTURE=1`, gets its `SUITE_DIFF_REASONS`
row, and names M074 in the two suites that enumerate claim lists — the record `npm test` is red for
at this head (T006); then its `scripts/recordings.json` row lands and `scripts/recordings-manifest.test.mjs`
proves the manifest on all four sides (T009), kept in a separate task so neither exceeds the
authored-artefact ceiling.
Review depth: full

## Wave 7 — T007: Re-derive the gate-shape and record-shape records the milestone stales, T008: Re-derive the stability record and run the project verify

Goal: The two records the milestone's suites and files staled are re-derived by their own armed
commands in dependency order (T007: `m044-gate-shapes.json`, then `m059-record-shapes.json`), and
the last task re-derives `m056-gate-stability.json` after its own Log is written and runs the
project verify to exit 0 at the head where every record it reads is current (T008).
Review depth: full

## Wave 8 — T010: Make the junction mutant create the shared root it points at and remove only what it created

Goal: P001 from the patch finding set at the reviewed head `2c8b725b` is repaired: the SC3 junction
mutant in `scripts/extension-profile-guard.test.mjs` no longer requires the ignored shared instance
root `.commandcode/worktrees/.browsers` to pre-exist in the checkout — it creates the directory its
junction points at when the tree lacks it and removes exactly the directories it created, so the suite
is green in the primary checkout and in a clean verify sidecar with the mutant's red proof intact; the
records the edit and the task's own Log stale are re-derived through their own armed writers at the
head that ships.
Review depth: full

## Surface contract

### extension — T002

Criteria: SC1

Entry: `npx nx run angular-ai-devtools:build-extension` followed by
`npx playwright test --config apps/angular-ai-devtools-extension-e2e/playwright.config.mts apps/angular-ai-devtools-extension-e2e/src/extension-proof.spec.ts`,
which launches a headed persistent context over Playwright's bundled Chromium with
`--disable-extensions-except=<repo>/extension` and `--load-extension=<repo>/extension` — the
extension as a browser loads it, never the dev server at `http://localhost:4200`.

States: loaded — the service worker URL is `chrome-extension://<id>/background.js`, the manifest
fetch is 200 and its version reads `0.3.0`; panel-present — every script and stylesheet the
committed `extension/panel/index.html` names answers 200 with a non-empty body from the extension
origin, and a missing or stale bundle reddens on the URL it could not fetch; base-resolved — the
panel document at `chrome-extension://<id>/panel/index.html` reports `document.baseURI`
`chrome-extension://<id>/panel/`, resolves `main.js` to `chrome-extension://<id>/panel/main.js` and
fetches it 200 from a path inside `/panel/`, while a `file://` load reddens naming the resolved URL
and the base it came from; relay-answered — an extension page queries `chrome.tabs.query` for the
ordinary tab's id, the background answers `{ ok: true }` and re-emits `angular-detected` carrying
that tab's id and the `[ng-version]` value `20.0.0`; relay-absent — the same request naming a tab
with no relay answers `{ ok: false, reason: 'angular-ai:state-request: no relay answered for tab N' }`.
No state and no assertion claims the DevTools panel is driven: the one limit constant names that
limit and nothing else states it.

Walkthrough:
1. Run the build and the proof spec. Observe the four facts each assert separately and the
   completeness gate report every required assertion id present with its evidence.
2. Delete the ignored `extension/panel/main.js` (or point the run at a stale bundle) and run the
   proof spec again: the panel bundle assertion reddens naming `chrome-extension://<id>/panel/main.js`
   and the 200 it did not get.
3. Open the panel through a `file://` path in a mutant copy: the baseHref assertion reddens naming
   the `file:///.../panel/main.js` it resolved and the base it came from.
4. Point the relay assertion at the panel's own tab id (an extension page with no relay): the absent
   assertion reddens naming the `no relay answered for tab N` refusal instead of passing on `{ ok: true }`.
5. Read `apps/angular-ai-devtools-extension-e2e/src/devtools-limit.ts`: the limit appears in one
   named constant, and `node --test scripts/extension-playwright-limit.test.mjs` reports zero
   occurrences of both restricted tokens outside it across every file of the project.

## Intent coverage

| Criterion | Task | Acceptance |
| --- | --- | --- |
| SC1 | T002 | AC1 |
| SC2 | T003 | AC1 |
| SC3 | T004 | AC1 |

## Held-out checks

No edge is held out: every edge E1-E10 in `INTENT.md` carries the disposition `criterion SC1`,
`criterion SC2` or `criterion SC3`, so each is proved by the suite of the task that owns the
criterion and states the edge in its acceptance criteria. `lars-gsd plan-lint` refuses a held-out
table row for an edge that is not held out, so the three-column table below carries its header and
no data row, and the ten rows beneath it are the edge -> task -> suite mapping in the bullet form
`scripts/verdict-claims-intent.mjs` reads as a plan's held-out mapping (one row per edge, the task
that holds it and the suite its Verify runs):

| Edge | Task | Test |
| --- | --- | --- |
- E1 → T002 → `apps/angular-ai-devtools-extension-e2e/src/extension-proof.spec.ts`
- E2 → T002 → `apps/angular-ai-devtools-extension-e2e/src/extension-proof.spec.ts`
- E3 → T002 → `apps/angular-ai-devtools-extension-e2e/src/extension-proof.spec.ts`
- E4 → T002 → `apps/angular-ai-devtools-extension-e2e/src/extension-proof.spec.ts`
- E5 → T002 → `apps/angular-ai-devtools-extension-e2e/src/extension-proof.spec.ts`
- E6 → T003 → `scripts/extension-playwright-limit.test.mjs`
- E7 → T003 → `scripts/extension-playwright-limit.test.mjs`
- E8 → T004 → `scripts/extension-profile-guard.test.mjs`
- E9 → T004 → `scripts/extension-profile-guard.test.mjs`
- E10 → T004 → `scripts/extension-profile-guard.test.mjs`

## Dependency notes

- T001 before T003 and T004: T001 creates the project directory, its `playwright.config.mts` and its
  first spec, and publishes the measurement record. T003's scanner enumerates every file of that
  project directory and T004's guard is wired into the spec T001 creates; neither has a project to
  scan or a spec to wire before T001 lands. A reviewer sees T001's diff creating the directory and
  T003/T004 reading or editing files inside it.
- T001 before T002: T002's proof spec launches through the profile and persistent-context contract
  T004 lands, reads the limit constant T003 lands, and inherits T001's project skeleton and measured
  record. A reviewer sees the same project directory in all four diffs, with T002's spec importing
  `DEVTOOLS_PANEL_LIMIT` and the context helper.
- T003 and T004 before T002: T003 defines the one named constant T002 attaches to the proof run and
  T004 defines the guarded launch helper and profile lifecycle T002 calls; both are imported by
  T002's own files. A reviewer sees the imports resolve to the files T003 and T004 landed.
- T002, T003, T004 before T005: T005's mutants drop an assertion id from T002's report, add
  restricted tokens to T003's search space and point T004's launch helper at a forbidden profile;
  each mutant edits a suite or calls a symbol those tasks land, so none can exist before they do.
- T005 before T006: the census cites the tests that prove each criterion and each edge, including
  the mutant tests T005 adds to the three suites, and pins each cited suite's declaration count; a
  census written earlier would cite test lines T005 moves and pin counts its own additions move.
- T006 before T009: T006 adds the census suite, record and `SUITE_DIFF_REASONS` row and moves
  `scripts/tutor-answer.test.mjs` and `scripts/tutor-signals-shapes.test.mjs`; T009 adds that
  record's `scripts/recordings.json` row and proves the manifest, which it can only do once the
  suite and record exist. A reviewer sees T006's record's basename and arm named literally in the
  suite T009's manifest test reads.
- T009 before T007: T009 edits `scripts/recordings.json` and re-derives `m059-record-shapes.json`
  at its head; `m044-gate-shapes.json` derives the suite diff against `d94502d1` and
  `m059-record-shapes.json` counts the new suites and records and cites lines of the M044 record, so
  both are re-derived after T009 has landed its row and its head.
- T007 before T008: `m059-record-shapes.json` is re-derived after `m044-gate-shapes.json` because it
  cites lines of that record, and `m056-gate-stability.json` records the gate stages that read both;
  re-deriving the stability record before the shape records are current would pin stale counts.
- T008 last: it writes its Log first, re-derives `m056-gate-stability.json` after every
  suite-changing task (N7: the project verify is the last task), declares the claims record the
  verify's `npm test` reads, and runs the project verify at the head where every record is current.
  A reviewer sees its Verify's project verify line execute after the two armed captures.

## Log

- pending — sliced by the planner at M074's plan gate
- 2026-12-15 — patch wave 8 appended from the P001 patch finding (source `.project/review/final-gap-1.md`, risk: the project Verify) at the reviewed head `2c8b725b0f538a847cf8e91b154a37f83d9c394f`; waves 1-7 and every existing task are unchanged
