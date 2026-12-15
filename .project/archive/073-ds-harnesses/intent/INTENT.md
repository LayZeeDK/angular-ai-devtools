# INTENT — M073 ds-harnesses

Lane: standard · Milestone: ds-harnesses (M073) · Branch: gsd-path/M073
Review panel: off
Finding skeptics: off
Surfaces: panel

## Goal

Ship two CDK component harnesses — one for the panel shell
(`PanelShellComponent`, the surface `app.html:1` mounts) and one for the
answer block (`AnswerBlockComponent`, the surface six explainer templates
mount) — and declare them as the only two claims the design system makes:
HAR-1 and HAR-2, never HAR-3 or HAR-4.

## Verification target

The panel, as the application's own vitest project mounts it. `package.json:17`
(`test:app` → `npx nx run angular-ai-devtools:test`) is the only runner in this
repository that can mount an Angular component; `apps/angular-ai-devtools/project.json:126-138`
includes `**/*.spec.ts` and excludes `**/*.node.test.ts`. A harness is loaded
through `TestbedHarnessEnvironment` from `@angular/cdk/testing/testbed`, which is
present at this head without installing anything: `@angular/cdk@22.1.8` is the
installed version, its exports map carries `./testing` and `./testing/testbed`,
and both entry points import in plain Node (see Corrections C7).

No browser instance is in the target, and no Insurance Portal page either. The
claim this milestone makes is about what a harness can load and drive from the
panel's own test project, not about what Chrome does with the extension; the
limit is named here so a green harness suite is never read as a browser proof.
The two surfaces that gain a harness keep the mounts they already have —
`app.html:1` above `<router-outlet>`, and `<app-answer>` in the six explainer
templates — because a harness pointed anywhere else is a harness for a surface
that does not ship.

## Corrections

- C1 2026-12-14: measured first, and the entry's "claims only those two" has
  no subject at this head. `git grep -c 'HAR-[0-9]'` names 25 files whose
  matching lines sum to 69, and `git grep -o 'HAR-[0-9]' | wc -l` counts 126
  occurrences across them, and every one of them is prose, a review log, a task file, or
  a JSON record quoting a criterion: `.project/ROADMAP.md:926` and `:935`
  (M023's criterion and risk), `:2511-2512` and `:2520` (M073's own entry),
  `plans/angular-ai-devtools-program-backlog.md:159-160` and `:259-261`,
  `research/raw/m023-verdict-claims.json:6`, `research/raw/m055-record-shapes.json:799`
  and `:6221`, comments in the four `tests/held-out/fixture-harness-*.test.mjs`
  suites, and the M023 archive. There is **no occurrence in any `.ts`, `.js` or
  `.mjs` product file** — none in `apps/`, `src/`, `extension/` or `scripts/` —
  and therefore no declaration anywhere of which harnesses exist or what each
  claims. What exists is four identifiers naming cases a harness must be right
  *about*, supplied by the M023 fixture, and `tests/held-out/fixture-harness-predicate.test.mjs:4`
  says the position plainly: "The harness itself does not exist yet (the A8
  ruling defers it)". So the entry's second criterion is rewritten as a bound on
  the declaration this milestone creates, and its third criterion is the one
  that creates the subject — the list cannot be "one declaration" and also be
  checked against a declaration that does not exist.
- C2 2026-12-14: measured, and "the shell" is ambiguous in this tree — the
  ambiguity decides what the two harnesses are. Two components answer to the
  word. `PanelShellComponent` is `panel-shell.component.ts:46` (selector
  `app-panel-shell`) and is mounted at `app.html:1`, above `<router-outlet>`, so
  every panel route renders it; `git log --follow` on that file gives exactly
  two commits, `e52a35e0` and `be0a6ea8`, both M072's. M070's "one shared shell"
  shipped *as* `AnswerBlockComponent` — `.project/archive/070-ds-explainer-shell/MANIFEST.md:13-16`
  records the shell's criteria against `answer-block.component.ts`, and its SC4
  forbids the shell from carrying a picker or a chain. Under M070's usage the
  entry's two subjects are one component named twice, which would make the
  entry's third criterion (a duplicated list reddens) satisfied by a list of
  one subject twice. The intent therefore takes `app-panel-shell` as "the shell"
  and `app-answer` as "the answer block", names both in the first criterion, and
  the mutant that swaps them is what proves they are two.
