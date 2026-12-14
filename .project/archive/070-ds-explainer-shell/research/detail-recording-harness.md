# Recording harness — can the six answer blocks be recorded in this repository, and by which runner

Dimension: **where a recording of the six components' rendered answer-block markup can actually be taken at this
head** (M070, before any shell or token exists). Every claim below is cited to `path:line` with the code quoted, and
each one is backed either by a command pasted in §7 or by a file read. Anything not established is marked
**unverified** in §8.

Subject (context, not re-derived here): `n1-update-cause`, `n2-signal-provenance`, `n3-di-doctor`,
`error-explainer`, `interop`, `stale-view` each render their own answer block. All six carry the same test id in
their own template:

| Component | Line | Code |
|---|---|---|
| `n1-update-cause.component.ts` | 59, 63, 93 | `<p class="ai-answer" data-testid="ai-answer">` |
| `n2-signal-provenance.component.ts` | 94, 98 | `<p class="ai-answer" data-testid="ai-answer">` |
| `n3-di-doctor.component.ts` | 60 | `<p data-testid="ai-answer">{{ answer() }}</p>` |
| `error-explainer.component.ts` | 36 | `<p data-testid="ai-answer">{{ answer() }}</p>` |
| `interop.component.ts` | 45 | `<p data-testid="ai-answer">{{ svc.answer() }}</p>` |
| `stale-view.component.ts` | 41 | `<p data-testid="ai-answer">{{ svc.answer() }}</p>` |

and every one of them is inside an `@if`, e.g. `n3-di-doctor.component.ts:59-61`:

```ts
    @if (answer()) {
      <p data-testid="ai-answer">{{ answer() }}</p>
    }
```

That conditionality is load-bearing for the verdict in §6: a pristine fixture renders **no** answer block.

---

## 1. How the app's test suite runs

Two runners, split by path. The root `test` script is one line (`package.json:15`):

```json
"test": "node --experimental-strip-types --test \"scripts/**/*.test.mjs\" \"extension/**/*.test.mjs\" \"src/**/*.test.ts\" \"src/**/*.spec.ts\" && node scripts/run-user-scope-tests.mjs && npm run test:skills && npm run test:app && npm run test:held-out"
```

The four globs are relative to the workspace root (npm runs scripts there), so **`apps/**/*.spec.ts` is not among
them**. Resolved at this head (§7, command 1): `scripts/**/*.test.mjs` → 155 files, `extension/**/*.test.mjs` → 11,
`src/**/*.test.ts` → 1 (`src/main-world/provenance-tracer.test.ts`), `src/**/*.spec.ts` → 1
(`src/main-world/interop-keep-list.spec.ts`), and `apps/**/*.spec.ts` → 34 files that the script never names.

The app's specs arrive through the tail of the same line, via the `test:app` script (`package.json:17`):

```json
"test:app": "npx nx run angular-ai-devtools:test",
```

So `npm test` does reach the app specs — through nx, not through `node --test`. The `node --test` half is the part
that cannot see them.

## 2. `npx nx test angular-ai-devtools` — it exists, and it is vitest in jsdom

The target exists. `apps/angular-ai-devtools/project.json:126-138`:

```json
    "test": {
      "executor": "@angular/build:unit-test",
      "cache": false,
      "options": {
        "watch": false,
        "include": [
          "**/*.spec.ts"
        ],
        "exclude": [
          "**/*.node.test.ts"
        ]
      }
    },
```

(Confirmed resolved by nx itself, not just by reading the file — §7, command 2, which prints
`"test":{...,"executor":"@angular/build:unit-test","options":{"watch":false,"include":["**/*.spec.ts"],"exclude":["**/*.node.test.ts"]}`.)

`include` is relative to the project root, so it is `apps/angular-ai-devtools/**/*.spec.ts` — 33 files plus the one
Playwright spec in the sibling `apps/angular-ai-devtools-e2e` project, which this target does not own.

**Runner: vitest.** No `runner` option is set, and the executor's schema defaults it
(`node_modules/@angular/build/src/builders/unit-test/schema.json:16-21`):

```json
"runner": {
  "type": "string",
  "description": "Specifies the test runner to use for test execution.",
  "default": "vitest",
  "enum": ["karma", "vitest"]
},
```

