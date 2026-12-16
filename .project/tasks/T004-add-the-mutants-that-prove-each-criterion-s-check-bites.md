---
id: T004
title: Add the mutants that prove each criterion's check bites
wave: 4
status: done
deps: [T002, T003]
agent: build_T004
base: 881db5f38544186bf1704733c03540f4a270d08c
worktree: null
task_branch: null
files:
  - apps/angular-ai-devtools/src/app/panel-demo.spec.ts
  - apps/angular-ai-devtools/src/app/story-explain.component.ts
  - extension/story-explain.js
  - research/raw/m077-story-explain-inputs.json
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
  - scripts/m074-verdict-claims.test.mjs
  - scripts/m075-verdict-claims.test.mjs
  - scripts/m076-verdict-claims.test.mjs
  - scripts/navigation-blocking.test.mjs
  - scripts/outlet-record-shapes.test.mjs
  - scripts/outlet-verdict-claims.test.mjs
  - scripts/recordings-manifest.test.mjs
  - scripts/story-explain-mutants.test.mjs
  - scripts/story-gap-inputs.test.mjs
  - scripts/story-gap-mutants.test.mjs
  - scripts/story-gap.test.mjs
  - scripts/storybook-mutants.test.mjs
  - scripts/teardown-leak-shapes.test.mjs
  - scripts/teardown-leak.test.mjs
  - scripts/token-baseline.test.mjs
  - scripts/tutor-answer.test.mjs
  - scripts/tutor-record-shapes.test.mjs
  - scripts/tutor-signals-shapes.test.mjs
  - src/panel/story-explain-view.ts
  - apps/angular-ai-devtools/src/app/story-explain.component.spec.ts
  - scripts/story-explain-inputs.test.mjs
  - scripts/story-explain.test.mjs
---

# T004 — Add the mutants that prove each criterion's check bites

## Context

The intent names one mutant per criterion and none of them exists yet. SC1's: a mutant dropping any
one of the seven fields or rows, or reporting a coerced, normalised or invented value instead of the
one the index's own text yields, reddens naming the field or value it dropped or changed (E1, E2, E4,
N1). SC2's: a mutant returning an empty list, an empty object, a zero count or an invented arg in
place of the named absence `no-declared-args` reddens naming the absence it replaced (E6, N2). SC3's:
a mutant hardcoding the variant count — including reporting the index total 3 for every story —
reddens naming the number it reported against the index's own entries (E8, N3). SC4's: a mutant
adding a remedy, a suggested story, a scaffolded file, a generated file, a template, a cause or a
command reddens naming the string it added, an absence rendered as an empty explanation, an empty
variant list or a count 0 reddens naming the absence it replaced, and a page, record or global read
reddens naming the token (E11, E12, E14, N4, N5). SC5's: a mutant calling the model without an
explicit request, sending a value outside the fact list, sending a page or record value, or rendering
an answer when no call was made reddens naming it (E18, E19, E20, N7). The charter's no-code-
generation veto stands (`.project/CHARTER.md:58-60`).

The files the mutants act on are the pure join `extension/story-explain.js` T002 published — which
reads only the two inputs it is handed, no DOM, no page global, no URL, no clock, no network and no
third record (E17) — the pure view module `src/panel/story-explain-view.ts` and the lazy route's
component `apps/angular-ai-devtools/src/app/story-explain.component.ts` T003 published, whose whole
copy is a label table and which read no page, record or global. The recorded fixture facts the
mutants are exercised over are the three entries and derived readings in
`research/raw/m077-story-explain-inputs.json` T001 published (which carries the M075
`fixture.storyIndex` entries verbatim). The shape to copy is `scripts/story-gap-mutants.test.mjs`:
it bootstraps the committed files from their own text, applies every mutation to an in-memory or
temporary copy, proves the untouched files pass first, and closes with a byte-identity check by
sha256 and a cleanup of every temporary copy. No DevTools-panel claim is made anywhere here (N6) and
no fixture or page-side file is written (N8).

## Approach

