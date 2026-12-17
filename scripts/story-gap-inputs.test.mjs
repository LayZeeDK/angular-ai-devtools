// M076 T001 — measure the recorded story index and component names and publish the fixture pair.
//
// The milestone is a join over two recorded inputs and one new panel surface: no Storybook
// application exists at this head and nothing is installed. The story side is the story index M075
// recorded verbatim in `research/raw/m075-storybook-preview.json`, `fixture.storyIndex`: three
// entries with only `id` and `title`. The component side is the record shape
// `extension/component-search.js` already reads (`{ components: [{ name, instanceCount }], source }`)
// over the two names M047 measured in `research/raw/m047-names-and-absences.json`: `app-counter` for
// the fixture's counter component (`per-check-host-tag`) and `app` for its App class
// (`per-check-class-name`). Each `instanceCount` is `null` because M047 recorded names and not
// counts, so no count is invented (N1).
//
// The join key rule is the one SC1 and SC2 state: a story's derived component name is the leading
// segment of its `id` before the first `--`, or the whole `id` where it carries none, compared
// code-point for code-point with a component's `name`; the human `title` is never the key. Over the
// recorded pair every component is uncovered and every story names an unknown component.
//
// The record this suite publishes, `research/raw/m076-story-gap-inputs.json`, carries the schema,
// milestone and task, the question, the capture block, the three story entries verbatim with their
// derived component names, the recorded component record with the record and sources it is measured
// from, the derived gaps the pair yields and the measured counts and absences a later task pays:
// panel surfaces, loader keys, ordered paths, digest rows, the M075 pane's sentences, the declared
// bundle ceiling over its baseline, the content-script declarations, the eleven `.stories.*` files
// this tree carries (five design-system stories and six showcase stories) and the story-gap grep
// reading this head carries (exit 1 with 0 matches before the join existed, exit 0 with 278 matches
// at this head). Every count is re-measured from the tree on every run.
//
// A default run is a read: it derives every field from the recorded inputs and the tree, asserts the
// committed record is exactly that derivation, and hashes the record before and after so its own
// bytes did not move.
//
//   node --test scripts/story-gap-inputs.test.mjs
//
// `M076_CAPTURE=1` arms the one write. It re-derives, writes only when a value moved, refuses to
// write a candidate that is not the fixed point of its own default derivation, and leaves the bytes
// untouched on a second armed run:
//
//   M076_CAPTURE=1 node --test scripts/story-gap-inputs.test.mjs
//
// `capture.head` is the commit the capture ran at, read from `git rev-parse HEAD` when the record is
// first made and held to `capture.head` on every later run rather than to whatever HEAD now is.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createContext, runInContext } from 'node:vm';
import { describe, it } from 'node:test';

const SELF_PATH = fileURLToPath(import.meta.url);
const ROOT = join(dirname(SELF_PATH), '..');

const SUITE_REL = 'scripts/story-gap-inputs.test.mjs';
const RECORD_REL = 'research/raw/m076-story-gap-inputs.json';
const RECORD_PATH = join(ROOT, ...RECORD_REL.split('/'));

/** The two recorded inputs the fixture pair is measured from. */
const STORY_RECORD_REL = 'research/raw/m075-storybook-preview.json';
const NAMES_RECORD_REL = 'research/raw/m047-names-and-absences.json';

/** The shipped reader of the component record shape, run in a bare context to prove the shape. */
const COMPONENT_SEARCH_REL = 'extension/component-search.js';

/** The tree files the measured counts and absences are re-read from. */
const MANIFEST_REL = 'extension/manifest.json';
const ROUTES_REL = 'apps/angular-ai-devtools/src/app/app.routes.ts';
const DEMO_REL = 'apps/angular-ai-devtools/src/app/panel-demo.ts';
const DIGEST_REL = 'extension/copy-digest.json';
const PANE_REL = 'apps/angular-ai-devtools/src/app/panel-story-index.ts';
const BUDGET_REL = 'scripts/panel-bundle-budget.test.mjs';

/** The two rows this task lands beside the suite and the record. */
const RECORDINGS_REL = 'scripts/recordings.json';
const GATE_REL = 'scripts/gate-integrity.test.mjs';

/**
 * The three files this task authors or edits under `scripts/`, excluded from the story-gap grep so
 * the absence is measured over the tree's other product code and not over a task's own paperwork.
 */
const OWN_GREP_EXCLUSIONS = [SUITE_REL, RECORDINGS_REL, GATE_REL];

const SCHEMA = 'm076-story-gap-inputs/v1';
const MILESTONE = 'M076';
const TASK = 'T001';
const QUESTION =
  'Which story index and component names does this head record, what component names does the join key rule derive from the recorded story ids, what gaps does the pair yield, and which panel, bundle and absence counts does this head measure?';

/** The commands this record is held to, recorded in it so a reader runs what produced it. */
const CAPTURE_ENV = 'M076_CAPTURE';
const ARM = `${CAPTURE_ENV}=1`;
const CHECK_COMMAND = `node --test ${SUITE_REL}`;
const CAPTURE_COMMAND = `${ARM} ${CHECK_COMMAND}`;
const ARMED = String(process.env[CAPTURE_ENV] ?? '').trim() === '1';

/** The full SHA this record accepts for a head. */
const SHA = /^[0-9a-f]{40}$/;

/** The exact bytes the record is serialised as, so a re-capture reproduces them. */
const RECORD_TEXT_AT_LOAD = existsSync(RECORD_PATH)
  ? readFileSync(RECORD_PATH, 'utf8')
  : null;
const RECORD_SHA_AT_LOAD =
  RECORD_TEXT_AT_LOAD === null ? null : sha256(RECORD_TEXT_AT_LOAD);

