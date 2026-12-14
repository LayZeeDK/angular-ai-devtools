# FINAL — M070 ds-explainer-shell

Reviewed HEAD: 51aac4b09e6e143afcba88ba86e3559fa117fec9
Branch: gsd-path/M070 · Milestone: ds-explainer-shell

Overall verdict: pass

Risk 1 — project Verify: pass — `node scripts/ensure-sidecar-deps.mjs && npx nx run angular-ai-devtools:build-extension && npm run check && npm test` exited 0 at this head (`result: pass`, recorded 2026-12-14T02:39:01Z, `.project/build/verify-ledger.jsonl` entry for 51aac4b09e6e143afcba88ba86e3559fa117fec9); `.project/review/final-gap-1.md` (Reviewed HEAD 51aac4b09e6e143afcba88ba86e3559fa117fec9) carries the matching `Gap verdict: pass`, waves 1–8. The eight `.project/review/wave-N.cycle1.md` reviews all read `Wave verdict: pass` with real command and log evidence, none placeholder.

## Success criteria

### SC1 — All six surfaces render their answer through one shell, and a mutant that reintroduces a local answer block in any one of them reddens naming that surface.

- **Verdict**: met
- **Surface**: panel
- **Check**: `node scripts/ensure-sidecar-deps.mjs && npx nx run angular-ai-devtools:test --include=**/explainer-answer-record.spec.ts` and `node --test scripts/answer-block.test.mjs`, both run by this review in the verify sidecar at the reviewed head.
- **Observed**: the walkthrough opened all six of the panel's explainer surfaces (the panel route table's eager explainer components) through the app's TestBed harness, drove each one's explain affordance and read the rendered DOM: `research/raw/m070-answer-blocks.json: 9 site(s) across 6 surface(s) re-derived; 5 classed, 4 unclassed`. Every answer paragraph rendered through the one shell — all six components import and render `AnswerBlockComponent` (selector `app-answer`, template `<p [class]="className()" data-testid="ai-answer">{{ value() }}</p>`): `n1-update-cause.component.ts:9`, `n2-signal-provenance.component.ts:5`, `n3-di-doctor.component.ts:8`, `error-explainer.component.ts:15`, `interop.component.ts:9`, `stale-view.component.ts:7` — and n1 rendered all three of its sites across both of its blocks, n2 its two, the other four one each. The mutant that writes a paragraph back into a surface template reddened naming that surface and the definition: `second-definition mutant: refused in all six surfaces — n1-update-cause, n2-signal-provenance, n3-di-doctor, error-explainer, interop, stale-view`, with the per-surface local-literal ceilings all at zero (`the six surfaces: n1-update-cause, n2-signal-provenance, n3-di-doctor, error-explainer, interop, stale-view; 9 site(s); ceiling 0 of 9`). E1 (empty): the same drive reported `0 answer paragraph(s) in pristine mounts` — a null answer renders no paragraph at all, and the guard-cut mutant reddened naming the empty value. N2: the walkthrough's shell owns only the answer block — `no picker and no chain in apps/angular-ai-devtools/src/app/answer-block.component.ts` — and the answer text is the site's own `{{ value() }}`; the shell invents none.
- **Reference**: apps/angular-ai-devtools/src/app/answer-block.component.ts:48-55; scripts/answer-block.test.mjs:99-109,574,690; apps/angular-ai-devtools/src/app/explainer-answer-record.spec.ts:20-27
- **Finding**: none
- **Fix direction**: none

### SC2 — Each surface's answer block and explain affordance are identical to the record taken before the move, asserted against a recording this milestone writes, with the two component specs left unedited.

