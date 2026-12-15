# INTENT — M074 ds-playwright

Lane: standard · Milestone: ds-playwright (M074) · Branch: gsd-path/M074
Review panel: off
Finding skeptics: off
Surfaces: extension

## Goal

Playwright proves what a browser outside DevTools can prove about this
extension: that it loads, that the panel bundle and its `baseHref` resolve,
and that the background relay answers an ordinary tab. The milestone adds a
Playwright project that loads the built unpacked extension in a throwaway,
git-ignored profile and asserts those four facts from outside DevTools, and it
records in the suite the one thing such a run cannot prove: the DevTools panel
itself, because `chrome.devtools` is undefined outside DevTools.

## Verification target

The extension as a browser loads it from `extension/`, over
`chrome-extension://<id>/`, in a persistent context launched by Playwright
with `--disable-extensions-except` and `--load-extension` on Playwright's
bundled Chromium. Nothing here is the dev server: `playwright.config.mts:14`
serves `angular-ai-devtools:serve` at `http://localhost:4200` with the root
base, where the panel's own route base reads `/` and not `/panel/`
(`apps/angular-ai-devtools/src/app/tool-registry/panel-environment.tool.ts:167-176`),
so a run against it proves nothing about `baseHref`.

The four facts were measured before this intent was written, at HEAD
`039ced4a` on `gsd-path/M074`, with `@playwright/test` 1.64.1 (installed;
`package.json:40`) on Chromium 156.0.8078.4 (`chromium-1248`, present in
`%LOCALAPPDATA%\ms-playwright`): the extension's service worker registered at
`chrome-extension://mgkfgkdgobahfcgkdlokpoehblpbkfok/background.js`, its
`manifest.json` answered 200 with `0.3.0`, the panel document at
`chrome-extension://mgkfgkdgobahfcgkdlokpoehblpbkfok/panel/index.html` loaded
with status 200, `document.baseURI` read
`chrome-extension://mgkfgkdgobahfcgkdlokpoehblpbkfok/panel/`, `fetch('main.js')`
answered 200 with 160,474 decoded bytes, `styles.css` answered 200, `app-root`
rendered 3 children, `typeof chrome.devtools` read `undefined` while
`typeof chrome.runtime` read `object`, and a request naming an ordinary
`http://127.0.0.1` tab (`angular-ai:state-request`, tab id 591090311) was
answered `{ ok: true }` and re-emitted as
`{ type: 'angular-detected', version: '20.0.0', tabId: 591090311 }` — while the
same request with no tab id was answered
`{ ok: false, reason: 'angular-ai:state-request: no inspected tab named' }`.

No `control-ai-browsers` instance is in the target and no DevTools panel is
either; both are scope-out. The limit is named in the suite's own words so a
green run is never read as a panel proof.

## Corrections

- C1 2026-12-14: measured first, and the built extension exists on disk but not
  in git — which decides what "panel bundle presence" can mean.
  `apps/angular-ai-devtools/project.json:52-59` declares `build-extension` with
  `outputs` `{workspaceRoot}/extension/panel` and `:62-65` sets `outputPath`
  `{ base: "extension/panel", browser: "" }`; `:79` sets `outputHashing: "none"`,
  so the entry keeps the fixed name `main.js`. On disk `extension/panel` holds 61
  files (888K): `index.html` (829 B), `main.js` (160,694 B), `styles.css`,
  `favicon.ico`, 55 `chunk-*.js`, `worker-*.js` and `prerendered-routes.json`.
  `git ls-files extension/panel` prints exactly two paths —
  `extension/panel/favicon.ico` and `extension/panel/index.html` — because
  `.gitignore:33-35` ignores `extension/panel/*` and un-ignores only those two;
  `git check-ignore -v extension/panel/index.html` exits 1 (not ignored). So the
  committed `index.html:12` names 8 `chunk-*.js` and `main.js` that a fresh
  checkout does not have until
  `npx nx run angular-ai-devtools:build-extension` runs. What it changed: the
  entry's "panel bundle presence" is an assertion about the scripts and
  stylesheet the committed entry names answering 200 from the extension origin
  (measured: `main.js` 200 with 160,474 decoded bytes, `styles.css` 200) — not an
  assertion that `index.html` exists — and the run builds first.
