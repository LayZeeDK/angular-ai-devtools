# Review — wave 4, cycle 1

Cycle: 1
Depth: full
Wave verdict: pass
Tasks reviewed: 1
Reviewed HEAD: 41d907a77a5502c37e6ec817b18e9b96063bc16b

## T004 — Add the mutants that prove each criterion's check bites: pass

- ✅ `node --test scripts/story-explain-mutants.test.mjs scripts/story-explain.test.mjs && npm run check && npx prettier --check scripts/story-explain-mutants.test.mjs scripts/gate-integrity.test.mjs extension/story-explain.js src/panel/story-explain-view.ts apps/angular-ai-devtools/src/app/story-explain.component.ts research/raw/m077-story-explain-inputs.json` passed at ad64c2a5 (verify ledger)

- ✅ `scripts/story-explain-mutants.test.mjs` is 3662 lines and passes at review head 41d907a7 (27 tests, 27 pass, 0 fail; 8 suites): it loads the committed join from its own text in a bare `node:vm` context, evaluates the committed view and component under node's type stripping, reads `research/raw/m077-story-explain-inputs.json` (5486 bytes sha256 `e09361aa95935ee1120328a147ce97e4138f5531dfef234e2d09cda95a8be701`), runs the untouched join, view, component and the landed join suite (32 tests) first (`scripts/story-explain-mutants.test.mjs:1580-1693`), refuses an empty, missing or comment-only search space by name (`:3268-3392`), and closes with 8 real files byte-identical by sha256 and 4 throwaway copies removed (`:3622-3660`).

- ✅ SC1 mutants at `scripts/story-explain-mutants.test.mjs:1695-2331` redden naming the field, key, row or value they moved: a dropped seventh field (observed, reason) at `:1696`, an eighth key `notes` at `:1742`, a dropped variant row at `:1792`, merged duplicate rows at `:1857`, a trimmed, case-folded, Unicode-normalised or HTML-interpreted value at `:1925`, and an invented or title-derived value at `:2243`; SC2 mutants at `:2334-2410` redden naming `no-declared-args` when `[]`, `{}`, `0` or an invented arg stands in place of the absence; SC3 mutants at `:2441-2560` redden naming the number reported against the index's own entries (the index total 3 for every story, and a hardcoded 2 on the story whose index entries yield 1), each proved red against the untouched files first.

- ✅ SC4 mutants at `scripts/story-explain-mutants.test.mjs:2563-2911` redden naming the key, string, absence or token added: `remedy`, `suggestedStory` and `generatedFile` fields on the join answer at `:2641`; seven sentences (remedy, suggested story, scaffolded file, generated file, template, cause, command) on copies of the view and component at `:2697`; a sentence line added to the view output at `:2763`; and an absence replaced with an empty explanation `{}`, an empty variant list `[]` or a count `0` across each named absence at `:2815`; every line the view writes across every state is held to a label from its own table joined to a value the answer carries at `:2564-2640`.

- ✅ SC5 mutants at `scripts/story-explain-mutants.test.mjs:2913-3210` redden naming what they moved: an automatic `explainFacts` call and a missing `data-testid="explain"` affordance at `:3082`, a fact list carrying a page, record or user value at `:3134`, and an invented answer rendered when no call was made at `:3182`; the component spec's substitution of `ExtensionPromptService` with `useValue` and its naming no real `LanguageModel` is proved at `:3040-3081`.

- ✅ The purity scan at `scripts/story-explain-mutants.test.mjs:3212-3549` strips comments and reports 0 findings over the committed join (6125 code characters), view (3911) and component (4379), with the join's only global writes `["globalThis.angularAiStoryExplain","globalThis.storyExplain"]`; mutant copies redden naming each added token — join `document`, `iframe.html`, `https://`/`fetch(`, `Date`, `research/raw/m075-storybook-preview.json`; view `location`, `document`; component `research/raw/m075-storybook-preview.json`, `window`, `location` — and an empty search space is refused by name at `:3268-3392`.

- ✅ The `SUITE_DIFF_REASONS` row for `scripts/story-explain-mutants.test.mjs` sits at `scripts/gate-integrity.test.mjs:6291` appended after the last block, the suite holds its own row present, once and well-formed and reddens on a copy without it at `scripts/story-explain-mutants.test.mjs:3552-3620`, and `node --test scripts/story-explain-mutants.test.mjs scripts/story-explain.test.mjs` passes at review head 41d907a7 (27 + 32 tests, 0 failures); commit db614619 changed only the task file, this suite, the gate row and the re-derived measurement record, with no product source, dependency or manifest changed.

## Intent coverage
