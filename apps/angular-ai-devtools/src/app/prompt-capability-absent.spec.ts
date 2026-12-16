/**
 * M079 T004 — the panel's absent-capability boundary on all seven prompt surfaces (SC3; E11-E15).
 *
 * Every one of the seven surfaces that can call the panel-local Prompt API — `error-explainer`,
 * `interop` through `interop.service.ts`, `n1-update-cause`, `n2-signal-provenance`,
 * `n3-di-doctor`, `stale-view` through `stale-view.service.ts` and `story-explain` — is mounted
 * here with `ExtensionPromptService` substituted by a signal-backed stand-in whose `capability`
 * signal the test moves between states. With any state but `ready` the surface renders the
 * guidance state in place of its request affordance, offers no usable request, makes no
 * `explainFacts`, `explainVersion`, `explain` or `create` call and renders no answer; the four
 * behaviours C2 measured are replaced and `story-explain` keeps its `no-language-model` state word
 * verbatim beside the guidance; the observation is the panel's own service and never a page
 * global, record, URL or user agent; each surface's own absence state offers no request and
 * invents nothing; and the guidance render is a synchronous function of the capability signal
 * with no timer, queue or new asynchronous path (E15, dismissed as concurrency).
 *
 * Nothing here drives the DevTools panel, opens a browser profile or claims a real model
 * answered: the capability observation is substituted, as the panel's own specs substitute it.
 */
import { computed, signal, type Type } from '@angular/core';
import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import type { PromptResult } from './extension-prompt.service';
import { ExtensionPromptService } from './extension-prompt.service';
import type { PromptCapabilityState } from '../../../../src/panel/prompt-capability';
import { GUIDE_STATES } from '../../../../src/panel/prompt-capability-guide';
import { PROMPT_CAPABILITY_GUIDE } from '../../../../src/panel/prompt-capability-guide';
import { DiDoctorService } from './di-doctor.service';
import { ErrorExplainerComponent } from './error-explainer.component';
import { ExtensionMessageService } from './extension-message.service';
import { InteropComponent } from './interop.component';
import { InteropService } from './interop.service';
import { N1UpdateCauseComponent } from './n1-update-cause.component';
import { UpdateCauseService } from './n1-update-cause.service';
import { N2SignalProvenanceComponent } from './n2-signal-provenance.component';
import { N3DiDoctorComponent } from './n3-di-doctor.component';
import { StaleViewComponent } from './stale-view.component';
import { StaleViewScanService } from './stale-view-scan.service';
import {
  SAMPLE_EXPLANATION,
  StoryExplainComponent,
} from './story-explain.component';
import * as StoryExplainView from '../../../../src/panel/story-explain-view';
import type { RecordedCycle } from './update-cause-chain';

/** The vite `import.meta.glob` surface this spec uses, cast rather than declared globally. */
interface GlobSurface {
  glob(
    pattern: string,
    options: { query: '?raw'; import: 'default'; eager: true },
  ): Record<string, unknown>;
}

/** The text of the one `?raw` module a glob matched, or a named failure. */
function inlinedText(modules: Record<string, unknown>, what: string): string {
  const entry: unknown = Object.values(modules)[0];
  const text =
    typeof entry === 'string'
      ? entry
      : (entry as { default?: unknown } | undefined)?.default;
  if (typeof text !== 'string') {
    throw new Error(`${what} was not inlined above this spec file`);
  }
  return text;
}

