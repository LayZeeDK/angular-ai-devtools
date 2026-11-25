# Dimension: Duplication inventory across the six Explorer panel components

Scope: what the six components repeat, measured rather than recalled, so a shared shell can be
harvested from the repetition instead of designed ahead of it.

Branch under test: `gsd-path/M070`. Repository root: `D:\projects\sandbox\angular-ai-devtools`.
Shell: cmd.exe; `powershell` is Windows PowerShell 5.1. Unix text tools (grep/sed/find/head) are
denied in this environment, so all measurement used PowerShell `Select-String` / `Get-Content`
plus the read_file and grep tools.

The six files, all under `apps/angular-ai-devtools/src/app/`:

| # | File | Template lines | Total lines |
|---|------|----------------|-------------|
| 1 | `n1-update-cause.component.ts` | 12-105 | 253 |
| 2 | `n2-signal-provenance.component.ts` | 8-116 | 291 |
| 3 | `n3-di-doctor.component.ts` | 12-62 | 107 |
| 4 | `error-explainer.component.ts` | 18-39 | 70 |
| 5 | `interop.component.ts` | 13-48 | 70 |
| 6 | `stale-view.component.ts` | 10-44 | 77 |

Citation format used throughout: `path:line` or `path:line-line` (repo-relative). Every quoted
block is copied verbatim from the file, not retyped from memory.

**Encoding note (measured, not assumed).** The PowerShell console renders non-ASCII characters in
these templates as replacement sequences. Verified at the byte level: the character after
`'Asking AI` in `apps/angular-ai-devtools/src/app/n1-update-cause.component.ts:51` decodes to
codepoints `226,8364,166`, i.e. UTF-8 bytes `0xE2 0x80 0xA6` = U+2026 HORIZONTAL ELLIPSIS. So the
source really contains `'Asking AI…'`, and the `no components recorded yet — interact…` text at
`apps/angular-ai-devtools/src/app/n1-update-cause.component.ts:74` really contains U+2014 EM DASH
(codepoints `226,8364,8221` = `0xE2 0x80 0x94`). Quotes below use the true characters; where a
console dump in this file shows a mangled glyph, that is a console artifact, not file content.

---

## 1. `apps/angular-ai-devtools/src/app/n1-update-cause.component.ts`

### 1.1 Answer block — TWO occurrences

Occurrence 1, inside the `.ai` div that is nested under `@if (selected())`
(`apps/angular-ai-devtools/src/app/n1-update-cause.component.ts:58-66`):

```html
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

Occurrence 2, in the second, unconditional `.ai` div
(`apps/angular-ai-devtools/src/app/n1-update-cause.component.ts:92-94`):

```html
@if (prompt.answer()) {
  <p class="ai-answer" data-testid="ai-answer">{{ prompt.answer() }}</p>
}
```

Both carry `class="ai-answer"`. The `data-testid="ai-answer"` therefore appears three times in
this one file (measured below).

### 1.2 Explain affordance

Primary button (`apps/angular-ai-devtools/src/app/n1-update-cause.component.ts:44-52`):

```html
<div class="ai">
  <button
    (click)="explain()"
    [disabled]="!prompt.ready() || prompt.working()"
    class="ai-btn"
    data-testid="explain"
  >
    {{ prompt.working() ? 'Asking AI…' : 'Explain' }}
  </button>
```

Method called: `explain()` at
`apps/angular-ai-devtools/src/app/n1-update-cause.component.ts:225-244`:

```ts
protected async explain(): Promise<void> {
  const c = this.chainResult();
  if (!c) return;
  const key = `${this.selected()}::${c.chain}::${this.lastCycle()?.cycleId}`;
  if (this.cache.has(key)) {
    this.cachedAnswer.set(this.cache.get(key)!);
    return;
  }
  if (!this.prompt.ready()) {
    await this.prompt.checkAvailability();
  }
  if (!this.prompt.ready()) {
    return;
  }
  const res = await this.prompt.explain(c);
  if (res.ok) {
    this.cache.set(key, res.text);
    this.cachedAnswer.set(res.text);
  }
}
```

Prompt-service call order, measured against the four-step sequence in the brief:
`ready()` guard at line 233 → `checkAvailability()` at line 234 → `ready()` re-check at line 236 →
`explain(...)` (NOT `explainFacts`) at line 239 → answer written to the component's own
`cachedAnswer` signal at line 242. No `explainFacts` call in this file. The generic
`explain()` does route into `explainFacts` for object input
(`apps/angular-ai-devtools/src/app/extension-prompt.service.ts:145-156`), so the wire format is a
fact list, but the component-level call site is `explain(c)`.

Second affordance — `explainWithAi()` (`apps/angular-ai-devtools/src/app/n1-update-cause.component.ts:84-91`
button, `apps/angular-ai-devtools/src/app/n1-update-cause.component.ts:246-252` method):

```ts
protected explainWithAi(): void {
  const angularCause = [...this.service.recorded()]
    .reverse()
    .find((c) => c.component === 'Angular');
  const version = angularCause?.reason.match(/^v(\S+) detected$/)?.[1];
  void this.prompt.explain(version && version !== '?' ? version : null);
}
```

This path calls neither `ready()` nor `checkAvailability()` at the component level; the
availability check happens inside `runPrompt`
(`apps/angular-ai-devtools/src/app/extension-prompt.service.ts:93-94`).

### 1.3 State rendering

| State | Condition (verbatim) | Lines |
|---|---|---|
| unsupported | `@if (ext.notSupported())` → `<p class="empty" data-testid="not-supported">not supported: {{ ext.notSupportedReason() }}</p>` | 16-19 |
| empty (no selection) | `@if (selected())` is false → `<p class="empty" data-testid="empty-reason">` with inner `@if (ext.stateReceived())` "no components recorded yet — interact with the page to record a change-detection cycle" `@else` "waiting for the page tracer (no state message received)" | 71-80 |
| graph missing | `@if (c.graphUnavailable)` → `<p class="empty" data-testid="not-found">not found</p>` | 35-37 |
| empty (no cycle) | `@if (!lastCycle())` → `<p class="empty" data-testid="empty">no cycle has checked this component</p>` | 38-42 |
| loading | button label `{{ prompt.working() ? 'Asking AI…' : 'Explain' }}` plus `[disabled]="!prompt.ready() \|\| prompt.working()"` | 47, 51 |
| unavailable | `@if (!prompt.ready())` → `<p class="ai-status" data-testid="availability-reason">Prompt API: {{ prompt.availability() }}</p>` | 53-57 |
| error | `@if (prompt.error() && !prompt.answer())` → `<p class="ai-error" data-testid="ai-error">{{ prompt.error() }}</p>` (two instances) | 67-69, 95-97 |
| connection footer | `<div class="status" [class.connected]="connected">` with "Connected to extension" / "Waiting for extension messages…" | 100-104 |

No `cannot-tell` state. No state guarded by the string `cannot` anywhere in this file (measured:
the only `unknown` occurrences are TypeScript type annotations at lines 187 and 189).

### 1.4 `styles:` block, verbatim (`apps/angular-ai-devtools/src/app/n1-update-cause.component.ts:106-180`)

```
  styles: [
    `
      h2 {
        font-size: 14px;
        margin: 0;
      }
      .subtitle {
        font-size: 11px;
        color: #888;
        margin: 4px 0 12px;
      }
      .empty {
        color: #888;
        font-style: italic;
        font-size: 13px;
      }
      .picker {
        font-size: 12px;
        display: block;
        margin-bottom: 8px;
      }
      .chain {
        font-size: 13px;
        padding: 8px;
        background: #f5f9ff;
        border-radius: 4px;
        margin: 8px 0;
      }
      .ai {
        margin-top: 12px;
        border-top: 1px solid #eee;
        padding-top: 12px;
      }
      .ai-btn {
        font-size: 12px;
        padding: 4px 12px;
        cursor: pointer;
        background: #1976d2;
        color: #fff;
        border: none;
        border-radius: 4px;
      }
      .ai-btn:disabled {
        background: #90caf9;
        cursor: not-allowed;
      }
      .ai-answer {
        font-size: 13px;
        color: #333;
        line-height: 1.4;
        margin: 8px 0;
        padding: 8px;
        background: #f5f9ff;
        border-radius: 4px;
      }
      .ai-error {
        font-size: 12px;
        color: #c62828;
        margin: 8px 0;
      }
      .ai-status {
        font-size: 10px;
        color: #999;
        margin: 4px 0 0;
      }
      .status {
        font-size: 11px;
        color: #666;
        margin-top: 12px;
      }
      .connected {
        color: #4caf50;
      }
    `,
  ],
