/**
 * M073 T001 — the milestone's hinge, measured inside this application's own nx/vitest run, and the
 * two surfaces this milestone gives a harness.
 *
 * WHY THIS FILE EXISTS. `@angular/cdk` 22.1.8 is installed and its exports map carries the `testing`
 * entry point and the testbed one beside it, and importing the testbed entry point in plain Node
 * printed `TestbedHarnessEnvironment, UnitTestElement` (INTENT C7). What that does not prove is the
 * one thing two later tasks stand on: that `TestbedHarnessEnvironment.loader(fixture)` resolves
 * inside this app's own runner. `grep -rn 'cdk/testing' apps/ src/ extension/` matched nothing at the
 * head before this file, so the loader was an unproved assumption. The first test below asserts it
 * once, and the record states what the call answered rather than what the docs say it should answer;
 * had the assertion not held, this task stops and reports the reading instead of building on it.
 *
 * WHY A SPEC UNDER THE APP'S OWN TARGET. The only runner in this repository that can mount an
 * Angular component is `npx nx run angular-ai-devtools:test`
 * (`apps/angular-ai-devtools/project.json`, executor `@angular/build:unit-test`, vitest + jsdom),
 * whose include list is `**\/*.spec.ts`. A `scripts/*.test.mjs` suite runs under bare `node --test`
 * and cannot mount a component at all, so the loader fact can only be proved here.
 *
 * THE RECORD IS WRITTEN BY ITS ARMED RUN AND ONLY BY IT. `M073_CAPTURE=1` re-derives
 * `research/raw/m073-harness-measurement.json` and writes it only when a value moved, so a second
 * armed run moves no byte; the default run reads the record and asserts the live readings equal it.
 * The writer refuses to write until this run has proved it can resolve a loader and can write a file
 * under `research/raw/`, naming which fact is missing rather than writing a record no harness stands
 * behind.
 *
 * WHAT IS DRIVEN AND WHAT IS READ FROM THE TREE. The shell's element, its three control class names
 * and the fact that a sibling beside the shell is outside that element are read from a mounted
 * fixture. The six explainer templates that mount `<app-answer>`, the class a site passes and
 * `app.html`'s mount line are read from the tree at run time and re-read on every run, so a citation
 * that slid off its line moves the record instead of leaving a stale claim in it. The exclusion is
 * named in the record: this spec is skipped by its own scan, because its host template is the one
 * place in `apps/` that mounts `<app-answer>` for a reason that is not a surface.
 */
import { Component, input, type Type } from '@angular/core';
import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { ComponentHarness, type HarnessLoader } from '@angular/cdk/testing';
import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { describe, expect, it } from 'vitest';
import { AnswerBlockComponent } from './answer-block.component';
import { PanelShellComponent } from './panel-shell.component';

// --------------------------------------------------------------------- paths ----

/**
 * The Node file APIs, reached through a specifier this project's compiler does not resolve.
 * `apps/angular-ai-devtools/tsconfig.spec.json` sets `types: ["vitest/globals"]` and nothing else,
 * so a static `node:fs` import is refused by the build (`TS2591`) even though the runner is Node
 * with a jsdom document. The same spelling `explainer-answer-record.spec.ts` uses.
 */
interface NodeFileSystem {
  readonly existsSync: (path: string) => boolean;
  readonly readFileSync: (path: string, encoding: 'utf8') => string;
  readonly readdirSync: (path: string) => string[];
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
const RECORD_REL = 'research/raw/m073-harness-measurement.json';
const PROBE_REL = 'research/raw/.m073-harness-probe.json';
const RECORDINGS_REL = 'scripts/recordings.json';
const SUITE_REL =
  'apps/angular-ai-devtools/src/app/harness-loader-measure.spec.ts';
const APP_DIR = 'apps/angular-ai-devtools/src/app';
const APP_HTML_REL = `${APP_DIR}/app.html`;
const PANEL_SHELL_REL = `${APP_DIR}/panel-shell.component.ts`;
const ANSWER_BLOCK_REL = `${APP_DIR}/answer-block.component.ts`;
const CDK_MANIFEST_REL = 'node_modules/@angular/cdk/package.json';
const RECORD_PATH = `${ROOT}/${RECORD_REL}`;
const PROBE_PATH = `${ROOT}/${PROBE_REL}`;
const RECORDINGS_PATH = `${ROOT}/${RECORDINGS_REL}`;

/** The probe's own bytes: written, read back, compared and removed on every run. */
const PROBE_TEXT = 'm073 harness probe\n';

/** The record's own shape, named as a literal and checked before anything is compared. */
const SCHEMA = 'm073-harness-measurement/v1';
const MILESTONE = 'M073';
const TASK = 'T001';
const QUESTION =
  'Does `TestbedHarnessEnvironment.loader(fixture)`, from `@angular/cdk/testing/testbed`, resolve inside this application’s own nx/vitest run and answer a usable `HarnessLoader` — and what do the two surfaces this milestone gives a harness, the panel shell and the answer block, actually mount?';

const CAPTURE_ENV = 'M073_CAPTURE';
const ARM = `${CAPTURE_ENV}=1`;
/**
 * The two commands, in the spelling that was actually run. The include names the spec by its path
 * rather than by a `**` glob, because `scripts/recordings.json`'s reverse derivation reads the suite
 * out of `capture.command` by that path; both spellings filter this run to this one file, and the
 * task's own `## Verify` line — which spells it as a glob — passes over the same record.
 */
const CAPTURE_COMMAND = `set "${ARM}"&& npx nx run angular-ai-devtools:test --include=${SUITE_REL}`;
const CHECK_COMMAND = `npx nx run angular-ai-devtools:test --include=${SUITE_REL}`;

/** The fixed-width instant the record accepts for a time. */
const ISO = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/;

/** A full commit SHA: `capture.head` is compared against the landing head by the landing pre-flight. */
const SHA = /^[0-9a-f]{40}$/;

/** The answer every reading below is taken with, and the test id the block renders it under. */
const ANSWER = 'The answer the harness measurement was taken with.';
const ANSWER_TESTID = 'ai-answer';

/**
 * The arm, read off the process the runner gave us. `process` is not in this project's type set
 * either, so it is read as the global it is rather than imported.
 */
const ENV: Record<string, string | undefined> =
  (globalThis as { process?: { env?: Record<string, string | undefined> } })
    .process?.env ?? {};
const ARMED = String(ENV[CAPTURE_ENV] ?? '').trim() === '1';

// ------------------------------------------------------------------ subjects ----

/**
 * The two hosts this suite mounts, declared here rather than taken from the app: the shell is put
 * beside a sibling node the way `app.html` puts one beside `<app-panel-shell>`, and the answer block
 * is put inside a template the way each of the six surfaces puts it. Both are the smallest template
 * that can be driven, and neither is a product file.
 */
@Component({
  selector: 'm073-shell-host',
  imports: [PanelShellComponent],
  template: `<app-panel-shell></app-panel-shell>
    <div class="m073-sibling">a sibling beside the shell</div>`,
})
class ShellHostComponent {}

@Component({
  selector: 'm073-answer-host',
  imports: [AnswerBlockComponent],
  template: `<app-answer [value]="value()" [className]="className()" />`,
})
class AnswerHostComponent {
  readonly value = input<string>('');
  readonly className = input<string>('');
}

/** What a harness's own host answered: the element, and the environment that answered for it. */
interface Answered {
  readonly tagName: string;
  readonly className: string | null;
  readonly text: string;
  /** The constructor name of the `TestElement` the harness's `host()` answered. */
  readonly kind: string;
}

/**
 * The smallest harness that can be written: a host selector and one read. It exists so the loading
 * fact is the only thing under test — nothing here locates a child, predicts, or filters.
 */
class SectionHarness extends ComponentHarness {
  static hostSelector = 'section';