function errorExplainerSource(): string {
  const modules = (import.meta as unknown as GlobSurface).glob(
    '../../../../apps/angular-ai-devtools/src/app/error-explainer.component.ts',
    { query: '?raw', import: 'default', eager: true },
  );
  return inlinedText(modules, 'error-explainer.component.ts');
}
function interopComponentSource(): string {
  const modules = (import.meta as unknown as GlobSurface).glob(
    '../../../../apps/angular-ai-devtools/src/app/interop.component.ts',
    { query: '?raw', import: 'default', eager: true },
  );
  return inlinedText(modules, 'interop.component.ts');
}
function interopServiceSource(): string {
  const modules = (import.meta as unknown as GlobSurface).glob(
    '../../../../apps/angular-ai-devtools/src/app/interop.service.ts',
    { query: '?raw', import: 'default', eager: true },
  );
  return inlinedText(modules, 'interop.service.ts');
}
function n1Source(): string {
  const modules = (import.meta as unknown as GlobSurface).glob(
    '../../../../apps/angular-ai-devtools/src/app/n1-update-cause.component.ts',
    { query: '?raw', import: 'default', eager: true },
  );
  return inlinedText(modules, 'n1-update-cause.component.ts');
}
function n2Source(): string {
  const modules = (import.meta as unknown as GlobSurface).glob(
    '../../../../apps/angular-ai-devtools/src/app/n2-signal-provenance.component.ts',
    { query: '?raw', import: 'default', eager: true },
  );
  return inlinedText(modules, 'n2-signal-provenance.component.ts');
}
function n3Source(): string {
  const modules = (import.meta as unknown as GlobSurface).glob(
    '../../../../apps/angular-ai-devtools/src/app/n3-di-doctor.component.ts',
    { query: '?raw', import: 'default', eager: true },
  );
  return inlinedText(modules, 'n3-di-doctor.component.ts');
}
function staleViewComponentSource(): string {
  const modules = (import.meta as unknown as GlobSurface).glob(
    '../../../../apps/angular-ai-devtools/src/app/stale-view.component.ts',
    { query: '?raw', import: 'default', eager: true },
  );
  return inlinedText(modules, 'stale-view.component.ts');
}
function staleViewServiceSource(): string {
  const modules = (import.meta as unknown as GlobSurface).glob(
    '../../../../apps/angular-ai-devtools/src/app/stale-view.service.ts',
    { query: '?raw', import: 'default', eager: true },
  );
  return inlinedText(modules, 'stale-view.service.ts');
}
function storyExplainSource(): string {
  const modules = (import.meta as unknown as GlobSurface).glob(
    '../../../../apps/angular-ai-devtools/src/app/story-explain.component.ts',
    { query: '?raw', import: 'default', eager: true },
  );
  return inlinedText(modules, 'story-explain.component.ts');
}
function promptServiceSource(): string {
  const modules = (import.meta as unknown as GlobSurface).glob(
    '../../../../apps/angular-ai-devtools/src/app/extension-prompt.service.ts',
    { query: '?raw', import: 'default', eager: true },
  );
  return inlinedText(modules, 'extension-prompt.service.ts');
}
function guidanceComponentSource(): string {
  const modules = (import.meta as unknown as GlobSurface).glob(
    '../../../../apps/angular-ai-devtools/src/app/prompt-capability-guidance.component.ts',
    { query: '?raw', import: 'default', eager: true },
  );
  return inlinedText(modules, 'prompt-capability-guidance.component.ts');
}

/** The seven surfaces, in the order the plan names them. */
const SURFACE_IDS = [
  'error-explainer',
  'interop',
  'n1-update-cause',
  'n2-signal-provenance',
  'n3-di-doctor',
  'stale-view',
  'story-explain',
] as const;

type SurfaceId = (typeof SURFACE_IDS)[number];

/** A substituted panel prompt service whose capability signal the test moves between states. */
class SubstitutedPrompt {
  readonly calls: { kind: string; facts?: string[] }[] = [];
  readonly status = signal('ready');
  readonly availability = signal('available');
  readonly capability = signal<PromptCapabilityState>('ready');
  readonly answer = signal<string | null>(null);
  readonly error = signal<string | null>(null);
  readonly ready = computed(() => this.capability() === 'ready');
  readonly working = computed(() => this.status() === 'working');

  constructor(state: PromptCapabilityState = 'ready') {
    this.setCapability(state);
  }

  setCapability(state: PromptCapabilityState): void {
    this.capability.set(state);
    this.status.set(state === 'ready' ? 'ready' : 'unavailable');
    this.availability.set(state === 'ready' ? 'available' : 'unknown');
  }

  async readCapability(): Promise<PromptCapabilityState> {
    this.calls.push({ kind: 'readCapability' });
    return this.capability();
  }

  async checkAvailability(): Promise<boolean> {
    this.calls.push({ kind: 'checkAvailability' });
    return this.capability() === 'ready';
  }

  private say(text: string): PromptResult {
    this.answer.set(text);
    return { ok: true, text };
  }

  async explain(_input?: unknown): Promise<PromptResult> {
    this.calls.push({ kind: 'explain' });
    return this.say('the prompt answer');
  }

  async explainFacts(facts: string[] = []): Promise<PromptResult> {
    this.calls.push({ kind: 'explainFacts', facts: [...facts] });
    return this.say('the prompt answer');
  }

  async explainVersion(_version?: string | null): Promise<PromptResult> {
    this.calls.push({ kind: 'explainVersion' });
    return this.say('the prompt answer');
  }

  async create(): Promise<never> {
    this.calls.push({ kind: 'create' });
    throw new Error('a surface called create');
  }

  /** Every call that would reach the model or a session, by name. */
  modelCalls(): string[] {
    return this.calls
      .map((call) => call.kind)
      .filter((kind) =>
        ['explain', 'explainFacts', 'explainVersion', 'create'].includes(kind),
      );
  }
}

interface Mounted {
  readonly fixture: ComponentFixture<unknown>;
  readonly host: HTMLElement;
}

/** Mounts one surface with the prompt substituted; the one place a fixture is created. */
function mount(type: Type<unknown>, prompt: SubstitutedPrompt): Mounted {
  TestBed.resetTestingModule();
  TestBed.configureTestingModule({
    imports: [type],
    providers: [{ provide: ExtensionPromptService, useValue: prompt }],
  });
  const fixture = TestBed.createComponent(type);
  fixture.detectChanges();
  return {
    fixture: fixture as ComponentFixture<unknown>,
    host: fixture.nativeElement as HTMLElement,
  };
}

