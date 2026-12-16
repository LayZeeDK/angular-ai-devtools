/**
 * M070 T001 — the record of what the six explainer surfaces render today, taken in the one runner
 * that can mount them.
 *
 * This suite exists because two harness facts were unproved at this head. No spec anywhere in
 * `apps/angular-ai-devtools/src` read `fixture.nativeElement.innerHTML`, and no spec under this
 * project's vitest target wrote a file. The recording is only possible if both hold, so both are
 * asserted first — by the first two tests this file declares — and the writer refuses to write a
 * byte until they have. The two facts are the reason this file is a `*.spec.ts` in the app's own
 * project (`@angular/build:unit-test`, vitest, jsdom — `apps/angular-ai-devtools/project.json`)
 * rather than a `scripts/*.test.mjs` suite: those run under bare `node --test`, reach nothing under
 * `apps/`, and cannot mount an Angular component at all.
 *
 * WHY A DRIVE IS NEEDED. Every one of the answer paragraphs sits behind an `@if`, so a pristine
 * mount renders no `data-testid="ai-answer"` node at all — measured, and recorded as a per-surface
 * absence rather than passed over. Each site is therefore reached by driving the surface's own
 * explain path with `ExtensionPromptService` substituted until an answer exists, and the record
 * carries the branch that paragraph stands behind so a reader can see which drive reached it.
 *
 * NINE SITES, NOT SIX. `n1` carries three answer paragraphs — `@if (cachedAnswer())` and its
 * `@else if (prompt.answer())` fallback in the block that carries `data-testid="explain"`, and one
 * more in the block that carries `data-testid="ai-explain"` — and `n2` carries two, the same
 * cached/fallback pair. The other four surfaces carry one each. 3 + 2 + 4 = nine.
 *
 * Default run: a read. It re-mounts and re-drives all nine sites, compares each one's live markup
 * with the record byte for byte once the compiler's content attribute is set aside on both sides, and
 * asserts the record's own bytes did not move during the run.
 *
 * THE ONE EXCLUSION, AND WHY IT IS A PIN RATHER THAN A LOOSENING. M070 T003 renders every answer
 * paragraph through `answer-block.component.ts`, so nine paragraphs compiled by six surfaces are now
 * compiled by one and carry that one component's content attribute. T001 took the record before the
 * move, so its markups carry each surface's own. The comparison therefore sets `_ngcontent-…` aside
 * on both sides — and requires exactly one such attribute on each side, thereby bounding what the
 * exclusion may hide — then demands byte equality of everything else, including the attribute order
 * and the single space either side of the answer that four sites carry. A difference the exclusion
 * does not account for reddens naming the site and the attribute: it is reported, never absorbed.
 *
 * THE HEAD THIS RECORD IS HELD AT, AND WHY THE MARKUPS ARE NOT RE-TAKEN. `capture.head` is T001's
 * landing, and the markups beside it are the pre-move truth taken there. T003 then rendered all nine
 * paragraphs through one component, so a re-capture at this head would stamp the answer block's
 * content attribute into every row and record the rendering the move produced — the comparison the
 * milestone rests on would then prove nothing, because the criterion is that the post-move render
 * equals what was recorded before the move. The record therefore declares its own head held, in its
 * own `capture.reading`, and the pipeline holds it rather than comparing it to the landing head
 * (`lib/capture-check.ts`: a reading matching `held to capture.head rather than HEAD`). The
 * declaration is emitted by the writer below, never typed into the JSON, and the writer earns it: it
 * holds each site's recorded markups and writes only when its own default read — which re-drives all
 * nine sites at this head and sets the compiled content attribute aside on both sides — agrees with
 * the bytes it keeps.
 *
 * The one write, armed by its own flag:
 *
 *   set "M070_CAPTURE=1"&& npx nx run angular-ai-devtools:test --include=**\/explainer-answer-record.spec.ts
 *
 * The writer derives through the recorded capture instant, writes only when a value moved, and
 * refuses a candidate that is not a fixed point of this suite's own default read, so two armed runs
 * leave the file byte-identical and a default run never writes it.
 */
import { computed, signal, type Type } from '@angular/core';
import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { DiDoctorService } from './di-doctor.service';
import { ErrorExplainerComponent } from './error-explainer.component';
import { ExtensionMessageService } from './extension-message.service';
import { ExtensionPromptService } from './extension-prompt.service';
import { InteropComponent } from './interop.component';
import { InteropService } from './interop.service';
import { N1UpdateCauseComponent } from './n1-update-cause.component';
import { UpdateCauseService } from './n1-update-cause.service';
import { N2SignalProvenanceComponent } from './n2-signal-provenance.component';
import { N3DiDoctorComponent } from './n3-di-doctor.component';
import { StaleViewComponent } from './stale-view.component';
import { StaleViewScanService } from './stale-view-scan.service';
import type { RecordedCycle } from './update-cause-chain';

// --------------------------------------------------------------------- paths ----

/**
 * The Node file APIs, reached through a specifier this project's compiler does not resolve.
 * `apps/angular-ai-devtools/tsconfig.spec.json` sets `types: ["vitest/globals"]` and nothing else,
 * so a static `node:fs` import is refused by the build (`TS2591`) even though the runner is Node
 * with a jsdom document. This is what makes the second harness fact provable without widening a
 * tsconfig this task does not own; the arm below reads the environment the same way.
 */
interface NodeFileSystem {
  readonly existsSync: (path: string) => boolean;
  readonly readFileSync: (path: string, encoding: 'utf8') => string;
  readonly writeFileSync: (path: string, data: string) => void;
  readonly unlinkSync: (path: string) => void;
}

const NODE_FS_SPECIFIER = ['node', 'fs'].join(':');

async function nodeFs(): Promise<NodeFileSystem> {
  return (await import(NODE_FS_SPECIFIER)) as NodeFileSystem;
}

/** The repository root, from this file's own location: `apps/angular-ai-devtools/src/app/x.spec.ts`. */
const HERE = import.meta.url
  .replace(/^file:\/{2,3}/, '')
  .replace(/\/[^/]*$/, '');
const ROOT = HERE.split('/').slice(0, -4).join('/');

/** The record this suite writes, and the probe the write harness proves itself with. */
const RECORD_REL = 'research/raw/m070-answer-blocks.json';
const PROBE_REL = 'research/raw/.m070-harness-probe.json';
const RECORDINGS_REL = 'scripts/recordings.json';
const SUITE_REL =
  'apps/angular-ai-devtools/src/app/explainer-answer-record.spec.ts';
const RECORD_PATH = `${ROOT}/${RECORD_REL}`;
const PROBE_PATH = `${ROOT}/${PROBE_REL}`;
const RECORDINGS_PATH = `${ROOT}/${RECORDINGS_REL}`;

/** The probe's own bytes: written, read back, compared and removed on every run. */
const PROBE_TEXT = 'm070 harness probe\n';

/** The record's own shape, named as a literal and checked before anything is compared. */
const SCHEMA = 'm070-answer-blocks/v1';
const MILESTONE = 'M070';
const TASK = 'T001';
const QUESTION =
  'What does each of the nine answer sites of the six explainer surfaces render today — its class, its data-testid, and the exact markup of the paragraph and of the explain affordance that produced it?';

const CAPTURE_ENV = 'M070_CAPTURE';
const ARM = `${CAPTURE_ENV}=1`;
const CHECK_COMMAND =
  'node --test scripts/answer-record-shape.test.mjs && npx nx run angular-ai-devtools:test';
const CAPTURE_COMMAND = `set "${ARM}"&& npx nx run angular-ai-devtools:test --include=**/explainer-answer-record.spec.ts`;

/**
 * The commit this record was captured at: T001's landing. It is an input the brief names rather than a
 * value a reading of the tree settles, and it is deliberately not `HEAD` — the markups recorded here
 * are the pre-move truth, taken before T003 rendered the nine paragraphs through the shared block, so
 * a head derived now would name a tree the record does not describe. Every re-capture states it again
 * from here, so the field says where the record came from rather than where it was last written.
 */
const CAPTURED_HEAD = 'bf17c8ce5f303194f0ce918d9628047c384b3e5a';

/**
 * The record's own statement of how its head is read, written into `capture.reading` by the
 * derivation below. The pipeline reads exactly this sentence — a `capture.reading` matching
 * `held to capture.head rather than HEAD` — and holds the record's head instead of comparing it to
 * the landing head, which is the exemption a record that pins its own tree needs: by its own design
 * its head is not the head that carries it. It is a derived field rather than a note: `pinIsRecord`
 * refuses a record whose reading does not say it, and the armed writer refuses to keep a markup the
 * default read does not agree with, so the sentence is a claim this suite keeps rather than one it
 * asserts about itself.
 */
