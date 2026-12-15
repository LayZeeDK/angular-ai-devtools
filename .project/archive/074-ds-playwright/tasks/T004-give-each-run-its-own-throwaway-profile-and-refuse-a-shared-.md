---
id: T004
title: Give each run its own throwaway profile and refuse a shared profile before launch
wave: 3
status: done
deps: [T001]
agent: build_T004
base: 9d511472115966fc0cc5147c0559fe0afd34796e
worktree: null
task_branch: null
files:
  - apps/angular-ai-devtools-extension-e2e/src/extension-context.ts
  - apps/angular-ai-devtools-extension-e2e/src/extension.spec.ts
  - apps/angular-ai-devtools-extension-e2e/src/profile-guard.ts
  - apps/angular-ai-devtools/src/app/panel-demo.spec.ts
  - research/raw/m059-record-shapes.json
  - scripts/chunk-failure-claims.test.mjs
  - scripts/copy-check.test.mjs
  - scripts/ds-tokens.test.mjs
  - scripts/extension-profile-guard.test.mjs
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

# T004 — Give each run its own throwaway profile and refuse a shared profile before launch

## Context

SC3 makes the profile throwaway and git-ignored, and makes a shared profile a refusal before any
browser launches. The throwaway root is already ignored: `.gitignore:17` ignores `tmp/`, while
`.gitignore:11` ignores `.browsers/` — one line apart and meaning opposite things (E8). The shared
instance profiles live at the primary checkout's `.commandcode/worktrees/.browsers/<name>`, their
state under the artifact root's control-ai-browsers temporary directory
(`.commandcode/skills/control-ai-browsers/SKILL.md:35-41`, `control.mjs:155-157`), and the registry's
`profilesRoot` is `".browsers"`
(`.commandcode/skills/control-ai-browsers/instances.json:2`). `control.mjs:838-861` defines
`accountState` (accounts from `account_info`, `syncSetup` from `sync.has_setup_completed`), exported
at `:844`; `:864-881` treats a Default/Preferences that exists but does not parse as
`readable: false`; `:884-905` refuses both with the message "an instance profile must never hold
one" and the remedy to delete the stopped profile and go up again. The CLI only runs under a
main-module guard (`control.mjs:4317-4323`), so a suite may import `accountState`; the rule is
adopted rather than copied (INTENT C4, N5).

The new Playwright project's probe spec `apps/angular-ai-devtools-extension-e2e/src/extension.spec.ts`
(T001) currently creates its own profile under `tmp/` and launches Chromium directly. This task gives
the project the guarded profile lifecycle and rewires that spec to use it: a per-run unique
directory under the ignored `tmp/` root removed when the run ends (N6), and two named refusals made
before any launch — (a) a profile path inside the shared instance root `.browsers/` or an instance
state directory, and (b) a profile whose Default/Preferences records an account entry or a
completed sync setup, or cannot be read, judged through `accountState` from `control.mjs:844` rather
than reimplemented. E9 requires a second run not to reuse the first run's profile (a fresh directory
per run, an existing explicit path refused naming it, and the run deletes its own directory so
nothing is left under `tmp/`); E10 requires two runs not to share one directory (unique per-run
directories, an already-in-use path refused rather than launched twice).

## Approach

- Add `apps/angular-ai-devtools-extension-e2e/src/profile-guard.ts`, a pure module (no Playwright
  import, so a `node:test` can import it):
  - `createThrowawayProfile({ repoRoot, explicitPath? })`: with no explicit path, creates a fresh
    unique directory under `<repoRoot>/tmp/extension-playwright/` (`mkdtemp`, so two concurrent runs
    never share a directory — E10) and returns its absolute path. With an explicit path, resolves it,
    refuses if it already exists naming the path and its reason (E9), runs the path and account
    guards, and returns it. It never reuses a directory left by an earlier run.
  - `guardProfile(profileDir, { repoRoot })`: runs `refuseSharedProfilePath` then
    `refuseAccountProfile`. The path refusal resolves the path and reads the shared roots from
    `instances.json`'s `profilesRoot` and the shared artifact layout (`.commandcode/worktrees/`,
    `tmp/control-ai-browsers`): a path inside `.browsers/<name>` or an instance state directory is
    refused with a message naming the path handed, the shared root/state reason and the remedy
    (create a fresh throwaway profile under `tmp/`). The account refusal reads
    `<profileDir>/Default/Preferences`: a missing file is clean (a profile that never ran has no
    account); an existing file that cannot be parsed is refused as unreadable naming the path, the
    reason and the remedy; a parsed file is passed to `accountState` imported from
    `.commandcode/skills/control-ai-browsers/scripts/control.mjs` and refused when
    `accounts > 0` or `syncSetup` is true, naming the path, the account/sync reading and the remedy
    (`Delete <path> (stopped) and "up" again`). The rule is `accountState`'s, not a second copy.
  - `removeThrowawayProfile(profileDir)`: removes only a directory the run created (tracked or under
    the throwaway root), retrying `rmSync` on Windows `EPERM`/`EBUSY` with a bounded backoff, and
    removes the throwaway root when empty so nothing new remains under `tmp/` (N6).