The generator default agrees (`nx.json:44-49`): `"unitTestRunner": "vitest-angular"`. The executed run printed
`RUN v4.1.12` (§7, commands 3 and 4).

**Config file: there is none.** `apps/angular-ai-devtools/` holds only `project.json`, three `tsconfig.*.json` files
(§7, command 2b), and no `vitest.config.*`; the repo has no `vitest*` config at the root either (command 2b). No
`runnerConfig` option is set in `project.json:126-138`, and the executor only announces a search when the option is
truthy (`runners/vitest/index.js:59-64`), so the builder generates its own in-memory config. The nearest thing to a
config file that *is* read is `apps/angular-ai-devtools/tsconfig.spec.json:1-8`:

```json
{
  "extends": "./tsconfig.json",
  "compilerOptions": {
    "outDir": "../../dist/out-tsc",
    "types": [
      "vitest/globals"
```

**Environment: jsdom — Node with a jsdom DOM, not a browser.** Nothing in the project sets browsers, and the schema
states the default (`schema.json:27-28`):

> "Specifies the browsers to use for test execution. When not specified, tests are run in a Node.js environment using
> jsdom."

The executor's own gate says the same (`runners/vitest/index.js:41-43`):

```js
        else {
            // DOM emulation is used when no browsers are specified
            checker.checkAny(['jsdom', 'happy-dom'], 'A DOM environment is required for non-browser tests. Please install either "jsdom" or "happy-dom".');
        }
```

and the environment string is chosen at runtime (`runners/vitest/plugins.js:56-65`):

```js
async function findTestEnvironment(projectResolver) {
    try {
        projectResolver('happy-dom');
        return 'happy-dom';
    }
    catch {
        // happy-dom is not installed, fallback to jsdom
        return 'jsdom';
    }
}
```

with the default applied only when the user set none (`plugins.js:206-209`):

```js
                    // If the user has not specified an environment, use a smart default.
                    ...(!testConfig?.environment
                        ? { environment: await findTestEnvironment(projectResolver) }
                        : {}),
```

`happy-dom` is **not** installed at this head (`Test-Path node_modules/happy-dom` → `False`, §7 command 2c) and
`jsdom` is (`True`; also `package.json:45` `"jsdom": "^27.1.0"`). So the resolved environment is `jsdom` — the
string is `'jsdom'`, the fallback arm above, not a browser mode and no browser name anywhere.

## 3. The two existing component specs, in full, and what `TestBed` needs

`apps/angular-ai-devtools/src/app/n1-update-cause.component.spec.ts` — 18 lines, one test:

```ts
import { TestBed } from '@angular/core/testing';
import { N1UpdateCauseComponent } from './n1-update-cause.component';
import { UpdateCauseService } from './n1-update-cause.service';
import { ExtensionMessageService } from './extension-message.service';

describe('N1UpdateCauseComponent', () => {
  it('renders not-supported state', () => {
    const fixture = TestBed.configureTestingModule({
      imports: [N1UpdateCauseComponent],
    }).createComponent(N1UpdateCauseComponent);
    const ext = TestBed.inject(ExtensionMessageService);
    ext.notSupported.set(true);
    ext.notSupportedReason.set('no profiler');
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    expect(el.textContent).toContain('not supported');
  });
});
```

`apps/angular-ai-devtools/src/app/n3-di-doctor.component.spec.ts` — 12 lines, one test named `creates`:

```ts
import { TestBed } from '@angular/core/testing';
import { N3DiDoctorComponent } from './n3-di-doctor.component';

describe('N3DiDoctorComponent', () => {
  it('creates', async () => {
    await TestBed.configureTestingModule({
      imports: [N3DiDoctorComponent],
    }).compileComponents();
    const fixture = TestBed.createComponent(N3DiDoctorComponent);
    expect(fixture).toBeTruthy();
  });
});
```

**Providers each existing spec passes: none — both pass only `imports`.**

| Spec | `imports` | `providers` | Lines |
|---|---|---|---|
| `n1-update-cause.component.spec.ts` | `[N1UpdateCauseComponent]` | *(absent)* | 8-10 |
| `n3-di-doctor.component.spec.ts` | `[N3DiDoctorComponent]` | *(absent)* | 6-8 |