/** The surface's picker set to a value and rendered, the way a user selects a component. */
function pick(drove: Mounted, value: string): void {
  const picker = drove.host.querySelector<HTMLSelectElement>(
    '[data-testid="component-picker"]',
  );
  if (picker === null) {
    throw new Error(
      'the surface rendered no [data-testid="component-picker"], so nothing could be selected',
    );
  }
  picker.value = value;
  picker.dispatchEvent(new Event('change'));
  drove.fixture.detectChanges();
}

/** One recorded change-detection cycle with one component and a signal graph. */
function cycle(): RecordedCycle {
  return {
    cycleId: 1,
    startedAt: 0,
    trigger: { kind: 'output', listenerName: 'click' },
    checks: [
      {
        componentName: 'AppCounter',
        className: 'AppCounter',
        changeDetection: 0,
        graph: {
          nodes: [
            { id: 1, kind: 'template', label: 'AppCounter template' },
            { id: 2, kind: 'signal', label: 'count' },
          ],
          edges: [{ consumer: 1, producer: 2 }],
        },
        changedNodeIds: ['2'],
      },
    ],
  };
}

/** The DI resolution path n3 explains. */
function diPath(): {
  readonly component: string;
  readonly path: readonly Record<string, unknown>[];
  readonly available: boolean;
} {
  return {
    component: 'CartComponent',
    path: [
      {
        id: 0,
        metadata: { source: 'ElementInjector', type: 'element' },
        providers: [
          { token: 'CartService', isViewProvider: false, provider: null },
        ],
      },
      {
        id: 1,
        metadata: { source: 'EnvironmentInjector', type: 'environment' },
        providers: [],
      },
    ],
    available: true,
  };
}

const CAPTURED_ERROR = {
  code: 'NG0100',
  message: 'Expression has changed after it was checked.',
  component: 'AppCounter',
  timestamp: 1,
};

const STALE_FINDING = {
  nodeLabel: 'cart',
  field: 'total',
  component: 'CartComponent',
  pattern: 'direct write in subscribe callback' as const,
};

const ABSENT_ANSWER = {
  state: 'story-not-in-index',
  story: null,
  variants: null,
  variantCount: null,
  argsAbsence: null,
  reason: 'story-not-in-index',
  observed: null,
};

interface Prepared extends Mounted {
  readonly request: () => Promise<void>;
}

/** Mounts one surface with something to explain and hands back its request path. */
function prepare(surface: SurfaceId, prompt: SubstitutedPrompt): Prepared {
  switch (surface) {
    case 'error-explainer': {
      const drove = mount(ErrorExplainerComponent, prompt);
      TestBed.inject(ExtensionMessageService).capturedErrors.set([
        CAPTURED_ERROR,
      ]);
      drove.fixture.detectChanges();
      const instance = drove.fixture.componentInstance as unknown as {
        explain(err: unknown): Promise<void>;
      };
      return { ...drove, request: () => instance.explain(CAPTURED_ERROR) };
    }
    case 'interop': {
      const drove = mount(InteropComponent, prompt);
      const service = drove.fixture.debugElement.injector.get(InteropService);
      service.processGraph({
        nodes: [{ id: 'node-1', label: 'toSignal.source' }],
        edges: [],
      });
      drove.fixture.detectChanges();
      const slice = service.slices()[0];
      const instance = drove.fixture.componentInstance as unknown as {
        explain(s: unknown): Promise<void>;
      };
      return { ...drove, request: () => instance.explain(slice) };
    }
    case 'n1-update-cause': {
      const drove = mount(N1UpdateCauseComponent, prompt);
      TestBed.inject(UpdateCauseService).recordCycle(cycle());
      drove.fixture.detectChanges();
      pick(drove, 'AppCounter');
      const instance = drove.fixture.componentInstance as unknown as {
        explain(): Promise<void>;
      };
      return { ...drove, request: () => instance.explain() };
    }
    case 'n2-signal-provenance': {
      const drove = mount(N2SignalProvenanceComponent, prompt);
      TestBed.inject(UpdateCauseService).recordCycle(cycle());
      drove.fixture.detectChanges();
      pick(drove, 'AppCounter');
      const instance = drove.fixture.componentInstance as unknown as {
        explain(): Promise<void>;
      };
      return { ...drove, request: () => instance.explain() };
    }
    case 'n3-di-doctor': {
      const drove = mount(N3DiDoctorComponent, prompt);
      TestBed.inject(DiDoctorService).availablePaths.set([diPath() as never]);
      drove.fixture.detectChanges();
      pick(drove, 'CartComponent');
      const instance = drove.fixture.componentInstance as unknown as {
        explain(): Promise<void>;
      };
      return { ...drove, request: () => instance.explain() };
    }
    case 'stale-view': {
      const drove = mount(StaleViewComponent, prompt);
      TestBed.inject(StaleViewScanService).findings.set([STALE_FINDING]);
      drove.fixture.detectChanges();
      const instance = drove.fixture.componentInstance as unknown as {
        explain(f: unknown): Promise<void>;
      };
      return { ...drove, request: () => instance.explain(STALE_FINDING) };
    }
    case 'story-explain': {
      const drove = mount(StoryExplainComponent, prompt);
      const instance = drove.fixture.componentInstance as unknown as {
        explain(): Promise<void>;
      };
      return { ...drove, request: () => instance.explain() };
    }
  }
}

