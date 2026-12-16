/**
 * `PromptCapabilityGuidanceComponent` — M079 T003 (INTENT SC2, C7; E6-E10).
 *
 * The component is proved by rendering it through `TestBed`, not by reading its source: every
 * guidance state renders its `missing` line and every row's label, step, source and capture date
 * verbatim, in the guide's own order, under the seven test ids; `ready` renders nothing at all;
 * and the internal pages, the flag name and the step text keep their exact code points with no
 * HTML interpretation, trimming or link rewriting.
 *
 * The committed component text is scanned for browser detection, page or host reads, address
 * reads, HTML interpretation, trimming or case folding, the four behaviours the panel-services
 * guard counts, native title attributes and page protocol calls, with comments blanked so a
 * citation in a comment is not a read, and its path is asserted outside the `panel-*.ts`
 * copy-surface glob. In-memory template mutants — rendering the guidance for `ready`, dropping a
 * row's label or source, and case-folding a rendered step — each redden naming the state, row and
 * field they moved.
 */
import { Component, computed, input, type Type } from '@angular/core';
import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import type { PromptCapabilityState } from '../../../../src/panel/prompt-capability';
import {
  GUIDE_STATES,
  PROMPT_CAPABILITY_GUIDE,
  type PromptCapabilityGuideEntry,
} from '../../../../src/panel/prompt-capability-guide';
import { PromptCapabilityGuidanceComponent } from './prompt-capability-guidance.component';

/** The component path the scan is held to, and the glob it must sit outside. */
const COMPONENT_REL =
  'apps/angular-ai-devtools/src/app/prompt-capability-guidance.component.ts';
const PANEL_SURFACE_GLOB =
  /^apps\/angular-ai-devtools\/src\/app\/panel-[a-z0-9-]+(?:\.(?!spec\.|test\.)[a-z]+)?\.ts$/;

/** The vite `import.meta.glob` surface this spec uses, cast rather than declared globally. */
interface GlobSurface {
  glob(
    pattern: string,
    options: { query: '?raw'; import: 'default'; eager: true },
  ): Record<string, unknown>;
}

/** The committed text of the component, inlined from disk. */
function componentSource(): string {
  const modules = (import.meta as unknown as GlobSurface).glob(
    '../../../../apps/angular-ai-devtools/src/app/prompt-capability-guidance.component.ts',
    { query: '?raw', import: 'default', eager: true },
  );
  const entry: unknown = Object.values(modules)[0];
  const text =
    typeof entry === 'string'
      ? entry
      : (entry as { default?: unknown } | undefined)?.default;
  if (typeof text !== 'string' || text.trim() === '') {
    throw new Error(`${COMPONENT_REL} was not inlined above this spec file`);
  }
  return text;
}

/** Mounts a component with the given capability state, if any. */
function renderHost<T>(
  component: Type<T>,
  state?: PromptCapabilityState,
): { fixture: ComponentFixture<T>; host: HTMLElement } {
  TestBed.resetTestingModule();
  TestBed.configureTestingModule({ imports: [component] });
  const fixture = TestBed.createComponent(component);
  if (state !== undefined) {
    fixture.componentRef.setInput('state', state);
  }
  fixture.detectChanges();
  return { fixture, host: fixture.nativeElement as HTMLElement };
}

/** Mounts the shipped guidance component for one state. */
function render(state?: PromptCapabilityState): {
  fixture: ComponentFixture<PromptCapabilityGuidanceComponent>;
  host: HTMLElement;
} {
  return renderHost(PromptCapabilityGuidanceComponent, state);
}

/** The rendered guidance, written with test ids and text so a red message names what it saw. */
function renderedSummary(host: HTMLElement): string {
  const nodes = Array.from(host.querySelectorAll('[data-testid]'));
  if (nodes.length === 0) {
    return `no test-id element and no text beyond ${JSON.stringify((host.textContent ?? '').trim())}`;
  }
  return nodes
    .map(
      (node) =>
        `${String(node.getAttribute('data-testid'))}=${JSON.stringify((node.textContent ?? '').trim())}`,
    )
    .join(', ');
}

type GuidanceState = (typeof GUIDE_STATES)[number];

/** The component state for a guide entry; `ready` has no entry and yields the first for a mutant. */
function guideEntryFor(
  state: PromptCapabilityState,
): PromptCapabilityGuideEntry {
  if (state === 'ready') {
    return PROMPT_CAPABILITY_GUIDE['no-prompt-api'];
  }
  return PROMPT_CAPABILITY_GUIDE[state];
}

