---
id: T002
title: Prove extension load, the panel bundle, baseHref and the relay in one Playwright run
wave: 4
status: done
deps: [T001, T003, T004]
agent: build_T002
base: bc367c4ba21b1169431e534f8a0cd17285e2810c
worktree: null
task_branch: null
files:
  - apps/angular-ai-devtools-extension-e2e/src/extension-assertions.ts
  - apps/angular-ai-devtools-extension-e2e/src/extension-proof.spec.ts
  - apps/angular-ai-devtools/src/app/panel-demo.spec.ts
  - extension/panel/index.html
  - research/raw/m059-record-shapes.json
  - scripts/chunk-failure-claims.test.mjs
  - scripts/copy-check.test.mjs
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
  - scripts/navigation-blocking.test.mjs
  - scripts/outlet-record-shapes.test.mjs
  - scripts/outlet-verdict-claims.test.mjs
  - scripts/recordings-manifest.test.mjs
  - scripts/teardown-leak-shapes.test.mjs
  - scripts/teardown-leak.test.mjs
  - scripts/token-baseline.test.mjs
  - scripts/tutor-answer.test.mjs
  - scripts/tutor-record-shapes.test.mjs
  - scripts/tutor-signals-shapes.test.mjs
---

# T002 — Prove extension load, the panel bundle, baseHref and the relay in one Playwright run

## Context

SC1 is four facts, each proved with its own assertion in one real run of the built extension, and
no fact is proved by a dev server, a config read or an assertion about `project.json` standing in
for a fetch (N2). The extension is loaded over `chrome-extension://<id>/` in a headed persistent
context launched by Playwright with `--disable-extensions-except` and `--load-extension` on
Playwright's bundled Chromium (measured; `headless: true` never registers the service worker), never
through a branded `channel:` launch or a `control-ai-browsers` instance (N1). The measured target is
recorded in the probe record T001 wrote: the service worker registered at
`chrome-extension://mgkfgkdgobahfcgkdlokpoehblpbkfok/background.js`, `manifest.json` 200 carrying
`0.3.0` (`extension/manifest.json:4`), the panel document at
`chrome-extension://mgkfgkdgobahfcgkdlokpoehblpbkfok/panel/index.html` reporting
`document.baseURI` `chrome-extension://mgkfgkdgobahfcgkdlokpoehblpbkfok/panel/`, `fetch('main.js')`
200, and an ordinary `http://127.0.0.1` page carrying `[ng-version="20.0.0"]` answering
`angular-ai:state-request` with `{ ok: true }` plus a re-emitted `angular-detected` carrying
`version: '20.0.0'` and the tab id, while a tab with no relay answers
`{ ok: false, reason: 'angular-ai:state-request: no relay answered for tab <id>' }` (INTENT C3).

The four assertions are the four criteria of SC1 and the edges E1-E5. E1 is the boundary between the
committed `extension/panel/index.html` and the ignored 59-file bundle: `index.html:6` carries
`<base href="/panel/"/>`, `:9` names `styles.css` and `:12` names `main.js` and eight modulepreloads,
so the assertion fetches each named script and stylesheet from the extension origin and reddens on
the URL it cannot fetch rather than passing on `index.html` being present. E2 is the empty case: a
page with no `[ng-version]` latches nothing (`extension/relay.js:96-106`) and the background answers
`{ ok: true }` with nothing re-emitted (`extension/background.js:70-84`), so the re-emission is
asserted and the no-relay refusal is its own assertion (`extension/background.js:61`). E3 is the
adjacency: `main.js` is relative and resolves only through `<base href="/panel/"/>`, while the same
file loaded as `file:///D:/repo/extension/panel/index.html` resolves to `file:///D:/panel/main.js`
(measured with `new URL`), so the panel is opened at the `chrome-extension://` origin only. E4 is
the encoding: the extension id is the first 16 bytes of SHA-256 over the extension folder's absolute
path in UTF-16LE (`control.mjs:911-920`), so it is read from the service worker's URL and never
pinned as a literal. E5 is the ordering: the relay runs at `document_idle`
(`extension/manifest.json:27`) and probes then observes mutations
(`extension/relay.js:112-138`), so the suite polls the observable with a deadline and never sleeps.