/** Mounts one surface in its own absence state: nothing to explain. */
function mountAbsent(surface: SurfaceId, prompt: SubstitutedPrompt): Mounted {
  switch (surface) {
    case 'story-explain': {
      TestBed.resetTestingModule();
      TestBed.configureTestingModule({
        imports: [StoryExplainComponent],
        providers: [{ provide: ExtensionPromptService, useValue: prompt }],
      });
      const fixture = TestBed.createComponent(StoryExplainComponent);
      fixture.componentRef.setInput(
        'answer',
        ABSENT_ANSWER as unknown as typeof SAMPLE_EXPLANATION,
      );
      fixture.detectChanges();
      return {
        fixture: fixture as ComponentFixture<unknown>,
        host: fixture.nativeElement as HTMLElement,
      };
    }
    default:
      return mount(
        surface === 'error-explainer'
          ? ErrorExplainerComponent
          : surface === 'interop'
            ? InteropComponent
            : surface === 'n1-update-cause'
              ? N1UpdateCauseComponent
              : surface === 'n2-signal-provenance'
                ? N2SignalProvenanceComponent
                : surface === 'n3-di-doctor'
                  ? N3DiDoctorComponent
                  : StaleViewComponent,
        prompt,
      );
  }
}

/** Every guidance node rendered in the host. */
function guidanceNodes(host: HTMLElement): HTMLElement[] {
  return Array.from(
    host.querySelectorAll<HTMLElement>('[data-testid="capability-guidance"]'),
  );
}

/** Every request affordance a surface can render. */
function requestButtons(host: HTMLElement): HTMLButtonElement[] {
  return Array.from(
    host.querySelectorAll<HTMLButtonElement>(
      'button[data-testid="explain"], button[data-testid="ai-explain"]',
    ),
  );
}

/** Every answer paragraph rendered in the host. */
function answerNodes(host: HTMLElement): HTMLElement[] {
  return Array.from(
    host.querySelectorAll<HTMLElement>(
      '[data-testid="ai-answer"], [data-testid="prompt-answer"]',
    ),
  );
}

/** The rendered guidance state, held to the cited guide's missing line and rows verbatim. */
function assertGuidance(host: HTMLElement, state: PromptCapabilityState): void {
  const nodes = guidanceNodes(host);
  expect(nodes.length).toBeGreaterThan(0);
  const entry =
    PROMPT_CAPABILITY_GUIDE[state as keyof typeof PROMPT_CAPABILITY_GUIDE];
  if (entry === undefined) {
    throw new Error(`no guide entry for state ${state}`);
  }
  for (const node of nodes) {
    expect(
      node.querySelector('[data-testid="capability-guidance-missing"]')
        ?.textContent ?? '',
    ).toBe(entry.missing);
    const rows = Array.from(
      node.querySelectorAll<HTMLElement>(
        '[data-testid="capability-guidance-row"]',
      ),
    );
    expect(rows.length).toBe(entry.rows.length);
    rows.forEach((row, index) => {
      const expected = entry.rows[index]!;
      expect(
        row.querySelector('[data-testid="capability-guidance-label"]')
          ?.textContent ?? '',
      ).toBe(expected.label);
      expect(
        row.querySelector('[data-testid="capability-guidance-step"]')
          ?.textContent ?? '',
      ).toBe(expected.step);
      expect(
        row.querySelector('[data-testid="capability-guidance-source"]')
          ?.textContent ?? '',
      ).toBe(expected.source);
      expect(
        row.querySelector('[data-testid="capability-guidance-captured"]')
          ?.textContent ?? '',
      ).toBe(expected.captured);
    });
  }
}

// The six guidance states, every state but ready.
const ABSENT_STATES: readonly PromptCapabilityState[] = GUIDE_STATES;

describe('E11: the absent boundary on all seven surfaces', () => {
  it('E11: with any state but ready each of the seven surfaces renders the guidance state in place of the call and makes no model call', async () => {
    for (const surface of SURFACE_IDS) {
      for (const state of ABSENT_STATES) {
        const prompt = new SubstitutedPrompt(state);
        const prepared = prepare(surface, prompt);

        assertGuidance(prepared.host, state);
        expect(requestButtons(prepared.host)).toHaveLength(0);
        expect(answerNodes(prepared.host)).toHaveLength(0);
        expect(prepared.host.textContent ?? '').not.toContain(
          'the prompt answer',
        );
        expect(prompt.calls).toEqual([]);

        await prepared.request();
        prepared.fixture.detectChanges();

        expect(
          prompt.calls.filter((call) => call.kind === 'readCapability'),
        ).toHaveLength(1);
        expect(prompt.modelCalls()).toEqual([]);
        expect(requestButtons(prepared.host)).toHaveLength(0);
        expect(answerNodes(prepared.host)).toHaveLength(0);
        expect(prepared.host.textContent ?? '').not.toContain(
          'the prompt answer',
        );
        assertGuidance(prepared.host, state);
      }
    }
  });
});

