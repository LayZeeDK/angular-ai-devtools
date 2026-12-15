---
id: T001
title: Measure the harness loader inside the app test run, and the two surfaces' mounts
wave: 1
deps: []
status: done
agent: build_T001
base: 6acfd1d6fb852009d3db387ce6d5d1a3c78abe0e
worktree: null
task_branch: null
files:
  - apps/angular-ai-devtools/src/app/explainer-answer-record.spec.ts
  - apps/angular-ai-devtools/src/app/harness-loader-measure.spec.ts
  - research/raw/m073-harness-measurement.json
  - scripts/answer-record-shape.test.mjs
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
  - scripts/navigation-blocking.test.mjs
  - scripts/outlet-record-shapes.test.mjs
  - scripts/outlet-verdict-claims.test.mjs
  - scripts/recording-consistency.test.mjs
  - scripts/recordings-manifest.test.mjs
  - scripts/recordings.json
  - scripts/teardown-leak-shapes.test.mjs
  - scripts/token-baseline.test.mjs
  - scripts/tutor-answer.test.mjs
  - scripts/tutor-record-shapes.test.mjs
  - scripts/tutor-signals-shapes.test.mjs
---

# T001 — Measure the harness loader inside the app test run, and the two surfaces' mounts

## Context

The harness family is installed at this head and has never been loaded here. The Angular CDK is
installed at 22.1.8, inside the `~22.1.0` range `package.json` carries; its exports map carries the
`testing` entry point (`ComponentHarness`, `HarnessPredicate`, `HarnessEnvironment`,
`TestbedHarnessEnvironment`, `UnitTestElement`) and the testbed one beside it, and importing the testbed
entry point in plain Node printed `TestbedHarnessEnvironment, UnitTestElement` (INTENT C7). What that
does not prove is the one thing the rest of this milestone stands on: that
`TestbedHarnessEnvironment.loader(fixture)` resolves inside this application's own vitest/nx run.
`grep -rn 'cdk/testing' apps/ src/ extension/` returns no match at this head, and
`tests/held-out/fixture-harness-predicate.test.mjs:4` states the position plainly — "The harness itself
does not exist yet". So the loader is an unproved assumption, and this task proves it before two tasks
are planned on it.

The only runner in this repository that can mount an Angular component is
`npm run test:app` (`package.json:17` → `npx nx run angular-ai-devtools:test`), whose target at
`apps/angular-ai-devtools/project.json:126-138` includes `**/*.spec.ts` and excludes
`**/*.node.test.ts`. The two subjects this milestone gives a harness already exist and are already
driven: `apps/angular-ai-devtools/src/app/panel-shell.component.ts` (selector `app-panel-shell`, one
`<section class="panel-shell">` carrying `.panel-shell-confirm`, `.panel-shell-toast` and
`.panel-shell-copy` plus the one `<app-panel-toast>` outlet) is mounted at
`apps/angular-ai-devtools/src/app/app.html:1` above `<router-outlet>`, and
`apps/angular-ai-devtools/src/app/answer-block.component.ts` (selector `app-answer`) renders
`<p data-testid="ai-answer">` for a non-empty value and nothing at all for an empty one.

The record is written under `research/raw/` because that is where this repository keeps a measured
reading and because a task may not declare a path under `.project/`. It is written by an armed writer —
`apps/angular-ai-devtools/src/app/harness-loader-measure.spec.ts` — because `research/raw/m070-answer-blocks.json`
sets the precedent that an app spec under the vitest target is a legitimate armed writer, and because a
hand-written record is indistinguishable from a re-derivation that happened to agree.

## Approach

- **This is the hinge, and it is allowed to fail the milestone.** The first test asserts, once, that
  `TestbedHarnessEnvironment.loader(fixture)` resolves and that what it returns answers `getHarness` /
  `getAllHarnesses`. If that assertion does not hold inside `npx nx run angular-ai-devtools:test`, the
  task stops and reports it as `NEEDS-ORCHESTRATOR` with the reading and the command — it does not
  substitute a bare import of the CDK's harness entry point for the loader, and it does not plan around
  it.
- Prove the load, then record. The spec asserts, in this order and before any record exists: (1) the
  loader resolves for a fixture mounting `PanelShellComponent`; (2) the loader resolves for a fixture
  mounting `AnswerBlockComponent`, and its `getAllHarnesses` over a harness class the spec declares
  in its own file returns the mounted one — the smallest possible harness, so the loading fact is the
  only thing under test.
- Record what the loader returned rather than naming the type: the constructor name of the loader's
  answer, the harness environment's kind, and the elements it can see at the root. A record that
  states `typeof` or a remembered type name is a claim about the docs; a record that states what the
  call answered is a measurement.
- Record the two surfaces' mount facts, driven rather than grepped: mount the shell and read the
  element its own template renders (`.panel-shell`), the three control class names it carries, and
  the fact that a sibling node placed beside the shell is outside that element; mount the answer
  block with an answer and read the paragraph (tag, `data-testid`, the class a site passes), then
  with an empty value and read that no paragraph is rendered at all. State the six explainer
  templates that mount `<app-answer>` and `app.html:1` as the shell's mount, with the path each was
  read from.
