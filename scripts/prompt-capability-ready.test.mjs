// M079 T005 — the committed-text proof of SC4: with the capability `ready` no surface renders
// guidance, each renders its existing affordance and unchanged question, no call lands on load,
// render or route entry, and the capability is read at the moment of the call and never latched
// (E16, E17, E18).
//
// The suite reads the committed texts of the seven surfaces (the component and, for `interop` and
// `stale-view`, the service), the panel prompt service and its spec, the guidance component, the
// guide data and the pure capability module through the milestone's shared reader module
// `scripts/capability-guidance-readers.mjs`. It proves, as static readings with in-memory mutants
// only:
//
//   E16  each of the seven surfaces mounts `app-prompt-capability-guidance` with
//        `[state]="prompt.capability()"` only in the `@else` of its `prompt.capability() === 'ready'`
//        guard, renders its `data-testid="explain"` affordance only inside the ready branch, embeds
//        no guide word, label, row or URL, and the guidance component renders nothing at all for
//        `ready` (the guide carries no ready entry and the computed returns null).
//   E18  no model call (`explainFacts`, `explainVersion`, `explain`, `create` or a session call) is
//        reachable on load, render or route entry; every prompt call site in a component stands in
//        a method bound to an explicit `(click)` handler, and each service call stands in its
//        `explain` method reached from a click handler; every surface's question-building source is
//        the one it ships today.
//   E17  `ExtensionPromptService.readCapability()` observes the panel-local `globalThis.LanguageModel`
//        afresh through `readPromptCapability` on every call, sets the capability signal
//        unconditionally, never reads or latches it at module load or construction, computes `ready`
//        only from `capability() === 'ready'`, and each surface reads the capability at the moment
//        of its request with no field, constructor or startup latch.
//
// Every mutant is an in-memory copy of a committed text; nothing on disk is written and the last
// test proves every real file the suite read byte-identical by sha256.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';
import {
  SURFACE_FILES,
  readGuide,
  readGuidanceRender,
} from './capability-guidance-readers.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');

const SERVICE_REL =
  'apps/angular-ai-devtools/src/app/extension-prompt.service.ts';
const SERVICE_SPEC_REL =
  'apps/angular-ai-devtools/src/app/extension-prompt.service.spec.ts';
const GUIDANCE_REL =
  'apps/angular-ai-devtools/src/app/prompt-capability-guidance.component.ts';
const GUIDE_REL = 'src/panel/prompt-capability-guide.ts';
const PURE_REL = 'src/panel/prompt-capability.ts';

const REAL_FILES = [
  ...new Set([
    ...SURFACE_FILES.flatMap((surface) =>
      surface.service === null
        ? [surface.component]
        : [surface.component, surface.service],
    ),
    SERVICE_REL,
    SERVICE_SPEC_REL,
    GUIDANCE_REL,
    GUIDE_REL,
    PURE_REL,
  ]),
];

function read(rel) {
  const full = join(ROOT, ...rel.split('/'));
  assert.ok(
    existsSync(full),
    `${rel} is missing - the ready-capability proof refuses to pass over a missing file`,
  );
  const text = readFileSync(full, 'utf8');
  assert.notEqual(
    text.trim(),
    '',
    `${rel} is empty - an empty search space is refused by name`,
  );
  return text;
}

const TEXTS = new Map(REAL_FILES.map((rel) => [rel, read(rel)]));

const SHA_AT_LOAD = new Map(
  REAL_FILES.map((rel) => [
    rel,
    createHash('sha256')
      .update(readFileSync(join(ROOT, ...rel.split('/'))))
      .digest('hex'),
  ]),
);

/** Comments stripped, code and template literals kept, so a token in a template is still found. */
function stripComments(source) {
  return source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/[^\n]*/g, '');
}

/** Whitespace collapsed, so a source pin is about the code and not its wrapping. */
function squash(source) {
  return source.replace(/\s+/g, ' ').trim();
}

/** The text of one surface's component and, when it has one, its service. */
function surfaceFiles(surface) {
  return surface.service === null
    ? [surface.component]
    : [surface.component, surface.service];
}

/** One surface file's code, with an in-memory mutant copy taking precedence when handed in. */
function codeOf(rel, overrides = {}) {
  return stripComments(overrides[rel] ?? TEXTS.get(rel) ?? '');
}

/** Every surface file, concatenated with a newline, comments stripped. */
function surfaceCode(surface, overrides = {}) {
  return surfaceFiles(surface)
    .map((rel) => codeOf(rel, overrides))
    .join('\n');
}

/** The 1-indexed line number at an offset. */
function lineNumberAt(text, index) {
  let line = 1;
  for (let i = 0; i < Math.min(index, text.length); i += 1) {
    if (text[i] === '\n') line += 1;
  }
  return line;
}

/** The trimmed text of the line at an offset. */
function lineTextAt(text, index) {
  const lines = text.split('\n');
  return (lines[lineNumberAt(text, index) - 1] ?? '').trim();
}

const GUIDANCE_MOUNT =
  /<app-prompt-capability-guidance\s+\[state\]="prompt\.capability\(\)"\s*\/>/;
const GUIDANCE_IN_PLACE =
  /@if\s*\(\s*prompt\.capability\(\)\s*===\s*'ready'\s*\)\s*\{[\s\S]*?\}\s*@else\s*\{\s*<app-prompt-capability-guidance\s+\[state\]="prompt\.capability\(\)"\s*\/>\s*\}/;