The background is `extension/background.js` (`extension/manifest.json:14-17`): it routes
`angular-ai:state-request` at `:42` by forwarding `angular-ai:replay-request` to the named tab
(`:51-53`), refuses by name when no tab is named (`:47`) or no relay answers (`:61`), then re-emits
`angular-ai:state`/`angular-detected` with the tab id (`:70-84`). The relay is `extension/relay.js`
(`extension/manifest.json:23-27`), answering from its latch at `:66-71` and latching `[ng-version]`
at `:96-106`. The panel consumer sends `{ type: 'angular-ai:state-request', tabId: this.inspectedTabId }`
(`apps/angular-ai-devtools/src/app/extension-message.service.ts:186`), and `chrome.devtools` is
undefined outside DevTools, so the run obtains the ordinary tab's id with `chrome.tabs.query` from an
extension page instead. The limit constant and the guarded launch helper are landed by T003 and T004;
this task consumes them.

## Approach

- `apps/angular-ai-devtools-extension-e2e/src/extension-assertions.ts` is the pure assertion catalogue and report checker. It exports
  `REQUIRED_ASSERTION_IDS` (the eight ids in the Interface contract, frozen and ordered) and
  `assertAllAssertionsPresent(results)`, which requires every required id to appear exactly once with
  `ok === true` and its named evidence fields non-empty, and throws a message naming the missing,
  duplicated, failed or evidence-less id. Each assertion function records `{ id, ok, evidence }` where
  `evidence` carries the measured values (never a remembered type name): service worker URL and the
  id read from it; manifest status and version; the entry asset names each with status and body byte
  count; `document.baseURI` and the resolved `main.js` URL with its fetch status; the relay reply,
  the re-emitted message and the named refusal. No assertion claims the DevTools panel is driven.
- `apps/angular-ai-devtools-extension-e2e/src/extension-proof.spec.ts` is the proof run. It creates its profile through the T004 helper,
  launches through the guarded `openExtensionContext` (so the refusal runs before any
  `launchPersistentContext`), opens the ordinary tab served by a plain Node `http` server bound to
  `127.0.0.1:0` carrying `<div ng-version="20.0.0">`, and opens the panel at
  `chrome-extension://<id>/panel/index.html` (never `file://`). It attaches `DEVTOOLS_PANEL_LIMIT` as
  a test annotation only, then runs the five assertion groups below and ends with
  `assertAllAssertionsPresent(report)` so dropping any one assertion reddens naming the id dropped.
- Extension load: assert the service worker URL matches `chrome-extension://<a-p id>/background.js`
  and take the id from that URL (E4); assert `manifest.json` fetched through
  `chrome.runtime.getURL('manifest.json')` answers 200 and its `version` equals the version
  `extension/manifest.json` declares (`0.3.0`).
- Panel bundle presence: read the committed `extension/panel/index.html` from the tree, parse the
  href/src of every `<link rel="stylesheet">`, `<link rel="modulepreload">` and `<script src="…">` it
  names (the measured list is `styles.css`, `main.js` and the eight modulepreloads), and from the
  panel extension page fetch `new URL(name, document.baseURI).href` for each; assert every response
  is 200 with a non-empty body. A missing or stale bundle reddens naming the URL it could not fetch
  (E1).
- `baseHref` resolution: assert `document.baseURI` is exactly `chrome-extension://<id>/panel/`,
  `new URL('main.js', document.baseURI).href` is exactly
  `chrome-extension://<id>/panel/main.js`, the resolved URL starts with the base (no path outside
  `/panel/`) and a fetch of that URL from the panel page is 200. Each failure message names the
  resolved URL and the base it came from, so a `file://` load reddens naming
  `file:///…/panel/main.js` and the `file://` base (E3).
- Relay from an ordinary tab: from the panel extension page call `chrome.tabs.query({})` to find the
  ordinary tab by its URL and send `{ type: 'angular-ai:state-request', tabId }` through
  `chrome.runtime.sendMessage`; await the reply `{ ok: true }` and the re-emitted
  `angular-detected` carrying that tab id and version `20.0.0` read by the relay from the page's
  `[ng-version]`. Poll the observable message (a listener promise with a deadline, or
  `expect.poll` over the observed message list) and never use a fixed sleep (E5). Do not assert an
  `angular-ai:state` re-emission from this plain fixture page. Then send the same request naming a
  tab with no relay — the panel's own tab id from `chrome.tabs.getCurrent()` — and assert the reply
  is exactly `{ ok: false, reason: 'angular-ai:state-request: no relay answered for tab <panelTabId>' }`
  (E2). A mutant that points the relay assertion at an extension page reddens naming that refusal.