const HEAD_HELD =
  "the recorded markups are the pre-move truth taken at capture.head and are held to capture.head rather than HEAD: T003 renders all nine answer paragraphs through answer-block.component.ts, so a re-capture at this head would stamp that one component's compiled content attribute into every row and record the rendering the move produced, and the milestone's criterion — that the post-move render equals what was recorded before the move — would prove nothing. The armed writer therefore keeps every byte of every site's recorded markups from the record already on disk, states capture.head from the commit T001 landed at rather than from the tree it writes in, and writes only when its own default read — all nine sites re-driven at this head with one compiled content attribute set aside on both sides — agrees with the bytes it keeps; nothing but the two markups per site is held.";

/** The sentence the pipeline reads out of `capture.reading`, spelled as it spells it. */
const HELD_READING = /held to capture\.head rather than HEAD/i;

/**
 * The arm, read off the process the runner gave us. `process` is not in this project's type set
 * either, so it is read as the global it is rather than imported.
 */
const ENV: Record<string, string | undefined> =
  (globalThis as { process?: { env?: Record<string, string | undefined> } })
    .process?.env ?? {};
const ARMED = String(ENV[CAPTURE_ENV] ?? '').trim() === '1';

/** The test id every answer paragraph carries, and the one answer every site is driven with. */
const ANSWER_TESTID = 'ai-answer';
const ANSWER = 'The answer the record was taken with.';

/** A fixed-width instant, the only shape this record accepts for a time. */
const ISO = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/;

// --------------------------------------------------------------- the subject ----

/**
 * The six surfaces, in the order the panel's route table reaches them. Each one names the file its
 * answer paragraphs are written in — a reader can open it — and the host tag a mounted fixture
 * carries, which is what "the whole surface" means in the drives below.
 */
interface SurfaceSpec {
  readonly surface: string;
  readonly file: string;
  readonly selector: string;
  readonly type: Type<unknown>;
}

const SURFACES: readonly SurfaceSpec[] = [
  {
    surface: 'n1-update-cause',
    file: 'apps/angular-ai-devtools/src/app/n1-update-cause.component.ts',
    selector: 'app-n1-update-cause',
    type: N1UpdateCauseComponent,
  },
  {
    surface: 'n2-signal-provenance',
    file: 'apps/angular-ai-devtools/src/app/n2-signal-provenance.component.ts',
    selector: 'app-n2-signal-provenance',
    type: N2SignalProvenanceComponent,
  },
  {
    surface: 'n3-di-doctor',
    file: 'apps/angular-ai-devtools/src/app/n3-di-doctor.component.ts',
    selector: 'app-n3-di-doctor',
    type: N3DiDoctorComponent,
  },
  {
    surface: 'error-explainer',
    file: 'apps/angular-ai-devtools/src/app/error-explainer.component.ts',
    selector: 'app-error-explainer',
    type: ErrorExplainerComponent,
  },
  {
    surface: 'interop',
    file: 'apps/angular-ai-devtools/src/app/interop.component.ts',
    selector: 'app-interop',
    type: InteropComponent,
  },
  {
    surface: 'stale-view',
    file: 'apps/angular-ai-devtools/src/app/stale-view.component.ts',
    selector: 'app-stale-view',
    type: StaleViewComponent,
  },
];

/** Where a site's own paragraph stands: inside the block an affordance belongs to, or the surface. */
type Scope = 'block' | 'surface';

/** One answer site: the affordance that produces it, where it stands, and how it is reached. */
interface SiteSpec {
  readonly site: string;
  readonly surface: string;
  readonly affordance: string;
  readonly scope: Scope;
  readonly takenAt: string;
  readonly driven: string;
  readonly drive: () => Promise<Drove>;
}

/** A mounted surface in the state one drive reached: everything a site is read out of. */
interface Drove {
  readonly host: HTMLElement;
  readonly fixture: ComponentFixture<unknown>;
}

// --------------------------------------------------------- the substitution ----

/**
 * `ExtensionPromptService`, substituted. The real service answers only behind a `LanguageModel` this
 * runner does not have (`checkAvailability` sets `unavailable` and every explain path returns
 * early), so a pristine fixture cannot reach an answer paragraph at all. This stand-in keeps the
 * service's own member names and real signals — the answer it writes is what the surfaces read —
 * and every member the six surfaces and their services call is here.
 */
class SubstitutedPrompt {
  readonly status = signal('ready');
  readonly availability = signal('available');
  readonly capability = signal('ready');
  readonly answer = signal<string | null>(null);
  readonly error = signal<string | null>(null);
  readonly ready = computed(() => this.status() === 'ready');
  readonly working = computed(() => this.status() === 'working');

  async checkAvailability(): Promise<boolean> {
    this.status.set('ready');
    return true;
  }

  async readCapability(): Promise<string> {
    this.capability.set('ready');
    return 'ready';
  }

  /** The one place the answer is written, so a drive cannot pass by writing it another way. */
  private say(text: string): { ok: true; text: string } {
    this.answer.set(text);
    return { ok: true, text };
  }

  async explain(): Promise<{ ok: true; text: string }> {
    return this.say(ANSWER);
  }

  async explainFacts(): Promise<{ ok: true; text: string }> {
    return this.say(ANSWER);
  }
}

// ---------------------------------------------------------------- mounting ----

/** The surface mounted with the prompt substituted; the one place a fixture is created. */
function mount(
  type: Type<unknown>,
  prompt: SubstitutedPrompt = new SubstitutedPrompt(),
): Drove {
  TestBed.resetTestingModule();
  TestBed.configureTestingModule({
    imports: [type],
    providers: [{ provide: ExtensionPromptService, useValue: prompt }],
  });
  const fixture = TestBed.createComponent(type);
  fixture.detectChanges();
  return {
    host: fixture.nativeElement as HTMLElement,
    fixture: fixture as ComponentFixture<unknown>,
  };
}

/** Lets an explain path's promise settle, then renders what it wrote. */
async function settle(fixture: ComponentFixture<unknown>): Promise<void> {
  for (let turn = 0; turn < 12; turn += 1) await Promise.resolve();
  fixture.detectChanges();
}