/**
 * The bytes the read-only pin holds the file to. An armed run re-bases this after its own write; a
 * default run leaves it at the bytes the file carried at load.
 */
let baseline = RECORD_SHA_AT_LOAD;

// ------------------------------------------------------------------- helpers ----

/** @param {string} rel @returns {string} */
function readText(rel) {
  return readFileSync(join(ROOT, ...rel.split('/')), 'utf8');
}

/** @param {Buffer | string} bytes @returns {string} */
function sha256(bytes) {
  return createHash('sha256').update(bytes).digest('hex');
}

/** @param {unknown} value @returns {boolean} */
function isObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

/** @template T @param {T} value @returns {T} */
function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

/**
 * The one canonical serialisation this record is written as: two-space indentation, one trailing
 * newline, so an armed run that changes nothing cannot change a byte.
 * @param {unknown} record
 * @returns {string}
 */
function canonical(record) {
  return `${JSON.stringify(record, null, 2)}\n`;
}

/**
 * One read-only git invocation, the only way this suite asks the tree a question git answers.
 * @param {string[]} args
 * @returns {{ status: number | null, stdout: string, stderr: string }}
 */
function git(args) {
  const result = spawnSync('git', args, {
    cwd: ROOT,
    encoding: 'utf8',
    maxBuffer: 256 * 1024 * 1024,
  });
  assert.equal(
    result.error,
    undefined,
    `git ${args.join(' ')} could not run: ${result.error?.message ?? ''}`,
  );
  return {
    status: result.status,
    stdout: String(result.stdout ?? ''),
    stderr: String(result.stderr ?? ''),
  };
}

/** The commit this checkout stands at, read from git rather than typed. @returns {string} */
function gitHead() {
  const run = git(['rev-parse', 'HEAD']);
  assert.equal(
    run.status,
    0,
    `git rev-parse HEAD exited ${String(run.status)}: ${run.stderr.trim()}`,
  );
  const head = run.stdout.trim();
  assert.match(
    head,
    SHA,
    `git rev-parse HEAD answered ${JSON.stringify(head)}, which is not a full SHA`,
  );
  return head;
}

/**
 * The join key rule: a story's derived component name is the leading segment of its id before the
 * first `--`, or the whole id where it carries none. The title is never read.
 * @param {string} id
 * @returns {string}
 */
function componentNameOf(id) {
  const at = id.indexOf('--');
  return at === -1 ? id : id.slice(0, at);
}

/**
 * The two measured names the M047 record carries, read from the quoted fixture names its sources
 * yield rather than typed here: `per-check-host-tag` yields `app-counter` and
 * `per-check-class-name` yields `app`.
 * @returns {Array<{ id: string, pointer: string, name: string }>}
 */
function measuredNames() {
  const record = JSON.parse(readText(NAMES_RECORD_REL));
  const sources = Array.isArray(record.sources) ? record.sources : [];
  const pick = (/** @type {string} */ id) => {
    const source = sources.find(
      (/** @type {any} */ entry) => entry && entry.id === id,
    );
    assert.ok(
      source,
      `${NAMES_RECORD_REL} carries no source ${JSON.stringify(id)}, so the component name it measured is missing`,
    );
    const yields = String(source.yields ?? '');
    const match = /— "([^"]+)" for the fixture/.exec(yields);
    assert.ok(
      match,
      `${NAMES_RECORD_REL} source ${JSON.stringify(id)} carries no quoted fixture name in its yields: ${JSON.stringify(yields)}`,
    );
    return {
      id,
      pointer: `sources[id=${id}].yields`,
      name: match[1] ?? '',
    };
  };
  const host = pick('per-check-host-tag');
  const klass = pick('per-check-class-name');
  assert.equal(
    host.name,
    'app-counter',
    `${NAMES_RECORD_REL} measures ${JSON.stringify(host.name)} for per-check-host-tag, where the fixture's counter component was measured as "app-counter"`,
  );
  assert.equal(
    klass.name,
    'app',
    `${NAMES_RECORD_REL} measures ${JSON.stringify(klass.name)} for per-check-class-name, where the fixture's App class was measured as "app"`,
  );
  return [host, klass];
}

/**
 * What one literal the M075 pane writes is: a `label` is a prefix a value is appended to, a `word`
 * is a single token, and a `sentence` is anything with whitespace in it that is not a label. The
 * pane must carry no sentence-shaped literal.
 * @param {string} text
 * @returns {'label' | 'word' | 'sentence'}
 */
function kindOf(text) {
  const colon = text.indexOf(':');
  if (colon < 0) return /\s/.test(text) ? 'sentence' : 'word';
  const tail = text
    .slice(colon + 1)
    .replace(/\$\{[^}]*\}/g, '')
    .trim();
  return tail === '' ? 'label' : 'sentence';
}

/**
 * The sentence-shaped literals one pane file declares, with comments stripped so prose is not read
 * as rendered copy.
 * @param {string} rel
 * @returns {string[]}
 */
