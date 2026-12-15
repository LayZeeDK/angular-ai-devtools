---
id: T001
title: Measure the loaded extension in Playwright and publish the probe record
wave: 1
status: done
deps: []
agent: build_T001
base: e9f3b5a42d3154ba958d5f5ef8714844fd76c941
worktree: null
task_branch: null
files:
  - apps/angular-ai-devtools-extension-e2e/playwright.config.mts
  - apps/angular-ai-devtools-extension-e2e/project.json
  - apps/angular-ai-devtools-extension-e2e/src/extension.spec.ts
  - apps/angular-ai-devtools/src/app/answer-block.component.spec.ts
  - apps/angular-ai-devtools/src/app/explainer-answer-record.spec.ts
  - apps/angular-ai-devtools/src/app/harness-loader-measure.spec.ts
  - apps/angular-ai-devtools/src/app/panel-demo.spec.ts
  - extension/panel/index.html
  - research/raw/m059-record-shapes.json
  - research/raw/m070-answer-blocks.json
  - research/raw/m074-extension-probe.json
  - scripts/answer-block.test.mjs
  - scripts/answer-record-shape.test.mjs
  - scripts/chunk-failure-claims.test.mjs
  - scripts/copy-check.test.mjs
  - scripts/ds-tokens.test.mjs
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
  - scripts/navigation-blocking.test.mjs
  - scripts/outlet-record-shapes.test.mjs
  - scripts/outlet-verdict-claims.test.mjs
  - scripts/recordings-manifest.test.mjs
  - scripts/recordings.json
  - scripts/teardown-leak-shapes.test.mjs
  - scripts/teardown-leak.test.mjs
  - scripts/token-baseline.test.mjs
  - scripts/tutor-answer.test.mjs
  - scripts/tutor-record-shapes.test.mjs
  - scripts/tutor-signals-shapes.test.mjs
---

# T001 — Measure the loaded extension in Playwright and publish the probe record

## Context

Nothing in this repository loads the built extension in a real browser through Playwright. The root
`playwright.config.mts:14` serves `angular-ai-devtools:serve` at `http://localhost:4200` and its four
projects at `:21,:25,:29,:33` are branded `channel:` launches with no persistent context and no
`--load-extension`; `apps/angular-ai-devtools-e2e/playwright.config.mts:25` is `nxE2EPreset` with
chromium/firefox/webkit and its own dev server; `e2e/provenance.spec.ts` is an orphan duplicate
outside both testDirs. The new project therefore lives in its own directory,
`apps/angular-ai-devtools-extension-e2e/`, with `project.json` and `playwright.config.mts` at its
root, and `nx.json:20-27` infers the `e2e` target through the Nx Playwright plugin 23.3.0 once that
config exists (the same empty-targets shape as `apps/angular-ai-devtools-e2e/project.json`).

The extension is built output over a committed entry. `git ls-files extension/panel` prints only
`favicon.ico` and `index.html`; `.gitignore:33-35` ignores the other 59 files, and the committed
`extension/panel/index.html:6,9,12` carries `<base href="/panel/"/>` and names `styles.css`, `main.js`
and eight modulepreload bundles that a fresh checkout does not have until
`npx nx run angular-ai-devtools:build-extension` runs (`apps/angular-ai-devtools/project.json:52-65`,
`:78`, `:79`). So the run builds first, and the measurement reads what the extension answers from
the `chrome-extension://<id>/` origin rather than reading a config or the dev server.

The load is measured in this tree with the installed Playwright test package 1.64.1 (`package.json:40`,
`browsers.json` chromium revision 1248 present locally): a headed persistent context
(`headless: false`) over Playwright's bundled Chromium with `--disable-extensions-except=<dir>` and
`--load-extension=<dir>` registers a service worker at
`chrome-extension://<id>/background.js`, answers its `manifest.json` 200 with version `0.3.0`
(`extension/manifest.json:4`), and loads the panel document at
`chrome-extension://<id>/panel/index.html` with `document.baseURI` `chrome-extension://<id>/panel/`.
`headless: true` waits for the service worker and never gets one. The id is derived from the
checkout path (`control.mjs:911-920`), so it is read from the service worker's URL and never
written as a literal. The background relay (`extension/background.js:21,42,47,51-53,61,70-84`) and
the content-script relay (`extension/relay.js:66-71,96-106`) answer an ordinary `http://127.0.0.1`
tab carrying `[ng-version="20.0.0"]` with `{ ok: true }` plus a re-emitted `angular-detected`, and
refuse a tab with no relay by name (`extension/background.js:61`).

This task is the measurement hinge: it creates the project, proves the loaded-browser observation in
one run, and publishes `research/raw/m074-extension-probe.json` only behind its own arm
(`M074_CAPTURE=1`, N3). Every fact a later task cites from the loaded browser is in that record.