describe('E12: the four behaviours C2 measured are replaced and no-language-model stays', () => {
  it('E12: no surface renders a bare availability word, availability-reason, unavailable or signal graph destroyed with the capability absent', () => {
    for (const surface of SURFACE_IDS) {
      for (const state of ABSENT_STATES) {
        const prompt = new SubstitutedPrompt(state);
        const prepared = prepare(surface, prompt);
        const text = prepared.host.textContent ?? '';
        expect(text).not.toMatch(/signal graph destroyed/);
        expect(text).not.toMatch(/Prompt API:\s/);
        expect(text).not.toMatch(/no LanguageModel/);
        expect(
          prepared.host.querySelector('[data-testid="availability-reason"]'),
        ).toBeNull();
        expect(
          prepared.host.querySelector('[data-testid="unavailable"]'),
        ).toBeNull();
        assertGuidance(prepared.host, state);
      }
    }
  });

  it('E12: the committed surfaces carry no silent return, no bare availability line and no signal graph destroyed cause', () => {
    const sources: readonly [string, string][] = [
      ['error-explainer', errorExplainerSource()],
      ['interop', `${interopComponentSource()}\n${interopServiceSource()}`],
      ['n1-update-cause', n1Source()],
      ['n2-signal-provenance', n2Source()],
      ['n3-di-doctor', n3Source()],
      [
        'stale-view',
        `${staleViewComponentSource()}\n${staleViewServiceSource()}`,
      ],
      ['story-explain', storyExplainSource()],
    ];
    for (const [surface, source] of sources) {
      const code = stripComments(source);
      expect(code).not.toContain('Prompt API: {{ prompt.availability() }}');
      expect(code).not.toContain('availability-reason');
      expect(code).not.toContain('signal graph destroyed');
      expect(code).not.toContain(
        'if (!this.prompt.ready()) await this.prompt.checkAvailability();',
      );
      expect(code).not.toContain('if (!this.prompt.ready()) return;');
      if (surface !== 'story-explain') {
        expect(code).toContain('<app-prompt-capability-guidance');
        expect(code).toContain('[state]="prompt.capability()"');
      } else {
        expect(code).toContain('<app-prompt-capability-guidance');
        expect(code).toContain('NO_LANGUAGE_MODEL');
      }
    }
  });

  it('E12: story-explain keeps no-language-model verbatim beside the guidance and invents no answer', () => {
    const prompt = new SubstitutedPrompt('no-prompt-api');
    const prepared = prepare('story-explain', prompt);
    assertGuidance(prepared.host, 'no-prompt-api');
    expect(renderedLines(prepared.host, 'prompt-state-line')).toEqual([
      'state: no-language-model',
    ]);
    expect(
      prepared.host.querySelectorAll('[data-testid="capability-guidance"]'),
    ).toHaveLength(1);
    expect(answerNodes(prepared.host)).toHaveLength(0);
    expect(StoryExplainView.STATES).toContain('no-language-model');
  });
});

/** The rendered lines of one test id, in document order. */
function renderedLines(host: HTMLElement, testid: string): string[] {
  return Array.from(
    host.querySelectorAll<HTMLElement>(`[data-testid="${testid}"]`),
  ).map((element) => (element.textContent ?? '').trim());
}

/** Strips comments from a source text so a scan reads code and not prose. */
function stripComments(source: string): string {
  return source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/[^\n]*/g, '');
}

