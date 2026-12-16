// M077 T001 — measure the recorded story index and the pins a new lazy panel route touches.
//
// M077 explains one story from the story index answer the panel already receives: the recorded
// fixture index is `research/raw/m075-storybook-preview.json`, `fixture.storyIndex`, and it holds
// three entries carrying only `id` and `title` — `storybook-fixture--default` and
// `storybook-fixture--labeled` sharing the markup-bearing title `Storybook Fixture — café
// <b>bold</b>`, and `example--default` carrying the odd title `storybook-fixture--labeled`. No entry
// carries `args`, `argTypes` or `variants` anywhere; this tree has since carried the five DS
// `.stories.ts` files, the six showcase `.stories.ts` files and the `@storybook/angular` pin, and
// the story-explain grep reading is re-measured on every run: T001 recorded the pre-join absence
// (exit 1, 0 matches), and T003 moved it to exit 0 with the join, view, component, route and suites
// this head carries.
//
// This suite publishes `research/raw/m077-story-explain-inputs.json` behind its own armed flag
// `M077_CAPTURE=1` and reads it back unarmed. The record states:
//
//   - the three fixture entries verbatim, with the derived component name (the leading segment of
//     the id before the first `--`, or the whole id where it carries none) and derived variant name
//     (the remainder after that first `--`, or the named absence `no-variant-in-id` where none or
//     that remainder is empty) each entry's own id yields — `storybook-fixture`/`default`,
//     `storybook-fixture`/`labeled` and `example`/`default` — the keys the index carries (`id` and
//     `title` only) and the fields it does not (`args`, `argTypes`, `variants`);
//   - the derived explanation yields per id: the story fields, the variant rows the index's own
//     entries yield for that story's derived component in the index's own order (two rows for each
//     `storybook-fixture` entry, one for `example--default`), their count, and the named absence of
//     declared args `no-declared-args`;
//   - every measured pin a new lazy panel route touches, re-measured from the tree on every run
//     rather than typed: panel surfaces, loader keys, written route literals, ordered paths, digest
//     rows, copy-record surfaces and sentences compared, the declared bundle ceiling over its
//     baseline parsed from the budget suite's own constants, recordings rows, `.stories.*` files,
//     Storybook mentions in package.json and package-lock.json, content-script declarations with
//     all_frames absent, and the pre-join story-explain `git grep` reading of the tree.
//
// A default run is a read: it derives every field from the recorded index and the tree, asserts the
// committed record is exactly that derivation, and hashes the record before and after so its own
// bytes did not move.
//
//   node --test scripts/story-explain-inputs.test.mjs
//
// `M077_CAPTURE=1` arms the one write. It re-derives, writes only when a value moved, refuses to
// write a candidate that is not the fixed point of its own default derivation, and leaves the bytes
// untouched on a second armed run:
//
//   M077_CAPTURE=1 node --test scripts/story-explain-inputs.test.mjs
//
// `capture.head` is the commit the capture ran at, read from `git rev-parse HEAD` when the record is
// first made and held to `capture.head` on every later run rather than to whatever HEAD now is.
// `measured.recordingsRows` counts the rows `scripts/recordings.json` carries beside this record's own
// row, so the pin states the rows this record lands beside and does not move when its own row is
// added.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, it } from 'node:test';

const SELF_PATH = fileURLToPath(import.meta.url);
const ROOT = join(dirname(SELF_PATH), '..');

const SUITE_REL = 'scripts/story-explain-inputs.test.mjs';
const RECORD_REL = 'research/raw/m077-story-explain-inputs.json';
const RECORD_PATH = join(ROOT, ...RECORD_REL.split('/'));

/** The recorded fixture index this milestone explains one story from. */
const STORY_RECORD_REL = 'research/raw/m075-storybook-preview.json';

/** The tree files the measured pins are re-read from. */
const ROUTES_REL = 'apps/angular-ai-devtools/src/app/app.routes.ts';
const DEMO_REL = 'apps/angular-ai-devtools/src/app/panel-demo.ts';
const DIGEST_REL = 'extension/copy-digest.json';
const COPY_RECORD_REL = 'research/raw/m048-surface-copy.json';
const BUDGET_REL = 'scripts/panel-bundle-budget.test.mjs';
const MANIFEST_REL = 'extension/manifest.json';
const PACKAGE_REL = 'package.json';
const PACKAGE_LOCK_REL = 'package-lock.json';

/** The two rows this task lands beside the suite and the record. */
const RECORDINGS_REL = 'scripts/recordings.json';
const GATE_REL = 'scripts/gate-integrity.test.mjs';

/**
 * The directory and files excluded from the story-explain grep so the absence is measured over the
 * tree's product code and not over the project directory or this task's own paperwork.
 */
const OWN_GREP_EXCLUSIONS = [SUITE_REL, RECORD_REL, RECORDINGS_REL, GATE_REL];
const GREP_PROJECT_EXCLUSION = '.project';

/** The closed absence words the derivations carry. */
const NO_VARIANT_IN_ID = 'no-variant-in-id';
const NO_DECLARED_ARGS = 'no-declared-args';