## Approach

- Create `apps/angular-ai-devtools-extension-e2e/project.json` (nx application metadata, empty
  `targets` so the plugin infers `e2e`, `implicitDependencies: ["angular-ai-devtools"]`) and
  `playwright.config.mts`: `testDir: './src'`, `fullyParallel: false`, `workers: 1`, one project
  named `extension-chromium` with no `channel:`, no `webServer`, no browser preset beyond bundled
  Chromium, `reporter: [['list']]`, and an `outputDir` under the OS temp directory so no run artifact
  lands in the repository. The config must never spawn the dev server (N2) and never name a branded
  channel or a `control-ai-browsers` instance (N1).
- Write `apps/angular-ai-devtools-extension-e2e/src/extension.spec.ts` as the probe. It launches Chromium through
  `chromium.launchPersistentContext(profileDir, { headless: false, args: ['--disable-extensions-except=' + extensionDir, '--load-extension=' + extensionDir] })`,
  where the extension directory is resolved from the repository root (`extension/`) and `profileDir`
  is a fresh directory created under the git-ignored `tmp/` root (`.gitignore:17`), removed in a
  `finally` block with an EPERM retry (Windows teardown). T004 replaces this local launch and
  profile lifecycle with the guarded helper; keep the probe's launch confined to one helper call site
  so that change is a single edit.
- Wait for the service worker with `context.waitForEvent('serviceworker')` and a deadline (never a
  fixed sleep, E5); read its URL, assert it matches `chrome-extension://<a-p id>/background.js`, and
  take the id from the URL — never a literal.
- From the service worker or an extension page, fetch `manifest.json` through
  `chrome.runtime.getURL('manifest.json')` and record status and `version`. Record the panel
  document facts from the panel opened at `chrome-extension://<id>/panel/index.html`: `baseURI`,
  `new URL('main.js', document.baseURI).href`, the fetch status and decoded byte count of `main.js`
  and `styles.css`, and each script/stylesheet the committed `extension/panel/index.html` names
  (parse `<link rel="stylesheet" href=…>`, `<link rel="modulepreload" href=…>` and `<script src=…>`:
  the stylesheet, `main.js` and the eight modulepreloads) fetched from the extension origin with
  status and non-empty body.
- Serve one ordinary tab from a plain Node `http` server bound to `127.0.0.1:0` whose body carries
  `[ng-version="20.0.0"]` — no Angular app and no dev server. From the panel extension page call
  `chrome.tabs.query({})` to obtain the ordinary tab's id by URL, register a
  `chrome.runtime.onMessage` listener, send `{ type: 'angular-ai:state-request', tabId }` (the
  shape `apps/angular-ai-devtools/src/app/extension-message.service.ts:186` sends), and await both
  the reply and the re-emitted `angular-detected`. Wait for the relay latch by listening for the
  `angular-detected` observable with a deadline rather than sleeping. Repeat the same request naming
  a tab with no relay (the panel's own extension-page tab, from `chrome.tabs.getCurrent()`, or a
  tab whose URL is outside content-script matches) and record the named refusal
  `angular-ai:state-request: no relay answered for tab <id>`. Do not assert an `angular-ai:state`
  re-emission from a plain fixture page (INTENT C3).
- Normalize what the record stores so it is checkout-independent: replace the extension id with
  `<id>`, the ordinary/panel tab ids with `<tabId>`/`<panelTabId>`, and the local server port with
  `<port>`. The record carries `capture.command` naming the armed spec command
  (`M074_CAPTURE=1 npx playwright test --config apps/angular-ai-devtools-extension-e2e/playwright.config.mts apps/angular-ai-devtools-extension-e2e/src/extension.spec.ts`),
  `capture.check` as its unarmed form, `capture.head` from `git rev-parse HEAD`, and a `capture.reading`
  that states the record is read back and that its head is held to `capture.head` rather than HEAD.
  The armed run (`M074_CAPTURE=1`) writes only when a value moved; a second armed run moves no byte
  and an unarmed run writes nothing and asserts the live normalized observations equal the record.
  No other path writes this record (N3).
- Add the record's row to `scripts/recordings.json` (`recording`, `suite` = the spec path, `arm` =
  `M074_CAPTURE=1`) and the spec's `SUITE_DIFF_REASONS` row to `scripts/gate-integrity.test.mjs`
  in this task (N7). Keep `chrome.devtools` and `devtools://` out of every file of the new project
  from the start: T003's scanner requires zero occurrences of both outside its single constant.
