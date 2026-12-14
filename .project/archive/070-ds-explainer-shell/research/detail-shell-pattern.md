# Dimension: shell pattern — one shared answer block for six components, each keeping its own optional picker and chain

Branch `gsd-path/M070`. Repository root `D:\projects\sandbox\angular-ai-devtools`.
Every claim below carries a `path:line` citation and the code as it reads at this head.
Anything I could not verify is marked **unverified** rather than guessed.

Scope of the "six components": the six route surfaces that render a `<p data-testid="ai-answer">`
block. Established by grep over `apps/angular-ai-devtools/src` — 9 `ai-answer` occurrences across
6 files:

| # | file | `ai-answer` sites | route | picker | chain |
|---|------|-------------------|-------|--------|-------|
| 1 | `n1-update-cause.component.ts` | :59, :63, :93 | `''` (eager) | `component-picker` :23 | `data-testid="chain"` :34 |
| 2 | `n2-signal-provenance.component.ts` | :94, :98 | `signal-provenance` (eager) | `component-picker` :19 | `data-testid="chain"` :40 |
| 3 | `n3-di-doctor.component.ts` | :60 | `di-doctor` (eager) | `component-picker` :16 | `path-display` :27 / `diff-display` :39 |
| 4 | `error-explainer.component.ts` | :36 | `error-explainer` (eager) | absent (per-error `Explain` :32) | `captured-error` list :24 |
| 5 | `stale-view.component.ts` | :41 | `stale-view` (eager) | absent (per-finding `Explain` :32) | `stale-finding` list :24 |
| 6 | `interop.component.ts` | :45 | `interop` (lazy) | absent (per-slice `Explain` :36) | `interop-slice` list :27 |

Eager/lazy split from `apps/angular-ai-devtools/src/app/app.routes.ts:113-118` — a route that names the
class in `component:` puts it in the eager chunk:

```ts
export const appRoutes: Route[] = [
  { path: '', component: N1UpdateCauseComponent },
  { path: 'signal-provenance', component: N2SignalProvenanceComponent },
  { path: 'di-doctor', component: N3DiDoctorComponent },
  { path: 'error-explainer', component: ErrorExplainerComponent },
  { path: 'stale-view', component: StaleViewComponent },
```

— and `app.routes.ts:119-135`, where `interop` is lazy:

```ts
  {
    path: 'interop',
    loadComponent: () =>
      import('./interop.component').then((m) => m.InteropComponent),
  },
  {
    path: 'chat',
    loadComponent: () =>
      import('./chat-entry.component').then((m) => m.ChatEntryComponent),
  },
  // The picker's surface is lazy for the same reason the two above are: the panel's initial bundle
  // is measured from the eager references in the built index, and nothing eager may import it.
```

Note the count: it is **9 answer-block sites, not 6**, because N1 renders three and N2 renders two.

---

## 1. Angular major version

`apps/angular-ai-devtools/package.json` **does not exist** — the app is an Nx project, not an npm
package (`Test-Path .\apps\angular-ai-devtools\package.json` → `False`; the app directory holds
`project.json`, `tsconfig*.json` only). So the version comes from the root `package.json`.

Root `package.json:54`:

```json
    "@angular/core": "~22.1.0",
```

Root `package.json:31`:

```json
    "@angular/cli": "~22.1.0",
```

The rest of the framework is pinned to the same spec — `package.json:28-33`:

```json
    "@angular-devkit/core": "~22.1.0",
    "@angular-devkit/schematics": "~22.1.0",
    "@angular/build": "~22.1.0",
    "@angular/cli": "~22.1.0",
    "@angular/compiler-cli": "~22.1.0",
    "@angular/language-service": "~22.1.0",
```

and `package.json:52-57`:

```json
    "@angular/common": "~22.1.0",
    "@angular/compiler": "~22.1.0",
    "@angular/core": "~22.1.0",
    "@angular/forms": "~22.1.0",
    "@angular/platform-browser": "~22.1.0",
    "@angular/router": "~22.1.0",
```

Installed and resolved at this head (command output in §6.1): `@angular/core` **22.1.8**.
**This repository is on Angular major 22.**

The app's own build/test toolchain is the Angular 22 first-party one, not a hand-rolled runner —
`apps/angular-ai-devtools/project.json:52-54` (`"executor": "@angular/build:application"`) and
`project.json:126-138`:

```json
    "test": {
      "executor": "@angular/build:unit-test",
```

---

## 2. Which of the four candidate mechanisms already exist in `apps/angular-ai-devtools/src/app/`