- `scripts/extension-playwright-assertions.test.mjs` (node:test, no browser) pins
  `REQUIRED_ASSERTION_IDS` non-empty and distinct, a complete synthetic report accepted by
  `assertAllAssertionsPresent`, and each incomplete/failed/duplicate/evidence-less shape refused
  naming the id; it also reads the proof spec source and asserts the spec names every required id
  and calls the completeness checker. T005 appends the drop-each-assertion mutants to this suite.
- Build output reality: the Verify rebuilds the panel with
  `npx nx run angular-ai-devtools:build-extension` because a fresh checkout lacks the ignored bundle
  (E1). `extension/panel/index.html` is tracked build output no task owns; restore it with
  `git checkout -- extension/panel/index.html` after the build (no panel source changes, so the build
  reproduces the committed bytes), declare it in `files:` and say so in this task's Log. Do not
  commit it unless a genuine product change appears.
- Add `SUITE_DIFF_REASONS` rows in `scripts/gate-integrity.test.mjs` for the proof spec and this
  task's assertions suite in this same task (N7). No panel source under
  `apps/angular-ai-devtools/src` and no extension script is changed, and no dependency is installed.
- The pinned-file closure brings `scripts/teardown-leak-shapes.test.mjs` into this task's files, so
  plan-files requires its record, `research/raw/m059-record-shapes.json`. That record is tracked-head,
  so it is re-derived at this head by its own armed command
  (`M059_CAPTURE=1 node --experimental-strip-types --test scripts/teardown-leak-shapes.test.mjs`);
  its counts include the assertion suite this task adds. Never hand-edit it (N3).

## Interface contract

- `apps/angular-ai-devtools-extension-e2e/src/devtools-limit.ts` exports `DEVTOOLS_PANEL_LIMIT`, a string constant whose sentence states that `chrome.devtools` is undefined outside DevTools so the panel cannot be driven, carrying each of `chrome.devtools` and `devtools://` exactly once; it is the project's only occurrence of either token. T003 defines it, T002 imports it for the proof run's annotation and no assertion claims the panel.
- `apps/angular-ai-devtools-extension-e2e/src/profile-guard.ts` exports `createThrowawayProfile({ repoRoot, explicitPath? })` returning an absolute profile directory under `tmp/`, `guardProfile(profileDir, { repoRoot })` throwing a refusal naming path, reason and remedy when the path is inside `.browsers/`/the shared instance root or an instance state directory, or its `Default/Preferences` records an account or completed sync or is unreadable (judged by `accountState` imported from `.commandcode/skills/control-ai-browsers/scripts/control.mjs`), and `removeThrowawayProfile(profileDir)` removing only a directory the run created. T004 defines them, T002 consumes the profile lifecycle through `extension-context.ts`.
- `apps/angular-ai-devtools-extension-e2e/src/extension-context.ts` exports `openExtensionContext({ profileDir, extensionDir, repoRoot, launch })` which calls `guardProfile` before invoking `launch(profileDir, { headless: false, args: ['--disable-extensions-except=' + extensionDir, '--load-extension=' + extensionDir] })`, `waitForServiceWorker(context, timeoutMs)`, and `extensionWorkerId(workerUrl)` returning the id read from `chrome-extension://<id>/background.js`. T004 defines them, T002 calls them.
- `apps/angular-ai-devtools-extension-e2e/src/extension-assertions.ts` exports `REQUIRED_ASSERTION_IDS`, an ordered frozen list of eight assertion ids (`extension-load:service-worker`, `extension-load:manifest`, `panel-bundle:entry-named-assets`, `baseHref:document-base`, `baseHref:resolved-main`, `relay:state-request-ok`, `relay:angular-detected-reemitted`, `relay:no-relay-refusal`), and `assertAllAssertionsPresent(results)` requiring every id exactly once with `ok === true` and its named evidence fields present, throwing a message naming the missing/failed id otherwise. T002 defines them, T005 consumes them in its mutants.

## Intent coverage

- SC1