const GUIDANCE_IN_PLACE_GLOBAL =
  /@if\s*\(\s*prompt\.capability\(\)\s*===\s*'ready'\s*\)\s*\{[\s\S]*?\}\s*@else\s*\{\s*<app-prompt-capability-guidance\s+\[state\]="prompt\.capability\(\)"\s*\/>\s*\}/g;

/** The seven guidance test ids the guidance component renders. */
const GUIDANCE_TEST_IDS = [
  'capability-guidance',
  'capability-guidance-missing',
  'capability-guidance-row',
  'capability-guidance-label',
  'capability-guidance-step',
  'capability-guidance-source',
  'capability-guidance-captured',
];

/** Parsed guide data, read once through the shared reader. */
function guideReading() {
  return readGuide(TEXTS.get(GUIDE_REL) ?? '');
}

/** Every guidance word, label, step, captured date and URL the guide carries. */
function guideValues() {
  const guide = guideReading();
  const values = new Set();
  for (const state of guide.guideStates ?? []) {
    const entry = guide.guide[state];
    if (!entry) continue;
    values.add(entry.missing);
    for (const row of entry.rows ?? []) {
      values.add(row.label);
      values.add(row.step);
      values.add(row.source);
      values.add(row.captured);
    }
  }
  const sources = Array.isArray(guide.sources) ? guide.sources : [];
  for (const source of sources) values.add(source.url);
  return [...values].filter(
    (value) => typeof value === 'string' && value !== '',
  );
}

/** The names bound to an explicit click handler in a component template. */
function clickHandlers(component) {
  const names = new Set();
  for (const match of component.matchAll(/\(click\)="([^"]*)"/g)) {
    const body = match[1] ?? '';
    for (const call of body.matchAll(/([A-Za-z_$][\w$]*)\s*\(/g)) {
      names.add(call[1]);
    }
  }
  return names;
}

/**
 * The class-level methods of a source text, each with its start offset and the offset of its
 * closing brace. A class member is two spaces in; template and style bodies are indented deeper,
 * so a 2-space header is a method (or constructor) and not a template line.
 */