- Write `scripts/story-explain-mutants.test.mjs` as a `node:test` suite in the shape of
  `scripts/story-gap-mutants.test.mjs`: it loads the committed `extension/story-explain.js` from its
  own text in a bare `node:vm` context, evaluates the committed
  `src/panel/story-explain-view.ts` and `apps/angular-ai-devtools/src/app/story-explain.component.ts`
  under node's type stripping, reads `research/raw/m077-story-explain-inputs.json` for its inputs,
  refuses an empty search space by name rather than passing over nothing, and holds every real file
  it read byte-identical by sha256 at the end with every throwaway copy removed.
- The SC1, SC2 and SC3 behavioral mutants act on in-memory copies of the join, each proved red
  against the untouched join first and naming the field, row, number or absence it moved: a dropped
  seventh field or an eighth key added; a dropped variant row or a merged duplicate; a trimmed,
  case-folded, Unicode-normalised or markup-stripped id, title, component or variant name; an
  invented value or a value read from the title; an empty list, empty object, zero count or invented
  arg in place of `no-declared-args`; a hardcoded variant count including the index total 3 for every
  story. Each reddens a pin naming what it reported wrong.
- The SC4 mutants act on in-memory copies of the join, the view and the component: a `remedy`,
  `suggestedStory` or `generatedFile` field added to an answer; a sentence naming a remedy, a
  suggested story, a scaffolded or generated file, a template, a cause or a command added to a copy
  of the view or component; an absence answer replaced with an empty explanation, an empty variant
  list or a count 0; and a page, record or global read added to the view or component. Each reddens a
  pin naming the offending key, string, absence or token and the file it was added to; the suite also
  holds that every line the view writes across every state is a label from its own table joined to a
  value the answer carries.
- The SC5 mutants act on in-memory copies of the component's prompt path and the view's fact list: a
  call made without an explicit `data-testid="explain"` request, a fact list carrying a value outside
  the shaped fact list (a page value, a record value or a user value), and an answer rendered when no
  call was made. Each reddens a pin naming what it moved, and the suite proves that the component spec
  substitutes `ExtensionPromptService` rather than reaching a real model.
- The purity scanner strips comments from the join's, view's and component's committed text and
  refuses the join any DOM access, page global, URL pattern, clock read, network call or third record
  and the view and component any page read, record read or global read, naming the file and the token
  it found; a mutant copy adding a `document` read, a URL pattern, a `fetch(` call, a global read or a
  record path each reddens the scan naming what it found; empty or comment-only search spaces are
  refused by name.
- Append the suite's `SUITE_DIFF_REASONS` row to `scripts/gate-integrity.test.mjs` in this same task,
  after its last block so no cited line above moves.
- Touch no product source, no record, no dependency and no manifest; nothing is installed and no
  record is re-derived here.

- Every suite the pinned-file closure names on a file this task changes is declared here and re-run
  where its assertion moves, so a landing cannot red a suite it did not declare; no earlier assertion
  is weakened and no expected count is loosened.

## Interface contract

Byte-identical across the tasks that share it:

```js
// extension/story-explain.js — the pure story-explain join over M075's story index answer and one story id
function storyExplain(storyIndexAnswer, storyId) {
  return { state, story, variants, variantCount, argsAbsence, reason, observed };
}
```

`state` is one of `explained`, `story-not-in-index`, `storybook-absent` or `index-unreadable`; the answer carries exactly the seven keys `state`, `story`, `variants`, `variantCount`, `argsAbsence`, `reason` and `observed`, and no eighth.