- The pinned-file closure this task's edits imply also declares `scripts/teardown-leak-shapes.test.mjs`
  and the M070 answer-record writer, so plan-files requires `research/raw/m059-record-shapes.json`
  and `research/raw/m070-answer-blocks.json` beside them. `m070-answer-blocks.json` is pinned by
  its own reading ("held to capture.head rather than HEAD") and is not re-captured; `m059-record-shapes.json`
  is tracked-head and is re-derived at this head by its own armed command
  (`M059_CAPTURE=1 node --experimental-strip-types --test scripts/teardown-leak-shapes.test.mjs`)
  so its counts include the new `research/raw/` record and its `capture.head` is this landing's head.
  Never hand-edit either record (N3).
- Build output reality: the Verify rebuilds the panel with
  `npx nx run angular-ai-devtools:build-extension`. `extension/panel/index.html` is tracked build
  output that no task owns; restore it with `git checkout -- extension/panel/index.html` after the
  build (the build reproduces the committed bytes because no panel source changes), declare it in
  `files:` and say so in this task's Log. Do not commit it unless a genuine product change appears,
  which this milestone has none.

## Interface contract

None

## Intent coverage

- None

## Acceptance criteria

1. The new Playwright project exists at `apps/angular-ai-devtools-extension-e2e/` with `project.json`,
   a `playwright.config.mts` whose `testDir` is `./src` and whose one project uses bundled Chromium
   with no `channel:`, no `webServer`, `workers: 1`, and an OS-temp `outputDir`, and
   `apps/angular-ai-devtools-extension-e2e/src/extension.spec.ts` launches a headed persistent context with
   `--disable-extensions-except=<extension dir>` and `--load-extension=<extension dir>` and creates
   its profile under the ignored `tmp/` root, removing it in `finally` with an EPERM retry.
2. The probe run asserts and records what the loaded extension answers: the service worker URL
   matches `chrome-extension://<id>/background.js` with the id read from that URL and never hardcoded
   (E4); `manifest.json` answers 200 carrying version `0.3.0`; the panel document at
   `chrome-extension://<id>/panel/index.html` reports `document.baseURI`
   `chrome-extension://<id>/panel/` and resolves `main.js` to `chrome-extension://<id>/panel/main.js`;
   every script and stylesheet named by the committed `extension/panel/index.html` answers 200 with a
   non-empty body from the extension origin; and the relay answers the ordinary tab's
   `angular-ai:state-request` with `{ ok: true }` plus a re-emitted `angular-detected` carrying that
   tab's id and version `20.0.0`, while a tab with no relay answers
   `{ ok: false, reason: 'angular-ai:state-request: no relay answered for tab <id>' }`.
3. The observation waits on observables with deadlines — the service-worker event, the panel load,
   the relay's re-emitted message — and never a fixed sleep (E5); the record normalizes the extension
   id, tab ids and local port to placeholders so the same bytes hold in any checkout.
4. `research/raw/m074-extension-probe.json` is written only by its armed `M074_CAPTURE=1` run: a
   second armed run moves no byte, the default run reads it, asserts the live normalized observations
   equal it, and writes nothing. The record carries `capture.command`, `capture.check`,
   `capture.head` and `capture.reading`; it is a row of `scripts/recordings.json` whose `suite` and
   `arm` agree with its own capture, and `scripts/gate-integrity.test.mjs` carries a
   `SUITE_DIFF_REASONS` row for the new spec in this task.
5. The Verify rebuilds the panel with `npx nx run angular-ai-devtools:build-extension`, runs the
   armed probe, restores `extension/panel/index.html` with `git checkout -- extension/panel/index.html`
   (the build reproduces the committed bytes; the file is not committed), runs `npm run check`, and
   runs `npx prettier --check` on every touched file; the Log states that restore decision, records
   the measured normalized readings (service-worker URL pattern, manifest status/version, named
   entry asset count and their 200s, baseURI, resolved `main.js` URL, relay reply/re-emission/refusal)
   and names the exact command that wrote the record.
6. No panel source under `apps/angular-ai-devtools/src` and no extension script is changed, no
   dependency is installed, and no file of the new project contains `chrome.devtools` or `devtools://`.
7. Because the pinned-file closure brings `scripts/teardown-leak-shapes.test.mjs` and
   `apps/angular-ai-devtools/src/app/explainer-answer-record.spec.ts` into this task's files,
   `research/raw/m059-record-shapes.json` is re-derived at this head by its armed command and its
   `capture.head` is this landing's head, while `research/raw/m070-answer-blocks.json` is declared and
   left un-captured because its own reading pins its head; neither record is hand-edited (N3).

## Verify

```bash
node scripts/ensure-sidecar-deps.mjs && M059_CAPTURE=1 node --experimental-strip-types --test scripts/teardown-leak-shapes.test.mjs && npx nx run angular-ai-devtools:build-extension && M074_CAPTURE=1 npx playwright test apps/angular-ai-devtools-extension-e2e/src/extension.spec.ts --config apps/angular-ai-devtools-extension-e2e/playwright.config.mts && git checkout -- extension/panel/index.html && npm run check && npx prettier --check apps/angular-ai-devtools-extension-e2e/project.json apps/angular-ai-devtools-extension-e2e/playwright.config.mts apps/angular-ai-devtools-extension-e2e/src/extension.spec.ts scripts/recordings.json scripts/gate-integrity.test.mjs
```