That is sufficient because every injected dependency is `providedIn: 'root'`:

- `extension-message.service.ts:118` — `@Injectable({ providedIn: 'root' })`
- `extension-prompt.service.ts:42` — `@Injectable({ providedIn: 'root' })`
- `di-doctor.service.ts:5` — `@Injectable({ providedIn: 'root' })`
- `stale-view.service.ts:60`, `signal-provenance.service.ts:17`, `n1-update-cause.service.ts:10` — same

and the six components inject exactly these, e.g. `n1-update-cause.component.ts:183-185`:

```ts
  protected readonly service = inject(UpdateCauseService);
  protected readonly ext = inject(ExtensionMessageService);
  protected readonly prompt = inject(ExtensionPromptService);
```

`n3-di-doctor.component.ts:73-75` is the same shape; `stale-view.component.ts:55-59` additionally injects
`StaleViewScanService`, `StaleViewService` and `UpdateCauseService`. So a recording suite needs **no provider list at
all** for the default path, and only needs `providers:` when it wants to *substitute* one — which the repo already
does where a real message channel is in the way (`page-picker.component.spec.ts:100-103`):

```ts
  TestBed.configureTestingModule({
    imports: [PagePickerComponent],
    providers: [{ provide: ExtensionMessageService, useValue: ext }],
  });
```

The other provider-bearing pattern in the app is for router/HTTP rather than services (`app.spec.ts:10-13`):
`providers: [provideRouter(appRoutes), provideHttpClient()]`. Neither of the two answer-block specs needs it.

Verified by execution, not inference: both existing component specs were run alone through the nx target and passed
(§7, commands 3 and 4). The n1 run is the direct proof that `imports:`-only configuration resolves
`ExtensionMessageService` and lets a test set one of its signals.

## 4. Can a spec read `fixture.nativeElement.innerHTML`? Yes

**Yes.** `fixture.nativeElement` is the host `HTMLElement` from the jsdom document the runner supplies
(§2), the six templates put the answer block in their own template (not behind a child component or a portal — the
table in the preamble), and `detectChanges()` renders it. The exact call a recording suite would make:

```ts
const fixture = TestBed.configureTestingModule({ imports: [C] }).createComponent(C);
/* drive the state that makes `@if (answer())` true */
fixture.detectChanges();
const markup = (fixture.nativeElement as HTMLElement).innerHTML;
```

The two halves of that call are already exercised in this project, just not together:

- `fixture.nativeElement` DOM reads: `page-picker.component.spec.ts:114-116` —
  `fixture.nativeElement.querySelectorAll(`[data-testid="${testId}"]`)`.
- `innerHTML` on a live jsdom node: `tool-registry/role-name.spec.ts:517` — `const markupBefore = root.innerHTML;`
  and `:548` `expect(root.innerHTML).toBe(markupBefore);`.
- The `data-testid` the recording would select: `n1-update-cause.component.spec.ts:15-16` already reads
  `fixture.nativeElement` and asserts on its text.

`innerHTML` on a `fixture.nativeElement` specifically is **unverified by an executed example** — no spec in
`apps/angular-ai-devtools/src` reads `nativeElement.innerHTML` today (§8). Everything it requires is present, and the
read is plain DOM, so the risk is zero, but the milestone should take one such read in its first task rather than
assume it.

**What the recording must drive first.** The block is conditional (§ preamble), and the levers differ per component:

| Component | Lever | Line |
|---|---|---|
| `n1-update-cause` | `prompt.answer()` fallback (public signal) or `cachedAnswer` set by `explain()` | `n1-update-cause.component.ts:58-65`, `:239-243` |
| `n2-signal-provenance` | same shape | `n2-signal-provenance.component.ts:94-98`, `:254` |
| `n3-di-doctor` | **local** `answer` set only by `explain()` after `prompt.explainFacts()` | `n3-di-doctor.component.ts:77`, `:98-106` |
| `error-explainer` | **local** `answer` set by `explain(err)` | `error-explainer.component.ts:52`, `:58-68` |
| `interop` | service signal | `interop.service.ts:308` `readonly answer = signal(null as string \| null);` |
| `stale-view` | service signal | `stale-view.service.ts:65` `readonly answer = signal<string \| null>(null);` |