/**
 * The exact rendering pin for one guidance state: one guidance element, one missing line, one
 * row per guide row in guide order, and each row's four fields verbatim. A mismatch names the
 * state, the row and the field it moved, beside what the DOM actually rendered.
 */
function assertGuidance(
  host: HTMLElement,
  state: GuidanceState,
  context: string,
): void {
  const expected = PROMPT_CAPABILITY_GUIDE[state];
  const guidanceNodes = Array.from(
    host.querySelectorAll('[data-testid="capability-guidance"]'),
  );
  if (guidanceNodes.length !== 1) {
    throw new Error(
      `${context}: state ${state} rendered ${String(guidanceNodes.length)} capability-guidance element(s) where 1 belongs; rendered ${renderedSummary(host)}`,
    );
  }
  const missingNodes = Array.from(
    host.querySelectorAll('[data-testid="capability-guidance-missing"]'),
  );
  if (missingNodes.length !== 1) {
    throw new Error(
      `${context}: state ${state} rendered ${String(missingNodes.length)} missing line(s) where 1 belongs; rendered ${renderedSummary(host)}`,
    );
  }
  const missing = missingNodes[0]?.textContent ?? '';
  if (missing !== expected.missing) {
    throw new Error(
      `${context}: state ${state} rendered missing ${JSON.stringify(missing)} where ${JSON.stringify(expected.missing)} belongs; rendered ${renderedSummary(host)}`,
    );
  }

  const rows = Array.from(
    host.querySelectorAll('[data-testid="capability-guidance-row"]'),
  );
  if (rows.length !== expected.rows.length) {
    throw new Error(
      `${context}: state ${state} rendered ${String(rows.length)} row(s) where ${String(expected.rows.length)} belong in the guide's own order; rendered ${renderedSummary(host)}`,
    );
  }
  for (let index = 0; index < expected.rows.length; index += 1) {
    const row = rows[index];
    const want = expected.rows[index];
    if (row === undefined || want === undefined) {
      throw new Error(
        `${context}: state ${state} row ${String(index + 1)} is missing from the render; rendered ${renderedSummary(host)}`,
      );
    }
    for (const field of ['label', 'step', 'source', 'captured'] as const) {
      const nodes = Array.from(
        row.querySelectorAll(`[data-testid="capability-guidance-${field}"]`),
      );
      if (nodes.length !== 1) {
        throw new Error(
          `${context}: state ${state} row ${String(index + 1)} (${want.label}) rendered ${String(nodes.length)} ${field} element(s) where 1 belongs; rendered ${renderedSummary(host)}`,
        );
      }
      const rendered = nodes[0]?.textContent ?? '';
      if (rendered !== want[field]) {
        throw new Error(
          `${context}: state ${state} row ${String(index + 1)} (${want.label}) rendered ${field} ${JSON.stringify(rendered)} where ${JSON.stringify(want[field])} belongs; rendered ${renderedSummary(host)}`,
        );
      }
    }
  }
}

/** The absent-rendering pin for `ready`: no element, no test id, no text. */
function assertNoGuidance(host: HTMLElement, context: string): void {
  const nodes = Array.from(host.querySelectorAll('[data-testid]'));
  if (nodes.length !== 0) {
    throw new Error(
      `${context}: expected no guidance for ready, and it rendered ${renderedSummary(host)}`,
    );
  }
  if (host.children.length !== 0) {
    throw new Error(
      `${context}: expected no element for ready, and it rendered ${String(host.children.length)} child element(s) with text ${JSON.stringify((host.textContent ?? '').trim())}`,
    );
  }
  const text = (host.textContent ?? '').trim();
  if (text !== '') {
    throw new Error(
      `${context}: expected no text for ready, and it rendered ${JSON.stringify(text)}`,
    );
  }
}

/** A pin that must redden: returns the failure it raises, and reddens when it raises none. */
function reddens(pin: () => void, defect: string): Error {
  let failure: Error | null = null;
  try {
    pin();
  } catch (error) {
    failure = error instanceof Error ? error : new Error(String(error));
  }
  if (failure === null) {
    throw new Error(
      `"${defect}" passed its pin on the mutant, so the mutation is not caught`,
    );
  }
  return failure;
}

