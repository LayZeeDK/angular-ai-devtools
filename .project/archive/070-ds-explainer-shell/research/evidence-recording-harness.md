# Evidence — recording-harness

Dimension: recording-harness
Questions assigned: Can a recording of the six surfaces' rendered markup be taken here, and where?

The full measurement, with every command's output and the two unverified items named, is `research/detail-recording-harness.md`.

## Finding: the app's specs run under nx with vitest on jsdom, and npm test reaches them

- **Claim**: the root `test` script globs only `scripts/`, `extension/` and `src/`, then chains `npm run test:app`, which is `npx nx run angular-ai-devtools:test`, whose target includes `**/*.spec.ts` under `@angular/build:unit-test`.
- **Source**: `package.json:15` and `:17`; `apps/angular-ai-devtools/project.json:126-136`; pinned by `scripts/npm-test-guard.test.mjs:10-18`.
- **Confidence**: high
- **Why it matters here**: a recording suite written as `apps/**/*.spec.ts` runs in the project verify, so a stale record reddens the gate rather than rotting silently.

## Finding: no suite under scripts/ can render an Angular component

- **Claim**: the node:test suites reach Angular only as text or stubs — one reads a component file as a string and another declares "no browser, no zone, no TestBed" before stubbing `@angular/core`.
- **Source**: `scripts/console-panel-record.test.mjs:501-502`; `scripts/after-render-fixture.test.mjs:20` and `:47`.
- **Confidence**: high
- **Why it matters here**: the recording cannot be placed beside the existing records by habit; placing it there would produce a suite that cannot observe a rendered block.

## Finding: every answer block sits behind an `@if`, so a pristine fixture renders none

- **Claim**: each of the nine answer paragraphs is inside a conditional, so mounting a component yields no `data-testid="ai-answer"` node until the answer state is non-empty.
- **Source**: `apps/angular-ai-devtools/src/app/n1-update-cause.component.ts:53-66`; `n3-di-doctor.component.ts:59-61`.
- **Confidence**: high
- **Why it matters here**: the recording must drive `explain()` with `ExtensionPromptService` substituted, or it records six absences and proves nothing.

## Finding: two harness facts remain unproved and are the recording task's first assertion

- **Claim**: no spec in this repository reads `fixture.nativeElement.innerHTML`, and no vitest spec writes a file — the ingredients exist separately but not together.
- **Source**: `apps/angular-ai-devtools/src/app/page-picker.component.spec.ts:114`; `apps/angular-ai-devtools/src/app/role-name.spec.ts:517`.
- **Confidence**: medium
- **Why it matters here**: the plan must make these the recording task's first two assertions, before the record is claimed as evidence, rather than discovering them mid-task.

## Assigned questions — answers

- Can a recording of the six surfaces' rendered markup be taken here, and where? → Yes, as an `apps/angular-ai-devtools/src/**/*.spec.ts` suite armed by an `M070_CAPTURE=1` variable, because only the app's vitest project can mount these components, and `npm test` already chains that target.