`ExtensionPromptService.answer` is public and writable (`extension-prompt.service.ts:46` —
`readonly answer = signal<string | null>(null);`), so n1/n2 can be driven from the spec without a stub. n3 and
error-explainer hold `protected` local signals (`n3-di-doctor.component.ts:77`,
`error-explainer.component.ts:52`), so their answer block is reachable only by driving `explain()` — which requires a
`providers:` substitution of `ExtensionPromptService` (`ready()` is true only after `checkAvailability()` against a
`LanguageModel`, `extension-prompt.service.ts:48-77`) plus, for n3, a selected DI path
(`di-doctor.service.ts:10` `readonly selectedPath = signal<DiResolutionPath | null>(null);`) and a
`[data-testid="explain"]` click (`n3-di-doctor.component.ts:58`). That is a real, bounded piece of work for the
milestone — not a blocker, but the record cannot be taken from pristine fixtures.

## 5. How recordings are armed and read here

The manifest is `scripts/recordings.json`, a flat array of `{recording, suite, arm}` (`:1-37`). Three of its seven
rows, verbatim:

```json
  {
    "recording": "research/raw/m044-gate-shapes.json",
    "suite": "scripts/gate-integrity.test.mjs",
    "arm": "M044_CAPTURE=1"
  },
```

```json
  {
    "recording": "research/raw/m056-gate-stability.json",
    "suite": "scripts/gate-stability-record.test.mjs",
    "arm": "M056_CAPTURE=1"
  },
```

```json
  {
    "recording": "research/raw/m069-token-baseline.json",
    "suite": "scripts/token-baseline.test.mjs",
    "arm": "M069_CAPTURE=1"
  },
```

The full list: `m044-gate-shapes.json`, `m056-gate-stability.json`, `m064-verdict-claims.json`,
`m055-record-shapes.json`, `m068-head-record.json`, `m069-token-baseline.json`, `m069-verdict-claims.json`
(`scripts/recordings.json:2-36`). **Every record path is under `research/raw/`** — the manifest has no row pointing
anywhere else, and `research/raw/` holds 172 files at this head (§7 command 5).

**Arming** is a milestone-named environment variable, read once at module load. `scripts/gate-integrity.test.mjs:118`:

```js
const ARMED = String(process.env.M044_CAPTURE ?? '').trim() === '1';
```

The same shape in `scripts/token-baseline.test.mjs:96,100`:

```js
const CAPTURE_ENV = 'M069_CAPTURE';
```
```js
const ARMED = String(process.env[CAPTURE_ENV] ?? '').trim() === '1';
```

and the armed command is spelled with the cmd.exe quoting the repo settled on, `gate-integrity.test.mjs:81`:

```js
const ARMED_CAPTURE_COMMAND = `set "M044_CAPTURE=1"&& node --experimental-strip-types --test "${SCRIPT}"`;
```

(`gate-stability-record.test.mjs:98` carries the identical shape: ``const ARMED_COMMAND = `set "M056_CAPTURE=1"&& ${CHECK_COMMAND}`;``)

**What the armed run writes**, and only when a value actually moved (`gate-integrity.test.mjs:71-72, 1841, 1855-1866`):

```js
const RECORD_REL = 'research/raw/m044-gate-shapes.json';
const RECORD_PATH = join(ROOT, RECORD_REL);
```
```js
  writeFileSync(path, bytes);
```
```js
if (ARMED) {
  test('armed: re-derive, write only what moved, and a second run changes no byte', (t) => {
```
```js
    const first = capture(RECORD_PATH, new Date().toISOString());
```

The write target is therefore always a path the suite names as a constant and the manifest names as a row; nothing
writes `research/raw/` implicitly.

**How a reader reads it back** — the default (unarmed) run, `gate-integrity.test.mjs:1917-1934`:

```js
test('the recording is the canonical serialisation of its own record', () => {
  const text = stripBom(readFileSync(RECORD_PATH, 'utf8'));
  assertCanonical(text, JSON.parse(text));
});

test('the recording still re-derives from the tree, the range and the stream this head carries', (t) => {
  const text = stripBom(readFileSync(RECORD_PATH, 'utf8'));
  const record = JSON.parse(text);
  const derived = derive('a run that found nothing to move', null);
```

so reading back is `readFileSync` + `JSON.parse` + a re-derivation compared against the file, and a stale record is a
red pin, not a silent pass.

**The manifest is itself policed**, which matters for adding a row: `scripts/head-record.test.mjs:704-737` reads
`scripts/recordings.json` (`:61 const RECORDINGS_REL = 'scripts/recordings.json';`) and asserts that the row's
`suite` equals the writing suite's own `SUITE_REL` (`:722-731`), quotes the row's own values, and requires the gate
census to carry a reason row keyed by that suite path (`:732-737`):

```js
  const gate = readText(GATE_REL, 'the census owes this suite its reason row');
  const reasonRow = gate.includes(`'${SUITE_REL}':`);
```

`SUITE_REL` is a plain repo-relative path (`head-record.test.mjs:49` `const SUITE_REL = 'scripts/head-record.test.mjs';`)
and the census keys are plain strings (`gate-integrity.test.mjs:3594-3600`, e.g. `'scripts/panel-bundle-budget.test.mjs':`),
so the manifest's `suite` field is not restricted to `scripts/` by any code read here.

## 6. VERDICT — yes, one recording suite can capture all six, and it must be an app spec

**One suite can do it.** All six components are rendered by the same runner in the same environment (§2: vitest,
jsdom, Node), each carries `data-testid="ai-answer"` in its own template, `TestBed` needs no providers for the
`providedIn: 'root'` graph (§3), and `fixture.nativeElement.innerHTML` is an ordinary DOM read on the rendered host
(§4). One `*.spec.ts` can loop the six components, drive each one's answer state through its own lever (§4 table),
`detectChanges()`, and read six innerHTML strings — with the caveat that n3 and error-explainer require a
`providers:` substitution of `ExtensionPromptService` and a driven `explain()`, not a pristine fixture.

**It belongs in the app's vitest project, not in `scripts/`.** The lines that decide it are `package.json:15`, whose
globs never name `apps/`:

```json
"node --experimental-strip-types --test \"scripts/**/*.test.mjs\" \"extension/**/*.test.mjs\" \"src/**/*.test.ts\" \"src/**/*.spec.ts\" && ... && npm run test:app"
```

and `package.json:17`:

```json
"test:app": "npx nx run angular-ai-devtools:test",
```

whose target is `@angular/build:unit-test` with `"include": ["**/*.spec.ts"]`
(`apps/angular-ai-devtools/project.json:126-138`). A `scripts/*.test.mjs` suite cannot host it: those suites run
under bare `node --test` and reach Angular only by *text* or by *stubbing the framework*. The precedent is explicit
— `scripts/console-panel-record.test.mjs:124, 501-502` reads the panel source as a string and imports a
decorator-free module:

```js
const SURFACE_REL = 'apps/angular-ai-devtools/src/app/panel-console.ts';
```
```js
const SURFACE_SRC = readFileSync(join(ROOT, SURFACE_REL), 'utf8');
const SURFACE = await import(pathToFileURL(join(ROOT, SURFACE_REL)).href);
```

and the other such suite says so in its own comment (`scripts/after-render-fixture.test.mjs:17-20`):

```js
// The behavioural proof runs the component's own `readTargetWidth` out of its real
// TypeScript source. Angular is replaced with inert stubs because the subject is
// the method body (resolve the child, read offsetWidth) and its afterNextRender
// call site, not the framework: no browser, no zone, no TestBed.
```

with the stub at `:38-47` (`const angularStub = { Component: () => (target) => target, ...}` /
`if (specifier === '@angular/core') return angularStub;`). And `console-panel-record.test.mjs:614-618` runs its JS
in a context with "no DOM" — `createContext({})`. So: **the recording suite is
`apps/angular-ai-devtools/src/app/*.spec.ts`, armed by a milestone variable in the `M###_CAPTURE` spelling, writing
one file under `research/raw/`, with its row added to `scripts/recordings.json` and its census reason row added to
`scripts/gate-integrity.test.mjs`.**