  async answered(): Promise<Answered> {
    const host = await this.host();
    return {
      tagName: await host.getProperty<string>('tagName'),
      className: await host.getAttribute('class'),
      text: await host.text(),
      kind: host.constructor.name,
    };
  }
}

/** The answer block's own host element, found through the same loader. */
class AnswerBlockHarness extends ComponentHarness {
  static hostSelector = 'app-answer';

  async answered(): Promise<Answered> {
    const host = await this.host();
    return {
      tagName: await host.getProperty<string>('tagName'),
      className: await host.getAttribute('class'),
      text: await host.text(),
      kind: host.constructor.name,
    };
  }
}

// --------------------------------------------------------------- the hinge ----

/** What the loader's answer is read for: the call, and what it gave back. */
interface Hinge {
  readonly call: string;
  readonly answered: string;
  readonly getHarness: string;
  readonly getAllHarnesses: string;
}

/**
 * The one reader of the loader's answer, so the hinge assertion and the record's own derivation
 * read the same four facts and a mutant can be handed a value the loader did not produce.
 */
function readLoader(loader: unknown): Hinge {
  const value = loader as Partial<HarnessLoader> | null | undefined;
  return {
    call: 'resolved',
    answered: value === null || value === undefined ? 'absent' : typeof value,
    getHarness: typeof value?.getHarness,
    getAllHarnesses: typeof value?.getAllHarnesses,
  };
}

/** The loader for a mounted fixture, or the throw it answered, so a refusal is a reading. */
function hingeOf(fixture: ComponentFixture<unknown>): Hinge {
  try {
    return readLoader(TestbedHarnessEnvironment.loader(fixture));
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    return {
      call: `threw: ${message}`,
      answered: 'none',
      getHarness: 'none',
      getAllHarnesses: 'none',
    };
  }
}

/** What a resolved, usable loader answers. The hinge is this equality and nothing else. */
const HINGE: Hinge = {
  call: 'resolved',
  answered: 'object',
  getHarness: 'function',
  getAllHarnesses: 'function',
};

function assertHinge(hinge: Hinge): void {
  expect(
    hinge,
    `\`TestbedHarnessEnvironment.loader(fixture)\` inside this app’s own nx/vitest run answered ${JSON.stringify(hinge)}`,
  ).toEqual(HINGE);
}

// ---------------------------------------------------------------- mounting ----

/** The one place a fixture is created, so every mount below is the same mount. */
function mount(type: Type<unknown>): ComponentFixture<unknown> {
  TestBed.resetTestingModule();
  TestBed.configureTestingModule({ imports: [type] });
  const fixture = TestBed.createComponent(type);
  fixture.detectChanges();
  return fixture as ComponentFixture<unknown>;
}

// ------------------------------------------------------------------- shapes ----

interface LoaderRow {
  readonly fixture: string;
  readonly mounts: string;
  readonly hinge: Hinge;
  readonly loaderClass: string;
  readonly environmentKind: string;
  readonly harness: string;
  readonly harnessHostSelector: string;
  readonly getHarness: Answered;
  readonly getAllHarnesses: {
    readonly count: number;
    readonly answered: readonly Answered[];
  };
  readonly note: string;
}

interface LoaderGroup {
  readonly read: true;
  readonly expression: string;
  readonly module: string;
  readonly packages: readonly {
    readonly specifier: string;
    readonly types: string;
    readonly default: string;
  }[];
  readonly cdkVersion: string;
  readonly fixtures: readonly LoaderRow[];
  readonly note: string;
}

interface Citation {
  readonly file: string;
  readonly line: number;
  readonly source: string;
}

interface ShellGroup {
  readonly component: string;
  readonly selector: string;
  readonly mount: Citation;
  readonly rendered: {
    readonly tagName: string;
    readonly className: string | null;
    readonly ariaLabel: string | null;
  };
  readonly controls: readonly {
    readonly className: string;
    readonly tagName: string;
    readonly text: string;
  }[];
  readonly sibling: {
    readonly className: string;
    readonly placedIn: string;
    readonly insideTheShellElement: boolean;
    readonly foundInsideTheShellElement: number;
    readonly shellElementsInTheFixture: number;
  };
  readonly outletInsideTheShellElement: boolean;
  readonly note: string;
}

interface TemplateRow {
  readonly file: string;
  readonly lines: readonly number[];
  readonly sources: readonly string[];
}

interface AnswerBlockGroup {
  readonly component: string;
  readonly selector: string;
  readonly classPassed: string;
  readonly templates: readonly TemplateRow[];
  readonly rendered: {
    readonly tagName: string;
    readonly dataTestid: string | null;
    readonly className: string | null;
    readonly text: string;
    readonly markup: string;
  };
  readonly empty: {
    readonly value: string;
    readonly paragraphs: number;
    readonly childElements: number;
  };
  readonly note: string;
}

interface CommandsGroup {
  readonly capture: string;
  readonly check: string;
  readonly suite: string;
  readonly record: string;
  readonly recordings: string;
  readonly arm: string;
  readonly note: string;
}

interface Measurement {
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
  };
  readonly loader: LoaderGroup;
  readonly shell: ShellGroup;
  readonly answerBlock: AnswerBlockGroup;
  readonly commands: CommandsGroup;
  readonly statement: string;
}

