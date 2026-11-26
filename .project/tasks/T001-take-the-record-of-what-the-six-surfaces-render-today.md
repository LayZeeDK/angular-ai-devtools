---
id: T001
title: Take the record of what the six surfaces render today
wave: 1
status: done
deps: []
agent: build_T001
base: 3454328974039aae822c6b0784d59b08de34eb46
worktree: null
task_branch: null
files:
- apps/angular-ai-devtools/src/app/explainer-answer-record.spec.ts
- scripts/answer-record-shape.test.mjs
- research/raw/m070-answer-blocks.json
- scripts/recordings.json
- scripts/head-record.test.mjs
- scripts/token-baseline.test.mjs
- scripts/ds-tokens.test.mjs
- scripts/gate-integrity.test.mjs
- scripts/m068-verdict-claims.test.mjs
- scripts/m069-verdict-claims.test.mjs
- scripts/gate-integrity-default-tasks.test.mjs
- scripts/outlet-verdict-claims.test.mjs
- scripts/tutor-answer.test.mjs
- scripts/guard-record-shapes.test.mjs
- scripts/guard-verdict-claims.test.mjs
- scripts/m067-verdict-claims.test.mjs
- scripts/navigation-blocking.test.mjs
- scripts/outlet-record-shapes.test.mjs
- scripts/chunk-failure-claims.test.mjs
- scripts/teardown-leak-shapes.test.mjs
- scripts/tutor-record-shapes.test.mjs
- scripts/tutor-signals-shapes.test.mjs
---

# T001 — Take the record of what the six surfaces render today

## Context

C3 measured that the rendered output is unpinned: the six surfaces have two component specs between them and no spec
anywhere names `ai-answer` or the explain testid. Research settled that the recording can only be taken in the app's own
vitest project (`package.json:17`, `apps/angular-ai-devtools/project.json:126-136`), because the node:test globs
(`package.json:15`) reach nothing under `apps/` and those suites cannot mount an Angular component at all. Research also
measured that every answer block sits behind an `@if`, so a pristine mount renders no `data-testid="ai-answer"` node.

Two harness facts were left unproved and this task opens with them: no spec in this repository reads
`fixture.nativeElement.innerHTML`, and no vitest spec writes a file.

## Approach

First prove the harness, then record. The spec asserts, in this order and before any record exists:

1. `fixture.nativeElement.innerHTML` returns the component's rendered markup for a mounted surface.
2. A spec running under this project's vitest target can write one file, into `research/raw/`.

Only then does the armed writer run: with `M070_CAPTURE=1` set it drives each surface's `explain()` with
`ExtensionPromptService` substituted so a non-empty answer exists, reads the answer node's outer markup and the visible
explain affordance's markup, and writes `research/raw/m070-answer-blocks.json`. A default run reads that record and
asserts the live markup equals it.

`n1` is recorded as two sites, not one: it carries `data-testid="explain"` beside `data-testid="ai-explain"` and two
answer paragraphs in two blocks.

The record's shape is held by `scripts/answer-record-shape.test.mjs`, a node:test suite that reads the record and
refuses a surface with no site, a site with no `testid`, and a markup that omits the class it claims; the live readback
is the app spec's own job.

## Intent coverage

- SC2

## Acceptance criteria

1. The record names all six surfaces and all nine answer sites, with each site's `class`, `data-testid` and the exact
   markup it rendered, and a default run reads it back and refuses a markup that differs.
2. The two harness facts are asserted before the first record is written, so a harness that cannot read markup or cannot
   write a file reddens naming which.
3. A surface whose answer is null records an absence with what was searched, rather than a missing row.

## Files

Every path this task may touch, and nothing else:

- `apps/angular-ai-devtools/src/app/explainer-answer-record.spec.ts`
- `research/raw/m070-answer-blocks.json`
- `scripts/recordings.json`
- `scripts/gate-integrity.test.mjs`

## Interface contract

Byte-identical across the tasks that share it:

```ts
// apps/angular-ai-devtools/src/app/answer-block.component.ts
@Component({ selector: 'app-answer', ... })
export class AnswerBlockComponent {
  readonly value = input.required<string>();
  readonly className = input<string>('');
}
```

The rendered paragraph is `<p [class]="className()" data-testid="ai-answer">{{ value() }}</p>`, it renders nothing at all
when `value()` is empty, and the host carries `display: contents` so it adds no box. Every answer site this milestone
touches supplies the class it renders today (or none) and the value it holds today.

## Verify

```bash
node --test scripts/answer-record-shape.test.mjs && npx nx run angular-ai-devtools:test
```

## Log

- pending
- scripts/head-record.test.mjs
- scripts/token-baseline.test.mjs
---

- Landed paths: `apps/angular-ai-devtools/src/app/explainer-answer-record.spec.ts`, `scripts/answer-record-shape.test.mjs`, `research/raw/m070-answer-blocks.json`, `scripts/recordings.json`, `scripts/head-record.test.mjs`, `scripts/token-baseline.test.mjs`, `scripts/ds-tokens.test.mjs`, `scripts/gate-integrity.test.mjs`, `scripts/m068-verdict-claims.test.mjs`, `scripts/m069-verdict-claims.test.mjs`, `scripts/gate-integrity-default-tasks.test.mjs`, `scripts/outlet-verdict-claims.test.mjs`, `scripts/tutor-answer.test.mjs`, `scripts/guard-record-shapes.test.mjs`, `scripts/guard-verdict-claims.test.mjs`, `scripts/m067-verdict-claims.test.mjs`, `scripts/navigation-blocking.test.mjs`, `scripts/outlet-record-shapes.test.mjs`, `scripts/chunk-failure-claims.test.mjs`, `scripts/teardown-leak-shapes.test.mjs`, `scripts/tutor-record-shapes.test.mjs`, `scripts/tutor-signals-shapes.test.mjs` — each is read from this tree, ready.
