# Archive — 076-storybook-story-gap

Milestone: storybook-story-gap
Shipped: 2026-12-15
Final verdict: all criteria met; project verify passed
Waves: 8  Tasks: 8 done / 8 total  Review cycles used: 1/1/1/1/1/1/1/1
Carried forward: 47 DOCS-AUDIT ruling(s)

## Success criteria at ship

| Criterion | Verdict | Evidence |
|-----------|---------|----------|
| A component is named as having no story when the component record names it and no story in the story index answer matches it through the derived join key: the component record is the shape `extension/component-search.js` already reads (`{ components: [{ name, instanceCount }], source }` — the record the panel's `components` surface lists), each entry's `name` is the identifier the panel already carries (the host element's tag name lowercased, or the constructor's class name lowercased where no host element is available: `research/raw/m047-names-and-absences.json`; `extension/agent-main.js:1294-1311`), and the story index answer is the six-field answer M075 ships (`extension/storybook-index.js:198-207`) whose rows carry each story's own `id` and `title`. The join key is derived and asserted, never assumed: a story's derived component name is the leading segment of its `id` before the first `--` (the whole `id` where it carries no `--`), compared code-point for code-point with a component's `name` — no trimming, case-folding, Unicode normalisation, substring matching or title matching. A component the record names whose `name` no story's derived name equals is named on the join's answer and rendered by the panel surface `story-gap` (a route declared in `PANEL_SURFACES` and installed by the shared loader in `panel-demo.ts`, rendered by a display module with no runtime imports) with that component's own `name` as the record carries it, once per distinct name in the component record's own order; a component whose name a story's derived name equals is not named there. No component record in this repository carries a selector field at this head (measured in C3), so the roadmap's "selector" is the component `name` the record carries. A mutant that reports an uncovered component as covered — dropping it from the uncovered list or matching it by a title, a substring, a case-fold or any key other than the derived key — reddens naming the component. | met | extension/story-gap.js:322-395, scripts/story-gap.test.mjs:969-1033, :1176-1302, :1785-1969, scripts/story-gap-mutants.test.mjs:1208-1414, research/raw/m076-story-gap-inputs.json:14-83, .project/review/final-gap-1.md, .project/build/verify-ledger.jsonl entry ca73069dcdd0c467454d206f5daa48839597e902 |
| A story in the story index answer whose derived component name matches no component `name` the component record carries is named with its own `id` verbatim on the join's answer and rendered by the panel surface `story-gap`, one row per index entry in the index's own order, never merged or dropped; two entries sharing an `id` or a `title` stay separate rows because they are separate entries, and the human `title` is never the join key (an entry whose `title` equals a component's `name` but whose id's derived name matches no component is named by its `id`, and an entry whose id's derived name matches a component is covered even when its `title` is unrelated). A story whose derived name equals a component's `name` is not named there, and a readable index carrying zero stories names no unknown-component story, stated as zero unknown stories and never as an input absence. A mutant that drops an unknown-component story reddens naming its `id`. | met | extension/story-gap.js:316-395, scripts/story-gap.test.mjs:989-1302, :1971-2105, scripts/story-gap-mutants.test.mjs:1415-1564, research/raw/m076-story-gap-inputs.json:14-83, .project/review/final-gap-1.md |
| The join's answer and the panel surface `story-gap` name no remedy, no suggested story, no scaffolded file and no generated file — and no cause, template or instruction to write one: every line the pane writes is a label or a value the answer carries, a gap row carries only the component `name` or the story `id`, and a named absence carries only its reason word. A mutant that adds a remedy, a suggested story or a generated file to the answer or the pane reddens naming it; the charter veto "No code generation of any kind" stands (`.project/CHARTER.md:58-60`). | met | apps/angular-ai-devtools/src/app/panel-story-gap.ts:92-219, apps/angular-ai-devtools/src/app/panel-demo.spec.ts:12246-12344, scripts/story-gap-mutants.test.mjs:978-1207, :1963-2025, extension/story-gap.js:152-160, extension/manifest.test.mjs:204-218, .project/CHARTER.md:58-60 |
| An input the join cannot read answers a named absence, never an empty gap answer, and a readable pair answers its gap or covered state, never an absence: a story index answer in M075's `storybook-absent` or `index-unreadable` state answers that state's own reason word (`no-storybook-preview-global`, `story-index-unreadable`, or `reading-not-taken` where the join was given no readable story index answer) with no component row and no story row and never every component uncovered; a component record whose `source` is not readable answers its own closed reason word (`agent-not-installed`, `no-profiler`, `enumerate-without-getter`, `unreadable-source`, `unreadable-record` — `extension/component-search.js:48-54`) with no row of either kind, and a record entry with no usable `name` makes the record `unreadable-record`, never dropped; where both inputs are unreadable the story index absence is answered first; a readable index carrying zero stories names every component the record carries as having no story; a readable record carrying zero components names every story as naming an unknown component; a readable pair where every component matches a story and every story matches a component answers both lists empty as a stated covered answer and never as an absence. The join reads only the two inputs it is handed — no DOM, no page global, no URL, no network, no third record — and the pane reads no page, record or global. The panel surface `story-gap` renders each of these states and both gap rows verbatim, and its sample fact is the shipped join's own answer over a recorded fixture pair — the recorded story index `research/raw/m075-storybook-preview.json` (`fixture.storyIndex`) beside a recorded component record — re-derived node-side by `panel-demo.spec.ts` and carrying at least one component with no story and at least one story naming an unknown component. | met | apps/angular-ai-devtools/src/app/panel-story-gap.ts:67-223, apps/angular-ai-devtools/src/app/panel-demo.ts:78, :1471-1536, apps/angular-ai-devtools/src/app/panel-demo.spec.ts:11481-12360, apps/angular-ai-devtools/src/app/app.routes.ts:79, apps/angular-ai-devtools/src/app/app.spec.ts:565-578, scripts/panel-routes.test.mjs:41, :705, :1920-2004, scripts/panel-copy.test.mjs:1223-1300, research/raw/m061-surface.json:19-32, :394, research/raw/m076-story-gap-inputs.json, research/raw/m076-verdict-claims.json, .project/review/final-gap-1.md, .project/build/verify-ledger.jsonl entry ca73069dcdd0c467454d206f5daa48839597e902 |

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
- tasks/T001-measure-the-recorded-inputs-and-publish-the-fixture-pair.md
- tasks/T002-publish-the-pure-story-gap-join.md
- tasks/T003-render-the-story-gap-on-one-panel-surface.md
- tasks/T004-add-the-mutants-that-prove-each-criterion-s-check-bites.md
- tasks/T005-write-this-milestone-s-verdict-claims-census-and-its-record.md
- tasks/T006-land-the-recordings-manifest-row-and-prove-the-manifest.md
- tasks/T007-re-derive-the-shape-records-this-milestone-stales.md
- tasks/T008-re-derive-the-stability-record-and-run-the-project-verify.md

## Notes

- none