function paneSentencesOf(rel) {
  const code = readText(rel)
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\/\/[^\n]*/g, '');
  const literals = [...code.matchAll(/(['"])([^'"\n]*)\1/g)].map(
    (match) => match[2] ?? '',
  );
  const templates = [...code.matchAll(/`([^`\n]*)`/g)].map(
    (match) => match[1] ?? '',
  );
  return [...literals, ...templates]
    .filter((text) => text !== '')
    .filter((text) => kindOf(text) === 'sentence');
}

/**
 * The panel's declared bundle reading, parsed from the shipped budget suite's own constants rather
 * than typed here: the pre-milestone baseline, the cumulative declared move and the ceiling their
 * sum computes.
 * @returns {{ milestone: string, baselineKb: number, declaredMoveKb: number, ceilingKb: number }}
 */
function measureBundle() {
  const text = readText(BUDGET_REL);
  const baseline =
    /export const PRE_MILESTONE_INITIAL_KB = ([0-9]+(?:\.[0-9]+)?);/.exec(text);
  const move =
    /export const MILESTONE_BUDGET_MOVE = \{[\s\S]*?costKb: ([0-9]+(?:\.[0-9]+)?),/.exec(
      text,
    );
  const milestone =
    /export const MILESTONE_BUDGET_MOVE = \{[\s\S]*?milestone: '([^']+)',/.exec(
      text,
    );
  assert.ok(baseline, `${BUDGET_REL} declares no PRE_MILESTONE_INITIAL_KB`);
  assert.ok(move, `${BUDGET_REL} declares no MILESTONE_BUDGET_MOVE.costKb`);
  assert.ok(
    milestone,
    `${BUDGET_REL} declares no MILESTONE_BUDGET_MOVE.milestone`,
  );
  const baselineKb = Number(baseline[1]);
  const declaredMoveKb = Number(move[1]);
  const ceilingKb = Math.round((baselineKb + declaredMoveKb) * 100) / 100;
  return {
    milestone: milestone[1] ?? '',
    baselineKb,
    declaredMoveKb,
    ceilingKb,
  };
}

/**
 * Every measured count and absence, re-derived from the tree on every run and never typed here.
 * @returns {Record<string, any>}
 */
function measureCounts() {
  const routes = readText(ROUTES_REL);
  const surfacesStart = routes.indexOf('const PANEL_SURFACES = [');
  assert.ok(surfacesStart >= 0, `${ROUTES_REL} carries no PANEL_SURFACES list`);
  const surfacesEnd = routes.indexOf('];', surfacesStart);
  assert.ok(
    surfacesEnd > surfacesStart,
    `${ROUTES_REL} closes no PANEL_SURFACES list`,
  );
  const panelSurfaces = routes
    .slice(surfacesStart, surfacesEnd)
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line.startsWith("'") && line.endsWith(',')).length;

  const demo = readText(DEMO_REL);
  const loadersStart = demo.indexOf('const LOADERS');
  assert.ok(loadersStart >= 0, `${DEMO_REL} carries no LOADERS map`);
  const factsStart = demo.indexOf('const FACTS', loadersStart);
  assert.ok(
    factsStart > loadersStart,
    `${DEMO_REL} carries no FACTS block after LOADERS`,
  );
  const loaderKeys = demo
    .slice(loadersStart, factsStart)
    .split('\n')
    .filter((line) => line.includes('import(')).length;

  const writtenRoutes = [...routes.matchAll(/path: '/g)].length;
  const orderedPaths = writtenRoutes + panelSurfaces;

  const digest = JSON.parse(readText(DIGEST_REL));
  assert.ok(
    Array.isArray(digest.entries),
    `${DIGEST_REL} carries no entries list`,
  );
  const digestRows = digest.entries.length;

  const paneSentences = paneSentencesOf(PANE_REL).length;

  const manifest = JSON.parse(readText(MANIFEST_REL));
  const contentScripts = Array.isArray(manifest.content_scripts)
    ? manifest.content_scripts
    : [];
  const allFramesDeclarations = contentScripts.filter(
    (/** @type {any} */ entry) =>
      isObject(entry) && Object.hasOwn(entry, 'all_frames'),
  ).length;

  const listed = git([
    'ls-files',
    '--cached',
    '--others',
    '--exclude-standard',
  ]);
  assert.equal(
    listed.status,
    0,
    `git ls-files exited ${String(listed.status)}: ${listed.stderr.trim()}`,
  );
  const storyFiles = listed.stdout
    .split('\n')
    .map((line) => line.trim())
    .filter((file) => file !== '')
    .filter((file) => /\.stories\.[^./]+$/.test(file)).length;

  const grepArgs = [
    'grep',
    '--untracked',
    '-n',
    '-i',
    '-e',
    'story-gap',
    '-e',
    'story gap',
    '--',
    'extension',
    'apps',
    'scripts',
    ...OWN_GREP_EXCLUSIONS.map((file) => `:(exclude)${file}`),
  ];
  const grepRun = git(grepArgs);
  const grepMatches = grepRun.stdout
    .split('\n')
    .filter((line) => line.trim() !== '').length;

  return {
    panelSurfaces,
    loaderKeys,
    orderedPaths,
    digestRows,
    pane: PANE_REL,
    paneSentences,
    bundle: measureBundle(),
    contentScripts: {
      declarations: contentScripts.length,
      allFramesDeclarations,
    },
    storyFiles,
    storyGap: {
      command: `git ${grepArgs
        .map((argument) =>
          /\s/.test(argument) ? JSON.stringify(argument) : argument,
        )
        .join(' ')}`,
      excludedOwnFiles: [...OWN_GREP_EXCLUSIONS],
      exitCode: grepRun.status,
      matches: grepMatches,
    },
  };
}

/**
 * The whole record as this head derives it, through the head the record states.
 *
 * @param {string} head the commit the record was captured at
 * @param {Record<string, any>} [options] in-memory overrides the mutants apply; the default
 *   derivation reads every value from the recorded inputs and the tree
 * @returns {Record<string, any>}
 */
function derive(head, options = {}) {
  const storyRecord = JSON.parse(readText(STORY_RECORD_REL));
  const fixtureIndex = storyRecord?.fixture?.storyIndex;
  assert.ok(
    Array.isArray(fixtureIndex),
    `${STORY_RECORD_REL} carries no fixture.storyIndex list, so the recorded story index is missing`,
  );
  const entriesSource = options.storyIndexEntries ?? fixtureIndex;
  const nameOf = options.componentNameOf ?? componentNameOf;
  const entries = entriesSource.map((/** @type {any} */ entry) => ({
    id: entry.id,
    title: entry.title,
    derivedComponent: nameOf(entry.id),
  }));
  const measuredFrom = options.measuredFrom ?? measuredNames();
  const componentNames =
    options.componentNames ??
    measuredFrom.map((/** @type {any} */ entry) => entry.name);
  const components = componentNames.map((/** @type {string} */ name) => ({
    name,
    instanceCount: null,
  }));
  const componentRecord = {
    record: NAMES_RECORD_REL,
    measuredFrom,
    components,
    source: { state: 'read' },
  };
  const componentSet = new Set(componentNames);
  const storyComponentSet = new Set(
    entries.map((/** @type {any} */ entry) => entry.derivedComponent),
  );
  const uncoveredComponents = componentNames.filter(
    (/** @type {string} */ name) => !storyComponentSet.has(name),
  );
  const unknownStories = entries
    .filter(
      (/** @type {any} */ entry) => !componentSet.has(entry.derivedComponent),
    )
    .map((/** @type {any} */ entry) => ({
      id: entry.id,
      component: entry.derivedComponent,
    }));

  return {
    schema: SCHEMA,
    milestone: MILESTONE,
    task: TASK,
    question: QUESTION,
    capture: {
      command: CAPTURE_COMMAND,
      check: CHECK_COMMAND,
      records: RECORD_REL,
      head,
      armedBy: ARM,
      reading:
        'the record is read back by its unarmed run, which re-derives every field from the two recorded inputs and the tree and asserts this record is exactly that derivation while writing nothing; its head is held to capture.head rather than HEAD: the record states the commit it was captured at, and a later checkout compares the derivation against this record rather than against its own head',
    },
    storyIndex: {
      record: STORY_RECORD_REL,
      pointer: 'fixture.storyIndex',
      entries,
    },
    componentRecord,
    derived: {
      joinRule:
        "a story's derived component name is the leading segment of its id before the first --, or the whole id where it carries none; compared code-point for code-point with a component's name; the human title is never the key",
      uncoveredComponents,
      unknownStories,
    },
    measured: measureCounts(),
  };
}

/**
 * The first place two values differ, as `path: recorded <value>, derived <value>`. Arrays are walked
 * row by row and objects key by key, so a disagreement names the field and both values.
 *
 * @param {any} recorded
 * @param {any} derived
 * @param {string} at
 * @returns {string}
 */
function firstDifference(recorded, derived, at) {
  if (Array.isArray(recorded) && Array.isArray(derived)) {
    if (recorded.length !== derived.length) {
      return `${at}: recorded ${String(recorded.length)} item(s), derived ${String(derived.length)} item(s)`;
    }
    for (let index = 0; index < recorded.length; index += 1) {
      const found = firstDifference(
        recorded[index],
        derived[index],
        `${at}[${String(index)}]`,
      );
      if (found !== '') return found;
    }
    return '';
  }
  if (isObject(recorded) && isObject(derived)) {
    for (const key of [
      ...new Set([...Object.keys(recorded), ...Object.keys(derived)]),
    ]) {
      const found = firstDifference(
        recorded[key],
        derived[key],
        at === '' ? key : `${at}.${key}`,
      );
      if (found !== '') return found;
    }
    return '';
  }
  if (JSON.stringify(recorded) === JSON.stringify(derived)) return '';
  return `${at}: recorded ${JSON.stringify(recorded)}, derived ${JSON.stringify(derived)}`;
}

/**
 * The read-only comparison pin: the recorded value and the tree's reading must agree everywhere,
 * and a disagreement names the first field and both of its values.
 *
 * @param {any} recorded
 * @param {any} derived
 * @param {string} what
 * @returns {void}
 */
function assertMatches(recorded, derived, what) {
  const difference = firstDifference(recorded, derived, '');
  assert.equal(
    difference,
    '',
    `${what}: the recorded value and this head's reading first differ at ${difference}`,
  );
}

/**
 * A pin that must redden on a mutant: returns the failure the comparison raises on it.
 *
 * @param {any} recorded
 * @param {any} derived
 * @param {string} defect
 * @returns {Error}
 */
function reddens(recorded, derived, defect) {
  let failure = null;
  try {
    assertMatches(recorded, derived, defect);
  } catch (error) {
    failure = error;
  }
  assert.ok(
    failure instanceof Error,
    `"${defect}" passed its pin, so the mutation is not caught`,
  );
  return failure;
}

/** The committed record, read back from disk. @returns {Record<string, any>} */
function recorded() {
  assert.ok(
    existsSync(RECORD_PATH),
    `${RECORD_REL} is missing: run M076_CAPTURE=1 node --test ${SUITE_REL}`,
  );
  return JSON.parse(readFileSync(RECORD_PATH, 'utf8'));
}

/** The shipped component-search join, evaluated from its committed text in a bare context. */
function componentSearchJoin() {
  const context = createContext({});
  runInContext(readText(COMPONENT_SEARCH_REL), context);
  const join = context.angularAiComponentSearch?.componentSearch;
  assert.equal(
    typeof join,
    'function',
    `${COMPONENT_SEARCH_REL} publishes componentSearch on globalThis.angularAiComponentSearch`,
  );
  return join;
}

// ------------------------------------------------------------------- capture ----

/**
 * The armed capture: re-derive, compare, write only when a value moved, so two armed runs leave the
 * file byte-identical. The writer derives through the recorded head and refuses to write a
 * candidate that is not the fixed point of its own default derivation.
 *
 * @param {string} path
 * @returns {{ wrote: boolean, before: string | null, after: string | null, moved: string[] }}
 */
function captureRecord(path) {
  const present = existsSync(path);
  const beforeText = present ? readFileSync(path, 'utf8') : null;
  const before = beforeText === null ? null : sha256(beforeText);
  const recordedValue = present ? JSON.parse(beforeText) : null;
  const head = recordedValue?.capture?.head ?? gitHead();
  const candidate = derive(head);
  /** @type {string[]} */
  const moved = [];
  if (recordedValue === null) {
    moved.push('the record had not been made');
  } else {
    const drift = firstDifference(recordedValue, candidate, '');
    if (drift !== '') moved.push(drift);
  }
  if (moved.length === 0) {
    return { wrote: false, before, after: before, moved };
  }
  const bytes = canonical(candidate);
  const check = JSON.parse(bytes);
  const self = firstDifference(check, derive(check.capture.head), '');
  assert.equal(
    self,
    '',
    `armed capture refused: the bytes it would write fail this suite's default derivation at ${self}. Nothing was written.`,
  );
  writeFileSync(path, bytes);
  return {
    wrote: true,
    before,
    after: sha256(readFileSync(path)),
    moved,
  };
}

if (ARMED) {
  describe('the fixture pair, armed', () => {
    it('M076_CAPTURE=1 re-derives, writes only what moved, and a second armed run changes no byte', (t) => {
      const first = captureRecord(RECORD_PATH);
      t.diagnostic(
        first.wrote
          ? `armed run wrote ${RECORD_REL}; moved: ${first.moved.slice(0, 4).join('; ')}`
          : 'armed run: nothing moved, nothing written',
      );
      assert.equal(
        first.after,
        sha256(readFileSync(RECORD_PATH)),
        'the bytes the armed run reports are not the bytes on disk',
      );
      const second = captureRecord(RECORD_PATH);
      assert.equal(
        second.wrote,
        false,
        `the second armed run wrote, and nothing had moved: ${second.moved.slice(0, 4).join('; ')}`,
      );
      assert.equal(
        second.after,
        first.after,
        'a second armed run changed the record, so the re-capture is not idempotent',
      );
      t.diagnostic(
        `armed idempotence: ${String(readFileSync(RECORD_PATH).length)} bytes, sha256 ${String(second.after)} before and after the second run`,
      );
      baseline = sha256(readFileSync(RECORD_PATH));
    });
  });
}

// ------------------------------------------------------------- the fixture pair ----

describe('the recorded fixture pair', () => {
  it('unarmed: the record is exactly what this head derives from the recorded inputs and the tree', (t) => {
    const record = recorded();
    assert.equal(
      record.schema,
      SCHEMA,
      `${RECORD_REL} schema is ${JSON.stringify(record.schema)}`,
    );
    assert.equal(record.milestone, MILESTONE);
    assert.equal(record.task, TASK);
    assert.equal(
      typeof record.question,
      'string',
      `${RECORD_REL} carries no question string`,
    );
    assert.ok(
      record.question.trim().length > 0,
      `${RECORD_REL} question is empty`,
    );
    const head = record.capture?.head;
    assert.match(
      String(head),
      SHA,
      `${RECORD_REL} capture.head is ${JSON.stringify(head)}, not the full commit it was captured at`,
    );
    assert.equal(
      record.capture.command,
      CAPTURE_COMMAND,
      `${RECORD_REL} capture.command is ${JSON.stringify(record.capture.command)}`,
    );
    assert.equal(record.capture.check, CHECK_COMMAND);
    assert.equal(record.capture.records, RECORD_REL);
    assert.equal(record.capture.armedBy, ARM);
    assert.ok(
      typeof record.capture.reading === 'string' &&
        record.capture.reading.includes('capture.head'),
      `${RECORD_REL} capture.reading does not state that head is held to capture.head rather than HEAD`,
    );
    const derived = derive(head);
    assertMatches(record, derived, `${RECORD_REL} against the derivation`);
    t.diagnostic(
      `record: head ${String(head)}, ${String(readFileSync(RECORD_PATH).length)} bytes, sha256 ${String(sha256(readFileSync(RECORD_PATH)))}`,
    );
  });

  it('the record carries the three story entries verbatim with their derived component names', () => {
    const record = recorded();
    const fixture = JSON.parse(readText(STORY_RECORD_REL));
    const source = fixture?.fixture?.storyIndex;
    assert.ok(
      Array.isArray(source),
      `${STORY_RECORD_REL} carries no fixture.storyIndex`,
    );
    assert.equal(
      source.length,
      3,
      `${STORY_RECORD_REL} fixture.storyIndex carries ${String(source.length)} stories, and the recorded fixture carries three`,
    );
    assert.equal(record.storyIndex.record, STORY_RECORD_REL);
    assert.equal(record.storyIndex.pointer, 'fixture.storyIndex');
    assert.equal(
      record.storyIndex.entries.length,
      source.length,
      `${RECORD_REL} carries ${String(record.storyIndex.entries.length)} story rows where the recorded index carries ${String(source.length)}`,
    );
    for (let index = 0; index < source.length; index += 1) {
      assert.equal(
        record.storyIndex.entries[index].id,
        source[index].id,
        `story row ${String(index)} id is not the id the index carries verbatim`,
      );
      assert.equal(
        record.storyIndex.entries[index].title,
        source[index].title,
        `story row ${String(index)} title is not the title the index carries verbatim`,
      );
    }
    assert.deepEqual(
      record.storyIndex.entries.map(
        (/** @type {any} */ entry) => entry.derivedComponent,
      ),
      ['storybook-fixture', 'storybook-fixture', 'example'],
      `the join key rule derives ${JSON.stringify(record.storyIndex.entries.map((/** @type {any} */ entry) => entry.derivedComponent))} from the three recorded ids, where storybook-fixture and example are the measured names`,
    );
    assert.deepEqual(
      record.storyIndex.entries.map((/** @type {any} */ entry) => entry.id),
      [
        'storybook-fixture--default',
        'storybook-fixture--labeled',
        'example--default',
      ],
      'the story rows keep the index order and the exact ids it carries',
    );
    assert.equal(
      record.storyIndex.entries[0].title,
      record.storyIndex.entries[1].title,
      'two entries sharing a title stay two rows in the recorded index',
    );
    assert.equal(
      record.storyIndex.entries[2].title,
      'storybook-fixture--labeled',
      'the third entry carries its title verbatim and the title is never the join key',
    );
    assert.equal(componentNameOf('example'), 'example');
    assert.equal(
      componentNameOf('a--b--c'),
      'a',
      'the join key is the leading segment before the first --',
    );
    assert.equal(
      componentNameOf('plain'),
      'plain',
      'an id carrying no -- derives the whole id',
    );
  });

  it('the component record is the shape component-search.js reads, with app-counter and app and no invented count', () => {
    const record = recorded();
    const measured = measuredNames();
    assert.deepEqual(
      measured.map((entry) => entry.name),
      ['app-counter', 'app'],
      'the two measured component names are app-counter and app',
    );
    const componentRecord = record.componentRecord;
    assert.equal(componentRecord.record, NAMES_RECORD_REL);
    assert.deepEqual(
      componentRecord.measuredFrom,
      measured,
      `${RECORD_REL} componentRecord.measuredFrom is not the two M047 source readings`,
    );
    assert.deepEqual(
      componentRecord.components,
      [
        { name: 'app-counter', instanceCount: null },
        { name: 'app', instanceCount: null },
      ],
      `${RECORD_REL} componentRecord.components is ${JSON.stringify(componentRecord.components)}, where the two measured names carry null counts because M047 recorded no count`,
    );
    assert.deepEqual(
      componentRecord.source,
      { state: 'read' },
      `${RECORD_REL} componentRecord.source is not the readable source component-search.js reads`,
    );
    const join = componentSearchJoin();
    const answer = JSON.parse(JSON.stringify(join(componentRecord, '')));
    assert.equal(
      answer.state,
      'listed',
      `extension/component-search.js answers ${JSON.stringify(answer.state)} over the recorded component record, where the readable list is listed`,
    );
    assert.equal(answer.matched, 2, 'both recorded components are rows');
    assert.deepEqual(
      answer.rows,
      [
        { name: 'app-counter', instanceCount: null },
        { name: 'app', instanceCount: null },
      ],
      'component-search.js reads both recorded names and reports no count where the record states none',
    );
  });

  it('a join over the pair leaves both components uncovered and all three stories naming an unknown component', () => {
    const record = recorded();
    const { uncoveredComponents, unknownStories } = record.derived;
    assert.deepEqual(
      uncoveredComponents,
      ['app-counter', 'app'],
      `${RECORD_REL} derived.uncoveredComponents is ${JSON.stringify(uncoveredComponents)}, where both components carry no story`,
    );
    assert.deepEqual(
      unknownStories,
      [
        { id: 'storybook-fixture--default', component: 'storybook-fixture' },
        { id: 'storybook-fixture--labeled', component: 'storybook-fixture' },
        { id: 'example--default', component: 'example' },
      ],
      `${RECORD_REL} derived.unknownStories is ${JSON.stringify(unknownStories)}, where all three stories name a component no component record carries`,
    );
    assert.ok(
      uncoveredComponents.length >= 1,
      'the pair carries at least one component with no story',
    );
    assert.ok(
      unknownStories.length >= 1,
      'the pair carries at least one story naming an unknown component',
    );
    assert.equal(
      unknownStories.length,
      record.storyIndex.entries.length,
      'every recorded story names an unknown component',
    );
    assert.equal(
      uncoveredComponents.length,
      record.componentRecord.components.length,
      'every recorded component is uncovered',
    );
  });

  it('the measured counts and absences are re-measured from the tree and recorded', (t) => {
    const record = recorded();
    const derived = derive(record.capture.head);
    assertMatches(
      record.measured,
      derived.measured,
      `${RECORD_REL} measured against the tree's own reading`,
    );
    const measured = derived.measured;
    for (const count of [
      'panelSurfaces',
      'loaderKeys',
      'orderedPaths',
      'digestRows',
      'paneSentences',
    ]) {
      assert.equal(
        typeof measured[count],
        'number',
        `the tree derived no number for measured.${count}`,
      );
    }
    assert.ok(measured.panelSurfaces > 0, 'the panel carries surfaces');
    assert.ok(measured.loaderKeys > 0, 'the panel carries loader keys');
    assert.ok(
      measured.orderedPaths > measured.panelSurfaces,
      'the ordered path count includes the routes the table writes out beside the surfaces',
    );
    assert.ok(measured.digestRows > 0, 'the copy digest carries rows');
    assert.equal(measured.paneSentences, 0);
    assert.ok(
      measured.bundle.baselineKb > 0 &&
        measured.bundle.ceilingKb > measured.bundle.baselineKb,
      `the declared ceiling ${String(measured.bundle.ceilingKb)} does not sit over the baseline ${String(measured.bundle.baselineKb)}`,
    );
    assert.ok(
      measured.contentScripts.declarations > 0,
      'the manifest declares content scripts',
    );
    assert.equal(
      measured.contentScripts.allFramesDeclarations,
      0,
      'no content-script declaration carries all_frames',
    );
    assert.equal(
      measured.storyFiles,
      11,
      `the tree carries ${String(measured.storyFiles)} .stories.* file(s), where this head carries the eleven .stories.* files: five design-system stories and six showcase stories`,
    );
    assert.equal(
      measured.storyGap.exitCode,
      0,
      `the story-gap git grep exits ${String(measured.storyGap.exitCode)}, where this head carries the join, its surface and its suites`,
    );
    assert.equal(
      measured.storyGap.matches,
      278,
      'the story-gap git grep matches the code, route, pane and suites this head carries',
    );
    t.diagnostic(
      `measured: ${String(measured.panelSurfaces)} panel surfaces, ${String(measured.loaderKeys)} loader keys, ${String(measured.orderedPaths)} ordered paths, ${String(measured.digestRows)} digest rows, ${String(measured.paneSentences)} sentences for the M075 pane, ceiling ${String(measured.bundle.ceilingKb)} kB over ${String(measured.bundle.baselineKb)} kB, ${String(measured.contentScripts.declarations)} content-script declarations with ${String(measured.contentScripts.allFramesDeclarations)} all_frames, ${String(measured.storyFiles)} .stories.* files, story-gap grep exit ${String(measured.storyGap.exitCode)} with ${String(measured.storyGap.matches)} match(es)`,
    );
  });

  it('the manifest row and the census reason row name this suite and its arm', () => {
    const manifest = JSON.parse(readText(RECORDINGS_REL));
    assert.ok(
      Array.isArray(manifest) && manifest.length > 0,
      `${RECORDINGS_REL} is empty`,
    );
    const row = manifest.find(
      (/** @type {any} */ entry) => entry.recording === RECORD_REL,
    );
    assert.ok(row, `${RECORDINGS_REL} carries no row for ${RECORD_REL}`);
    assert.equal(
      row.suite,
      SUITE_REL,
      `${RECORDINGS_REL} row for ${RECORD_REL} names suite ${JSON.stringify(row.suite)}`,
    );
    assert.equal(
      row.arm,
      ARM,
      `${RECORDINGS_REL} row for ${RECORD_REL} names arm ${JSON.stringify(row.arm)}`,
    );
    const gate = readText(GATE_REL);
    assert.ok(
      gate.includes(`'${SUITE_REL}':`),
      `${GATE_REL} carries no SUITE_DIFF_REASONS row for ${SUITE_REL}`,
    );
  });

  it('a default run is a read: the record bytes hash the same before and after', (t) => {
    const now = sha256(readFileSync(RECORD_PATH));
    t.diagnostic(
      `${RECORD_REL} at load: ${String(Buffer.byteLength(RECORD_TEXT_AT_LOAD ?? '', 'utf8'))} bytes, sha256 ${String(RECORD_SHA_AT_LOAD)}`,
    );
    t.diagnostic(`${RECORD_REL} after the run: sha256 ${now}`);
    assert.equal(
      now,
      baseline,
      `${RECORD_REL} changed during this run, so the suite is not read-only`,
    );
  });
});

// ------------------------------------------------------------------- the mutants ----

describe('the mutants', () => {
  it('a changed derived name reddens naming storyIndex.entries[0].derivedComponent and both values', (t) => {
    const record = recorded();
    const head = record.capture.head;
    assertMatches(record, derive(head), 'the untouched derivation');
    const mutated = derive(head, {
      componentNameOf: (/** @type {string} */ id) => id,
    });
    assert.equal(
      mutated.storyIndex.entries[0].derivedComponent,
      'storybook-fixture--default',
      'the whole-id mutant derives a different component name — the bite',
    );
    const failure = reddens(
      record,
      mutated,
      'a changed derived component name',
    );
    assert.match(
      failure.message,
      /storyIndex\.entries\[0\]\.derivedComponent/,
      `the refusal must name the field that moved; it produced ${JSON.stringify(failure.message.slice(0, 400))}`,
    );
    assert.match(
      failure.message,
      /storybook-fixture/,
      `the refusal must name the recorded value; it produced ${JSON.stringify(failure.message.slice(0, 400))}`,
    );
    assert.ok(
      failure.message.includes('storybook-fixture--default'),
      `the refusal must name the mutant value; it produced ${JSON.stringify(failure.message.slice(0, 400))}`,
    );
    t.diagnostic(`changed-name mutant red: ${failure.message.split('\n')[0]}`);
  });

  it('a dropped story entry reddens naming storyIndex.entries and the row count that moved', (t) => {
    const record = recorded();
    const head = record.capture.head;
    const fixture = JSON.parse(readText(STORY_RECORD_REL));
    const mutated = derive(head, {
      storyIndexEntries: fixture.fixture.storyIndex.slice(0, 2),
    });
    assert.equal(
      mutated.storyIndex.entries.length,
      2,
      'the dropped-entry mutant derives two rows where the record carries three — the bite',
    );
    const failure = reddens(record, mutated, 'a dropped story entry');
    assert.match(
      failure.message,
      /storyIndex\.entries/,
      `the refusal must name the story rows; it produced ${JSON.stringify(failure.message.slice(0, 400))}`,
    );
    assert.match(
      failure.message,
      /recorded 3 item\(s\), derived 2 item\(s\)/,
      `the refusal must name the row counts that moved; it produced ${JSON.stringify(failure.message.slice(0, 400))}`,
    );
    t.diagnostic(`dropped-entry mutant red: ${failure.message.split('\n')[0]}`);
  });

  it('a fabricated component name reddens naming componentRecord.components[0].name and both values', (t) => {
    const record = recorded();
    const head = record.capture.head;
    const mutated = derive(head, {
      componentNames: ['app-root', 'app'],
    });
    assert.equal(
      mutated.componentRecord.components[0].name,
      'app-root',
      'the fabricated name mutant builds a component record the measurement did not carry — the bite',
    );
    const failure = reddens(record, mutated, 'a fabricated component name');
    assert.match(
      failure.message,
      /componentRecord\.components\[0\]\.name/,
      `the refusal must name the component field that moved; it produced ${JSON.stringify(failure.message.slice(0, 400))}`,
    );
    assert.ok(
      failure.message.includes('"app-counter"'),
      `the refusal must name the measured name; it produced ${JSON.stringify(failure.message.slice(0, 400))}`,
    );
    assert.ok(
      failure.message.includes('"app-root"'),
      `the refusal must name the fabricated name; it produced ${JSON.stringify(failure.message.slice(0, 400))}`,
    );
    t.diagnostic(
      `fabricated-name mutant red: ${failure.message.split('\n')[0]}`,
    );
  });

  it('a fabricated component count reddens naming componentRecord.components[0].instanceCount and both values', (t) => {
    const record = recorded();
    const head = record.capture.head;
    const mutated = clone(derive(head));
    mutated.componentRecord.components[0].instanceCount = 0;
    assert.equal(
      mutated.componentRecord.components[0].instanceCount,
      0,
      'the fabricated count mutant invents a zero count where the record states none — the bite',
    );
    const failure = reddens(record, mutated, 'a fabricated component count');
    assert.match(
      failure.message,
      /componentRecord\.components\[0\]\.instanceCount/,
      `the refusal must name the count field that moved; it produced ${JSON.stringify(failure.message.slice(0, 400))}`,
    );
    assert.match(
      failure.message,
      /recorded null, derived 0/,
      `the refusal must name the absent count against the fabricated one; it produced ${JSON.stringify(failure.message.slice(0, 400))}`,
    );
    t.diagnostic(
      `fabricated-count mutant red: ${failure.message.split('\n')[0]}`,
    );
  });

  it('a mutant changing any measured count reddens naming the count it reported against the tree reading', (t) => {
    const record = recorded();
    const derived = derive(record.capture.head);
    assertMatches(record, derived, 'the untouched record');

    /** @type {Array<[string, string, (reported: any) => void]>} */
    const cases = [
      [
        'panel surfaces',
        'measured.panelSurfaces',
        (reported) => {
          reported.measured.panelSurfaces = derived.measured.panelSurfaces + 1;
        },
      ],
      [
        'loader keys',
        'measured.loaderKeys',
        (reported) => {
          reported.measured.loaderKeys = derived.measured.loaderKeys + 1;
        },
      ],
      [
        'ordered paths',
        'measured.orderedPaths',
        (reported) => {
          reported.measured.orderedPaths = derived.measured.orderedPaths + 1;
        },
      ],
      [
        'digest rows',
        'measured.digestRows',
        (reported) => {
          reported.measured.digestRows = derived.measured.digestRows + 1;
        },
      ],
      [
        'pane sentences',
        'measured.paneSentences',
        (reported) => {
          reported.measured.paneSentences = derived.measured.paneSentences + 1;
        },
      ],
      [
        'bundle baseline',
        'measured.bundle.baselineKb',
        (reported) => {
          reported.measured.bundle.baselineKb = Number(
            (derived.measured.bundle.baselineKb + 0.01).toFixed(2),
          );
        },
      ],
      [
        'bundle ceiling',
        'measured.bundle.ceilingKb',
        (reported) => {
          reported.measured.bundle.ceilingKb = Number(
            (derived.measured.bundle.ceilingKb + 0.01).toFixed(2),
          );
        },
      ],
      [
        'bundle declared move',
        'measured.bundle.declaredMoveKb',
        (reported) => {
          reported.measured.bundle.declaredMoveKb = Number(
            (derived.measured.bundle.declaredMoveKb + 0.01).toFixed(2),
          );
        },
      ],
      [
        'content-script declarations',
        'measured.contentScripts.declarations',
        (reported) => {
          reported.measured.contentScripts.declarations =
            derived.measured.contentScripts.declarations + 1;
        },
      ],
      [
        'all_frames declarations',
        'measured.contentScripts.allFramesDeclarations',
        (reported) => {
          reported.measured.contentScripts.allFramesDeclarations = 1;
        },
      ],
      [
        'stories files',
        'measured.storyFiles',
        (reported) => {
          reported.measured.storyFiles = 1;
        },
      ],
      [
        'story-gap grep matches',
        'measured.storyGap.matches',
        (reported) => {
          reported.measured.storyGap.matches = 1;
        },
      ],
      [
        'story-gap grep exit code',
        'measured.storyGap.exitCode',
        (reported) => {
          reported.measured.storyGap.exitCode = 1;
        },
      ],
    ];

    for (const [what, field, mutate] of cases) {
      const reported = clone(record);
      mutate(reported);
      const failure = reddens(reported, derived, `a mutant ${what} count`);
      assert.ok(
        failure.message.includes(field),
        `the refusal for ${what} must name ${field}; it produced ${JSON.stringify(failure.message.slice(0, 400))}`,
      );
      const [, reportedValue] = readPath(reported, field);
      const [, treeValue] = readPath(derived, field);
      assert.notEqual(reportedValue, treeValue, `${what} must move`);
      assert.ok(
        failure.message.includes(
          `recorded ${JSON.stringify(reportedValue)}, derived ${JSON.stringify(treeValue)}`,
        ),
        `the refusal for ${what} must name the reported count ${JSON.stringify(reportedValue)} against the tree reading ${JSON.stringify(treeValue)}; it produced ${JSON.stringify(failure.message.slice(0, 400))}`,
      );
      t.diagnostic(`${what} mutant red: ${failure.message.split('\n')[0]}`);
    }
  });
});

/**
 * One value at a dotted path with array indices, for the count mutant's own message assertions.
 * @param {any} value
 * @param {string} path
 * @returns {[any, any]}
 */
function readPath(value, path) {
  let current = value;
  for (const segment of path.split('.')) {
    const match = /^([^[\]]+)(?:\[(\d+)\])?$/.exec(segment);
    assert.ok(match, `bad path segment ${JSON.stringify(segment)}`);
    current = current[match[1]];
    if (match[2] !== undefined) current = current[Number(match[2])];
  }
  return [value, current];
}