/** A pin that must redden naming every needle in its message. */
function reddensNaming(
  pin: () => void,
  defect: string,
  needles: readonly string[],
): Error {
  const failure = reddens(pin, defect);
  const missing = needles.filter((needle) => !failure.message.includes(needle));
  if (missing.length > 0) {
    throw new Error(
      `"${defect}" reddened, but its message named neither what it rendered nor what moved — missing ${JSON.stringify(missing)} from ${JSON.stringify(failure.message)}`,
    );
  }
  return failure;
}

/** One mutation on an in-memory copy, refused when its anchor moved or matched twice. */
function mutate(
  source: string,
  anchor: string,
  replacement: string,
  what: string,
): string {
  const parts = source.split(anchor);
  if (parts.length !== 2) {
    throw new Error(
      `${what}: the mutation anchor appears ${String(parts.length - 1)} time(s) in ${COMPONENT_REL} where exactly one is expected`,
    );
  }
  return parts.join(replacement);
}

/** Comments blanked to spaces (newlines kept), so a citation in a comment is not a read. */
function stripComments(source: string): string {
  const out: string[] = [];
  let index = 0;
  while (index < source.length) {
    const ch = source[index];
    if (ch === undefined) break;
    const next = source[index + 1];
    if (ch === '/' && next === '/') {
      while (index < source.length && source[index] !== '\n') {
        out.push(' ');
        index += 1;
      }
      continue;
    }
    if (ch === '/' && next === '*') {
      out.push(' ', ' ');
      index += 2;
      while (
        index < source.length &&
        !(source[index] === '*' && source[index + 1] === '/')
      ) {
        out.push(source[index] === '\n' ? '\n' : ' ');
        index += 1;
      }
      if (index < source.length) {
        out.push(' ', ' ');
        index += 2;
      }
      continue;
    }
    if (ch === "'" || ch === '"' || ch === '`') {
      const quote = ch;
      out.push(ch);
      index += 1;
      while (index < source.length) {
        const c = source[index];
        if (c === undefined) break;
        if (c === '\\') {
          out.push(c, source[index + 1] ?? '');
          index += 2;
          continue;
        }
        if (c === quote) {
          out.push(c);
          index += 1;
          break;
        }
        out.push(c);
        index += 1;
      }
      continue;
    }
    out.push(ch);
    index += 1;
  }
  return out.join('');
}