- C2 2026-12-14: measured, and it turns "`baseHref` resolves" from a config
  claim into a real fetch, and rules out `file://`. The config sets
  `"baseHref": "/panel/"` at `apps/angular-ai-devtools/project.json:78`; the
  built `extension/panel/index.html:6` carries `<base href="/panel/"/>` and every
  path the entry names is relative — `styles.css` at `:9`, `main.js` and the
  eight modulepreloads at `:12` — so nothing resolves on its own. Resolving them
  with Node's URL: from `chrome-extension://abcdefghijklmnop/panel/index.html`,
  `/panel/` gives `chrome-extension://abcdefghijklmnop/panel/` and `main.js` gives
  `chrome-extension://abcdefghijklmnop/panel/main.js`; from
  `file:///D:/repo/extension/panel/index.html`, `/panel/` gives `file:///D:/panel/`
  and `main.js` gives `file:///D:/panel/main.js`, which exists nowhere. The
  browser probe confirms the extension origin resolves: `document.baseURI`
  `chrome-extension://mgkfgkdgobahfcgkdlokpoehblpbkfok/panel/`, `new URL('main.js',
  document.baseURI)` that URL, `fetch('main.js')` 200. What it changed: the
  `baseHref` assertion is a fetch of the entry's scripts from the extension
  origin (never a `file://` load, never a read of `project.json`), and the
  surface of this milestone is `extension` — a browser with the extension loaded
  — not `panel`: the roadmap's own entry is `Surfaces: panel`
  (`.project/ROADMAP.md:2532`), which cannot be honoured because the panel
  itself is out of reach and the only person-visible surface this milestone
  delivers is the extension in an ordinary browser.
- C3 2026-12-14: measured, and "the background relay answers an ordinary tab"
  cannot be driven the way the panel sends it, and needs no Angular dev server.
  The background is the MV3 service worker `extension/background.js`
  (`extension/manifest.json:14-17`), whose listener at `:21` answers
  `angular-ai:state-request` at `:42` by forwarding
  `{ type: 'angular-ai:replay-request' }` through `chrome.tabs.sendMessage` to
  the named tab (`:51-53`), refusing by name when no tab is named (`:47`:
  `angular-ai:state-request: no inspected tab named`) and when no relay answers
  (`:61`: `angular-ai:state-request: no relay answered for tab ` + tabId), then
  re-emitting the relay's latch as `angular-ai:state` / `angular-detected` with
  the tab id (`:70-84`). The relay is the content script `extension/relay.js`
  (`extension/manifest.json:23-27`, `run_at: document_idle`), which answers
  `angular-ai:replay-request` from its latch at `extension/relay.js:66-71` and
  latches the version from `[ng-version]` at `:96-106`. The consumer is the
  panel's `ExtensionMessageService`, which sends the request with
  `tabId: this.inspectedTabId` (`apps/angular-ai-devtools/src/app/extension-message.service.ts:186`),
  a field read at `:156` from `chrome?.devtools?.inspectedWindow?.tabId` — and
  `chrome.devtools` measured `undefined` in the panel document as an ordinary
  tab, so the panel's own request carries no tab and meets the `:47` refusal
  (measured: `{ ok: false, reason: 'angular-ai:state-request: no inspected tab
  named' }`). What it changed: the suite obtains the ordinary tab's id with
  `chrome.tabs.query` from an extension page, sends the panel service's own
  message shape naming that id (measured `{ ok: true }` plus the re-emitted
  `angular-detected` carrying version `20.0.0` and tab id 591090311 from a plain
  Node `http` page carrying `[ng-version="20.0.0"]` — no `nx serve`, no Angular
  app), and asserts the reply **and** the re-emission, because a page with no
  `[ng-version]` latches nothing and the background still answers `{ ok: true }`
  with nothing re-emitted (`extension/background.js:70-84`); the named refusal
  for a tab with no relay is the suite's own absent case. `angular-ai:state` is
  not re-emitted from a plain fixture page (`extension/agent-main.js` publishes
  it only in a real Angular app), so no assertion may require it there.