// -------------------------------------------------------------- the readers ----

/**
 * The loader, proved for a fixture, then read through it: the loader's own constructor name, the
 * kind of `TestElement` the harness's `host()` answered, and the elements it can see at the root.
 * Nothing here names a type it did not read off the call.
 */
async function loaderRow(
  fixture: ComponentFixture<unknown>,
  row: {
    readonly fixture: string;
    readonly mounts: string;
    readonly harness: string;
    readonly harnessHostSelector: string;
    readonly Harness: typeof SectionHarness | typeof AnswerBlockHarness;
  },
): Promise<LoaderRow> {
  const loader = TestbedHarnessEnvironment.loader(fixture);
  const harnesses = await loader.getAllHarnesses(row.Harness);
  const answered: Answered[] = [];
  for (const harness of harnesses) answered.push(await harness.answered());
  const one = await (await loader.getHarness(row.Harness)).answered();
  const [first] = answered;
  if (first === undefined) {
    fail(
      `${row.fixture}: the loader resolved and \`getAllHarnesses(${row.harness})\` answered none, so no harness saw the element the fixture mounted`,
    );
  }
  return {
    fixture: row.fixture,
    mounts: row.mounts,
    hinge: hingeOf(fixture),
    loaderClass: loader.constructor.name,
    environmentKind: first.kind,
    harness: row.harness,
    harnessHostSelector: row.harnessHostSelector,
    getHarness: one,
    getAllHarnesses: { count: answered.length, answered },
    note: 'the loader was taken from this fixture and asked for a harness whose only reader is `host()`; the environment kind is the constructor name of the `TestElement` that read answered, so it is what the call produced rather than a type this suite remembers',
  };
}

/** The installed CDK's own exports map, read from the manifest rather than from the docs. */
function cdkOf(fs: NodeFileSystem): {
  readonly version: string;
  readonly packages: LoaderGroup['packages'];
} {
  const manifest = JSON.parse(
    fs.readFileSync(`${ROOT}/${CDK_MANIFEST_REL}`, 'utf8'),
  ) as {
    version?: string;
    exports?: Record<string, { types?: string; default?: string }>;
  };
  const packages = ['@angular/cdk/testing', '@angular/cdk/testing/testbed'].map(
    (specifier) => {
      const key = `.${specifier.slice('@angular/cdk'.length)}`;
      const entry = manifest.exports?.[key];
      return {
        specifier,
        types: entry?.types ?? '',
        default: entry?.default ?? '',
      };
    },
  );
  for (const entry of packages) {
    if (entry.types === '' || entry.default === '') {
      fail(
        `${CDK_MANIFEST_REL} carries no exports entry for ${entry.specifier}, so the entry point this suite imported is not one the installed package states`,
      );
    }
  }
  return { version: manifest.version ?? '', packages };
}

async function readLoaderGroup(fs: NodeFileSystem): Promise<LoaderGroup> {
  const shellFixture = mount(PanelShellComponent);
  const shellRow = await loaderRow(shellFixture, {
    fixture: 'PanelShellComponent',
    mounts: `${PANEL_SHELL_REL} (selector app-panel-shell), mounted by TestBed.createComponent`,
    harness: 'SectionHarness',
    harnessHostSelector: 'section',
    Harness: SectionHarness,
  });
  const answerFixture = mount(AnswerHostComponent);
  answerFixture.componentRef.setInput('value', ANSWER);
  answerFixture.componentRef.setInput('className', 'ai-answer');
  answerFixture.detectChanges();
  const answerRow = await loaderRow(answerFixture, {
    fixture: 'AnswerHostComponent',
    mounts: `a spec-declared host whose template is <app-answer [value] [className] />, mounting ${ANSWER_BLOCK_REL} (selector app-answer)`,
    harness: 'AnswerBlockHarness',
    harnessHostSelector: 'app-answer',
    Harness: AnswerBlockHarness,
  });
  const cdk = cdkOf(fs);
  return {
    read: true,
    expression: 'TestbedHarnessEnvironment.loader(fixture)',
    module: '@angular/cdk/testing/testbed',
    packages: cdk.packages,
    cdkVersion: cdk.version,
    fixtures: [shellRow, answerRow],
    note: 'both fixtures were read before the next mount, because TestBed.resetTestingModule destroys the fixture a loader was taken from and a read after it answers "Harness is attempting to use a fixture that has already been destroyed" rather than a reading',
  };
}

/**
 * The file, and the line, that carries a mount: found by searching the file for the needle, so a
 * citation that slid off its line moves the record rather than leaving a stale claim in it.
 */
function citationOf(
  fs: NodeFileSystem,
  file: string,
  needle: string,
): Citation {
  const lines = fs.readFileSync(`${ROOT}/${file}`, 'utf8').split(/\r?\n/);
  const index = lines.findIndex((line) => line.includes(needle));
  const source = lines[index];
  if (index < 0 || source === undefined) {
    fail(
      `${file} carries no line containing ${JSON.stringify(needle)}, and this record cites it as a mount`,
    );
  }
  return { file, line: index + 1, source: source.trim() };
}