- **Verdict**: met
- **Surface**: panel
- **Check**: `node scripts/ensure-sidecar-deps.mjs && npx nx run angular-ai-devtools:test --include=**/explainer-answer-record.spec.ts` (walkthrough drive, record comparison) and `git log --oneline afc53d35..HEAD -- apps/angular-ai-devtools/src/app/n1-update-cause.component.spec.ts apps/angular-ai-devtools/src/app/n3-di-doctor.component.spec.ts`, run by this review in the verify sidecar at the reviewed head.
- **Observed**: the walkthrough drive compared each of the nine sites' live rendered markup — paragraph and the explain affordance that produced it — with the record taken before the move: `is exactly what this head renders: all nine sites re-driven and compared` passed, after setting the compiler's `_ngcontent-…` attribute aside on both sides and demanding byte equality of everything else, class, `data-testid`, attribute order and the single spaces included. E2 (ordering): the record is the pre-move truth taken at `capture.head` `bf17c8ce5f303194f0ce918d9628047c384b3e5a` (research/raw/m070-answer-blocks.json:11), declared held there by `capture.reading` (:15) rather than re-stamped at the post-move head. N1: the spec-history command printed nothing — no task edited `n1-update-cause.component.spec.ts` or `n3-di-doctor.component.spec.ts` since the milestone base. N3: the two negative controls still see every other byte — `unaccounted-byte mutant: … carries class="ai-answers" in research/raw/m070-answer-blocks.json and class="ai-answer" in this render` and `moved-markup mutant: … carries class="ai-answer " …` both reddened naming the site and the attribute, so a restyle the exclusion does not account for is reported, never absorbed.
- **Reference**: research/raw/m070-answer-blocks.json:11,15; apps/angular-ai-devtools/src/app/explainer-answer-record.spec.ts:29-49; .project/review/wave-3.cycle1.md (SC2)
- **Finding**: none
- **Fix direction**: none

### SC3 — The shell has exactly one definition; a mutant that adds a second reddens naming both files.

- **Verdict**: met
- **Surface**: panel
- **Check**: `node --test scripts/answer-block.test.mjs` and `git ls-files apps/angular-ai-devtools/src/app/answer-block.ts apps/angular-ai-devtools/src/app/answer-block.component.ts`, run by this review in the verify sidecar at the reviewed head.
- **Observed**: the mutant suite printed `one definition in apps/angular-ai-devtools/src/app/answer-block.component.ts; no local literal remains: all nine sites render through it`, and `git ls-files` returned only `answer-block.component.ts` — the T002-era `answer-block.ts` is deleted from the tree. The restored-module mutant reddened naming both files verbatim: `restored-module mutant: defect: apps/angular-ai-devtools/src/app/answer-block.ts constructs 1 answer paragraph(s) beside apps/angular-ai-devtools/src/app/answer-block.component.ts, which already defines the one block`. E3/N4 (boundary, no local copy beside the shell): a copy inside any other component is a second definition too — `new-file mutant: defect: app.ts constructs 1 answer paragraph(s) … a second definition — apps/angular-ai-devtools/src/app/answer-block.component.ts already defines the one block` — and no surface carries a local copy (all six ceilings at 0).
- **Reference**: apps/angular-ai-devtools/src/app/answer-block.component.ts:46-55; scripts/answer-block.test.mjs:615-760; .project/review/wave-6.cycle1.md (SC3)
- **Finding**: none
- **Fix direction**: none

### SC4 — The shell carries no picker and no chain of its own, and a mutant that gives it either reddens naming the surface whose own picker it would replace.

- **Verdict**: met
- **Surface**: panel
- **Check**: `node --test scripts/answer-block.test.mjs` and `node scripts/ensure-sidecar-deps.mjs && npx nx run angular-ai-devtools:test --include=**/explainer-answer-record.spec.ts`, run by this review in the verify sidecar at the reviewed head.
- **Observed**: the walkthrough drive rendered each surface with its own picker and chain untouched in its own template, and the mutant suite derived the owners from the six surface sources and refused them in the shell: `no picker and no chain in apps/angular-ai-devtools/src/app/answer-block.component.ts; pickers: n1-update-cause, n2-signal-provenance, n3-di-doctor; chains: n1-update-cause, n2-signal-provenance`. A mutant giving the shell a picker reddened naming the surface whose own it would replace — `picker mutant: … a block that rendered one would replace the picker of n1-update-cause, which is the shell this milestone refuses` — and likewise for the chain: `chain mutant: … the chain of n1-update-cause …`. E4 (boundary): the surfaces keep their own picker and their own chain and the shell renders neither on their behalf; N5: the owners are derived from the six surfaces' own templates, so no picker or chain was invented for the three surfaces (error-explainer, interop, stale-view) and two chains' surfaces that carry neither.
- **Reference**: scripts/answer-block.test.mjs:566-613; apps/angular-ai-devtools/src/app/answer-block.component.ts:25-29; .project/review/wave-6.cycle1.md (SC4)
- **Finding**: none
- **Fix direction**: none