## Acceptance criteria

1. SC1: the proof run launches the built extension in a headed persistent context over Playwright's
   bundled Chromium with `--disable-extensions-except=<extension dir>` and `--load-extension=<extension dir>`
   through the guarded helper (no `channel:`, no `control-ai-browsers` instance, no dev server, no
   config read standing in for a fetch — N1, N2), asserts the service worker URL is
   `chrome-extension://<id>/background.js` with the id read from that URL and never a literal (E4),
   and asserts `manifest.json` answers 200 carrying the declared version `0.3.0`.
2. SC1, E1: the panel bundle presence assertion reads every script and stylesheet named by the
   committed `extension/panel/index.html` (the stylesheet at `:9`, `main.js` and the eight
   modulepreloads at `:12`), fetches each from the extension origin, and asserts 200 with a non-empty
   body for each; a missing or stale bundle reddens naming the URL it could not fetch and never
   passes on `index.html` merely being present.
3. SC1, E3: the `baseHref` assertion opens the panel at `chrome-extension://<id>/panel/index.html`
   only, asserts `document.baseURI` is `chrome-extension://<id>/panel/`, resolves `main.js` to
   `chrome-extension://<id>/panel/main.js`, fetches that path 200, and requires the resolved URL to
   stay inside `/panel/`; a `file://` load reddens naming the resolved URL and the base it came from.
4. SC1, E5: the relay assertion asks `chrome.tabs.query` from an extension page for the ordinary
   tab's id, polls the observable `angular-detected` message with a deadline and never uses a fixed
   sleep, sends the panel service's `{ type: 'angular-ai:state-request', tabId }` shape, and asserts
   the reply `{ ok: true }` plus the re-emitted `angular-detected` carrying `version: '20.0.0'` and
   that tab's id; no assertion requires an `angular-ai:state` re-emission from the plain fixture.
5. SC1, E2: the absent case asserts the same request naming a tab with no relay (the panel's own
   extension-page tab id) answers `{ ok: false, reason: 'angular-ai:state-request: no relay answered for tab <id>' }`;
   the mutant that points the relay assertion at an extension page reddens naming that refusal.
6. SC1: the proof run ends with `assertAllAssertionsPresent(report)` over the eight required ids in
   the Interface contract, so dropping any one assertion reddens naming the assertion it dropped; it
   attaches `DEVTOOLS_PANEL_LIMIT` as an annotation only, drives no DevTools panel, and no assertion
   claims the panel; `scripts/extension-playwright-assertions.test.mjs` passes.
7. The Verify rebuilds the panel with `npx nx run angular-ai-devtools:build-extension`, runs the
   proof spec, restores `extension/panel/index.html` with `git checkout -- extension/panel/index.html`
   (the build reproduces the committed bytes; not committed unless a genuine product change appears,
   stated in the Log), runs `npm run check`, and runs `npx prettier --check` on every touched file;
   `scripts/gate-integrity.test.mjs` carries `SUITE_DIFF_REASONS` rows for the proof spec and the
   assertions suite in this task (N7); the `m059` record the pinned closure declares is re-derived at
   this head by its armed command and its `capture.head` is this landing's head. The Log records the
   restore decision and the measured readings (worker URL pattern, manifest status/version, asset
   count and 200s, baseURI, resolved URL, relay reply/re-emission/refusal).

## Verify

```bash
node scripts/ensure-sidecar-deps.mjs && M059_CAPTURE=1 node --experimental-strip-types --test scripts/teardown-leak-shapes.test.mjs && npx nx run angular-ai-devtools:build-extension && npx playwright test apps/angular-ai-devtools-extension-e2e/src/extension-proof.spec.ts --config apps/angular-ai-devtools-extension-e2e/playwright.config.mts && git checkout -- extension/panel/index.html && npm run check && npx prettier --check apps/angular-ai-devtools-extension-e2e/src/extension-assertions.ts apps/angular-ai-devtools-extension-e2e/src/extension-proof.spec.ts scripts/extension-playwright-assertions.test.mjs scripts/gate-integrity.test.mjs
```

Heavy: yes

## Log