/** The shell, mounted beside a sibling, read out of the element its own template renders. */
function readShellGroup(fs: NodeFileSystem): ShellGroup {
  const fixture = mount(ShellHostComponent);
  const host = fixture.nativeElement as HTMLElement;
  const section = host.querySelector<HTMLElement>('.panel-shell');
  if (section === null) {
    throw new Error(
      'the shell’s fixture rendered no `.panel-shell` element, and the element its own template renders is what this record measures',
    );
  }
  const controls: ShellGroup['controls'][number][] = [];
  for (const element of Array.from(
    section.querySelectorAll<HTMLElement>('[class]'),
  )) {
    const tagName = element.tagName;
    for (const className of Array.from(element.classList)) {
      if (!className.startsWith('panel-shell-')) continue;
      controls.push({
        className,
        tagName,
        text: (element.textContent ?? '').trim(),
      });
    }
  }
  controls.sort((left, right) => left.className.localeCompare(right.className));
  const sibling = host.querySelector<HTMLElement>('.m073-sibling');
  if (sibling === null) {
    throw new Error(
      'the fixture rendered no `.m073-sibling` node, so "a sibling beside the shell is outside that element" would be a claim about a node that is not there',
    );
  }
  return {
    component: PANEL_SHELL_REL,
    selector: 'app-panel-shell',
    mount: citationOf(fs, APP_HTML_REL, '<app-panel-shell'),
    rendered: {
      tagName: section.tagName,
      className: section.getAttribute('class'),
      ariaLabel: section.getAttribute('aria-label'),
    },
    controls,
    sibling: {
      className: 'm073-sibling',
      placedIn:
        'the fixture’s own template, beside <app-panel-shell>, which is how app.html places <router-outlet>',
      insideTheShellElement: section.contains(sibling),
      foundInsideTheShellElement:
        section.querySelectorAll('.m073-sibling').length,
      shellElementsInTheFixture:
        host.querySelectorAll('app-panel-shell').length,
    },
    outletInsideTheShellElement:
      section.querySelector('app-panel-toast') !== null,
    note: 'the three control class names are read off the mounted element rather than listed here, so a fourth control class moves the record; the sibling is a node the fixture placed beside <app-panel-shell>, and what is measured is that neither it nor anything carrying its class is inside the .panel-shell element',
  };
}

/**
 * The six explainer templates that mount `<app-answer>`, derived by scanning the application tree
 * rather than listed here. This spec is skipped by its own scan — its host template mounts the block
 * for this measurement, not for a surface — and the block's own definition carries the selector
 * rather than a mount, so neither appears.
 */
function templatesOf(fs: NodeFileSystem): readonly TemplateRow[] {
  const rows: TemplateRow[] = [];
  for (const name of fs.readdirSync(`${ROOT}/${APP_DIR}`).sort()) {
    if (!name.endsWith('.ts') || name.endsWith('.spec.ts')) continue;
    const file = `${APP_DIR}/${name}`;
    const lines = fs.readFileSync(`${ROOT}/${file}`, 'utf8').split(/\r?\n/);
    const found: number[] = [];
    const sources: string[] = [];
    lines.forEach((line, index) => {
      // `\b`, not a trailing character: two of the six surfaces carry the tag across lines, so the
      // mount line ends right after `<app-answer` and a lookahead for a space would miss them.
      if (!/<app-answer\b/.test(line)) return;
      found.push(index + 1);
      sources.push(line.trim());
    });
    if (found.length > 0) rows.push({ file, lines: found, sources });
  }
  return rows;
}

/** The class a site passes to the block, read out of the templates that pass one. */
function classPassedIn(
  fs: NodeFileSystem,
  templates: readonly TemplateRow[],
): string {
  const found = new Set<string>();
  for (const template of templates) {
    const text = fs.readFileSync(`${ROOT}/${template.file}`, 'utf8');
    for (const match of text.matchAll(/\[className\]="'([^']+)'"/g)) {
      found.add(match[1] ?? '');
    }
  }
  const names = [...found].sort();
  const [only] = names;
  if (only === undefined || names.length !== 1) {
    fail(
      `the templates that mount <app-answer> pass the classes ${JSON.stringify(names)}, and this record states the one class a site passes`,
    );
  }
  return only;
}

/** The block, rendered with an answer and then with an empty one, read out of both mounts. */
function readAnswerBlockGroup(
  fs: NodeFileSystem,
  templates: readonly TemplateRow[],
  classPassed: string,
): AnswerBlockGroup {
  const fixture = mount(AnswerHostComponent);
  fixture.componentRef.setInput('value', ANSWER);
  fixture.componentRef.setInput('className', classPassed);
  fixture.detectChanges();
  const host = fixture.nativeElement as HTMLElement;
  const paragraphs = Array.from(
    host.querySelectorAll<HTMLElement>(`[data-testid="${ANSWER_TESTID}"]`),
  );
  const [paragraph] = paragraphs;
  if (paragraph === undefined || paragraphs.length !== 1) {
    throw new Error(
      `the block rendered ${String(paragraphs.length)} paragraph(s) with data-testid="${ANSWER_TESTID}" for a non-empty answer, and exactly one is what the record names`,
    );
  }
  const rendered = {
    tagName: paragraph.tagName,
    dataTestid: paragraph.getAttribute('data-testid'),
    className: paragraph.getAttribute('class'),
    text: (paragraph.textContent ?? '').trim(),
    markup: paragraph.outerHTML,
  };
  fixture.componentRef.setInput('value', '');
  fixture.detectChanges();
  const block = host.querySelector<HTMLElement>('app-answer');
  if (block === null) {
    throw new Error(
      'the fixture rendered no <app-answer> host, so the absence this record states would be about a mount that is not there',
    );
  }
  const empty = {
    value: '',
    paragraphs: host.querySelectorAll(`[data-testid="${ANSWER_TESTID}"]`)
      .length,
    childElements: block.children.length,
  };
  return {
    component: ANSWER_BLOCK_REL,
    selector: 'app-answer',
    classPassed,
    templates,
    rendered,
    empty,
    note: 'the paragraph is read out of a fixture that had an answer set on it, and the absence is read out of the same fixture after the answer was emptied — no paragraph rather than an empty one, which is the guard the block carries',
  };
}

function commandsOf(): CommandsGroup {
  return {
    capture: CAPTURE_COMMAND,
    check: CHECK_COMMAND,
    suite: SUITE_REL,
    record: RECORD_REL,
    recordings: RECORDINGS_REL,
    arm: ARM,
    note: 'the record is re-derived by the capture command and read by the check command; the manifest row in scripts/recordings.json states this suite and this arm for this record, and the reverse derivation reads the suite out of capture.command by its path',
  };
}