- C4 2026-12-14: measured, and the guard for a shared profile already exists in
  this repository, so criterion 3 adopts it rather than inventing a second rule.
  `.commandcode/skills/control-ai-browsers/SKILL.md:319-321` states it: "`up`
  refuses a profile that holds an account or a completed sync setup, and
  doctor's `account` check fails on one; the fix is to delete the stopped profile
  and `up` again", with doctor's `account` check at `:176` ("the profile's
  `Default/Preferences` records no signed-in account (`account_info`) and no
  completed sync setup"). The code is
  `.commandcode/skills/control-ai-browsers/scripts/control.mjs:838-861`
  (`accountState`: `accounts` from `account_info`, `syncSetup` from
  `sync.has_setup_completed`, doc line `:839` "an instance profile must never
  hold it"), `:864-881` (`profileAccount`: a Preferences file that exists but
  does not parse reads `readable: false`, never "no account"), and `:884-905`
  (`refuseAccount`: refuses the unreadable file and the account alike, with the
  message "an instance profile must never hold one" and the remedy "Delete …
  (stopped) and \"up\" again"). The shared root is the registry's
  `profilesRoot: ".browsers"` (`.commandcode/skills/control-ai-browsers/instances.json:2`),
  explained at `SKILL.md:35-41` as profiles in the primary checkout's
  `.commandcode\worktrees\` that every checkout reaches. In this repository's
  `.gitignore` the two roots sit one line apart: `:11` `.browsers/` (shared) and
  `:17` `tmp/` (ignored scratch, already holding `:5` `tmp/control-ai-browsers/`).
  `accountState` is exported at `control.mjs:844` and the CLI only runs under a
  main-module guard (`:4317-4323`), so a suite may import it. What it changed:
  criterion 3's "a run that finds a shared browser profile refuses before
  driving" is two named refusals made before any launch — (a) a profile path
  that resolves inside the shared instance root `.browsers/` or an instance
  state directory, and (b) a profile whose `Default/Preferences` records an
  account entry or a completed sync setup, or cannot be read, read through
  `accountState` from `control.mjs:844` rather than re-implemented — and the
  throwaway profile lives under the already-ignored `tmp/` root, so no
  `.gitignore` change is needed for it.

## Success criteria

1. The run loads the built extension and proves, in one run, each of these with
   its own assertion: **extension load** — a persistent context over Playwright's
   bundled Chromium with `--load-extension` registers a service worker at
   `chrome-extension://<id>/background.js` and its `manifest.json` answers 200
   carrying the version `extension/manifest.json:4` declares (`0.3.0`);
   **panel bundle presence** — every script and stylesheet the committed
   `extension/panel/index.html` names (`styles.css` at `:9`, `main.js` and the
   eight modulepreloads at `:12`) answers 200 with a non-empty body from the
   extension origin; **`baseHref` resolution** — the panel document opened at
   `chrome-extension://<id>/panel/index.html` reports `document.baseURI`
   `chrome-extension://<id>/panel/`, resolves `main.js` to
   `chrome-extension://<id>/panel/main.js`, and fetches it 200 from that path, not
   from any path outside `/panel/`; **the relay path driven from an ordinary
   tab** — an extension page asks `chrome.tabs.query` for an ordinary tab's id,
   sends `angular-ai:state-request` naming that id, and the background answers
   `{ ok: true }` and re-emits `angular-detected` carrying that tab's id and the
   version the relay read from the page's `[ng-version]`, while the same request
   for a tab with no relay answers the named refusal. A mutant that drops any one
   assertion reddens naming the assertion it dropped.
