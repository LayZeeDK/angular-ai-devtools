# Archive — 077-storybook-story-explain

Milestone: storybook-story-explain
Shipped: 2026-12-16
Final verdict: all criteria met; project verify passed
Waves: 8  Tasks: 8 done / 8 total  Review cycles used: 1/1/1/1/1/1/1/1
Carried forward: 47 DOCS-AUDIT ruling(s)

## Success criteria at ship

| Criterion | Verdict | Evidence |
|-----------|---------|----------|
| A story in the M075 story index answer is explained with every field the index carries for it and every value derived from those fields, verbatim, by the pure join `extension/story-explain.js` (`storyExplain(storyIndexAnswer, storyId)`, published as `globalThis.angularAiStoryExplain` and `globalThis.storyExplain`) and rendered by the panel surface `story-explain`: the answer carries exactly the seven fields `state`, `story`, `variants`, `variantCount`, `argsAbsence`, `reason` and `observed` and no eighth; in its `explained` state `story` is `{ id, title, component, variant }` where `id` and `title` are the matched entry's own strings copied verbatim, `component` is the derived component name — the leading segment of the story's `id` before the first `--`, the whole `id` where it carries none, the key rule M076 states — and `variant` is the derived variant name — the remainder of the `id` after the first `--`, or the named absence `no-variant-in-id` where the id carries no `--` or that remainder is empty; `variants` is one row per story index entry whose derived component name equals this story's derived component name, in the index's own order, each row `{ id, variant }` carrying that entry's own `id` verbatim and its derived variant name or `no-variant-in-id`, including this story's own entry and keeping two entries that share an id or a title as separate rows; and `variantCount` is the number of those rows. Every value is the exact code points the index carries or the index's own text yields — no trimming, case-folding, Unicode normalisation, HTML interpretation or numeric coercion — and the human `title` is never a key. A mutant that drops any one of these fields or rows, or reports a coerced, normalised or invented value instead of the one the index's own text yields, reddens naming the field or value it dropped or changed. | met | extension/story-explain.js:149-167,256-273,282-359`; `scripts/story-explain.test.mjs`; `scripts/story-explain-mutants.test.mjs`; `apps/angular-ai-devtools/src/app/story-explain.component.spec.ts:764-840 |
| The story index answer carries no declared args for any story at this head (measured in C1 and C2: every row carries only `id` and `title`, and no story file or Storybook application exists before M078), so the explain answer names that absence with the closed reason word `no-declared-args` in its `argsAbsence` field in the `explained` state — rather than an empty list, an empty object, a count 0 or an invented arg — and carries no args row and no args count; the panel surface `story-explain` renders `no-declared-args` verbatim. The answer states no claim about what the story exercises or does not exercise beyond the index's own absence: it never says the story has no args, never returns an empty arg list, and never names a default, a control, a type or a value the index did not carry. A mutant that returns an empty list, an empty object, a zero count or any arg the index did not carry in place of the absence reddens naming the absence it replaced. | met | extension/story-explain.js:60-61,149-167,350`; `src/panel/story-explain-view.ts:219-222`; `scripts/story-explain.test.mjs`; `scripts/story-explain-mutants.test.mjs`; `apps/angular-ai-devtools/src/app/story-explain.component.spec.ts:842-895 |
| A story's variants and variant count are the index's own entries for the story's derived component and never a hardcoded number: on the recorded M075 fixture index (`research/raw/m075-storybook-preview.json`, `fixture.storyIndex`) `storybook-fixture--default` and `storybook-fixture--labeled` — the two entries that share the derived component name `storybook-fixture` and share the markup-bearing title — each report `variantCount` 2 with those two entries as their `variants` rows in the index's own order (`default` then `labeled`), while `example--default` — the sole entry derived from `example`, whose title is the odd `storybook-fixture--labeled` — reports `variantCount` 1 with that one row; an index whose entries put three stories under this story's derived component name reports 3, while the fixture index's own total count of 3 is not any story's variant count except where the component owns all three entries; the count is the variant row list's length read from the index's own entries and is never typed, cached across inputs or taken from the index's `count` field. A mutant that hardcodes a count — including reporting the index's total story count 3 for every story — reddens naming the number it reported against the index's own entries. | met | extension/story-explain.js:326-349`; `scripts/story-explain.test.mjs`; `scripts/story-explain-mutants.test.mjs`; `apps/angular-ai-devtools/src/app/story-explain.component.spec.ts:764-840 |
| The panel surface `story-explain` is a lazy panel route in the panel app (`apps/angular-ai-devtools/src/app/app.routes.ts`, the pattern of the lazy `interop` route) with its own component and a pure view module, and it renders the join's answer verbatim: the state word, the story's `id`, `title`, derived component name and derived variant name or `no-variant-in-id`, every variant row in the index's own order, the variant count, and the named args absence `no-declared-args`; and every input absence verbatim with no story field, no variant row and no count: a M075 `storybook-absent` answer answers state `storybook-absent` with reason `no-storybook-preview-global`; a M075 `index-unreadable` answer answers state `index-unreadable` with its own reason (`story-index-unreadable`, or `reading-not-taken` where the answer is no readable M075 answer or carries a cause outside that closed set) and never the other absence's word; a readable index with no entry whose `id` equals the requested story id exactly (including a readable index carrying zero stories, a missing id, a non-string id and an id equal only to a title or differing only in case) answers state `story-not-in-index` with reason `story-not-in-index`, never an empty explanation; a readable index whose two entries share the requested id explains the first entry in the index's own order and lists both entries among its variants. The join reads only the two inputs it is handed — the M075 story index answer and the story id — with no DOM, no page global, no URL, no clock, no network and no third record, writes nothing into either input and answers deep-equal on a second run; the view module and the surface read no page, record or global. The surface's sample explanation is the shipped join's own answer over the recorded M075 fixture index re-derived node-side by its own spec, and the surface's route and component are named in the route enumerations (`app.spec.ts`, `page-picker.component.spec.ts`, `chat-entry.component.spec.ts`) and the M061 surface census ordered-path count re-derived by its own writer. The surface writes no remedy, no suggested story, no scaffolded or generated file, no cause, no template and no command: every line it writes is a label from its own table and a value the answer carries (charter veto, `.project/CHARTER.md:58-60`), and no criterion, assertion or test title claims the DevTools panel was driven or that Playwright reached it. | met | apps/angular-ai-devtools/src/app/app.routes.ts:18-112,113-149`; `apps/angular-ai-devtools/src/app/story-explain.component.ts:103-188`; `src/panel/story-explain-view.ts:59-233`; `apps/angular-ai-devtools/src/app/story-explain.component.spec.ts:764-1678`; `research/raw/m061-surface.json`; `.project/plan/PLAN.md` `## Surface contract` panel — T003 |
| The panel-local Prompt API answer is obtained only on an explicit user action on the `story-explain` surface and never on load or automatically: the surface renders a request affordance (`data-testid="explain"`), and on the request it hands the panel-local Prompt API — through the panel's own `ExtensionPromptService` (`globalThis.LanguageModel` in the panel, never the page's, per `.project/CHARTER.md:92-94`) — exactly the short fact list shaped from the explain answer's own fields (the story's `id`, `title`, derived component name, derived variant name or `no-variant-in-id`, each variant row's `id` and variant name, the variant count, and the named absence `no-declared-args`), with no page data, no record and no user data beyond that fact list, and renders the answer when one arrives; with no `LanguageModel` in the panel it makes no call, states the capability absence and invents no answer (the five-state capability guidance is M079's, `.project/ROADMAP.md:2676-2703`); and for a story in an absence state (no explained story) it offers no request and makes no call. A mutant that calls the model without an explicit request, sends a value outside that fact list, sends a page or record value, or renders an answer when no call was made reddens naming it; the surface's proof substitutes `ExtensionPromptService` or `globalThis.LanguageModel` the way the panel's explainer tests already do, and no criterion claims a DevTools-panel drive or a real model answer. | met | apps/angular-ai-devtools/src/app/story-explain.component.ts:83-101,139-188`; `apps/angular-ai-devtools/src/app/story-explain.component.spec.ts:661-731,1475-1678`; `scripts/story-explain-mutants.test.mjs`; `.project/plan/PLAN.md` `## Surface contract` panel — T003 |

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
- build/verify-ledger.jsonl
- intent/INTENT.md
- plan/PLAN.md
- research/DOCS-AUDIT.md
- research/INSPECT-DELTA.md
- research/SYNTHESIS.md
- review/FINAL.md
- review/final-gap-1.md
- review/wave-1.cycle1.md
- review/wave-2.cycle1.md
- review/wave-3.cycle1.md
- review/wave-4.cycle1.md
- review/wave-5.cycle1.md
- review/wave-6.cycle1.md
- review/wave-7.cycle1.md
- review/wave-8.cycle1.md
- tasks/T001-measure-the-recorded-story-index-and-the-pins-a-lazy-route-touches.md
- tasks/T002-publish-the-pure-story-explain-join.md
- tasks/T003-render-the-explanation-on-one-lazy-panel-route.md
- tasks/T004-add-the-mutants-that-prove-each-criterion-s-check-bites.md
- tasks/T005-write-this-milestone-s-verdict-claims-census-and-its-record.md
- tasks/T006-land-the-recordings-manifest-row-and-prove-the-manifest.md
- tasks/T007-re-derive-the-shape-records-this-milestone-stales.md
- tasks/T008-re-derive-the-stability-record-and-run-the-project-verify.md

## Notes

- none
