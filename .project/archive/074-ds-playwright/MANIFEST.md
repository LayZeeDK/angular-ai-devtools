# Archive — 074-ds-playwright

Milestone: ds-playwright
Shipped: 2026-12-15
Final verdict: all criteria met; project verify passed
Waves: 8  Tasks: 10 done / 10 total  Review cycles used: 1/1/1/1/1/1/1/1
Carried forward: 47 DOCS-AUDIT ruling(s)

## Success criteria at ship

| Criterion | Verdict | Evidence |
|-----------|---------|----------|
| The run loads the built extension and proves, in one run, each of these with its own assertion: **extension load** — a persistent context over Playwright's bundled Chromium with `--load-extension` registers a service worker at `chrome-extension://<id>/background.js` and its `manifest.json` answers 200 carrying the version `extension/manifest.json:4` declares (`0.3.0`); **panel bundle presence** — every script and stylesheet the committed `extension/panel/index.html` names (`styles.css` at `:9`, `main.js` and the eight modulepreloads at `:12`) answers 200 with a non-empty body from the extension origin; **`baseHref` resolution** — the panel document opened at `chrome-extension://<id>/panel/index.html` reports `document.baseURI` `chrome-extension://<id>/panel/`, resolves `main.js` to `chrome-extension://<id>/panel/main.js`, and fetches it 200 from that path, not from any path outside `/panel/`; **the relay path driven from an ordinary tab** — an extension page asks `chrome.tabs.query` for an ordinary tab's id, sends `angular-ai:state-request` naming that id, and the background answers `{ ok: true }` and re-emits `angular-detected` carrying that tab's id and the version the relay read from the page's `[ng-version]`, while the same request for a tab with no relay answers the named refusal. A mutant that drops any one assertion reddens naming the assertion it dropped. | met | apps/angular-ai-devtools-extension-e2e/src/extension-proof.spec.ts:460-750, apps/angular-ai-devtools-extension-e2e/src/extension-assertions.ts:21-30, apps/angular-ai-devtools-extension-e2e/src/devtools-limit.ts:8-9, scripts/extension-playwright-assertions.test.mjs, scripts/extension-playwright-limit.test.mjs, research/raw/m074-extension-probe.json, scripts/recordings.json:142-146, scripts/gate-integrity.test.mjs:6139, .project/build/verify-ledger.jsonl:12, .project/review/final-gap-1.md |
| The suite states the DevTools-panel limit as one named constant — that `chrome.devtools` is undefined outside DevTools, so the panel cannot be driven — and no assertion claims it: the search space is every file of the new Playwright project, the check is a `node:test` suite under `scripts/` (run by `npm test`, `package.json:15`) that reads each file and requires `chrome.devtools` and `devtools://` to occur exactly once each, inside that constant, and zero times in any test title, assertion, fixture or `evaluate` body, and the absent result is zero occurrences outside the constant with the constant present once. A mutant that adds a claim — a `devtools://` navigation, a `chrome.devtools` call, or a test title asserting the panel — reddens naming the limit constant, the file and the line that contradicted it. | met | apps/angular-ai-devtools-extension-e2e/src/devtools-limit.ts:8-9, apps/angular-ai-devtools-extension-e2e/src/extension-proof.spec.ts:36,461-464, scripts/extension-playwright-limit.test.mjs, package.json:15 |
| The profile is throwaway and git-ignored, and a run that finds a shared browser profile refuses before driving: the profile is a directory created for this run under the ignored `tmp/` root (`.gitignore:17`) and removed when the run ends; before any browser launches, the run refuses with a message naming the path, the reason and the remedy for (a) a profile path that resolves inside the shared instance root `.browsers/` (`.gitignore:11`, `instances.json:2` `profilesRoot`) or an instance state directory, and (b) a profile whose `Default/Preferences` records an account entry or a completed sync setup, or cannot be read, judged by `accountState` from `.commandcode/skills/control-ai-browsers/scripts/control.mjs:844` rather than a second copy of the rule. A mutant that points the run at a `.browsers/` profile, or at a profile whose `Preferences` names an account or does not parse, reddens before the persistent context is launched, with no assertion driven. | met | apps/angular-ai-devtools-extension-e2e/src/profile-guard.ts:31,255-320,327-433, apps/angular-ai-devtools-extension-e2e/src/extension-context.ts:49-70, apps/angular-ai-devtools-extension-e2e/src/extension-proof.spec.ts:735-745, scripts/extension-profile-guard.test.mjs, .gitignore:11,17, .commandcode/skills/control-ai-browsers/scripts/control.mjs:844 |

## Contents

- build/evidence.json
- build/verify-T001.log
- build/verify-T002.log
- build/verify-T003.log
- build/verify-T004.log
- build/verify-T005.log
- build/verify-T006.log
- build/verify-T007.log
- build/verify-T008.log
- build/verify-T009.log
- build/verify-T010.log
- build/verify-ledger.jsonl
- intent/INTENT.md
- plan/PLAN.md
- research/DOCS-AUDIT.md
- research/INSPECT-DELTA.md
- research/SYNTHESIS.md
- review/FINAL.md
- review/PATCH-FINDINGS.md
- review/final-gap-1.md
- review/wave-1.cycle1.md
- review/wave-2.cycle1.md
- review/wave-3.cycle1.md
- review/wave-4.cycle1.md
- review/wave-5.cycle1.md
- review/wave-6.cycle1.md
- review/wave-7.cycle1.md
- review/wave-8.cycle1.md
- tasks/T001-measure-the-loaded-extension-in-playwright-and-publish-the-p.md
- tasks/T002-prove-extension-load-the-panel-bundle-basehref-and-the-relay.md
- tasks/T003-state-the-devtools-panel-limit-once-and-scan-the-playwright-.md
- tasks/T004-give-each-run-its-own-throwaway-profile-and-refuse-a-shared-.md
- tasks/T005-add-the-mutants-that-prove-each-criterion-s-check-bites.md
- tasks/T006-write-this-milestone-s-verdict-claims-census-and-its-record.md
- tasks/T007-re-derive-the-gate-shape-and-record-shape-records-the-milest.md
- tasks/T008-re-derive-the-stability-record-and-run-the-project-verify.md
- tasks/T009-land-this-milestone-s-recordings-manifest-row-and-prove-the-.md
- tasks/T010-make-the-junction-mutant-create-the-shared-root-it-points-at-and-remove-only-what-it-created.md

## Notes

- none