2. The suite states the DevTools-panel limit as one named constant — that
   `chrome.devtools` is undefined outside DevTools, so the panel cannot be driven
   — and no assertion claims it: the search space is every file of the new
   Playwright project, the check is a `node:test` suite under `scripts/` (run by
   `npm test`, `package.json:15`) that reads each file and requires `chrome.devtools`
   and `devtools://` to occur exactly once each, inside that constant, and zero
   times in any test title, assertion, fixture or `evaluate` body, and the absent
   result is zero occurrences outside the constant with the constant present
   once. A mutant that adds a claim — a `devtools://` navigation, a
   `chrome.devtools` call, or a test title asserting the panel — reddens naming
   the limit constant, the file and the line that contradicted it.
3. The profile is throwaway and git-ignored, and a run that finds a shared
   browser profile refuses before driving: the profile is a directory created for
   this run under the ignored `tmp/` root (`.gitignore:17`) and removed when the
   run ends; before any browser launches, the run refuses with a message naming
   the path, the reason and the remedy for (a) a profile path that resolves inside
   the shared instance root `.browsers/` (`.gitignore:11`,
   `instances.json:2` `profilesRoot`) or an instance state directory, and (b) a
   profile whose `Default/Preferences` records an account entry or a completed
   sync setup, or cannot be read, judged by `accountState` from
   `.commandcode/skills/control-ai-browsers/scripts/control.mjs:844` rather than a
   second copy of the rule. A mutant that points the run at a `.browsers/` profile,
   or at a profile whose `Preferences` names an account or does not parse, reddens
   before the persistent context is launched, with no assertion driven.

## Edge coverage

| Edge | Criterion | Category | Disposition | Detail |
| --- | --- | --- | --- | --- |
| E1 | SC1 | boundary | criterion SC1 | The boundary is between the committed entry and the ignored bundle: `git ls-files extension/panel` names only `favicon.ico` and `index.html`, `.gitignore:33-35` ignores the other 59 files, and the committed `index.html:12` names 8 `chunk-*.js` and `main.js` a fresh checkout does not have until `build-extension` runs. SC1 asserts each named script answers 200, so a missing or stale bundle reddens on the URL it cannot fetch instead of passing on `index.html` being present. |
| E2 | SC1 | empty | criterion SC1 | A page with no `[ng-version]` latches nothing (`extension/relay.js:96-106`) and `extension/background.js:70-84` then answers `{ ok: true }` with nothing re-emitted, so `{ ok: true }` alone is satisfied by a tab that proved nothing. SC1 requires the re-emission too, and the empty case is its own assertion: a tab with no relay answers `{ ok: false, reason: 'angular-ai:state-request: no relay answered for tab N' }` (`extension/background.js:61`); the mutant that points the relay assertion at an extension page reddens naming that refusal. |
| E3 | SC1 | adjacency | criterion SC1 | `main.js` is a relative URL (`extension/panel/index.html:12`) that resolves only through `<base href="/panel/"/>` (`:6`): the same file loaded as `file:///D:/repo/extension/panel/index.html` resolves `main.js` to `file:///D:/panel/main.js` (measured with `new URL`), which exists nowhere. SC1 opens the panel at the `chrome-extension://` origin only; the mutant that loads the file path reddens naming the resolved URL and the base it came from. |
| E4 | SC1 | encoding | criterion SC1 | The extension id is the first 16 bytes of SHA-256 over the extension folder's absolute path in UTF-16LE (`.commandcode/skills/control-ai-browsers/scripts/control.mjs:911-920`), so a worktree checkout loads a different id; this checkout measured `mgkfgkdgobahfcgkdlokpoehblpbkfok`. SC1 reads the id from the service worker's URL and never hard-codes it; a pinned literal id reddens when the checkout path changes. |
| E5 | SC1 | ordering | criterion SC1 | The relay runs at `document_idle` (`extension/manifest.json:27`) and probes `[ng-version]` then observes mutations (`extension/relay.js:112-138`), so the latch lands after the page's load event and the window of time is not fixed. The suite polls the observable — the `angular-detected` message, or the named refusal — and never a fixed sleep, the rule `SKILL.md:216` already states for this repository's browser runs; a sleep that is too short reddens intermittently rather than proving anything. |
| E6 | SC2 | boundary | criterion SC2 | The boundary is between the one limit constant, allowed to write `chrome.devtools` and `devtools://`, and every other line of the project. The check excludes the constant by its identifier and not by a line number, so moving the constant opens no hole; the mutant that adds `chrome.devtools.panels.create` in a spec, a fixture or an `evaluate` body reddens naming the constant and the offending line. |
| E7 | SC2 | empty | criterion SC2 | A check over an empty search space must be an error, never a pass — the rule `scripts/held-out-corpus.mjs:15-17` states ("An empty corpus is an error, never a pass"). The mutant empties the project directory, or moves it, and the check reddens naming the directory it found nothing in rather than reporting agreement. |
| E8 | SC3 | adjacency | criterion SC3 | Two ignored roots sit one line apart in `.gitignore` and mean opposite things: `tmp/` at `:17` is throwaway scratch and `.browsers/` at `:11` is the shared instance profiles root (`instances.json:2`). The mutant points the profile at `.browsers/chrome-stable-nano` and the refusal names the shared root and the path it was handed. |
| E9 | SC3 | idempotency | criterion SC3 | A second run must not reuse the first run's profile: a run that finds a profile left by an earlier run refuses naming it, or creates its own fresh directory, and the run deletes its own profile at the end so nothing is left under `tmp/`. A run that silently reuses a directory with state is the leak `.project/ROADMAP.md:2554` names as this milestone's risk. |
| E10 | SC3 | concurrency | criterion SC3 | Two runs started together must not share one profile directory: each run creates its own directory for the run under `tmp/`, and a directory already in use refuses rather than being launched a second time. A fixed profile path shared by parallel Playwright workers is the failure this row rules out. |