- pending — sliced by the planner at M074's plan gate. This Log is written before the proof run and states whether `extension/panel/index.html` was restored with `git checkout -- extension/panel/index.html` or committed, with the reason.
- 2026-12-15 — build — T002 proves SC1 in one Playwright run of the built extension. `apps/angular-ai-devtools-extension-e2e/src/extension-assertions.ts` (sha256 4134b0266d8967bfb5d9133860b64e0da8f9e6ebb673d35f3c233546e05ab1b9) is the pure assertion catalogue: `REQUIRED_ASSERTION_IDS` frozen in the contract's order (`extension-load:service-worker`, `extension-load:manifest`, `panel-bundle:entry-named-assets`, `baseHref:document-base`, `baseHref:resolved-main`, `relay:state-request-ok`, `relay:angular-detected-reemitted`, `relay:no-relay-refusal`), `REQUIRED_EVIDENCE_FIELDS` naming the measured field each id must carry, eight assertion functions returning `{ id, ok, evidence, failure }` with the measured values in `evidence`, and `assertAllAssertionsPresent(results)` requiring every id exactly once with `ok === true` and its named fields non-empty and throwing one message naming each missing, duplicated, failed or evidence-less id; it imports no Playwright and opens no page. `apps/angular-ai-devtools-extension-e2e/src/extension-proof.spec.ts` (sha256 efe35487aa39e8b451f6daab116f07cacf6478ccef79e44262ffc793d20334fc) is the proof run: one test, headed persistent context launched through T004's `openExtensionContext` over Playwright's bundled Chromium with `--disable-extensions-except` and `--load-extension` (no `channel:`, no control-ai-browsers instance, no dev server, no config read standing in for a fetch), the throwaway profile from `createThrowawayProfile` closed by `closeExtensionRun` with `existsSync(profileDir)` asserted false, and `DEVTOOLS_PANEL_LIMIT` attached as a test annotation only (no DevTools panel driven, no assertion claims one). Measured readings from the run: service worker URL `chrome-extension://<id>/background.js` matching `^chrome-extension:\/\/([a-p]{32})\/background\.js$` with the id read from that URL and never a literal (E4); `manifest.json` fetched through `chrome.runtime.getURL('manifest.json')` answering 200 with version `0.3.0`, equal to the `0.3.0` `extension/manifest.json` declares; 10 entry-named assets parsed out of the committed `extension/panel/index.html` (1 stylesheet, 8 modulepreloads, `main.js`), each fetched from the extension origin by the panel page and each answering 200 with a non-empty body (`styles.css` 7246 bytes, `main.js` 160694 bytes) (E1); `document.baseURI` `chrome-extension://<id>/panel/`, `new URL('main.js', document.baseURI).href` `chrome-extension://<id>/panel/main.js`, fetched 200 with 160694 bytes, inside the base (E3); `chrome.tabs.query({})` on the panel extension page naming the ordinary `http://127.0.0.1:<port>/` tab carrying `<div ng-version="20.0.0">`, the relay's `angular-detected` polled from the panel page's recorded messages with a 30000 ms deadline and no fixed sleep (E5), the panel service's `{ type: 'angular-ai:state-request', tabId }` answering `{"ok":true}` with a re-emitted `{"type":"angular-detected","version":"20.0.0","tabId":<ordinary tab id>}`, and the same request naming the panel's own relay-less tab id answering `{"ok":false,"reason":"angular-ai:state-request: no relay answered for tab <panel tab id>"}` with 0 `angular-detected` re-emitted for that tab (E2). `scripts/extension-playwright-assertions.test.mjs` (sha256 0a174c6ec0a718096711ca0979690e8feb8540851abb5a464b37f774b4245294) has 18 tests, all passing: the eight ids frozen, non-empty and distinct, a complete synthetic report accepted, and each id dropped, failed, duplicated or evidence-emptied refused naming the id (and the field), a non-list report and an unknown id refused; the refusal shapes driven directly (worker URL and mismatched id, manifest status/version, bundle 404 / unfetched / empty body / empty entry naming the URL, the `file://` base and its `new URL('main.js', 'file:///D:/panel/')` → `file:///D:/panel/main.js` adjacency naming both the resolved URL and the base, the relay pointed at an extension page naming the refusal, and the no-relay refusal for its own tab with nothing re-emitted); and the proof spec read from disk to name every required id, call `assertAllAssertionsPresent(report)`, launch through `openExtensionContext` and never the raw launcher, import and annotate `DEVTOOLS_PANEL_LIMIT`, and carry no 32-character extension id literal and no `waitForTimeout`. Mutants, one per SC1 fact, each restoring the spec byte-identically to sha256 efe35487aa39e8b451f6daab116f07cacf6478ccef79e44262ffc793d20334fc: dropping `'extension-load:manifest'` reddened `Error: 1 problem(s) in the proof run's assertion report of 7 result(s): missing assertion extension-load:manifest: the report carries 7 result(s) and none of them is extension-load:manifest`, dropping `'panel-bundle:entry-named-assets'` reddened `missing assertion panel-bundle:entry-named-assets: the report carries 7 result(s) and none of them is panel-bundle:entry-named-assets`, dropping `'baseHref:resolved-main'` reddened `missing assertion baseHref:resolved-main`, and dropping `'relay:no-relay-refusal'` reddened `missing assertion relay:no-relay-refusal` — each naming the assertion it dropped. `extension/panel/index.html`: restored with `git checkout -- extension/panel/index.html` after the build as the Verify states; at this head the build reproduces the committed bytes exactly, so the checkout was a no-op, `git status --short -- extension/panel` is empty and nothing about the panel was committed — no panel source under `apps/angular-ai-devtools/src` changed and no dependency was installed. `scripts/gate-integrity.test.mjs` (sha256 383790f0b89baf9256a1aa4964d1bb143f51139ba6f788ad86147f6339889a38) carries `SUITE_DIFF_REASONS` rows for the proof spec and the assertions suite, appended after the last pinned block (N7); `research/raw/m059-record-shapes.json` was re-derived by its own armed command `M059_CAPTURE=1 node --experimental-strip-types --test scripts/teardown-leak-shapes.test.mjs` at head e418f924f92f90466fb43a973aada399345d6948, moving only the head and the counts it derives (50 extension modules, 183 suites, 179 `research/raw/` records, 0+0+0 needle occurrences), never hand-edited. The literal Verify passed end to end: `node scripts/ensure-sidecar-deps.mjs` (exit 0), the armed M059 recapture (14 tests, 0 failed), `npx nx run angular-ai-devtools:build-extension` (exit 0), `npx playwright test apps/angular-ai-devtools-extension-e2e/src/extension-proof.spec.ts --config apps/angular-ai-devtools-extension-e2e/playwright.config.mts` (1 test, 1 passed), `git checkout -- extension/panel/index.html`, `npm run check` (exit 0, `gate-integrity: pass - 0 finding(s), 8 mention(s)`, `All matched files use Prettier code style!`), and `npx prettier --check` on the four touched files (`All matched files use Prettier code style!`).
- Landed paths: `apps/angular-ai-devtools-extension-e2e/src/extension-assertions.ts`, `apps/angular-ai-devtools-extension-e2e/src/extension-proof.spec.ts`, `apps/angular-ai-devtools/src/app/panel-demo.spec.ts`, `extension/panel/index.html`, `research/raw/m059-record-shapes.json`, `scripts/chunk-failure-claims.test.mjs`, `scripts/copy-check.test.mjs`, `scripts/ds-tokens.test.mjs`, `scripts/extension-playwright-assertions.test.mjs`, `scripts/gate-integrity-default-tasks.test.mjs`, `scripts/gate-integrity.test.mjs`, `scripts/guard-record-shapes.test.mjs`, `scripts/guard-verdict-claims.test.mjs`, `scripts/head-record.test.mjs`, `scripts/m067-verdict-claims.test.mjs`, `scripts/m068-verdict-claims.test.mjs`, `scripts/m069-verdict-claims.test.mjs`, `scripts/m072-verdict-claims.test.mjs`, `scripts/m073-verdict-claims.test.mjs`, `scripts/navigation-blocking.test.mjs`, `scripts/outlet-record-shapes.test.mjs`, `scripts/outlet-verdict-claims.test.mjs`, `scripts/recordings-manifest.test.mjs`, `scripts/teardown-leak-shapes.test.mjs`, `scripts/teardown-leak.test.mjs`, `scripts/token-baseline.test.mjs`, `scripts/tutor-answer.test.mjs`, `scripts/tutor-record-shapes.test.mjs`, `scripts/tutor-signals-shapes.test.mjs` — each is read from this tree, ready.
