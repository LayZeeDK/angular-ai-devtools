// M079 T004 — the committed-text proof of SC3: the capability read through the panel service and
// the guidance rendered in place of the call on all seven surfaces (E11-E15).
//
// The suite reads the committed texts of the seven surfaces (the component and, for `interop` and
// `stale-view`, the service), the panel prompt service and the guidance component through the
// milestone's shared reader module `scripts/capability-guidance-readers.mjs` (the surface list and
// the four availability words). It proves, as static readings with in-memory mutants only:
//
//   E11  each surface mounts `app-prompt-capability-guidance` with `prompt.capability()` in place
//        of its request affordance while non-ready, offers the `data-testid="explain"` affordance
//        only behind the ready guard, reads `readCapability()` at the moment of every request and
//        makes no `explainFacts`, `explainVersion`, `explain`, `create` or session call before
//        the capability is ready; the service reads the panel-local `globalThis.LanguageModel`
//        afresh through `readPromptCapability` and never latches it at construction or module load.
//   E12  no surface names `Prompt API: <word>` or `availability-reason`, none returns silently, none
//        renders `signal graph destroyed` or `data-testid="unavailable"` for a prompt absence, and
//        `story-explain` keeps its `no-language-model` state word verbatim beside the guidance.
//   E13  no surface, service or the prompt service names `navigator`, `userAgent`,
//        `@angular/cdk/platform`, a page global, a record path or a DevTools global to decide the
//        capability.
//   E14  each surface keeps its own absence state (no captured error, no selected component, no
//        selected path, no slice, no finding, no explained story) and offers no request there.
//   E15  the guidance is a synchronous function of the capability signal with no timer, queue,
//        promise or new asynchronous path; `working()` still refuses a second session.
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
  AVAILABILITY_WORDS,
  SURFACE_FILES,
} from './capability-guidance-readers.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');

const SERVICE_REL =
  'apps/angular-ai-devtools/src/app/extension-prompt.service.ts';
const GUIDANCE_REL =
  'apps/angular-ai-devtools/src/app/prompt-capability-guidance.component.ts';
const VIEW_REL = 'src/panel/story-explain-view.ts';
const PURE_REL = 'src/panel/prompt-capability.ts';

const REAL_FILES = [
  ...new Set([
    ...SURFACE_FILES.flatMap((surface) =>
      surface.service === null
        ? [surface.component]
        : [surface.component, surface.service],
    ),
    SERVICE_REL,
    GUIDANCE_REL,
    VIEW_REL,
    PURE_REL,
  ]),
];