/** The surface's picker set to a value and rendered, the way a user selects a component. */
function pick(drove: Drove, value: string): void {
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

/** Every answer paragraph the whole surface rendered, in document order. */
function answerParagraphs(host: HTMLElement): readonly HTMLElement[] {
  return Array.from(
    host.querySelectorAll<HTMLElement>(`[data-testid="${ANSWER_TESTID}"]`),
  );
}

/** The one button carrying a test id in the surface, asserted clickable before it is clicked. */
function buttonIn(host: HTMLElement, testid: string): HTMLButtonElement {
  const found = Array.from(
    host.querySelectorAll<HTMLButtonElement>(`button[data-testid="${testid}"]`),
  );
  const [button] = found;
  if (button === undefined || found.length !== 1) {
    throw new Error(
      `the surface rendered ${String(found.length)} button(s) with data-testid="${testid}", and the record names the one a user clicks`,
    );
  }
  if (button.disabled) {
    throw new Error(
      `data-testid="${testid}" is disabled in the state the drive reached, so it is not the affordance the site is recorded behind`,
    );
  }
  return button;
}

// ------------------------------------------------------------------ the cycle ----

/**
 * One recorded change-detection cycle, the product state a `n1` or `n2` drive selects a component
 * out of. Fresh per mount: a cycle recorded into one fixture must not be read back by the next.
 */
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

/** `n1` or `n2`, mounted with one recorded cycle and its picker set to that cycle's component. */
function mountedWithCycle(type: Type<unknown>): Drove {
  const drove = mount(type);
  TestBed.inject(UpdateCauseService).recordCycle(cycle());
  drove.fixture.detectChanges();
  pick(drove, 'AppCounter');
  return drove;
}

/** The DI path `n3` is driven with: two injectors, one of which declares a provider. */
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

// ---------------------------------------------------------------- the drives ----

/**
 * Three answer paragraphs stand in `n1`, and they are reached by two drives: the surface's own
 * `explain()` caches an answer (`cachedAnswer()`), while the `ai-explain` affordance calls
 * `explain(version)`, which writes the prompt's answer signal. The explain block reads the cached
 * answer first and falls back to that signal; the `ai-explain` block reads the signal only.
 */
async function driveN1Cached(): Promise<Drove> {
  const drove = mountedWithCycle(N1UpdateCauseComponent);
  buttonIn(drove.host, 'explain').click();
  await settle(drove.fixture);
  return drove;
}

async function driveN1Version(): Promise<Drove> {
  const drove = mountedWithCycle(N1UpdateCauseComponent);
  buttonIn(drove.host, 'ai-explain').click();
  await settle(drove.fixture);
  return drove;
}

async function driveN2Cached(): Promise<Drove> {
  const drove = mountedWithCycle(N2SignalProvenanceComponent);
  buttonIn(drove.host, 'explain').click();
  await settle(drove.fixture);
  return drove;
}

/**
 * `n2`'s fallback branch is reached by the one lever research measured for it: the prompt's own
 * `answer` signal, which `ExtensionPromptService` publishes writable and which this branch reads
 * when the surface has cached nothing.
 */
async function driveN2Fallback(): Promise<Drove> {
  const drove = mountedWithCycle(N2SignalProvenanceComponent);
  const prompt = TestBed.inject(
    ExtensionPromptService,
  ) as unknown as SubstitutedPrompt;
  prompt.answer.set(ANSWER);
  drove.fixture.detectChanges();
  return drove;
}

async function driveN3(): Promise<Drove> {
  const drove = mount(N3DiDoctorComponent);
  TestBed.inject(DiDoctorService).availablePaths.set([diPath() as never]);
  drove.fixture.detectChanges();
  pick(drove, 'CartComponent');
  buttonIn(drove.host, 'explain').click();
  await settle(drove.fixture);
  return drove;
}

async function driveErrorExplainer(): Promise<Drove> {
  const drove = mount(ErrorExplainerComponent);
  TestBed.inject(ExtensionMessageService).capturedErrors.set([
    {
      code: 'NG0100',
      message: 'expression changed after it was checked',
      component: 'CartComponent',
      timestamp: 1,
    },
  ]);
  drove.fixture.detectChanges();
  buttonIn(drove.host, 'explain').click();
  await settle(drove.fixture);
  return drove;
}

async function driveInterop(): Promise<Drove> {
  const drove = mount(InteropComponent);
  drove.fixture.debugElement.injector.get(InteropService).processGraph({
    nodes: [{ id: 'node-1', label: 'toSignal.source' }],
    edges: [],
  });
  drove.fixture.detectChanges();
  buttonIn(drove.host, 'explain').click();
  await settle(drove.fixture);
  return drove;
}

async function driveStaleView(): Promise<Drove> {
  const drove = mount(StaleViewComponent);
  TestBed.inject(StaleViewScanService).findings.set([
    {
      nodeLabel: 'cart',
      field: 'total',
      component: 'CartComponent',
      pattern: 'direct write in subscribe callback',
    },
  ]);
  drove.fixture.detectChanges();
  buttonIn(drove.host, 'explain').click();
  await settle(drove.fixture);
  return drove;
}

// ----------------------------------------------------------------- the sites ----

/**
 * The nine sites, each with the drive that reaches it and the branch it stands behind. A site is
 * named `<surface>#<affordance>#<what the paragraph reads>`, so two sites of one block are two rows
 * and a reader can tell which of them a sentence is about.
 */
const SITES: readonly SiteSpec[] = [
  {
    site: 'n1-update-cause#explain#cached-answer',
    surface: 'n1-update-cause',
    affordance: 'explain',
    scope: 'block',
    takenAt:
      'the paragraph behind @if (cachedAnswer()) in the block that carries data-testid="explain"',
    driven:
      'the component picker set to AppCounter and data-testid="explain" clicked, so the surface cached the substituted answer in cachedAnswer()',
    drive: driveN1Cached,
  },
  {
    site: 'n1-update-cause#explain#prompt-answer',
    surface: 'n1-update-cause',
    affordance: 'explain',
    scope: 'block',
    takenAt:
      'the paragraph behind @else if (prompt.answer()) in the block that carries data-testid="explain", the fallback the cached answer shadows',
    driven:
      'the component picker set to AppCounter and data-testid="ai-explain" clicked, whose explain(version) writes the prompt answer this branch reads while nothing is cached',
    drive: driveN1Version,
  },
  {
    site: 'n1-update-cause#ai-explain#prompt-answer',
    surface: 'n1-update-cause',
    affordance: 'ai-explain',
    scope: 'block',
    takenAt:
      'the paragraph behind @if (prompt.answer()) in the block that carries data-testid="ai-explain"',
    driven:
      'the component picker set to AppCounter and data-testid="ai-explain" clicked, so the block outside the picker renders the prompt answer',
    drive: driveN1Version,
  },
  {
    site: 'n2-signal-provenance#explain#cached-answer',
    surface: 'n2-signal-provenance',
    affordance: 'explain',
    scope: 'block',
    takenAt:
      'the paragraph behind @if (cachedAnswer()) in the block that carries data-testid="explain"',
    driven:
      'the component picker set to AppCounter and data-testid="explain" clicked, so the surface cached the substituted answer in cachedAnswer()',
    drive: driveN2Cached,
  },
  {
    site: 'n2-signal-provenance#explain#prompt-answer',
    surface: 'n2-signal-provenance',
    affordance: 'explain',
    scope: 'block',
    takenAt:
      'the paragraph behind @else if (prompt.answer()) in the block that carries data-testid="explain", the fallback the cached answer shadows',
    driven:
      'the component picker set to AppCounter and the substituted prompt answer signal written, which is what this branch reads when the surface has cached nothing',
    drive: driveN2Fallback,
  },
  {
    site: 'n3-di-doctor#explain#answer',
    surface: 'n3-di-doctor',
    affordance: 'explain',
    scope: 'surface',
    takenAt:
      'the paragraph behind @if (answer()) beside the surface\'s one data-testid="explain"',
    driven:
      'a DI resolution path selected through the surface\'s picker and data-testid="explain" clicked, so its explain() wrote the substituted answer',
    drive: driveN3,
  },
  {
    site: 'error-explainer#explain#answer',
    surface: 'error-explainer',
    affordance: 'explain',
    scope: 'surface',
    takenAt:
      'the paragraph behind @if (answer()) inside the block a captured error renders',
    driven:
      'one captured error carrying a code the shipped digest knows set on the message service, and the error\'s data-testid="explain" clicked',
    drive: driveErrorExplainer,
  },
  {
    site: 'interop#explain#answer',
    surface: 'interop',
    affordance: 'explain',
    scope: 'surface',
    takenAt:
      "the paragraph behind @if (svc.answer()) after the surface's slices",
    driven:
      'one interop slice handed to the service and the slice\'s data-testid="explain" clicked, so the service wrote the substituted answer',
    drive: driveInterop,
  },
  {
    site: 'stale-view#explain#answer',
    surface: 'stale-view',
    affordance: 'explain',
    scope: 'surface',
    takenAt:
      "the paragraph behind @if (svc.answer()) after the surface's findings",
    driven:
      'one stale-view finding set on the scan service and the finding\'s data-testid="explain" clicked, so the service wrote the substituted answer',
    drive: driveStaleView,
  },
];

// ------------------------------------------------------------------- reading ----

interface AffordanceRow {
  readonly testid: string;
  readonly markup: string;
}

interface AnswerRow {
  readonly testid: string;
  readonly class: string | null;
  readonly markup: string;
}

interface SiteRow {
  readonly site: string;
  readonly surface: string;
  readonly affordance: AffordanceRow;
  readonly answer: AnswerRow;
  readonly takenAt: string;
  readonly driven: string;
  readonly answerNodesInSurface: number;
}

interface PristineRow {
  readonly read: false;
  readonly searched: { readonly selector: string; readonly within: string };
  readonly found: number;
  readonly reason: string;
}

interface SurfaceRow {
  readonly surface: string;
  readonly file: string;
  readonly selector: string;
  readonly sites: readonly string[];
  readonly pristine: PristineRow;
}

interface Counts {
  readonly surfaces: number;
  readonly sites: number;
  readonly classedSites: number;
  readonly unclassedSites: number;
  readonly sitesByAffordance: Readonly<Record<string, number>>;
  readonly pristineAnswerParagraphs: number;
}

interface AnswerRecord {
  readonly schema: string;
  readonly milestone: string;
  readonly task: string;
  readonly question: string;
  readonly capture: {
    readonly capturedAt: string;
    readonly command: string;
    readonly check: string;
    readonly records: string;
    readonly head: string;
    readonly writes: string;
    readonly armedBy: string;
    readonly note: string;
    readonly reading: string;
  };
  readonly harness: {
    readonly markupRead: {
      readonly read: true;
      readonly expression: string;
      readonly surface: string;
      readonly contained: string;
      readonly note: string;
    };
    readonly fileWritten: {
      readonly read: true;
      readonly path: string;
      readonly bytes: string;
      readonly readBack: string;
      readonly removed: true;
      readonly note: string;
    };
    readonly order: string;
  };
  readonly drive: {
    readonly answer: string;
    readonly substitute: string;
    readonly note: string;
  };
  readonly sources: readonly {
    readonly path: string;
    readonly contributes: string;
  }[];
  readonly surfaces: readonly SurfaceRow[];
  readonly sites: readonly SiteRow[];
  readonly counts: Counts;
  readonly statement: string;
}

/** The paragraph this site's own scope holds, asserted to be exactly one and to be a paragraph. */
function answerIn(scope: HTMLElement, spec: SiteSpec): HTMLElement {
  const nodes = Array.from(
    scope.querySelectorAll<HTMLElement>(`[data-testid="${ANSWER_TESTID}"]`),
  );
  const [node] = nodes;
  if (node === undefined || nodes.length !== 1) {
    const where =
      spec.scope === 'block'
        ? `the block carrying data-testid="${spec.affordance}"`
        : 'the whole surface';
    throw new Error(
      `site ${spec.site}: the drive rendered ${String(nodes.length)} answer paragraph(s) where this site's own stands (${where}), and exactly one is what the record names${nodes.length === 0 ? ' — the paragraph sits behind an @if this drive did not reach' : ''}`,
    );
  }
  if (node.tagName.toLowerCase() !== 'p') {
    throw new Error(
      `site ${spec.site}: the answer node is a <${node.tagName.toLowerCase()}>, and every site this milestone touches is a paragraph`,
    );
  }
  return node;
}

/** One site, driven and read: the affordance that produced it and the paragraph it rendered. */
async function readSite(spec: SiteSpec): Promise<SiteRow> {
  const drove = await spec.drive();
  const affordance = buttonIn(drove.host, spec.affordance);
  const scope =
    spec.scope === 'block'
      ? (affordance.parentElement ?? drove.host)
      : drove.host;
  const node = answerIn(scope, spec);
  return {
    site: spec.site,
    surface: spec.surface,
    affordance: { testid: spec.affordance, markup: affordance.outerHTML },
    answer: {
      testid: ANSWER_TESTID,
      class: node.getAttribute('class'),
      markup: node.outerHTML,
    },
    takenAt: spec.takenAt,
    driven: spec.driven,
    answerNodesInSurface: answerParagraphs(drove.host).length,
  };
}

/**
 * The absence a pristine mount records: the surface mounted, nothing driven, and the paragraph this
 * surface owes its answer to is nowhere in it. A surface that rendered one anyway is refused here
 * rather than recorded as an absence it does not have.
 */
function pristineOf(spec: SurfaceSpec): PristineRow {
  const drove = mount(spec.type);
  const found = answerParagraphs(drove.host).length;
  if (found !== 0) {
    throw new Error(
      `${spec.surface}: a pristine mount rendered ${String(found)} answer paragraph(s), so its answer is not behind an @if and this record's absence row would be false`,
    );
  }
  return {
    read: false,
    searched: {
      selector: `[data-testid="${ANSWER_TESTID}"]`,
      within: `${spec.selector} mounted with nothing driven`,
    },
    found,
    reason: `${spec.surface}: no ${ANSWER_TESTID} paragraph is rendered until the surface's own explain affordance makes an answer non-empty, so the pristine mount is recorded as the absence of what was searched rather than as a site with no markup`,
  };
}

/** Every key each row carries, so a key added to the shape is refused until it is re-derived. */
const SITE_KEYS = [
  'affordance',
  'answer',
  'answerNodesInSurface',
  'driven',
  'site',
  'surface',
  'takenAt',
].sort();
const SURFACE_KEYS = [
  'file',
  'pristine',
  'selector',
  'sites',
  'surface',
].sort();
const COUNT_KEYS = [
  'classedSites',
  'pristineAnswerParagraphs',
  'sites',
  'sitesByAffordance',
  'surfaces',
  'unclassedSites',
].sort();

function counted(
  sites: readonly SiteRow[],
  surfaces: readonly SurfaceRow[],
): Counts {
  const byAffordance: Record<string, number> = {};
  const testids = [
    ...new Set(sites.map((site) => site.affordance.testid)),
  ].sort();
  for (const testid of testids) {
    byAffordance[testid] = sites.filter(
      (site) => site.affordance.testid === testid,
    ).length;
  }
  return {
    surfaces: surfaces.length,
    sites: sites.length,
    classedSites: sites.filter((site) => site.answer.class !== null).length,
    unclassedSites: sites.filter((site) => site.answer.class === null).length,
    sitesByAffordance: byAffordance,
    pristineAnswerParagraphs: surfaces.reduce(
      (total, surface) => total + surface.pristine.found,
      0,
    ),
  };
}

/** The record as this head renders it, through the instant the recorded document carries. */
async function derive(capturedAt: string): Promise<AnswerRecord> {
  if (!ISO.test(capturedAt)) {
    throw new Error(
      `the record's capture instant must be a fixed-width ISO instant, and it is ${JSON.stringify(capturedAt)}`,
    );
  }
  const sites: SiteRow[] = [];
  for (const spec of SITES) sites.push(await readSite(spec));
  const surfaces: SurfaceRow[] = [];
  for (const spec of SURFACES) {
    surfaces.push({
      surface: spec.surface,
      file: spec.file,
      selector: spec.selector,
      sites: SITES.filter((site) => site.surface === spec.surface).map(
        (site) => site.site,
      ),
      pristine: pristineOf(spec),
    });
  }
  const counts = counted(sites, surfaces);
  return {
    schema: SCHEMA,
    milestone: MILESTONE,
    task: TASK,
    question: QUESTION,
    capture: {
      capturedAt,
      command: CAPTURE_COMMAND,
      check: CHECK_COMMAND,
      records: RECORD_REL,
      head: CAPTURED_HEAD,
      writes:
        'one: the armed spec re-derives this record from the six surfaces it mounts and re-drives, and writes it only when a value moved, after refusing a candidate that is not a fixed point of its own default read',
      armedBy: ARM,
      note: 'the instant this record was first written; every re-capture derives through it, so the record moves for no clock — nothing else here is a time, and a markup is read from the DOM the drive rendered',
      reading: HEAD_HELD,
    },
    harness: {
      markupRead: {
        read: true,
        expression: 'fixture.nativeElement.innerHTML',
        surface: 'n3-di-doctor',
        contained: ANSWER,
        note: 'no spec under apps/angular-ai-devtools/src read fixture.nativeElement.innerHTML before this one; the read is taken on a mounted surface driven to an answer, and the answer it carried is the substring recorded here',
      },
      fileWritten: {
        read: true,
        path: PROBE_REL,
        bytes: PROBE_TEXT,
        readBack: PROBE_TEXT,
        removed: true,
        note: 'the specifier this project can compile is spelled out in this suite, because node:fs cannot be imported statically under its types setting; the probe is written under research/raw/, read back byte for byte and removed, so a default run leaves nothing behind and the record itself is never written by one',
      },
      order:
        'the two facts are asserted by the first two tests this file declares, and the armed writer refuses to write a byte until both have passed in this run — naming which one is unproven rather than writing a record no harness stands behind',
    },
    drive: {
      answer: ANSWER,
      substitute:
        "ExtensionPromptService is substituted with an object whose member names and writable answer signal are the service's own, because the real one answers only behind a LanguageModel this runner does not have and every explain path returns early without an answer",
      note: "every site is driven through its surface's own explain affordance unless its branch reads the prompt signal directly, and each site row states which drive reached it",
    },
    sources: SURFACES.map((spec) => ({
      path: spec.file,
      contributes: `the ${spec.surface} answer paragraph(s): the class, the data-testid and the branch each one stands behind`,
    })),
    surfaces,
    sites,
    counts,
    statement: [
      `${String(counts.surfaces)} surfaces carry ${String(counts.sites)} answer sites: ${surfaces
        .map((surface) => `${surface.surface} ${String(surface.sites.length)}`)
        .join(', ')}.`,
      `${String(counts.classedSites)} of them render a classed paragraph and ${String(counts.unclassedSites)} render an unclassed one, and ${String(counts.pristineAnswerParagraphs)} answer paragraphs exist in a pristine mount of all six.`,
      `Every site was driven with the same ${JSON.stringify(ANSWER)} through its own explain affordance, substituted prompt and all, and the markup recorded here is the paragraph and the affordance that rendered it.`,
    ].join(' '),
  };
}

// --------------------------------------------------------------------- pins ----

/** A refusal inside a pin, as an Error whose message names what is wrong. */
function fail(message: string): never {
  throw new Error(message);
}

function isObject(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

/**
 * The first place two values differ, as `path: recorded -> live`, so a stale markup is named by the
 * site it belongs to rather than reported as a difference somewhere in a record of several hundred
 * lines.
 */
function firstDifference(left: unknown, right: unknown, at: string): string {
  if (JSON.stringify(left) === JSON.stringify(right)) return '';
  if (Array.isArray(left) && Array.isArray(right)) {
    if (left.length !== right.length) {
      return `${at}: ${String(left.length)} row(s) -> ${String(right.length)} row(s)`;
    }
    for (let index = 0; index < left.length; index += 1) {
      const found = firstDifference(
        left[index],
        right[index],
        `${at}[${String(index)}]`,
      );
      if (found !== '') return found;
    }
    return at;
  }
  if (isObject(left) && isObject(right)) {
    for (const key of [
      ...new Set([...Object.keys(left), ...Object.keys(right)]),
    ].sort()) {
      const found = firstDifference(
        left[key],
        right[key],
        at === '' ? key : `${at}.${key}`,
      );
      if (found !== '') return found;
    }
    return at;
  }
  return `${at}: ${JSON.stringify(left)} -> ${JSON.stringify(right)}`;
}

/**
 * The record's own shape and internal agreement, checked before anything is compared: nine sites
 * across six surfaces, every site's paragraph carrying the class and the test id it claims, and
 * every surface's absence stated.
 */
function pinIsRecord(record: AnswerRecord): true {
  if (record.schema !== SCHEMA) {
    fail(`defect: the recording's schema is ${JSON.stringify(record.schema)}`);
  }
  if (record.milestone !== MILESTONE) {
    fail(`defect: the recording is not ${MILESTONE}`);
  }
  if (record.task !== TASK) fail(`defect: the recording is not ${TASK}`);
  if (record.question !== QUESTION) {
    fail('defect: the recording states another question');
  }
  if (!ISO.test(String(record.capture.capturedAt))) {
    fail(
      `defect: capture.capturedAt is ${JSON.stringify(record.capture.capturedAt)}, which is not a fixed-width ISO instant`,
    );
  }
  if (record.capture.command !== CAPTURE_COMMAND) {
    fail(
      `defect: capture.command is ${JSON.stringify(record.capture.command)}, and the only command that writes this record is ${JSON.stringify(CAPTURE_COMMAND)}`,
    );
  }
  if (record.capture.records !== RECORD_REL) {
    fail(
      `defect: capture.records is ${JSON.stringify(record.capture.records)}, and the record this suite writes is ${RECORD_REL}`,
    );
  }
  if (record.capture.armedBy !== ARM) {
    fail(
      `defect: capture.armedBy is ${JSON.stringify(record.capture.armedBy)}`,
    );
  }
  if (!HELD_READING.test(String(record.capture.reading))) {
    fail(
      `defect: capture.reading is ${JSON.stringify(record.capture.reading)}, and this record's head is held rather than tracked: the reading is the one declaration the pipeline reads, so a record that does not carry it is compared with the head that lands it and refused as stale`,
    );
  }

  const named = record.sites.map((site) => site.site);
  if (new Set(named).size !== named.length) {
    fail(`defect: two sites carry one name: ${JSON.stringify(named)}`);
  }
  if (record.sites.length !== 9) {
    fail(
      `defect: the record carries ${String(record.sites.length)} site(s), and this head renders nine — n1 three, n2 two and the other four one each; missing: ${JSON.stringify(
        SITES.map((spec) => spec.site).filter((site) => !named.includes(site)),
      )}`,
    );
  }
  for (const spec of SITES) {
    if (!named.includes(spec.site)) {
      fail(
        `defect: the record carries no row for ${spec.site}, one of the nine sites this suite drives`,
      );
    }
  }

  const surfaceNames = record.surfaces.map((surface) => surface.surface);
  if (surfaceNames.length !== 6) {
    fail(
      `defect: the record names ${String(surfaceNames.length)} surface(s), and ${JSON.stringify(
        SURFACES.map((spec) => spec.surface),
      )} are the six the panel's route table reaches`,
    );
  }
  for (const spec of SURFACES) {
    const row = record.surfaces.find(
      (surface) => surface.surface === spec.surface,
    );
    if (row === undefined) {
      fail(`defect: the record names no row for ${spec.surface}`);
    }
    if (row.sites.length === 0) {
      fail(
        `defect: ${spec.surface} carries no site, so its answer paragraphs are unrecorded`,
      );
    }
    for (const site of row.sites) {
      if (!named.includes(site)) {
        fail(
          `defect: ${spec.surface} names ${site}, and the record carries no such site`,
        );
      }
    }
    const keys = Object.keys(row).sort();
    if (JSON.stringify(keys) !== JSON.stringify(SURFACE_KEYS)) {
      fail(
        `defect: surfaces[${spec.surface}] carries the keys ${JSON.stringify(keys)}; a surface carries exactly ${JSON.stringify(SURFACE_KEYS)}`,
      );
    }
    if (row.pristine.read !== false) {
      fail(
        `defect: surfaces[${spec.surface}].pristine.read is ${JSON.stringify(row.pristine.read)}, and a pristine mount renders no answer paragraph`,
      );
    }
    if (row.pristine.found !== 0) {
      fail(
        `defect: surfaces[${spec.surface}].pristine.found is ${JSON.stringify(row.pristine.found)}, and the absence is what a pristine mount measured`,
      );
    }
    if (row.pristine.searched.selector !== `[data-testid="${ANSWER_TESTID}"]`) {
      fail(
        `defect: surfaces[${spec.surface}].pristine.searched.selector is ${JSON.stringify(row.pristine.searched.selector)}, and what was searched is the test id every answer paragraph carries`,
      );
    }
    if (!row.pristine.reason.includes(spec.surface)) {
      fail(
        `defect: surfaces[${spec.surface}].pristine.reason does not name the surface: ${row.pristine.reason}`,
      );
    }
  }

  for (const site of record.sites) {
    const keys = Object.keys(site).sort();
    if (JSON.stringify(keys) !== JSON.stringify(SITE_KEYS)) {
      fail(
        `defect: sites[${site.site}] carries the keys ${JSON.stringify(keys)}; a site carries exactly ${JSON.stringify(SITE_KEYS)}`,
      );
    }
    if (site.answer.testid !== ANSWER_TESTID) {
      fail(
        `defect: sites[${site.site}].answer.testid is ${JSON.stringify(site.answer.testid)}, and every site this milestone touches keeps data-testid="${ANSWER_TESTID}"`,
      );
    }
    const classAttribute = /<p[^>]*?\sclass="([^"]*)"/.exec(site.answer.markup);
    const claimed = classAttribute?.[1] ?? null;
    if (claimed !== site.answer.class) {
      fail(
        `defect: sites[${site.site}] claims the class ${JSON.stringify(site.answer.class)} and its markup carries ${JSON.stringify(claimed)}: a markup that omits the class it claims is the defect this pin exists for`,
      );
    }
    if (!site.answer.markup.includes(`data-testid="${ANSWER_TESTID}"`)) {
      fail(
        `defect: sites[${site.site}] names the test id ${JSON.stringify(site.answer.testid)} and its markup does not carry it: ${site.answer.markup}`,
      );
    }
    if (
      !site.answer.markup.startsWith('<p ') ||
      !site.answer.markup.endsWith('</p>')
    ) {
      fail(
        `defect: sites[${site.site}].answer.markup is not one whole paragraph: ${site.answer.markup}`,
      );
    }
    if (site.affordance.testid === '') {
      fail(`defect: sites[${site.site}].affordance.testid is empty`);
    }
    if (
      !site.affordance.markup.includes(
        `data-testid="${site.affordance.testid}"`,
      )
    ) {
      fail(
        `defect: sites[${site.site}] names the affordance ${JSON.stringify(site.affordance.testid)} and its markup does not carry it: ${site.affordance.markup}`,
      );
    }
    const text = site.answer.markup
      .replace(/^<p[^>]*>/, '')
      .replace(/<\/p>$/, '')
      .trim();
    if (text !== ANSWER) {
      fail(
        `defect: sites[${site.site}].answer.markup renders ${JSON.stringify(text)}, and every site is driven with ${JSON.stringify(ANSWER)}`,
      );
    }
  }

  const expected = counted(record.sites, record.surfaces);
  if (JSON.stringify(expected) !== JSON.stringify(record.counts)) {
    fail(
      `defect: the record states the counts ${JSON.stringify(record.counts)} and its own rows carry ${JSON.stringify(expected)}`,
    );
  }
  const countKeys = Object.keys(record.counts).sort();
  if (JSON.stringify(countKeys) !== JSON.stringify(COUNT_KEYS)) {
    fail(
      `defect: counts carries the keys ${JSON.stringify(countKeys)}; it carries exactly ${JSON.stringify(COUNT_KEYS)}`,
    );
  }
  if (record.statement.length < 120) {
    fail(
      'defect: the record states no statement, so what was rendered is left for a reader to assemble',
    );
  }
  return true;
}