describe('E13: the observation is the panel service and nothing adjacent', () => {
  it('E13: no surface, service or the prompt service reads a page global, navigator.userAgent, CDK platform or record to decide the capability', () => {
    const texts: readonly [string, string][] = [
      ['error-explainer', errorExplainerSource()],
      ['interop.component', interopComponentSource()],
      ['interop.service', interopServiceSource()],
      ['n1-update-cause', n1Source()],
      ['n2-signal-provenance', n2Source()],
      ['n3-di-doctor', n3Source()],
      ['stale-view.component', staleViewComponentSource()],
      ['stale-view.service', staleViewServiceSource()],
      ['story-explain', storyExplainSource()],
      ['extension-prompt.service', promptServiceSource()],
      ['prompt-capability-guidance.component', guidanceComponentSource()],
    ];
    for (const [where, source] of texts) {
      const code = stripComments(source);
      for (const token of [
        'navigator.userAgent',
        'navigator',
        'userAgent',
        '@angular/cdk/platform',
        'research/raw',
        'readFile',
        'XMLHttpRequest',
        'inspectedWindow',
        'chrome.devtools',
        'localStorage',
        'sessionStorage',
        'window.',
        'document.',
      ]) {
        expect(code, `${where} carries ${token}`).not.toContain(token);
      }
    }
  });

  it('E13: the panel service observes only globalThis.LanguageModel afresh on each read, never a page value or a user agent', async () => {
    const globalLm = globalThis as unknown as {
      LanguageModel?: unknown;
      __pageLanguageModel?: unknown;
    };
    const originalLanguageModel = globalLm.LanguageModel;
    const originalPageModel = globalLm.__pageLanguageModel;
    const nav = (
      globalThis as unknown as { navigator?: Record<string, unknown> }
    ).navigator;
    let patchedUserAgent = false;
    try {
      TestBed.resetTestingModule();
      TestBed.configureTestingModule({});
      const service = TestBed.inject(ExtensionPromptService);
      globalLm.LanguageModel = undefined;
      globalLm.__pageLanguageModel = {
        availability: async () => 'available',
        create: async () => ({ prompt: async () => 'x', destroy: () => {} }),
      };
      if (nav !== undefined) {
        Object.defineProperty(nav, 'userAgent', {
          configurable: true,
          get: () => 'Mozilla/5.0 Edg/999.0.0.0',
        });
        patchedUserAgent = true;
      }
      expect(await service.readCapability()).toBe('no-prompt-api');
      globalLm.LanguageModel = {
        availability: async () => 'available',
        create: async () => ({ prompt: async () => 'x', destroy: () => {} }),
      };
      expect(await service.readCapability()).toBe('ready');
      globalLm.LanguageModel = {
        availability: async () => 'available',
        create: async () => {
          throw new Error('NotAllowedError');
        },
      };
      const failed = await service.explain('22.2.2');
      expect(failed.ok).toBe(false);
      expect(service.capability()).toBe('advertised-but-failing');
    } finally {
      globalLm.LanguageModel = originalLanguageModel;
      globalLm.__pageLanguageModel = originalPageModel;
      if (patchedUserAgent && nav !== undefined) delete nav['userAgent'];
    }
  });

  it('E13: a surface renders the substituted capability state and ignores a panel global that answers otherwise', () => {
    const globalLm = globalThis as unknown as { LanguageModel?: unknown };
    const original = globalLm.LanguageModel;
    try {
      globalLm.LanguageModel = {
        availability: async () => 'available',
        create: async () => ({ prompt: async () => 'x', destroy: () => {} }),
      };
      for (const surface of SURFACE_IDS) {
        const prompt = new SubstitutedPrompt('no-prompt-api');
        const prepared = prepare(surface, prompt);
        assertGuidance(prepared.host, 'no-prompt-api');
        expect(requestButtons(prepared.host)).toHaveLength(0);
      }
    } finally {
      globalLm.LanguageModel = original;
    }
  });
});

describe('E14: each surface in its own absence state offers no request and invents nothing', () => {
  it('E14: no captured error, no selected component, no selected path, no slice, no finding and no explained story render no request, no guidance and no answer', () => {
    for (const surface of SURFACE_IDS) {
      const prompt = new SubstitutedPrompt('no-prompt-api');
      const absent = mountAbsent(surface, prompt);
      const host = absent.host;

      expect(guidanceNodes(host)).toHaveLength(0);
      expect(requestButtons(host)).toHaveLength(0);
      expect(answerNodes(host)).toHaveLength(0);
      expect(host.textContent ?? '').not.toContain('the prompt answer');
      expect(prompt.calls).toEqual([]);

      switch (surface) {
        case 'error-explainer':
          expect(
            host.querySelector('[data-testid="empty-state"]'),
          ).not.toBeNull();
          break;
        case 'n1-update-cause':
          expect(
            host.querySelector('[data-testid="empty-reason"]'),
          ).not.toBeNull();
          break;
        case 'n2-signal-provenance':
          expect(host.textContent ?? '').toContain(
            'no components recorded yet',
          );
          break;
        case 'n3-di-doctor':
          expect(
            host.querySelector('[data-testid="path-display"]')?.textContent ??
              '',
          ).toBe('');
          break;
        case 'interop':
          expect(host.textContent ?? '').toContain('no interop findings');
          break;
        case 'stale-view':
          expect(host.textContent ?? '').toContain('no stale-view findings');
          break;
        case 'story-explain':
          expect(renderedLines(host, 'story-explain-line')).toEqual(
            StoryExplainView.storyExplainPanel(ABSENT_ANSWER).lines,
          );
          expect(renderedLines(host, 'prompt-state-line')).toEqual([]);
          break;
      }
    }
  });
});