## Prohibitions

| Prohibition | Criterion | Must not | Disposition | Detail |
| --- | --- | --- | --- | --- |
| N1 | SC1 | load the extension through a branded `channel:` launch or a `control-ai-browsers` instance | criterion SC1 | `playwright.config.mts:21,25,29,33` are branded `channel:` launches with no `--load-extension` and no persistent context, and branded Chrome ignores `--load-extension` (`SKILL.md:119`, `control.mjs:816-818`); using a `control-ai-browsers` instance is scope-out at `.project/ROADMAP.md:2546`. The measured load is Playwright's bundled Chromium 156.0.8078.4 with `--disable-extensions-except` and `--load-extension` in a persistent context. |
| N2 | SC1 | prove a claim from anything but a real run of the built extension — a dev server, a config read, or an assertion about `project.json` standing in for a fetch | criterion SC1 | `playwright.config.mts:14` serves the app at `http://localhost:4200` with the root base, where the panel reports route base `/` and not `/panel/` (`panel-environment.tool.ts:167-176`), so a run against the dev server proves nothing about `baseHref`. Every SC1 assertion is read from the browser the extension is loaded in: the service worker's URL, a 200 fetched from the extension origin, `document.baseURI`. |
| N3 | SC1 | let a record of the run be written by anything but its own armed writer | judgment | `scripts/recordings.json` holds 28 rows and each is produced by its own armed writer; M071's N2 ruled that a record "is written only by its own armed command" (`.project/archive/071-recordings-manifest-truth/intent/INTENT.md:61`). If this milestone records what the run observed, the record carries an `M074_CAPTURE=1` arm, is a row of `scripts/recordings.json`, and the unarmed run writes no byte. |
| N4 | SC2 | write `chrome.devtools` or `devtools://` anywhere in the project except the one limit constant, or state the limit in a second place | criterion SC2 | `chrome.devtools` measured `undefined` in the panel document opened as an ordinary tab; `scripts/verdict-claims-intent.mjs:24-26` states the rule for one declaration: "There is one place to read and one place to fix." A second copy of the sentence leaves the check green after the original changes. |
| N5 | SC3 | drive a profile that exists before the run, or a profile shared with another checkout or tool | criterion SC3 | The risk `.project/ROADMAP.md:2554` names: "A Playwright browser that signs into an account would leak it into the repository; the profile rule is the guard." `.gitignore:33-35` shows the hazard already present in this tree — the ignored `extension/panel/` keeps `index.html` and `favicon.ico` tracked by exception — so a profile is guarded only if it is never shared and never reused. |
| N6 | SC3 | leave the throwaway profile, its cookies or its `Preferences` behind after the run | judgment | The reviewer looks for the run's teardown removing its own directory and for nothing new left under `tmp/` or `.browsers/` after a run; the repository's rule for the shared instances is the same — "delete the stopped profile and `up` again" (`SKILL.md:319`). |
| N7 | SC1 | change a pinned suite without declaring it in the task that changes it, or land the project verify before the last suite-changing task | judgment | `AGENTS.md:302` pairs the rule with its enforcement: `lars-gsd plan-lint` refuses the plan because `pinned-file` is a blocker. Any suite this milestone adds or touches owes its row in `SUITE_DIFF_REASONS` (`scripts/gate-integrity.test.mjs:3594`) in the same task, and the project verify is the last task. |

