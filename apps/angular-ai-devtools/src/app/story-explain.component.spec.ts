/**
 * The story-explain surface's own pins — M077 T003 (INTENT.md SC4, SC5).
 *
 * The surface is the lazy route `story-explain` with its own component
 * `story-explain.component.ts` and the pure view module `src/panel/story-explain-view.ts`. Its
 * sample explanation is the shipped join's own answer (`extension/story-explain.js`) over the
 * recorded M075 fixture index — `research/raw/m075-storybook-preview.json` `fixture.storyIndex` —
 * re-derived here from the join's committed text on every run, beside the T001 record
 * `research/raw/m077-story-explain-inputs.json`. The view renders that answer and every absence
 * verbatim: every line is a label from its own table joined to a value the answer carries, and no
 * sentence, remedy, suggested story, file, template, cause or command is written.
 *
 * The panel-local Prompt API is the panel's own `ExtensionPromptService`, substituted here the way
 * the panel's explainer specs substitute it. Nothing is called on load, render or route entry: one
 * explicit `data-testid="explain"` click calls `explainFacts` once with exactly the short fact
 * list shaped from the explained answer's own fields, renders the answer when one arrives, makes
 * no call and states the capability absence when no `LanguageModel` exists, and offers no request
 * for an absence-state answer.
 *
 * The held-out edges E15 (idempotency) and E17 (purity of the join, the view and the component)
 * are proved here too, each with in-memory mutants reddening by the token they add.
 */
import { computed, signal } from '@angular/core';
import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import {
  ExtensionPromptService,
  type PromptResult,
} from './extension-prompt.service';
import { appRoutes } from './app.routes';
import {
  SAMPLE_EXPLANATION,
  StoryExplainComponent,
  explainFactsOf,
} from './story-explain.component';
import * as StoryExplainView from '../../../../src/panel/story-explain-view';
import type {
  StoryExplainAnswer,
  StoryExplainSurface,
} from '../../../../src/panel/story-explain-view';
import type { PromptCapabilityState } from '../../../../src/panel/prompt-capability';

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

/** The recorded M075 story index fixture, inlined from disk. */
function storybookPreviewText(): string {
  const modules = (import.meta as unknown as GlobSurface).glob(
    '../../../../research/raw/m075-storybook-preview.json',
    { query: '?raw', import: 'default', eager: true },
  );
  return inlinedText(modules, 'research/raw/m075-storybook-preview.json');
}

/** T001's M077 inputs record, inlined from disk. */
function storyExplainInputsText(): string {
  const modules = (import.meta as unknown as GlobSurface).glob(
    '../../../../research/raw/m077-story-explain-inputs.json',
    { query: '?raw', import: 'default', eager: true },
  );
  return inlinedText(modules, 'research/raw/m077-story-explain-inputs.json');
}

/** The committed text of the shipped story-explain join, inlined from disk. */
function joinSource(): string {
  const modules = (import.meta as unknown as GlobSurface).glob(
    '../../../../extension/story-explain.js',
    { query: '?raw', import: 'default', eager: true },
  );
  return inlinedText(modules, 'extension/story-explain.js');
}

/** The committed text of the pure view module, inlined from disk. */
function viewSource(): string {
  const modules = (import.meta as unknown as GlobSurface).glob(
    '../../../../src/panel/story-explain-view.ts',
    { query: '?raw', import: 'default', eager: true },
  );
  return inlinedText(modules, 'src/panel/story-explain-view.ts');
}

/** The committed text of the surface component, inlined from disk. */
function componentSource(): string {
  const modules = (import.meta as unknown as GlobSurface).glob(
    '../../../../apps/angular-ai-devtools/src/app/story-explain.component.ts',
    { query: '?raw', import: 'default', eager: true },
  );
  return inlinedText(
    modules,
    'apps/angular-ai-devtools/src/app/story-explain.component.ts',
  );
}

/** The committed text of the route table, inlined from disk. */
function routesSource(): string {
  const modules = (import.meta as unknown as GlobSurface).glob(
    '../../../../apps/angular-ai-devtools/src/app/app.routes.ts',
    { query: '?raw', import: 'default', eager: true },
  );
  return inlinedText(modules, 'apps/angular-ai-devtools/src/app/app.routes.ts');
}

/** A plain value out of one realm, so two answers compare as data and not as prototypes. */
function plain<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

/** The M075 fixture index entries, as the record carries them. */
function fixtureIndex(): { id: string; title: string }[] {
  const record = JSON.parse(storybookPreviewText()) as {
    fixture: { storyIndex: { id: string; title: string }[] };
  };
  return record.fixture.storyIndex;
}

/**
 * The M075 `index` answer over the recorded fixture index: the story index answer the join is
 * handed for the sample explanation.
 */
function sampleStoryIndexAnswer(): {
  state: 'index';
  stories: { id: string; title: string }[];
} {
  return {
    state: 'index',
    stories: fixtureIndex().map((entry) => ({
      id: entry.id,
      title: entry.title,
    })),
  };
}

interface StoryExplainJoin {
  (storyIndexAnswer: unknown, storyId: unknown): StoryExplainAnswer;
}

/**
 * The join `extension/story-explain.js` publishes, evaluated from its own committed text and read
 * back off the global object of this world. The module is an IIFE with no imports, so running it
 * is the whole of loading it.
 */
function evaluateStoryExplain(): StoryExplainJoin {
  new Function(joinSource())();
  const namespace = globalThis as unknown as {
    angularAiStoryExplain?: unknown;
    storyExplain?: unknown;
  };
  if (typeof namespace.angularAiStoryExplain !== 'function') {
    throw new Error(
      'extension/story-explain.js published no angularAiStoryExplain',
    );
  }
  if (namespace.storyExplain !== namespace.angularAiStoryExplain) {
    throw new Error(
      'extension/story-explain.js did not publish the same join on storyExplain',
    );
  }
  return namespace.angularAiStoryExplain as StoryExplainJoin;
}

/** One line's label and value, when the line is a label from `LABELS`. */
function splitLine(line: string): { label: string; value: string } | null {
  const labels: readonly string[] = Object.values(StoryExplainView.LABELS);
  for (const label of labels) {
    if (line.startsWith(`${label}: `)) {
      return { label, value: line.slice(label.length + 2) };
    }
  }
  return null;
}

/** Every value one join answer carries, as the strings the view may print. */
function answerValues(answer: StoryExplainAnswer): string[] {
  const values: string[] = [answer.state];
  if (answer.story !== null) {
    values.push(
      answer.story.id,
      answer.story.title,
      answer.story.component,
      answer.story.variant,
    );
  }
  if (answer.variants !== null) {
    for (const row of answer.variants) {
      values.push(row.id, row.variant);
    }
  }
  if (typeof answer.variantCount === 'number') {
    values.push(String(answer.variantCount));
  }
  if (typeof answer.argsAbsence === 'string') values.push(answer.argsAbsence);
  if (typeof answer.reason === 'string') values.push(answer.reason);
  return values;
}

/**
 * Every rendered line is a label from the view's own table joined to a value the answer carries,
 * and the state the surface names is the answer's state word. Kept callable with a doctored
 * surface, so a line the answer did not produce reddens naming the line.
 */
function assertSurfaceLines(
  answer: StoryExplainAnswer,
  surface: StoryExplainSurface,
  what: string,
): void {
  expect(surface.state).toBe(answer.state);
  expect(surface.kind).toBe(answer.state);
  expect(surface.text).toBe(surface.lines.join('\n'));
  expect(surface.lines[0]).toBe(`state: ${answer.state}`);
  const values = answerValues(answer);
  for (const line of surface.lines) {
    const split = splitLine(line);
    if (split === null) {
      throw new Error(
        `${what}: every line is a label the view enumerates and a value beside it; it rendered "${line}"`,
      );
    }
    if (split.value.length === 0) {
      throw new Error(
        `${what}: a label with no value behind it is a blank line; it rendered "${line}"`,
      );
    }
    if (!values.includes(split.value)) {
      throw new Error(
        `${what}: "${split.value}" is not a value the answer carries; it rendered "${line}"`,
      );
    }
  }
}

