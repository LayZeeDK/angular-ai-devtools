---
id: T005
title: Re-derive the recordings the move changed, then the project verify
wave: 5
status: pending
deps:
- T004
agent: null
base: null
worktree: null
task_branch: null
files:
- scripts/gate-integrity.test.mjs
- scripts/gate-integrity-default-tasks.test.mjs
- scripts/gate-stability-record.test.mjs
- scripts/head-record.test.mjs
- scripts/outlet-verdict-claims.test.mjs
- scripts/token-baseline.test.mjs
- scripts/ds-tokens.test.mjs
- research/raw/m044-gate-shapes.json
- research/raw/m056-gate-stability.json
- scripts/guard-verdict-claims.test.mjs
- scripts/m067-verdict-claims.test.mjs
- scripts/m068-verdict-claims.test.mjs
- scripts/m069-verdict-claims.test.mjs
- scripts/navigation-blocking.test.mjs
- research/raw/m070-verdict-claims.json
- scripts/chunk-failure-claims.test.mjs
- scripts/tutor-answer.test.mjs
- scripts/tutor-record-shapes.test.mjs
- scripts/guard-record-shapes.test.mjs
- scripts/outlet-record-shapes.test.mjs
- scripts/teardown-leak-shapes.test.mjs
- scripts/tutor-signals-shapes.test.mjs
---

# T005 — Re-derive the recordings the move changed, then the project verify

## Context

This milestone adds one vitest suite and one record, and edits six component files. Three recordings count exactly those
things and each is stale the moment the others are captured: the census in `scripts/gate-integrity.test.mjs` counts
suites and lines, `research/raw/m044-gate-shapes.json` derives its range from HEAD, and
`research/raw/m056-gate-stability.json` spawns the census and records its exit. M069 lost two full verify cycles to
capturing them in the wrong order.

## Approach

Re-derive in the order the helpers enforce, and run the project verify last from a landing that changes nothing they
count:

1. The census row for the two new suites (`scripts/answer-block.test.mjs`, `explainer-answer-record.spec.ts`), which is
   the reason map `scripts/gate-integrity.test.mjs` already carries.
2. `M044_CAPTURE=1 node --test scripts/gate-integrity.test.mjs`, then
   `M056_CAPTURE=1 node --test scripts/gate-stability-record.test.mjs` — shape record before stability, because the
   stability record reads the census.
3. The project verify, after the last `.project` write, so nothing it measures moves underneath it.

## Intent coverage

- SC4

## Acceptance criteria

1. `npm test` exits 0 with every suite green, including the new app spec and the re-baselined held-out suite.
2. The shape and stability records are re-derived at this head, in that order, and their capture commands are shown with
   their output rather than claimed.
3. The project verify's exit is 0 and its command is exactly the plan's `Project verify:` line.

## Files

Every path this task may touch, and nothing else:

- `scripts/gate-integrity.test.mjs`
- `scripts/gate-integrity-default-tasks.test.mjs`
- `scripts/gate-stability-record.test.mjs`
- `scripts/head-record.test.mjs`
- `scripts/outlet-verdict-claims.test.mjs`
- `scripts/token-baseline.test.mjs`
- `scripts/ds-tokens.test.mjs`
- `research/raw/m044-gate-shapes.json`
- `research/raw/m056-gate-stability.json`

The census row is written here rather than beside the suites it describes, because `scripts/gate-integrity.test.mjs` is
pinned by the five suites above; adding it to a task that also adds a suite makes that task's landing refuse on paths it
would not otherwise touch. This is the same coupling M069 hit, and it belongs to the task that already owes the
recordings.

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
node --test scripts/gate-stability-record.test.mjs && node scripts/ensure-sidecar-deps.mjs && npx nx run angular-ai-devtools:build-extension && npm run check && npm test
```

## Log

- pending
- scripts/guard-verdict-claims.test.mjs
- scripts/m067-verdict-claims.test.mjs
- scripts/m068-verdict-claims.test.mjs
- scripts/m069-verdict-claims.test.mjs
- scripts/navigation-blocking.test.mjs
---