/**
 * The compiler's emulated-encapsulation content attribute, spelled once. It is the attribute Angular
 * stamps on every element a template compiles, and its id names the component whose template
 * compiled that element — never anything a site or a reader writes. Any form is spelled the same:
 * the bare name, `_ngcontent-x=""`, or `_ngcontent-x="value"`.
 */
const CONTENT_ATTRIBUTE = '_ngcontent-[a-z0-9-]+(?:="[^"]*")?';

/** Every compiled content attribute a markup carries, in the order it writes them. */
function contentAttributes(markup: string): readonly string[] {
  return [...markup.matchAll(new RegExp(CONTENT_ATTRIBUTE, 'g'))].map(
    (match) => match[0],
  );
}

/**
 * A markup with the compiler's content attribute — and the single space that introduced it — set
 * aside, so two markups compiled by different components compare byte for byte.
 *
 * This is the one difference M070 T003 is allowed to make. Each site's paragraph used to be
 * compiled by its own surface, so n1's carried n1's content attribute and n2's carried n2's; every
 * one of the nine is now compiled by `answer-block.component.ts`, so all nine carry that component's
 * id. Nothing else may move: the class, the test id, the text, the attribute order and the space
 * either side of the answer are all compared, and a difference the content attribute does not
 * account for reddens naming the site and the attribute rather than being absorbed here.
 */