/** The pin the sample explanation is held to, field for field, naming what moved. */
function assertSampleAnswer(
  fact: unknown,
  expected: StoryExplainAnswer,
  what: string,
): void {
  const got = fact as Partial<StoryExplainAnswer> | null | undefined;
  if (got === null || got === undefined || typeof got !== 'object') {
    throw new Error(`${what}: the sample explanation is not an answer object`);
  }
  if (got.state !== expected.state) {
    throw new Error(
      `${what}: state is ${JSON.stringify(got.state)} where the join answered ${JSON.stringify(expected.state)}`,
    );
  }
  const gotStory = got.story as Record<string, unknown> | null | undefined;
  const expectedStory = expected.story;
  if (
    expectedStory === null ||
    gotStory === null ||
    gotStory === undefined ||
    typeof gotStory !== 'object'
  ) {
    throw new Error(
      `${what}: the story fields are ${JSON.stringify(got.story)} where the join answered ${JSON.stringify(expectedStory)}`,
    );
  }
  for (const field of ['id', 'title', 'component', 'variant'] as const) {
    if (gotStory[field] !== expectedStory[field]) {
      throw new Error(
        `${what}: story ${field} is ${JSON.stringify(gotStory[field])} where the join answered ${JSON.stringify(expectedStory[field])}`,
      );
    }
  }
  const gotVariants = got.variants;
  const expectedVariants = expected.variants;
  if (!Array.isArray(gotVariants) || !Array.isArray(expectedVariants)) {
    throw new Error(
      `${what}: the variant rows are ${JSON.stringify(gotVariants)} where the join answered ${JSON.stringify(expectedVariants)}`,
    );
  }
  if (gotVariants.length !== expectedVariants.length) {
    const dropped = expectedVariants
      .filter(
        (row) =>
          !gotVariants.some(
            (candidate) =>
              candidate.id === row.id && candidate.variant === row.variant,
          ),
      )
      .map((row) => `${row.id} (${row.variant})`);
    throw new Error(
      `${what}: the sample explanation carries ${String(gotVariants.length)} variant row(s) where the join answered ${String(expectedVariants.length)}; dropped ${JSON.stringify(dropped)}`,
    );
  }
  for (let index = 0; index < expectedVariants.length; index += 1) {
    const gotRow = gotVariants[index];
    const expectedRow = expectedVariants[index];
    if (
      gotRow === undefined ||
      expectedRow === undefined ||
      gotRow.id !== expectedRow.id ||
      gotRow.variant !== expectedRow.variant
    ) {
      throw new Error(
        `${what}: variant row ${String(index)} is ${JSON.stringify(gotRow)} where the join answered ${JSON.stringify(expectedRow)}`,
      );
    }
  }
  if (got.variantCount !== expected.variantCount) {
    throw new Error(
      `${what}: variant count is ${JSON.stringify(got.variantCount)} where the join answered ${JSON.stringify(expected.variantCount)}`,
    );
  }
  if (got.argsAbsence !== expected.argsAbsence) {
    const replacement = Array.isArray(got.argsAbsence)
      ? 'an empty list'
      : JSON.stringify(got.argsAbsence);
    throw new Error(
      `${what}: args absence is ${replacement} where the join answered ${JSON.stringify(expected.argsAbsence)}`,
    );
  }
  if (JSON.stringify(got.observed) !== JSON.stringify(expected.observed)) {
    throw new Error(
      `${what}: the observed quote is not the two inputs the join was handed`,
    );
  }
}

/** A pin that must redden on a mutant: returns the failure the pin raises on it. */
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
  if (failure === null) {
    throw new Error(`"${defect}" passed its pin on the mutant`);
  }
  return failure;
}