- C3 2026-12-14: measured, and it moves the milestone's subject from coverage
  to the claim. Both surfaces are already rendered **and driven** by an existing
  suite, so nothing here is new rendering. `panel-shell.component.spec.ts`
  mounts the shell through `TestBed.createComponent(PanelShellComponent)` at
  `:32`, clicks `.panel-shell-toast` at `:86`, dispatches a `FocusEvent('focus')`
  at `:103` and awaits `tick()` at `:123` and `:137` before reading the toast.
  `answer-block.component.spec.ts` mounts the block at `:48`, writes its two
  inputs with `setInput` at `:49` and `:51`, calls `detectChanges()` at `:53`
  and reads the paragraphs at `:68`. What neither does is load a *harness*:
  `grep -rn 'cdk/testing' apps/ src/ extension/` returns no match at all. The
  first criterion is therefore about a harness that loads and drives, and the
  two existing specs are the shipped behaviour the harness must agree with, not
  a substitute for it.
- C4 2026-12-14: measured, and it grounds the prohibition in a precedent rather
  than an assertion. M023 owns HAR-3 and HAR-4 and says what they are:
  `.project/archive/023-fixture-components/intent/INTENT.md:22` gives HAR-3 an
  ambiguity case with two matching hosts and HAR-4 an action case whose effect
  the harness observes, and `MANIFEST.md:13` records that criterion `met`.
  Prohibition N1 at `intent/INTENT.md:44` forbids making the ambiguity case
  resolvable — "HAR-3 exists to test the ambiguous reading; a resolvable fixture
  passes for the wrong reason" — and N7 at `:50` forbids observing HAR-4's action
  by reading component state, because such a harness "is indistinguishable from
  one whose action never landed".
  `plans/angular-ai-devtools-program-backlog.md:259-261` states the division and
  the reason: "DS-7 panel-harnesses claims HAR-1 and HAR-2 only; HAR-3
  (ambiguity) and HAR-4 (action reached Angular) stay with M023, because a clean
  design-system harness has no ambiguous host and drives the panel's own
  environment". M023's own shipped correction is the precedent this milestone is
  finishing rather than repeating: `intent/INTENT.md:88-96` records that its
  root-boundary evidence was a structural assertion and not a rendered tree, and
  that rendering it "would need an SSR or TestBed harness the repository does not
  have". M073 gives two shipped panel surfaces that TestBed harness; it gives it
  to none of the fixture's four cases.
- C5 2026-12-14: measured, and it settles what the word already means here, so
  the milestone adopts a meaning instead of inventing one. "Harness" carries
  three live senses. The chartered one is the CDK component harness:
  `.project/CHARTER.md:332-333` (ruling A8) excepts "`@angular/cdk` component
  harnesses … for the testing feature suite", and M023's research leans on "the
  harness family's own docs" for the named no-match
  (`.project/archive/023-fixture-components/research/RESEARCH.md:19`) — that is
  `HarnessPredicate`, which the C7 measurement confirms is exported. Second is
  M070's *recording* harness: `explainer-answer-record.spec.ts:1455` declares
  `describe('the recording harness', …)`, the armed writer behind
  `research/raw/m070-answer-blocks.json`, and `scripts/answer-record-shape.test.mjs:94`
  already pins that record's own `harness` field to `fileWritten`, `markupRead`
  and `order`. Third is a local test double: `extension/overlay.test.mjs:293`
  writes `const harness = {`. The `control-*` and `verify-*` skills are
  agent-driving skills and the four `prove-*` skills are model checks, and
  `scripts/` holds no file whose name carries the word (`ls scripts/ | grep -i harness`
  → no match). This intent adopts the first sense for the product artefact — a
  `ComponentHarness` subclass loaded by `TestbedHarnessEnvironment` — and the
  second sense's record discipline for anything it records.