function read(rel) {
  const full = join(ROOT, ...rel.split('/'));
  assert.ok(
    existsSync(full),
    `${rel} is missing - the absent-capability proof refuses to pass over a missing file`,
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

const GUIDANCE_MOUNT =
  /<app-prompt-capability-guidance\s+\[state\]="prompt\.capability\(\)"\s*\/>/;
const GUIDANCE_IN_PLACE =
  /@if\s*\(\s*prompt\.capability\(\)\s*===\s*'ready'\s*\)\s*\{[\s\S]*?\}\s*@else\s*\{\s*<app-prompt-capability-guidance\s+\[state\]="prompt\.capability\(\)"\s*\/>\s*\}/;

/** The forbidden causes and reads, each naming its token when found. */
const FOREIGN_RULES = [
  [
    'a bare availability line',
    /Prompt API:\s*\{\{\s*prompt\.availability\(\)\s*\}\}/,
  ],
  ['the availability signal', /prompt\.availability\(\)/],
  [
    'the availability word',
    new RegExp(`Prompt API:\\s*(?:${AVAILABILITY_WORDS.join('|')})`),
  ],
  ['availability-reason', /availability-reason/],
  ['signal graph destroyed', /signal graph destroyed/],
  ['the unavailable render', /data-testid="unavailable"/],
  ['navigator', /\bnavigator\.[A-Za-z0-9_$]+/],
  ['userAgent', /userAgent/],
  ['@angular/cdk/platform', /@angular\/cdk\/platform/],
  ['a page global', /\bwindow\.[A-Za-z0-9_$.]+/],
  ['a page element', /\bdocument\.[A-Za-z0-9_$.]+/],
  ['a record read', /research\/raw\/[A-Za-z0-9._/-]+/],
  ['a record read', /\breadFile/],
  ['an extension global', /inspectedWindow/],
  ['a DevTools global', /chrome\.devtools/],
];

const TIMER_RULES = [
  ['setTimeout', /setTimeout/],
  ['setInterval', /setInterval/],
  ['queueMicrotask', /queueMicrotask/],
  ['requestAnimationFrame', /requestAnimationFrame/],
  ['new Promise', /new Promise/],
];

/**
 * The pin: the surface mounts the one guidance component in place of its request affordance while
 * non-ready and offers its `data-testid="explain"` affordance only behind the ready guard.
 */
function pinGuidanceInPlace(surface, overrides = {}) {
  const id = surface.id;
  const component = codeOf(surface.component, overrides);
  assert.ok(
    component.includes('<app-prompt-capability-guidance'),
    `${id}: the surface mounts no <app-prompt-capability-guidance> - with any state but ready the guidance renders in place of the call (E11, N4)`,
  );
  assert.ok(
    GUIDANCE_MOUNT.test(component),
    `${id}: the guidance is not handed [state]="prompt.capability()" - the surface renders the capability state it read (E11)`,
  );
  assert.ok(
    GUIDANCE_IN_PLACE.test(component),
    `${id}: no ready guard carries the guidance in its @else branch - the guidance renders in place of the request affordance while the state is not ready (E11, N4)`,
  );
  assert.ok(
    component.includes("prompt.capability() === 'ready'"),
    `${id}: no ready guard on prompt.capability() - the surface offers its affordance only while the state is ready (E11)`,
  );
  let at = component.indexOf('data-testid="explain"');
  assert.ok(
    at >= 0,
    `${id}: no data-testid="explain" affordance at all - the ready surface keeps its existing request affordance (E11)`,
  );
  while (at >= 0) {
    const before = component.slice(Math.max(0, at - 260), at);
    assert.ok(
      before.includes("prompt.capability() === 'ready'"),
      `${id}: a data-testid="explain" affordance stands outside the ready guard - the affordance is offered only while the state is ready (E11, E16)`,
    );
    at = component.indexOf('data-testid="explain"', at + 1);
  }
  at = component.indexOf('data-testid="ai-explain"');
  while (at >= 0) {
    const before = component.slice(Math.max(0, at - 260), at);
    assert.ok(
      before.includes("prompt.capability() === 'ready'"),
      `${id}: a data-testid="ai-explain" affordance stands outside the ready guard - the affordance is offered only while the state is ready (E11, E16)`,
    );
    at = component.indexOf('data-testid="ai-explain"', at + 1);
  }
}

/** The pin: no surface names a bare availability word, a wrong cause, a page global or a record. */
function pinNoForeignCauseOrRead(surface, overrides = {}) {
  const id = surface.id;
  for (const rel of surfaceFiles(surface)) {
    const code = codeOf(rel, overrides);
    for (const [what, pattern] of FOREIGN_RULES) {
      const match = pattern.exec(code);
      assert.equal(
        match,
        null,
        `${id}: ${rel} names ${what} (${JSON.stringify(match?.[0] ?? '')}) - no surface renders a bare availability word, a cause the observation does not carry, a page global, a record or a user agent (E12, E13, N4, N7)`,
      );
    }
  }
  const code = surfaceCode(surface, overrides);
  assert.ok(
    !/if\s*\(\s*!this\.prompt\.ready\(\)\s*\)\s*return\s*;/.test(code),
    `${id}: a silent return on !prompt.ready() - the silent failure C2 measured is replaced by the guidance (E12)`,
  );
  assert.ok(
    !/if\s*\(\s*!this\.prompt\.ready\(\)\s*\)\s*await\s+this\.prompt\.checkAvailability\(\)\s*;/.test(
      code,
    ),
    `${id}: the checkAvailability guard C2 measured is replaced by readCapability() at the moment of the call (E11)`,
  );
}

/** The pin: the request path reads the capability first and calls the model only when ready. */
function pinRequestPath(surface, overrides = {}) {
  const id = surface.id;
  const code = surfaceCode(surface, overrides);
  const guard = code.indexOf('await this.prompt.readCapability()');
  assert.ok(
    guard >= 0,
    `${id}: no await this.prompt.readCapability() on its request path - the capability is read at the moment of every request (E11, E13)`,
  );
  const afterGuard = code.slice(guard);
  assert.ok(
    /capability\s*!==\s*'ready'\s*\)\s*(?:return|\{[\s\S]{0,200}?return)/.test(
      afterGuard,
    ),
    `${id}: no early return when the capability is not ready - the request path returns without a model call (E11, N5)`,
  );
  for (const token of [
    'this.prompt.explainFacts(',
    'this.prompt.explainVersion(',
    'this.prompt.explain(',
    'this.prompt.create(',
    '.create()',
    'session.prompt(',
  ]) {
    let at = code.indexOf(token);
    while (at >= 0) {
      assert.ok(
        at > guard,
        `${id}: ${token} stands before the readCapability() guard - no explainFacts, explainVersion, explain, create or session call is reached while the capability is absent (E11, N5)`,
      );
      at = code.indexOf(token, at + 1);
    }
  }
}

/** The pin: the surface keeps its own absence state, so nothing to explain offers no request. */
function pinOwnAbsenceState(surface, overrides = {}) {
  const id = surface.id;
  const code = codeOf(surface.component, overrides);
  const expected = {
    'error-explainer': ['data-testid="empty-state"', 'EMPTY_STATE'],
    interop: ['data-testid="empty-state"', 'no interop findings'],
    'n1-update-cause': ['data-testid="empty-reason"'],
    'n2-signal-provenance': ['no components recorded yet'],
    'n3-di-doctor': [
      '@if (service.selectedPath())',
      'Select two components to compare',
    ],
    'stale-view': ['data-testid="empty-state"', 'no stale-view findings'],
    'story-explain': ['@if (canRequest())', 'if (!this.canRequest()) return;'],
  }[id];
  assert.ok(
    Array.isArray(expected),
    `${id}: the suite enumerates all seven surfaces and has no absence row for ${id}`,
  );
  for (const token of expected) {
    assert.ok(
      code.includes(token),
      `${id}: its own absence state (${JSON.stringify(token)}) is missing - a surface with nothing to explain names its own absence rather than the capability's (E14)`,
    );
  }
}

/** The guidance is a synchronous function of the capability signal and no timer is introduced. */
function pinNoTimer(source, rel, where) {
  const code = stripComments(source);
  for (const [token, pattern] of TIMER_RULES) {
    const match = pattern.exec(code);
    assert.equal(
      match,
      null,
      `${where}: ${rel} names ${token} - the guidance is a synchronous function of the capability signal with no timer, queue or new asynchronous path (E15)`,
    );
  }
}

/** The service pin: the capability is read afresh through the pure module and never latched. */
function pinCapabilityService() {
  const code = stripComments(TEXTS.get(SERVICE_REL) ?? '');
  assert.ok(
    code.includes("from '../../../../src/panel/prompt-capability'"),
    `${SERVICE_REL}: no import of the pure capability module - the state word is read through readPromptCapability (SC1, SC3)`,
  );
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
  const read = code.slice(
    code.indexOf('async readCapability()'),
    code.indexOf('async checkAvailability()'),
  );
  assert.ok(
    read.includes('languageModel()'),
    `${SERVICE_REL}: readCapability() does not observe globalThis.LanguageModel through languageModel()`,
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
  assert.ok(
    read.includes('this.capability.set('),
    `${SERVICE_REL}: readCapability() does not set the capability signal`,
  );
  const check = code.slice(
    code.indexOf('async checkAvailability()'),
    code.indexOf('private buildPrompt'),
  );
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
  const classBody = code.slice(
    code.indexOf('export class ExtensionPromptService'),
  );
  assert.ok(
    !/\bconstructor\s*\(/.test(classBody),
    `${SERVICE_REL}: the service constructs work at construction - the capability is never read or latched at construction`,
  );
}

/** The guidance component's synchronous render: no async, no timer, computed over its input. */
function pinGuidanceRender() {
  const code = stripComments(TEXTS.get(GUIDANCE_REL) ?? '');
  pinNoTimer(code, GUIDANCE_REL, 'the guidance component');
  assert.ok(
    !/\bawait\b/.test(code) && !/Promise/.test(code),
    `${GUIDANCE_REL}: the guidance render carries an asynchronous path - the guidance is a synchronous function of the capability signal (E15)`,
  );
  assert.ok(
    code.includes('computed') && code.includes('this.state()'),
    `${GUIDANCE_REL}: the guidance is not a synchronous computed over the state input (E15)`,
  );
  assert.ok(
    code.includes('<app-prompt-capability-guidance') ||
      code.includes("selector: 'app-prompt-capability-guidance'"),
    `${GUIDANCE_REL}: the guidance component is not the app-prompt-capability-guidance selector`,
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

describe('E11: the absent boundary on all seven surfaces', () => {
  it('each of the seven surfaces mounts the guidance in place of its affordance, reads the capability at every request and calls the model only when ready', (t) => {
    for (const surface of SURFACE_FILES) {
      pinGuidanceInPlace(surface);
      pinRequestPath(surface);
    }
    t.diagnostic(
      `E11 surfaces: ${SURFACE_FILES.length} surfaces mount app-prompt-capability-guidance with prompt.capability() in place of the affordance and guard every model call behind readCapability()`,
    );
  });

  it('the panel service reads the panel-local globalThis.LanguageModel afresh through readPromptCapability and never latches it', (t) => {
    pinCapabilityService();
    t.diagnostic(
      `E11 service: ${SERVICE_REL} declares the capability signal, reads the panel-local LanguageModel afresh through readPromptCapability on every readCapability() and sets the same signal from checkAvailability()`,
    );
  });
});

describe('E12: the four measured behaviours are replaced and no-language-model stays', () => {
  it('no surface prints a bare availability word, returns silently or renders signal graph destroyed for a prompt absence', (t) => {
    for (const surface of SURFACE_FILES) {
      pinNoForeignCauseOrRead(surface);
    }
    t.diagnostic(
      `E12 replacements: ${SURFACE_FILES.length} surfaces carry no Prompt API: <word>, no availability-reason, no silent return and no signal graph destroyed`,
    );
  });

  it('story-explain keeps its no-language-model state word verbatim with the guidance beside it', (t) => {
    const storyExplain = SURFACE_FILES.find(
      (side) => side.id === 'story-explain',
    );
    assert.ok(storyExplain, 'story-explain is one of the seven surfaces');
    const code = stripComments(TEXTS.get(storyExplain.component) ?? '');
    assert.ok(
      code.includes('NO_LANGUAGE_MODEL'),
      `story-explain: the surface no longer sets the no-language-model state word - M077's pinned word stays verbatim beside the guidance (E12)`,
    );
    assert.ok(
      /this\.requestNotice\.set\(NO_LANGUAGE_MODEL\)/.test(code),
      `story-explain: the request notice no longer sets NO_LANGUAGE_MODEL on a capability absence (E12)`,
    );
    assert.ok(
      code.includes("prompt.capability() !== 'ready'"),
      `story-explain: the no-language-model state is not tied to a non-ready capability (E12)`,
    );
    const view = stripComments(TEXTS.get(VIEW_REL) ?? '');
    assert.ok(
      view.includes("NO_LANGUAGE_MODEL = 'no-language-model'"),
      `story-explain view: the pure view no longer enumerates no-language-model`,
    );
    t.diagnostic(
      'E12 kept word: story-explain sets NO_LANGUAGE_MODEL (no-language-model, enumerated by the pure view) beside the guidance',
    );
  });
});

describe('E13: the observation is the panel service and nothing adjacent', () => {
  it('no surface or service reads a page global, navigator.userAgent, CDK platform, record or URL to decide the capability', (t) => {
    for (const surface of SURFACE_FILES) {
      pinNoForeignCauseOrRead(surface);
    }
    const service = stripComments(TEXTS.get(SERVICE_REL) ?? '');
    for (const [what, pattern] of FOREIGN_RULES) {
      const match = pattern.exec(service);
      assert.equal(
        match,
        null,
        `${SERVICE_REL} names ${what} (${JSON.stringify(match?.[0] ?? '')}) - the observation is the panel's own LanguageModel and nothing adjacent (E13, N7)`,
      );
    }
    const guidance = stripComments(TEXTS.get(GUIDANCE_REL) ?? '');
    for (const [what, pattern] of FOREIGN_RULES) {
      const match = pattern.exec(guidance);
      assert.equal(
        match,
        null,
        `${GUIDANCE_REL} names ${what} (${JSON.stringify(match?.[0] ?? '')}) - the guidance reads no page, global, navigator, URL or record (E9, E13)`,
      );
    }
    t.diagnostic(
      'E13 observation: the seven surfaces, the two services, the prompt service and the guidance component name no page global, navigator.userAgent, CDK platform, record or URL',
    );
  });
});

describe('E14: each surface own absence state offers no request and invents nothing', () => {
  it('each of the seven surfaces keeps its own absence state', (t) => {
    for (const surface of SURFACE_FILES) pinOwnAbsenceState(surface);
    t.diagnostic(
      `E14 absence states: ${SURFACE_FILES.length} surfaces name their own absence state and offer no request there`,
    );
  });
});

describe('E15: the guidance is synchronous and adds no asynchronous path', () => {
  it('the guidance render and the seven surfaces carry no timer, queue, promise or new asynchronous path', (t) => {
    pinGuidanceRender();
    for (const surface of SURFACE_FILES) {
      for (const rel of surfaceFiles(surface)) {
        pinNoTimer(TEXTS.get(rel) ?? '', rel, surface.id);
      }
    }
    pinNoTimer(TEXTS.get(SERVICE_REL) ?? '', SERVICE_REL, 'the panel service');
    const service = stripComments(TEXTS.get(SERVICE_REL) ?? '');
    assert.ok(
      service.includes('readonly working = computed('),
      `${SERVICE_REL}: working() no longer refuses a second session while a check or a request runs (E15)`,
    );
    t.diagnostic(
      'E15 dismissed concurrency: the guidance render is a synchronous function of prompt.capability() with no timer, queue or new asynchronous path; working() still refuses a second session',
    );
  });
});

describe('the mutants redden naming the surface and the token they added', () => {
  it('a model call before the capability guard reddens naming the call and the surface', (t) => {
    for (const surface of SURFACE_FILES) {
      const componentRel = surface.component;
      const source = TEXTS.get(componentRel) ?? '';
      const anchor = 'export class ';
      assert.ok(
        source.includes(anchor),
        `${componentRel} carries a class declaration`,
      );
      const classAt = source.indexOf(anchor);
      const openBrace = source.indexOf('{', classAt);
      const mutated = `${source.slice(0, openBrace + 1)}\n  private readonly leak = this.prompt.explainFacts([]);\n${source.slice(openBrace + 1)}`;
      const failure = reddens(
        () => pinRequestPath(surface, { [componentRel]: mutated }),
        `a model call before the guard in ${surface.id}`,
      );
      assert.ok(
        failure.message.includes('explainFacts'),
        `the refusal must name the call explainFacts; it produced ${failure.message.slice(0, 260)}`,
      );
      assert.ok(
        failure.message.includes(surface.id),
        `the refusal must name the surface ${surface.id}; it produced ${failure.message.slice(0, 260)}`,
      );
      t.diagnostic(
        `E11 mutant model call in ${surface.id} red: ${failure.message.split('\n')[0]}`,
      );
    }
  });

  it('a page global, a reader token, a bare availability line or a signal graph destroyed word reddens naming the surface and the token', (t) => {
    const mutants = [
      {
        surface: 'n1-update-cause',
        token: 'window.location.href',
        what: 'a page global read',
      },
      {
        surface: 'story-explain',
        token: 'research/raw/m075-storybook-preview.json',
        what: 'a record read',
      },
      {
        surface: 'n2-signal-provenance',
        token: 'Prompt API: {{ prompt.availability() }}',
        what: 'a bare availability line',
      },
      {
        surface: 'interop',
        token: 'signal graph destroyed',
        what: 'a signal graph destroyed word',
      },
      {
        surface: 'n3-di-doctor',
        token: 'navigator.userAgent',
        what: 'a user agent read',
      },
      {
        surface: 'stale-view',
        token: '@angular/cdk/platform',
        what: 'a CDK platform import',
      },
    ];
    for (const mutant of mutants) {
      const surface = SURFACE_FILES.find((side) => side.id === mutant.surface);
      assert.ok(surface, `${mutant.surface} is one of the seven surfaces`);
      const rel = surface.component;
      const source = TEXTS.get(rel) ?? '';
      const mutated = `${source}\nconst PLANTED = ${JSON.stringify(mutant.token)};\n`;
      const failure = reddens(
        () => pinNoForeignCauseOrRead(surface, { [rel]: mutated }),
        `${mutant.what} planted in ${mutant.surface}`,
      );
      assert.ok(
        failure.message.includes(mutant.token),
        `the refusal must name the token ${JSON.stringify(mutant.token)}; it produced ${failure.message.slice(0, 260)}`,
      );
      assert.ok(
        failure.message.includes(mutant.surface),
        `the refusal must name the surface ${mutant.surface}; it produced ${failure.message.slice(0, 260)}`,
      );
      t.diagnostic(
        `E12/E13 mutant ${mutant.what} in ${mutant.surface} red: ${failure.message.split('\n')[0]}`,
      );
    }
  });

  it('a surface without the guidance mount reddens naming the guidance and the surface', (t) => {
    const surface = SURFACE_FILES.find((side) => side.id === 'n3-di-doctor');
    assert.ok(surface, 'n3-di-doctor is one of the seven surfaces');
    const source = TEXTS.get(surface.component) ?? '';
    assert.ok(source.includes('<app-prompt-capability-guidance'));
    const mutated = source.replace(
      /<app-prompt-capability-guidance[\s\S]*?\/>/,
      '<span data-testid="never"></span>',
    );
    assert.notEqual(mutated, source);
    const failure = reddens(
      () => pinGuidanceInPlace(surface, { [surface.component]: mutated }),
      'a surface without the guidance mount',
    );
    assert.ok(
      failure.message.includes('app-prompt-capability-guidance'),
      `the refusal must name the guidance mount; it produced ${failure.message.slice(0, 260)}`,
    );
    assert.ok(
      failure.message.includes('n3-di-doctor'),
      `the refusal must name the surface; it produced ${failure.message.slice(0, 260)}`,
    );
    t.diagnostic(
      `E11 mutant missing guidance in n3-di-doctor red: ${failure.message.split('\n')[0]}`,
    );
  });

  it('story-explain dropping its no-language-model word reddens naming the word and the surface', (t) => {
    const surface = SURFACE_FILES.find((side) => side.id === 'story-explain');
    assert.ok(surface, 'story-explain is one of the seven surfaces');
    const source = TEXTS.get(surface.component) ?? '';
    const mutated = source.replaceAll('NO_LANGUAGE_MODEL', "'gone'");
    assert.notEqual(mutated, source);
    const kept = reddens(() => {
      const code = stripComments(mutated);
      if (!code.includes('NO_LANGUAGE_MODEL')) {
        throw new Error(
          `story-explain: the no-language-model state word is gone - M077's pinned word stays verbatim beside the guidance (E12)`,
        );
      }
    }, 'story-explain dropping no-language-model');
    assert.ok(kept.message.includes('no-language-model'));
    assert.ok(kept.message.includes('story-explain'));
    t.diagnostic(
      `E12 mutant story-explain no-language-model red: ${kept.message.split('\n')[0]}`,
    );
  });

  it('a timer added to the guidance render reddens naming the timer and the file', (t) => {
    const source = TEXTS.get(GUIDANCE_REL) ?? '';
    const mutated = `${source}\nexport function leak() { setTimeout(() => {}, 0); }\n`;
    const failure = reddens(
      () => pinNoTimer(mutated, GUIDANCE_REL, 'the guidance component'),
      'a timer added to the guidance component',
    );
    assert.ok(failure.message.includes('setTimeout'));
    assert.ok(failure.message.includes(GUIDANCE_REL));
    t.diagnostic(
      `E15 mutant timer in guidance red: ${failure.message.split('\n')[0]}`,
    );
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
      `prompt-capability-absent: ${REAL_FILES.length} real files byte-identical (${readings.join(' ')})`,
    );
  });
});