// --------------------------------------------------------------------- head ----

/**
 * The commit the tree is at, read from `.git` rather than typed: `HEAD` may name a ref that is loose
 * or packed, and a worktree's `.git` is a file naming another directory. A reading that cannot be
 * taken is refused rather than written as an empty claim.
 */
function gitHead(fs: NodeFileSystem): string {
  const headOf = (dir: string): string => {
    const head = fs.readFileSync(`${dir}/HEAD`, 'utf8').trim();
    const ref = /^ref:\s*(.+)$/.exec(head)?.[1]?.trim();
    if (ref === undefined) return head;
    try {
      return fs.readFileSync(`${dir}/${ref}`, 'utf8').trim();
    } catch {
      // A ref that is not loose is in packed-refs, one `<sha> <ref>` line each.
      const packed = fs.readFileSync(`${dir}/packed-refs`, 'utf8');
      for (const line of packed.split('\n')) {
        const match = /^([0-9a-f]{40})\s+(\S+)$/.exec(line.trim());
        if (match !== null && match[2] === ref) return match[1] ?? '';
      }
      return '';
    }
  };
  try {
    return headOf(`${ROOT}/.git`);
  } catch {
    const pointer = /^gitdir:\s*(.+)$/.exec(
      fs.readFileSync(`${ROOT}/.git`, 'utf8').trim(),
    )?.[1];
    if (pointer === undefined) return '';
    const dir = pointer.startsWith('/') ? pointer : `${ROOT}/${pointer}`;
    try {
      return headOf(dir);
    } catch {
      return '';
    }
  }
}

// -------------------------------------------------------------- derivation ----

/**
 * The record as this head reads it. `capturedAt` and `head` are inputs: the armed capture takes both
 * from the tree, and a default run takes both from the record it is holding to, so the head the
 * record states is the head it was captured at rather than whatever commit is checking it.
 */
async function derive(capturedAt: string, head: string): Promise<Measurement> {
  if (!ISO.test(capturedAt)) {
    fail(
      `the record's capture instant must be a fixed-width ISO instant, and it is ${JSON.stringify(capturedAt)}`,
    );
  }
  if (!SHA.test(head)) {
    fail(
      `the record's capture.head must be the full SHA of the commit it was captured at, and it is ${JSON.stringify(head)}`,
    );
  }
  const fs = await nodeFs();
  const loader = await readLoaderGroup(fs);
  const shell = readShellGroup(fs);
  const templates = templatesOf(fs);
  const classPassed = classPassedIn(fs, templates);
  const answerBlock = readAnswerBlockGroup(fs, templates, classPassed);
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
      head,
      writes:
        'one: the armed spec re-derives this record from two mounted fixtures and six templates re-read from the tree, and writes it only when a value moved, after refusing a candidate that is not a fixed point of its own default read',
      armedBy: ARM,
      note: 'capturedAt is the instant this record was first written and every re-capture derives through it, so the record moves for no clock; head is the commit the armed capture ran at, and a default run compares every other field against this tree while taking head and capturedAt from the record it holds',
    },
    loader,
    shell,
    answerBlock,
    commands: commandsOf(),
    statement: [
      `TestbedHarnessEnvironment.loader(fixture) resolved inside this app's own nx/vitest run for both fixtures it was given, answered a ${loader.fixtures[0]?.loaderClass ?? 'unknown'} whose harness elements are ${loader.fixtures[0]?.environmentKind ?? 'unknown'} instances, and @angular/cdk is installed at ${loader.cdkVersion}.`,
      `The panel shell is mounted at ${shell.mount.file}:${String(shell.mount.line)} and renders one <${shell.rendered.tagName.toLowerCase()} class="${shell.rendered.className ?? ''}"> carrying ${String(shell.controls.length)} control class(es); a sibling placed beside it is inside that element: ${String(shell.sibling.insideTheShellElement)}.`,
      `The answer block is mounted by ${String(answerBlock.templates.length)} explainer templates across ${String(answerBlock.templates.reduce((total, template) => total + template.lines.length, 0))} line(s), renders one <${answerBlock.rendered.tagName.toLowerCase()} data-testid="${answerBlock.rendered.dataTestid ?? ''}" class="${answerBlock.rendered.className ?? ''}"> for a non-empty answer, and ${String(answerBlock.empty.paragraphs)} paragraph(s) for an empty one.`,
    ].join(' '),
  };
}

// --------------------------------------------------------------------- pins ----

function fail(message: string): never {
  throw new Error(message);
}

/** A deep copy, so a mutant is planted on a copy and the file on disk is never touched. */
function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

/**
 * The first place two values differ, as `path: recorded -> live`, so a stale reading is named by the
 * group it belongs to rather than reported as a difference somewhere in a record of several hundred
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
  if (
    left !== null &&
    right !== null &&
    typeof left === 'object' &&
    typeof right === 'object'
  ) {
    const object = left as Record<string, unknown>;
    const other = right as Record<string, unknown>;
    for (const key of [
      ...new Set([...Object.keys(object), ...Object.keys(other)]),
    ].sort()) {
      const found = firstDifference(
        object[key],
        other[key],
        at === '' ? key : `${at}.${key}`,
      );
      if (found !== '') return found;
    }
    return at;
  }
  return `${at}: ${JSON.stringify(left)} -> ${JSON.stringify(right)}`;
}

/**
 * The record's own shape and internal agreement, checked before anything is compared: four reading
 * groups, two loader fixtures that both resolved, a shell with its three controls and a sibling
 * outside them, six templates every one of which carries a mount line, and one rendered paragraph
 * whose class is the class a site passes.
 */