- C6 2026-12-14: measured, and the pattern the third criterion asks for already
  exists twice, so the criterion follows a shipped shape rather than proposing
  one. A list declared once in source and read from source by a suite:
  `apps/angular-ai-devtools/src/app/app.routes.ts:20` is `const PANEL_SURFACES = [`,
  one object literal is mapped over it at `:144`, and `scripts/panel-routes.test.mjs:69-125`
  re-reads that declaration, refusing a surface that is not "exactly once in
  PANEL_SURFACES" and a list that does not "carry every surface in the order the
  table declares"; `:274` asserts that a removed surface reddens naming it, and
  `scripts/panel-copy.test.mjs:949-959` counts the entries against the same list.
  A declaration that is a *record* instead, written only by its own arm:
  `research/raw/m070-answer-blocks.json` declares 6 `surfaces` and 9 `sites`, is
  written by `explainer-answer-record.spec.ts` under `M070_CAPTURE=1`, and is one
  of the 24 rows in `scripts/recordings.json` that `scripts/recordings-manifest.test.mjs`
  polices. The principle is written down in `scripts/verdict-claims-intent.mjs:24-26`:
  "so the record's path and the edge table are read from the milestone the branch
  binds, once, rather than spelled by each suite. There is one place to read and
  one place to fix." The third criterion takes the source-declaration form,
  because a list a suite must redden on is a claim about source, not a
  measurement that needs a capture.
- C7 2026-12-14: measured, and it removes a dependency risk the entry does not
  mention. The harness family is available at this head with nothing installed.
  `package.json` carries `@angular/cdk ~22.1.0`, the installed version is
  `22.1.8`, its exports map carries `./testing` and `./testing/testbed`, and
  `node --input-type=module -e "await import('@angular/cdk/testing')"` printed
  `ComponentHarness, ContentContainerComponentHarness, HarnessEnvironment,
  HarnessPredicate, …` while `@angular/cdk/testing/testbed` printed
  `TestbedHarnessEnvironment, UnitTestElement`. Two consequences: no criterion
  is gated on adding a dependency, and "loads" has a concrete meaning — a mount
  through `TestbedHarnessEnvironment.loader(fixture)` — rather than an
  inference. What the filesystem and the Node import do not prove is that the
  loader resolves inside the app's own vitest run; that is the first task's
  first assertion, the way M070's recording task proved its two harness facts
  before taking a record, and it is recorded as a task-level measurement rather
  than left as an open question.

## Success criteria

1. Each of the two claimed harnesses loads through
   `TestbedHarnessEnvironment` against the surface it claims and drives that
   surface's rendered output: the shell harness clicks the confirm, toast and
   copy controls that `app.html:1` mounts and reads the answer and the toast
   message the DOM renders, and the answer-block harness writes an answer into a
   mounted `app-answer` and reads the paragraph it renders. Each harness resolves
   its subject from the mount the tree ships rather than from a selector it
   invented, and a mutant that points either harness at the other's surface
   reddens naming the harness, the surface it was pointed at, and the surface it
   claims.
2. No harness claims HAR-3 or HAR-4, and the declaration carries exactly HAR-1
   and HAR-2. The absence is bounded three ways: the search space is the one
   declaration together with every `@angular/cdk/testing` import under `apps/`,
   the check reads both sides, and the absent result is a declaration naming two
   harnesses and two claims with no import under `apps/` that no row names. A
   mutant that adds a HAR-3 or HAR-4 claim reddens naming the claim and the
   harness that made it, and a mutant that adds a harness no row declares
   reddens naming the file.
3. The harness list is one declaration, read by the suite rather than restated:
   one source constant naming each harness, the component it drives and the HAR
   claim it carries, with every other reader — the suite, the documents — reading
   that constant. A mutant that duplicates the declaration — a second constant, a
   second table, or the suite spelling the two claims itself — reddens naming
   both copies, and a declaration carrying zero harnesses reddens naming the
   emptiness rather than passing as agreement.