In the `explained` state `story` is `{ id, title, component, variant }`: `id` and `title` are the matched entry's own strings copied verbatim, `component` is the leading segment of the story's `id` before the first `--` (the whole `id` where it carries none — M076's key rule), and `variant` is the remainder after that first `--` or the named absence `no-variant-in-id` where the id carries no `--` or that remainder is empty. `variants` is one row per story index entry whose derived component name equals this story's derived component name, in the index's own order, each row `{ id, variant }` carrying that entry's own `id` verbatim and its derived variant name or `no-variant-in-id`, including this story's own entry, with two entries sharing an id or a title kept as separate rows; `variantCount` is the number of those rows. `argsAbsence` is the closed absence word `no-declared-args`; `reason` is `null`.

Every value is the exact code points the index carries or the index's own text yields — no trimming, case-folding, Unicode normalisation, HTML interpretation or numeric coercion — and the human `title` is never a key.

`story-not-in-index` answers a readable story index answer (M075's `index` state with string `id` rows) carrying no entry whose `id` equals the requested story id exactly — including a readable index carrying zero stories, a missing id, a non-string id, an id equal only to a title or differing only in case — with `reason` `story-not-in-index`; two entries sharing the requested id explain the first entry in the index's own order and list both among the variants.

`storybook-absent` answers M075's `storybook-absent` answer with `reason` `no-storybook-preview-global`; `index-unreadable` answers M075's `index-unreadable` answer with `reason` `story-index-unreadable`, or any other unreadable or absent answer with `reason` `reading-not-taken`, and never the other absence's word. Every absence state carries `story: null`, `variants: null`, `variantCount: null` and `argsAbsence: null`, never an empty list, an empty object or a count 0.

`observed` quotes the two inputs the join was handed and adds nothing.

The prompt fact list a surface hands the panel-local Prompt API on an explicit request is shaped only from the explained answer's own fields — the story's `id`, `title`, component and variant name (or `no-variant-in-id`), each variant row's `id` and variant name, the `variantCount`, and the named absence `no-declared-args` — and nothing else: no page data, no record and no user data beyond that fact list.

The join reads only the two inputs it is handed — no DOM, no page global, no URL, no clock, no network and no third record — writes nothing into either input, answers deep-equal on a second run, and is published on the global object of whatever world loaded it as `globalThis.angularAiStoryExplain` and `globalThis.storyExplain`. The pure view module and the surface read no page, record or global.

## Intent coverage

- None

## Acceptance criteria

1. `scripts/story-explain-mutants.test.mjs` loads the committed join from its own text and the
   committed view and component under type stripping, reads `research/raw/m077-story-explain-inputs.json`,
   runs the untouched files first so a pin that was never green reddens here, proves every real file
   it read byte-identical by sha256 and removes every throwaway copy; an empty or missing search space
   is refused by name rather than passing over nothing.
2. The SC1 mutants redden naming the field, row or value they moved: a dropped seventh field or added
   eighth key; a dropped variant row or merged duplicate; a trimmed, case-folded, Unicode-normalised
   or HTML-interpreted id, title, component or variant name; an invented value or one read from the
   title (E1, E2, E4, N1).
3. The SC2 and SC3 mutants redden naming the absence or number they replaced: an empty list, an empty
   object, a zero count or an invented arg in place of `no-declared-args` naming the absence; a
   hardcoded variant count including the index total 3 for every story naming the number it reported
   against the index's own entries (E6, E8, N2, N3).
4. The SC4 mutants redden naming the key, string, absence or token they added: a `remedy`,
   `suggestedStory` or `generatedFile` field added to an in-memory copy of the join's answer and a
   remedy, suggested story, generated file, template, cause or command added to a copy of the view or
   component; an absence replaced with an empty explanation, an empty variant list or a count 0; every
   line the view writes is a label from its own table joined to a value the answer carries (E11, E12,
   E14, N4, N5).
5. The SC5 mutants redden naming what they moved: a call made without an explicit
   `data-testid="explain"` request, a fact list carrying a value outside the shaped fact list (a page
   value, a record value or a user value), and an answer rendered when no call was made (E18, E19,
   E20, N7).
6. The purity scan refuses the join any DOM access, page global, URL pattern, clock read, network
   call or third record and the view and component any page, record or global read, naming the file
   and the token; mutant copies adding a `document` read, a URL pattern, a `fetch(` call, a global
   read and a record path redden the scan naming what they found, and empty or comment-only search
   spaces are refused by name (E17).
7. `scripts/gate-integrity.test.mjs` carries a `SUITE_DIFF_REASONS` row for the mutants suite in this
   same task, appended after its last block so no cited line above moves; no product source, record,
   dependency or manifest is changed.
8. The Verify runs the mutants suite and the join suite, `npm run check` and `npx prettier --check` on
   every touched file; the Log records each mutant that reddened, the file it reddened against, the
   byte-identity readings and that every throwaway copy was removed.

## Verify

```bash
node --test scripts/story-explain-mutants.test.mjs scripts/story-explain.test.mjs && npm run check && npx prettier --check scripts/story-explain-mutants.test.mjs scripts/gate-integrity.test.mjs extension/story-explain.js src/panel/story-explain-view.ts apps/angular-ai-devtools/src/app/story-explain.component.ts research/raw/m077-story-explain-inputs.json
```

## Log

- pending — sliced by the planner at M077's plan gate. This Log records every mutant that reddened and the file it reddened against, the byte-identity readings, the scanner's token readings and that every throwaway copy was removed.
- 2026-12-16: task reset to pending — plan-files closure names undeclared spec and suites; T004 must declare them
- 2026-12-16: task reset to pending — plan-files closure: the component spec reads research/raw/m077-story-explain-inputs.json
- 2026-12-16: task reset to pending — plan-files closure: the inputs suite reads research/raw/m077-story-explain-inputs.json
- 2026-12-16: task reset to pending — plan-files closure: the join suite reads research/raw/m077-story-explain-inputs.json
- T004 landed. Plan-files closure amended the declared files with `apps/angular-ai-devtools/src/app/story-explain.component.spec.ts`, `scripts/story-explain-inputs.test.mjs` and `scripts/story-explain.test.mjs` at `ad64c2a5`, and the re-run named no T004 findings. `scripts/story-explain-mutants.test.mjs` was added with 27 declarations and all 27 passed; the landed join suite passed 32/32 tests in a throwaway copy first, and the Verify ran 59 tests with 0 failures (`node --test scripts/story-explain-mutants.test.mjs scripts/story-explain.test.mjs`, `npm run check`, `npx prettier --check` on every touched file all green). Mutants reddened by name against the file they mutated: SC1 — dropped `observed` and dropped `reason` at `pinJoinAnswer`, eighth key `notes`, dropped variant row naming `storybook-fixture--labeled`, merged duplicate naming `dupe--default`, trimmed/case-folded/Unicode-normalised/HTML-interpreted `story.id`, `story.title`, `story.component`, `story.variant` and `variants` rows, invented title `invented title` and title-derived `story.component`; SC2 — `argsAbsence` `[]`, `{}`, `0` and `"label"` naming `no-declared-args`; SC3 — hardcoded `variantCount` 3 and 2 naming `variantCount`, the number against the index's own entries (2, 2, 1) and the component; SC4 — `remedy`, `suggestedStory` and `generatedFile` fields on the join answer; seven sentences (remedy, suggested story, scaffolded file, generated file, template, cause, command) on both the view and the component; a view output line `remedy: install the Storybook addon`; an absence answer replaced with an empty explanation `{}`, empty variant list `[]` and count `0` across `story-not-in-index`, `no-storybook-preview-global`, `story-index-unreadable` and `reading-not-taken` naming each absence word; SC5 — automatic `explainFacts` call, missing `data-testid="explain"` affordance, page/record/user fact list values, and invented answer `'invented answer'`; the component spec was held to substituting `ExtensionPromptService` with `useValue` and naming no real model. Purity scanner readings: committed join 6125 code characters, view 3911 code characters, component 4379 code characters, 0 findings; join global writes `["globalThis.angularAiStoryExplain","globalThis.storyExplain"]`; mutant tokens found and named with their file — join `document`, `iframe.html`, `fetch(` (and `https://`), `Date`, `research/raw/m075-storybook-preview.json`; view `globalThis`/`location` and `document`; component `research/raw/m075-storybook-preview.json`, `window` and `globalThis`/`location`; empty, missing, comment-only and no-path search spaces refused by name. Every real file read is byte-identical after the run: `scripts/story-explain-mutants.test.mjs` `8d081011f389f6e312e44da6554c60992970e5c050234fad17ec24d516bcb787`, `extension/story-explain.js` `7748a62371f77d2e2b0e01d2a5ca10045536f11acb888ef8ca050f3b0592b1ce`, `src/panel/story-explain-view.ts` `83106917d9af5f0d6b1cc69cbfc303f6fa4011d646a323d19eb41ed35e7e2c33`, `apps/angular-ai-devtools/src/app/story-explain.component.ts` `6e777c6423deff5a86792eb14e2f15f5ac55de58ea639f9838fd8874b832edef`, `research/raw/m077-story-explain-inputs.json` `fbabf9513b9fd9b069f0316676e3fb2f7ec48cf27ea0a7b917820b108a8e02d2`, `scripts/story-explain.test.mjs` `7792ef8b123310b80ca545ac5e144d6e979f7f0bb40199552d2baff26bf5b40e`, `scripts/gate-integrity.test.mjs` `7130fa66c168b3acb36b7bdc3cd88797ddc544dea759a15e31ffd5c65c9bc263`, `apps/angular-ai-devtools/src/app/story-explain.component.spec.ts` `7f1baa5dead0255cdee038d48dc780433654afd1ef1aa236d2bc3e2ae89b417a`; 4 throwaway copies under the OS temp directory were removed in finally and proved absent. The new suite's grep lines moved `scripts/story-explain-inputs.test.mjs`'s fixed reading, so `research/raw/m077-story-explain-inputs.json` was re-derived by its own armed writer (`M077_CAPTURE=1 node --test scripts/story-explain-inputs.test.mjs`): 5486 B sha256 `fa59cedf8fc38bbbc45803b628c558dad757594704742438ad2655a6c94369af` before, 5486 B sha256 `fbabf9513b9fd9b069f0316676e3fb2f7ec48cf27ea0a7b917820b108a8e02d2` after, only `measured.storyExplain.matches` moving 140 -> 166 with no other reading changed, and the second armed run moved no byte. A deliberate on-disk mutation of `extension/story-explain.js` (`NO_DECLARED_ARGS` changed to `declared-args`) reddened the suite at the untouched-join pin and the component sample pin naming `no-declared-args`; the file was restored with `git checkout` to sha256 `7748a62371f77d2e2b0e01d2a5ca10045536f11acb888ef8ca050f3b0592b1ce` byte-identically. `scripts/gate-integrity.test.mjs` carries the `SUITE_DIFF_REASONS` row for `scripts/story-explain-mutants.test.mjs` appended after the earlier story-explain spec row so no cited line above moves, and no product source, dependency or manifest is changed.
- Landed paths: `apps/angular-ai-devtools/src/app/panel-demo.spec.ts`, `apps/angular-ai-devtools/src/app/story-explain.component.ts`, `extension/story-explain.js`, `research/raw/m077-story-explain-inputs.json`, `scripts/chunk-failure-claims.test.mjs`, `scripts/copy-check.test.mjs`, `scripts/ds-tokens.test.mjs`, `scripts/gate-integrity-default-tasks.test.mjs`, `scripts/gate-integrity.test.mjs`, `scripts/guard-record-shapes.test.mjs`, `scripts/guard-verdict-claims.test.mjs`, `scripts/head-record.test.mjs`, `scripts/m067-verdict-claims.test.mjs`, `scripts/m068-verdict-claims.test.mjs`, `scripts/m069-verdict-claims.test.mjs`, `scripts/m072-verdict-claims.test.mjs`, `scripts/m073-verdict-claims.test.mjs`, `scripts/m074-verdict-claims.test.mjs`, `scripts/m075-verdict-claims.test.mjs`, `scripts/m076-verdict-claims.test.mjs`, `scripts/navigation-blocking.test.mjs`, `scripts/outlet-record-shapes.test.mjs`, `scripts/outlet-verdict-claims.test.mjs`, `scripts/recordings-manifest.test.mjs`, `scripts/story-explain-mutants.test.mjs`, `scripts/story-gap-inputs.test.mjs`, `scripts/story-gap-mutants.test.mjs`, `scripts/story-gap.test.mjs`, `scripts/storybook-mutants.test.mjs`, `scripts/teardown-leak-shapes.test.mjs`, `scripts/teardown-leak.test.mjs`, `scripts/token-baseline.test.mjs`, `scripts/tutor-answer.test.mjs`, `scripts/tutor-record-shapes.test.mjs`, `scripts/tutor-signals-shapes.test.mjs`, `src/panel/story-explain-view.ts`, `apps/angular-ai-devtools/src/app/story-explain.component.spec.ts`, `scripts/story-explain-inputs.test.mjs`, `scripts/story-explain.test.mjs` — each is read from this tree, ready.
