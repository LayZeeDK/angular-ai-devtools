# Final Review — M072 ds-services

<!-- Every command below was run in the review-final verify sidecar checked out at
     the reviewed head, against the tree it contains: `node scripts/ensure-sidecar-deps.mjs`,
     then `npx nx run angular-ai-devtools:build-extension` (the panel build the walkthrough
     drives), then the suites named in each Check, then the browser walkthrough of the
     panel surface with Playwright driving the built extension at chrome-extension://hajfbngjghbfbjkcigmiepecjdekgcmi/panel/index.html.
     The sidecar carried no other uncommitted change. The project Verify evidence is
     .project/build/verify-ledger.jsonl's entry at this head: exit 0 for the full chain
     (ensure-sidecar-deps, build-extension, npm run check, npm test 2471 of 2471, held-out
     corpus 22 suites, 22 passed, 85 tests). The one numbered gap, .project/review/final-gap-1.md
     (Risk: project Verify), passes at the same head. The five wave reviews
     wave-1..wave-5.cycle1.md all carry Wave verdict: pass at this head. -->

Reviewed HEAD: c1d90b39de9fc3132c919a42104f4d706ccdbdcc
Overall verdict: pass

## Success criteria

### SC1 — `confirm(request)` resolves `true` when the dialog is accepted and `false` when it is dismissed, proven by driving both answers; a mutant that resolves a constant reddens naming the branch it collapsed.