```

### 1.5 Picker and chain

Picker: YES (`apps/angular-ai-devtools/src/app/n1-update-cause.component.ts:21-30`):

```html
<label class="picker">
  Component:
  <select (change)="select($event)" data-testid="component-picker">
    @for (name of componentNames(); track name) {
      <option [value]="name" [selected]="name === selected()">
        {{ name }}
      </option>
    }
  </select>
</label>
```

No placeholder option; the selection lives in the component's own `selected` signal
(`apps/angular-ai-devtools/src/app/n1-update-cause.component.ts:191`).

Chain: YES, as a pre-flattened string
(`apps/angular-ai-devtools/src/app/n1-update-cause.component.ts:33-34`):

```html
@if (chainResult(); as c) {
  <div class="chain" data-testid="chain">{{ c.chain }}</div>
```

Note the measured oddity: the chain div renders unconditionally, and the `not found` paragraph at
lines 35-37 is a sibling governed by `c.graphUnavailable`, so both can render together.

---

## 2. `apps/angular-ai-devtools/src/app/n2-signal-provenance.component.ts`

### 2.1 Answer block — ONE occurrence

`apps/angular-ai-devtools/src/app/n2-signal-provenance.component.ts:93-101`:

```html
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

This is byte-identical to occurrence 1 in n1 except for leading indentation (n1 nests it two levels
deeper because of the extra `@if (selected())` wrapper). `class="ai-answer"` is present.

### 2.2 Explain affordance

Button (`apps/angular-ai-devtools/src/app/n2-signal-provenance.component.ts:79-87`):

```html
<div class="ai">
  <button
    (click)="explain()"
    [disabled]="!prompt.ready() || prompt.working()"
    class="ai-btn"
    data-testid="explain"
  >
    {{ prompt.working() ? 'Asking AI…' : 'Explain' }}
  </button>
```

Method (`apps/angular-ai-devtools/src/app/n2-signal-provenance.component.ts:270-290`):

```ts
protected async explain(): Promise<void> {
  const prov = this.service.provenance();
  const ap = this.service.antiPatterns();
  if (!prov || prov.graphUnavailable || prov.notFound) return;

  const facts = this.service.buildFacts(prov, ap);
  const key = `${this.service.selected()}::${JSON.stringify(facts)}`;
  if (this.cache.has(key)) {
    this.cachedAnswer.set(this.cache.get(key)!);
    return;
  }
  if (!this.prompt.ready()) {
    await this.prompt.checkAvailability();
  }
  if (!this.prompt.ready()) return;
  const res = await this.prompt.explainFacts(facts);
  if (res.ok) {
    this.cache.set(key, res.text);
    this.cachedAnswer.set(res.text);
  }
}
```

Call order: `ready()` at 281 → `checkAvailability()` at 282 → `ready()` at 284 →
`explainFacts(facts)` at 285 → own `cachedAnswer` at 288. Identical skeleton to n1's `explain()`
(same five beats, same `Map` cache, same `cachedAnswer` signal), differing only in how the facts
list and cache key are derived.

### 2.3 State rendering

| State | Condition (verbatim) | Lines |
|---|---|---|
| unsupported | `@if (ext.notSupported())` → `data-testid="not-supported"`, text `not supported: {{ ext.notSupportedReason() }}` | 12-15 |
| empty (no selection) | `@if (service.selected())` false → `<p class="emit empty">no components recorded yet</p>` | 106-108 |
| graph unavailable | `@if (prov.graphUnavailable)` → `<p class="empty" data-testid="graph-unavailable">graph unavailable</p>` | 33-36 |
| not found | `} @else if (prov.notFound) {` → `<p class="empty" data-testid="not-found">not found</p>` | 37-38 |
| empty (no findings) | `@if (ap.findings.length > 0)` false → `<p class="empty" data-testid="no-findings">no anti-patterns found</p>` | 71-74 |
| loading | `[disabled]="!prompt.ready() \|\| prompt.working()"` + label `Asking AI…` | 82, 86 |
| unavailable | `@if (!prompt.ready())` → `data-testid="availability-reason"` | 88-91 |
| error | `@if (prompt.error() && !prompt.answer())` → `data-testid="ai-error"` | 102-104 |
| connection footer | `<div class="status" [class.connected]="connected">` | 111-115 |

No `cannot-tell` state (measured: no `cannot` match in this file).

### 2.4 `styles:` block, verbatim (`apps/angular-ai-devtools/src/app/n2-signal-provenance.component.ts:117-249`)

```
  styles: [
    `
      h2 {
        font-size: 14px;
        margin: 0;
      }
      .subtitle {
        font-size: 11px;
        color: #888;
        margin: 4px 0 12px;
      }
      .empty {
        color: #888;
        font-style: italic;
        font-size: 13px;
      }
      .picker {
        font-size: 12px;
        display: block;
        margin-bottom: 8px;
      }
      .chain {
        font-size: 13px;
        padding: 8px;
        background: #f5f9ff;
        border-radius: 4px;
        margin: 8px 0;
      }
      .step {
        padding: 2px 0;
        display: flex;
        gap: 8px;
        align-items: center;
      }
      .dir {
        font-size: 11px;
        color: #888;
        text-transform: uppercase;
        min-width: 80px;
      }
      .producer {
        color: #2196f3;
      }
      .consumer {
        color: #ff9800;
      }
      .self {
        color: #4caf50;
        font-weight: bold;
      }
      .kind {
        font-size: 12px;
        color: #666;
        min-width: 100px;
      }
      .label {
        font-size: 12px;
      }
      .position {
        font-size: 11px;
        color: #999;
        margin-left: auto;
      }
      .findings {
        font-size: 13px;
        padding: 8px;
        background: #fff3f3;
        border-radius: 4px;
        margin: 8px 0;
      }
      .finding {
        padding: 4px 0;
        border-bottom: 1px solid #fee;
        display: flex;
        gap: 8px;
        align-items: center;
      }
      .rule {
        font-weight: bold;
        color: #c62828;
      }
      .evidence {
        font-size: 11px;
        color: #888;
      }
      .ai {
        margin-top: 12px;
        border-top: 1px solid #eee;
        padding-top: 12px;
      }
      .ai-btn {
        font-size: 12px;
        padding: 4px 12px;
        cursor: pointer;
        background: #1976d2;
        color: #fff;
        border: none;
        border-radius: 4px;
      }
      .ai-btn:disabled {
        background: #90caf1;
        cursor: not-allowed;
      }
      .ai-answer {
        font-size: 13px;
        color: #333;
        line-height: 1.4;
        margin: 8px 0;
        padding: 8px;
        background: #f5f9ff;
        border-radius: 4px;
        white-space: pre-wrap;
      }
      .ai-error {
        font-size: 12px;
        color: #c62828;
        margin: 8px 0;
      }
      .ai-status {
        font-size: 10px;
        color: #999;
        margin: 4px 0 0;
      }
      .status {
        font-size: 11px;
        color: #666;
        margin-top: 12px;
      }
      .connected {
        color: #4caf50;
      }
    `,
  ],
```

Two measured divergences from the n1 block that make the duplication non-verbatim:
`.ai-btn:disabled` uses `#90caf1` here vs `#90caf9` at
`apps/angular-ai-devtools/src/app/n1-update-cause.component.ts:149` (a one-character hex drift in a
copied rule), and `.ai-answer` here adds `white-space: pre-wrap;` at
`apps/angular-ai-devtools/src/app/n2-signal-provenance.component.ts:228` which n1 lacks.

### 2.5 Picker and chain

Picker: YES (`apps/angular-ai-devtools/src/app/n2-signal-provenance.component.ts:17-29`):

```html
<label class="picker">
  Component:
  <select (change)="select($event)" data-testid="component-picker">
    <option value="" [selected]="!service.selected()">
      Select a component
    </option>
    @for (name of service.componentNames(); track name) {
      <option [value]="name" [selected]="name === service.selected()">
        {{ name }}
      </option>
    }
  </select>
</label>
```

Same `class="picker"`, same `data-testid="component-picker"`, but a placeholder `<option value="">`
that n1 lacks, and selection state lives in the service rather than the component.

Chain: YES, structured (`apps/angular-ai-devtools/src/app/n2-signal-provenance.component.ts:40-54`):

```html
<div class="chain" data-testid="chain">
  @for (step of prov.steps; track step.id) {
    <div
      class="step"
      [class.producer]="step.direction === 'producer'"
      [class.consumer]="step.direction === 'consumer'"
      [class.self]="step.direction === 'self'"
    >
      <span class="dir">{{ step.direction }}</span>
      <span class="kind">{{ step.kind }}</span>
      <span class="label">{{ step.label ?? 'unnamed' }}</span>
      <span class="position">#{{ step.position }}</span>
    </div>
  }
</div>
```

---

## 3. `apps/angular-ai-devtools/src/app/n3-di-doctor.component.ts`

### 3.1 Answer block — ONE occurrence

`apps/angular-ai-devtools/src/app/n3-di-doctor.component.ts:59-61`:

```html
@if (answer()) {
  <p data-testid="ai-answer">{{ answer() }}</p>
}
```

No `class` attribute. Reads a component-local signal, not the service.

### 3.2 Explain affordance

Button (`apps/angular-ai-devtools/src/app/n3-di-doctor.component.ts:58`):

```html
<button (click)="explain()" data-testid="explain">Explain</button>
```

No `[disabled]`, no `class="ai-btn"`, no working label — unlike n1/n2.

Method (`apps/angular-ai-devtools/src/app/n3-di-doctor.component.ts:98-106`):

```ts
protected async explain(): Promise<void> {
  const p = this.service.selectedPath();
  if (!p) return;
  const facts = buildDiExplainFacts(p);
  if (!this.prompt.ready()) await this.prompt.checkAvailability();
  if (!this.prompt.ready()) return;
  const res = await this.prompt.explainFacts(facts);
  if (res.ok) this.answer.set(res.text);
}
```

Call order: `ready()` and `checkAvailability()` on one line at 102, `ready()` at 103,
`explainFacts(facts)` at 104, `answer.set` at 105. No cache; no error surface.

### 3.3 State rendering

| State | Condition (verbatim) | Lines |
|---|---|---|
| tab: path | `@if (view() === 'path')` | 26 |
| tab: diff | `} @else {` (renders `data-testid="diff-display"`) | 38-39 |
| empty (diff) | `@if (diffResult())` false → `<span>Select two components to compare</span>` | 53-55 |

Measured absence: there is no unsupported, unavailable, loading, error or cannot-tell state in the
template. `ExtensionMessageService` is injected at
`apps/angular-ai-devtools/src/app/n3-di-doctor.component.ts:74` but never referenced in the
template — a `Select-String -Pattern 'ext\.'` over the file returns no match. So n3 is the one
component of the six with no unsupported-state rendering at all.

### 3.4 `styles:` block, verbatim (`apps/angular-ai-devtools/src/app/n3-di-doctor.component.ts:63-70`)

```
  styles: [
    `
      h2 {
        font-size: 14px;
        margin: 0;
      }
    `,
  ],
```

### 3.5 Picker and chain

Picker: YES (`apps/angular-ai-devtools/src/app/n3-di-doctor.component.ts:14-21`):

```html
<label class="picker"
  >Component:
  <select (change)="select($event)" data-testid="component-picker">
    @for (p of service.availablePaths(); track p.component) {
      <option [value]="p.component">{{ p.component }}</option>
    }
  </select>
</label>
```

Same `class="picker"` and same `data-testid="component-picker"` as n1/n2, but no `[selected]`
binding and no placeholder — it relies on the browser's default first option.

Chain: YES, as a dependency/injection path, though it does NOT use `class="chain"`
(`apps/angular-ai-devtools/src/app/n3-di-doctor.component.ts:27-37`):

```html
<div data-testid="path-display">
  @for (e of pathEntries(); track e.nodeIndex) {
    <div class="injector">
      <span class="name">{{ e.injectorName }}</span>
      <span class="depth">L{{ e.depth }}</span>
      @for (p of e.providers; track p.token) {
        <span class="provider">{{ p.token }} ({{ p.provider }})</span>
      }
    </div>
  }
</div>
```

Data comes from `formatDiPath` (`apps/angular-ai-devtools/src/app/n3-di-doctor.component.ts:5`).

---

## 4. `apps/angular-ai-devtools/src/app/error-explainer.component.ts`

### 4.1 Answer block — ONE occurrence

`apps/angular-ai-devtools/src/app/error-explainer.component.ts:35-37`:

```html
@if (answer()) {
  <p data-testid="ai-answer">{{ answer() }}</p>
}
```

No `class` attribute; component-local signal.

### 4.2 Explain affordance

Button, rendered per captured error inside the `@for`
(`apps/angular-ai-devtools/src/app/error-explainer.component.ts:32`):

```html
<button (click)="explain(err)" data-testid="explain">Explain</button>
```

Method (`apps/angular-ai-devtools/src/app/error-explainer.component.ts:58-69`):

```ts
protected async explain(err: any): Promise<void> {
  const digest = errorDigest as any;
  if (!shouldCallModel(digest, err?.code ?? null)) {
    this.answer.set(NO_DIGEST_ENTRY);
    return;
  }
  const facts = buildErrorExplainFacts(err, digest);
  if (!this.prompt.ready()) await this.prompt.checkAvailability();
  if (!this.prompt.ready()) return;
  const res = await this.prompt.explainFacts(facts);
  if (res.ok) this.answer.set(res.text);
}
```

Call order: a local pre-gate `shouldCallModel(...)` at 60 short-circuits to
`answer.set(NO_DIGEST_ENTRY)` at 61 (a "no digest entry" answer rendered through the same
`ai-answer` paragraph); otherwise `ready()`/`checkAvailability()` at 65, `ready()` at 66,
`explainFacts(facts)` at 67, `answer.set` at 68. Same four beats as n3, plus a pre-gate.

### 4.3 State rendering

| State | Condition (verbatim) | Lines |
|---|---|---|
| empty | `@if (ext.capturedErrors().length === 0)` → `<p class="empty" data-testid="empty-state">${EMPTY_STATE}</p>` | 20-21 |
| list | `@for (err of ext.capturedErrors(); track err.timestamp)` → `data-testid="captured-error"` | 23-34 |

`EMPTY_STATE` resolves to the literal `'No captured errors'`
(`src/main-world/error-capture.ts:20`). Measured absence: no unsupported, unavailable, loading,
error or cannot-tell state.

### 4.4 `styles:` block, verbatim (`apps/angular-ai-devtools/src/app/error-explainer.component.ts:40-47`)

```
  styles: [
    `
      h2 {
        font-size: 14px;
        margin: 0;
      }
    `,
  ],
```

### 4.5 Picker and chain

Picker: NO (`<select` count 0, measured). Chain: NO — the component renders three flat spans
(code, owning component, digest entry) at
`apps/angular-ai-devtools/src/app/error-explainer.component.ts:25-31` and no chain-shaped markup.

---

## 5. `apps/angular-ai-devtools/src/app/interop.component.ts`

### 5.1 Answer block — ONE occurrence

`apps/angular-ai-devtools/src/app/interop.component.ts:44-46`:

```html
@if (svc.answer()) {
  <p data-testid="ai-answer">{{ svc.answer() }}</p>
}
```

No `class` attribute; reads the service's signal, not the component's.

### 5.2 Explain affordance

Button, per slice (`apps/angular-ai-devtools/src/app/interop.component.ts:36`):

```html
<button (click)="explain(s)" data-testid="explain">Explain</button>
```

Method (`apps/angular-ai-devtools/src/app/interop.component.ts:66-69`):

```ts
protected async explain(s: any): Promise<void> {
  const res = await this.svc.explain(s);
  if (res.ok && res.text) this.answer.set(res.text);
}
```

The four prompt-service beats are delegated to the service
(`apps/angular-ai-devtools/src/app/interop.service.ts:351-373`):
`ready()`/`checkAvailability()` at 367 → `ready()` at 368 → `explainFacts(facts)` at 372 →
`this.answer.set(res.text)` at 373. A missing-fact gate precedes it at
`apps/angular-ai-devtools/src/app/interop.service.ts:354-358`.

Measured inconsistency worth flagging for the shell design: the component declares its own
`answer` signal at `apps/angular-ai-devtools/src/app/interop.component.ts:62` and writes it at
line 68, but the template never reads it — the only reads of `answer` in the file are
`svc.answer()` at lines 44 and 45. Both channels are written; only the service channel is read.

### 5.3 State rendering

| State | Condition (verbatim) | Lines |
|---|---|---|
| unsupported | `@if (ext.notSupported())` → `<p class="unsupported" data-testid="unsupported">Unsupported: Angular {{ ext.notSupportedReason() }}</p>` | 15-18 |
| unavailable | `} @else if (svc.unavailable()) {` → `<p class="unavailable" data-testid="unavailable">unavailable: signal graph destroyed</p>` | 19-22 |
| empty | `} @else if (svc.slices().length === 0) {` → `<p class="empty" data-testid="empty-state">no interop findings</p>` | 23-24 |
| missing fact | `@if (svc.missingFact())` → `<p class="missing" data-testid="missing-fact">missing fact: {{ svc.missingFact() }}</p>` | 39-43 |

Measured absence: no loading/working state and no error paragraph (no `data-testid="ai-error"`, no
`[disabled]` in this file). No cannot-tell. Note the unsupported wording differs from n1/n2:
`Unsupported: Angular …` here vs `not supported: …` at
`apps/angular-ai-devtools/src/app/n1-update-cause.component.ts:18`.

### 5.4 `styles:` block, verbatim (`apps/angular-ai-devtools/src/app/interop.component.ts:49-56`)

```
  styles: [
    `
      h2 {
        font-size: 14px;
        margin: 0;
      }
    `,
  ],
```

### 5.5 Picker and chain

Picker: NO. Chain: NO — producers and consumers are rendered as joined strings, not a chain
(`apps/angular-ai-devtools/src/app/interop.component.ts:33-34`):

```html
<p data-testid="producer">producers: {{ s.producers.join(', ') }}</p>
<p data-testid="consumer">consumers: {{ s.consumers.join(', ') }}</p>
```

---

## 6. `apps/angular-ai-devtools/src/app/stale-view.component.ts`

### 6.1 Answer block — ONE occurrence

`apps/angular-ai-devtools/src/app/stale-view.component.ts:40-42`:

```html
@if (svc.answer()) {
  <p data-testid="ai-answer">{{ svc.answer() }}</p>
}
```

No `class` attribute; service-owned signal.

### 6.2 Explain affordance

Button, per finding (`apps/angular-ai-devtools/src/app/stale-view.component.ts:32`):

```html
<button (click)="explain(f)" data-testid="explain">Explain</button>
```

Method (`apps/angular-ai-devtools/src/app/stale-view.component.ts:73-76`):

```ts
protected async explain(f: any): Promise<void> {
  const res = await this.svc.explain(f);
  if (res.ok && res.text) this.answer.set(res.text);
}
```

Delegated beats (`apps/angular-ai-devtools/src/app/stale-view.service.ts:76-92`): missing-fact gate
at 79-83 → `ready()`/`checkAvailability()` at 86 → `ready()` at 87 → `explainFacts(facts)` at 91 →
`this.answer.set(res.text)` at 92. Structurally the same as interop, with a different fact shaper.

Same duplicated-channel artifact as interop: local `answer` declared at
`apps/angular-ai-devtools/src/app/stale-view.component.ts:60`, written at line 75, never read —
the only `answer()` reads are `svc.answer()` at lines 40 and 41.

### 6.3 State rendering

| State | Condition (verbatim) | Lines |
|---|---|---|
| unsupported | `@if (ext.notSupported())` → `<p class="unsupported" data-testid="unsupported">Unsupported: Angular {{ ext.notSupportedReason() }}</p>` | 12-15 |
| unavailable | `} @else if (svc.unavailable()) {` → `<p class="unavailable" data-testid="unavailable">unavailable: signal graph destroyed</p>` | 16-19 |
| empty | `} @else if (scan.findings().length === 0) {` → `<p class="empty" data-testid="empty-state">no stale-view findings</p>` | 20-21 |
| missing fact | `@if (svc.missingFact())` → `data-testid="missing-fact"` | 35-39 |
| hedged / cannot-tell wording | `<span class="hedged" data-testid="hedged">the template may show a stale value</span>` — a per-row hedge, not a state branch | 25-27 |

The hedged span at lines 25-27 is the closest thing to a "cannot-tell" rendering in the six, and it
is a static per-finding label, not a conditional branch. No loading/working state, no error
paragraph, no `[disabled]`.

### 6.4 `styles:` block, verbatim (`apps/angular-ai-devtools/src/app/stale-view.component.ts:45-52`)

```
  styles: [
    `
      h2 {
        font-size: 14px;
        margin: 0;
      }
    `,
  ],
```

### 6.5 Picker and chain

Picker: NO. Chain: NO. The file does contain a cross-service `effect` that reaches into
`UpdateCauseService` recorded cycles to start a scan
(`apps/angular-ai-devtools/src/app/stale-view.component.ts:63-71`), but it renders nothing:

```ts
effect(() => {
  const cycles = this.cause.recordedCycles();
  const last = cycles.length ? cycles[cycles.length - 1] : null;
  const graph = last?.checks?.length
    ? (last.checks[0] as { graph?: unknown }).graph
    : null;
  if (graph) this.scan.startScan(graph);
});
```

---

## Measurement commands and their actual output

### M1. Required: `data-testid="ai-answer"` across `*.component.ts`

Command run (as specified, with a table formatter appended):

```
powershell -Command "Get-ChildItem apps/angular-ai-devtools/src/app/*.component.ts | Select-String -Pattern 'data-testid=\"ai-answer\"' | Select-Object Path,LineNumber,Line"
```

That form produced unreadable output: the `Line` column contains whole HTML fragments and the
console wrapped it one character per row (the run emitted 64,015 characters for nine hits, and the
captured log was truncated). To get a usable record the same selection was re-run with one hit per
line. Actual output:

```
D:\projects\sandbox\angular-ai-devtools\apps\angular-ai-devtools\src\app\error-explainer.component.ts:36: <p data-testid="ai-answer">{{ answer() }}</p>
D:\projects\sandbox\angular-ai-devtools\apps\angular-ai-devtools\src\app\interop.component.ts:45: <p data-testid="ai-answer">{{ svc.answer() }}</p>
D:\projects\sandbox\angular-ai-devtools\apps\angular-ai-devtools\src\app\n1-update-cause.component.ts:59: <p class="ai-answer" data-testid="ai-answer">
D:\projects\sandbox\angular-ai-devtools\apps\angular-ai-devtools\src\app\n1-update-cause.component.ts:63: <p class="ai-answer" data-testid="ai-answer">
D:\projects\sandbox\angular-ai-devtools\apps\angular-ai-devtools\src\app\n1-update-cause.component.ts:93: <p class="ai-answer" data-testid="ai-answer">{{ prompt.answer() }}</p>
D:\projects\sandbox\angular-ai-devtools\apps\angular-ai-devtools\src\app\n2-signal-provenance.component.ts:94: <p class="ai-answer" data-testid="ai-answer">
D:\projects\sandbox\angular-ai-devtools\apps\angular-ai-devtools\src\app\n2-signal-provenance.component.ts:98: <p class="ai-answer" data-testid="ai-answer">
D:\projects\sandbox\angular-ai-devtools\apps\angular-ai-devtools\src\app\n3-di-doctor.component.ts:60: <p data-testid="ai-answer">{{ answer() }}</p>
D:\projects\sandbox\angular-ai-devtools\apps\angular-ai-devtools\src\app\stale-view.component.ts:41: <p data-testid="ai-answer">{{ svc.answer() }}</p>
```

Nine hits across six files. Zero hits in any other `*.component.ts` in the directory.

### M2. Required: `<select` counts across the six

Command:

```
powershell -NoProfile -Command "$files=@('n1-update-cause.component.ts','n2-signal-provenance.component.ts','n3-di-doctor.component.ts','error-explainer.component.ts','interop.component.ts','stale-view.component.ts'); foreach ($f in $files) { $p='apps/angular-ai-devtools/src/app/'+$f; $m=Select-String -Path $p -Pattern '<select' -AllMatches; $c=($m | ForEach-Object { $_.Matches.Count } | Measure-Object -Sum).Sum; if (-not $c) { $c=0 }; $f + ' select-count=' + $c }"
```

Actual output:

```
n1-update-cause.component.ts select-count=1
n2-signal-provenance.component.ts select-count=1
n3-di-doctor.component.ts select-count=1
error-explainer.component.ts select-count=0
interop.component.ts select-count=0
stale-view.component.ts select-count=0
```

### M3. Required: each file's `styles:` block

Command:

```
powershell -NoProfile -Command "$files=@('n1-update-cause.component.ts','n2-signal-provenance.component.ts','n3-di-doctor.component.ts','error-explainer.component.ts','interop.component.ts','stale-view.component.ts'); foreach ($f in $files) { $p='apps/angular-ai-devtools/src/app/'+$f; $lines=Get-Content $p; $start=-1; $end=-1; for ($i=0; $i -lt $lines.Count; $i++) { if ($start -lt 0 -and $lines[$i] -match '^\s{2}styles: \[') { $start=$i } elseif ($start -ge 0 -and $lines[$i] -match '^\s{2}\],') { $end=$i; break } } Write-Output ('=== ' + $p + ' styles: lines ' + ($start+1) + '-' + ($end+1) + ' ==='); if ($start -ge 0) { for ($j=$start; $j -le $end; $j++) { Write-Output (('{0}: {1}' -f ($j+1), $lines[$j])) } }; Write-Output '' }"
```

Actual output (truncated per file, headers and the four one-rule bodies complete; the full bodies of
n1 and n2 are reproduced verbatim in sections 1.4 and 2.4 above):

```
=== apps/angular-ai-devtools/src/app/n1-update-cause.component.ts styles: lines 106-180 ===
106:   styles: [
107:     `
108:       h2 {
109:         font-size: 14px;
110:         margin: 0;
111:       }
112:       .subtitle {
...   [.empty .picker .chain .ai .ai-btn .ai-btn:disabled .ai-answer .ai-error .ai-status .status .connected]
179:     `,
180:   ],

=== apps/angular-ai-devtools/src/app/n2-signal-provenance.component.ts styles: lines 117-249 ===
117:   styles: [
118:     `
119:       h2 {
120:         font-size: 14px;
121:         margin: 0;
122:       }
123:       .subtitle {
...   [.empty .picker .chain .step .dir .producer .consumer .self .kind .label .position .findings .finding .rule .evidence .ai .ai-btn .ai-btn:disabled .ai-answer .ai-error .ai-status .status .connected]
248:     `,
249:   ],

=== apps/angular-ai-devtools/src/app/n3-di-doctor.component.ts styles: lines 63-70 ===
63:   styles: [
64:     `
65:       h2 {
66:         font-size: 14px;
67:         margin: 0;
68:       }
69:     `,
70:   ],

=== apps/angular-ai-devtools/src/app/error-explainer.component.ts styles: lines 40-47 ===
40:   styles: [
41:     `
42:       h2 {
43:         font-size: 14px;
44:         margin: 0;
45:       }
46:     `,
47:   ],

=== apps/angular-ai-devtools/src/app/interop.component.ts styles: lines 49-56 ===
49:   styles: [
50:     `
51:       h2 {
52:         font-size: 14px;
53:         margin: 0;
54:       }
55:     `,
56:   ],

=== apps/angular-ai-devtools/src/app/stale-view.component.ts styles: lines 45-52 ===
45:   styles: [
46:     `
47:       h2 {
48:         font-size: 14px;
49:         margin: 0;
50:       }
51:     `,
52:   ],
```

Measured result: four files (n3, error-explainer, interop, stale-view) carry a byte-identical
four-rule styles block — the same `h2 { font-size: 14px; margin: 0; }` and nothing else. n1 and n2
carry large blocks that share an identical `.ai`, `.ai-btn`, `.ai-answer`, `.ai-error`, `.ai-status`,
`.status`, `.connected`, `.subtitle`, `.empty`, `.picker`, `.chain` core.

### M4. Distinct answer-block opening tags (mechanical support for question A)

Command:

```
powershell -NoProfile -Command "$files=@('n1-update-cause.component.ts','n2-signal-provenance.component.ts','n3-di-doctor.component.ts','error-explainer.component.ts','interop.component.ts','stale-view.component.ts'); $tags=@{}; foreach ($f in $files) { $p='apps/angular-ai-devtools/src/app/'+$f; $t=Get-Content -Raw $p; $ms=[regex]::Matches($t,'<p[^>]*data-testid=\"ai-answer\"[^>]*>'); foreach ($m in $ms) { $k=$m.Value; if (-not $tags.ContainsKey($k)) { $tags[$k]=@() }; $tags[$k]+=$f } }; Write-Output ('DISTINCT ANSWER OPENING TAGS: ' + $tags.Count); foreach ($k in $tags.Keys) { Write-Output ('  [' + $tags[$k].Count + 'x] ' + $k + '  <- ' + ($tags[$k] -join ', ')) }"
```

Actual output:

```
DISTINCT ANSWER OPENING TAGS: 2
  [5x] <p class="ai-answer" data-testid="ai-answer">  <- n1-update-cause.component.ts, n1-update-cause.component.ts, n1-update-cause.component.ts, n2-signal-provenance.component.ts, n2-signal-provenance.component.ts
  [4x] <p data-testid="ai-answer">  <- n3-di-doctor.component.ts, error-explainer.component.ts, interop.component.ts, stale-view.component.ts
```

### M5. Per-file state/affordance counters

Command:

```
powershell -NoProfile -Command "... regex counts of data-testid=\"ai-error\", data-testid=\"availability-reason\", data-testid=\"explain\", \[disabled\], data-testid=\"missing-fact\", data-testid=\"chain\", class=\"chain\" ..."
```

Actual output:

```
n1-update-cause.component.ts | ai-error=2 availability-reason=1 explain-btn=1 disabled=2 missing-fact=0 chain=1 class="chain"=1
n2-signal-provenance.component.ts | ai-error=1 availability-reason=1 explain-btn=1 disabled=1 missing-fact=0 chain=1 class="chain"=1
n3-di-doctor.component.ts | ai-error=0 availability-reason=0 explain-btn=1 disabled=0 missing-fact=0 chain=0 class="chain"=0
error-explainer.component.ts | ai-error=0 availability-reason=0 explain-btn=1 disabled=0 missing-fact=0 chain=0 class="chain"=0
interop.component.ts | ai-error=0 availability-reason=0 explain-btn=1 disabled=0 missing-fact=1 chain=0 class="chain"=0
stale-view.component.ts | ai-error=0 availability-reason=0 explain-btn=1 disabled=0 missing-fact=1 chain=0 class="chain"=0
```

### M6. Components, directives and pipes present in `src/app`

Command: `Select-String -Path 'apps/angular-ai-devtools/src/app/*.ts' -Pattern '@Component\(|@Directive\(|@Pipe\('`

Actual output:

```
app.ts:4: @Component({
chat-entry.component.ts:58: @Component({
error-explainer.component.ts:16: @Component({
interop.component.ts:10: @Component({
n1-update-cause.component.ts:10: @Component({
n2-signal-provenance.component.ts:6: @Component({
n3-di-doctor.component.ts:10: @Component({
page-picker.component.ts:184: @Component({
panel-demo.ts:667: @Component({
stale-view.component.ts:8: @Component({
```

Ten components, zero `@Directive`, zero `@Pipe` in `apps/angular-ai-devtools/src/app/`.

### M7. Whether any of the six imports a sibling component module

Command: `Select-String` for `page-picker|panel-demo|chat-entry|'./app'|app.ts` in each of the six.

Actual output:

```
n1-update-cause.component.ts: no shared-component import
n2-signal-provenance.component.ts: no shared-component import
n3-di-doctor.component.ts: no shared-component import
error-explainer.component.ts: no shared-component import
interop.component.ts: no shared-component import
stale-view.component.ts: no shared-component import
```

---

## A. How many DISTINCT answer-block shapes are there across the six?

There are **2 distinct opening tags** but **4 distinct blocks** once the guard expression and the
rendered expression are counted, because two files share markup with one another yet differ from
the rest. Both counts are measured (see M4 and the per-file quotes); the 4-shape count is the
useful one for harvesting a shell.

**Shape 1 — cached-then-prompt, classed, multi-line (2 files, 4 of the 5 classed occurrences).**
Used by `apps/angular-ai-devtools/src/app/n1-update-cause.component.ts:58-66` and, identically
modulo indentation, `apps/angular-ai-devtools/src/app/n2-signal-provenance.component.ts:93-101`:

```html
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

**Shape 2 — prompt-only, classed, single-line.** Used by
`apps/angular-ai-devtools/src/app/n1-update-cause.component.ts:92-94` only (n1's second, always-on
affordance):

```html
@if (prompt.answer()) {
  <p class="ai-answer" data-testid="ai-answer">{{ prompt.answer() }}</p>
}
```

**Shape 3 — local signal, unclassed.** Used by
`apps/angular-ai-devtools/src/app/n3-di-doctor.component.ts:59-61` and
`apps/angular-ai-devtools/src/app/error-explainer.component.ts:35-37`, textually identical:

```html
@if (answer()) {
  <p data-testid="ai-answer">{{ answer() }}</p>
}
```

**Shape 4 — service signal, unclassed.** Used by
`apps/angular-ai-devtools/src/app/interop.component.ts:44-46` and
`apps/angular-ai-devtools/src/app/stale-view.component.ts:40-42`, textually identical:

```html
@if (svc.answer()) {
  <p data-testid="ai-answer">{{ svc.answer() }}</p>
}
```

So: 9 answer paragraphs, 2 opening-tag variants (`class="ai-answer"` vs bare — measured in M4), 4
block shapes, and the real axis of variation is *where the answer lives* (component `cachedAnswer`,
component `answer`, or service `answer`), not the markup. A shell that owns one `answer` input and
one `class="ai-answer"` rule would collapse all four.

## B. Which have a picker, which have a chain, and which have neither?

Counts: **3 with a picker, 3 with a chain, 3 with neither, 0 with a picker but no chain.**

- Picker (`<select data-testid="component-picker">`, all three carrying `class="picker"`): n1 at
  `apps/angular-ai-devtools/src/app/n1-update-cause.component.ts:23`, n2 at
  `apps/angular-ai-devtools/src/app/n2-signal-provenance.component.ts:19`, n3 at
  `apps/angular-ai-devtools/src/app/n3-di-doctor.component.ts:16`. That is the 1/1/1/0/0/0 measured
  in M2 and amounts to 3 of 6.
- Chain: 3 of 6, under two different definitions that must not be conflated. By the literal
  `class="chain"` / `data-testid="chain"` measure, only 2 files qualify — n1 at
  `apps/angular-ai-devtools/src/app/n1-update-cause.component.ts:34` and n2 at
  `apps/angular-ai-devtools/src/app/n2-signal-provenance.component.ts:40` (M5 `chain=1` for those
  two, 0 for the rest). By the brief's looser definition ("anything rendering a
  dependency/injection chain"), n3's `data-testid="path-display"` injector path at
  `apps/angular-ai-devtools/src/app/n3-di-doctor.component.ts:27-37` also counts, making 3.
- Neither: 3 of 6 — error-explainer, interop, stale-view. All three have `select-count=0`, no
  `data-testid="chain"`, and no injection-path markup.

The split is clean and non-overlapping: n1, n2 and n3 each have both a picker and a chain;
error-explainer, interop and stale-view have neither a picker nor a chain. So the six are 3
"pick a component, see a chain, explain it" screens and 3 "list findings, explain one" screens.

## C. Is there any existing shared component, directive or helper in `src/app/` that two or more of the six already import for rendering?

**None.** No component, directive, pipe or rendering helper in
`apps/angular-ai-devtools/src/app/` is imported by two or more of the six. `src/app/` contains ten
`@Component`s and zero `@Directive`/`@Pipe` (M6), and none of the six imports any sibling
component module (M7).

Measured import edges that do reach two or more of the six are **services only**, not rendering
units:

- `./extension-message.service` — all six: `apps/angular-ai-devtools/src/app/n1-update-cause.component.ts:3`,
  `apps/angular-ai-devtools/src/app/n2-signal-provenance.component.ts:3`,
  `apps/angular-ai-devtools/src/app/n3-di-doctor.component.ts:3`,
  `apps/angular-ai-devtools/src/app/error-explainer.component.ts:2`,
  `apps/angular-ai-devtools/src/app/interop.component.ts:7`,
  `apps/angular-ai-devtools/src/app/stale-view.component.ts:4`.
- `./extension-prompt.service` — all six: `apps/angular-ai-devtools/src/app/n1-update-cause.component.ts:4-7`,
  `apps/angular-ai-devtools/src/app/n2-signal-provenance.component.ts:4`,
  `apps/angular-ai-devtools/src/app/n3-di-doctor.component.ts:4`,
  `apps/angular-ai-devtools/src/app/error-explainer.component.ts:3`,
  `apps/angular-ai-devtools/src/app/interop.component.ts:8`,
  `apps/angular-ai-devtools/src/app/stale-view.component.ts:5`.
- `./n1-update-cause.service` — two of the six, and only for data: `apps/angular-ai-devtools/src/app/n1-update-cause.component.ts:2`
  and `apps/angular-ai-devtools/src/app/stale-view.component.ts:6` (consumed by the `effect` at
  lines 63-71, rendering nothing).

Every rendering helper import is single-file: `walkChain` only at
`apps/angular-ai-devtools/src/app/n1-update-cause.component.ts:8`; `formatDiPath`, `diffDiPaths`,
`buildDiExplainFacts`, `DiffResult` only at `apps/angular-ai-devtools/src/app/n3-di-doctor.component.ts:5-8`;
`buildErrorExplainFacts`, `resolveDigest`, `shouldCallModel`, `NO_OWN_COMPONENT`, `EMPTY_STATE`,
`NO_DIGEST_ENTRY`, `errorDigest` only at
`apps/angular-ai-devtools/src/app/error-explainer.component.ts:4-14` (and pointed outside
`src/app/` at `../../../../src/panel/error-explainer-view`,
`../../../../src/main-world/error-capture`, `../../../../src/main-world/error-digest`,
`../../../../extension/error-digest.json`).

The only shared *rendering* substrate the six already have is therefore CSS convention, not code:
`class="ai"`, `class="ai-btn"`, `class="ai-answer"`, `class="ai-error"`, `class="ai-status"`,
`class="empty"`, `class="picker"`, `class="chain"`, `class="status"` — declared independently in
each component's own `styles:` block, with the measured hex drift at
`apps/angular-ai-devtools/src/app/n2-signal-provenance.component.ts:217` (`#90caf1`) versus
`apps/angular-ai-devtools/src/app/n1-update-cause.component.ts:149` (`#90caf9`).

---

## Summary of the repetition a shell would absorb

1. Six `explain()` methods, all five beats of which (`ready` → `checkAvailability` → `ready` →
   `explainFacts`/`explain` → set answer) appear at
   `apps/angular-ai-devtools/src/app/n1-update-cause.component.ts:233-242`,
   `apps/angular-ai-devtools/src/app/n2-signal-provenance.component.ts:281-288`,
   `apps/angular-ai-devtools/src/app/n3-di-doctor.component.ts:102-105`,
   `apps/angular-ai-devtools/src/app/error-explainer.component.ts:65-68`,
   `apps/angular-ai-devtools/src/app/interop.service.ts:367-373` (reached from
   `apps/angular-ai-devtools/src/app/interop.component.ts:66-69`) and
   `apps/angular-ai-devtools/src/app/stale-view.service.ts:86-92` (reached from
   `apps/angular-ai-devtools/src/app/stale-view.component.ts:73-76`).
2. Six `data-testid="explain"` buttons (M5), in three markup variants: the classed/disabled n1 and
   n2 form at `apps/angular-ai-devtools/src/app/n1-update-cause.component.ts:45-52` and
   `apps/angular-ai-devtools/src/app/n2-signal-provenance.component.ts:80-87`, and the bare
   one-liner at `apps/angular-ai-devtools/src/app/n3-di-doctor.component.ts:58`,
   `apps/angular-ai-devtools/src/app/error-explainer.component.ts:32`,
   `apps/angular-ai-devtools/src/app/interop.component.ts:36`,
   `apps/angular-ai-devtools/src/app/stale-view.component.ts:32`.
3. Nine `data-testid="ai-answer"` paragraphs in four block shapes (section A).
4. Three near-identical `notSupported()` branches with two different wordings
   (`apps/angular-ai-devtools/src/app/n1-update-cause.component.ts:16-19`,
   `apps/angular-ai-devtools/src/app/n2-signal-provenance.component.ts:12-15` and
   `apps/angular-ai-devtools/src/app/interop.component.ts:15-18`,
   `apps/angular-ai-devtools/src/app/stale-view.component.ts:12-15`), and one component that
   injects the service and renders nothing for it
   (`apps/angular-ai-devtools/src/app/n3-di-doctor.component.ts:74`).
5. Four byte-identical `styles:` blocks of exactly one `h2` rule (M3).
6. Two duplicate `connected` chrome-detection blocks, character-identical, at
   `apps/angular-ai-devtools/src/app/n1-update-cause.component.ts:186-189` and
   `apps/angular-ai-devtools/src/app/n2-signal-provenance.component.ts:256-259`.

---

## Unverified / out of scope

- Not verified: whether `panel-demo.ts:667` or `chat-entry.component.ts:58` would be a seventh and
  eighth member of this family. Both are `@Component`s inside `src/app/` (M6) but neither is one of
  the six named in the brief, and neither was read.
- Not verified: whether the four-files' identical `styles:` blocks are byte-identical including
  trailing whitespace. The comparison here is line-by-line on content as read; no hashing was done.
- Not verified by runtime: the call-order claims are read from source, not observed from an executed
  trace. No test suite was run for this dimension (no product file was touched, so there was nothing
  to verify beyond measurement).
- The `explain()` route target inside `ExtensionPromptService` was verified by reading
  `apps/angular-ai-devtools/src/app/extension-prompt.service.ts:139-158`: object input is decomposed
  into fact lines and forwarded to `explainFacts`, so n1's `explain(c)` and n2's `explainFacts(facts)`
  reach the same builder. That the two produce identical prompts at runtime was not executed.
