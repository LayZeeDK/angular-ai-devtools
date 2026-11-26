---
id: T008
title: Cure the three residual reds without weakening a single pin
wave: 8
status: done
deps:
- T007
agent: build_T008
base: 0d09d4eba67c4ddf6da35574cd2888c81c982ebe
worktree: null
task_branch: null
files:
- research/raw/m044-gate-shapes.json
- scripts/gate-integrity.test.mjs
- scripts/gate-integrity-default-tasks.test.mjs
- scripts/navigation-blocking.test.mjs
- scripts/m069-verdict-claims.test.mjs
- scripts/m067-verdict-claims.test.mjs
- scripts/guard-verdict-claims.test.mjs
- scripts/outlet-verdict-claims.test.mjs
- scripts/overlay-verdict-claims.test.mjs
- scripts/chunk-failure-claims.test.mjs
- scripts/console-panel-record.test.mjs
- scripts/console-panel-render.test.mjs
- scripts/teardown-leak-shapes.test.mjs
- scripts/navigation-capture.test.mjs
- scripts/ds-tokens.test.mjs
- scripts/head-record.test.mjs
- scripts/m068-verdict-claims.test.mjs
- scripts/nx-config-policy.test.mjs
- apps/angular-ai-devtools/src/app/panel-demo.spec.ts
- scripts/error-boundary-capture.test.mjs
- scripts/stability-capture.test.mjs
- scripts/token-baseline.test.mjs
- scripts/tutor-answer.test.mjs
- scripts/tutor-record-shapes.test.mjs
- scripts/guard-record-shapes.test.mjs
- scripts/outlet-record-shapes.test.mjs
- scripts/tutor-signals-shapes.test.mjs
---

# T008 — Cure the three residual reds without weakening a single pin

## Context

T007 landed at `95b9b878` and cut the project verify from 45 failures to three, each of which names its own cure. They are
the last thing between this milestone and a green tree.

1. **`scripts/gate-integrity.test.mjs` is red in three tests** because T007 edited two suites it pins. The record
   `research/raw/m044-gate-shapes.json` holds line counts and `.project` reference line numbers that moved:
   `suiteDiff.differing[38].addedLines` 1838 → 1947, and a `.project` reference at
   `scripts/m067-verdict-claims.test.mjs:300`. The record is a recording, and T007's edits are intended, so this is a
   re-derivation.
2. **`scripts/navigation-blocking.test.mjs` hardcodes M069's `E5`** in the plan fixture its dropped-row mutant plants,
   while M070's intent declares `E1..E4`. The mutant therefore plants a row that cannot exist and fails on its own
   fixture, not on the behaviour it exists to prove — `the dropped-row mutant changes the plan it was planted on`.
3. **`scripts/m069-verdict-claims.test.mjs` throws at module load under any later milestone.** `npm test` globs
   `scripts/**/*.test.mjs`, so one module that throws while importing takes down the entire run. This is likely a large
   share of the failures T005 attributed to missing records, which is why it matters more than its one test.

## Approach

1. Re-derive the gate-shapes record with its own armed command, never by editing it:
   `set "M044_CAPTURE=1"&& node --experimental-strip-types --test scripts/gate-integrity.test.mjs`.
   Two armed runs must leave it byte-identical; report the byte count and sha before and after.
2. In `navigation-blocking.test.mjs`, drive the dropped-row case off the bound intent's **last** edge rather than the
   literal `E5`, so the mutant plants a row that exists for any milestone. The mutant must still redden on a dropped row
   — prove it, and prove the untouched plan passes first and after.
3. In `m069-verdict-claims.test.mjs`, take the stand-down form the other censuses use: under a later milestone, register a
   skipped suite naming the reason instead of throwing at import. The hard refusal must survive for the **armed** capture,
   because that is the case where running on would write M069's record from M070's documents. Prove both halves: the
   module imports cleanly under M070, and an armed run under M070 still refuses with the original reason.

## Intent coverage

- SC1
- SC2
- SC4

## Acceptance criteria

1. `gate-integrity.test.mjs` is green, and the record it reads was re-derived by its armed command rather than edited;
   the two shas are identical and reported.
2. The dropped-row mutant plants the bound intent's last edge: it passes on the untouched plan, reddens when that row is
   removed, and names the missing edge. A mutant that plants a literal id again is the defect, not the cure.
3. The m069 census imports cleanly under M070 without throwing, and `npm test` therefore runs the whole glob; an armed run
   of that suite under M070 still refuses, quoting its own reason. A stand-down that also removes the armed refusal would
   turn a guard into a skip.
4. The project verify reaches green with every stage passing, and its totals are recorded.

## Files

The paths above, and nothing else. Most are declared because they pin the record this task re-derives; only
`research/raw/m044-gate-shapes.json`, `scripts/navigation-blocking.test.mjs` and `scripts/m069-verdict-claims.test.mjs` are
expected to change, and any other path needing a change is a stop-and-report, not an edit.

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
node --test scripts/gate-integrity.test.mjs scripts/navigation-blocking.test.mjs scripts/m069-verdict-claims.test.mjs
```

## Log

- pending
- Landed paths: `research/raw/m044-gate-shapes.json`, `scripts/gate-integrity.test.mjs`, `scripts/gate-integrity-default-tasks.test.mjs`, `scripts/navigation-blocking.test.mjs`, `scripts/m069-verdict-claims.test.mjs`, `scripts/m070-verdict-claims.test.mjs`, `scripts/m067-verdict-claims.test.mjs`, `scripts/guard-verdict-claims.test.mjs`, `scripts/outlet-verdict-claims.test.mjs`, `scripts/overlay-verdict-claims.test.mjs`, `scripts/chunk-failure-claims.test.mjs`, `scripts/console-panel-record.test.mjs`, `scripts/console-panel-render.test.mjs`, `scripts/teardown-leak-shapes.test.mjs`, `scripts/navigation-capture.test.mjs`, `scripts/ds-tokens.test.mjs`, `scripts/head-record.test.mjs`, `scripts/m068-verdict-claims.test.mjs`, `scripts/nx-config-policy.test.mjs`, `apps/angular-ai-devtools/src/app/panel-demo.spec.ts`, `scripts/error-boundary-capture.test.mjs`, `scripts/stability-capture.test.mjs`, `scripts/token-baseline.test.mjs`, `scripts/tutor-answer.test.mjs`, `scripts/tutor-record-shapes.test.mjs`, `scripts/guard-record-shapes.test.mjs`, `scripts/outlet-record-shapes.test.mjs`, `scripts/tutor-signals-shapes.test.mjs` — each is read from this tree, ready.
- 2026-11-26: task reset to pending — declared a suite that does not exist; the record is written by the m067 census