Counted over `apps/angular-ai-devtools/src` (`*.ts`, `*.html`) — command output in §6.4:

| mechanism | count | verdict |
|---|---|---|
| `<ng-content>` | 0 | **absent** |
| `ng-template` | 0 | **absent** |
| `ngTemplateOutlet` | 0 | **absent** |
| `@Directive` | 0 | **absent** |
| a shared directive with a selector | 0 | **absent** |
| `standalone: true` written out | 1 | present once (`panel-demo.ts:669`) |
| `imports:` property in `@Component` | 1 | present once (`app.ts:5`) |

### 2.1 `<ng-content>` — absent

No occurrence anywhere under `apps/angular-ai-devtools/src`. The command in §6.2 prints nothing and
counts `0`. There is no content-projection site to extend.

### 2.2 `ng-template` + `ngTemplateOutlet` — absent

Zero occurrences of `ng-template` and zero of `ngTemplateOutlet` under `src` (§6.4). No component in
this tree passes a template to anything.

### 2.3 A standalone component imported by another component — **the `imports:` array holds exactly one entry in the whole tree, and it is a framework import**

`apps/angular-ai-devtools/src/app/app.ts:4-9` — the only `@Component` with an `imports:` array:

```ts
@Component({
  imports: [RouterOutlet],
  selector: 'app-root',
  templateUrl: './app.html',
  styleUrl: './app.css',
})
```

That is `RouterOutlet` from `@angular/router` (`app.ts:2`), i.e. the framework's own standalone
directive — **not an app component.**

A standalone component *is* declared in this tree, with `standalone: true` written explicitly and a
signal input — `apps/angular-ai-devtools/src/app/panel-demo.ts:667-669` and `:699-701`:

```ts
@Component({
  selector: 'app-panel-demo',
  standalone: true,
```

```ts
export class PanelDemoComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  readonly surface = input('fields');
```

but it declares **no** `imports:` array (`panel-demo.ts:667-698` — the metadata has `selector`,
`standalone`, `template` only), and nothing imports it into another template: the app's markup holds
exactly one `<app-…>` element, `apps/angular-ai-devtools/src/index.html:11`:

```html
    <app-root></app-root>
```

The other `imports:` occurrences in the tree are `TestBed` configuration in specs, not `@Component`
metadata: `n1-update-cause.component.spec.ts:9` `imports: [N1UpdateCauseComponent],`,
`n3-di-doctor.component.spec.ts:7`, `page-picker.component.spec.ts:101`,
`chat-entry.component.spec.ts:232`, `panel-demo.spec.ts:2235`, `app.spec.ts:11`.

**Verdict:** a standalone component exists (`panel-demo.ts`), and one component importing a
standalone *directive* exists (`app.ts:5`), but **no component in this repository imports another
component into its template, and no `<app-…>` element other than `<app-root>` appears in any
template.** Component-in-template composition is unused here.

### 2.4 A shared directive with a selector — absent

`@Directive` count under `src` is 0 (§6.4). Every `selector:` in the tree belongs to a `@Component`:
`n1-update-cause.component.ts:11` `'app-n1-update-cause'`, `n2-signal-provenance.component.ts:7`
`'app-n2-signal-provenance'`, `n3-di-doctor.component.ts:11` `'app-n3-di-doctor'`,
`error-explainer.component.ts:17` `'app-error-explainer'`, `stale-view.component.ts:9`
`'app-stale-view'`, `interop.component.ts:11` `'app-interop'`, `chat-entry.component.ts:59`
`'app-chat-entry'`, `page-picker.component.ts:185` `'app-page-picker'`, `panel-demo.ts:668`
`'app-panel-demo'`, `app.ts:6` `'app-root'`.

**There is no directive in this application at all.**

---

## 3. Standalone or NgModule?

**Standalone — and no NgModule exists anywhere in the tree.** `NgModule` matches 0 times in
`apps/angular-ai-devtools/src` except as prose describing *someone else's* component
(`panel-demo.ts:137` `structure: 'NgModule-declared',`, `panel-legacy.ts:75` a doc comment). The app
boots standalone, `apps/angular-ai-devtools/src/main.ts:5`:

```ts
bootstrapApplication(App, appConfig).catch((err) => console.error(err));
```

with `app.config.ts:13` `export const appConfig: ApplicationConfig = {`.

Neither of the two named components writes `standalone` and neither writes `imports:`.

`apps/angular-ai-devtools/src/app/n1-update-cause.component.ts:10-13` — the metadata as it reads,
with **no `standalone` key and no `imports:` key**:

```ts
@Component({
  selector: 'app-n1-update-cause',
  template: `
    <h2>Why did this update?</h2>