const SCHEMA = 'm077-story-explain-inputs/v1';
const MILESTONE = 'M077';
const TASK = 'T001';
const QUESTION =
  'Which story index does this head record, what derived component and variant names, variant rows, variant counts and args absence does each of its entries yield, and which panel, copy, bundle, recordings, content-script and story-explain-absence pins does a new lazy panel route touch?';

/** The commands this record is held to, recorded in it so a reader runs what produced it. */
const CAPTURE_ENV = 'M077_CAPTURE';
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
 * The derived component rule: the leading segment of a story's id before the first `--`, or the
 * whole id where it carries none. The human title is never read.
 * @param {string} id
 * @returns {string}
 */
function derivedComponentOf(id) {
  const at = id.indexOf('--');
  return at === -1 ? id : id.slice(0, at);
}

/**
 * The derived variant rule: the remainder after the first `--`, or the named absence
 * `no-variant-in-id` where the id carries none or that remainder is empty. The title is never read.
 * @param {string} id
 * @returns {string}
 */
function derivedVariantOf(id) {
  const at = id.indexOf('--');
  if (at === -1) return NO_VARIANT_IN_ID;
  const remainder = id.slice(at + 2);
  return remainder === '' ? NO_VARIANT_IN_ID : remainder;
}

/**
 * How many lines of one file carry a needle, case-insensitively: the reading `grep -ic <needle>
 * <file>` takes.
 * @param {string} text
 * @param {string} needle
 * @returns {number}
 */
function matchingLineCount(text, needle) {
  const lower = needle.toLowerCase();
  return text.split('\n').filter((line) => line.toLowerCase().includes(lower))
    .length;
}

/**
 * The panel's declared bundle reading, parsed from the shipped budget suite's own constants rather
 * than typed here: the pre-milestone baseline, the cumulative declared move and the ceiling their
 * sum computes.
 * @returns {{ milestone: string, baselineKb: number, declaredMoveKb: number, ceilingKb: number }}
 */
function measureBundle() {
  const text = readText(BUDGET_REL);
  const baselineMatch =
    /export const PRE_MILESTONE_INITIAL_KB = ([0-9]+(?:\.[0-9]+)?);/.exec(text);
  const moveMatch =
    /export const MILESTONE_BUDGET_MOVE = \{[\s\S]*?costKb: ([0-9]+(?:\.[0-9]+)?),/.exec(
      text,
    );
  const milestoneMatch =
    /export const MILESTONE_BUDGET_MOVE = \{[\s\S]*?milestone: '([^']+)',/.exec(
      text,
    );
  assert.ok(
    baselineMatch,
    `${BUDGET_REL} declares no PRE_MILESTONE_INITIAL_KB`,
  );
  assert.ok(
    moveMatch,
    `${BUDGET_REL} declares no MILESTONE_BUDGET_MOVE.costKb`,
  );
  assert.ok(
    milestoneMatch,
    `${BUDGET_REL} declares no MILESTONE_BUDGET_MOVE.milestone`,
  );
  const baselineKb = Number(baselineMatch[1]);
  const declaredMoveKb = Number(moveMatch[1]);
  const ceilingKb = Math.round((baselineKb + declaredMoveKb) * 100) / 100;
  return {
    milestone: milestoneMatch[1] ?? '',
    baselineKb,
    declaredMoveKb,
    ceilingKb,
  };
}