## Edge coverage

| Edge | Criterion | Category | Disposition | Detail |
| --- | --- | --- | --- | --- |
| E1 | SC1 | precision | criterion SC1 | "Wrong surface" is the failure SC1 exists for, and it is reachable: the shell is mounted by `app.html:1` and the answer block by six templates, so a harness that resolves its subject from a selector of its own choosing still finds *a* component and still passes. The mutant swaps the two pointers and the red must carry all three names. |
| E2 | SC1 | boundary | criterion SC1 | `app.html:1-2` mounts the shell immediately above `<router-outlet>`, so the routed surface renders beside the harness's subject. The boundary is the shell's own `.panel-shell` section and the routed surface's text is outside it; a harness that reads the whole fixture passes on a panel whose toast outlet drew nothing. |
| E3 | SC1 | empty | criterion SC1 | `answer-block.component.ts:50-52` renders no paragraph at all when `value` is empty, so the answer-block harness's first case is a named absence and not an empty match — the shape HAR-2 established at `tests/held-out/fixture-harness-predicate.test.mjs:1-8`. |
| E4 | SC1 | ordering | criterion SC1 | The copy control's answer lands a turn after the click, which is why `panel-shell.component.spec.ts:123` and `:137` await `tick()` before reading the toast. A harness that reads the DOM synchronously after the click reads the pre-click state and passes against a shell that never wrote its answer. |
| E5 | SC2 | boundary | criterion SC2 | An absence is only provable with a bound, so the search space is stated: the declaration, which must carry two claims, and every `apps/` import of the harness family, which must carry none unnamed. The mutants add a claim to the declaration and a second harness file to `apps/` in turn, and each reddens naming what it added. |
| E6 | SC2 | adjacency | criterion SC2 | HAR-2 (a predicate that matches nothing) and HAR-3 (two hosts both matching) are one attribute apart in the fixture, which is exactly how the ambiguity case could be mistaken for the no-match case. The mutant relabels the ambiguity case as the declaration's no-match claim and the red must name the claim rather than a count. |
| E7 | SC3 | precision | criterion SC3 | "One declaration" is a claim about identity, so a second copy that agrees word for word is still a second copy. The mutant copies the constant verbatim into a second file and the red names both paths, which is what `scripts/panel-routes.test.mjs:100-125` already does for `PANEL_SURFACES`. |
| E8 | SC3 | empty | criterion SC3 | An empty declaration would make SC2's bound vacuous and would let a suite walk a list of nothing, which `scripts/held-out-corpus.mjs:15-17` names as the defect its runner exists to remove: "An empty corpus is an error, never a pass". The mutant empties the list and the red names the emptiness. |

## Prohibitions