Heavy: yes

## Log

- pending — sliced by the planner at M074's plan gate. This Log is written before the armed probe run and states whether `extension/panel/index.html` was restored with `git checkout -- extension/panel/index.html` or committed, with the reason.
- 2026-12-15 — build — T001 measured the loaded extension in Playwright and published `research/raw/m074-extension-probe.json` (4813 bytes, sha256 `fe431b0769c5cd44b695af38edc76705f832a50b3e1be032a9696101790a6d68`) only through its armed writer, the exact command `M074_CAPTURE=1 npx playwright test --config apps/angular-ai-devtools-extension-e2e/playwright.config.mts apps/angular-ai-devtools-extension-e2e/src/extension.spec.ts`; the normalized readings are the service-worker URL pattern `chrome-extension://<id>/background.js` with the id read from that URL and never pinned, manifest `200` with version `0.3.0`, `extension/panel/index.html` naming 10 assets (styles.css, main.js and eight modulepreloads) every one answering `200` with a non-empty body and main.js decoded at 160694 bytes, `document.baseURI` `chrome-extension://<id>/panel/`, resolved `main.js` URL `chrome-extension://<id>/panel/main.js`, the ordinary tab answered `{ ok: true }` with re-emitted `{ type: 'angular-detected', version: '20.0.0', tabId: '<tabId>' }`, and the panel tab answering `{ ok: false, reason: 'angular-ai:state-request: no relay answered for tab <panelTabId>' }`. The build ran with `npx nx run angular-ai-devtools:build-extension`; `extension/panel/index.html` was restored with `git checkout -- extension/panel/index.html` and is not committed, because the build reproduces the committed bytes and this milestone changes no panel source. `research/raw/m059-record-shapes.json` was re-derived at this head by `M059_CAPTURE=1 node --experimental-strip-types --test scripts/teardown-leak-shapes.test.mjs` (179 research/raw records counted, head `e15ab63695b4d7fbce5f6dcf92b9b383dc8ca420`); `research/raw/m070-answer-blocks.json` was declared and left un-captured because its own reading pins its head. The manifest row lives in `scripts/recordings.json` and the suite-diff row in `scripts/gate-integrity.test.mjs`, with the new project files `apps/angular-ai-devtools-extension-e2e/project.json`, `apps/angular-ai-devtools-extension-e2e/playwright.config.mts` and `apps/angular-ai-devtools-extension-e2e/src/extension.spec.ts`.
- Landed paths: `apps/angular-ai-devtools-extension-e2e/playwright.config.mts`, `apps/angular-ai-devtools-extension-e2e/project.json`, `apps/angular-ai-devtools-extension-e2e/src/extension.spec.ts`, `apps/angular-ai-devtools/src/app/answer-block.component.spec.ts`, `apps/angular-ai-devtools/src/app/explainer-answer-record.spec.ts`, `apps/angular-ai-devtools/src/app/harness-loader-measure.spec.ts`, `apps/angular-ai-devtools/src/app/panel-demo.spec.ts`, `extension/panel/index.html`, `research/raw/m059-record-shapes.json`, `research/raw/m070-answer-blocks.json`, `research/raw/m074-extension-probe.json`, `scripts/answer-block.test.mjs`, `scripts/answer-record-shape.test.mjs`, `scripts/chunk-failure-claims.test.mjs`, `scripts/copy-check.test.mjs`, `scripts/ds-tokens.test.mjs`, `scripts/gate-integrity-default-tasks.test.mjs`, `scripts/gate-integrity.test.mjs`, `scripts/guard-record-shapes.test.mjs`, `scripts/guard-verdict-claims.test.mjs`, `scripts/head-record.test.mjs`, `scripts/m067-verdict-claims.test.mjs`, `scripts/m068-verdict-claims.test.mjs`, `scripts/m069-verdict-claims.test.mjs`, `scripts/m072-verdict-claims.test.mjs`, `scripts/m073-verdict-claims.test.mjs`, `scripts/navigation-blocking.test.mjs`, `scripts/outlet-record-shapes.test.mjs`, `scripts/outlet-verdict-claims.test.mjs`, `scripts/recordings-manifest.test.mjs`, `scripts/recordings.json`, `scripts/teardown-leak-shapes.test.mjs`, `scripts/teardown-leak.test.mjs`, `scripts/token-baseline.test.mjs`, `scripts/tutor-answer.test.mjs`, `scripts/tutor-record-shapes.test.mjs`, `scripts/tutor-signals-shapes.test.mjs` — each is read from this tree, ready.