/** The sentence-shaped string literals one source writes, with its comments stripped. */
function sentencesOf(source: string): string[] {
  const code = source
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\/\/[^\n]*/g, '');
  const literals = [...code.matchAll(/(['"])([^'"\n]*)\1/g)].map(
    (match) => match[2] ?? '',
  );
  return literals.filter((literal) => /\s/.test(literal));
}

/** Every string literal in the view's code is one of its own labels or state/absence words. */
function assertViewLiterals(source: string): void {
  if (typeof source !== 'string' || source.trim() === '') {
    throw new Error(
      'the story-explain view: the search space is empty, so the copy scan refuses by name rather than passing over nothing',
    );
  }
  const code = source
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\/\/[^\n]*/g, '');
  if (code.trim() === '') {
    throw new Error(
      'the story-explain view: the search space is empty once comments are stripped, so the copy scan refuses by name',
    );
  }
  const allowed = new Set<string>([
    ...Object.values(StoryExplainView.LABELS),
    ...StoryExplainView.STATES,
    ...StoryExplainView.FIELDS,
    StoryExplainView.NO_VARIANT_IN_ID,
    StoryExplainView.NO_DECLARED_ARGS,
    '',
    '\\n',
    'object',
    'string',
    'number',
  ]);
  const literals = [...code.matchAll(/(['"])([^'"\n]*)\1/g)].map(
    (match) => match[2] ?? '',
  );
  for (const literal of literals) {
    if (!allowed.has(literal)) {
      throw new Error(
        `the story-explain view writes only its own label and state tokens; it writes ${JSON.stringify(literal)}`,
      );
    }
  }
  const templates = [...code.matchAll(/`([^`\n]*)`/g)].map(
    (match) => match[1] ?? '',
  );
  if (templates.length !== 1 || templates[0] !== '${label}: ${value}') {
    throw new Error(
      `the story-explain view writes only its one label/value line template; it writes ${JSON.stringify(templates)}`,
    );
  }
}

/** The pin the view's copy is held to: no sentence-shaped literal anywhere in its code. */
function assertNoSentence(source: string, what: string): void {
  if (typeof source !== 'string' || source.trim() === '') {
    throw new Error(
      `${what}: the search space is empty, so the sentence scan refuses by name rather than passing over nothing`,
    );
  }
  const sentences = sentencesOf(source);
  if (sentences.length > 0) {
    throw new Error(
      `${what} writes no sentence of its own — its whole copy is a label table — and it writes ${JSON.stringify(sentences)}`,
    );
  }
}

/** One forbidden-read rule for a purity scan. */
interface ForbiddenRule {
  readonly pattern: RegExp;
  readonly what: string;
}

/** The join reads only its two inputs: no DOM, page global, URL, clock, network or third record. */
const JOIN_RULES: readonly ForbiddenRule[] = [
  { pattern: /\bdocument\b/, what: 'a DOM read' },
  { pattern: /\bwindow\b/, what: 'a page global read' },
  { pattern: /\bnavigator\b/, what: 'a page global read' },
  { pattern: /\blocalStorage\b/, what: 'a page global read' },
  { pattern: /\bfetch\s*\(/, what: 'a network call' },
  { pattern: /\bXMLHttpRequest\b/, what: 'a network call' },
  { pattern: /\bsendBeacon\b/, what: 'a network call' },
  { pattern: /https?:\/\//, what: 'a URL' },
  { pattern: /\biframe\.html\b/, what: 'a URL pattern' },
  { pattern: /\bindex\.json\b/, what: 'a URL pattern' },
  { pattern: /\bstories\.json\b/, what: 'a URL pattern' },
  { pattern: /\bDate\b/, what: 'a clock read' },
  { pattern: /\bperformance\b/, what: 'a clock read' },
  { pattern: /\bsetTimeout\b/, what: 'a timer' },
  { pattern: /\bsetInterval\b/, what: 'a timer' },
  { pattern: /research\/raw/, what: 'a record read' },
  { pattern: /\breadFile\b/, what: 'a record read' },
  { pattern: /\.json\b/, what: 'a record read' },
];

/** The view reads no page, record or global, and imports nothing at runtime. */
const VIEW_RULES: readonly ForbiddenRule[] = [
  { pattern: /\bwindow\b/, what: 'a page read' },
  { pattern: /\bdocument\b/, what: 'a page read' },
  { pattern: /\bnavigator\b/, what: 'a page read' },
  { pattern: /\blocalStorage\b/, what: 'a page read' },
  { pattern: /\bglobalThis\b/, what: 'a global read' },
  { pattern: /research\/raw/, what: 'a record read' },
  { pattern: /\.json\b/, what: 'a record read' },
  { pattern: /\bfetch\s*\(/, what: 'a network call' },
  { pattern: /\bchrome\./, what: 'an extension global read' },
  { pattern: /\bDate\b/, what: 'a clock read' },
  { pattern: /\bperformance\b/, what: 'a clock read' },
  { pattern: /\bsetTimeout\b/, what: 'a timer' },
];

/** The component reads no page, record or global; its prompt capability is the panel service. */
const COMPONENT_RULES: readonly ForbiddenRule[] = [
  { pattern: /\bwindow\b/, what: 'a page read' },
  { pattern: /\bdocument\b/, what: 'a page read' },
  { pattern: /\bnavigator\b/, what: 'a page read' },
  { pattern: /\blocalStorage\b/, what: 'a page read' },
  { pattern: /\bglobalThis\b/, what: 'a global read' },
  { pattern: /research\/raw/, what: 'a record read' },
  { pattern: /\.json\b/, what: 'a record read' },
  { pattern: /\bfetch\s*\(/, what: 'a network call' },
  { pattern: /\bchrome\./, what: 'an extension global read' },
  { pattern: /\bDate\b/, what: 'a clock read' },
  { pattern: /\bperformance\b/, what: 'a clock read' },
  { pattern: /\bsetTimeout\b/, what: 'a timer' },
];

/**
 * The purity pin: the code (comments stripped) carries none of the forbidden reads, and an empty
 * or comment-only search space is refused by name rather than passing over nothing.
 */
function assertNoReads(
  source: string | undefined,
  rules: readonly ForbiddenRule[],
  path: string,
  surface: string,
): void {
  if (typeof source !== 'string' || source.trim() === '') {
    throw new Error(
      `${surface} (${path}): the search space is empty, so the purity scan refuses by name rather than passing over nothing`,
    );
  }
  const code = source
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\/\/[^\n]*/g, '');
  if (code.trim() === '') {
    throw new Error(
      `${surface} (${path}): the search space is empty once comments are stripped, so the purity scan refuses by name`,
    );
  }
  for (const rule of rules) {
    const found = rule.pattern.exec(code);
    if (found !== null) {
      throw new Error(
        `${surface} (${path}) reads ${rule.what} and its code carries ${JSON.stringify(found[0])} matched by ${String(rule.pattern)}`,
      );
    }
  }
}

/** The view imports nothing at runtime and declares no global CSS. */
function assertViewHasNoImportsOrCss(source: string): void {
  if (typeof source !== 'string' || source.trim() === '') {
    throw new Error(
      'the story-explain view: the search space is empty, so the import scan refuses by name',
    );
  }
  const code = source
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\/\/[^\n]*/g, '');
  if (/^\s*import\b/m.test(code)) {
    throw new Error(
      'the story-explain view imports nothing at runtime, and its code carries an import statement',
    );
  }
  if (/@import\b|<style\b|createGlobalStyle|injectGlobal/.test(code)) {
    throw new Error(
      'the story-explain view declares no global CSS, and its code carries a global style',
    );
  }
}

/** The panel-local Prompt API is called only through the explicit request affordance. */
function assertNoAutomaticPromptCall(source: string): void {
  if (typeof source !== 'string' || source.trim() === '') {
    throw new Error(
      'the story-explain component: the search space is empty, so the call-site scan refuses by name',
    );
  }
  const code = source
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\/\/[^\n]*/g, '');
  const explainFactsCalls = [...code.matchAll(/\.explainFacts\s*\(/g)].length;
  if (explainFactsCalls !== 1) {
    throw new Error(
      `the story-explain component calls explainFacts(...) exactly once, only on the explicit request; it calls it ${String(explainFactsCalls)} time(s)`,
    );
  }
  const checkCalls = [...code.matchAll(/\.readCapability\s*\(/g)].length;
  if (checkCalls !== 1) {
    throw new Error(
      `the story-explain component reads the capability only on the explicit request; it calls readCapability(...) ${String(checkCalls)} time(s)`,
    );
  }
  for (const pattern of [
    /\bngOnInit\b/,
    /\bngAfterViewInit\b/,
    /\bngOnChanges\b/,
    /\bconstructor\s*\(/,
    /\beffect\s*\(/,
  ]) {
    if (pattern.test(code)) {
      throw new Error(
        `the story-explain component calls nothing on load, render or route entry; its code carries ${String(pattern)}`,
      );
    }
  }
  if ([...code.matchAll(/data-testid="explain"/g)].length !== 1) {
    throw new Error(
      'the story-explain component offers one explicit request affordance with data-testid="explain"',
    );
  }
  if (!code.includes('(click)="explain()"')) {
    throw new Error(
      'the story-explain component binds the one request affordance to the explicit click handler',
    );
  }
}

/** The prompt answer is rendered only from the result the explicit request returned. */
function assertNoInventedAnswer(source: string): void {
  if (typeof source !== 'string' || source.trim() === '') {
    throw new Error(
      'the story-explain component: the search space is empty, so the answer scan refuses by name',
    );
  }
  const code = source
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\/\/[^\n]*/g, '');
  const setters = [
    ...code.matchAll(/promptAnswerText\.set\s*\(\s*([\s\S]*?)\)/g),
  ]
    .map((match) => (match[1] ?? '').trim())
    .filter((value) => value !== 'null');
  if (setters.length !== 1) {
    throw new Error(
      `the story-explain component writes the prompt answer in exactly one place; it writes it ${String(setters.length)} time(s): ${JSON.stringify(setters)}`,
    );
  }
  if (setters[0] !== 'result.text') {
    throw new Error(
      `the story-explain component renders no answer it invented; it sets ${JSON.stringify(setters[0])}`,
    );
  }
  if (
    !/if\s*\(\s*result\.ok\s*\)\s*\{\s*this\.promptAnswerText\.set\(result\.text\);/.test(
      code,
    )
  ) {
    throw new Error(
      'the story-explain component renders a prompt answer only inside the result.ok branch',
    );
  }
}

/** The short fact list is exactly the answer's own fields and nothing else. */
function assertFactList(
  facts: readonly string[],
  answer: StoryExplainAnswer,
): void {
  const expected = explainFactsOf(answer);
  if (JSON.stringify([...facts]) !== JSON.stringify(expected)) {
    const extra = facts.filter((fact) => !expected.includes(fact));
    const missing = expected.filter((fact) => !facts.includes(fact));
    throw new Error(
      `the prompt fact list is not the shaped fact list: extra ${JSON.stringify(extra)}, missing ${JSON.stringify(missing)}`,
    );
  }
  const allowedValues = new Set(
    answerValues(answer).filter((value) => value !== answer.state),
  );
  const allowedPrefix =
    /^(story id|story title|component|variant|variant id|variant name|variant count|args absence): ([\s\S]*)$/;
  for (const fact of facts) {
    const match = allowedPrefix.exec(fact);
    if (match === null) {
      throw new Error(
        `the prompt fact list carries a value outside the answer's own fields: ${JSON.stringify(fact)}`,
      );
    }
    const value = match[2] ?? '';
    if (!allowedValues.has(value)) {
      throw new Error(
        `the prompt fact list sends ${JSON.stringify(value)}, a value outside the answer's own fields`,
      );
    }
  }
}

/** A substituted panel prompt service, in the shape the explainer specs substitute it. */
class SubstitutedPrompt {
  readonly calls: { kind: string; facts?: string[] }[] = [];
  readonly status = signal<'ready' | 'unavailable' | 'working'>('ready');
  readonly availability = signal('available');
  readonly capability = signal<PromptCapabilityState>('ready');
  readonly answer = signal<string | null>(null);
  readonly error = signal<string | null>(null);
  readonly ready = computed(() => this.capability() === 'ready');
  readonly working = computed(() => this.status() === 'working');

  private gate: Promise<void> = Promise.resolve();
  private releaseGate: () => void = () => {};

  constructor(
    private readonly mode:
      'available' | 'unavailable' | 'failing' | 'pending' = 'available',
    private readonly text = 'the prompt answer',
  ) {
    if (mode === 'unavailable') {
      this.status.set('unavailable');
      this.capability.set('no-prompt-api');
    }
  }

  hold(): void {
    this.gate = new Promise<void>((resolve) => {
      this.releaseGate = resolve;
    });
  }

  release(): void {
    this.releaseGate();
  }

  async readCapability(): Promise<PromptCapabilityState> {
    this.calls.push({ kind: 'readCapability' });
    if (this.mode === 'unavailable') {
      this.status.set('unavailable');
      this.capability.set('no-prompt-api');
      return 'no-prompt-api';
    }
    this.status.set('ready');
    this.capability.set('ready');
    return 'ready';
  }

  async checkAvailability(): Promise<boolean> {
    this.calls.push({ kind: 'checkAvailability' });
    if (this.mode === 'unavailable') {
      this.status.set('unavailable');
      this.capability.set('no-prompt-api');
      return false;
    }
    this.status.set('ready');
    this.capability.set('ready');
    return true;
  }

  async explainFacts(facts: string[] = []): Promise<PromptResult> {
    this.calls.push({ kind: 'explainFacts', facts: [...facts] });
    if (this.mode === 'unavailable') {
      return { ok: false, error: 'no prompt capability' };
    }
    if (this.mode === 'failing') {
      return { ok: false, error: 'the prompt failed' };
    }
    if (this.mode === 'pending') {
      await this.gate;
    }
    this.answer.set(this.text);
    return { ok: true, text: this.text };
  }
}

/** Mounts the surface with the prompt substituted; the one place a fixture is created. */
function mount(
  prompt: SubstitutedPrompt = new SubstitutedPrompt(),
  answer: StoryExplainAnswer = SAMPLE_EXPLANATION,
): { fixture: ComponentFixture<StoryExplainComponent>; host: HTMLElement } {
  TestBed.resetTestingModule();
  TestBed.configureTestingModule({
    imports: [StoryExplainComponent],
    providers: [{ provide: ExtensionPromptService, useValue: prompt }],
  });
  const fixture = TestBed.createComponent(StoryExplainComponent);
  fixture.componentRef.setInput('answer', answer);
  fixture.detectChanges();
  return { fixture, host: fixture.nativeElement as HTMLElement };
}

/** Lets an explain path's promise settle, then renders what it wrote. */
async function settle(
  fixture: ComponentFixture<StoryExplainComponent>,
): Promise<void> {
  for (let turn = 0; turn < 12; turn += 1) await Promise.resolve();
  fixture.detectChanges();
}

/** The rendered lines of one test id, in document order. */
function renderedLines(host: HTMLElement, testid: string): string[] {
  return Array.from(
    host.querySelectorAll<HTMLElement>(`[data-testid="${testid}"]`),
  ).map((element) => (element.textContent ?? '').trim());
}

/** One paragraph's rendered text, or null when it is not rendered. */
function renderedText(host: HTMLElement, testid: string): string | null {
  const element = host.querySelector<HTMLElement>(`[data-testid="${testid}"]`);
  return element === null ? null : (element.textContent ?? '').trim();
}

/** The one explain button, when the answer offers a request; null otherwise. */
function explainButton(host: HTMLElement): HTMLButtonElement | null {
  const buttons = Array.from(
    host.querySelectorAll<HTMLButtonElement>('button[data-testid="explain"]'),
  );
  if (buttons.length === 0) return null;
  expect(buttons.length).toBe(1);
  return buttons[0] ?? null;
}

describe('the story-explain surface', () => {
  it('E13: the sample explanation is the shipped join’s own answer over the recorded M075 fixture index', () => {
    const join = evaluateStoryExplain();
    const index = fixtureIndex();
    const expected = plain(
      join(sampleStoryIndexAnswer(), 'storybook-fixture--default'),
    );

    // The component's constant is the join's own answer, field for field, key for key.
    expect(plain(SAMPLE_EXPLANATION)).toEqual(expected);
    expect(Object.keys(SAMPLE_EXPLANATION)).toEqual([
      'state',
      'story',
      'variants',
      'variantCount',
      'argsAbsence',
      'reason',
      'observed',
    ]);
    expect(SAMPLE_EXPLANATION.state).toBe('explained');
    expect(SAMPLE_EXPLANATION.story).toEqual({
      id: 'storybook-fixture--default',
      title: 'Storybook Fixture — café <b>bold</b>',
      component: 'storybook-fixture',
      variant: 'default',
    });
    expect(SAMPLE_EXPLANATION.variantCount).toBe(2);
    expect(SAMPLE_EXPLANATION.variants).toEqual([
      { id: 'storybook-fixture--default', variant: 'default' },
      { id: 'storybook-fixture--labeled', variant: 'labeled' },
    ]);
    expect(SAMPLE_EXPLANATION.argsAbsence).toBe('no-declared-args');
    expect(SAMPLE_EXPLANATION.reason).toBeNull();
    expect(SAMPLE_EXPLANATION.observed).toEqual({
      storyIndexAnswer: sampleStoryIndexAnswer(),
      storyId: 'storybook-fixture--default',
    });

    // The sample is over the recorded fixture index, not a copy of it: the three entries the M075
    // record carries are the entries the constant's observed quote carries.
    expect(index.map((entry) => entry.id)).toEqual([
      'storybook-fixture--default',
      'storybook-fixture--labeled',
      'example--default',
    ]);

    // T001's measurement record carries the same three entries and the same derived reading.
    const record = JSON.parse(storyExplainInputsText()) as {
      storyIndex: { entries: { id: string; title: string }[] };
      derived: {
        stories: {
          id: string;
          story: Record<string, string>;
          variants: { id: string; variant: string }[];
          variantCount: number;
          argsAbsence: string;
        }[];
      };
    };
    expect(record.storyIndex.entries.map((entry) => entry.id)).toEqual(
      index.map((entry) => entry.id),
    );
    expect(record.storyIndex.entries.map((entry) => entry.title)).toEqual(
      index.map((entry) => entry.title),
    );
    const measuredSample = record.derived.stories[0];
    expect(measuredSample).toBeDefined();
    if (measuredSample === undefined) {
      throw new Error(
        'the T001 record carries no storybook-fixture--default row',
      );
    }
    expect(SAMPLE_EXPLANATION.story).toEqual(measuredSample.story);
    expect(SAMPLE_EXPLANATION.variants).toEqual(measuredSample.variants);
    expect(SAMPLE_EXPLANATION.variantCount).toBe(measuredSample.variantCount);
    expect(SAMPLE_EXPLANATION.argsAbsence).toBe(measuredSample.argsAbsence);
  });

  it('E13: a mutant dropping a variant row, changing the count or replacing the absence with an empty list reddens naming what it dropped or changed', () => {
    const join = evaluateStoryExplain();
    const expected = plain(
      join(sampleStoryIndexAnswer(), 'storybook-fixture--default'),
    );
    assertSampleAnswer(SAMPLE_EXPLANATION, expected, 'the sample explanation');

    const droppedRow = {
      ...SAMPLE_EXPLANATION,
      variants: SAMPLE_EXPLANATION.variants?.slice(0, 1) ?? null,
    };
    expect(droppedRow.variants).toHaveLength(1);
    const droppedFailure = reddens(
      () =>
        assertSampleAnswer(
          droppedRow,
          expected,
          'a dropped variant row mutant',
        ),
      'a dropped variant row',
    );
    expect(droppedFailure.message).toContain('storybook-fixture--labeled');
    expect(droppedFailure.message).toMatch(/dropped/);

    const changedCount = { ...SAMPLE_EXPLANATION, variantCount: 3 };
    const countFailure = reddens(
      () =>
        assertSampleAnswer(changedCount, expected, 'a changed count mutant'),
      'a changed variant count',
    );
    expect(countFailure.message).toContain('variant count');
    expect(countFailure.message).toContain('2');
    expect(countFailure.message).toContain('3');

    const emptyAbsence = {
      ...SAMPLE_EXPLANATION,
      argsAbsence: [] as unknown as string,
    };
    const absenceFailure = reddens(
      () =>
        assertSampleAnswer(emptyAbsence, expected, 'an empty absence mutant'),
      'an empty list in place of the absence',
    );
    expect(absenceFailure.message).toContain('no-declared-args');
    expect(absenceFailure.message).toContain('an empty list');

    const zeroCount = { ...SAMPLE_EXPLANATION, variantCount: 0 };
    const zeroFailure = reddens(
      () => assertSampleAnswer(zeroCount, expected, 'a zero count mutant'),
      'a count of zero in place of the explanation',
    );
    expect(zeroFailure.message).toContain('variant count');
    expect(zeroFailure.message).toContain('0');
  });

  it('E11, E12: renders every absence verbatim with null fields and no story, variant row or count', () => {
    const join = evaluateStoryExplain();
    const sampleIndex = sampleStoryIndexAnswer();
    const titleOnly = 'Storybook Fixture — café <b>bold</b>';

    const notInIndex: StoryExplainAnswer[] = [
      join({ state: 'index', stories: [] }, 'storybook-fixture--default'),
      join(sampleIndex, undefined),
      join(sampleIndex, 42),
      join(sampleIndex, titleOnly),
      join(sampleIndex, 'STORYBOOK-FIXTURE--DEFAULT'),
      join(sampleIndex, 'other--default'),
    ];
    for (const answer of notInIndex) {
      expect(answer.state).toBe('story-not-in-index');
      expect(answer.reason).toBe('story-not-in-index');
      expect(answer.story).toBeNull();
      expect(answer.variants).toBeNull();
      expect(answer.variantCount).toBeNull();
      expect(answer.argsAbsence).toBeNull();
      const surface = StoryExplainView.storyExplainPanel(answer);
      expect(surface.lines).toEqual([
        'state: story-not-in-index',
        'reason: story-not-in-index',
      ]);
      assertSurfaceLines(answer, surface, 'a story-not-in-index answer');
      expect(
        surface.lines.some((line) =>
          /^(id|title|component|variant|variantCount|argsAbsence): /.test(line),
        ),
      ).toBe(false);
      expect(surface.text).not.toContain('variantCount: 0');
      expect(surface.text).not.toContain('count: 0');
      expect(surface.text).not.toContain(titleOnly);
    }

    const storybookAbsent = join(
      { state: 'storybook-absent' },
      'storybook-fixture--default',
    );
    expect(storybookAbsent.state).toBe('storybook-absent');
    expect(storybookAbsent.reason).toBe('no-storybook-preview-global');
    expect(storybookAbsent.story).toBeNull();
    expect(storybookAbsent.variants).toBeNull();
    expect(storybookAbsent.variantCount).toBeNull();
    expect(storybookAbsent.argsAbsence).toBeNull();
    const absentSurface = StoryExplainView.storyExplainPanel(storybookAbsent);
    expect(absentSurface.lines).toEqual([
      'state: storybook-absent',
      'reason: no-storybook-preview-global',
    ]);
    assertSurfaceLines(
      storybookAbsent,
      absentSurface,
      'a storybook-absent answer',
    );
    expect(absentSurface.text).not.toContain('story-index-unreadable');
    expect(absentSurface.text).not.toContain('story-not-in-index');

    const indexUnreadableOwn = join(
      { state: 'index-unreadable', reason: 'story-index-unreadable' },
      'storybook-fixture--default',
    );
    expect(indexUnreadableOwn.state).toBe('index-unreadable');
    expect(indexUnreadableOwn.reason).toBe('story-index-unreadable');
    expect(indexUnreadableOwn.story).toBeNull();
    expect(indexUnreadableOwn.variants).toBeNull();
    expect(indexUnreadableOwn.variantCount).toBeNull();
    expect(indexUnreadableOwn.argsAbsence).toBeNull();
    const ownSurface = StoryExplainView.storyExplainPanel(indexUnreadableOwn);
    expect(ownSurface.lines).toEqual([
      'state: index-unreadable',
      'reason: story-index-unreadable',
    ]);
    assertSurfaceLines(
      indexUnreadableOwn,
      ownSurface,
      'an index-unreadable answer',
    );
    expect(ownSurface.text).not.toContain('no-storybook-preview-global');

    const notTakenInputs: unknown[] = [
      undefined,
      null,
      {},
      { state: 'other' },
      { state: 'index-unreadable', reason: 'something-else' },
      { state: 'index', stories: [{ id: 'a--b', title: 7 }] },
    ];
    for (const input of notTakenInputs) {
      const answer = join(input, 'storybook-fixture--default');
      expect(answer.state).toBe('index-unreadable');
      expect(answer.reason).toBe('reading-not-taken');
      expect(answer.story).toBeNull();
      expect(answer.variants).toBeNull();
      expect(answer.variantCount).toBeNull();
      expect(answer.argsAbsence).toBeNull();
      const surface = StoryExplainView.storyExplainPanel(answer);
      expect(surface.lines).toEqual([
        'state: index-unreadable',
        'reason: reading-not-taken',
      ]);
      assertSurfaceLines(answer, surface, 'a reading-not-taken answer');
      expect(surface.text).not.toContain('no-storybook-preview-global');
      expect(surface.text).not.toContain('story-index-unreadable');
    }

    // Two entries sharing the requested id explain the first entry and list both among the variants.
    const shared = join(
      {
        state: 'index',
        stories: [
          { id: 'dup--first', title: 'First' },
          { id: 'dup--first', title: 'Second' },
          { id: 'other--default', title: 'Other' },
        ],
      },
      'dup--first',
    );
    expect(shared.state).toBe('explained');
    expect(shared.story?.title).toBe('First');
    expect(shared.variants).toEqual([
      { id: 'dup--first', variant: 'first' },
      { id: 'dup--first', variant: 'first' },
    ]);
    expect(shared.variantCount).toBe(2);
    const sharedSurface = StoryExplainView.storyExplainPanel(shared);
    expect(
      sharedSurface.lines.filter((line) => line === 'id: dup--first'),
    ).toHaveLength(3);
  });

  it('E14: the view renders the explained answer as label/value lines, writes no sentence and ignores extra keys', () => {
    const join = evaluateStoryExplain();
    const sample = plain(
      join(sampleStoryIndexAnswer(), 'storybook-fixture--default'),
    );

    expect(Object.values(StoryExplainView.LABELS)).toEqual([
      'state',
      'id',
      'title',
      'component',
      'variant',
      'variantCount',
      'argsAbsence',
      'reason',
    ]);
    expect([...StoryExplainView.FIELDS]).toEqual([
      'state',
      'story',
      'variants',
      'variantCount',
      'argsAbsence',
      'reason',
    ]);
    expect([...StoryExplainView.STATES]).toEqual([
      'explained',
      'story-not-in-index',
      'storybook-absent',
      'index-unreadable',
      'on-request',
      'no-language-model',
    ]);

    const sampleSurface = StoryExplainView.storyExplainPanel(sample);
    expect(sampleSurface.lines).toEqual([
      'state: explained',
      'id: storybook-fixture--default',
      'title: Storybook Fixture — café <b>bold</b>',
      'component: storybook-fixture',
      'variant: default',
      'id: storybook-fixture--default',
      'variant: default',
      'id: storybook-fixture--labeled',
      'variant: labeled',
      'variantCount: 2',
      'argsAbsence: no-declared-args',
    ]);
    assertSurfaceLines(sample, sampleSurface, 'the explained sample');

    // Every absence surface, every line a label and a carried value.
    const absences = [
      join(sampleStoryIndexAnswer(), 'missing'),
      join({ state: 'storybook-absent' }, 'storybook-fixture--default'),
      join(
        { state: 'index-unreadable', reason: 'story-index-unreadable' },
        'storybook-fixture--default',
      ),
      join(undefined, 'storybook-fixture--default'),
    ];
    for (const answer of absences) {
      assertSurfaceLines(
        answer,
        StoryExplainView.storyExplainPanel(answer),
        `the ${answer.state} answer`,
      );
    }

    // A seventh key smuggled beside the answer renders no line at all.
    const smuggled = {
      ...sample,
      remedy: 'install storybook',
      suggestedStory: 'storybook-fixture--suggested',
      generatedFile: 'src/app/app.stories.ts',
      cause: 'no args in the index',
      template: 'component-template',
      command: 'npx storybook init',
    };
    const smuggledSurface = StoryExplainView.storyExplainPanel(smuggled);
    expect(smuggledSurface.lines).toEqual(sampleSurface.lines);
    expect(smuggledSurface.text).not.toContain('install storybook');
    expect(smuggledSurface.text).not.toContain('src/app/app.stories.ts');

    // No remedy, suggested story, file, template, cause or command in any rendered state.
    const rendered = [sample, ...absences]
      .map((answer) => StoryExplainView.storyExplainPanel(answer).text)
      .join('\n');
    for (const word of [
      'fix',
      'remedy',
      'schematic',
      'suggestion',
      'suggest',
      'suggested',
      'cause',
      'because',
      'should',
      'install',
      'generate',
      'scaffold',
      'template',
      'command',
      'stories',
    ]) {
      expect(new RegExp(`\\b${word}\\b`, 'i').test(rendered)).toBe(false);
    }

    // A value with no story fields renders only the state line: nothing is invented for it.
    expect(
      StoryExplainView.storyExplainPanel({
        state: 'explained',
        story: null,
        variants: null,
        variantCount: null,
        argsAbsence: null,
        reason: null,
        observed: null,
      }).lines,
    ).toEqual(['state: explained']);
    expect(StoryExplainView.storyExplainPanel(undefined).lines).toEqual([
      'state: index-unreadable',
    ]);
    expect(
      StoryExplainView.storyExplainPanel({ state: 'derived' }).lines,
    ).toEqual(['state: derived']);

    // The view's committed text writes no sentence and carries only its own table tokens; its one
    // template is the label/value line.
    const source = viewSource();
    assertNoSentence(source, 'the story-explain view');
    assertViewLiterals(source);
    assertViewHasNoImportsOrCss(source);

    const sentence = 'install storybook to see every story of this component';
    const sentenceMutant = source.replace(
      'export const EXPLAINED = ',
      `export const PANE_NOTE = '${sentence}';\nexport const EXPLAINED = `,
    );
    expect(sentenceMutant).not.toBe(source);
    const sentenceFailure = reddens(
      () => assertNoSentence(sentenceMutant, 'the story-explain view'),
      'a sentence the join did not produce',
    );
    expect(sentenceFailure.message).toContain(sentence);
    expect(sentenceFailure.message).toContain('story-explain view');

    const suggestedFile = 'src/app/app.stories.ts';
    const fileMutant = source.replace(
      'export const EXPLAINED = ',
      `export const SUGGESTED_FILE = '${suggestedFile}';\nexport const EXPLAINED = `,
    );
    expect(fileMutant).not.toBe(source);
    const fileFailure = reddens(
      () => assertViewLiterals(fileMutant),
      'a suggested story file named by the view',
    );
    expect(fileFailure.message).toContain(suggestedFile);
    expect(fileFailure.message).toContain('story-explain view');

    const remedy = 'run the storybook init command to scaffold a story';
    const remedyMutant = source.replace(
      'export const EXPLAINED = ',
      `export const REMEDY = '${remedy}';\nexport const EXPLAINED = `,
    );
    expect(remedyMutant).not.toBe(source);
    const remedyFailure = reddens(
      () => assertNoSentence(remedyMutant, 'the story-explain view'),
      'a remedy the join did not produce',
    );
    expect(remedyFailure.message).toContain(remedy);
  });

  it('E15: running the join twice over the same inputs answers deep-equal values and moves no byte of either input', () => {
    const join = evaluateStoryExplain();
    const storyIndexAnswer = sampleStoryIndexAnswer();
    const inputsBefore = JSON.stringify(storyIndexAnswer);
    const first = plain(join(storyIndexAnswer, 'storybook-fixture--default'));
    const second = plain(join(storyIndexAnswer, 'storybook-fixture--default'));

    expect(second).toEqual(first);
    expect(Object.keys(first).sort()).toEqual([
      'argsAbsence',
      'observed',
      'reason',
      'state',
      'story',
      'variantCount',
      'variants',
    ]);
    expect(first.story).toEqual(second.story);
    expect(first.variants).toEqual(second.variants);
    expect(first.variantCount).toBe(second.variantCount);
    expect(first.argsAbsence).toBe(second.argsAbsence);
    expect(first.reason).toBe(second.reason);
    expect(JSON.stringify(storyIndexAnswer)).toBe(inputsBefore);

    const absenceAnswer = JSON.stringify({ state: 'storybook-absent' });
    const absenceInput = { state: 'storybook-absent' };
    const third = plain(join(absenceInput, 'storybook-fixture--default'));
    const fourth = plain(join(absenceInput, 'storybook-fixture--default'));
    expect(fourth).toEqual(third);
    expect(JSON.stringify(absenceInput)).toBe(absenceAnswer);
  });

  it('E16: the view renders the same answer twice to the same bytes, schedules no timer and latches nothing', () => {
    const join = evaluateStoryExplain();
    const answer = plain(
      join(sampleStoryIndexAnswer(), 'storybook-fixture--default'),
    );
    const before = JSON.stringify(answer);
    const first = StoryExplainView.storyExplainPanel(answer);
    const second = StoryExplainView.storyExplainPanel(answer);
    expect(second.text).toBe(first.text);
    expect(second.lines).toEqual(first.lines);
    expect(JSON.stringify(answer)).toBe(before);

    const code = viewSource()
      .replace(/\/\*[\s\S]*?\*\//g, '')
      .replace(/\/\/[^\n]*/g, '');
    for (const pattern of [
      /\bsetTimeout\b/,
      /\bsetInterval\b/,
      /\bqueueMicrotask\b/,
      /\bPromise\b/,
      /\basync\b/,
      /\bawait\b/,
    ]) {
      expect(pattern.test(code)).toBe(false);
    }
  });

  it('E17: the join, the view and the component read no page, record or global, and redden naming every added token', () => {
    const join = joinSource();
    const view = viewSource();
    const component = componentSource();

    assertNoReads(
      join,
      JOIN_RULES,
      'extension/story-explain.js',
      'the story-explain join',
    );
    assertNoReads(
      view,
      VIEW_RULES,
      'src/panel/story-explain-view.ts',
      'the story-explain view',
    );
    assertNoReads(
      component,
      COMPONENT_RULES,
      'apps/angular-ai-devtools/src/app/story-explain.component.ts',
      'the story-explain component',
    );
    assertViewHasNoImportsOrCss(view);

    // Empty and comment-only search spaces are refused by name rather than passing over nothing.
    for (const empty of ['', '   ', '// only a comment\n']) {
      const failure = reddens(
        () =>
          assertNoReads(
            empty,
            JOIN_RULES,
            'extension/story-explain.js',
            'the story-explain join',
          ),
        'an empty search space',
      );
      expect(failure.message).toContain('empty');
      expect(failure.message).toContain('extension/story-explain.js');
    }

    // Join mutants: a DOM read, a URL pattern, a network call, a clock read and a third record.
    const joinMutants: { line: string; token: RegExp; defect: string }[] = [
      {
        line: "  'use strict';\n  document.querySelectorAll('*');",
        token: /document/,
        defect: 'a DOM read in the join',
      },
      {
        line: "  'use strict';\n  var url = 'iframe.html';",
        token: /iframe/,
        defect: 'a URL pattern in the join',
      },
      {
        line: "  'use strict';\n  fetch('https://example.test/story-explain');",
        token: /fetch|https/,
        defect: 'a network call in the join',
      },
      {
        line: "  'use strict';\n  var now = Date.now();",
        token: /Date/,
        defect: 'a clock read in the join',
      },
      {
        line: "  'use strict';\n  var rec = 'research/raw/m075-storybook-preview.json';",
        token: /research\/raw|\.json/,
        defect: 'a record read in the join',
      },
    ];
    for (const mutant of joinMutants) {
      const changed = join.replace("  'use strict';", mutant.line);
      expect(changed).not.toBe(join);
      const failure = reddens(
        () =>
          assertNoReads(
            changed,
            JOIN_RULES,
            'extension/story-explain.js',
            'the story-explain join',
          ),
        mutant.defect,
      );
      expect(failure.message).toMatch(mutant.token);
      expect(failure.message).toContain('extension/story-explain.js');
    }

    // View mutants: a page read, a global read, a network call and a record read.
    const viewMutants: { line: string; token: RegExp; defect: string }[] = [
      {
        line: 'export const LEAK = window.location.href;',
        token: /window/,
        defect: 'a page read in the view',
      },
      {
        line: 'export const LEAK = document.title;',
        token: /document/,
        defect: 'a DOM read in the view',
      },
      {
        line: 'export const LEAK = globalThis.location;',
        token: /globalThis/,
        defect: 'a global read in the view',
      },
      {
        line: "export const LEAK = fetch('https://example.test/story-explain');",
        token: /fetch|https/,
        defect: 'a network call in the view',
      },
      {
        line: "export const LEAK = 'research/raw/m075-storybook-preview.json';",
        token: /research\/raw|\.json/,
        defect: 'a record read in the view',
      },
    ];
    for (const mutant of viewMutants) {
      const changed = view.replace(
        'export const EXPLAINED = ',
        `${mutant.line}\nexport const EXPLAINED = `,
      );
      expect(changed).not.toBe(view);
      const failure = reddens(
        () =>
          assertNoReads(
            changed,
            VIEW_RULES,
            'src/panel/story-explain-view.ts',
            'the story-explain view',
          ),
        mutant.defect,
      );
      expect(failure.message).toMatch(mutant.token);
      expect(failure.message).toContain('story-explain view');
    }

    // Component mutants: a page read, a global read and a record read.
    const componentMutants: { line: string; token: RegExp; defect: string }[] =
      [
        {
          line: 'export const LEAK = window.location.href;',
          token: /window/,
          defect: 'a page read in the component',
        },
        {
          line: 'export const LEAK = globalThis.location;',
          token: /globalThis/,
          defect: 'a global read in the component',
        },
        {
          line: "export const LEAK = 'research/raw/m075-storybook-preview.json';",
          token: /research\/raw|\.json/,
          defect: 'a record read in the component',
        },
      ];
    for (const mutant of componentMutants) {
      const changed = component.replace(
        'export const SAMPLE_EXPLANATION',
        `${mutant.line}\nexport const SAMPLE_EXPLANATION`,
      );
      expect(changed).not.toBe(component);
      const failure = reddens(
        () =>
          assertNoReads(
            changed,
            COMPONENT_RULES,
            'apps/angular-ai-devtools/src/app/story-explain.component.ts',
            'the story-explain component',
          ),
        mutant.defect,
      );
      expect(failure.message).toMatch(mutant.token);
      expect(failure.message).toContain('story-explain component');
    }
  });

  it('SC4: the route is the tenth written lazy route, sits after image-budget and is no PANEL_SURFACES entry', async () => {
    const route = appRoutes.find(
      (candidate) => candidate.path === 'story-explain',
    );
    expect(route).toBeDefined();
    if (route === undefined || route.loadComponent === undefined) {
      throw new Error('the story-explain route must exist and load lazily');
    }
    expect(route.component).toBeUndefined();
    expect(await route.loadComponent()).toBe(StoryExplainComponent);
    expect(route.data).toBeUndefined();
    expect(
      appRoutes.filter((candidate) => candidate.path === 'story-explain'),
    ).toHaveLength(1);
    expect(
      appRoutes.findIndex((candidate) => candidate.path === 'story-explain'),
    ).toBe(
      appRoutes.findIndex((candidate) => candidate.path === 'image-budget') + 1,
    );
    expect(appRoutes).toHaveLength(52);

    const source = routesSource();
    const surfacesBlock = source.slice(
      source.indexOf('const PANEL_SURFACES = ['),
      source.indexOf('\n];', source.indexOf('const PANEL_SURFACES = [')),
    );
    expect(surfacesBlock).not.toContain("'story-explain'");
    const written = [...source.matchAll(/path: '/g)].length;
    expect(written).toBe(10);
    const storyExplainBlock =
      /\{\s*path: 'story-explain',\s*loadComponent: \(\) =>\s*import\('\.\/story-explain\.component'\)\.then\(\(m\) => m\.StoryExplainComponent\),\s*\},/.exec(
        source,
      );
    expect(storyExplainBlock).not.toBeNull();
    expect(source.indexOf("path: 'story-explain'")).toBeGreaterThan(
      source.indexOf("path: 'image-budget'"),
    );
    expect(source.indexOf("path: 'story-explain'")).toBeLessThan(
      source.indexOf('...PANEL_SURFACES.map('),
    );
  });

  it('SC4/SC5: renders the sample, makes no call on render, calls explainFacts once on the explicit click and renders the answer', async () => {
    const prompt = new SubstitutedPrompt();
    const { fixture, host } = mount(prompt);
    const sampleSurface =
      StoryExplainView.storyExplainPanel(SAMPLE_EXPLANATION);

    // Render: the view's lines, one request affordance, and no prompt call at all.
    expect(renderedLines(host, 'story-explain-line')).toEqual(
      sampleSurface.lines,
    );
    expect(
      host
        .querySelector('[data-testid="story-explain"]')
        ?.getAttribute('data-state'),
    ).toBe('explained');
    expect(explainButton(host)).not.toBeNull();
    expect(renderedText(host, 'prompt-answer')).toBeNull();
    expect(prompt.calls).toEqual([]);

    // Explicit request: one explainFacts call with exactly the shaped fact list.
    const button = explainButton(host);
    if (button === null)
      throw new Error('the sample offers no explain affordance');
    button.click();
    await settle(fixture);
    const explainCalls = prompt.calls.filter(
      (call) => call.kind === 'explainFacts',
    );
    expect(explainCalls).toHaveLength(1);
    expect(explainCalls[0]?.facts).toEqual(explainFactsOf(SAMPLE_EXPLANATION));
    assertFactList(explainCalls[0]?.facts ?? [], SAMPLE_EXPLANATION);
    expect(explainCalls[0]?.facts).toEqual([
      'story id: storybook-fixture--default',
      'story title: Storybook Fixture — café <b>bold</b>',
      'component: storybook-fixture',
      'variant: default',
      'variant id: storybook-fixture--default',
      'variant name: default',
      'variant id: storybook-fixture--labeled',
      'variant name: labeled',
      'variant count: 2',
      'args absence: no-declared-args',
    ]);
    expect(renderedText(host, 'prompt-answer')).toBe('the prompt answer');

    // The fact list carries nothing outside the answer's own fields.
    const extraFacts = [
      ...(explainCalls[0]?.facts ?? []),
      'page url: https://example.test/story-explain',
    ];
    const extraFailure = reddens(
      () => assertFactList(extraFacts, SAMPLE_EXPLANATION),
      'a value outside the fact list',
    );
    expect(extraFailure.message).toContain(
      'page url: https://example.test/story-explain',
    );

    const inventedFacts = [
      'story id: storybook-fixture--default',
      'story title: an invented title',
    ];
    const inventedFailure = reddens(
      () => assertFactList(inventedFacts, SAMPLE_EXPLANATION),
      'a page or record value in the fact list',
    );
    expect(inventedFailure.message).toContain('an invented title');

    // An absence answer shapes no fact at all.
    const absent = {
      state: 'story-not-in-index',
      story: null,
      variants: null,
      variantCount: null,
      argsAbsence: null,
      reason: 'story-not-in-index',
      observed: null,
    } as StoryExplainAnswer;
    expect(explainFactsOf(absent)).toEqual([]);

    // The prompt API is the panel's own service, never the page's LanguageModel.
    const source = componentSource();
    expect(source).toContain('inject(ExtensionPromptService)');
    expect(source).not.toContain('LanguageModel');
    assertNoAutomaticPromptCall(source);

    // Mutant: a call made without an explicit request reddens naming explainFacts.
    const automaticCall = source.replace(
      'export class StoryExplainComponent {',
      'export class StoryExplainComponent {\n  private readonly leak = this.prompt.explainFacts([]);',
    );
    expect(automaticCall).not.toBe(source);
    const automaticFailure = reddens(
      () => assertNoAutomaticPromptCall(automaticCall),
      'a prompt call without an explicit request',
    );
    expect(automaticFailure.message).toContain('explainFacts');
    expect(automaticFailure.message).toContain('explicit request');
  });

  it('SC5: on-request is the rendered request state while the prompt is pending, and the answer replaces it on arrival', async () => {
    const prompt = new SubstitutedPrompt('pending', 'a pending answer');
    prompt.hold();
    const { fixture, host } = mount(prompt);
    expect(prompt.calls).toEqual([]);

    const button = explainButton(host);
    if (button === null)
      throw new Error('the sample offers no explain affordance');
    button.click();
    await Promise.resolve();
    await Promise.resolve();
    fixture.detectChanges();

    expect(renderedLines(host, 'prompt-state-line')).toEqual([
      'state: on-request',
    ]);
    expect(renderedText(host, 'prompt-answer')).toBeNull();
    expect(
      prompt.calls.filter((call) => call.kind === 'explainFacts'),
    ).toHaveLength(1);

    prompt.release();
    await settle(fixture);
    expect(renderedText(host, 'prompt-answer')).toBe('a pending answer');
    expect(renderedLines(host, 'prompt-state-line')).toEqual([]);
  });

  it('E19: with no LanguageModel in the panel the surface makes no call, states no-language-model beside the guidance and invents no answer', async () => {
    const prompt = new SubstitutedPrompt('unavailable');
    const { fixture, host } = mount(prompt);
    expect(prompt.calls).toEqual([]);
    expect(explainButton(host)).toBeNull();
    expect(
      host.querySelectorAll('[data-testid="capability-guidance"]'),
    ).toHaveLength(1);
    expect(renderedText(host, 'capability-guidance-missing')).toBe(
      'This browser exposes no Prompt API object (LanguageModel) to the panel.',
    );
    expect(
      host.querySelectorAll('[data-testid="capability-guidance-row"]').length,
    ).toBeGreaterThan(0);
    expect(renderedLines(host, 'prompt-state-line')).toEqual([
      'state: no-language-model',
    ]);
    expect(renderedText(host, 'prompt-answer')).toBeNull();
    expect(host.textContent ?? '').not.toContain('the prompt answer');

    const component = fixture.componentInstance as unknown as {
      explain(): Promise<void>;
    };
    await component.explain();
    await settle(fixture);
    expect(
      prompt.calls.filter((call) => call.kind === 'readCapability'),
    ).toHaveLength(1);
    expect(
      prompt.calls.filter((call) => call.kind === 'explainFacts'),
    ).toHaveLength(0);
    expect(renderedLines(host, 'prompt-state-line')).toEqual([
      'state: no-language-model',
    ]);
    expect(renderedText(host, 'prompt-answer')).toBeNull();
    expect(host.textContent ?? '').not.toContain('the prompt answer');
    expect(renderedLines(host, 'story-explain-line')).toEqual(
      StoryExplainView.storyExplainPanel(SAMPLE_EXPLANATION).lines,
    );

    const source = componentSource();
    assertNoInventedAnswer(source);
    const fabricated = source.replace(
      'this.requestNotice.set(NO_LANGUAGE_MODEL);',
      "this.requestNotice.set(NO_LANGUAGE_MODEL);\n      this.promptAnswerText.set('invented answer');",
    );
    expect(fabricated).not.toBe(source);
    const fabricatedFailure = reddens(
      () => assertNoInventedAnswer(fabricated),
      'an answer rendered when no call was made',
    );
    expect(fabricatedFailure.message).toContain('invented answer');
  });

  it('E20: an absence-state answer offers no request and makes no call, and a failed result renders no invented answer', async () => {
    const join = evaluateStoryExplain();
    const absences = [
      join(sampleStoryIndexAnswer(), 'missing'),
      join({ state: 'storybook-absent' }, 'storybook-fixture--default'),
      join(
        { state: 'index-unreadable', reason: 'story-index-unreadable' },
        'storybook-fixture--default',
      ),
      join(undefined, 'storybook-fixture--default'),
    ];
    for (const answer of absences) {
      const prompt = new SubstitutedPrompt();
      const { host } = mount(prompt, answer);
      expect(explainButton(host)).toBeNull();
      expect(prompt.calls).toEqual([]);
      expect(renderedText(host, 'prompt-answer')).toBeNull();
      expect(renderedLines(host, 'story-explain-line')).toEqual(
        StoryExplainView.storyExplainPanel(answer).lines,
      );
      const withoutPrompt = new SubstitutedPrompt('unavailable');
      const absent = mount(withoutPrompt, answer);
      expect(explainButton(absent.host)).toBeNull();
      expect(
        absent.host.querySelectorAll('[data-testid="capability-guidance"]'),
      ).toHaveLength(0);
      expect(withoutPrompt.calls).toEqual([]);
      expect(renderedText(absent.host, 'prompt-answer')).toBeNull();
      expect(renderedLines(absent.host, 'prompt-state-line')).toEqual([]);
      expect(renderedLines(absent.host, 'story-explain-line')).toEqual(
        StoryExplainView.storyExplainPanel(answer).lines,
      );
    }

    const failing = new SubstitutedPrompt('failing');
    const { fixture, host } = mount(failing);
    const button = explainButton(host);
    if (button === null)
      throw new Error('the sample offers no explain affordance');
    button.click();
    await settle(fixture);
    expect(
      failing.calls.filter((call) => call.kind === 'explainFacts'),
    ).toHaveLength(1);
    expect(renderedText(host, 'prompt-answer')).toBeNull();
    expect(renderedLines(host, 'prompt-state-line')).toEqual([]);
    expect(host.textContent ?? '').not.toContain('the prompt answer');
  });
});