One inherited wrinkle: the app tree already carries two `node:test` suites,
`apps/angular-ai-devtools/src/app/interop-slice.node.test.ts` and `interop-attribution.node.test.ts`, and the vitest
target excludes them by name (`project.json:134-136` `"exclude": ["**/*.node.test.ts"]`), while the root
`node --test` globs do not reach `apps/` (§7 command 1: `src/**/*.test.ts` resolves to 1 file under the root `src/`,
not to the two under `apps/`). No script read here runs them. That is *not* how the recording suite should be filed —
it would put Angular back in front of a runner that cannot compile it — but the milestone should not copy that shape,
and `.project/research/DOCS-AUDIT.md:867` currently claims those two files are covered by `package.json:15`, which
the resolved globs contradict.

---

## 7. Commands run, with their actual output

**1 — the root `test` script, and what its globs resolve to** (`node -e` over `package.json`, plus `fs.globSync` at
the same cwd npm uses):

```
node --experimental-strip-types --test "scripts/**/*.test.mjs" "extension/**/*.test.mjs" "src/**/*.test.ts" "src/**/*.spec.ts" && node scripts/run-user-scope-tests.mjs && npm run test:skills && npm run test:app && npm run test:held-out
```
```
scripts/**/*.test.mjs -> 155 file(s): scripts\after-render-fixture.test.mjs, scripts\after-render-ordering.test.mjs, scripts\autonomy-gaps.test.mjs
extension/**/*.test.mjs -> 11 file(s): extension\agent-main.test.mjs, extension\background.test.mjs, extension\error-boundary.test.mjs
src/**/*.test.ts -> 1 file(s): src\main-world\provenance-tracer.test.ts
src/**/*.spec.ts -> 1 file(s): src\main-world\interop-keep-list.spec.ts
apps/**/*.spec.ts (NOT in the script) -> 34 files
node v26.13.0
```

**2 — the nx test target as printed by `Select-String`** (`powershell -Command "Get-Content
apps/angular-ai-devtools/project.json | Select-String -Pattern 'test' -Context 2,6"`, trimmed to the target):

```
        }
      },
>     "test": {
>       "executor": "@angular/build:unit-test",
        "cache": false,
        "options": {
          "watch": false,
          "include": [
            "**/*.spec.ts"
          ],
          "exclude": [
>           "**/*.node.test.ts"
          ]
        }
      },
      "serve-static": {
        "executor": "@nx/web:file-server",
```

and the same target as nx resolves it (`npx nx show project angular-ai-devtools --json`, excerpt):

```
"test":{"cache":false,"inputs":["default","^default","extensionArtifacts","projectBookkeeping"],"executor":"@angular/build:unit-test","options":{"watch":false,"include":["**/*.spec.ts"],"exclude":["**/*.node.test.ts"]},"configurations":{},"parallelism":true}
```

**2b/2c — no runner config; which DOM implementation is installed:**

```
project.json  tsconfig.app.json  tsconfig.check.json  tsconfig.json  tsconfig.spec.json
--- (no *vitest* file at the repo root, and no vite*.config.* outside node_modules and spikes/)
=== happy-dom installed? ===
False
=== jsdom ===
True
```

**3 — the smallest existing component spec, run alone through the nx target** (`npx nx test angular-ai-devtools
--include="**/n3-di-doctor.component.spec.ts"`; the whole suite was deliberately not run):

```
> nx run angular-ai-devtools:test --include=**/n3-di-doctor.component.spec.ts
✔ Building...
Application bundle generation complete. [3.265 seconds]
 RUN  v4.1.12 D:/projects/sandbox/angular-ai-devtools
 ✓ angular-ai-devtools  apps/angular-ai-devtools/src/app/n3-di-doctor.component.spec.ts (1 test) 28ms
 Test Files  1 passed (1)
      Tests  1 passed (1)
   Duration  902ms (transform 44ms, setup 169ms, import 26ms, tests 28ms, environment 487ms)
 NX  Successfully ran target test for project angular-ai-devtools
```