function withoutContentAttributes(markup: string): string {
  return markup.replace(new RegExp(`\\s?${CONTENT_ATTRIBUTE}`, 'g'), '');
}

/** The attributes an opening tag writes, name by name, in the order it writes them. */
function openingAttributes(
  markup: string,
): readonly (readonly [string, string | null])[] {
  const opening = /^<[^>]*>/.exec(markup)?.[0] ?? '';
  const pairs: Array<readonly [string, string | null]> = [];
  for (const match of opening.matchAll(/([^\s"'<>/=]+)(?:="([^"]*)")?/g)) {
    pairs.push([match[1] ?? '', match[2] ?? null]);
  }
  return pairs;
}

/** The text a markup renders between its opening tag and its close. */
function innerText(markup: string): string {
  return markup.replace(/^<[^>]*>/, '').replace(/<\/[^>]*>$/, '');
}

/**
 * One markup recorded beside the one this head renders: `null` when the two are the same bytes once
 * the compiler's content attribute is set aside on both sides, and a sentence naming the attribute
 * (or the text) that still differs when they are not. The caller names the site.
 */
function markupDifference(recorded: string, rendered: string): string | null {
  const recordedContent = contentAttributes(recorded);
  const renderedContent = contentAttributes(rendered);
  if (recordedContent.length !== 1 || renderedContent.length !== 1) {
    return `carries ${String(recordedContent.length)} compiled content attribute(s) in ${RECORD_REL} and ${String(renderedContent.length)} in this render, and a compiled element carries exactly one: ${JSON.stringify(recordedContent)} -> ${JSON.stringify(renderedContent)}`;
  }
  const recordedBare = withoutContentAttributes(recorded);
  const renderedBare = withoutContentAttributes(rendered);
  if (recordedBare === renderedBare) return null;

  const recordedAttributes = openingAttributes(recordedBare);
  const renderedAttributes = openingAttributes(renderedBare);
  const count = Math.max(recordedAttributes.length, renderedAttributes.length);
  for (let index = 0; index < count; index += 1) {
    const [recordedName, recordedValue] = recordedAttributes[index] ?? [
      '<no attribute>',
      null,
    ];
    const [renderedName, renderedValue] = renderedAttributes[index] ?? [
      '<no attribute>',
      null,
    ];
    if (recordedName !== renderedName) {
      return `writes the attribute ${JSON.stringify(recordedName)} in ${RECORD_REL} and ${JSON.stringify(renderedName)} in this render — the compiled content attribute does not account for it`;
    }
    if (recordedValue === renderedValue) continue;
    return `carries ${recordedName}="${recordedValue ?? ''}" in ${RECORD_REL} and ${recordedName}="${renderedValue ?? ''}" in this render — the compiled content attribute does not account for it`;
  }
  return `renders ${JSON.stringify(innerText(recordedBare))} in ${RECORD_REL} and ${JSON.stringify(innerText(renderedBare))} in this render — the compiled content attribute does not account for it`;
}

/** A record whose compiled content attributes are set aside, for the byte-for-byte comparison. */
function withoutCompiledContent(record: AnswerRecord): AnswerRecord {
  const copy = clone(record);
  for (const site of copy.sites) {
    (site.answer as { markup: string }).markup = withoutContentAttributes(
      site.answer.markup,
    );
    (site.affordance as { markup: string }).markup = withoutContentAttributes(
      site.affordance.markup,
    );
  }
  return copy;
}

/**
 * The live pin: every site re-driven and its markup compared with the record, naming the site and
 * the attribute that differs.
 *
 * The comparison is per site and in two moves. First each site's paragraph and affordance are
 * compared on both sides with the compiler's content attribute set aside, and each side is required
 * to carry exactly one such attribute, so what the exclusion is allowed to hide is bounded rather
 * than assumed. Second the rest of the record — the site names, the drives, the absences, the counts,
 * the statement, and every markup once its content attribute is set aside — is compared with
 * `firstDifference`, so a value dropped from a row or added to one reddens there. A difference the
 * first move does not explain is therefore reported as that site's own attribute rather than
 * tolerated: the exclusion has to account for the whole difference, or it is not an exclusion.
 */
function pinLive(record: AnswerRecord, live: AnswerRecord): true {
  pinIsRecord(record);
  pinIsRecord(live);
  if (record.sites.length !== live.sites.length) {
    fail(
      `${RECORD_REL} carries ${String(record.sites.length)} site(s) and this head renders ${String(live.sites.length)} — re-capture with ${CAPTURE_COMMAND}`,
    );
  }
  for (let index = 0; index < record.sites.length; index += 1) {
    const recorded = record.sites[index]!;
    const rendered = live.sites[index]!;
    if (recorded.site !== rendered.site) {
      fail(
        `${RECORD_REL} is not what this head renders: sites[${String(index)}] is ${recorded.site} in the record and ${rendered.site} here — re-capture with ${CAPTURE_COMMAND}`,
      );
    }
    for (const part of ['answer', 'affordance'] as const) {
      const difference = markupDifference(
        recorded[part].markup,
        rendered[part].markup,
      );
      if (difference === null) continue;
      fail(
        `${RECORD_REL} is not what this head renders: site ${recorded.site} ${part}.markup ${difference}. Recorded ${JSON.stringify(recorded[part].markup)}, rendered ${JSON.stringify(rendered[part].markup)} — re-capture with ${CAPTURE_COMMAND}`,
      );
    }
  }
  const rest = firstDifference(
    withoutCompiledContent(record),
    withoutCompiledContent(live),
    '',
  );
  if (rest !== '') {
    fail(`${RECORD_REL} is not what this head derives: ${rest}`);
  }
  return true;
}

/**
 * The failure a pin raises on a value, so a mutant's evidence is the assertion's own message rather
 * than the wrapper a `doesNotThrow` puts around it.
 */
function reddens(pin: () => void, what: string): Error {
  let failure: Error | null = null;
  try {
    pin();
  } catch (error) {
    failure = error instanceof Error ? error : new Error(String(error));
  }
  if (failure === null) {
    throw new Error(
      `${what} passed on the mutant, so the mutation is not caught`,
    );
  }
  return failure;
}

/** A deep copy, so a mutant is planted on a copy and the file on disk is never touched. */
function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

// ------------------------------------------------------------------ the file ----

function canonical(record: AnswerRecord): string {
  return `${JSON.stringify(record, null, 2)}\n`;
}

function currentInstant(): string {
  return new Date().toISOString();
}

/** The instant the committed record was first written, or now when there is none. */
function recordedInstant(fs: NodeFileSystem): string {
  if (!fs.existsSync(RECORD_PATH)) return currentInstant();
  const parsed: unknown = JSON.parse(fs.readFileSync(RECORD_PATH, 'utf8'));
  if (!isObject(parsed) || !isObject(parsed['capture']))
    return currentInstant();
  const capturedAt = parsed['capture']['capturedAt'];
  return typeof capturedAt === 'string' ? capturedAt : currentInstant();
}

// -------------------------------------------------------------- the harness ----

/**
 * What the two harness facts measured, held for the writer. A fact is recorded by the test that
 * proved it, and the writer reads these before it writes: a record is only taken by a harness that
 * has both, and a run that could not read markup or could not write a file reddens naming which.
 */
const PROVEN: { markup: string | null; file: string | null } = {
  markup: null,
  file: null,
};

function harness(): void {
  if (PROVEN.markup === null) {
    fail(
      'the armed writer refused to write: this run has not proved that a spec here can read fixture.nativeElement.innerHTML, so no record is taken',
    );
  }
  if (PROVEN.file === null) {
    fail(
      'the armed writer refused to write: this run has not proved that a spec here can write a file under research/raw/, so no record is taken',
    );
  }
}

/**
 * The render this head produced, with each site's two markups held to the bytes the record already
 * on disk carries.
 *
 * This is the writer's half of the declaration in `capture.reading`. The record's markups were taken
 * at `capture.head`, before T003 moved the nine paragraphs onto one component, so they name the tree
 * the milestone compares against rather than the tree this writer runs in; a capture that replaced
 * them would record the rendering the move produced and leave the criterion nothing to test. Only the
 * markups are held: the site names, the classes, the test ids, the drives, the absences, the counts
 * and the statement are all the live read, so a change anywhere else still moves the record.
 *
 * A hold is only sound if the live read agrees with it, which is why `captureRecord` runs this
 * suite's own live pin over the pair before a byte is written: a markup that differs by anything the
 * compiled content attribute does not explain reddens there, naming the site and the attribute,
 * rather than being kept as a stale row nobody compared.
 */
function heldMarkups(live: AnswerRecord, held: AnswerRecord): AnswerRecord {
  const copy = clone(live);
  for (const site of copy.sites) {
    const before = held.sites.find((entry) => entry.site === site.site);
    if (before === undefined) {
      fail(
        `the armed writer refused to write: ${RECORD_REL} carries no row for ${site.site}, so there is no markup held at its capture.head to keep and the hold this record declares cannot be earned`,
      );
    }
    (site.answer as { markup: string }).markup = before.answer.markup;
    (site.affordance as { markup: string }).markup = before.affordance.markup;
  }
  return copy;
}

/**
 * The armed capture: derive, compare, write only when a value moved, so two armed runs leave the
 * file byte-identical and a default run never writes at all. The candidate must be a fixed point of
 * this suite's own default read — a writer that derived a different shape from its reader would
 * write bytes its own default run calls wrong, silently.
 *
 * The markups are held (see `heldMarkups`) and the hold is proven rather than assumed: the record
 * this writer would leave on disk is put through `pinLive` against the render this head produced
 * before it is written, so the only difference it may carry is the compiled content attribute the
 * default read is allowed to set aside. Everything else — the head, the instant, the sites, the
 * counts — is either a constant of this suite or the live read, so the record cannot be moved by a
 * hand.
 */
async function captureRecord(): Promise<{
  readonly wrote: boolean;
  readonly moved: string;
  readonly text: string;
}> {
  const fs = await nodeFs();
  harness();
  const present = fs.existsSync(RECORD_PATH);
  const before = present ? fs.readFileSync(RECORD_PATH, 'utf8') : '';
  const live = await derive(recordedInstant(fs));
  pinIsRecord(live);
  const record = present
    ? heldMarkups(live, JSON.parse(before) as AnswerRecord)
    : live;
  if (present) pinLive(record, live);
  const candidate = canonical(record);
  let moved = 'the record had not been written';
  if (present && before === candidate) {
    moved = '';
  } else if (present) {
    moved = `the record moved: ${firstDifference(JSON.parse(before), record, '')}`;
  }
  if (moved === '') return { wrote: false, moved, text: before };
  const fixedPoint = await derive(record.capture.capturedAt);
  const settled = present ? heldMarkups(fixedPoint, record) : fixedPoint;
  if (canonical(settled) !== candidate) {
    fail(
      "armed capture refused: the bytes it would write fail this suite's default read, so the capture does not derive through the pin its reader holds. Nothing was written.",
    );
  }
  fs.writeFileSync(RECORD_PATH, candidate);
  return { wrote: true, moved, text: fs.readFileSync(RECORD_PATH, 'utf8') };
}

// -------------------------------------------------------------------- tests ----

describe('the recording harness', () => {
  it('reads the markup a mounted surface rendered, through fixture.nativeElement.innerHTML', async () => {
    const drove = await driveN3();
    const markup = (drove.fixture.nativeElement as HTMLElement).innerHTML;
    expect(typeof markup).toBe('string');
    expect(markup).toContain(`data-testid="${ANSWER_TESTID}"`);
    expect(markup).toContain(ANSWER);
    // The read is the host's own rendered markup, not the template text: the paragraph it found is
    // the node the drive reached, and it sits inside the host that was read.
    const node = answerParagraphs(drove.host)[0];
    expect(node).toBeDefined();
    expect(markup).toContain(node?.outerHTML ?? '\u0000');
    PROVEN.markup = ANSWER;
    console.log(
      `proved: fixture.nativeElement.innerHTML rendered ${String(markup.length)} characters on n3-di-doctor and carried ${JSON.stringify(ANSWER)}`,
    );
  });

  it('writes one file under research/raw/ from a spec this project runs', async () => {
    const fs = await nodeFs();
    expect(fs.existsSync(`${ROOT}/research/raw`)).toBe(true);
    fs.writeFileSync(PROBE_PATH, PROBE_TEXT);
    expect(fs.existsSync(PROBE_PATH)).toBe(true);
    const readBack = fs.readFileSync(PROBE_PATH, 'utf8');
    expect(readBack).toBe(PROBE_TEXT);
    fs.unlinkSync(PROBE_PATH);
    // The probe is the harness's own; the record it proves the harness for is never touched here,
    // so a default run leaves research/raw/ exactly as it found it.
    expect(fs.existsSync(PROBE_PATH)).toBe(false);
    PROVEN.file = readBack;
    console.log(
      `proved: wrote ${PROBE_REL} (${String(readBack.length)} characters), read it back byte for byte and removed it`,
    );
  });
});

// The armed run is declared after the harness, so the two facts above have been asserted by the
// time the writer asks for them.
if (ARMED) {
  describe('the answer-block record, armed', () => {
    it('re-derives, writes only what moved, and a second run changes no byte', async () => {
      const fs = await nodeFs();
      const first = await captureRecord();
      console.log(
        first.wrote
          ? `armed run wrote ${RECORD_REL} (${first.moved})`
          : 'armed run: nothing moved, nothing written',
      );
      expect(fs.readFileSync(RECORD_PATH, 'utf8')).toBe(first.text);
      const second = await captureRecord();
      expect(second.wrote).toBe(false);
      expect(second.text).toBe(first.text);
    });
  });
}

describe('the answer-block record', () => {
  it('is a read: a default run leaves the record byte-identical', async () => {
    const fs = await nodeFs();
    expect(fs.existsSync(RECORD_PATH)).toBe(true);
    const before = fs.readFileSync(RECORD_PATH, 'utf8');
    const record = JSON.parse(before) as AnswerRecord;
    await derive(record.capture.capturedAt);
    expect(fs.readFileSync(RECORD_PATH, 'utf8')).toBe(before);
  });

  it('is exactly what this head renders: all nine sites re-driven and compared', async () => {
    const fs = await nodeFs();
    const record = JSON.parse(
      fs.readFileSync(RECORD_PATH, 'utf8'),
    ) as AnswerRecord;
    const live = await derive(record.capture.capturedAt);
    expect(() => pinLive(record, live)).not.toThrow();
    expect(live.sites.map((site) => site.site)).toEqual(
      SITES.map((spec) => spec.site),
    );
    console.log(
      `${RECORD_REL}: ${String(live.sites.length)} site(s) across ${String(live.surfaces.length)} surface(s) re-derived; ${String(live.counts.classedSites)} classed, ${String(live.counts.unclassedSites)} unclassed; ${String(live.counts.pristineAnswerParagraphs)} answer paragraph(s) in pristine mounts`,
    );
  });

  it('is serialized as the capture writes it, so a re-capture would move no byte', async () => {
    const fs = await nodeFs();
    const text = fs.readFileSync(RECORD_PATH, 'utf8');
    const record = JSON.parse(text) as AnswerRecord;
    expect(text).toBe(canonical(record));
  });

  it('is named in the manifest of recordings, with the suite and the arm that write it', async () => {
    const fs = await nodeFs();
    const rows: unknown = JSON.parse(fs.readFileSync(RECORDINGS_PATH, 'utf8'));
    expect(Array.isArray(rows)).toBe(true);
    const row = (rows as Array<Record<string, unknown>>).find(
      (candidate) => candidate['recording'] === RECORD_REL,
    );
    expect(row).toBeDefined();
    expect(row?.['suite']).toBe(SUITE_REL);
    expect(row?.['arm']).toBe(ARM);
  });
});

describe('the mutants', () => {
  it('five rows instead of nine reddens the record pin, naming a site it lost', async () => {
    const fs = await nodeFs();
    const record = JSON.parse(
      fs.readFileSync(RECORD_PATH, 'utf8'),
    ) as AnswerRecord;
    expect(() => pinIsRecord(record)).not.toThrow();
    const dropped = clone(record)
      .sites.slice(5)
      .map((site) => site.site);
    const mutant: AnswerRecord = {
      ...record,
      sites: clone(record).sites.slice(0, 5),
    };
    expect(dropped.length).toBe(4);
    const failure = reddens(
      () => pinIsRecord(mutant),
      'a record carrying five sites where this head renders nine',
    );
    expect(failure.message).toContain(dropped[0] ?? '\u0000');
    expect(failure.message).toContain('nine');
    expect(() => pinIsRecord(record)).not.toThrow();
    console.log(`five-of-nine mutant: ${failure.message.split('\n')[0] ?? ''}`);
  });

  it('a skipped explain() drive reddens the site read, naming the site and the search', async () => {
    const [spec] = SITES.filter((site) => site.surface === 'n3-di-doctor');
    expect(spec).toBeDefined();
    if (spec === undefined) return;
    // The drive is replaced by one that selects the path, so the surface renders its affordance,
    // and never clicks it: the answer paragraph stays behind the @if the click would have opened.
    const skipped: SiteSpec = {
      ...spec,
      drive: async () => {
        const drove = mount(N3DiDoctorComponent);
        TestBed.inject(DiDoctorService).availablePaths.set([diPath() as never]);
        drove.fixture.detectChanges();
        pick(drove, 'CartComponent');
        return drove;
      },
    };
    await expect(readSite(spec)).resolves.toBeDefined();
    const failure = await readSite(skipped).then(
      (): Error | null => null,
      (error: unknown): Error =>
        error instanceof Error ? error : new Error(String(error)),
    );
    expect(failure).not.toBeNull();
    expect(failure?.message).toContain(spec.site);
    expect(failure?.message).toContain('rendered 0 answer paragraph(s)');
    expect(failure?.message).toContain(
      'the paragraph sits behind an @if this drive did not reach',
    );
    console.log(
      `skipped-drive mutant: ${failure?.message.split('\n')[0] ?? ''}`,
    );
  });

  it('a markup that omits the class it claims reddens the record pin, naming the site', async () => {
    const fs = await nodeFs();
    const record = JSON.parse(
      fs.readFileSync(RECORD_PATH, 'utf8'),
    ) as AnswerRecord;
    const classed = record.sites.find((site) => site.answer.class !== null);
    expect(classed).toBeDefined();
    if (classed === undefined) return;
    const mutant = clone(record);
    const row = mutant.sites.find((site) => site.site === classed.site);
    if (row === undefined) return;
    const stripped = row.answer.markup.replace(' class="ai-answer"', '');
    expect(stripped).not.toBe(row.answer.markup);
    (row.answer as { markup: string }).markup = stripped;
    const failure = reddens(
      () => pinIsRecord(mutant),
      'a markup that omits the class it claims',
    );
    expect(failure.message).toContain(classed.site);
    expect(failure.message).toContain('omits the class it claims');
    expect(() => pinIsRecord(record)).not.toThrow();
    console.log(
      `missing-class mutant: ${failure.message.split('\n')[0] ?? ''}`,
    );
  });

  it('takes the compiled content attribute as the whole difference, and absorbs nothing else', async () => {
    const fs = await nodeFs();
    const record = JSON.parse(
      fs.readFileSync(RECORD_PATH, 'utf8'),
    ) as AnswerRecord;
    const live = await derive(record.capture.capturedAt);
    expect(() => pinLive(record, live)).not.toThrow();

    // The exclusion is load-bearing at this head: T003 moved all nine paragraphs onto one compiled
    // component, so every recorded paragraph carries a surface's content attribute and every
    // rendered one carries the answer block's. A pin that tolerated the difference without this
    // being true would be a loosening, not a pin.
    const recompiled = record.sites.filter(
      (site, index) =>
        (contentAttributes(site.answer.markup)[0] ?? '') !==
        (contentAttributes(live.sites[index]?.answer.markup ?? '')[0] ?? ''),
    );
    expect(recompiled).toHaveLength(record.sites.length);

    // A content attribute that moved, and nothing else with it: byte equality survives, because
    // that is the one difference the move is allowed to make.
    const moved = clone(record);
    for (const site of moved.sites) {
      (site.answer as { markup: string }).markup = site.answer.markup.replace(
        /_ngcontent-a-c\d+/g,
        '_ngcontent-a-c1',
      );
      (site.affordance as { markup: string }).markup =
        site.affordance.markup.replace(/_ngcontent-a-c\d+/g, '_ngcontent-a-c1');
    }
    expect(() => pinLive(moved, live)).not.toThrow();

    // …and one non-content byte inside that same mutant reddens, naming the site and the attribute:
    // the exclusion accounts for the content attribute, and for nothing it did not name. The mutant
    // moves the class in the markup and in the row's own claim together, so it is a record whose
    // shape still agrees with itself and only the render disagrees with it.
    const classed = moved.sites.find((site) => site.answer.class !== null);
    expect(classed).toBeDefined();
    if (classed === undefined) return;
    const movedByte = classed.answer.markup.replace(
      'class="ai-answer"',
      'class="ai-answers"',
    );
    expect(movedByte).not.toBe(classed.answer.markup);
    (classed.answer as { markup: string }).markup = movedByte;
    (classed.answer as { class: string | null }).class = 'ai-answers';
    expect(() => pinIsRecord(moved)).not.toThrow();
    const failure = reddens(
      () => pinLive(moved, live),
      'a recorded markup that differs by one byte the content attribute does not explain',
    );
    expect(failure.message).toContain(classed.site);
    expect(failure.message).toContain('answer.markup');
    expect(failure.message).toContain('class="ai-answers"');
    expect(failure.message).toContain('class="ai-answer"');
    expect(failure.message).toContain(
      'the compiled content attribute does not account for it',
    );
    expect(failure.message).toContain(CAPTURE_COMMAND);
    console.log(
      `unaccounted-byte mutant: ${failure.message.split('\n')[0] ?? ''}`,
    );
  });

  it('one moved byte in a recorded markup reddens the live pin, naming the site and the attribute', async () => {
    const fs = await nodeFs();
    const record = JSON.parse(
      fs.readFileSync(RECORD_PATH, 'utf8'),
    ) as AnswerRecord;
    const live = await derive(record.capture.capturedAt);
    expect(() => pinLive(record, live)).not.toThrow();
    const classed = record.sites.find((site) => site.answer.class !== null);
    expect(classed).toBeDefined();
    if (classed === undefined) return;
    const mutant = clone(record);
    const row = mutant.sites.find((site) => site.site === classed.site);
    if (row === undefined) return;
    // One attribute value of the paragraph's own markup, moved: the record still parses, still
    // carries its class, its test id and its text, and is still not the markup a re-render gives.
    // The row's own class claim moves with it, so the record disagrees with the render rather than
    // with itself.
    const movedByte = row.answer.markup.replace(
      'class="ai-answer"',
      'class="ai-answer "',
    );
    expect(movedByte).not.toBe(row.answer.markup);
    (row.answer as { markup: string }).markup = movedByte;
    (row.answer as { class: string | null }).class = 'ai-answer ';
    expect(() => pinIsRecord(mutant)).not.toThrow();
    const failure = reddens(
      () => pinLive(mutant, live),
      'a recorded markup a re-render did not reproduce',
    );
    expect(failure.message).toContain(row.site);
    expect(failure.message).toContain('answer.markup');
    expect(failure.message).toContain('class="ai-answer "');
    expect(failure.message).toContain(CAPTURE_COMMAND);
    console.log(`moved-markup mutant: ${failure.message.split('\n')[0] ?? ''}`);
  });

  it('an unproven markup read reddens the writer, naming the fact the run is missing', async () => {
    const proved = PROVEN.markup;
    PROVEN.markup = null;
    // No record is taken: the refusal happens before a byte is derived, let alone written, and it
    // names the fact rather than reporting that something went wrong somewhere.
    const failure = await captureRecord().then(
      (): Error | null => null,
      (error: unknown): Error =>
        error instanceof Error ? error : new Error(String(error)),
    );
    PROVEN.markup = proved;
    expect(failure).not.toBeNull();
    expect(failure?.message).toContain(
      'has not proved that a spec here can read fixture.nativeElement.innerHTML',
    );
    expect(failure?.message).toContain('no record is taken');
    console.log(
      `unproven-harness mutant: ${failure?.message.split('\n')[0] ?? ''}`,
    );
  });
});