/**
 * Every measured pin and absence, re-derived from the tree on every run and never typed here.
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

  const writtenRouteLiterals = [...routes.matchAll(/path: '/g)].length;
  const orderedPaths = panelSurfaces + writtenRouteLiterals;

  const digest = JSON.parse(readText(DIGEST_REL));
  assert.ok(
    Array.isArray(digest.entries),
    `${DIGEST_REL} carries no entries list`,
  );
  const digestRows = digest.entries.length;

  const copyRecord = JSON.parse(readText(COPY_RECORD_REL));
  assert.ok(
    isObject(copyRecord?.counts),
    `${COPY_RECORD_REL} carries no counts object`,
  );
  const copyRecordSurfaces = Number(copyRecord.counts.surfaces);
  const copyRecordSentencesCompared =
    Number(copyRecord.counts.declaredSentences) +
    Number(copyRecord.counts.inlineSentences);
  assert.ok(
    Number.isFinite(copyRecordSurfaces),
    `${COPY_RECORD_REL} states no numeric counts.surfaces`,
  );
  assert.ok(
    Number.isFinite(copyRecordSentencesCompared),
    `${COPY_RECORD_REL} states no numeric counts.declaredSentences and counts.inlineSentences`,
  );

  const recordings = JSON.parse(readText(RECORDINGS_REL));
  assert.ok(
    Array.isArray(recordings),
    `${RECORDINGS_REL} is not a list of rows`,
  );
  const ownRows = recordings.filter(
    (/** @type {any} */ row) => isObject(row) && row.recording === RECORD_REL,
  );
  assert.ok(
    ownRows.length <= 1,
    `${RECORDINGS_REL} carries ${String(ownRows.length)} rows for ${RECORD_REL}, where one record has one row`,
  );
  const recordingsRows = recordings.length - ownRows.length;

  const packageJsonMentions = matchingLineCount(
    readText(PACKAGE_REL),
    'storybook',
  );
  const packageLockMentions = matchingLineCount(
    readText(PACKAGE_LOCK_REL),
    'storybook',
  );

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
    '-E',
    'story-explain|story explain',
    '--',
    '.',
    `:(exclude)${GREP_PROJECT_EXCLUSION}`,
    ...OWN_GREP_EXCLUSIONS.map((file) => `:(exclude)${file}`),
  ];
  const grepRun = git(grepArgs);
  assert.ok(
    grepRun.status === 0 || grepRun.status === 1,
    `git grep exited ${String(grepRun.status)}, where 0 (matches) and 1 (no match) are the only readings: ${grepRun.stderr.trim()}`,
  );
  const grepMatches = grepRun.stdout
    .split('\n')
    .filter((line) => line.trim() !== '').length;

  return {
    panelSurfaces,
    loaderKeys,
    writtenRouteLiterals,
    orderedPaths,
    digestRows,
    copyRecordSurfaces,
    copyRecordSentencesCompared,
    bundle: measureBundle(),
    recordingsRows,
    storyFiles,
    storybookPackage: {
      files: [PACKAGE_REL, PACKAGE_LOCK_REL],
      packageJson: packageJsonMentions,
      packageLockJson: packageLockMentions,
      total: packageJsonMentions + packageLockMentions,
    },
    contentScripts: {
      declarations: contentScripts.length,
      allFramesDeclarations,
    },
    storyExplain: {
      command: `git ${grepArgs
        .map((argument) =>
          /\s/.test(argument) ? JSON.stringify(argument) : argument,
        )
        .join(' ')}`,
      excludedOwnFiles: [...OWN_GREP_EXCLUSIONS],
      excludedProjectDir: GREP_PROJECT_EXCLUSION,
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
 *   derivation reads every value from the recorded index and the tree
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
  const nameOf =
    options.componentNameOf ??
    ((/** @type {string} */ id) => derivedComponentOf(id));
  const variantOf =
    options.variantNameOf ??
    ((/** @type {string} */ id) => derivedVariantOf(id));
  /** @param {any} entry @returns {string} */
  const nameOfEntry = (entry) => nameOf(entry.id, entry);
  /** @param {any} entry @returns {string} */
  const variantOfEntry = (entry) => variantOf(entry.id, entry);
  /** @param {string} component @returns {Array<{ id: string, variant: string }>} */
  const rowsOf =
    options.variantRowsOf ??
    ((component) =>
      entriesSource
        .filter(
          (/** @type {any} */ candidate) =>
            nameOfEntry(candidate) === component,
        )
        .map((/** @type {any} */ candidate) => ({
          id: candidate.id,
          variant: variantOfEntry(candidate),
        })));
  /** @param {Array<{ id: string, variant: string }>} rows @returns {number} */
  const countOf = options.variantCountOf ?? ((rows) => rows.length);

  const entries = entriesSource.map((/** @type {any} */ entry) => ({
    id: entry.id,
    title: entry.title,
    derivedComponent: nameOfEntry(entry),
    derivedVariant: variantOfEntry(entry),
  }));
  const entryKeys = [
    ...new Set(
      entriesSource.flatMap((/** @type {any} */ entry) => Object.keys(entry)),
    ),
  ].sort();
  const absentFields = ['args', 'argTypes', 'variants'].filter(
    (/** @type {string} */ key) =>
      !entriesSource.some((/** @type {any} */ entry) =>
        Object.hasOwn(entry, key),
      ),
  );

  const stories = entriesSource.map((/** @type {any} */ entry) => {
    const component = nameOfEntry(entry);
    const rows = rowsOf(component);
    return {
      id: entry.id,
      story: {
        id: entry.id,
        title: entry.title,
        component,
        variant: variantOfEntry(entry),
      },
      variants: rows,
      variantCount: countOf(rows),
      argsAbsence: NO_DECLARED_ARGS,
    };
  });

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
        'the record is read back by its unarmed run, which re-derives every field from the recorded fixture index and the tree and asserts this record is exactly that derivation while writing nothing; its head is held to capture.head rather than HEAD: the record states the commit it was captured at, and a later checkout compares the derivation against this record rather than against its own head',
    },
    storyIndex: {
      record: STORY_RECORD_REL,
      pointer: 'fixture.storyIndex',
      entries,
      entryKeys,
      absentFields,
    },
    derived: {
      componentRule:
        "a story's derived component name is the leading segment of its id before the first --, or the whole id where it carries none; the title is never the key",
      variantRule:
        'a story\u2019s derived variant name is the remainder after the first --, or the named absence no-variant-in-id where the id carries none or that remainder is empty',
      variantsRule:
        "a story's variants are the index's own entries whose derived component name equals this story's derived component name, in the index's own order, each row { id, variant }",
      argsAbsence: NO_DECLARED_ARGS,
      stories,
    },
    measured: measureCounts(),
  };
}

/**
 * The first place two values differ, as `path: recorded <value>, derived <value>`. Arrays are walked
 * row by row and objects key by key, so a disagreement names the field and both values.
 *
 * @param {any} recordedValue
 * @param {any} derivedValue
 * @param {string} at
 * @returns {string}
 */
