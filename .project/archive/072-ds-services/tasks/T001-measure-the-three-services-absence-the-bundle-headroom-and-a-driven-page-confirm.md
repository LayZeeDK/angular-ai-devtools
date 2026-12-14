---
id: T001
title: Measure the three services' absence, the bundle headroom and a driven page confirm
wave: 1
deps: []
status: done
agent: build_T001
base: 96173a8f918a7c41e9f415cc44e0bde4536ca43e
worktree: null
task_branch: null
files:
  - research/raw/m072-ds-services-measurement.json
---

# T001 — Measure the three services' absence, the bundle headroom and a driven page confirm

## Context

The panel has nothing to reuse for this milestone: `window.confirm`, `window.alert` and a bare
`confirm(` appear zero times under `apps/` and `extension/` outside specs, no toast and no
tooltip definition exists anywhere in the tree, and `extension/copy-to-agent.js:28-30` states in
the module itself that it is not a clipboard writer — it has no `document`, no
`navigator.clipboard` and no `execCommand`. `package.json` carries `@angular/core ~22.1.0` and
no @angular/cdk, so the CDK dialog this milestone's gate is specified to use cannot be imported
at this head at all.

The budget the addition is measured against is already pinned.
`scripts/panel-bundle-budget.test.mjs` holds `PRE_MILESTONE_INITIAL_KB` at 535.44 kB and
`MILESTONE_BUDGET_MOVE` at M070's 3.66 kB, so the ceiling is 539.10 kB, and
`apps/angular-ai-devtools/project.json` carries the panel's one bootstrap stylesheet,
`apps/angular-ai-devtools/src/styles.css`, in the `styles` list of its `build-extension` target.
The panel's route table and its demo component are where a naive control would go, and neither
may move: `scripts/panel-routes.test.mjs`, `apps/angular-ai-devtools/src/app/app.spec.ts` and
`scripts/after-render-fixture.test.mjs` each enumerate the routes, and the cited lines of
`apps/angular-ai-devtools/src/app/app.routes.ts` and
`apps/angular-ai-devtools/src/app/panel-demo.ts` are pinned to their numbers by the records
under `research/raw/`.

The measurement is written as a record under `research/raw/` because that is where this
repository keeps a measured reading, and because a task's declared write scope may not name a
path under `.project/` — the gate that approves this plan refuses one. So the record states its
own question, the readings and the commands that produced them, in the shape the later waves
cite: `rendered` for what the three services do today, `bundle` for the headroom, `pageConfirm`
for the driven protocol, and `commands` for the re-runnable list.

This task measures, and writes one record. It writes no product file, adds no dependency and
edits no suite.

## Approach

- Measure by running, never by remembering. Each of the four questions below leaves a command in
  `commands` and the reading it produced in the field beside it, so a later reader can re-run the
  command rather than trust the sentence.
- `rendered` covers the three absences: the searches for a toast definition, a tooltip definition,
  a clipboard write and each of the three page-protocol spellings, the count per directory and
  what each search excluded. A zero is a reading here, not a claim about the future: the guard the
  next wave adds is the thing that keeps it true, and the record says so.
- `bundle` carries the ceiling the budget suite pins, the total the panel build printed, the
  headroom between them, the output directory the total was measured from and whether that output
  was a build of this tree. The next wave's budget declaration is the headroom's number, so a
  total read from a stale build is worse than no number at all.
- `rendered` also carries what each of the three surfaces renders today, and the statement that
  the route table and the demo component cannot take a control because their cited lines are
  pinned to their numbers by records — which is why the shell mounts from the app's template
  instead.
- `pageConfirm` records one driven page protocol call at a panel route: the route, the browser
  instance, the modal the browser drew outside the panel's document, the dismissal the panel could
  not observe, and the three reasons the protocol is rejected for this milestone — it cannot carry
  the panel's stylesheet, the panel's own tests cannot read it, and the bundle budget cannot see
  it.
- Keep the numbers numeric and the sentences free of counted units: this repository's recording
  corpus is scanned for byte counts stated in prose, and a record that states one in a sentence
  owns it against its own totals. A number in a numeric field is unread by that scan and is the
  shape the later waves need anyway.
- State the record's own shape honestly: the schema string, the milestone, the question, and the
  four reading groups the later waves open by name. No field is a placeholder and no reading is
  absent without the reason it could not be taken.

## Interface contract

None

## Intent coverage

- None

## Acceptance criteria

1. `research/raw/m072-ds-services-measurement.json` carries a schema string, the milestone `M072`, the question it answers, and the four reading groups `rendered`, `bundle`, `pageConfirm` and `commands`, each with the reading it holds and the command that produced it.
2. Its `rendered` group records, with the count and the excluded shapes, that no toast, no tooltip and no clipboard definition exists and that no surface reaches one; each absence is a reading, never an assurance.
3. It records the page-protocol count separately for the panel's application tree and for the extension tree: `window.confirm`, `window.alert` and a bare `confirm(`, with the exclusions each search used named beside its count.
4. Its `bundle` group records the ceiling the budget suite pins, the initial total the panel build printed, the headroom between them, the output directory the total was measured from, and whether that output was a build of this tree.
5. It records what the panel renders today for the three services and states, as the reason a control cannot mount on the route table or the demo component, that their cited lines are pinned to their numbers by records under `research/raw/`.
6. Its `pageConfirm` group records a driven page protocol call at a panel route: the route, the browser instance, the modal the browser drew outside the panel's document, the dismissal the panel could not observe, and the three reasons the protocol is rejected.
7. No product file, dependency, suite or other record is written or changed by this task: the measurement record is its only artifact, and `git status` after the task shows that.

## Verify

```bash
node -e "const r=JSON.parse(require('node:fs').readFileSync(process.argv[1],'utf8'));const need=['schema','milestone','question','rendered','bundle','pageConfirm','commands'];const miss=need.filter((k)=>!(k in r));if(miss.length){console.error('the measurement record is missing: '+miss.join(', '));process.exit(1)}if(r.milestone!=='M072'){console.error('the record names '+r.milestone+', not M072');process.exit(1)}" research/raw/m072-ds-services-measurement.json && npx prettier --check research/raw/m072-ds-services-measurement.json
```

## Log

- pending — sliced by the planner at M072's plan gate
- Landed paths: `research/raw/m072-ds-services-measurement.json` — each is read from this tree, ready.