function methodRanges(code) {
  const headers = [
    ...code.matchAll(
      /^ {2}(?:(?:public|protected|private|static|async|readonly)\s+)*([A-Za-z_$][\w$]*)\s*\([^)]*\)\s*(?::[^{;\n]+)?\{/gm,
    ),
  ];
  const ranges = [];
  for (const match of headers) {
    const open = match.index + match[0].length - 1;
    assert.equal(
      code[open],
      '{',
      `expected a method body opening at offset ${open}`,
    );
    let depth = 0;
    let end = -1;
    for (let i = open; i < code.length; i += 1) {
      if (code[i] === '{') depth += 1;
      else if (code[i] === '}') {
        depth -= 1;
        if (depth === 0) {
          end = i;
          break;
        }
      }
    }
    if (end >= 0) {
      ranges.push({ name: match[1], start: match.index, end });
    }
  }
  return ranges;
}

/** The method whose body holds the offset, or null when the offset is outside every method. */
function methodAt(code, index) {
  const ranges = methodRanges(code);
  const found = ranges.find(
    (range) => index >= range.start && index <= range.end,
  );
  return found ? found.name : null;
}

/** The prompt model call tokens a surface may reach only from an explicit click. */
const MODEL_CALL_TOKENS = [
  'this.prompt.explainFacts(',
  'this.prompt.explainVersion(',
  'this.prompt.explainWithFacts(',
  'this.prompt.explainChain(',
  'this.prompt.explainFactList(',
  'this.prompt.explain(',
  'this.prompt.create(',
];

/** Every occurrence of one token in a code text. */
function occurrences(code, token) {
  const offsets = [];
  let at = code.indexOf(token);
  while (at >= 0) {
    offsets.push(at);
    at = code.indexOf(token, at + token.length);
  }
  return offsets;
}

/** The pin: with ready the surface renders its affordance and no guidance; guidance only in @else. */
function pinGuidanceOnlyWhenNotReady(surface, overrides = {}) {
  const id = surface.id;
  const text = stripComments(
    overrides[surface.component] ?? TEXTS.get(surface.component) ?? '',
  );
  const mounts = occurrences(text, '<app-prompt-capability-guidance');
  assert.ok(
    mounts.length > 0,
    `${id}: the surface mounts no <app-prompt-capability-guidance> - with any state but ready the guidance renders in place of the call (E16)`,
  );
  const guarded = [...text.matchAll(GUIDANCE_IN_PLACE_GLOBAL)];
  assert.equal(
    guarded.length,
    mounts.length,
    `${id}: renders <app-prompt-capability-guidance> beside its data-testid="explain" affordance - every guidance mount stands in the @else of the ready guard and with ready no guidance renders (E16)`,
  );
  assert.ok(
    GUIDANCE_MOUNT.test(text),
    `${id}: the guidance is not handed [state]="prompt.capability()" - the surface renders the capability state it read (E16)`,
  );
  assert.ok(
    GUIDANCE_IN_PLACE.test(text),
    `${id}: no ready guard carries the guidance in its @else branch - with ready the guidance does not render (E16)`,
  );
  assert.ok(
    text.includes("prompt.capability() === 'ready'"),
    `${id}: no ready guard on prompt.capability() - the surface offers its affordance only while the state is ready (E16)`,
  );

  const explainOffsets = occurrences(text, 'data-testid="explain"');
  assert.ok(
    explainOffsets.length > 0,
    `${id}: no data-testid="explain" affordance at all - the ready surface keeps its existing request affordance (E16, E18)`,
  );
  for (const at of explainOffsets) {
    const before = text.slice(Math.max(0, at - 320), at);
    assert.ok(
      before.includes("prompt.capability() === 'ready'"),
      `${id}: a data-testid="explain" affordance stands outside the ready guard - the affordance is offered only while the state is ready and with ready it renders (E16)`,
    );
    assert.ok(
      !before
        .slice(before.lastIndexOf("prompt.capability() === 'ready'"))
        .includes('@else'),
      `${id}: renders <app-prompt-capability-guidance> beside its data-testid="explain" affordance - the two stand in opposite branches of the ready guard (E16)`,
    );
  }
  for (const at of occurrences(text, 'data-testid="ai-explain"')) {
    const before = text.slice(Math.max(0, at - 320), at);
    assert.ok(
      before.includes("prompt.capability() === 'ready'"),
      `${id}: a data-testid="ai-explain" affordance stands outside the ready guard - the affordance is offered only while the state is ready (E16)`,
    );
  }

  for (const value of guideValues()) {
    if (value === 'Edge' || value === 'Chrome') continue;
    assert.ok(
      !text.includes(value),
      `${id}: the surface embeds the guidance value ${JSON.stringify(value)} - with ready no guidance word, label, row or URL renders (E16)`,
    );
  }
  const testIdMatch = /data-testid="capability-guidance/.exec(text);
  assert.equal(
    testIdMatch,
    null,
    `${id}: the surface renders a guidance test id (${JSON.stringify(testIdMatch?.[0] ?? '')}) - with ready no guidance word, label, row or URL renders (E16)`,
  );
}

/** The pin: the guidance component renders nothing for ready and carries the seven test ids. */
function pinGuidanceRendersNothingForReady() {
  const guide = guideReading();
  assert.ok(
    Array.isArray(guide.guideStates),
    `${GUIDE_REL}: GUIDE_STATES is not an array literal`,
  );
  assert.ok(
    !guide.guideStates.includes('ready'),
    `${GUIDE_REL}: ready is listed as a guidance state - ready carries no guidance and renders nothing at all (E16)`,
  );
  assert.equal(
    Object.prototype.hasOwnProperty.call(guide.guide ?? {}, 'ready'),
    false,
    `${GUIDE_REL}: PROMPT_CAPABILITY_GUIDE carries a ready entry - ready is the one state with no guide entry (E16)`,
  );
  assert.equal(
    guide.guideStates.length,
    6,
    `${GUIDE_REL}: GUIDE_STATES carries ${String(guide.guideStates.length)} states where every state but ready is six (E16)`,
  );
  for (const state of guide.guideStates) {
    const entry = guide.guide[state];
    assert.ok(
      entry &&
        typeof entry.missing === 'string' &&
        Array.isArray(entry.rows) &&
        entry.rows.length > 0,
      `${GUIDE_REL}: the guidance state ${state} carries no missing line or rows`,
    );
  }

  const component = codeOf(GUIDANCE_REL);
  assert.ok(
    /if\s*\(\s*state\s*===\s*'ready'\s*\)\s*\{\s*return null;\s*\}/.test(
      component,
    ),
    `${GUIDANCE_REL}: the computed does not return null for ready - the guidance component renders nothing at all for ready (E16)`,
  );
  const reading = readGuidanceRender(TEXTS.get(GUIDANCE_REL) ?? '');
  assert.equal(
    reading.selector.value,
    'app-prompt-capability-guidance',
    `${GUIDANCE_REL}: the selector is not app-prompt-capability-guidance`,
  );
  assert.equal(
    reading.className.name,
    'PromptCapabilityGuidanceComponent',
    `${GUIDANCE_REL}: the exported class is not PromptCapabilityGuidanceComponent`,
  );
  assert.equal(
    reading.input.name,
    'state',
    `${GUIDANCE_REL}: the component declares no state input`,
  );
  const ids = reading.testIds.map((entry) => entry.id);
  for (const id of GUIDANCE_TEST_IDS) {
    assert.ok(
      ids.includes(id),
      `${GUIDANCE_REL}: the guidance render carries no ${id} test id`,
    );
  }
  assert.equal(
    ids.length,
    GUIDANCE_TEST_IDS.length,
    `${GUIDANCE_REL}: the guidance render carries ${String(ids.length)} test ids where the seven guidance test ids are expected`,
  );
}

/** The pin: no model call is reachable on load, render or route entry; the click is the call site. */
function pinExplicitClickOnly(surface, overrides = {}) {
  const id = surface.id;
  const componentRaw =
    overrides[surface.component] ?? TEXTS.get(surface.component) ?? '';
  const component = stripComments(componentRaw);
  const handlers = clickHandlers(component);
  assert.ok(
    handlers.size > 0,
    `${id}: no explicit (click) handler in the template - the explicit click is the only call site (E18)`,
  );

  let componentModelCalls = 0;
  for (const token of MODEL_CALL_TOKENS) {
    for (const at of occurrences(component, token)) {
      componentModelCalls += 1;
      const method = methodAt(component, at);
      if (method === null || !handlers.has(method)) {
        throw new Error(
          `${id}: ${token} is called without the explicit click (${method === null ? 'outside every method' : `in ${method}, which no (click) binds`}: ${lineTextAt(component, at)}) - no explainFacts, explainVersion, explain, create or session call is reached on load, render or route entry (E18, N5)`,
        );
      }
    }
  }

  if (surface.service !== null) {
    const service = codeOf(surface.service, overrides);
    let serviceModelCalls = 0;
    for (const token of MODEL_CALL_TOKENS) {
      for (const at of occurrences(service, token)) {
        serviceModelCalls += 1;
        const method = methodAt(service, at);
        if (method !== 'explain') {
          throw new Error(
            `${id}: ${surface.service} calls ${token} without the explicit click (${method === null ? 'outside every method' : `in ${method}`}) - the service answers only its click-reached explain method (E18, N5)`,
          );
        }
      }
    }
    const svcCalls = occurrences(component, 'this.svc.explain(');
    assert.ok(
      svcCalls.length > 0,
      `${id}: the component never reaches its service explain method from a click handler (E18)`,
    );
    for (const at of svcCalls) {
      const method = methodAt(component, at);
      assert.ok(
        method !== null && handlers.has(method),
        `${id}: this.svc.explain( stands outside an explicit click handler - the request is reached only by the explicit click (E18, N5)`,
      );
    }
    assert.ok(
      serviceModelCalls > 0,
      `${id}: ${surface.service} carries no model call site at all`,
    );
  }

  for (const token of [
    'ngOnInit',
    'ngAfterViewInit',
    'ngAfterContentInit',
    'ngOnChanges',
  ]) {
    assert.ok(
      !new RegExp(`\\b${token}\\b`).test(component),
      `${id}: the surface carries ${token} - no call lands on load, render or route entry (E18)`,
    );
  }

  const moduleText = component.slice(0, component.indexOf('export class'));
  for (const token of MODEL_CALL_TOKENS) {
    assert.ok(
      !moduleText.includes(token),
      `${id}: ${token} stands at module load - no call lands on load, render or route entry (E18, N5)`,
    );
  }
  for (const token of MODEL_CALL_TOKENS) {
    const at = component.indexOf(token);
    if (at >= 0) {
      assert.ok(
        at > component.indexOf('export class'),
        `${id}: ${token} stands before the class body`,
      );
    }
  }
  assert.ok(
    componentModelCalls > 0 || surface.service !== null,
    `${id}: no model call site in the surface at all, so the explicit-click pin examined nothing`,
  );
}

/** The question-building source each surface sends today, squashed for wrapping only. */
const QUESTION_PINS = {
  'error-explainer': [
    'const facts = buildErrorExplainFacts(err, digest);',
    'this.prompt.explainFacts(facts)',
    'shouldCallModel(digest, err?.code ?? null)',
  ],
  interop: [
    "const facts = [ fl.sourceId, fl.sourceLabel ?? 'no label', fl.producers.join(',') || 'none', fl.consumers.join(',') || 'none', fl.limitation, ];",
    'shapeInteropFactList(finding)!',
    'this.prompt.explainFacts(facts)',
  ],
  'n1-update-cause': [
    'walkChain({ check, cycle })',
    'this.prompt.explain(c)',
    "this.prompt.explain(version && version !== '?' ? version : null)",
  ],
  'n2-signal-provenance': [
    'const facts = this.service.buildFacts(prov, ap);',
    'this.prompt.explainFacts(facts)',
  ],
  'n3-di-doctor': [
    'const facts = buildDiExplainFacts(p);',
    'this.prompt.explainFacts(facts)',
  ],
  'stale-view': [
    "const facts = [fl.field, fl.component ?? 'no owning component', fl.pattern];",
    'shapeStaleViewFactList(finding)!',
    'this.prompt.explainFacts(facts)',
  ],
  'story-explain': [
    'explainFactsOf(this.answer())',
    'this.prompt.explainFacts(',
    '`story id: ${story.id}`',
    '`story title: ${story.title}`',
    '`component: ${story.component}`',
    '`variant: ${story.variant}`',
    '`variant id: ${row.id}`',
    '`variant name: ${row.variant}`',
    '`variant count: ${String(answer.variantCount)}`',
    '`args absence: ${String(answer.argsAbsence)}`',
  ],
};

/** The pin: each surface's question-building source is the one it ships today. */
function pinQuestionUnchanged(surface, overrides = {}) {
  const id = surface.id;
  const expected = QUESTION_PINS[id];
  assert.ok(
    Array.isArray(expected),
    `${id}: the suite enumerates all seven surfaces and has no question pin for ${id}`,
  );
  const code = squash(surfaceCode(surface, overrides));
  for (const token of expected) {
    assert.ok(
      code.includes(squash(token)),
      `${id}: the question changed - the surface no longer carries ${JSON.stringify(token)} in its fact list or question path (E18, N8)`,
    );
  }
}

/** The pin: the capability is read at the moment of the request and never latched. */
function pinCapabilityReadAtCall(surface, overrides = {}) {
  const id = surface.id;
  const componentRaw =
    overrides[surface.component] ?? TEXTS.get(surface.component) ?? '';
  const component = stripComments(componentRaw);
  const handlers = clickHandlers(component);
  const componentCapabilityReads = occurrences(component, 'readCapability(');
  assert.ok(
    componentCapabilityReads.length > 0 || surface.service !== null,
    `${id}: no readCapability() on the surface - the capability is read at the moment of every request (E17)`,
  );
  for (const at of componentCapabilityReads) {
    const method = methodAt(component, at);
    if (method === null || !handlers.has(method)) {
      throw new Error(
        `${id}: readCapability() is read without the explicit click (${method === null ? 'outside every method' : `in ${method}, which no (click) binds`}: ${lineTextAt(component, at)}) - the capability is read at the moment of the call and never latched at startup, construction or module load (E17, N6)`,
      );
    }
  }
  if (surface.service !== null) {
    const service = codeOf(surface.service, overrides);
    const reads = occurrences(service, 'readCapability(');
    assert.ok(
      reads.length > 0,
      `${id}: ${surface.service} carries no readCapability() - the capability is read at the moment of the request (E17)`,
    );
    for (const at of reads) {
      const method = methodAt(service, at);
      if (method !== 'explain') {
        throw new Error(
          `${id}: ${surface.service} reads readCapability() outside its explain method (${method === null ? 'outside every method' : `in ${method}`}) - the capability is read at the moment of the call and never latched (E17, N6)`,
        );
      }
    }
  }
  const combined = surfaceCode(surface, overrides);
  assert.ok(
    !/this\.[A-Za-z_$][\w$]*\s*=\s*(?:await\s+)?this\.prompt\.readCapability\(/.test(
      combined,
    ),
    `${id}: the surface stores a readCapability() answer in a field - the capability is read at the moment of the call and never latched (E17, N6)`,
  );
  assert.ok(
    !/\.capability\.set\(/.test(combined),
    `${id}: the surface writes its own capability signal - only the panel service reads and sets the capability (E17, N6)`,
  );
  for (const token of ['latched', 'capabilityCache', 'cachedCapability']) {
    assert.ok(
      !combined.includes(token),
      `${id}: the surface names ${token} - the capability is read at the moment of the call and never latched at startup, construction or module load (E17, N6)`,
    );
  }
}

/** The pin: the panel service reads the capability afresh through the pure module and never latches. */
function pinCapabilityServiceLive(overrides = {}) {
  const text = overrides[SERVICE_REL] ?? TEXTS.get(SERVICE_REL) ?? '';
  const code = stripComments(text);
  const latchField = /\b(?:latched|capabilityCache|cachedCapability)\b/.exec(
    code,
  );
  if (latchField !== null) {
    throw new Error(
      `${SERVICE_REL}: the capability read is latched (${JSON.stringify(latchField[0])}: ${lineTextAt(code, latchField.index)}) - the capability is read afresh on every call and never latched at startup, construction or module load (E17, N6)`,
    );
  }
  const specCode = stripComments(
    overrides[SERVICE_SPEC_REL] ?? TEXTS.get(SERVICE_SPEC_REL) ?? '',
  );
  for (const word of [
    'available',
    'downloadable',
    'downloading',
    'unavailable',
  ]) {
    assert.ok(
      specCode.includes(`'${word}'`),
      `${SERVICE_SPEC_REL}: the spec states no availability word ${word} - the observation words are read from the spec, not guessed (E17)`,
    );
  }

  assert.ok(
    /import\s*\{[\s\S]*?\breadPromptCapability\b[\s\S]*?\}\s*from\s*'\.\.\/\.\.\/\.\.\/\.\.\/src\/panel\/prompt-capability'/.test(
      code,
    ),
    `${SERVICE_REL}: readPromptCapability is not imported from the pure capability module`,
  );
  assert.ok(
    /readonly capability = signal<PromptCapabilityState>\(\s*'(?!ready')[a-z-]+'\s*\)/.test(
      code,
    ),
    `${SERVICE_REL}: the capability signal is not initialised to a non-ready state - ready is true only while the state is ready and the capability is never latched at startup`,
  );
  assert.ok(
    /readonly ready = computed\(\(\)\s*=>\s*this\.capability\(\)\s*===\s*'ready'\)/.test(
      code,
    ),
    `${SERVICE_REL}: ready is not computed from capability() === 'ready'`,
  );
  assert.ok(
    /async readCapability\(\)\s*:\s*Promise<PromptCapabilityState>/.test(code),
    `${SERVICE_REL}: readCapability() does not declare Promise<PromptCapabilityState>`,
  );
  const readStart = code.indexOf('async readCapability()');
  const checkStart = code.indexOf('async checkAvailability()');
  assert.ok(
    readStart >= 0 && checkStart > readStart,
    `${SERVICE_REL}: readCapability() or checkAvailability() is missing`,
  );
  const read = code.slice(readStart, checkStart);
  assert.ok(
    read.includes('languageModel()'),
    `${SERVICE_REL}: readCapability() does not observe the panel-local globalThis.LanguageModel through languageModel()`,
  );
  assert.ok(
    read.includes('readPromptCapability('),
    `${SERVICE_REL}: readCapability() does not answer through readPromptCapability`,
  );
  for (const field of ['globalPresent', 'availability', 'createRejected']) {
    assert.ok(
      read.includes(field),
      `${SERVICE_REL}: readCapability() does not hand ${field} in the observation`,
    );
  }
  for (const latch of ['latched', 'capabilityCache', 'cachedCapability']) {
    const match = new RegExp(`\\b${latch}\\b`).exec(read);
    assert.equal(
      match,
      null,
      `${SERVICE_REL}: readCapability() keeps a latched answer (${JSON.stringify(match?.[0] ?? '')}) - the capability is read afresh on every call and never latched (E17, N6)`,
    );
  }
  const setIndex = read.indexOf('this.capability.set(capability)');
  assert.ok(
    setIndex >= 0,
    `${SERVICE_REL}: readCapability() does not set the capability signal to the word it read`,
  );
  assert.ok(
    !/return\b/.test(read.slice(0, setIndex)),
    `${SERVICE_REL}: readCapability() returns before setting the capability signal - a first answer would be kept instead of the current read (E17, N6)`,
  );
  assert.ok(
    !/if\s*\([^)]*\)\s*\{?\s*this\.capability\.set\(/.test(read),
    `${SERVICE_REL}: readCapability() sets the capability signal conditionally - the capability is read afresh on every call and never latched (E17, N6)`,
  );
  assert.equal(
    occurrences(read, 'this.capability.set(').length,
    1,
    `${SERVICE_REL}: readCapability() sets the capability signal more than once or not at all`,
  );

  const check = code.slice(checkStart, code.indexOf('private buildPrompt'));
  assert.ok(
    check.includes('this.readCapability()'),
    `${SERVICE_REL}: checkAvailability() does not set the same capability signal through readCapability()`,
  );

  const beforeClass = code.slice(
    0,
    code.indexOf('export class ExtensionPromptService'),
  );
  assert.ok(
    !/\bawait\b/.test(beforeClass) && !/\.set\(/.test(beforeClass),
    `${SERVICE_REL}: the module body reads or latches something at module load - the capability is never read at module load`,
  );
  assert.ok(
    !/readPromptCapability\s*\(/.test(beforeClass),
    `${SERVICE_REL}: readPromptCapability is called at module load - the capability is never read or latched at module load (E17)`,
  );
  const classBody = code.slice(
    code.indexOf('export class ExtensionPromptService'),
  );
  assert.ok(
    !/\bconstructor\s*\(/.test(classBody),
    `${SERVICE_REL}: the service constructs work at construction - the capability is never read or latched at construction (E17)`,
  );
}

function reddens(pin, what) {
  let failure = null;
  try {
    pin();
  } catch (error) {
    failure = error instanceof Error ? error : new Error(String(error));
  }
  assert.ok(
    failure !== null,
    `${what} passed its pin on the mutant, so the mutation is not caught`,
  );
  return failure;
}

describe('E16: the present boundary on all seven surfaces', () => {
  it('each of the seven surfaces mounts the guidance only when the state is not ready and renders its data-testid="explain" affordance when ready', (t) => {
    for (const surface of SURFACE_FILES) {
      pinGuidanceOnlyWhenNotReady(surface);
    }
    t.diagnostic(
      `E16 surfaces: ${SURFACE_FILES.length} surfaces mount app-prompt-capability-guidance only in the @else of the ready guard and render data-testid="explain" only in the ready branch, embedding no guide word, label, row or URL`,
    );
  });

  it('the guidance component renders nothing at all for ready: no guide entry, no guidance state and a null computed', (t) => {
    pinGuidanceRendersNothingForReady();
    t.diagnostic(
      'E16 guidance: GUIDE_STATES excludes ready, PROMPT_CAPABILITY_GUIDE has no ready entry, the component computed returns null for ready and carries the seven guidance test ids',
    );
  });
});

describe('E18: the explicit-click-only path and the unchanged questions', () => {
  it('no surface calls a model on load, render or route entry: every call stands in a method bound to an explicit (click) handler', (t) => {
    for (const surface of SURFACE_FILES) {
      pinExplicitClickOnly(surface);
    }
    t.diagnostic(
      `E18 call sites: ${SURFACE_FILES.length} surfaces reach every explainFacts, explainVersion, explain, create and session call only from an explicit (click)-bound method, with no ngOnInit, module-load or automatic call`,
    );
  });

  it('each surface keeps the question-building source it sends today', (t) => {
    for (const surface of SURFACE_FILES) {
      pinQuestionUnchanged(surface);
    }
    t.diagnostic(
      `E18 questions: ${SURFACE_FILES.length} surfaces carry today's fact-list and question-building source unchanged`,
    );
  });
});

describe('E17: the capability read at the moment of the call and never latched', () => {
  it('the panel service reads the panel-local globalThis.LanguageModel afresh on every readCapability() through readPromptCapability and never latches it', (t) => {
    pinCapabilityServiceLive();
    t.diagnostic(
      `E17 service: ${SERVICE_REL} reads languageModel() and calls readPromptCapability afresh in every readCapability(), sets capability unconditionally, computes ready from capability() === 'ready', sets the same signal from checkAvailability() and reads nothing at module load or construction`,
    );
  });

  it('each surface reads readCapability() at the moment of its request, inside a click-reached method, and never stores a first answer', (t) => {
    for (const surface of SURFACE_FILES) {
      pinCapabilityReadAtCall(surface);
    }
    t.diagnostic(
      `E17 surfaces: ${SURFACE_FILES.length} surfaces call readCapability() only inside a click-reached request path, store no capability field and write no capability signal`,
    );
  });
});

describe('the mutants redden naming what they rendered, called, changed or latched', () => {
  it('a mutant rendering the guidance beside the affordance reddens naming both the guidance and the affordance on every surface', (t) => {
    for (const surface of SURFACE_FILES) {
      const source = TEXTS.get(surface.component) ?? '';
      const anchor = 'data-testid="explain"';
      const templateAt = source.indexOf('template:');
      const at = source.indexOf(anchor, templateAt);
      assert.ok(
        at >= 0,
        `${surface.component} carries a data-testid="explain" affordance in its template`,
      );
      const mutant = `${source.slice(0, at)}<app-prompt-capability-guidance [state]="prompt.capability()" /> ${source.slice(at)}`;
      const failure = reddens(
        () =>
          pinGuidanceOnlyWhenNotReady(surface, {
            [surface.component]: mutant,
          }),
        `a guidance rendered beside the affordance in ${surface.id}`,
      );
      assert.ok(
        failure.message.includes('app-prompt-capability-guidance'),
        `the refusal must name the guidance component; it produced ${failure.message.slice(0, 260)}`,
      );
      assert.ok(
        failure.message.includes('data-testid="explain"'),
        `the refusal must name the affordance; it produced ${failure.message.slice(0, 260)}`,
      );
      assert.ok(
        failure.message.includes(surface.id),
        `the refusal must name the surface ${surface.id}; it produced ${failure.message.slice(0, 260)}`,
      );
      t.diagnostic(
        `E16 mutant guidance beside affordance in ${surface.id} red: ${failure.message.split('\n')[0]}`,
      );
    }
  });

  it('a mutant calling the model without the explicit click reddens naming the call and the surface on every surface', (t) => {
    for (const surface of SURFACE_FILES) {
      const rel = surface.component;
      const source = TEXTS.get(rel) ?? '';
      const anchor = 'export class ';
      assert.ok(source.includes(anchor), `${rel} carries a class declaration`);
      const classAt = source.indexOf(anchor);
      const openBrace = source.indexOf('{', classAt);
      const mutant = `${source.slice(0, openBrace + 1)}\n  private readonly leak = this.prompt.explainFacts([]);\n${source.slice(openBrace + 1)}`;
      const failure = reddens(
        () => pinExplicitClickOnly(surface, { [rel]: mutant }),
        `a model call without the explicit click in ${surface.id}`,
      );
      assert.ok(
        failure.message.includes('explainFacts'),
        `the refusal must name the call explainFacts; it produced ${failure.message.slice(0, 260)}`,
      );
      assert.ok(
        failure.message.includes(surface.id),
        `the refusal must name the surface ${surface.id}; it produced ${failure.message.slice(0, 260)}`,
      );
      assert.ok(
        failure.message.includes('explicit click'),
        `the refusal must name the missing explicit click; it produced ${failure.message.slice(0, 260)}`,
      );
      t.diagnostic(
        `E18 mutant call without click in ${surface.id} red: ${failure.message.split('\n')[0]}`,
      );
    }
  });

  it('a mutant changing a surface question reddens naming the surface and the changed question token on every surface', (t) => {
    const mutations = {
      'error-explainer': {
        rel: 'apps/angular-ai-devtools/src/app/error-explainer.component.ts',
        from: 'const facts = buildErrorExplainFacts(err, digest);',
        to: 'const facts = buildErrorExplainFacts(err, digest).slice(1);',
        needle: 'buildErrorExplainFacts(err, digest);',
      },
      interop: {
        rel: 'apps/angular-ai-devtools/src/app/interop.service.ts',
        from: "fl.consumers.join(',') || 'none',\n      fl.limitation,",
        to: "fl.consumers.join(',') || 'none',\n      'changed limitation',",
        needle: 'fl.limitation',
      },
      'n1-update-cause': {
        rel: 'apps/angular-ai-devtools/src/app/n1-update-cause.component.ts',
        from: 'this.prompt.explain(c);',
        to: 'this.prompt.explain(c.chain);',
        needle: 'this.prompt.explain(c)',
      },
      'n2-signal-provenance': {
        rel: 'apps/angular-ai-devtools/src/app/n2-signal-provenance.component.ts',
        from: 'this.service.buildFacts(prov, ap);',
        to: 'this.service.buildFacts(prov, ap).slice(1);',
        needle: 'this.service.buildFacts(prov, ap)',
      },
      'n3-di-doctor': {
        rel: 'apps/angular-ai-devtools/src/app/n3-di-doctor.component.ts',
        from: 'const facts = buildDiExplainFacts(p);',
        to: 'const facts = buildDiExplainFacts(p).slice(1);',
        needle: 'buildDiExplainFacts(p);',
      },
      'stale-view': {
        rel: 'apps/angular-ai-devtools/src/app/stale-view.service.ts',
        from: "const facts = [fl.field, fl.component ?? 'no owning component', fl.pattern];",
        to: "const facts = [fl.field, fl.component ?? 'no owning component', 'changed pattern'];",
        needle: 'fl.pattern',
      },
      'story-explain': {
        rel: 'apps/angular-ai-devtools/src/app/story-explain.component.ts',
        from: '`story id: ${story.id}`,',
        to: '`story id: changed ${story.id}`,',
        needle: '`story id: ${story.id}`',
      },
    };
    for (const surface of SURFACE_FILES) {
      const mutation = mutations[surface.id];
      assert.ok(
        mutation,
        `${surface.id}: the suite enumerates all seven surfaces and has no question mutant for ${surface.id}`,
      );
      const source = TEXTS.get(mutation.rel) ?? '';
      assert.ok(
        source.includes(mutation.from),
        `${mutation.rel} carries the anchored question token ${JSON.stringify(mutation.from)}`,
      );
      const mutant = source.replace(mutation.from, mutation.to);
      assert.notEqual(mutant, source);
      const failure = reddens(
        () => pinQuestionUnchanged(surface, { [mutation.rel]: mutant }),
        `a changed question in ${surface.id}`,
      );
      assert.ok(
        failure.message.includes(surface.id),
        `the refusal must name the surface ${surface.id}; it produced ${failure.message.slice(0, 260)}`,
      );
      assert.ok(
        failure.message.includes('question changed'),
        `the refusal must name the changed question; it produced ${failure.message.slice(0, 260)}`,
      );
      assert.ok(
        failure.message.includes(mutation.needle),
        `the refusal must name the changed token ${JSON.stringify(mutation.needle)}; it produced ${failure.message.slice(0, 260)}`,
      );
      t.diagnostic(
        `E18 mutant changed question in ${surface.id} red: ${failure.message.split('\n')[0]}`,
      );
    }
  });

  it('a mutant service reading the capability once and keeping that answer reddens naming the latch and the latched word', (t) => {
    const source = TEXTS.get(SERVICE_REL) ?? '';
    const anchor = 'export class ExtensionPromptService {';
    assert.ok(source.includes(anchor));
    const latched = source
      .replace(
        anchor,
        `${anchor}\n  private latched: PromptCapabilityState | null = 'model-downloadable' as PromptCapabilityState;`,
      )
      .replace(
        '    this.capability.set(capability);',
        '    if (this.latched === null) this.latched = capability;\n    this.capability.set(this.latched);',
      );
    assert.notEqual(latched, source);
    const failure = reddens(
      () => pinCapabilityServiceLive({ [SERVICE_REL]: latched }),
      'a service latching its first capability answer',
    );
    assert.ok(
      failure.message.includes('latched'),
      `the refusal must name the latch; it produced ${failure.message.slice(0, 260)}`,
    );
    assert.ok(
      failure.message.includes('model-downloadable'),
      `the refusal must name the latched word it kept; it produced ${failure.message.slice(0, 260)}`,
    );
    assert.ok(
      failure.message.includes(SERVICE_REL),
      `the refusal must name ${SERVICE_REL}; it produced ${failure.message.slice(0, 260)}`,
    );
    t.diagnostic(
      `E17 mutant service latched read red: ${failure.message.split('\n')[0]}`,
    );
  });

  it('a mutant service reading the capability at module load reddens naming the module load read', (t) => {
    const source = TEXTS.get(SERVICE_REL) ?? '';
    const anchor = 'export class ExtensionPromptService {';
    assert.ok(source.includes(anchor));
    const mutant = `${source.replace(anchor, `const loadedCapability = readPromptCapability({ globalPresent: false });\n\n${anchor}`)}`;
    assert.notEqual(mutant, source);
    const failure = reddens(
      () => pinCapabilityServiceLive({ [SERVICE_REL]: mutant }),
      'a service reading the capability at module load',
    );
    assert.ok(
      failure.message.includes('module load'),
      `the refusal must name the module load read; it produced ${failure.message.slice(0, 260)}`,
    );
    assert.ok(
      failure.message.includes(SERVICE_REL),
      `the refusal must name ${SERVICE_REL}; it produced ${failure.message.slice(0, 260)}`,
    );
    t.diagnostic(
      `E17 mutant module-load read red: ${failure.message.split('\n')[0]}`,
    );
  });

  it('a mutant surface reading the capability once at class construction reddens naming the latch and the surface on every surface', (t) => {
    for (const surface of SURFACE_FILES) {
      const rel = surface.component;
      const source = TEXTS.get(rel) ?? '';
      const anchor = 'export class ';
      assert.ok(source.includes(anchor));
      const classAt = source.indexOf(anchor);
      const openBrace = source.indexOf('{', classAt);
      const mutant = `${source.slice(0, openBrace + 1)}\n  private readonly latchedCapability = this.prompt.readCapability();\n${source.slice(openBrace + 1)}`;
      const failure = reddens(
        () => pinCapabilityReadAtCall(surface, { [rel]: mutant }),
        `a latched capability read in ${surface.id}`,
      );
      assert.ok(
        failure.message.includes('readCapability'),
        `the refusal must name readCapability; it produced ${failure.message.slice(0, 260)}`,
      );
      assert.ok(
        failure.message.includes('latchedCapability'),
        `the refusal must name the latched field; it produced ${failure.message.slice(0, 260)}`,
      );
      assert.ok(
        failure.message.includes(surface.id),
        `the refusal must name the surface ${surface.id}; it produced ${failure.message.slice(0, 260)}`,
      );
      t.diagnostic(
        `E17 mutant latched read in ${surface.id} red: ${failure.message.split('\n')[0]}`,
      );
    }
  });
});

describe('the committed bytes', () => {
  it('every real file the suite read is byte-identical after the run and every mutant was in-memory', (t) => {
    const readings = [];
    for (const rel of REAL_FILES) {
      const now = createHash('sha256')
        .update(readFileSync(join(ROOT, ...rel.split('/'))))
        .digest('hex');
      assert.equal(
        now,
        SHA_AT_LOAD.get(rel),
        `${rel} changed across this run: every mutant is an in-memory copy and the tree is never written`,
      );
      readings.push(`${rel}:${now.slice(0, 12)}`);
    }
    assert.ok(
      REAL_FILES.length > 0,
      'the suite examined a non-empty set of files',
    );
    t.diagnostic(
      `prompt-capability-ready: ${REAL_FILES.length} real files byte-identical (${readings.join(' ')})`,
    );
  });
});