describe('E15: the guidance is a synchronous function of the capability signal with no new asynchronous path', () => {
  it('E15: a state change moves every surface between guidance and its affordance synchronously, with no timer, queue or prompt call', () => {
    for (const surface of SURFACE_IDS) {
      const prompt = new SubstitutedPrompt('model-downloadable');
      const prepared = prepare(surface, prompt);
      assertGuidance(prepared.host, 'model-downloadable');
      expect(requestButtons(prepared.host)).toHaveLength(0);

      prompt.setCapability('ready');
      prepared.fixture.detectChanges();
      expect(guidanceNodes(prepared.host)).toHaveLength(0);
      expect(requestButtons(prepared.host).length).toBeGreaterThan(0);

      prompt.setCapability('prompt-api-unavailable');
      prepared.fixture.detectChanges();
      assertGuidance(prepared.host, 'prompt-api-unavailable');
      expect(requestButtons(prepared.host)).toHaveLength(0);
      expect(prompt.calls).toEqual([]);
    }
  });

  it('E15: the guidance component and the seven surfaces carry no timer, queue, promise or automatic path; working() still refuses a second session', () => {
    const texts = [
      guidanceComponentSource(),
      errorExplainerSource(),
      interopComponentSource(),
      interopServiceSource(),
      n1Source(),
      n2Source(),
      n3Source(),
      staleViewComponentSource(),
      staleViewServiceSource(),
      storyExplainSource(),
      promptServiceSource(),
    ];
    for (const source of texts) {
      const code = stripComments(source);
      for (const token of [
        'setTimeout',
        'setInterval',
        'queueMicrotask',
        'requestAnimationFrame',
        'new Promise',
      ]) {
        expect(code).not.toContain(token);
      }
    }
    const guidance = stripComments(guidanceComponentSource());
    expect(guidance).not.toContain('await');
    expect(guidance).not.toContain('Promise');
    expect(guidance).toContain('computed');
    const service = stripComments(promptServiceSource());
    expect(service).toContain('readonly working = computed(');
    expect(service).toContain(
      'async readCapability(): Promise<PromptCapabilityState>',
    );
    expect(service).toContain('readPromptCapability(');
  });
});

describe('the source pins and the mutants that prove them', () => {
  const surfaceSources: readonly [string, string][] = [
    ['error-explainer', errorExplainerSource()],
    ['interop.component', interopComponentSource()],
    ['interop.service', interopServiceSource()],
    ['n1-update-cause', n1Source()],
    ['n2-signal-provenance', n2Source()],
    ['n3-di-doctor', n3Source()],
    ['stale-view.component', staleViewComponentSource()],
    ['stale-view.service', staleViewServiceSource()],
    ['story-explain', storyExplainSource()],
  ];

  it('each surface mounts the one guidance component in place of its request affordance while non-ready', () => {
    for (const [id, source] of surfaceSources) {
      if (id.includes('.')) continue;
      const inPlace =
        /@if\s*\(\s*prompt\.capability\(\)\s*===\s*'ready'\s*\)\s*\{[\s\S]*?\}\s*@else\s*\{\s*<app-prompt-capability-guidance\s+\[state\]="prompt\.capability\(\)"\s*\/>\s*\}/;
      expect(inPlace.test(source), `${id} mounts the guidance in place`).toBe(
        true,
      );
    }
  });

  it('a mutant that names a cause, a page global, a record, a reader token or a bare availability line reddens naming the surface and the token', () => {
    const rules: readonly [string, string][] = [
      ['bare availability line', 'Prompt API: {{ prompt.availability() }}'],
      ['wrong cause', 'signal graph destroyed'],
      ['page global', 'navigator.userAgent'],
      ['page global', 'window.location.href'],
      ['CDK platform import', '@angular/cdk/platform'],
      ['record read', 'research/raw/m075-storybook-preview.json'],
    ];
    for (const [id, source] of surfaceSources) {
      if (id.includes('.')) continue;
      for (const [what, token] of rules) {
        const mutated = `${source}\nexport const LEAK = ${JSON.stringify(token)};\n`;
        expect(mutated).not.toBe(source);
        const failure = reddens(
          () => pinNoForeignToken(mutated, id),
          `${what} planted in ${id}`,
        );
        expect(failure.message).toContain(token);
        expect(failure.message).toContain(id);
      }
    }
  });

  it('a mutant that calls the model before the capability guard reddens naming the call and the surface', () => {
    const mutants: readonly [string, string, string][] = [
      [
        'error-explainer',
        errorExplainerSource(),
        'export class ErrorExplainerComponent {',
      ],
      ['n1-update-cause', n1Source(), 'export class N1UpdateCauseComponent {'],
      [
        'n2-signal-provenance',
        n2Source(),
        'export class N2SignalProvenanceComponent {',
      ],
      ['n3-di-doctor', n3Source(), 'export class N3DiDoctorComponent {'],
      [
        'story-explain',
        storyExplainSource(),
        'export class StoryExplainComponent {',
      ],
      [
        'interop.service',
        interopServiceSource(),
        'export class InteropService {',
      ],
      [
        'stale-view.service',
        staleViewServiceSource(),
        'export class StaleViewService {',
      ],
    ];
    for (const [id, source, anchor] of mutants) {
      expect(source).toContain(anchor);
      const mutated = source.replace(
        anchor,
        `${anchor}\n  private readonly leak = this.prompt.explainFacts([]);`,
      );
      expect(mutated).not.toBe(source);
      const failure = reddens(
        () => pinCallsAfterCapability(mutated, id),
        `a model call before the guard in ${id}`,
      );
      expect(failure.message).toContain('explainFacts');
      expect(failure.message).toContain(id);
    }
  });

  it('a mutant that renders an answer when no call was made reddens naming the answer and the surface', () => {
    const mutants: readonly [string, string, string][] = [
      [
        'error-explainer',
        errorExplainerSource(),
        'export class ErrorExplainerComponent {',
      ],
      ['n1-update-cause', n1Source(), 'export class N1UpdateCauseComponent {'],
      [
        'n2-signal-provenance',
        n2Source(),
        'export class N2SignalProvenanceComponent {',
      ],
      ['n3-di-doctor', n3Source(), 'export class N3DiDoctorComponent {'],
      [
        'story-explain',
        storyExplainSource(),
        'export class StoryExplainComponent {',
      ],
      [
        'interop.service',
        interopServiceSource(),
        'export class InteropService {',
      ],
      [
        'stale-view.service',
        staleViewServiceSource(),
        'export class StaleViewService {',
      ],
    ];
    for (const [id, source, anchor] of mutants) {
      expect(source).toContain(anchor);
      const mutated = source.replace(
        anchor,
        `${anchor}\n  private readonly invented = () => this.answer.set('invented answer');`,
      );
      expect(mutated).not.toBe(source);
      const failure = reddens(
        () => pinNoInventedAnswer(mutated, id),
        `an invented answer in ${id}`,
      );
      expect(failure.message).toContain('invented answer');
      expect(failure.message).toContain(id);
    }
  });
});