const FORBIDDEN_SOURCE_TOKENS: readonly {
  readonly kind: string;
  readonly pattern: RegExp;
}[] = [
  {
    kind: 'browser detection',
    pattern:
      /\bnavigator\b|\buserAgent\b|\bPlatform\b|@angular\/cdk\/platform\b/,
  },
  {
    kind: 'page or host read',
    pattern:
      /\bdocument\b|\bwindow\b|\bglobalThis\b|\bself\b|\blocation\b|\bhistory\b|\blocalStorage\b|\bsessionStorage\b|\bquerySelector(?:All)?\b|\bgetElementById\b|\bgetElementsBy[A-Za-z]+\b/,
  },
  {
    kind: 'address or network read',
    pattern:
      /https?:\/\/|\bnew\s+URL\b|\bURLSearchParams\b|\bURL\b|\bfetch\s*\(|\bXMLHttpRequest\b|\bsendBeacon\b|\bWebSocket\b/,
  },
  {
    kind: 'HTML interpretation or link rewriting',
    pattern:
      /\[innerHTML\]|\bDomSanitizer\b|\bbypassSecurityTrust\w*\b|\binnerHTML\b|<a\s|\bhref\s*=/,
  },
  {
    kind: 'trimming or case folding',
    pattern:
      /\.trim\s*\(|\.toLowerCase\s*\(|\.toUpperCase\s*\(|\.normalize\s*\(|\.localeCompare\s*\(/,
  },
  {
    kind: 'toast signal',
    pattern:
      /(\w*[Tt]oast\w*)\s*=\s*(?:signal\s*<|signal\(|this\.[\w.]+\.asReadonly\()/,
  },
  {
    kind: 'tooltip directive selector',
    pattern:
      /@Directive\s*\(\s*\{[^}]*\bselector\s*:\s*'\[[^'\]]*[Tt]ooltip[^'\]]*\]'/,
  },
  { kind: 'clipboard write', pattern: /\bwriteText\s*\(/ },
  { kind: 'confirm dialog open', pattern: /\.dialog\.open\s*</ },
  {
    kind: 'native title attribute',
    pattern:
      /<\w[^>]*?(\stitle\s*=\s*["'][^"']*["'])|(\[\s*(?:attr\.)?title\s*\])/,
  },
  {
    kind: 'page protocol call',
    pattern:
      /\b(?:window|globalThis|self)\s*\.\s*(?:confirm|alert|prompt)\s*\(|(?<![\w$.])(?:confirm|alert|prompt)\s*\(/,
  },
];

/** Every forbidden token in one handed source, naming the file, the kind and the token found. */
function scanForbidden(
  path: string,
  source: unknown,
): { examined: string; findings: { kind: string; found: string }[] } {
  if (typeof source !== 'string') {
    throw new Error(
      `${path} was not read: a missing search space is refused by name`,
    );
  }
  const stripped = stripComments(source);
  if (stripped.trim() === '') {
    throw new Error(
      `${path} is empty or comment-only: an empty search space is refused by name`,
    );
  }
  const findings: { kind: string; found: string }[] = [];
  const seen = new Set<string>();
  for (const rule of FORBIDDEN_SOURCE_TOKENS) {
    const flags = rule.pattern.flags.includes('g')
      ? rule.pattern.flags
      : `${rule.pattern.flags}g`;
    for (const match of stripped.matchAll(
      new RegExp(rule.pattern.source, flags),
    )) {
      const key = `${rule.kind}|${match[0]}`;
      if (seen.has(key)) continue;
      seen.add(key);
      findings.push({ kind: rule.kind, found: match[0] });
    }
  }
  return { examined: path, findings };
}

/** The scan's pin: findings are written with what was found and where. */
function assertScanClean(
  report: { examined: string; findings: { kind: string; found: string }[] },
  what: string,
): void {
  if (report.examined === '') {
    throw new Error(`${what}: the scan examined no file`);
  }
  if (report.findings.length > 0) {
    throw new Error(
      report.findings
        .map(
          (finding) =>
            `${report.examined} names ${finding.kind} ${JSON.stringify(finding.found)} in ${what}`,
        )
        .join('\n'),
    );
  }
}

// ------------------------------------------------------------------ the mutants ----

/** A mutant rendering guidance unconditionally, so `ready` still shows the first state's guide. */
@Component({
  selector: 'app-prompt-capability-guidance-ready-mutant',
  template: `
    @if (entry(); as guide) {
      <section data-testid="capability-guidance">
        <p data-testid="capability-guidance-missing">{{ guide.missing }}</p>
        @for (row of guide.rows; track $index) {
          <p data-testid="capability-guidance-row">
            <span data-testid="capability-guidance-label">{{ row.label }}</span>
            <span data-testid="capability-guidance-step">{{ row.step }}</span>
            <span data-testid="capability-guidance-source">{{
              row.source
            }}</span>
            <span data-testid="capability-guidance-captured">{{
              row.captured
            }}</span>
          </p>
        }
      </section>
    }
  `,
})
class ReadyGuidanceMutantComponent {
  readonly state = input<PromptCapabilityState>('ready');
  protected readonly entry = computed(() => guideEntryFor(this.state()));
}

/** A mutant dropping every row's browser label from the render. */
@Component({
  selector: 'app-prompt-capability-guidance-drop-label-mutant',
  template: `
    @if (entry(); as guide) {
      <section data-testid="capability-guidance">
        <p data-testid="capability-guidance-missing">{{ guide.missing }}</p>
        @for (row of guide.rows; track $index) {
          <p data-testid="capability-guidance-row">
            <span data-testid="capability-guidance-step">{{ row.step }}</span>
            <span data-testid="capability-guidance-source">{{
              row.source
            }}</span>
            <span data-testid="capability-guidance-captured">{{
              row.captured
            }}</span>
          </p>
        }
      </section>
    }
  `,
})
class DropLabelMutantComponent {
  readonly state = input<PromptCapabilityState>('no-prompt-api');
  protected readonly entry = computed(() => guideEntryFor(this.state()));
}

/** A mutant dropping every row's source address from the render. */
@Component({
  selector: 'app-prompt-capability-guidance-drop-source-mutant',
  template: `
    @if (entry(); as guide) {
      <section data-testid="capability-guidance">
        <p data-testid="capability-guidance-missing">{{ guide.missing }}</p>
        @for (row of guide.rows; track $index) {
          <p data-testid="capability-guidance-row">
            <span data-testid="capability-guidance-label">{{ row.label }}</span>
            <span data-testid="capability-guidance-step">{{ row.step }}</span>
            <span data-testid="capability-guidance-captured">{{
              row.captured
            }}</span>
          </p>
        }
      </section>
    }
  `,
})
class DropSourceMutantComponent {
  readonly state = input<PromptCapabilityState>('no-prompt-api');
  protected readonly entry = computed(() => guideEntryFor(this.state()));
}

/** A mutant trimming and case-folding every rendered step, moving its code points. */
@Component({
  selector: 'app-prompt-capability-guidance-folded-step-mutant',
  template: `
    @if (entry(); as guide) {
      <section data-testid="capability-guidance">
        <p data-testid="capability-guidance-missing">{{ guide.missing }}</p>
        @for (row of guide.rows; track $index) {
          <p data-testid="capability-guidance-row">
            <span data-testid="capability-guidance-label">{{ row.label }}</span>
            <span data-testid="capability-guidance-step">{{
              row.step.trim().toLowerCase()
            }}</span>
            <span data-testid="capability-guidance-source">{{
              row.source
            }}</span>
            <span data-testid="capability-guidance-captured">{{
              row.captured
            }}</span>
          </p>
        }
      </section>
    }
  `,
})
class FoldedStepMutantComponent {
  readonly state = input<PromptCapabilityState>('no-prompt-api');
  protected readonly entry = computed(() => guideEntryFor(this.state()));
}

// ------------------------------------------------------------------ the tests ----

describe('PromptCapabilityGuidanceComponent', () => {
  for (const state of GUIDE_STATES) {
    it(`renders the missing line and every row of ${state} verbatim in the guide's own order`, () => {
      const { host } = render(state);
      assertGuidance(host, state, 'the shipped guidance component');
    });
  }

  it('renders nothing at all for ready — no guidance element, no test id and no text', () => {
    const { host } = render('ready');
    assertNoGuidance(host, 'the ready state');
    expect(
      host.querySelectorAll('[data-testid="capability-guidance"]'),
    ).toHaveLength(0);
    expect(host.children).toHaveLength(0);
  });

  it('keeps the internal pages, flag name and step text as exact code points, with no HTML interpretation or link rewriting, and keeps the guide order', () => {
    const { host } = render('no-prompt-api');
    const steps = Array.from(
      host.querySelectorAll('[data-testid="capability-guidance-step"]'),
    ).map((node) => node.textContent ?? '');
    const joined = steps.join('\n');

    for (const token of [
      'edge://flags',
      'edge://on-device-internals',
      'Prompt API',
      'Enabled',
      'On-device AI',
      'Settings > Copilot and AI',
    ]) {
      expect(joined.includes(token)).toBe(true);
    }
    const settingsStep = steps.find((step) =>
      step.includes('Settings > Copilot and AI'),
    );
    expect(settingsStep).toBe(
      'Turn on On-device AI under Settings > Copilot and AI for the Prompt API.',
    );

    const stepNodes = Array.from(
      host.querySelectorAll('[data-testid="capability-guidance-step"]'),
    );
    for (const node of stepNodes) {
      expect(node.children).toHaveLength(0);
      expect(node.textContent ?? '').not.toContain('&lt;');
      expect(node.textContent ?? '').not.toContain('&gt;');
      expect(node.textContent ?? '').not.toContain('&amp;');
    }
    const settingsNode = stepNodes.find((node) =>
      (node.textContent ?? '').includes('Settings > Copilot and AI'),
    );
    expect(settingsNode?.innerHTML).toContain('&gt;');
    expect(settingsNode?.textContent).toContain('Settings > Copilot and AI');

    const sources = Array.from(
      host.querySelectorAll('[data-testid="capability-guidance-source"]'),
    );
    expect(sources.map((node) => node.textContent)).toEqual([
      'https://learn.microsoft.com/en-us/microsoft-edge/web-platform/prompt-api',
      'https://learn.microsoft.com/en-us/microsoft-edge/web-platform/prompt-api',
      'https://learn.microsoft.com/en-us/microsoft-edge/web-platform/prompt-api',
    ]);
    expect(host.querySelectorAll('a')).toHaveLength(0);

    const downloadable = render('model-downloadable').host;
    const labels = Array.from(
      downloadable.querySelectorAll(
        '[data-testid="capability-guidance-label"]',
      ),
    ).map((node) => node.textContent);
    expect(labels).toEqual(['Edge', 'Chrome']);
  });

  it('sits outside the panel-*.ts copy-surface glob and its committed source is free of browser detection, page or host reads, address reads, HTML interpretation, trimming, case folding, the four guarded behaviours, native title attributes and page protocol calls', () => {
    expect(PANEL_SURFACE_GLOB.test(COMPONENT_REL)).toBe(false);
    expect(COMPONENT_REL.split('/').pop()?.startsWith('panel-')).toBe(false);
    const report = scanForbidden(COMPONENT_REL, componentSource());
    assertScanClean(report, 'the shipped guidance component');
    expect(report.findings).toEqual([]);
  });

  it('a source mutant adding a browser detection, page read, address read, HTML interpretation, trimming or guarded token reddens naming the token it added', () => {
    const anchor = '@Component({';
    const mutants: readonly {
      readonly what: string;
      readonly line: string;
      readonly needles: readonly string[];
    }[] = [
      {
        what: 'a browser detection read',
        line: 'const probe = navigator.userAgent;',
        needles: ['navigator'],
      },
      {
        what: 'the CDK platform import',
        line: "import { Platform } from '@angular/cdk/platform';",
        needles: ['@angular/cdk/platform'],
      },
      {
        what: 'a page read',
        line: 'const probe = document.body;',
        needles: ['document'],
      },
      {
        what: 'an address read',
        line: "const probe = new URL('https://example.invalid');",
        needles: ['URL'],
      },
      {
        what: 'an HTML interpretation',
        line: 'const probe = [innerHTML];',
        needles: ['innerHTML'],
      },
      {
        what: 'a case fold',
        line: "const probe = 'x'.toLowerCase();",
        needles: ['toLowerCase'],
      },
      {
        what: 'a clipboard write',
        line: 'void writeText(probe);',
        needles: ['writeText'],
      },
      {
        what: 'a native title attribute',
        line: 'const probe = \'<span title="a"></span>\';',
        needles: ['title'],
      },
      {
        what: 'a page protocol call',
        line: "const probe = window.confirm('x');",
        needles: ['window.confirm'],
      },
    ];
    for (const mutant of mutants) {
      const changed = mutate(
        componentSource(),
        anchor,
        `${mutant.line}\n${anchor}`,
        mutant.what,
      );
      reddensNaming(
        () =>
          assertScanClean(scanForbidden(COMPONENT_REL, changed), mutant.what),
        mutant.what,
        [COMPONENT_REL, ...mutant.needles],
      );
    }
    reddensNaming(
      () => scanForbidden(COMPONENT_REL, '// nothing here\n'),
      'a comment-only component source',
      [COMPONENT_REL, 'empty or comment-only'],
    );
  });

  it('a mutant rendering the guidance for ready reddens naming what it rendered', () => {
    const { host } = renderHost(ReadyGuidanceMutantComponent, 'ready');
    reddensNaming(
      () => assertNoGuidance(host, 'state ready'),
      'a mutant rendering guidance for ready',
      ['ready', 'capability-guidance', 'capability-guidance-missing'],
    );
  });

  it('a mutant dropping a row label reddens naming the state, row and label it dropped', () => {
    const { host } = renderHost(DropLabelMutantComponent, 'no-prompt-api');
    reddensNaming(
      () => assertGuidance(host, 'no-prompt-api', 'the drop-label mutant'),
      'a mutant dropping a row label',
      ['no-prompt-api', 'row 1', 'label', 'Edge'],
    );
  });

  it('a mutant dropping a row source reddens naming the state, row and source it dropped', () => {
    const { host } = renderHost(
      DropSourceMutantComponent,
      'model-downloadable',
    );
    reddensNaming(
      () =>
        assertGuidance(host, 'model-downloadable', 'the drop-source mutant'),
      'a mutant dropping a row source',
      ['model-downloadable', 'row 1', 'source'],
    );
  });

  it('a mutant trimming and case-folding a rendered step reddens naming the state, row and step field it moved', () => {
    const { host } = renderHost(FoldedStepMutantComponent, 'no-prompt-api');
    reddensNaming(
      () => assertGuidance(host, 'no-prompt-api', 'the folded-step mutant'),
      'a mutant trimming and case-folding a step',
      ['no-prompt-api', 'row 1', 'step'],
    );
  });
});