```

`apps/angular-ai-devtools/src/app/stale-view.component.ts:8-11`:

```ts
@Component({
  selector: 'app-stale-view',
  template: `
    <h2>Stale View</h2>
```

Verified by command (§6.3): **`standalone` appears 0 times in any of the 8 `*.component.ts` files**
(recursive), and `imports:` appears 0 times in them.

They are nonetheless standalone, and this is proven by execution rather than by convention: the
shipped spec mounts `N1UpdateCauseComponent` through `TestBed`'s `imports:` and it compiles — an
NgModule-declared component cannot be imported there.

`apps/angular-ai-devtools/src/app/n1-update-cause.component.spec.ts:8-16`:

```ts
    const fixture = TestBed.configureTestingModule({
      imports: [N1UpdateCauseComponent],
    }).createComponent(N1UpdateCauseComponent);
    const ext = TestBed.inject(ExtensionMessageService);
    ext.notSupported.set(true);
    ext.notSupportedReason.set('no profiler');
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    expect(el.textContent).toContain('not supported');
```

Run at this head — **green** (§6.5), which also proves the repository *does* have a template-rendering
harness (Vitest 4.1.12 through `@angular/build:unit-test`), so a DOM change to these six surfaces is
testable here.

`panel-demo.ts:669` writes `standalone: true` explicitly; the other nine components omit the key and
behave the same — so omission is equivalent to `true` at Angular 22 in this tree. (The Angular
release-note rule "standalone defaults to true from v19" is **unverified** from this repository — it
is not cited anywhere in it — but the behaviour itself is verified by the passing spec above.)

---

## 4. The cheapest change that gives the six one answer block without touching what each surface renders

Constraints I found in the tree that bound all three options are listed first, because they decide
the answer.

### 4.1 Constraints found in the code

**C-1 — four of the six files are pinned byte-for-byte by SHA-256.** `tests/held-out/fixture-explainers-unchanged.test.mjs:79-88`:

```js
const PINS = {
  'apps/angular-ai-devtools/src/app/n1-update-cause.component.ts':
    '790e7306541ec16db9f214e90b3cc36d43333b38d8e898a9b85e60191c4a0e4c',
  'apps/angular-ai-devtools/src/app/n2-signal-provenance.component.ts':
    '43d8cd0cffbc61512e15cda0e59633410ce7687846501ae2689af5772cda1d58',
  'apps/angular-ai-devtools/src/app/n3-di-doctor.component.ts':
    '0e87a59b7376548c89d42c20762cba8cc38bf3dd7a7666b73822494526d3f768',
  'apps/angular-ai-devtools/src/app/error-explainer.component.ts':
    '528dc5e73ed4be983e08de8f897691cf381a7e248938fe1af65ed58c3c43f1fc',
};
```

and `:95-99`:

```js
    assert.equal(
      actual,
      expected,
      `${rel} changed: expected ${expected}, got ${actual}`,
    );
```

I recomputed all four at this head (§6.6) and **all four match the pins exactly** — the pins are
live and green today. The file's own comment states their purpose,
`tests/held-out/fixture-explainers-unchanged.test.mjs:3-4`:

```js
// The pins below are prohibition N2's anti-tamper guard: they prove nobody edited an explainer's source
// to suit the fixture. They prove nothing about an answer, so they stay beside — not instead of — the
```

Consequence: **any edit to N1, N2, N3 or the Error Explainer — markup included — reddens this held-out
suite unless the four hashes are re-baselined.** That is true of all three options below, so the pin
re-baseline is a cost of the change, not a cost of one option. Whether re-baselining is acceptable is a
policy call I am not making; flagging it as the first thing the plan must decide.

The other two files are only weakly constrained: `scripts/stale-view-panel-drive.test.mjs:32-41` reads
`stale-view.component.ts` as text and asserts one sentence survives —

```js
test('stale-view component carries the hedged wording', () => {
  const comp = readFileSync(
    new URL(
      '../apps/angular-ai-devtools/src/app/stale-view.component.ts',
      import.meta.url,
    ),
    'utf8',
  );
  assert.match(comp, /the template may show a stale value/);
});
```

— and I found **no live gate over `interop.component.ts`** (`.commandcode/skills/control-ai-browsers/features/.proven.json:13,30`
records `n1-update-cause.component.ts` under the `extension-panel` feature at an older commit, but
`fingerprint.mjs:13-14` only *reports* a stale feature — `Exit 0 every feature fresh or external, 1 one is stale or unproven`
— and no `package.json` script invokes it (`package.json:7-25`). **Unverified:** whether a human
workflow runs `fingerprint.mjs check` as a gate.

**C-2 — `data-testid="ai-answer"` is read by drivers and browser specs outside the component specs.**
`.commandcode/skills/control-ai-browsers/scripts/panel.mjs:33-39`:

```js
// The N1 component's data-testid attributes (apps/angular-ai-devtools n1-update-cause.component.ts).
const SELECTORS = {
  explain: '[data-testid="ai-explain"]',
  answer: '[data-testid="ai-answer"]',
  error: '[data-testid="ai-error"]',
```

and browser specs wait on that selector: `e2e/provenance.spec.ts:187`
`await page.waitForSelector('[data-testid="ai-answer"]');`, likewise
`apps/angular-ai-devtools-e2e/src/signal-provenance.spec.ts:187` and
`tests/browser/di-regression.spec.ts:241` `const answer = page.locator('[data-testid="ai-answer"]');`.
The test id is part of the shipping contract; the skill docs call it "the shared `explain`, `ai-answer`,
`empty-state` and `owning-component`" (`.commandcode/skills/control-ai-browsers/features/interop.md:38`).

**C-3 — the eager bundle is pinned and measured.** `scripts/panel-bundle-budget.test.mjs:99-113`:

```js
/** The initial total measured before this milestone — 535.44 kB, as the build's own `Initial total`
 * row printed it. Kept as a named constant, not prose: it is the historical fact a declared move is
 * measured against, and it is never edited to fit a later head. */
export const PRE_MILESTONE_INITIAL_KB = 535.44;
```
```js
export const MILESTONE_BUDGET_MOVE = {
  milestone: 'M069',
  costKb: 2.81,
```

compared against the ceiling at `:367-377`:

```js
export function assertWithinBaseline(totalKb, label, files = []) {
  ...
  assert.ok(
    totalKb <= MILESTONE_INITIAL_KB,
```

Five of the six surfaces are **eager** route components (`app.routes.ts:114-118`), so a new component
class or a new module they import lands in the initial chunk. The file's own header says what that
costs, `:38-40`:

```js
 * over the five eager files the panel emits, the byte total is 535,440 — 535.44 kB, exactly the
 * baseline, so a single added byte fails here.
```

Measured at this head: the budget test **cannot currently measure** — the built output predates
`app.routes.ts` and the test refuses it by name (§6.7). So the byte ceiling is a live rule whose
current headroom I could not read. **Unverified:** how many bytes are actually free under
`MILESTONE_INITIAL_KB` (538.25 kB) at this head; that requires
`npx nx run angular-ai-devtools:build-extension` and a re-run.

**C-4 — the answer styling lives in the owning component's `styles:`.** `n1-update-cause.component.ts:152-160`:

```ts
      .ai-answer {
        font-size: 13px;
        color: #333;
        line-height: 1.4;
        margin: 8px 0;
        padding: 8px;
        background: #f5f9ff;
        border-radius: 4px;
      }
```

`n2-signal-provenance.component.ts:220-229` declares the same class plus one extra line:

```ts
      .ai-answer {
        ...
        border-radius: 4px;
        white-space: pre-wrap;
      }
```

No `encapsulation:` / `ViewEncapsulation` / `::ng-deep` / `:host` appears anywhere under `src`
(0 matches), so both components use Angular's default emulated encapsulation. A `<p>` produced by a
*different* component's template does not carry the declaring view's `_ngcontent-*` attribute, so
these two rules would stop matching. (This follows from the default encapsulation these files rely on;
I did not render it. **Unverified by measurement.**)

**C-5 — five of the six files carry no answer class at all.** `n3-di-doctor.component.ts:59-61`,
`error-explainer.component.ts:35-37`, `stale-view.component.ts:40-42`, `interop.component.ts:44-46`
all render a bare `<p data-testid="ai-answer">`. Only N1 and N2 carry `class="ai-answer"`. So "the same
block" is not currently the same string: it is `<p class="ai-answer" data-testid="ai-answer">` twice
(or three times in N1) and `<p data-testid="ai-answer">` four times.

### 4.2 Option (a) — a standalone component used as `<app-answer [text]="…"/>` replacing each local `@if` paragraph

What exists in support: standalone is the default here (§3), a component with a signal input already
exists (`panel-demo.ts:669,701`), and a template-rendering test harness exists (§6.5).

What changes in the rendered DOM: **one host element `<app-answer>` per site, at all 9 sites**, with
the `<p>` demoted to its child. `data-testid` and `class` on the `<p>` *can* be preserved as attribute
values — but only by taking the class as an input, because C-5 means the six surfaces do not agree on
whether that class is there. The tree shape still changes, so "byte-for-byte" holds for the `<p>`'s
attribute string and fails for the element tree.

Two further costs: the `.ai-answer` rules (C-4) stop applying at N1/N2 unless the styles move with the
component or an encapsulation override is added; and a new component class + template joins the eager
graph for five of the six routes (C-3).

**Precedent in this repository: partial.** The standalone convention and the `input()` convention
exist; the *use* of one app component inside another's template does not (§2.3).

### 4.3 Option (b) — a directive that renders nothing itself

What changes in the rendered DOM: **nothing.** A directive is an attribute on an existing element, so
`data-testid` and `class` are preserved byte-for-byte, and there is no wrapper.

What it cannot do: **it cannot supply the markup.** A directive with no template cannot replace the
nine duplicated `<p …>{{ … }}</p>` fragments — the duplication the change exists to remove would stay
in all six files. To render markup a directive needs `ng-template` + `ngTemplateOutlet` (0 occurrences,
§2.2) or dynamic component creation through `ViewContainerRef.createComponent` (which is option (a)
plus a directive). Either path is a construct this repository has never used.

**Precedent in this repository: none.** `@Directive` count is 0 (§2.4).

### 4.4 Option (c) — a shared template function or TS constant each component inlines

What changes in the rendered DOM: **nothing at all**, and this is the option the repository already
practises — a TS constant interpolated *into the template literal at source level*, so the element,
its `class`, its `data-testid` and its position are identical to writing it by hand.

`apps/angular-ai-devtools/src/app/error-explainer.component.ts:9-12` imports the constants:

```ts
import {
  NO_OWN_COMPONENT,
  EMPTY_STATE,
} from '../../../../src/main-world/error-capture';
```

and `:21`, `:26-28` interpolate them into markup:

```ts
      <p class="empty" data-testid="empty-state">${EMPTY_STATE}</p>
```
```ts
          <span class="component" data-testid="owning-component">{{
            err.component ?? '${NO_OWN_COMPONENT}'
          }}</span>
```

That is the exact shape the answer block needs: an element with fixed attributes plus one
per-site value. A constant such as
`export const ANSWER_BLOCK = '<p class="ai-answer" data-testid="ai-answer">{{ ... }}</p>';`
interpolated as `${ANSWER_BLOCK}` in each template compiles as ordinary Angular markup — no new
element, no new component, no encapsulation change, no route change, no new Angular construct.

Costs, stated honestly:
- The interpolated text can only carry *literal* markup plus at most one interpolation name, so the
  nine sites must agree on the accessor. They do not today: N1 renders
  `@if (cachedAnswer()) { … } @else if (prompt.answer()) { … }` (`n1-update-cause.component.ts:58-66`),
  N2 the same (`n2-signal-provenance.component.ts:93-101`), while N3/Error/Stale/Interop each read
  their own `answer()` (`n3:60`, `error:36`, `stale:41`) or `svc.answer()` (`interop:45`). One constant
  therefore requires each of the six to expose one member of the same name — a code change in the class
  body, not a markup change at the surface.
- The literal is still emitted per site into the eager chunk, so C-3 applies; the saving is in *source*
  duplication, not bytes.
- It still edits the four pinned files, so C-1 applies exactly as it does to (a) and (b).

**Precedent in this repository: direct, twice, in the same file** (`error-explainer.component.ts:21`,
`:26-28`), and the pattern is the one the tree already uses for exactly this job — a fixed-attribute
element whose value comes from one shared, named source.

### 4.5 Which the repository's own style supports, and the cheapest

**Cheapest: (c).** It is the only option that changes **zero bytes of rendered DOM** (no host element,
no attribute change, so `data-testid="ai-answer"` and `class="ai-answer"` are preserved literally), it
requires **no new Angular construct the tree has never used**, and it is the only option with a direct
in-file precedent for this exact need (`error-explainer.component.ts:21`). Its one real cost is the
class-body member rename in the six components, which no option avoids.

(a) is the idiomatic Angular answer and the tree's standalone/`input()` conventions permit it, but no
component in this repository imports another into a template (§2.3), it adds a host element at all nine
sites, and it breaks the two `.ai-answer` style rules (C-4).

(b) is the worst fit: nothing in the tree is a directive (§2.4), and a directive cannot render markup,
so it removes no duplication at all.

**A constraint that outranks the choice:** all three options edit `n1-update-cause.component.ts`,
`n2-signal-provenance.component.ts`, `n3-di-doctor.component.ts` and `error-explainer.component.ts`,
whose SHA-256 values are pinned in `tests/held-out/fixture-explainers-unchanged.test.mjs:79-88` and
verified equal at this head (§6.6). Any of (a)/(b)/(c) requires re-baselining those four hashes; the
only way to avoid touching them is to change only `stale-view.component.ts` and
`interop.component.ts`, which cannot deliver one block for six surfaces.

---

## 5. Does any of the six use `ChangeDetectionStrategy` or signals in a way that constrains (a)?

**`ChangeDetectionStrategy` is used nowhere.** 0 occurrences in any `*.component.ts`; the only mention
in the whole app is a doc comment about *another* component,
`apps/angular-ai-devtools/src/app/panel-onpush.ts:13`:

```
 * `onPush: false` is the one case a component declared `ChangeDetectionStrategy.Default` — the
```

No `encapsulation:`/`ViewEncapsulation` either (0 matches). So all six are default change detection:
nothing constrains `[text]` propagation through a component boundary at the CD level.

**Signals are used everywhere**, which is what makes an `input()`-based (a) workable at all — but the
answer value is a `signal()` behind a service in every case, and in N1/N2 behind a *local cache* plus
the prompt service, in a two-branch chain:

`n1-update-cause.component.ts:191-192`:

```ts
  protected readonly selected = signal<string | null>(null);
  protected readonly cachedAnswer = signal<string | null>(null);
```

`n1-update-cause.component.ts:58-66` — the two-branch block an `[text]="…"` input would have to
collapse into one expression:

```ts
          @if (cachedAnswer()) {
            <p class="ai-answer" data-testid="ai-answer">
              {{ cachedAnswer() }}
            </p>
          } @else if (prompt.answer()) {
            <p class="ai-answer" data-testid="ai-answer">
              {{ prompt.answer() }}
            </p>
          }
```

`n2-signal-provenance.component.ts:93-101` is the same shape, and `:261`:

```ts
  protected readonly cachedAnswer = signal<string | null>(null);
```

The other four hold the value in a local signal or in the service's:

- `n3-di-doctor.component.ts:77` `protected readonly answer = signal<string | null>(null);`
- `error-explainer.component.ts:52` `protected readonly answer = signal<string | null>(null);`
- `stale-view.component.ts:60` `protected readonly answer = signal<string | null>(null);`
- `interop.component.ts:62` `protected readonly answer = signal<string | null>(null);`
  rendered from the service at `:45` `@if (svc.answer()) {`

So the constraint on (a) is **not** change detection — it is the *shape of the value*: two of the six
have a three-state answer source (`cachedAnswer()` → `prompt.answer()` → nothing) and four have a
one-state one. A single `[text]` input can be fed `cachedAnswer() ?? prompt.answer()` and render the
same DOM, but the `@else if` structure disappears from N1/N2's templates — which is precisely why the
pinned hashes (C-1) change.

`effect()` appears twice and is irrelevant to the answer path: `stale-view.component.ts:62-70` (starts
a scan from the last recorded cycle) and `chat-entry.component.ts:379` (runs the `app_facts` tool).
`input()` appears once in the whole tree, `panel-demo.ts:701` `readonly surface = input('fields');`.

---

## 6. Command output (as run)

### 6.1 `@angular/core` and `@angular/cli` versions from `package.json`

```
> powershell -NoProfile -Command "node -p \"require('./package.json').dependencies['@angular/core']\"; node -p \"require('./package.json').devDependencies['@angular/cli']\"; Select-String -Path .\package.json -Pattern '@angular/core','@angular/cli'"

~22.1.0
~22.1.0

package.json:31:    "@angular/cli": "~22.1.0",
package.json:54:    "@angular/core": "~22.1.0",
```

Installed version actually resolved by the workspace:

```
> powershell -NoProfile -Command "Test-Path .\apps\angular-ai-devtools\package.json; Test-Path .\node_modules\@angular\core\package.json; if (Test-Path .\node_modules\@angular\core\package.json) { node -p \"require('./node_modules/@angular/core/package.json').version\" }"

False
True
22.1.8
```

(`False` = `apps/angular-ai-devtools/package.json` does not exist.)

### 6.2 Every `<ng-content` occurrence under `apps/angular-ai-devtools/src`

```
> powershell -NoProfile -Command "Get-ChildItem -Path .\apps\angular-ai-devtools\src -Recurse -File -Include *.ts,*.html,*.css | Select-String -Pattern '<ng-content' | ForEach-Object { $_.Path + ':' + $_.LineNumber + ': ' + $_.Line.Trim() }; Write-Output '--- count ---'; (Get-ChildItem -Path .\apps\angular-ai-devtools\src -Recurse -File -Include *.ts,*.html,*.css | Select-String -Pattern '<ng-content').Count"

--- count ---
0
```

**none** — the output is empty and the count is `0`.

### 6.3 Every `standalone` occurrence in `apps/angular-ai-devtools/src/app/*.component.ts`

Top-level `*.component.ts` (8 files):

```
> powershell -NoProfile -Command "Get-ChildItem -Path .\apps\angular-ai-devtools\src\app -Filter *.component.ts -File | Select-String -Pattern 'standalone' | ForEach-Object { $_.Filename + ':' + $_.LineNumber + ': ' + $_.Line.Trim() }; Write-Output '--- exit-marker: no output above means none ---'; Write-Output ('files scanned: ' + (Get-ChildItem -Path .\apps\angular-ai-devtools\src\app -Filter *.component.ts -File).Count)"

--- exit-marker: no output above means none ---
files scanned: 8
```

Recursive over all `*.component.ts` under `src/app`, widened to the other mechanisms:

```
> powershell -NoProfile -Command "Get-ChildItem -Path .\apps\angular-ai-devtools\src\app -Recurse -File -Include *.component.ts | Select-String -Pattern 'standalone|@Directive|ngTemplateOutlet|ChangeDetectionStrategy|NgModule' | ForEach-Object { $_.Filename + ':' + $_.LineNumber + ': ' + $_.Line.Trim() }; Write-Output '--- end ---'"

--- end ---
```

**No occurrence in any component file.** (`standalone` does occur once in the tree, in
`panel-demo.ts:669` — a `.ts` file, not a `.component.ts`.)

### 6.4 Mechanism counts under `apps/angular-ai-devtools/src`

```
> powershell -NoProfile -Command "$f = Get-ChildItem -Path .\apps\angular-ai-devtools\src -Recurse -File -Include *.ts,*.html; foreach ($p in @('<ng-content','ng-template','ngTemplateOutlet','@Directive','standalone: true','imports:')) { $c = ($f | Select-String -Pattern ([regex]::Escape($p))).Count; Write-Output ($p + ' -> ' + $c) }"

<ng-content -> 0
ng-template -> 0
ngTemplateOutlet -> 0
@Directive -> 0
standalone: true -> 1
imports: -> 22
```

The 22 `imports:` matches are mostly the phrase "No runtime imports:" in module doc comments; the
property occurrences are `app.ts:5`, five spec `TestBed` configs, and nothing else:

```
> powershell -NoProfile -Command "Get-ChildItem -Path .\apps\angular-ai-devtools\src -Recurse -File -Include *.ts,*.html | Select-String -Pattern 'imports:' | ForEach-Object { $_.Filename + ':' + $_.LineNumber + ': ' + $_.Line.Trim() }"

app.spec.ts:11: imports: [App],
app.ts:5: imports: [RouterOutlet],
chat-entry.component.spec.ts:232: imports: [ChatEntryComponent],
n1-update-cause.component.spec.ts:9: imports: [N1UpdateCauseComponent],
n3-di-doctor.component.spec.ts:7: imports: [N3DiDoctorComponent],
page-picker.component.spec.ts:101: imports: [PagePickerComponent],
panel-demo.spec.ts:2235: imports: [PanelDemoComponent],
```

(The real run printed 22 lines: the 7 above plus the 15 elided ones, which are all
`* No runtime imports: …` doc comments in
`after-render.ts:28`, `image-budget.ts:11`, `panel-error-boundary.ts:54`, `panel-fields.ts:26`,
`panel-legacy.ts:40`, `panel-linked-state.ts:51`, `panel-lint.ts:35`, `panel-navigation.ts:60`,
`panel-onpush.ts:38`, `panel-performance.ts:51`, `panel-redirect.ts:25`, `panel-render-phase.ts:41`,
`panel-resource.ts:61`, `panel-router.ts:33`, `panel-sanitizer.ts:41`.)

### 6.5 Proof the six render standalone — the N1 spec mounts it through `imports:` and passes

```
> npx nx run angular-ai-devtools:test --include="**/n1-update-cause.component.spec.ts"

✔ Building...
 RUN  v4.1.12 D:/projects/sandbox/angular-ai-devtools
 ✓ angular-ai-devtools  apps/angular-ai-devtools/src/app/n1-update-cause.component.spec.ts (1 test) 48ms
 Test Files  1 passed (1)
      Tests  1 passed (1)
 NX   Successfully ran target test for project angular-ai-devtools
```

### 6.6 The four held-out pins are currently green

```
> node -e "const{createHash}=require('crypto'),{readFileSync}=require('fs');for(const f of ['n1-update-cause','n2-signal-provenance','n3-di-doctor','error-explainer']){const p='apps/angular-ai-devtools/src/app/'+f+'.component.ts';console.log(createHash('sha256').update(readFileSync(p)).digest('hex')+'  '+f+'.component.ts')}"

790e7306541ec16db9f214e90b3cc36d43333b38d8e898a9b85e60191c4a0e4c  n1-update-cause.component.ts
43d8cd0cffbc61512e15cda0e59633410ce7687846501ae2689af5772cda1d58  n2-signal-provenance.component.ts
0e87a59b7376548c89d42c20762cba8cc38bf3dd7a7666b73822494526d3f768  n3-di-doctor.component.ts
528dc5e73ed4be983e08de8f897691cf381a7e248938fe1af65ed58c3c43f1fc  error-explainer.component.ts
```

All four equal `PINS` in `tests/held-out/fixture-explainers-unchanged.test.mjs:79-88`.

### 6.7 The eager-bundle measurement currently refuses to run (stale build)

```
> node --experimental-strip-types --test scripts/panel-bundle-budget.test.mjs

panel-bundle-budget: build-extension initial budget {"maximumWarning":"520kb","maximumError":"1mb"} into extension/panel
panel-bundle-budget: recorded pre-milestone baseline is 535.44 kB
panel-bundle-budget: M069 declares 2.81 kB over the 535.44 kB measurement — the token layer: …
✔ build-extension keeps the initial budget at 520kb warning and 1mb error (2.024ms)
✔ the pre-milestone baseline is recorded as a named constant of 535.44 kB (0.6201ms)
✔ a budget move is declared with its milestone and its measured cost (0.2652ms)
✔ the initial total counts every eagerly loaded file and excludes the lazy ones (7.6117ms)
✖ the measured initial total does not exceed the 535.44 kB baseline (6.4672ms)
✔ a present build older than the newest source file it must carry is refused as stale (10.9482ms)
ℹ tests 6  ℹ pass 5  ℹ fail 1

AssertionError: extension/panel/index.html is a stale build: it was written 2026-11-25T16:03:44.886Z,
before apps/angular-ai-devtools/src/app/app.routes.ts was last modified at 2026-11-25T16:46:27.389Z,
so it does not carry that source. … Rebuild it and measure again: npx nx run angular-ai-devtools:build-extension
```

This is a pre-existing state of the checkout (the built `index.html` predates `app.routes.ts`), not
something this investigation caused: `git status --short` at the start and end of this task shows only
` M .project/STATE.md`, which I did not touch.

---

## 7. Unverified

- The Angular "standalone is the default from v19" release rule — not cited in this repository. The
  *behaviour* (these six are standalone) is verified by the passing spec in §6.5.
- The byte headroom left under `MILESTONE_INITIAL_KB` (538.25 kB) at this head — the measurement
  refuses a stale build (§6.7); it needs `npx nx run angular-ai-devtools:build-extension` first.
- That the `.ai-answer` rules would stop matching under option (a) — inferred from Angular's default
  emulated encapsulation (no `encapsulation:` anywhere in `src`) and not measured by rendering.
- Whether any human/CI workflow runs `fingerprint.mjs check` over
  `.commandcode/skills/control-ai-browsers/features/.proven.json`; no `package.json` script does.
- Whether re-baselining the four SHA-256 pins in
  `tests/held-out/fixture-explainers-unchanged.test.mjs:79-88` is permitted by the repository's
  verification gates — `scripts/verification-gate.mjs` was not analysed here.

## 8. Files read (no product file modified)

`package.json`, `apps/angular-ai-devtools/project.json`, `tsconfig.check.json`,
`src/main.ts`, `src/app/app.config.ts`, `src/app/app.routes.ts`, `src/app/app.ts`, `src/app/app.html`,
`src/index.html`, `src/app/{n1-update-cause,n2-signal-provenance,n3-di-doctor,error-explainer,stale-view,interop,chat-entry,page-picker,panel-demo}.component.ts`
(plus `panel-demo.ts`, `panel-onpush.ts:13`, `panel-legacy.ts:75`), the specs named above,
`tests/held-out/fixture-explainers-unchanged.test.mjs`,
`scripts/{stale-view-panel-drive.test.mjs,panel-bundle-budget.test.mjs}`,
`.commandcode/skills/control-ai-browsers/scripts/panel.mjs`,
`.commandcode/skills/control-ai-browsers/features/.proven.json`.

The only file written by this task is this one.
