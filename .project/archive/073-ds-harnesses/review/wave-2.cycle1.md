# Review — wave 2, cycle 1

Cycle: 1
Depth: full
Wave verdict: pass
Tasks reviewed: 1
Reviewed HEAD: 971843d209c80072a1ecc06f4d7dc2a6e1fcba52

## T002 — Declare the two harnesses and land the shell harness that drives its rendered output: pass

- ✅ `npx nx run angular-ai-devtools:test && node --test scripts/panel-harness-declaration.test.mjs && npx prettier --check apps/angular-ai-devtools/src/app/panel-harnesses.ts apps/angular-ai-devtools/src/app/panel-shell.harness.ts apps/angular-ai-devtools/src/app/panel-shell.harness.spec.ts scripts/panel-harness-declaration.test.mjs scripts/gate-integrity.test.mjs && npm run check` passed at 473a8924 (verify ledger)
- ✅ Landed as `84d040e10c431436d6994581479cff194d3e941a` ("T002: Declare the two harnesses and land the shell harness that drives its rendered output"), classified proven-landed with no reasons by `build_state.py verify-landed` at HEAD 971843d209c80072a1ecc06f4d7dc2a6e1fcba52.
- ✅ `apps/angular-ai-devtools/src/app/panel-harnesses.ts:25-38` — the one declaration carries exactly two rows, `PanelShellHarness` driving `PanelShellComponent` mounted at `section.panel-shell` claiming HAR-1, and `AnswerBlockHarness` driving `AnswerBlockComponent` mounted at `app-answer` claiming HAR-2.
- ✅ `.project/build/verify-T002.log:104-120` — the declaration guard passed 8 tests, 0 fail: declares PANEL_HARNESSES exactly once (duplicate-declaration mutant reddens), no second harness-row array in apps/ or scripts/, exactly two rows and neither empty, each row names a harness file that exists and a mount the tree ships, distinct claims, and no spec or script spells both claim ids as its own literals.
- ✅ `.project/build/verify-T002.log:87-103` with `apps/angular-ai-devtools/src/app/panel-shell.harness.spec.ts:83-125` — the shell harness loads through `TestbedHarnessEnvironment.loader(fixture)`, drives the toast and copy controls and reads the messages the DOM rendered inside `section.panel-shell` (null before, "Panel shell controls are ready" after the toast click, "Copied to the clipboard" after the awaited copy answer landed); the cannot-tell toast is read at `:127-145` and the confirm answer at `:147-182`.
- ✅ `apps/angular-ai-devtools/src/app/panel-shell.harness.spec.ts:184-226` (E2) — the sibling mounted beside the shell the way the router outlet is is outside `section.panel-shell`, and the harness reads only inside it; `panel-shell.harness.spec.ts:33-36` with `:105-125` (E4) — the copy toast is read after the awaited answer lands, so a synchronous pre-click read reddens.
- ✅ `.project/build/verify-T002.log:90-91` — the app's own vitest project closed 42 files, 465 tests, 0 fail with the new shell harness suite among them (`:41` shows panel-shell.harness.spec.ts 6 tests passing), and the header text of that suite states the jsdom limit in its own words (`panel-shell.harness.spec.ts:10-11`).

## Intent coverage

### SC1 — Each of the two claimed harnesses loads through `TestbedHarnessEnvironment` against the surface it claims and drives that surface's rendered output: the shell harness clicks the confirm, toast and copy controls that `app.html:1` mounts and reads the answer and the toast message the DOM renders, and the answer-block harness writes an answer into a mounted `app-answer` and reads the paragraph it renders. Each harness resolves its subject from the mount the tree ships rather than from a selector it invented, and a mutant that points either harness at the other's surface reddens naming the harness, the surface it was pointed at, and the surface it claims.: pass

- ✅ T002's shell half: the harness's `hostSelector` is the declared mount `section.panel-shell` read from `PANEL_HARNESSES` (`apps/angular-ai-devtools/src/app/panel-shell.harness.ts:21-29` and `:37`), not an invented selector, and the spec asserts the declared mount is the element the mounted shell actually renders (`panel-shell.harness.spec.ts:67-81`).
- ✅ T002's driven half: confirm, toast and copy are clicked through the harness and the rendered confirm answer and toast message are read from the DOM inside `section.panel-shell` (`.project/build/verify-T002.log:87-103` spec lines `:83-103`, `:105-125`, `:147-182`).
- ✅ The answer-block half of this criterion is T003's (plan `## Intent coverage` row `SC1 T003 AC3/AC8`); it is reviewed and passed in wave-3.cycle1.md, so the criterion as a whole has both its halves landed and green at this HEAD.

### SC3 — The harness list is one declaration, read by the suite rather than restated: one source constant naming each harness, the component it drives and the HAR claim it carries, with every other reader — the suite, the documents — reading that constant. A mutant that duplicates the declaration — a second constant, a second table, or the suite spelling the two claims itself — reddens naming both copies, and a declaration carrying zero harnesses reddens naming the emptiness rather than passing as agreement.: pass

- ✅ The constant is declared once at `apps/angular-ai-devtools/src/app/panel-harnesses.ts:25-38` and the guard reads it rather than restating it: `.project/build/verify-T002.log:104-120` shows 8 guard tests including "declares PANEL_HARNESSES exactly once (E7: duplicate-declaration mutant)" and "carries exactly two rows and neither is empty (E8: emptied-declaration mutant)".
- ✅ The suite reads, not spells: both harness classes and both specs resolve their subject and claim from `PANEL_HARNESSES` (`panel-shell.harness.ts:19-29`, `panel-shell.harness.spec.ts:24-31`, and the guard's own literal check at `.project/build/verify-T002.log:111` — "no spec or script spells both claim ids as its own literals instead of reading the declaration").
- ✅ The duplicate and emptied mutants that prove the guard bites are T004's rows (`SC3 T004 AC1/AC2`), reviewed in wave-4.cycle1.md; T002's half of the criterion — the one declaration and the guard that reads it — is landed and green at this HEAD.