function pinIsRecord(record: Measurement): true {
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
  if (!ISO.test(record.capture.capturedAt)) {
    fail(
      `defect: capture.capturedAt is ${JSON.stringify(record.capture.capturedAt)}, which is not a fixed-width ISO instant`,
    );
  }
  if (!SHA.test(record.capture.head)) {
    fail(
      `defect: capture.head is ${JSON.stringify(record.capture.head)}, and the landing pre-flight compares it, full against full, to the head that lands this record`,
    );
  }
  if (record.capture.command !== CAPTURE_COMMAND) {
    fail(
      `defect: capture.command is ${JSON.stringify(record.capture.command)}, and the only command that writes this record is ${JSON.stringify(CAPTURE_COMMAND)}`,
    );
  }
  if (record.capture.check !== CHECK_COMMAND) {
    fail(
      `defect: capture.check is ${JSON.stringify(record.capture.check)}, and the unarmed form of the same command is ${JSON.stringify(CHECK_COMMAND)}`,
    );
  }
  if (record.capture.armedBy !== ARM) {
    fail(
      `defect: capture.armedBy is ${JSON.stringify(record.capture.armedBy)}`,
    );
  }

  const loader = record.loader;
  if (loader.fixtures.length !== 2) {
    fail(
      `defect: the loader was read for ${String(loader.fixtures.length)} fixture(s), and this milestone hangs on two — the panel surface and the answer block`,
    );
  }
  for (const fixture of loader.fixtures) {
    assertHinge(fixture.hinge);
    if (fixture.loaderClass === '') {
      fail(
        `defect: ${fixture.fixture}.loaderClass is empty, so the record names no answer`,
      );
    }
    if (fixture.environmentKind === '') {
      fail(
        `defect: ${fixture.fixture}.environmentKind is empty, so the record names no environment`,
      );
    }
    if (fixture.getAllHarnesses.count === 0) {
      fail(
        `defect: ${fixture.fixture} names a harness the loader saw nothing for, so the element it mounts is unrecorded`,
      );
    }
    if (fixture.getHarness.kind !== fixture.environmentKind) {
      fail(
        `defect: ${fixture.fixture} reads ${JSON.stringify(fixture.environmentKind)} from getAllHarnesses and ${JSON.stringify(fixture.getHarness.kind)} from getHarness`,
      );
    }
  }

  const shell = record.shell;
  if (shell.controls.length !== 3) {
    fail(
      `defect: the shell's element carries ${String(shell.controls.length)} control class(es) — ${JSON.stringify(shell.controls.map((control) => control.className))} — and the shell's own template renders three`,
    );
  }
  for (const control of shell.controls) {
    if (!control.className.startsWith('panel-shell-')) {
      fail(
        `defect: the shell's control ${JSON.stringify(control.className)} is not one of its own class names`,
      );
    }
  }
  if (shell.sibling.insideTheShellElement) {
    fail(
      'defect: the record states the sibling beside the shell is inside the .panel-shell element, and what was measured is that it is outside it',
    );
  }
  if (shell.sibling.foundInsideTheShellElement !== 0) {
    fail(
      `defect: ${String(shell.sibling.foundInsideTheShellElement)} sibling node(s) were found inside the .panel-shell element, and the record states none`,
    );
  }
  if (
    shell.mount.line < 1 ||
    !shell.mount.source.includes('<app-panel-shell')
  ) {
    fail(
      `defect: the shell's mount is cited as ${shell.mount.file}:${String(shell.mount.line)} carrying ${JSON.stringify(shell.mount.source)}, which is not the line that mounts it`,
    );
  }
  if (shell.rendered.className !== 'panel-shell') {
    fail(
      `defect: the shell rendered the class ${JSON.stringify(shell.rendered.className)}, and the element its own template renders is .panel-shell`,
    );
  }

  const block = record.answerBlock;
  if (block.templates.length !== 6) {
    fail(
      `defect: the record names ${String(block.templates.length)} template(s) mounting <app-answer>, and six explainer surfaces carry it — ${JSON.stringify(block.templates.map((template) => template.file))}`,
    );
  }
  for (const template of block.templates) {
    if (template.lines.length === 0 || template.sources.length === 0) {
      fail(
        `defect: ${template.file} is named as a template that mounts <app-answer> and carries no line that does`,
      );
    }
    for (const source of template.sources) {
      if (!/<app-answer\b/.test(source)) {
        fail(
          `defect: ${template.file} cites ${JSON.stringify(source)}, which is not a line that mounts <app-answer>`,
        );
      }
    }
  }
  if (block.templates.some((template) => template.file === SUITE_REL)) {
    fail(
      'defect: the record names this spec as a template that mounts <app-answer>, and its own host template is not a surface',
    );
  }
  if (block.rendered.tagName.toLowerCase() !== 'p') {
    fail(
      `defect: the block rendered a <${block.rendered.tagName.toLowerCase()}>, and the paragraph is what every site renders`,
    );
  }
  if (block.rendered.dataTestid !== ANSWER_TESTID) {
    fail(
      `defect: the block rendered data-testid=${JSON.stringify(block.rendered.dataTestid)}, and every site keeps data-testid="${ANSWER_TESTID}"`,
    );
  }
  if (block.rendered.className !== block.classPassed) {
    fail(
      `defect: the block rendered the class ${JSON.stringify(block.rendered.className)} where the sites pass ${JSON.stringify(block.classPassed)}`,
    );
  }
  if (block.rendered.text !== ANSWER) {
    fail(
      `defect: the block rendered ${JSON.stringify(block.rendered.text)}, and every reading is taken with ${JSON.stringify(ANSWER)}`,
    );
  }
  if (!block.rendered.markup.includes(`data-testid="${ANSWER_TESTID}"`)) {
    fail(
      `defect: the rendered markup does not carry data-testid="${ANSWER_TESTID}": ${block.rendered.markup}`,
    );
  }
  if (block.empty.paragraphs !== 0) {
    fail(
      `defect: the record states ${String(block.empty.paragraphs)} paragraph(s) for an empty answer, and the block renders none`,
    );
  }
  if (block.empty.childElements !== 0) {
    fail(
      `defect: the record states ${String(block.empty.childElements)} child element(s) for an empty answer, and the block renders no element at all`,
    );
  }

  const commands = record.commands;
  if (commands.capture !== record.capture.command) {
    fail(
      'defect: commands.capture and capture.command state different commands',
    );
  }
  if (commands.check !== record.capture.check) {
    fail('defect: commands.check and capture.check state different commands');
  }
  if (
    !commands.capture.includes(ARM) ||
    !commands.capture.includes(SUITE_REL)
  ) {
    fail(
      `defect: commands.capture does not name this suite and the arm: ${commands.capture}`,
    );
  }
  if (commands.check.includes(`${CAPTURE_ENV}=`)) {
    fail(
      `defect: commands.check carries the arm, and the check is the unarmed form of the capture: ${commands.check}`,
    );
  }
  if (record.statement.length < 240) {
    fail(
      'defect: the record states no statement, so what was read is left for a reader to assemble',
    );
  }
  return true;
}