function reddens(pin: () => void, defect: string): Error {
  let failure: Error | null = null;
  try {
    pin();
  } catch (error) {
    failure = error instanceof Error ? error : new Error(String(error));
  }
  expect(
    failure,
    `"${defect}" passed its pin on the mutant, so the mutation is not caught`,
  ).toBeInstanceOf(Error);
  if (failure === null) throw new Error(`"${defect}" passed its pin`);
  return failure;
}

/** The forbidden tokens no surface may name for the capability. */
const FOREIGN_TOKENS: readonly [string, RegExp][] = [
  [
    'Prompt API: {{ prompt.availability() }}',
    /Prompt API:\s*\{\{\s*prompt\.availability\(\)\s*\}\}/,
  ],
  ['prompt.availability()', /prompt\.availability\(\)/],
  ['availability-reason', /availability-reason/],
  ['signal graph destroyed', /signal graph destroyed/],
  ['data-testid="unavailable"', /data-testid="unavailable"/],
  ['navigator.userAgent', /navigator\.userAgent/],
  ['navigator', /\bnavigator\b/],
  ['window.location.href', /window\./],
  ['document', /\bdocument\./],
  ['@angular/cdk/platform', /@angular\/cdk\/platform/],
  ['research/raw', /research\/raw\/[A-Za-z0-9._/-]+/],
  ['record read', /readFile/],
];

/** The pin: no foreign token decides the capability, naming the surface and the token it found. */
function pinNoForeignToken(source: string, surface: string): void {
  const code = stripComments(source);
  for (const [name, pattern] of FOREIGN_TOKENS) {
    const match = pattern.exec(code);
    if (match !== null) {
      throw new Error(
        `${surface}: the surface names ${name} (${JSON.stringify(match[0])}) — the capability observation is the panel's own service and no page global, record, URL, user agent or wrong cause decides it (E12, E13, N4, N7)`,
      );
    }
  }
}

/** The pin: no model call appears before the readCapability() guard. */
function pinCallsAfterCapability(source: string, surface: string): void {
  const code = stripComments(source);
  const guard = code.indexOf('readCapability(');
  if (guard < 0) {
    throw new Error(
      `${surface}: no readCapability() guard on its request path — the surface must read the capability at the moment of every request`,
    );
  }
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
      if (at < guard) {
        throw new Error(
          `${surface}: the model call ${token} stands before the readCapability() guard — a call may only follow a ready capability (E11, E15, N5)`,
        );
      }
      at = code.indexOf(token, at + token.length);
    }
  }
}

/** The pin: the answer signal is written only inside an ok result branch, never invented. */
function pinNoInventedAnswer(source: string, surface: string): void {
  const code = stripComments(source);
  const setter =
    /(?:this\.)?(?:answer|cachedAnswer|promptAnswerText)\.set\s*\(\s*(?!null\s*\))([^)]*)\)/g;
  let match = setter.exec(code);
  let found = 0;
  while (match !== null) {
    found += 1;
    const value = (match[1] ?? '').trim();
    if (value === '') {
      throw new Error(
        `${surface}: the surface writes its answer with no value`,
      );
    }
    const before = code.slice(Math.max(0, match.index - 300), match.index);
    if (value === 'NO_DIGEST_ENTRY') {
      match = setter.exec(code);
      continue;
    }
    const cacheReuse =
      value.includes('this.cache.get') && /readCapability\(/.test(before);
    if (!/\.ok\s*\)/.test(before) && !cacheReuse) {
      throw new Error(
        `${surface}: the answer is written outside an ok result branch with ${JSON.stringify(value)} — a surface renders no answer it invented (E11, E12, N3)`,
      );
    }
    match = setter.exec(code);
  }
  if (found === 0) {
    throw new Error(
      `${surface}: no answer assignment was found in code, so the invented-answer pin examined nothing`,
    );
  }
}