- Armed, write; unarmed, read. `M073_CAPTURE=1` re-derives the record and writes it only when a value
  moved, so a second armed run moves no byte; the default run reads the record and asserts the live
  readings equal it, so the record cannot drift silently. The record carries `capture.command` in the
  spelling that was actually run (`M073_CAPTURE=1 npx nx run angular-ai-devtools:test
  --include=**/harness-loader-measure.spec.ts`), `capture.check` as the unarmed form of the same
  command, and `capture.head`.
- Add this spec's row to `SUITE_DIFF_REASONS` in `scripts/gate-integrity.test.mjs` — N7's rule is that
  the suite this milestone adds owes the gate census its row in the same task — and its row to
  `scripts/recordings.json`, because a record whose own `capture.command` carries an arm is a row the
  manifest's reverse derivation requires (the suite must name the record's basename and read the arm,
  which the spec does).
- Write no product file, add no dependency and write no harness: the file this task authors is a spec,
  and `git status` after the task shows only the paths its `files:` lists.

## Interface contract

None

## Intent coverage

- None

## Acceptance criteria

1. `apps/angular-ai-devtools/src/app/harness-loader-measure.spec.ts` runs inside `npx nx run angular-ai-devtools:test` and asserts, in one assertion, that `TestbedHarnessEnvironment.loader(fixture)` resolves for a fixture mounting a panel surface and that its answer is a harness loader: the hinge is proved by the app's own runner rather than by a Node import. If it does not resolve, the task reports that reading instead of building on it.
2. The spec records what the loader returned — the answer's constructor name, the harness environment's kind and the elements it sees at the root — from the call itself, never from a remembered type name, and does the same for a second fixture mounting `AnswerBlockComponent`.
3. `research/raw/m073-harness-measurement.json` carries the four reading groups `loader`, `shell`, `answerBlock` and `commands`, with `shell` naming `apps/angular-ai-devtools/src/app/app.html:1` as the mount, the `.panel-shell` element the shell's own template renders, the three control class names and the fact that a sibling beside the shell is outside that element; and `answerBlock` naming `app-answer` as the mount, the six explainer templates that carry it, the rendered `<p data-testid="ai-answer">` with the class a site passes, and the absence of any paragraph for an empty value.
4. The record is written only by its armed run: `M073_CAPTURE=1` writes it when a value moved and a second armed run moves no byte, while the default run reads it and asserts the live readings equal it; there is no path on which an unarmed run writes a byte.
5. The record carries `capture.command` naming this spec and the `M073_CAPTURE=1` arm, `capture.check` as the unarmed form of the same command, and `capture.head`; it is a row of `scripts/recordings.json` whose three fields agree with it, and the manifest's reverse derivation finds it.
6. `scripts/gate-integrity.test.mjs` carries a `SUITE_DIFF_REASONS` row for this spec, naming it and stating what it adds.
7. No product file, dependency, harness or other record is written or changed by this task: the spec and the record are its only artefacts, and `git status` after the task shows only paths this task's `files:` lists.

## Verify

```bash
M073_CAPTURE=1 npx nx run angular-ai-devtools:test --include=**/harness-loader-measure.spec.ts && node --test scripts/recordings-manifest.test.mjs && npx prettier --check apps/angular-ai-devtools/src/app/harness-loader-measure.spec.ts scripts/gate-integrity.test.mjs research/raw/m073-harness-measurement.json scripts/recordings.json
```

## Log

- pending — sliced by the planner at M073's plan gate
- Landed paths: `apps/angular-ai-devtools/src/app/explainer-answer-record.spec.ts`, `apps/angular-ai-devtools/src/app/harness-loader-measure.spec.ts`, `research/raw/m073-harness-measurement.json`, `scripts/answer-record-shape.test.mjs`, `scripts/chunk-failure-claims.test.mjs`, `scripts/copy-check.test.mjs`, `scripts/ds-tokens.test.mjs`, `scripts/gate-integrity-default-tasks.test.mjs`, `scripts/gate-integrity.test.mjs`, `scripts/guard-record-shapes.test.mjs`, `scripts/guard-verdict-claims.test.mjs`, `scripts/head-record.test.mjs`, `scripts/m067-verdict-claims.test.mjs`, `scripts/m068-verdict-claims.test.mjs`, `scripts/m069-verdict-claims.test.mjs`, `scripts/m072-verdict-claims.test.mjs`, `scripts/navigation-blocking.test.mjs`, `scripts/outlet-record-shapes.test.mjs`, `scripts/outlet-verdict-claims.test.mjs`, `scripts/recording-consistency.test.mjs`, `scripts/recordings-manifest.test.mjs`, `scripts/recordings.json`, `scripts/teardown-leak-shapes.test.mjs`, `scripts/token-baseline.test.mjs`, `scripts/tutor-answer.test.mjs`, `scripts/tutor-record-shapes.test.mjs`, `scripts/tutor-signals-shapes.test.mjs` — each is read from this tree, ready.