/** The record compared with what this head reads, field by field, naming the first difference. */
function pinLive(record: Measurement, live: Measurement): true {
  pinIsRecord(record);
  pinIsRecord(live);
  const difference = firstDifference(record, live, '');
  if (difference !== '') {
    fail(
      `${RECORD_REL} is not what this head reads: ${difference} — re-capture with ${CAPTURE_COMMAND}`,
    );
  }
  return true;
}

/**
 * The failure a pin raises on a value, so a mutant's evidence is the assertion's own message rather
 * than the wrapper a `not.toThrow` puts around it.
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

// ------------------------------------------------------------------ the file ----

function canonical(record: Measurement): string {
  return `${JSON.stringify(record, null, 2)}\n`;
}

function currentInstant(): string {
  return new Date().toISOString();
}

/** The instant the committed record was first written, or now when there is none. */
function recordedInstant(text: string): string {
  const parsed = JSON.parse(text) as { capture?: { capturedAt?: unknown } };
  const capturedAt = parsed.capture?.capturedAt;
  return typeof capturedAt === 'string' && ISO.test(capturedAt)
    ? capturedAt
    : currentInstant();
}

// --------------------------------------------------------------- the harness ----

/**
 * What the two harness facts measured, held for the writer. A record is only taken by a run that has
 * both, and a run that could not load a harness or could not write a file reddens naming which.
 */
const PROVEN: { loader: Hinge | null; file: string | null } = {
  loader: null,
  file: null,
};

function harness(): void {
  if (PROVEN.loader === null) {
    fail(
      'the armed writer refused to write: this run has not proved that TestbedHarnessEnvironment.loader(fixture) resolves here, so no record is taken',
    );
  }
  if (PROVEN.file === null) {
    fail(
      'the armed writer refused to write: this run has not proved that a spec here can write a file under research/raw/, so no record is taken',
    );
  }
}