- Add `apps/angular-ai-devtools-extension-e2e/src/extension-context.ts`:
  - `openExtensionContext({ profileDir, extensionDir, repoRoot, launch })` calls `guardProfile`
    first and only then invokes the injected `launch(profileDir, { headless: false, args: ['--disable-extensions-except=' + extensionDir, '--load-extension=' + extensionDir] })`;
    when the guard throws, `launch` is never called and no assertion is driven. The spec supplies
    `chromium.launchPersistentContext` as `launch`, so the module itself carries no Playwright import.
  - `waitForServiceWorker(context, timeoutMs)` waits for the service-worker event with a deadline;
    `extensionWorkerId(workerUrl)` parses and returns the id from
    `chrome-extension://<id>/background.js`, throwing naming the URL if it does not match.
  - `closeExtensionRun(context, profileDir, options)` closes the context in a `finally` path and
    calls `removeThrowawayProfile`, so teardown always removes the profile.
- Rewire `apps/angular-ai-devtools-extension-e2e/src/extension.spec.ts` to create its profile with
  `createThrowawayProfile`, launch through `openExtensionContext` with
  `chromium.launchPersistentContext`, read the id through `extensionWorkerId`, and tear down with
  `closeExtensionRun`; assert in teardown that the profile directory no longer exists. No raw
  `launchPersistentContext` call remains in the spec; every spec in the project launches through
  `openExtensionContext` (T002's proof spec follows the same contract).
- Write `scripts/extension-profile-guard.test.mjs` (node:test, no browser): it injects a fake
  `launch` that counts calls and asserts the refusal reddens before it (calls = 0) for a path inside
  `.browsers/chrome-stable-nano` or the shared state directory (E8), a `Preferences` recording an
  `account_info` entry, a `Preferences` with `sync.has_setup_completed: true`, and an unreadable
  `Preferences`; each message names the path, reason and remedy. It asserts a clean missing
  `Preferences` is accepted and the fake launch is called once; that two `createThrowawayProfile`
  calls produce distinct directories and asecond run passing an existing directory is refused naming
  it (E9, E10); and that `removeThrowawayProfile` leaves no directory under `tmp/`. It also scans
  every spec file in the project for a direct `launchPersistentContext` call and refuses one outside
  `apps/angular-ai-devtools-extension-e2e/src/extension-context.ts`. Temporary fixtures live under the repository's ignored `tmp/` or the OS
  temp directory and are removed in `finally`; no tracked file is written.
- Add the guard suite's `SUITE_DIFF_REASONS` row to `scripts/gate-integrity.test.mjs` in this task
  (N7). No assertion claims the DevTools panel; no restricted token is added to the project.
- The pinned-file closure brings `scripts/teardown-leak-shapes.test.mjs` into this task's files, so
  plan-files requires its record, `research/raw/m059-record-shapes.json`. That record is tracked-head,
  so it is re-derived at this head by its own armed command
  (`M059_CAPTURE=1 node --experimental-strip-types --test scripts/teardown-leak-shapes.test.mjs`);
  its suite counts include the guard suite this task adds. Never hand-edit it (N3).

## Interface contract

- `apps/angular-ai-devtools-extension-e2e/src/profile-guard.ts` exports `createThrowawayProfile({ repoRoot, explicitPath? })` returning an absolute profile directory under `tmp/`, `guardProfile(profileDir, { repoRoot })` throwing a refusal naming path, reason and remedy when the path is inside `.browsers/`/the shared instance root or an instance state directory, or its `Default/Preferences` records an account or completed sync or is unreadable (judged by `accountState` imported from `.commandcode/skills/control-ai-browsers/scripts/control.mjs`), and `removeThrowawayProfile(profileDir)` removing only a directory the run created. T004 defines them, T002 consumes the profile lifecycle through `extension-context.ts`.
- `apps/angular-ai-devtools-extension-e2e/src/extension-context.ts` exports `openExtensionContext({ profileDir, extensionDir, repoRoot, launch })` which calls `guardProfile` before invoking `launch(profileDir, { headless: false, args: ['--disable-extensions-except=' + extensionDir, '--load-extension=' + extensionDir] })`, `waitForServiceWorker(context, timeoutMs)`, and `extensionWorkerId(workerUrl)` returning the id read from `chrome-extension://<id>/background.js`. T004 defines them, T002 calls them.

## Intent coverage

- SC3

## Acceptance criteria

1. SC3: each run creates its own fresh profile directory under the git-ignored `tmp/` root
   (`.gitignore:17`), and the run removes it when it ends (context closed, directory deleted with a
   Windows-retry, empty parent removed) so nothing new is left under `tmp/` (N6); a second run never
   reuses the first run's directory and refuses an existing profile path naming it (E9); two
   concurrent creations produce distinct directories and an already-in-use path refuses rather than
   launching twice (E10).
2. SC3, E8: before any browser launches, a profile path that resolves inside the shared instance root
   `.browsers/` (the registry's `profilesRoot` at `instances.json:2`, `.gitignore:11`) or an
   instance state directory (`.commandcode/worktrees/tmp/control-ai-browsers`) is refused with a
   message naming the path handed, the shared root/state reason and the remedy; a mutant pointing
   the run at `.browsers/chrome-stable-nano` reddens naming the shared root and the path.
3. SC3: before any browser launches, a profile whose Default/Preferences records an account entry
   (`account_info`) or a completed sync setup (`sync.has_setup_completed: true`), or exists but
   cannot be read/parsed, is refused naming the path, the reason (account/sync/unreadable) and the
   remedy; a missing `Preferences` is accepted as clean; the account rule is judged by
   `accountState` imported from `.commandcode/skills/control-ai-browsers/scripts/control.mjs:844`,
   not a second copy.
4. `openExtensionContext` calls `guardProfile` before invoking its injected launch function; the
   guard suite proves with a counting fake launch that a refusal leaves the launch call count at 0
   and no assertion driven, while a clean profile calls launch once. Every spec in the project
   launches through `openExtensionContext`, and no spec calls `launchPersistentContext` directly.
5. `scripts/extension-profile-guard.test.mjs` passes; `scripts/gate-integrity.test.mjs` carries a
   `SUITE_DIFF_REASONS` row for it in this task (N7); the pinned closure's
   `research/raw/m059-record-shapes.json` is re-derived at this head by its armed command and its
   `capture.head` is this landing's head; the spec's teardown asserts its profile directory is gone
   after the run.
6. The Verify runs `node --test scripts/extension-profile-guard.test.mjs`, `npm run check` and
   `npx prettier --check` on every touched file, and fails if this task is skipped because the guard
   module, context helper and suite are absent. The Log records the temp profile root used, that it
   was removed, and the refusal readings (path refusal, account refusal, unreadable refusal, zero
   launch calls).

## Verify

```bash
node --test scripts/extension-profile-guard.test.mjs && M059_CAPTURE=1 node --experimental-strip-types --test scripts/teardown-leak-shapes.test.mjs && npm run check && npx prettier --check apps/angular-ai-devtools-extension-e2e/src/profile-guard.ts apps/angular-ai-devtools-extension-e2e/src/extension-context.ts apps/angular-ai-devtools-extension-e2e/src/extension.spec.ts scripts/extension-profile-guard.test.mjs scripts/gate-integrity.test.mjs
```

Heavy: yes

## Log

- pending — sliced by the planner at M074's plan gate. This Log records the temp profile root the run used and that it was removed, the E8/E9/E10 and account/unreadable refusal readings with their messages, and that the launch call count was zero on every refusal.
- 2026-12-15 — build — T004 gives each Playwright run a throwaway profile under the ignored tmp/extension-playwright root (mkdtemp, removed in teardown with a bounded Windows retry and the empty throwaway root removed so nothing new remains under tmp/) and refuses a shared, account-bearing or unreadable profile before launch. `apps/angular-ai-devtools-extension-e2e/src/profile-guard.ts` exports `createThrowawayProfile`, `guardProfile` and `removeThrowawayProfile`; `apps/angular-ai-devtools-extension-e2e/src/extension-context.ts` exports `openExtensionContext`, `waitForServiceWorker`, `extensionWorkerId` and `closeExtensionRun`, calling `guardProfile` before its injected launch; `apps/angular-ai-devtools-extension-e2e/src/extension.spec.ts` creates its profile through `createThrowawayProfile`, launches through `openExtensionContext` with the bound persistent-context launcher, reads the id through `extensionWorkerId`, tears down with `closeExtensionRun`, and asserts in teardown that its profile directory no longer exists. Paths are resolved (including the existing ancestor's real path) before judging: a path handed through parent traversal into .browsers/ and a .browsers/ path outside this checkout are both refused, the shared roots come from instances.json profilesRoot and the shared artifact layout (.commandcode/worktrees/ and tmp/control-ai-browsers), and the account rule is `accountState` imported from the control-ai-browsers control module, proved by a source check that reddens on a copied `accountState`. `scripts/extension-profile-guard.test.mjs` has 19 tests, all passing; the refusal readings are: path refusal `refused: profile path "D:\\projects\\sandbox\\angular-ai-devtools\\.browsers\\chrome-stable-nano" resolves to D:\projects\sandbox\angular-ai-devtools\.browsers\chrome-stable-nano, inside shared instance root D:\projects\sandbox\angular-ai-devtools\.browsers — the shared instance root holds the shared browser profiles and their multi-GB models (instances.json profilesRoot ".browsers", .gitignore:11). An instance profile must never be shared with a Playwright run; create a fresh throwaway profile under D:\projects\sandbox\angular-ai-devtools\tmp instead`, state-directory refusal naming .commandcode/worktrees/tmp/control-ai-browsers and the tmp/ remedy, account refusal `holds a signed-in account (1 account entry, sync set up: false); an instance profile must never hold one. Delete <path> (stopped) and "up" again`, sync refusal `(0 account entries, sync set up: true)`, and unreadable refusal `exists but could not be read, so its account state is unknown; an instance profile must never hold an account, so this is refused rather than assumed clean`. Every refusal was proven with an injected counting launch at 0 calls, while a missing Default/Preferences was accepted as clean and called the launch once with headless false and the two extension switches; two `createThrowawayProfile` calls yielded distinct directories under the throwaway root, the existing first-run directory was refused naming it (E9), removal deleted its directory and the empty throwaway root leaving no new entry under tmp/, and removal refused an outsider directory it did not create. Mutants, each restored byte-identically: removing the shared-path refusal reddened 5 tests, narrowing the account refusal to sync only reddened the account test, disabling the unreadable refusal reddened the unreadable test, and moving the launch before `guardProfile` in the context helper reddened 6 tests with `the injected launch was called 1 time(s) for a refused profile` (guard sha256 9415aae98ae72592b55ade669fa5a04e3f84a3a33b3bac8a13e8548b3a9e7562, context sha256 15de9a451a35a51afb6dd8035ab91ed3f1cc793606e07ec796afc048196e41a4); a Playwright-project mutant pointing the spec at .browsers/chrome-stable-nano failed in 3 ms before any browser launch with the path refusal naming the shared root (spec sha256 069bf1b23e6a7a8e025baad784021981dc37a30da1b1c6a1fe32dd36f59ab980 before and after restore). `scripts/gate-integrity.test.mjs` gains this suite's `SUITE_DIFF_REASONS` row; `research/raw/m059-record-shapes.json` was re-derived by its armed command at head cc4ac718addd380ec4e92db926e0f1af468cd29d (50 extension modules, 182 suites, 179 research/raw records). The literal Verify passed: `node --test scripts/extension-profile-guard.test.mjs` (19 tests, 0 failed), `M059_CAPTURE=1 node --experimental-strip-types --test scripts/teardown-leak-shapes.test.mjs` (14 tests, 0 failed, record unchanged), `npm run check`, and `npx prettier --check` on all five touched files; no file was written outside the declared paths and the throwaway profiles under tmp/ were removed.
- Landed paths: `apps/angular-ai-devtools-extension-e2e/src/extension-context.ts`, `apps/angular-ai-devtools-extension-e2e/src/extension.spec.ts`, `apps/angular-ai-devtools-extension-e2e/src/profile-guard.ts`, `apps/angular-ai-devtools/src/app/panel-demo.spec.ts`, `research/raw/m059-record-shapes.json`, `scripts/chunk-failure-claims.test.mjs`, `scripts/copy-check.test.mjs`, `scripts/ds-tokens.test.mjs`, `scripts/extension-profile-guard.test.mjs`, `scripts/gate-integrity-default-tasks.test.mjs`, `scripts/gate-integrity.test.mjs`, `scripts/guard-record-shapes.test.mjs`, `scripts/guard-verdict-claims.test.mjs`, `scripts/head-record.test.mjs`, `scripts/m067-verdict-claims.test.mjs`, `scripts/m068-verdict-claims.test.mjs`, `scripts/m069-verdict-claims.test.mjs`, `scripts/m072-verdict-claims.test.mjs`, `scripts/m073-verdict-claims.test.mjs`, `scripts/navigation-blocking.test.mjs`, `scripts/outlet-record-shapes.test.mjs`, `scripts/outlet-verdict-claims.test.mjs`, `scripts/recordings-manifest.test.mjs`, `scripts/teardown-leak-shapes.test.mjs`, `scripts/teardown-leak.test.mjs`, `scripts/token-baseline.test.mjs`, `scripts/tutor-answer.test.mjs`, `scripts/tutor-record-shapes.test.mjs`, `scripts/tutor-signals-shapes.test.mjs` — each is read from this tree, ready.