## Constraints

- Nothing is installed. `@playwright/test` is `^1.37.0` at `package.json:40`,
  installed as 1.64.1, whose `browsers.json` names chromium revision 1248 and
  `%LOCALAPPDATA%\ms-playwright\chromium-1248\chrome-win64\chrome.exe` is
  present; the load measured with it. No `npm install` and no
  `npx playwright install` is in this milestone.
- The extension is built before the run with
  `npx nx run angular-ai-devtools:build-extension`
  (`apps/angular-ai-devtools/project.json:52`), never hand-written:
  `extension/panel/index.html` and `favicon.ico` are tracked while the other 59
  files are ignored (`.gitignore:33-35`), so the committed entry references a
  bundle only a build produces.
- No panel source under `apps/angular-ai-devtools/src` is changed, and the
  `build-extension` budget (`project.json:89-98`, initial 520kb warning / 1mb
  error) is not widened. A budget, tolerance or pin is never widened.
- `chrome.devtools` is undefined outside DevTools (measured), so no criterion,
  assertion or task drives the DevTools panel; `chrome.devtools.panels.create`
  at `extension/devtools.js:2` is the only panel entry and stays out of the
  suite, and no `devtools://` target is opened.
- The run uses its own throwaway profile under `tmp/` (`.gitignore:17`) and
  never a `control-ai-browsers` instance (`.project/ROADMAP.md:2546`) nor a
  profile under `.browsers/`; the refusal reads the profile through
  `accountState` (`.commandcode/skills/control-ai-browsers/scripts/control.mjs:844`)
  rather than a second copy of the rule.
- Any record this milestone writes is written by its own armed writer and
  declared as a row of `scripts/recordings.json`.
- Every pinned suite the change touches is declared in the task that changes it
  (`AGENTS.md:302`), and every suite added or changed owes its
  `SUITE_DIFF_REASONS` row (`scripts/gate-integrity.test.mjs:3594`) in the same
  task.
- The project verify is the last task, after the last landing that changes what
  a suite counts.
- Every task that edits a `.ts` or `.mts` carries `npm run check` in its Verify,
  and `npx prettier --check` runs on every touched file with the result pasted.

## Open questions

- none for research. The four questions the measurement could raise are
  answered in `## Corrections`: the build output is `extension/panel` with a
  committed entry over an ignored bundle (C1), `baseHref` resolves by a real
  fetch from the extension origin and from nowhere else (C2), the relay answers
  `angular-ai:state-request` through the background's replay route and needs no
  Angular dev server (C3), and the shared-profile guard is the repository's own
  `accountState`/`refuseAccount` rule (C4). What the entry asserts and this
  milestone does not verify is the other side of its limit: that a `devtools://`
  panel target cannot be driven by Playwright — the roadmap's reason for the
  veto (`.project/ROADMAP.md:2545`) is accepted, not re-measured, because the
  roadmap's own scope forbids driving it; `chrome.devtools` reading `undefined`
  in an ordinary tab is the measured half.