/**
 * The armed capture: derive, compare, write only when a value moved, so two armed runs leave the
 * file byte-identical and a default run never writes at all. The candidate must be a fixed point of
 * this suite's own default read — a writer that derived a different shape from its reader would
 * write bytes its own default run calls wrong, silently.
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
  const capturedAt = present ? recordedInstant(before) : currentInstant();
  const head = gitHead(fs);
  if (!SHA.test(head)) {
    fail(
      `armed capture refused: the commit could not be read from ${ROOT}/.git (it answered ${JSON.stringify(head)}), and capture.head is the head a landing compares this record against. Nothing was written.`,
    );
  }
  const live = await derive(capturedAt, head);
  pinIsRecord(live);
  const candidate = canonical(live);
  let moved = 'the record had not been written';
  if (present && before === candidate) moved = '';
  else if (present) {
    moved = `the record moved: ${firstDifference(JSON.parse(before), live, '')}`;
  }
  if (moved === '') return { wrote: false, moved, text: before };
  const fixedPoint = await derive(live.capture.capturedAt, live.capture.head);
  if (canonical(fixedPoint) !== candidate) {
    fail(
      "armed capture refused: the bytes it would write fail this suite's own default read, so the capture does not derive through the pin its reader holds. Nothing was written.",
    );
  }
  fs.writeFileSync(RECORD_PATH, candidate);
  return { wrote: true, moved, text: fs.readFileSync(RECORD_PATH, 'utf8') };
}

// -------------------------------------------------------------------- tests ----

describe('the hinge', () => {
  it('resolves TestbedHarnessEnvironment.loader(fixture) inside this app’s own run and answers a HarnessLoader', () => {
    const fixture = mount(PanelShellComponent);
    const hinge = hingeOf(fixture);
    console.log(`hinge: ${JSON.stringify(hinge)}`);
    assertHinge(hinge);
    PROVEN.loader = hinge;
  });

  it('answers the same loader for a second fixture mounting AnswerBlockComponent, whose harness the loader finds', async () => {
    const fixture = mount(AnswerHostComponent);
    fixture.componentRef.setInput('value', ANSWER);
    fixture.componentRef.setInput('className', 'ai-answer');
    fixture.detectChanges();
    const hinge = hingeOf(fixture);
    assertHinge(hinge);
    const loader = TestbedHarnessEnvironment.loader(fixture);
    const found = await loader.getAllHarnesses(AnswerBlockHarness);
    expect(
      found.length,
      'getAllHarnesses(AnswerBlockHarness) over a fixture mounting <app-answer>',
    ).toBe(1);
    console.log(
      `hinge: ${String(found.length)} harness(es) for a fixture mounting the answer block, answered by ${loader.constructor.name}`,
    );
  });
});

describe('the harness', () => {
  it('writes one file under research/raw/ from a spec this project runs, and removes it', async () => {
    const fs = await nodeFs();
    expect(fs.existsSync(`${ROOT}/research/raw`)).toBe(true);
    fs.writeFileSync(PROBE_PATH, PROBE_TEXT);
    expect(fs.existsSync(PROBE_PATH)).toBe(true);
    const readBack = fs.readFileSync(PROBE_PATH, 'utf8');
    expect(readBack).toBe(PROBE_TEXT);
    fs.unlinkSync(PROBE_PATH);
    expect(fs.existsSync(PROBE_PATH)).toBe(false);
    PROVEN.file = readBack;
    console.log(
      `proved: wrote ${PROBE_REL} (${String(readBack.length)} characters), read it back byte for byte and removed it`,
    );
  });
});

// The armed run is declared after the harness, so both facts have been asserted by the time the
// writer asks for them.
if (ARMED) {
  describe('the measurement, armed', () => {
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

describe('the measurement', () => {
  it('is a read: a default run leaves the record byte-identical', async () => {
    const fs = await nodeFs();
    expect(fs.existsSync(RECORD_PATH)).toBe(true);
    const before = fs.readFileSync(RECORD_PATH, 'utf8');
    const record = JSON.parse(before) as Measurement;
    await derive(record.capture.capturedAt, record.capture.head);
    expect(fs.readFileSync(RECORD_PATH, 'utf8')).toBe(before);
  });

  it('is exactly what this head reads: the loader, the shell, the block and the commands', async () => {
    const fs = await nodeFs();
    const record = JSON.parse(
      fs.readFileSync(RECORD_PATH, 'utf8'),
    ) as Measurement;
    const live = await derive(record.capture.capturedAt, record.capture.head);
    expect(() => pinLive(record, live)).not.toThrow();
    expect(live.loader.fixtures.map((fixture) => fixture.fixture)).toEqual([
      'PanelShellComponent',
      'AnswerHostComponent',
    ]);
    console.log(
      `${RECORD_REL}: ${String(live.loader.fixtures.length)} loader reading(s), ${String(live.shell.controls.length)} shell control(s), ${String(live.answerBlock.templates.length)} template(s) mounting the block, ${String(live.answerBlock.empty.paragraphs)} paragraph(s) for an empty answer`,
    );
  });

  it('is serialized as the capture writes it, so a re-capture would move no byte', async () => {
    const fs = await nodeFs();
    const text = fs.readFileSync(RECORD_PATH, 'utf8');
    expect(text).toBe(canonical(JSON.parse(text) as Measurement));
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
  it('a loader that answered no getAllHarnesses reddens the hinge, naming the method', () => {
    const genuine = hingeOf(mount(PanelShellComponent));
    expect(() => assertHinge(genuine)).not.toThrow();
    // A value the loader did not produce: an object with one of the two methods, and nothing that
    // could answer a harness query.
    const mutant = readLoader({ getHarness: () => undefined });
    expect(mutant.getAllHarnesses).toBe('undefined');
    const failure = reddens(
      () => assertHinge(mutant),
      'a loader answering getHarness and no getAllHarnesses',
    );
    expect(failure.message).toContain('"getAllHarnesses":"undefined"');
    console.log(
      `no-getAllHarnesses mutant: ${failure.message.split('\n')[0] ?? ''}`,
    );
  });

  it('a record naming one template reddens the pin, naming the templates it lost', async () => {
    const fs = await nodeFs();
    const record = JSON.parse(
      fs.readFileSync(RECORD_PATH, 'utf8'),
    ) as Measurement;
    expect(() => pinIsRecord(record)).not.toThrow();
    const mutant = clone(record);
    (mutant.answerBlock as { templates: readonly TemplateRow[] }).templates =
      mutant.answerBlock.templates.slice(0, 1);
    const failure = reddens(
      () => pinIsRecord(mutant),
      'a record naming one template where six surfaces mount the block',
    );
    expect(failure.message).toContain('1 template(s) mounting <app-answer>');
    expect(failure.message).toContain('six explainer surfaces carry it');
    console.log(`one-template mutant: ${failure.message.split('\n')[0] ?? ''}`);
  });

  it('a record whose loader reading names no environment kind reddens the pin', async () => {
    const fs = await nodeFs();
    const record = JSON.parse(
      fs.readFileSync(RECORD_PATH, 'utf8'),
    ) as Measurement;
    const mutant = clone(record);
    const row = mutant.loader.fixtures[0];
    expect(row).toBeDefined();
    if (row === undefined) return;
    (row as { environmentKind: string }).environmentKind = '';
    const failure = reddens(
      () => pinIsRecord(mutant),
      'a loader reading that names no environment',
    );
    expect(failure.message).toContain('environmentKind is empty');
    expect(() => pinIsRecord(record)).not.toThrow();
    console.log(
      `no-environment mutant: ${failure.message.split('\n')[0] ?? ''}`,
    );
  });

  it('a record stating the sibling is inside the shell element reddens the pin', async () => {
    const fs = await nodeFs();
    const record = JSON.parse(
      fs.readFileSync(RECORD_PATH, 'utf8'),
    ) as Measurement;
    const mutant = clone(record);
    (
      mutant.shell.sibling as { insideTheShellElement: boolean }
    ).insideTheShellElement = true;
    const failure = reddens(
      () => pinIsRecord(mutant),
      'a record stating a sibling beside the shell is inside the shell element',
    );
    expect(failure.message).toContain('is inside the .panel-shell element');
    expect(() => pinIsRecord(record)).not.toThrow();
    console.log(
      `sibling-inside mutant: ${failure.message.split('\n')[0] ?? ''}`,
    );
  });

  it('one moved byte in a recorded reading reddens the live pin, naming the group', async () => {
    const fs = await nodeFs();
    const record = JSON.parse(
      fs.readFileSync(RECORD_PATH, 'utf8'),
    ) as Measurement;
    const live = await derive(record.capture.capturedAt, record.capture.head);
    expect(() => pinLive(record, live)).not.toThrow();
    const mutant = clone(record);
    const moved = mutant.answerBlock.rendered.markup.replace(
      'class="',
      'class="moved ',
    );
    expect(moved).not.toBe(mutant.answerBlock.rendered.markup);
    (mutant.answerBlock.rendered as { markup: string }).markup = moved;
    const failure = reddens(
      () => pinLive(mutant, live),
      'a recorded markup a re-render did not reproduce',
    );
    expect(failure.message).toContain('answerBlock.rendered.markup');
    expect(failure.message).toContain(CAPTURE_COMMAND);
    console.log(`moved-markup mutant: ${failure.message.split('\n')[0] ?? ''}`);
  });

  it('an unproven loader read reddens the writer, naming the fact the run is missing', async () => {
    const proved = PROVEN.loader;
    PROVEN.loader = null;
    const failure = await captureRecord().then(
      (): Error | null => null,
      (error: unknown): Error =>
        error instanceof Error ? error : new Error(String(error)),
    );
    PROVEN.loader = proved;
    expect(failure).not.toBeNull();
    expect(failure?.message).toContain(
      'has not proved that TestbedHarnessEnvironment.loader(fixture) resolves here',
    );
    expect(failure?.message).toContain('no record is taken');
    console.log(
      `unproven-loader mutant: ${failure?.message.split('\n')[0] ?? ''}`,
    );
  });
});