- **Verdict**: met
- **Surface**: panel
- **Check**: the plan's panel walkthrough, driven at the reviewed head in the review-final sidecar — `npx nx run angular-ai-devtools:build-extension` built the panel, then Playwright loaded the built extension (runtime id `hajfbngjghbfbjkcigmiepecjdekgcmi`), opened `chrome-extension://hajfbngjghbfbjkcigmiepecjdekgcmi/panel/index.html`, navigated the panel's own router to the existing `/lint` surface (history pushState plus a popstate the router answers; the URL read back `/panel/lint` and the lint pane rendered under the shell), clicked the shell's `.panel-shell-confirm` control, asserted the CDK dialog over the panel with the request's own title, body and the two answers as its only exits, clicked `Accept`, then reopened the dialog and pressed `Escape`; both driven answers were then re-proven by the suites `npx nx run angular-ai-devtools:test --include=**/panel-confirm.service.spec.ts --include=**/panel-shell.component.spec.ts --include=**/panel-toast.service.spec.ts --include=**/panel-tooltip.spec.ts --include=**/panel-clipboard.service.spec.ts` (5 files, 16 tests, all passed) and the constant-mutant half by `node --test scripts/panel-confirm-gate.test.mjs` (13 tests over the two node suites, 13 passed, 0 failed)
- **Observed**: the dialog opened over the panel — its text read `Confirm action`, `Do you want to continue with this action?`, with `Dismiss` and `Accept` as the two answers — and the shell control behind it stayed on the page, with no browser modal and no page dialog event ever fired. Clicking `Accept` printed `Confirm answer: true` in the shell's own result line, the dialog container was gone, and the URL stayed `/panel/lint`. Pressing `Escape` on the reopened dialog printed `Confirm answer: false`, the dialog container was gone, and the URL still read `/panel/lint` — the dismissal settled the promise rather than hanging. The surface prints the resolved boolean (`Confirm answer: true` / `Confirm answer: false`) rather than the plan's States prose word `accepted`/`dismissed`; both states are distinct on the surface, which is what SC1's clauses require, and the resolution itself is the criterion's wording. The constant mutant reddens naming the collapsed branch: `panel-confirm-gate`'s own pin states a mapping collapsed to `return true;` reddens naming the dismiss branch and `return false;` naming the accept branch, and its test `a mapping collapsed to one constant reddens naming the branch it collapsed` passed in the sidecar run.
- **Reference**: apps/angular-ai-devtools/src/app/panel-confirm.service.ts (the `return result === true;` mapping), apps/angular-ai-devtools/src/app/panel-confirm.service.spec.ts:1-157 (the two driven answers and the Escape settlement), scripts/panel-confirm-gate.test.mjs (the constant mutant and its branch-naming red), .project/build/verify-T002.log:38-47 (the same suite green at T002's verify), .project/review/final-gap-1.md (Risk: project Verify, Gap verdict: pass)
- **Finding**: none
- **Fix direction**: none

### SC2 — No surface calls `window.confirm`, `window.alert` or a page protocol message, proven by a guard that reddens when a mutant adds one and names the file and line that added it.

- **Verdict**: met
- **Check**: `node --test scripts/panel-services-guard.test.mjs` at the reviewed head in the review-final sidecar (its scan, its zero finding and its page-protocol mutants), beside the walkthrough's own observation that no page dialog event fired while the confirm gate was driven on the panel surface
- **Observed**: the guard scanned 145 source files under `apps/` and `extension/` (skipping the test shapes the builds treat as tests) and found zero page-protocol calls, with its own exemption list empty; the walkthrough's dialog-event probe never saw the page's `dialog` event while the gate was driven, so no browser-native confirm stood behind the CDK dialog. The mutant half is the guard's own: a page-protocol call added to a source file reddens naming the file and the mutant's own line, and an exemption added to the guard's list reddens naming the exempted file, so the guard cannot be widened — both tests passed in the sidecar run (13 tests, 13 passed, 0 failed).
- **Reference**: scripts/panel-services-guard.test.mjs (the two-tree scan and its page-protocol and exemption mutants), .project/build/verify-T003.log:2-13 (the same scan at T003's verify: 145 files, zero calls, empty exemption list), research/raw/m072-ds-services-measurement.json `commands` group (the zero-count readings the guard turns into a rule)
- **Finding**: none
- **Fix direction**: none

### SC3 — Toast, tooltip and clipboard each have exactly one definition, reachable from a surface, and a mutant that copies one reddens naming both definitions — including the clipboard's own unavailable case, which reports `cannot-tell` rather than success or an exception.

- **Verdict**: met
- **Check**: `node --test scripts/panel-services-guard.test.mjs` (the one-definition census and its copy mutants) and `npx nx run angular-ai-devtools:test --include=**/panel-toast.service.spec.ts --include=**/panel-tooltip.spec.ts --include=**/panel-clipboard.service.spec.ts --include=**/panel-shell.component.spec.ts` at the reviewed head in the review-final sidecar, which drive the rendered controls through the shell every panel route renders
- **Observed**: the guard counted exactly one definition for each of the four behaviours in the files the milestone names — PanelToastService once (panel-toast.service.ts), PanelTooltipDirective once (panel-tooltip.ts), PanelClipboardService once (panel-clipboard.service.ts), PanelConfirmService once (panel-confirm.service.ts) — and a copy of any of them reddens naming the original and the copy by file and line, as does a duplication inside one file and a native `title` used as a tooltip (all eight guard tests passed). The rendered suites drove the surface: the shell's toast control raised one message through the one `.panel-toast-message` outlet (drawn once, replaced rather than queued), the tooltip showed on focus as the one `.panel-tooltip` element carrying the attribute's own text, and the clipboard drove its three answers — `copied` only after the write resolved, `cannot-tell` with `clipboard-unavailable` when the document has no `navigator.clipboard`, and `cannot-tell` with `write-rejected` when the write rejects — with the mutants for a success nobody observed, a thrown absence and an `execCommand` fallback each reddening their pin. 16 tests over the five spec files passed, 0 failed.
- **Reference**: scripts/panel-services-guard.test.mjs (the per-service ceiling of one and its copy and title mutants), apps/angular-ai-devtools/src/app/panel-clipboard.service.ts (the `navigator.clipboard`-only writer and its `cannot-tell` answers), .project/build/verify-T003.log:6-17 and :45-62 (the same census and suites green at T003's verify)
- **Finding**: none
- **Fix direction**: none