function firstDifference(recordedValue, derivedValue, at) {
  if (Array.isArray(recordedValue) && Array.isArray(derivedValue)) {
    if (recordedValue.length !== derivedValue.length) {
      return `${at}: recorded ${String(recordedValue.length)} item(s), derived ${String(derivedValue.length)} item(s)`;
    }
    for (let index = 0; index < recordedValue.length; index += 1) {
      const found = firstDifference(
        recordedValue[index],
        derivedValue[index],
        `${at}[${String(index)}]`,
      );
      if (found !== '') return found;
    }
    return '';
  }
  if (isObject(recordedValue) && isObject(derivedValue)) {
    for (const key of [
      ...new Set([...Object.keys(recordedValue), ...Object.keys(derivedValue)]),
    ]) {
      const found = firstDifference(
        recordedValue[key],
        derivedValue[key],
        at === '' ? key : `${at}.${key}`,
      );
      if (found !== '') return found;
    }
    return '';
  }
  if (JSON.stringify(recordedValue) === JSON.stringify(derivedValue)) return '';
  return `${at}: recorded ${JSON.stringify(recordedValue)}, derived ${JSON.stringify(derivedValue)}`;
}

/**
 * The read-only comparison pin: the recorded value and the tree's reading must agree everywhere,
 * and a disagreement names the first field and both of its values.
 *
 * @param {any} recordedValue
 * @param {any} derivedValue
 * @param {string} what
 * @returns {void}
 */
function assertMatches(recordedValue, derivedValue, what) {
  const difference = firstDifference(recordedValue, derivedValue, '');
  assert.equal(
    difference,
    '',
    `${what}: the recorded value and this head's reading first differ at ${difference}`,
  );
}

/**
 * A pin that must redden on a mutant: returns the failure the comparison raises on it.
 *
 * @param {any} recordedValue
 * @param {any} derivedValue
 * @param {string} defect
 * @returns {Error}
 */
function reddens(recordedValue, derivedValue, defect) {
  let failure = null;
  try {
    assertMatches(recordedValue, derivedValue, defect);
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
    `${RECORD_REL} is missing: run M077_CAPTURE=1 node --test ${SUITE_REL}`,
  );
  return JSON.parse(readFileSync(RECORD_PATH, 'utf8'));
}