| Prohibition | Criterion | Must not | Disposition | Detail |
| --- | --- | --- | --- | --- |
| N1 | SC1 | claim a harness drives a surface it only constructs — mount the component, assert the harness class exists, call that proof | criterion SC1 | M023 shipped a held-out suite that asserted source text instead of a rendered boundary and its final review read that criterion as not-met (`.project/archive/023-fixture-components/intent/INTENT.md:88-96`), and `tests/held-out/fixture-harness-predicate.test.mjs:4-8` states the reason it had to supply its own subject: the harness did not exist. A harness that is constructed and never drives proves nothing a grep did not already prove. |
| N2 | SC1 | let a record of what a harness drove be written by anything but its own armed writer | judgment | `scripts/recordings.json` holds 24 rows, one per record, and `research/raw/m070-answer-blocks.json` is written by `explainer-answer-record.spec.ts` under `M070_CAPTURE=1`. M071's N2 (`.project/archive/071-recordings-manifest-truth/intent/INTENT.md:61`) records the rule: a record "is written only by its own armed command; a hand edit is indistinguishable from a re-derivation that happened to agree". If this milestone records what each harness drove, the record is produced by the armed suite and named as a manifest row. |
| N3 | SC2 | add a HAR-3 claim for an ambiguous host or a HAR-4 claim for an action reaching Angular | criterion SC2 | This is the roadmap's scope-out and the backlog's division at `plans/angular-ai-devtools-program-backlog.md:259-261`: those two cases belong to M023 because a clean design-system harness has no ambiguous host, and the panel's own environment is what it drives. A third claim makes the declaration a different list than the one this milestone ships. |
| N4 | SC2 | make an ambiguity case resolvable, or observe an action by reading the component's own state | judgment | Carried verbatim from M023's N1 and N7 (`.project/archive/023-fixture-components/intent/INTENT.md:44` and `:50`): a resolvable case "passes for the wrong reason", and a harness reading implementation state "is indistinguishable from one whose action never landed". If a later milestone does claim HAR-3 or HAR-4 on a panel surface, these two are the rows it inherits. |
| N5 | SC3 | add a second copy of the harness list — a second constant, a table in a document, or a spec's own literal | criterion SC3 | `scripts/panel-routes.test.mjs:100-125` is the shipped shape of this prohibition: the suite reads `PANEL_SURFACES` and refuses a name that is not exactly once in it, because a second declaration is the drift the assertion exists to catch. |
| N6 | SC3 | let the suite spell the two HAR claims instead of reading the declaration | criterion SC3 | `scripts/verdict-claims-intent.mjs:24-26` records the principle: the path and the table are read "once, rather than spelled by each suite. There is one place to read and one place to fix." A suite carrying its own copy of the list stays green after the declaration changes, which is a guard that has stopped guarding. |
| N7 | SC3 | change a pinned suite without declaring it in the task that changes it | judgment | `AGENTS.md:294` pairs the rule with its enforcement: a task that changes a table declares every suite that enumerates it, and `lars-gsd plan-lint` refuses the plan because `pinned-file` is a blocker, not a warning. The suite this milestone adds owes the gate census its row at `scripts/gate-integrity.test.mjs:3594` (`SUITE_DIFF_REASONS`) in the same task. |

## Constraints

- `@angular/cdk` stays at `~22.1.0` and is not upgraded. `@angular/cdk/testing`
  and `@angular/cdk/testing/testbed` are already entry points of the installed
  `22.1.8`, so no dependency is added for the harness family and none may be.
- The harnesses are `ComponentHarness` subclasses loaded through
  `TestbedHarnessEnvironment.loader(fixture)` inside the app's own vitest/jsdom
  project (`package.json:17`). No browser instance, no `control-ai-browsers`
  instance and no Insurance Portal page is in scope, and the suite states that
  limit in its own words rather than leaving it to a comment.
- Any record this milestone writes is written by its own armed writer, carries
  an `M073_CAPTURE=1` arm, and is declared as a row of `scripts/recordings.json`;
  the unarmed run never writes a byte.
- Every pinned suite the change touches is declared in the task that changes it,
  which is what `plan-lint`'s `pinned-file` check refuses (`AGENTS.md:294`), and
  every suite this milestone adds or changes owes `SUITE_DIFF_REASONS` its row
  (`scripts/gate-integrity.test.mjs:3594`) in the same task.
- The project verify is the last task, after the last landing that changes what
  a suite counts.
- Every task that edits a `.ts` carries `npm run check` in its Verify, and
  `npx prettier --check` runs on every touched file with the result pasted.

## Open questions

- none for research. The five questions the measurement could have raised are
  answered in `## Corrections`: the identifiers exist as prose only (C1), the two
  surfaces are the panel shell and the answer block (C2, C3), HAR-3 and HAR-4
  are M023's by its own N1 and N7 (C4), "harness" means a CDK component harness
  here (C5), and the single-declaration pattern is `PANEL_SURFACES` (C6). What
  remains is a task-level measurement — whether
  `TestbedHarnessEnvironment.loader(fixture)` resolves inside the app's own
  vitest run (C7) — which the first task proves with one assertion before
  anything is built on it, the way M070's recording task proved its two harness
  facts before it took a record.