`RUN v4.1.12` is vitest; `environment 487ms` is the jsdom setup the executor reported for the run.

**4 — the n1 spec, the one that injects `ExtensionMessageService` with no `providers:`, run alone:**

```
> nx run angular-ai-devtools:test --include=**/n1-update-cause.component.spec.ts
 RUN  v4.1.12 D:/projects/sandbox/angular-ai-devtools
 ✓ angular-ai-devtools  apps/angular-ai-devtools/src/app/n1-update-cause.component.spec.ts (1 test) 82ms
 Test Files  1 passed (1)
      Tests  1 passed (1)
   Duration  1.17s (transform 60ms, setup 267ms, import 34ms, tests 82ms, environment 534ms)
 NX  Successfully ran target test for project angular-ai-devtools
```

**5 — the app's spec listing with line counts** (`Get-ChildItem 'apps/angular-ai-devtools/src/app/*.spec.ts' -File`
then `(Get-Content $f).Count`; 22 files directly in `src/app`, 33 under `src/` in total):

```
   172  anti-pattern-detector.spec.ts
   551  app.spec.ts
   864  chat-entry.component.spec.ts
   288  companion.spec.ts
   198  context-budget.spec.ts
    12  di-path-display.spec.ts
   846  extension-message.service.spec.ts
   151  extension-prompt.service.spec.ts
   385  feature-fingerprint.spec.ts
   321  message-ring-buffer.spec.ts
    18  n1-update-cause.component.spec.ts
    12  n3-di-doctor.component.spec.ts
   619  page-picker.component.spec.ts
   305  panel-context.spec.ts
 10976  panel-demo.spec.ts
   448  panel-guard-phase.spec.ts
   419  panel-outlet.spec.ts
   217  signal-provenance.service.spec.ts
   202  signal-provenance.spec.ts
   457  tool-groups.spec.ts
   236  update-cause-chain.spec.ts
   528  worker-read.service.spec.ts
--- total specs in apps tree ---
33
```

The `*.node.test.ts` pair inside the app tree and the Playwright spec in `apps/angular-ai-devtools-e2e` are the
files that account for the difference between 33 (app `src/`) and 34 (`apps/**/*.spec.ts`).

**6 — `research/raw/` inventory and the four answer-block spec probes:**

```
172                                  (files in research/raw)
research/raw/m044-gate-shapes.json -> True, 241447 bytes
ai-answer referenced in any app spec: 0 matches
n1-update-cause spec exists: True    n2-signal-provenance: False
n3-di-doctor: True                   error-explainer: False
interop: False                       stale-view: False
```

The last block is the milestone's whole premise, re-measured once: four of the six components have no spec at all,
and no spec anywhere in `apps/angular-ai-devtools/src` spells `ai-answer`.

## 8. What this does not claim

- **Not run: the app's whole suite.** Only the two component specs above were executed, targeted by `--include`, so
  this file says nothing about the other 31 spec files' state at this head.
- **Not exercised: `fixture.nativeElement.innerHTML` in this project.** The read is plain DOM, its two ingredients
  are both exercised separately (§4), and nothing suggests it would fail — but no executed example exists here, and
  the claim "a recording suite can read the markup" rests on the code, not on a green run of a recording suite.
- **Not exercised: writing a file from inside a vitest spec.** The record writers read here are all `node:test`
  suites (§5); `writeFileSync` inside a `*.spec.ts` under the jsdom environment is **unverified** by any command in
  this repo, and it is the first thing the milestone's recording task should prove with a one-file write before
  building six probes on top of it. The environment is Node-with-jsdom (§2), so the builtin should import, but that
  is an inference.
- **Not decided here: the record's shape**, its arm name, or its row in `scripts/recordings.json` — §5 states how
  those work, not what M070 should put in them.
- **Not verified: that the two `apps/**/*.node.test.ts` suites are executed by anything.** They are excluded from the
  vitest target (`project.json:134-136`), excluded from `tsconfig.check.json:41`, and unreachable by the root
  `node --test` globs (§7 command 1). Whether some other script runs them was not established, and
  `.project/research/DOCS-AUDIT.md:867` asserts they are covered by `package.json:15`, which the resolved globs
  contradict.