/**
 * One value at a dotted path with array indices, for the mutation's own message assertions.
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
  describe('the recorded story index, armed', () => {
    it('M077_CAPTURE=1 re-derives, writes only what moved, and a second armed run changes no byte', (t) => {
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

// ------------------------------------------------- the recorded fixture index ----

describe('the recorded fixture index and its derivations', () => {
  it('unarmed: the record is exactly what this head derives from the recorded index and the tree', (t) => {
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

  it('the record carries the three story entries verbatim with their derived component and variant names', () => {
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
      assert.deepEqual(
        Buffer.from(record.storyIndex.entries[index].title, 'utf8'),
        Buffer.from(source[index].title, 'utf8'),
        `story row ${String(index)} title is not the exact code points the index carries`,
      );
    }
    assert.deepEqual(
      record.storyIndex.entries.map((/** @type {any} */ entry) => entry.id),
      [
        'storybook-fixture--default',
        'storybook-fixture--labeled',
        'example--default',
      ],
      'the story rows keep the index order and the exact ids it carries',
    );
    assert.deepEqual(
      record.storyIndex.entries.map(
        (/** @type {any} */ entry) => entry.derivedComponent,
      ),
      ['storybook-fixture', 'storybook-fixture', 'example'],
      `the component rule derives ${JSON.stringify(record.storyIndex.entries.map((/** @type {any} */ entry) => entry.derivedComponent))} from the three recorded ids, where storybook-fixture, storybook-fixture and example are the measured names`,
    );
    assert.deepEqual(
      record.storyIndex.entries.map(
        (/** @type {any} */ entry) => entry.derivedVariant,
      ),
      ['default', 'labeled', 'default'],
      `the variant rule derives ${JSON.stringify(record.storyIndex.entries.map((/** @type {any} */ entry) => entry.derivedVariant))} from the three recorded ids, where default, labeled and default are the measured names`,
    );
    assert.equal(
      record.storyIndex.entries[0].title,
      record.storyIndex.entries[1].title,
      'two entries sharing a title stay two rows in the recorded index',
    );
    assert.equal(
      record.storyIndex.entries[2].title,
      'storybook-fixture--labeled',
      'the third entry carries its title verbatim and the title is never the key',
    );
    assert.ok(
      record.storyIndex.entries[0].title.includes('café') &&
        record.storyIndex.entries[0].title.includes('<b>bold</b>'),
      'the markup-bearing non-ASCII title stays verbatim with no HTML interpretation',
    );
    assert.equal(
      derivedComponentOf(record.storyIndex.entries[2].title),
      'storybook-fixture',
      'the third title would derive another component, and the title is never the key',
    );
    assert.equal(
      record.storyIndex.entries[2].derivedComponent,
      'example',
      'the third entry derives example from its own id, never storybook-fixture from its title',
    );
  });

  it('every recorded entry carries exactly id and title and no args, argTypes or variants, and no-declared-args is the named absence', () => {
    const record = recorded();
    const fixture = JSON.parse(readText(STORY_RECORD_REL));
    const source = fixture.fixture.storyIndex;
    for (const [index, entry] of source.entries()) {
      assert.deepEqual(
        Object.keys(entry).sort(),
        ['id', 'title'],
        `fixture entry ${String(index)} carries ${JSON.stringify(Object.keys(entry))}, where the recorded index carries only id and title`,
      );
      for (const key of ['args', 'argTypes', 'variants']) {
        assert.equal(
          Object.hasOwn(entry, key),
          false,
          `fixture entry ${String(index)} carries ${key}, where the recorded index carries none`,
        );
      }
    }
    assert.deepEqual(
      record.storyIndex.entryKeys,
      ['id', 'title'],
      `${RECORD_REL} states entry keys ${JSON.stringify(record.storyIndex.entryKeys)}, where the index carries exactly id and title`,
    );
    assert.deepEqual(
      record.storyIndex.absentFields,
      ['args', 'argTypes', 'variants'],
      `${RECORD_REL} states absent fields ${JSON.stringify(record.storyIndex.absentFields)}, where the index carries no args, argTypes or variants`,
    );
    for (let index = 0; index < record.storyIndex.entries.length; index += 1) {
      assert.deepEqual(
        Object.keys(record.storyIndex.entries[index]).sort(),
        ['derivedComponent', 'derivedVariant', 'id', 'title'],
        `story row ${String(index)} carries ${JSON.stringify(Object.keys(record.storyIndex.entries[index]))}, where it carries the two recorded fields and their derived names only`,
      );
    }
    assert.equal(
      record.derived.argsAbsence,
      NO_DECLARED_ARGS,
      `${RECORD_REL} derived.argsAbsence is ${JSON.stringify(record.derived.argsAbsence)}, where the absence of declared args is named no-declared-args`,
    );
    assert.equal(record.derived.stories.length, source.length);
    for (const row of record.derived.stories) {
      assert.equal(
        row.argsAbsence,
        NO_DECLARED_ARGS,
        `${RECORD_REL} story ${JSON.stringify(row.id)} holds argsAbsence ${JSON.stringify(row.argsAbsence)}, where the absence of declared args is named no-declared-args`,
      );
      assert.equal(
        Object.hasOwn(row, 'args'),
        false,
        `story ${JSON.stringify(row.id)} carries an args row, where the index declares none`,
      );
    }
  });

  it('the variants are the index own entries for each derived component in the index own order, with counts 2, 2 and 1', () => {
    const record = recorded();
    const fixture = JSON.parse(readText(STORY_RECORD_REL));
    const source = fixture.fixture.storyIndex;
    const total = source.length;
    assert.deepEqual(
      record.derived.stories.map((/** @type {any} */ row) => row.id),
      source.map((/** @type {any} */ entry) => entry.id),
      'the derived stories keep the index own order and the exact ids it carries',
    );
    const shared = [
      { id: 'storybook-fixture--default', variant: 'default' },
      { id: 'storybook-fixture--labeled', variant: 'labeled' },
    ];
    assert.deepEqual(
      record.derived.stories[0].variants,
      shared,
      `${RECORD_REL} story storybook-fixture--default carries ${JSON.stringify(record.derived.stories[0].variants)}, where the index own entries yield default then labeled`,
    );
    assert.deepEqual(
      record.derived.stories[1].variants,
      shared,
      `${RECORD_REL} story storybook-fixture--labeled carries ${JSON.stringify(record.derived.stories[1].variants)}, where the index own entries yield default then labeled`,
    );
    assert.deepEqual(
      record.derived.stories[2].variants,
      [{ id: 'example--default', variant: 'default' }],
      `${RECORD_REL} story example--default carries ${JSON.stringify(record.derived.stories[2].variants)}, where the index own entries yield its one row`,
    );
    assert.deepEqual(
      record.derived.stories.map((/** @type {any} */ row) => row.variantCount),
      [2, 2, 1],
      `${RECORD_REL} variant counts are ${JSON.stringify(record.derived.stories.map((/** @type {any} */ row) => row.variantCount))}, where the index own entries yield 2, 2 and 1`,
    );
    for (const [index, row] of record.derived.stories.entries()) {
      assert.equal(
        row.variantCount,
        row.variants.length,
        `story ${JSON.stringify(row.id)} reports variantCount ${String(row.variantCount)} against ${String(row.variants.length)} row(s)`,
      );
      assert.deepEqual(
        row.story,
        {
          id: row.id,
          title: source[index].title,
          component: record.storyIndex.entries[index].derivedComponent,
          variant: record.storyIndex.entries[index].derivedVariant,
        },
        `story ${JSON.stringify(row.id)} does not carry the story fields the index and its own id yield`,
      );
      assert.ok(
        row.variantCount < total,
        `the fixture total of ${String(total)} is no story variant count: ${JSON.stringify(row.id)} reports ${String(row.variantCount)}`,
      );
    }
    assert.equal(
      record.derived.stories.filter(
        (/** @type {any} */ row) => row.variantCount === total,
      ).length,
      0,
      'the fixture total of 3 is no story variant count, because no component owns all three entries',
    );
  });

  it('the derived-name rules hold at their boundaries and keep the exact code points the index carries', () => {
    assert.equal(derivedComponentOf('example'), 'example');
    assert.equal(derivedVariantOf('example'), NO_VARIANT_IN_ID);
    assert.equal(derivedComponentOf('a--b--c'), 'a');
    assert.equal(
      derivedVariantOf('a--b--c'),
      'b--c',
      'the variant is the remainder after the first --, keeping later -- segments verbatim',
    );
    assert.equal(derivedComponentOf('a--'), 'a');
    assert.equal(
      derivedVariantOf('a--'),
      NO_VARIANT_IN_ID,
      'an empty remainder after -- is the named absence no-variant-in-id',
    );
    assert.equal(derivedComponentOf('--default'), '');
    assert.equal(derivedVariantOf('--default'), 'default');
    assert.equal(
      derivedComponentOf(' Storybook--default'),
      ' Storybook',
      'no trim of a leading space',
    );
    assert.equal(
      derivedVariantOf(' Storybook--Default'),
      'Default',
      'no case fold of the variant name',
    );
    assert.equal(derivedComponentOf('é--x'), 'é');
    const decomposed = 'e\u0301';
    assert.equal(
      derivedComponentOf(`${decomposed}--x`),
      decomposed,
      'a combining code point stays distinct from its precomposed form',
    );
    assert.notEqual(derivedComponentOf(`${decomposed}--x`), 'é');
    assert.equal(derivedVariantOf(`${decomposed}--x`), 'x');
    assert.equal(NO_VARIANT_IN_ID, 'no-variant-in-id');
    assert.equal(NO_DECLARED_ARGS, 'no-declared-args');
  });

  it('the measured pins are re-measured from the tree and recorded', (t) => {
    const record = recorded();
    const derived = derive(record.capture.head);
    assertMatches(
      record.measured,
      derived.measured,
      `${RECORD_REL} measured against the tree own reading`,
    );
    const measured = derived.measured;
    for (const count of [
      'panelSurfaces',
      'loaderKeys',
      'writtenRouteLiterals',
      'orderedPaths',
      'digestRows',
      'copyRecordSurfaces',
      'copyRecordSentencesCompared',
      'recordingsRows',
      'storyFiles',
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
      measured.writtenRouteLiterals > 0,
      'the route table writes out its own non-surface routes',
    );
    assert.equal(
      measured.orderedPaths,
      measured.panelSurfaces + measured.writtenRouteLiterals,
      'the ordered path count is the surfaces plus the routes the table writes out',
    );
    assert.ok(measured.digestRows > 0, 'the copy digest carries rows');
    assert.ok(
      measured.copyRecordSurfaces > 0,
      'the copy record carries surfaces',
    );
    assert.ok(
      measured.copyRecordSentencesCompared > 0,
      'the copy record carries sentences compared',
    );
    assert.ok(
      measured.bundle.baselineKb > 0 &&
        measured.bundle.ceilingKb > measured.bundle.baselineKb,
      `the declared ceiling ${String(measured.bundle.ceilingKb)} does not sit over the baseline ${String(measured.bundle.baselineKb)}`,
    );
    assert.equal(
      measured.bundle.ceilingKb,
      Math.round(
        (measured.bundle.baselineKb + measured.bundle.declaredMoveKb) * 100,
      ) / 100,
      'the bundle ceiling is the baseline plus the declared move',
    );
    assert.ok(
      measured.recordingsRows > 0,
      'scripts/recordings.json carries rows beside this record own row',
    );
    assert.equal(
      measured.storyFiles,
      11,
      `the tree carries ${String(measured.storyFiles)} .stories.* file(s), where this head carries the eleven .stories.* files: five design-system stories and six showcase stories`,
    );
    assert.equal(
      measured.storybookPackage.total,
      3,
      `package.json and package-lock.json carry ${String(measured.storybookPackage.total)} Storybook mention(s), where this head carries the @storybook/angular pin`,
    );
    assert.equal(
      measured.storybookPackage.packageJson,
      1,
      'package.json carries the one @storybook/angular package line',
    );
    assert.equal(
      measured.storybookPackage.packageLockJson,
      2,
      'package-lock.json carries the two @storybook/angular package lines',
    );
    assert.equal(
      measured.storybookPackage.total,
      measured.storybookPackage.packageJson +
        measured.storybookPackage.packageLockJson,
      'the Storybook mention total is the sum of the two manifest readings',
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
      measured.storyExplain.excludedProjectDir,
      '.project',
      'the story-explain grep excludes the project directory',
    );
    assert.deepEqual(
      measured.storyExplain.excludedOwnFiles,
      OWN_GREP_EXCLUSIONS,
      'the story-explain grep excludes this task own files',
    );
    assert.ok(
      measured.storyExplain.command.includes(`:(exclude)${'.project'}`) &&
        OWN_GREP_EXCLUSIONS.every((file) =>
          measured.storyExplain.command.includes(`:(exclude)${file}`),
        ),
      'the recorded story-explain grep command carries every exclusion it names',
    );
    assert.equal(
      measured.storyExplain.matches > 0,
      measured.storyExplain.exitCode === 0,
      `the story-explain grep exits ${String(measured.storyExplain.exitCode)} with ${String(measured.storyExplain.matches)} match(es), where exit 0 means matches and exit 1 means none`,
    );
    t.diagnostic(
      `measured: ${String(measured.panelSurfaces)} panel surfaces, ${String(measured.loaderKeys)} loader keys, ${String(measured.writtenRouteLiterals)} written route literals, ${String(measured.orderedPaths)} ordered paths, ${String(measured.digestRows)} digest rows, ${String(measured.copyRecordSurfaces)} copy-record surfaces with ${String(measured.copyRecordSentencesCompared)} sentences compared, ceiling ${String(measured.bundle.ceilingKb)} kB over ${String(measured.bundle.baselineKb)} kB, ${String(measured.recordingsRows)} recordings rows beside this record own row, ${String(measured.storyFiles)} .stories.* files, ${String(measured.storybookPackage.total)} Storybook package mentions, ${String(measured.contentScripts.declarations)} content-script declarations with ${String(measured.contentScripts.allFramesDeclarations)} all_frames, story-explain grep exit ${String(measured.storyExplain.exitCode)} with ${String(measured.storyExplain.matches)} match(es)`,
    );
  });

  it('the manifest row and the census reason row name this suite and its arm', () => {
    const manifest = JSON.parse(readText(RECORDINGS_REL));
    assert.ok(
      Array.isArray(manifest) && manifest.length > 0,
      `${RECORDINGS_REL} is empty`,
    );
    const rows = manifest.filter(
      (/** @type {any} */ entry) =>
        isObject(entry) && entry.recording === RECORD_REL,
    );
    assert.equal(
      rows.length,
      1,
      `${RECORDINGS_REL} carries ${String(rows.length)} row(s) for ${RECORD_REL}, where one record has one row`,
    );
    assert.equal(
      rows[0].suite,
      SUITE_REL,
      `${RECORDINGS_REL} row for ${RECORD_REL} names suite ${JSON.stringify(rows[0].suite)}`,
    );
    assert.equal(
      rows[0].arm,
      ARM,
      `${RECORDINGS_REL} row for ${RECORD_REL} names arm ${JSON.stringify(rows[0].arm)}`,
    );
    const gate = readText(GATE_REL);
    assert.ok(
      gate.includes(`'${SUITE_REL}':`),
      `${GATE_REL} carries no SUITE_DIFF_REASONS row for ${SUITE_REL}`,
    );
    const record = recorded();
    assert.equal(
      record.measured.recordingsRows,
      manifest.length - rows.length,
      `${RECORD_REL} measured.recordingsRows is not the rows ${RECORDINGS_REL} carries beside this record own row`,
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
  it('a changed derived component name reddens naming storyIndex.entries[0].derivedComponent and both values', (t) => {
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
      failure.message.includes('"storybook-fixture--default"'),
      `the refusal must name the mutant value; it produced ${JSON.stringify(failure.message.slice(0, 400))}`,
    );
    t.diagnostic(`changed-name mutant red: ${failure.message.split('\n')[0]}`);
  });

  it('a changed derived variant name reddens naming storyIndex.entries[0].derivedVariant and both values', (t) => {
    const record = recorded();
    const head = record.capture.head;
    const mutated = derive(head, {
      variantNameOf: (/** @type {string} */ id) => id,
    });
    assert.equal(
      mutated.storyIndex.entries[0].derivedVariant,
      'storybook-fixture--default',
      'the whole-id variant mutant derives a different variant name — the bite',
    );
    const failure = reddens(record, mutated, 'a changed derived variant name');
    assert.match(
      failure.message,
      /storyIndex\.entries\[0\]\.derivedVariant/,
      `the refusal must name the field that moved; it produced ${JSON.stringify(failure.message.slice(0, 400))}`,
    );
    assert.match(
      failure.message,
      /recorded "default", derived "storybook-fixture--default"/,
      `the refusal must name the recorded variant and the mutant one; it produced ${JSON.stringify(failure.message.slice(0, 400))}`,
    );
    t.diagnostic(
      `changed-variant mutant red: ${failure.message.split('\n')[0]}`,
    );
  });

  it('a changed variant count reddens naming derived.stories[0].variantCount and both values', (t) => {
    const record = recorded();
    const head = record.capture.head;
    const fixture = JSON.parse(readText(STORY_RECORD_REL));
    const total = fixture.fixture.storyIndex.length;
    const mutated = derive(head, {
      variantCountOf: () => total,
    });
    assert.equal(
      mutated.derived.stories[0].variantCount,
      total,
      'the index-total mutant hardcodes the index total 3 for every story — the bite',
    );
    assert.equal(
      mutated.storyIndex.entries[0].derivedComponent,
      'storybook-fixture',
      'the count mutant leaves the entries and rows untouched, so only the count moves',
    );
    const failure = reddens(record, mutated, 'a changed variant count');
    assert.match(
      failure.message,
      /derived\.stories\[0\]\.variantCount/,
      `the refusal must name the count that moved; it produced ${JSON.stringify(failure.message.slice(0, 400))}`,
    );
    assert.match(
      failure.message,
      /recorded 2, derived 3/,
      `the refusal must name the recorded count against the mutant one; it produced ${JSON.stringify(failure.message.slice(0, 400))}`,
    );
    t.diagnostic(`changed-count mutant red: ${failure.message.split('\n')[0]}`);
  });

  it('a dropped story entry reddens naming storyIndex.entries and the row counts that moved', (t) => {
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

  it('a title-derived, substring or case-folded derivation reddens naming the entry it changed', (t) => {
    const record = recorded();
    const head = record.capture.head;
    assertMatches(record, derive(head), 'the untouched derivation');
    /** @type {Array<[string, Record<string, any>, RegExp, string]>} */
    const cases = [
      [
        'title-derived',
        {
          componentNameOf: (
            /** @type {string} */ id,
            /** @type {any} */ entry,
          ) => derivedComponentOf(entry.title),
        },
        /storyIndex\.entries\[0\]\.derivedComponent/,
        'Storybook Fixture — café <b>bold</b>',
      ],
      [
        'substring',
        {
          componentNameOf: (/** @type {string} */ id) =>
            derivedComponentOf(id).slice(0, 5),
        },
        /storyIndex\.entries\[0\]\.derivedComponent/,
        '"story"',
      ],
      [
        'case-fold',
        {
          componentNameOf: (/** @type {string} */ id) =>
            derivedComponentOf(id).toUpperCase(),
        },
        /storyIndex\.entries\[0\]\.derivedComponent/,
        '"STORYBOOK-FIXTURE"',
      ],
    ];
    for (const [what, options, field, value] of cases) {
      const mutated = derive(head, options);
      assert.notEqual(
        mutated.storyIndex.entries[0].derivedComponent,
        'storybook-fixture',
        `the ${what} mutant derives a different derived component name — the bite`,
      );
      const failure = reddens(record, mutated, `a ${what} derived name`);
      assert.match(
        failure.message,
        field,
        `the ${what} refusal must name the entry it changed; it produced ${JSON.stringify(failure.message.slice(0, 400))}`,
      );
      assert.ok(
        failure.message.includes(value),
        `the ${what} refusal must name the value it derived (${JSON.stringify(value)}); it produced ${JSON.stringify(failure.message.slice(0, 400))}`,
      );
      t.diagnostic(`${what} mutant red: ${failure.message.split('\n')[0]}`);
    }
  });

  it('a mutant changing any measured pin reddens naming the count it reported against the tree own reading', (t) => {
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
        'written route literals',
        'measured.writtenRouteLiterals',
        (reported) => {
          reported.measured.writtenRouteLiterals =
            derived.measured.writtenRouteLiterals + 1;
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
        'copy-record surfaces',
        'measured.copyRecordSurfaces',
        (reported) => {
          reported.measured.copyRecordSurfaces =
            derived.measured.copyRecordSurfaces + 1;
        },
      ],
      [
        'copy-record sentences compared',
        'measured.copyRecordSentencesCompared',
        (reported) => {
          reported.measured.copyRecordSentencesCompared =
            derived.measured.copyRecordSentencesCompared + 1;
        },
      ],
      [
        'bundle milestone',
        'measured.bundle.milestone',
        (reported) => {
          reported.measured.bundle.milestone =
            derived.measured.bundle.milestone === 'M077' ? 'M076' : 'M077';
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
        'bundle declared move',
        'measured.bundle.declaredMoveKb',
        (reported) => {
          reported.measured.bundle.declaredMoveKb = Number(
            (derived.measured.bundle.declaredMoveKb + 0.01).toFixed(2),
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
        'recordings rows',
        'measured.recordingsRows',
        (reported) => {
          reported.measured.recordingsRows =
            derived.measured.recordingsRows + 1;
        },
      ],
      [
        'stories files',
        'measured.storyFiles',
        (reported) => {
          reported.measured.storyFiles = derived.measured.storyFiles + 1;
        },
      ],
      [
        'storybook package.json mentions',
        'measured.storybookPackage.packageJson',
        (reported) => {
          reported.measured.storybookPackage.packageJson =
            derived.measured.storybookPackage.packageJson + 1;
        },
      ],
      [
        'storybook package-lock mentions',
        'measured.storybookPackage.packageLockJson',
        (reported) => {
          reported.measured.storybookPackage.packageLockJson =
            derived.measured.storybookPackage.packageLockJson + 1;
        },
      ],
      [
        'storybook package total',
        'measured.storybookPackage.total',
        (reported) => {
          reported.measured.storybookPackage.total =
            derived.measured.storybookPackage.total + 1;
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
          reported.measured.contentScripts.allFramesDeclarations =
            derived.measured.contentScripts.allFramesDeclarations + 1;
        },
      ],
      [
        'story-explain grep matches',
        'measured.storyExplain.matches',
        (reported) => {
          reported.measured.storyExplain.matches =
            derived.measured.storyExplain.matches + 1;
        },
      ],
      [
        'story-explain grep exit code',
        'measured.storyExplain.exitCode',
        (reported) => {
          reported.measured.storyExplain.exitCode =
            derived.measured.storyExplain.exitCode === 0 ? 1 : 0;
        },
      ],
    ];

    for (const [what, field, mutate] of cases) {
      const reported = clone(record);
      mutate(reported);
      const failure = reddens(reported, derived, `a mutant ${what} pin`);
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
        `the refusal for ${what} must name the reported value ${JSON.stringify(reportedValue)} against the tree reading ${JSON.stringify(treeValue)}; it produced ${JSON.stringify(failure.message.slice(0, 400))}`,
      );
      t.diagnostic(`${what} mutant red: ${failure.message.split('\n')[0]}`);
    }
  });
});
