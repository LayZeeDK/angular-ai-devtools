// M070 T001 — the shape of the answer-block record: what it must name, and what it must refuse.
//
// `research/raw/m070-answer-blocks.json` is written by the app's own vitest spec
// (`apps/angular-ai-devtools/src/app/explainer-answer-record.spec.ts`, armed by `M070_CAPTURE=1`),
// which is the only runner in this repository that can mount an Angular component and read what it
// rendered. That spec is the live readback: it re-drives all nine sites on every run and refuses a
// markup that differs. This suite is the half that needs no DOM — it reads the committed record and
// refuses the shapes a stale or hand-edited record would take:
//
//   - a surface with no site, or a site no surface carries, so every one of the six is recorded;
//   - a site with no `testid` on its paragraph or on its explain affordance, so a reader always has
//     the id it can select;
//   - a markup that omits the class it claims (and a markup that gains a class it does not claim),
//     which is the one property the milestone's shared block must keep byte for byte;
//   - a null answer recorded as a missing row rather than as the absence it is, with what was
//     searched and how many nodes that search found;
//   - a counts block that disagrees with the rows it counts.
//
// It writes nothing: `node --test scripts/answer-record-shape.test.mjs`.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');

/** The record this suite holds, the manifest that names it, and this suite's own path. */
const RECORD_REL = 'research/raw/m070-answer-blocks.json';
const RECORD_PATH = join(ROOT, ...RECORD_REL.split('/'));
const RECORDINGS_REL = 'scripts/recordings.json';
const SUITE_REL = 'scripts/answer-record-shape.test.mjs';

/** The spec that writes the record, and the arm that lets it. */
const WRITER_REL =
  'apps/angular-ai-devtools/src/app/explainer-answer-record.spec.ts';
const ARM = 'M070_CAPTURE=1';

/** The record's own shape, named as a literal and checked before anything is compared. */
const SCHEMA = 'm070-answer-blocks/v1';
const MILESTONE = 'M070';
const TASK = 'T001';

/** The six surfaces and the test id every answer paragraph carries. */
const SURFACES = [
  'n1-update-cause',
  'n2-signal-provenance',
  'n3-di-doctor',
  'error-explainer',
  'interop',
  'stale-view',
];
const ANSWER_TESTID = 'ai-answer';

/** Nine sites, because `n1` renders three answer paragraphs and `n2` renders two. */
const SITE_COUNT = 9;

/** A fixed-width instant, the only shape this record accepts for a time. */
const ISO = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/;

/** Every key each part of the record carries, so a key added to the shape is a re-derivation. */
const TOP_KEYS = [
  'capture',
  'counts',
  'drive',
  'harness',
  'milestone',
  'question',
  'schema',
  'sites',
  'sources',
  'statement',
  'surfaces',
  'task',
].sort();
const CAPTURE_KEYS = [
  'armedBy',
  'capturedAt',
  'check',
  'command',
  'head',
  'note',
  'reading',
  'records',
  'writes',
].sort();
// `reading` is the one prose the pipeline reads to decide how a head is held: a `capture.reading`
// matching `/held to capture\.head rather than HEAD/i` is exempt from the landing's head comparison
// (`lib/capture-check.ts`), which is what lets this record keep the pre-move markups it took at
// `capture.head` instead of being re-captured after T003 moved the nine paragraphs onto one
// component. The key is required here for the same reason every other one is: the record's shape is
// a derivation, so a field its writer emits and this reader does not know is refused rather than
// tolerated.
const HARNESS_KEYS = ['fileWritten', 'markupRead', 'order'].sort();
const MARKUP_READ_KEYS = [
  'contained',
  'expression',
  'note',
  'read',
  'surface',
].sort();
const FILE_WRITTEN_KEYS = [
  'bytes',
  'note',
  'path',
  'read',
  'readBack',
  'removed',
].sort();
const DRIVE_KEYS = ['answer', 'note', 'substitute'].sort();
const SURFACE_KEYS = [
  'file',
  'pristine',
  'selector',
  'sites',
  'surface',
].sort();
const PRISTINE_KEYS = ['found', 'read', 'reason', 'searched'].sort();
const SEARCHED_KEYS = ['selector', 'within'].sort();
const SITE_KEYS = [
  'affordance',
  'answer',
  'answerNodesInSurface',
  'driven',
  'site',
  'surface',
  'takenAt',
].sort();
const AFFORDANCE_KEYS = ['markup', 'testid'].sort();
const ANSWER_KEYS = ['class', 'markup', 'testid'].sort();
const COUNT_KEYS = [
  'classedSites',
  'pristineAnswerParagraphs',
  'sites',
  'sitesByAffordance',
  'surfaces',
  'unclassedSites',
].sort();

// ------------------------------------------------------------------- reading ----

/** @param {string} rel @param {string} why @returns {any} */
function readJson(rel, why) {
  const path = join(ROOT, ...rel.split('/'));
  assert.ok(existsSync(path), `${rel} is missing - ${why}`);
  return JSON.parse(readFileSync(path, 'utf8'));
}

/** @param {string} rel @returns {string} */
function readText(rel) {
  return readFileSync(join(ROOT, ...rel.split('/')), 'utf8');
}

/** The committed record, parsed. @returns {any} */
function record() {
  return readJson(
    RECORD_REL,
    'the answer-block record this milestone takes before any shared block exists',
  );
}

/** A deep copy, so a mutant is planted on a copy and the file on disk is never touched. */
function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

/** A refusal inside a pin, as an Error whose message names what is wrong. @param {string} message */
function fail(message) {
  throw new Error(message);
}

function isObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

/**
 * The failure a pin raises on a value, so a mutant's evidence is the assertion's own message rather
 * than a wrapper. @param {() => void} pin @param {string} what @returns {Error}
 */
function reddens(pin, what) {
  let failure = null;
  try {
    pin();
  } catch (error) {
    failure = error;
  }
  assert.ok(
    failure instanceof Error,
    `${what} passed on the mutant, so the mutation is not caught`,
  );
  return failure;
}

/** The text one answer paragraph renders, so the drive's answer can be compared. */
function paragraphText(markup) {
  return String(markup)
    .replace(/^<p[^>]*>/, '')
    .replace(/<\/p>$/, '')
    .trim();
}

/** The `class` an opening `<p …>` tag carries, or `null` when it carries none. */
function classAttribute(markup) {
  const found = /<p[^>]*?\sclass="([^"]*)"/.exec(String(markup));
  return found === null ? null : found[1];
}

/** The value of one attribute of a markup's first tag, or `null` when it carries none. */
function attribute(markup, name) {
  const found = new RegExp(`\\s${name}="([^"]*)"`).exec(String(markup));
  return found === null ? null : found[1];
}

/** The keys of a value, sorted, as a comparable list. */
function keysOf(value) {
  return Object.keys(value).sort();
}

// --------------------------------------------------------------------- pins ----

/**
 * The record's own shape: the schema it says it is, the milestone and task that took it, the
 * command and arm that write it, and every key each part carries.
 * @param {any} candidate
 */
function pinShape(candidate) {
  if (!isObject(candidate)) fail('defect: the recording is not an object');
  assert.deepEqual(
    keysOf(candidate),
    TOP_KEYS,
    'defect: the record carries another set of keys',
  );
  if (candidate.schema !== SCHEMA) {
    fail(
      `defect: the recording's schema is ${JSON.stringify(candidate.schema)}`,
    );
  }
  if (candidate.milestone !== MILESTONE) {
    fail(`defect: the recording is not ${MILESTONE}`);
  }
  if (candidate.task !== TASK) fail(`defect: the recording is not ${TASK}`);
  if (!String(candidate.question).includes('nine answer sites')) {
    fail('defect: the record states no question about the nine answer sites');
  }

  assert.deepEqual(
    keysOf(candidate.capture),
    CAPTURE_KEYS,
    'defect: capture carries other keys',
  );
  if (!ISO.test(String(candidate.capture.capturedAt))) {
    fail(
      `defect: capture.capturedAt is ${JSON.stringify(candidate.capture.capturedAt)}, which is not a fixed-width ISO instant`,
    );
  }
  if (candidate.capture.records !== RECORD_REL) {
    fail(
      `defect: capture.records is ${JSON.stringify(candidate.capture.records)}, and the record this suite holds is ${RECORD_REL}`,
    );
  }
  if (candidate.capture.armedBy !== ARM) {
    fail(
      `defect: capture.armedBy is ${JSON.stringify(candidate.capture.armedBy)}, and the only arm that writes this record is ${ARM}`,
    );
  }
  // The declaration the landing reads: a record whose head is held states it in its own reading, so
  // the record that keeps pre-move markups is the one that says so rather than the one that is
  // simply older than the head it lands under.
  assert.match(
    String(candidate.capture.reading),
    /held to capture\.head rather than HEAD/i,
    `defect: capture.reading is ${JSON.stringify(candidate.capture.reading)}, and this record's head is held to capture.head rather than tracked - a record without that sentence is compared with the head that carries it and refused as stale`,
  );
  if (
    !candidate.capture.command.includes(ARM) ||
    !candidate.capture.command.includes(WRITER_REL.split('/').pop())
  ) {
    fail(
      `defect: capture.command is ${JSON.stringify(candidate.capture.command)}, and the command that writes this record arms ${ARM} and names ${WRITER_REL}`,
    );
  }
  if (!candidate.capture.check.includes(SUITE_REL)) {
    fail(
      `defect: capture.check is ${JSON.stringify(candidate.capture.check)}, and the read half of this record is ${SUITE_REL}`,
    );
  }
  if (!candidate.capture.writes.includes('one:')) {
    fail(
      'defect: capture.writes does not state that the record is written from one place',
    );
  }

  // The two harness facts this milestone had to prove before it could take any record.
  assert.deepEqual(
    keysOf(candidate.harness),
    HARNESS_KEYS,
    'defect: harness carries other keys',
  );
  assert.deepEqual(
    keysOf(candidate.harness.markupRead),
    MARKUP_READ_KEYS,
    'defect: harness.markupRead carries other keys',
  );
  if (candidate.harness.markupRead.read !== true) {
    fail(
      'defect: the record states that no markup was read, and a record without one is no record',
    );
  }
  if (
    candidate.harness.markupRead.expression !==
    'fixture.nativeElement.innerHTML'
  ) {
    fail(
      `defect: harness.markupRead.expression is ${JSON.stringify(candidate.harness.markupRead.expression)}, and the read this milestone proved is fixture.nativeElement.innerHTML`,
    );
  }
  if (!SURFACES.includes(candidate.harness.markupRead.surface)) {
    fail(
      `defect: harness.markupRead.surface is ${JSON.stringify(candidate.harness.markupRead.surface)}, which is not one of the six surfaces`,
    );
  }
  assert.deepEqual(
    keysOf(candidate.harness.fileWritten),
    FILE_WRITTEN_KEYS,
    'defect: harness.fileWritten carries other keys',
  );
  if (
    candidate.harness.fileWritten.read !== true ||
    candidate.harness.fileWritten.removed !== true
  ) {
    fail(
      'defect: harness.fileWritten must state a file that was written and removed, or a default run leaves the directory it writes in changed',
    );
  }
  if (!String(candidate.harness.fileWritten.path).startsWith('research/raw/')) {
    fail(
      `defect: harness.fileWritten.path is ${JSON.stringify(candidate.harness.fileWritten.path)}, and the write this milestone proved is one under research/raw/`,
    );
  }
  if (
    candidate.harness.fileWritten.readBack !==
    candidate.harness.fileWritten.bytes
  ) {
    fail(
      `defect: harness.fileWritten.readBack is ${JSON.stringify(candidate.harness.fileWritten.readBack)} and its bytes are ${JSON.stringify(candidate.harness.fileWritten.bytes)}: a write it could not read back is not a write it proved`,
    );
  }
  if (
    typeof candidate.harness.order !== 'string' ||
    candidate.harness.order.length < 80
  ) {
    fail(
      'defect: harness.order states nothing about when the two facts are asserted',
    );
  }

  assert.deepEqual(
    keysOf(candidate.drive),
    DRIVE_KEYS,
    'defect: drive carries other keys',
  );
  if (
    typeof candidate.drive.answer !== 'string' ||
    candidate.drive.answer.trim() === ''
  ) {
    fail('defect: drive.answer is empty, so no site was driven with an answer');
  }
  if (
    !Array.isArray(candidate.sources) ||
    candidate.sources.length !== SURFACES.length
  ) {
    fail(
      `defect: the record names ${String(candidate.sources?.length)} source(s), and the six surfaces' files are the six sources of this record`,
    );
  }
  for (const source of candidate.sources) {
    const path = join(ROOT, ...String(source.path).split('/'));
    if (!existsSync(path)) {
      fail(
        `defect: the record names ${source.path} as a source and this checkout does not carry it`,
      );
    }
    if (typeof source.contributes !== 'string' || source.contributes === '') {
      fail(`defect: the source ${source.path} states nothing it contributes`);
    }
  }
  if (
    typeof candidate.statement !== 'string' ||
    candidate.statement.length < 120
  ) {
    fail(
      'defect: the record states no statement, so what was rendered and where is left for a reader to assemble',
    );
  }
  return true;
}

/**
 * Six surfaces and nine sites, each site carried by the surface it names and each passage of a
 * surface's own list carried by a site: a surface with no site reddens here, naming the surface.
 * @param {any} candidate
 */
function pinSurfaces(candidate) {
  if (
    !Array.isArray(candidate.surfaces) ||
    candidate.surfaces.length !== SURFACES.length
  ) {
    fail(
      `defect: the record names ${String(candidate.surfaces?.length)} surface(s), and the six explainer surfaces are ${JSON.stringify(SURFACES)}`,
    );
  }
  const named = candidate.surfaces.map((surface) => surface.surface);
  assert.deepEqual(
    named,
    SURFACES,
    `defect: the record names ${JSON.stringify(named)}, and the six surfaces are ${JSON.stringify(SURFACES)}`,
  );
  const siteNames = candidate.sites.map((site) => site.site);

  for (const surface of candidate.surfaces) {
    assert.deepEqual(
      keysOf(surface),
      SURFACE_KEYS,
      `defect: surfaces[${surface.surface}] carries another set of keys`,
    );
    if (!Array.isArray(surface.sites) || surface.sites.length === 0) {
      fail(
        `defect: ${surface.surface} carries no site, so one of the six surfaces' answer paragraphs is unrecorded`,
      );
    }
    if (
      typeof surface.file !== 'string' ||
      !surface.file.endsWith('.component.ts')
    ) {
      fail(
        `defect: surfaces[${surface.surface}].file is ${JSON.stringify(surface.file)}, and every surface names the component file its paragraphs are written in`,
      );
    }
    for (const site of surface.sites) {
      if (!siteNames.includes(site)) {
        fail(
          `defect: ${surface.surface} names the site ${site}, and no site row carries that name`,
        );
      }
      const row = candidate.sites.find((entry) => entry.site === site);
      if (row !== undefined && row.surface !== surface.surface) {
        fail(
          `defect: ${surface.surface} names ${site} and that row is recorded under ${row.surface}`,
        );
      }
    }
  }

  if (
    !Array.isArray(candidate.sites) ||
    candidate.sites.length !== SITE_COUNT
  ) {
    fail(
      `defect: the record carries ${String(candidate.sites?.length)} site(s), and this head renders ${String(SITE_COUNT)} — n1 three, n2 two and the other four one each`,
    );
  }
  if (new Set(siteNames).size !== siteNames.length) {
    fail(`defect: two sites carry one name: ${JSON.stringify(siteNames)}`);
  }
  for (const site of candidate.sites) {
    assert.deepEqual(
      keysOf(site),
      SITE_KEYS,
      `defect: sites[${site.site}] carries another set of keys`,
    );
    if (!SURFACES.includes(site.surface)) {
      fail(
        `defect: sites[${site.site}] is recorded under ${JSON.stringify(site.surface)}, which is not one of the six surfaces`,
      );
    }
    const surface = candidate.surfaces.find(
      (entry) => entry.surface === site.surface,
    );
    if (surface === undefined || !surface.sites.includes(site.site)) {
      fail(
        `defect: sites[${site.site}] names ${site.surface}, and that surface does not list it — a site a surface does not carry is a row nothing reaches`,
      );
    }
    if (
      typeof site.takenAt !== 'string' ||
      !/@(?:else\s+)?if\s*\(/.test(site.takenAt)
    ) {
      fail(
        `defect: sites[${site.site}].takenAt is ${JSON.stringify(site.takenAt)}, and every answer paragraph stands behind an @if a reader can name`,
      );
    }
    if (typeof site.driven !== 'string' || site.driven.length < 40) {
      fail(
        `defect: sites[${site.site}].driven does not state the drive that reached it`,
      );
    }
  }
  return true;
}

/**
 * Every site's paragraph and affordance: the test id each claims is the test id each carries, and
 * the class the record claims is the class its markup carries — both ways, so a markup that omits
 * the class it claims and a markup that gains a class nobody claimed are both refused.
 * @param {any} candidate
 */
function pinMarkup(candidate) {
  const answer = candidate.drive.answer;
  for (const site of candidate.sites) {
    const where = `sites[${site.site}]`;
    assert.deepEqual(
      keysOf(site.answer),
      ANSWER_KEYS,
      `defect: ${where}.answer carries another set of keys`,
    );
    if (typeof site.answer.testid !== 'string' || site.answer.testid === '') {
      fail(
        `defect: ${where}.answer.testid is ${JSON.stringify(site.answer.testid)}, and a site with no test id cannot be selected by any reader`,
      );
    }
    if (site.answer.testid !== ANSWER_TESTID) {
      fail(
        `defect: ${where}.answer.testid is ${JSON.stringify(site.answer.testid)}, and every site this milestone touches keeps data-testid="${ANSWER_TESTID}"`,
      );
    }
    const markup = String(site.answer.markup);
    if (!markup.startsWith('<p ') || !markup.endsWith('</p>')) {
      fail(
        `defect: ${where}.answer.markup is not one whole paragraph: ${markup}`,
      );
    }
    if (attribute(markup, 'data-testid') !== site.answer.testid) {
      fail(
        `defect: ${where} names the test id ${JSON.stringify(site.answer.testid)} and its markup carries ${JSON.stringify(attribute(markup, 'data-testid'))}: a markup that omits the test id it claims is unselectable`,
      );
    }
    const carried = classAttribute(markup);
    if (carried !== site.answer.class) {
      fail(
        `defect: ${where} claims the class ${JSON.stringify(site.answer.class)} and its markup carries ${JSON.stringify(carried)}: a markup that omits the class it claims is the defect this pin exists for`,
      );
    }
    if (paragraphText(markup) !== answer) {
      fail(
        `defect: ${where}.answer.markup renders ${JSON.stringify(paragraphText(markup))}, and every site is driven with ${JSON.stringify(answer)}`,
      );
    }

    assert.deepEqual(
      keysOf(site.affordance),
      AFFORDANCE_KEYS,
      `defect: ${where}.affordance carries another set of keys`,
    );
    if (
      typeof site.affordance.testid !== 'string' ||
      site.affordance.testid === ''
    ) {
      fail(
        `defect: ${where}.affordance.testid is ${JSON.stringify(site.affordance.testid)}, and a site with no affordance test id names no way to reach it`,
      );
    }
    const affordance = String(site.affordance.markup);
    if (!affordance.startsWith('<button ')) {
      fail(
        `defect: ${where}.affordance.markup is not a button: ${affordance} — the visible explain affordance is what a reader clicks`,
      );
    }
    if (attribute(affordance, 'data-testid') !== site.affordance.testid) {
      fail(
        `defect: ${where} names the affordance ${JSON.stringify(site.affordance.testid)} and its markup carries ${JSON.stringify(attribute(affordance, 'data-testid'))}`,
      );
    }
  }
  return true;
}

/**
 * Every surface's null answer, stated as an absence with what was searched — never a row with no
 * markup and never a site invented to fill the hole.
 * @param {any} candidate
 */
function pinAbsences(candidate) {
  for (const surface of candidate.surfaces) {
    const where = `surfaces[${surface.surface}].pristine`;
    assert.deepEqual(
      keysOf(surface.pristine),
      PRISTINE_KEYS,
      `defect: ${where} carries another set of keys`,
    );
    assert.deepEqual(
      keysOf(surface.pristine.searched),
      SEARCHED_KEYS,
      `defect: ${where}.searched carries another set of keys`,
    );
    if (surface.pristine.read !== false) {
      fail(
        `defect: ${where}.read is ${JSON.stringify(surface.pristine.read)}, and a pristine mount renders no answer paragraph`,
      );
    }
    if (surface.pristine.found !== 0) {
      fail(
        `defect: ${where}.found is ${JSON.stringify(surface.pristine.found)}, and the absence is what a pristine mount measured — a surface whose answer is not behind an @if is a different surface`,
      );
    }
    if (
      surface.pristine.searched.selector !== `[data-testid="${ANSWER_TESTID}"]`
    ) {
      fail(
        `defect: ${where}.searched.selector is ${JSON.stringify(surface.pristine.searched.selector)}, and what was searched is the selector every answer paragraph answers to`,
      );
    }
    if (
      typeof surface.pristine.searched.within !== 'string' ||
      surface.pristine.searched.within === ''
    ) {
      fail(
        `defect: ${where}.searched.within does not say where the absence was measured`,
      );
    }
    if (!String(surface.pristine.reason).includes(surface.surface)) {
      fail(
        `defect: ${where}.reason does not name the surface: ${String(surface.pristine.reason)}`,
      );
    }
  }
  return true;
}

/**
 * The counts agreement: every number the record states is the number its own rows carry, so a
 * record whose rows moved and whose counts did not is refused rather than believed.
 * @param {any} candidate
 */
function pinCounts(candidate) {
  assert.deepEqual(
    keysOf(candidate.counts),
    COUNT_KEYS,
    'defect: counts carries another set of keys',
  );
  const byAffordance = {};
  for (const testid of [
    ...new Set(candidate.sites.map((site) => site.affordance.testid)),
  ].sort()) {
    byAffordance[testid] = candidate.sites.filter(
      (site) => site.affordance.testid === testid,
    ).length;
  }
  const expected = {
    surfaces: candidate.surfaces.length,
    sites: candidate.sites.length,
    classedSites: candidate.sites.filter((site) => site.answer.class !== null)
      .length,
    unclassedSites: candidate.sites.filter((site) => site.answer.class === null)
      .length,
    sitesByAffordance: byAffordance,
    pristineAnswerParagraphs: candidate.surfaces.reduce(
      (total, surface) => total + surface.pristine.found,
      0,
    ),
  };
  if (JSON.stringify(candidate.counts) !== JSON.stringify(expected)) {
    fail(
      `defect: the record states the counts ${JSON.stringify(candidate.counts)} and its own rows carry ${JSON.stringify(expected)}: ${JSON.stringify(
        candidate.sites.map((site) => site.site),
      )}`,
    );
  }
  return true;
}

/** Every pin at once, so a default read is one call. @param {any} candidate */
function pinRecord(candidate) {
  pinShape(candidate);
  pinSurfaces(candidate);
  pinMarkup(candidate);
  pinAbsences(candidate);
  pinCounts(candidate);
  return true;
}

// -------------------------------------------------------------------- tests ----

describe('the answer-block record', () => {
  it('is the canonical serialisation of its own record', () => {
    const text = readText(RECORD_REL);
    const candidate = JSON.parse(text);
    assert.equal(
      text,
      `${JSON.stringify(candidate, null, 2)}\n`,
      `${RECORD_REL} must be serialized as the capture writes it, so a re-capture would move no byte`,
    );
    assert.ok(
      existsSync(RECORD_PATH),
      `${RECORD_REL} is missing - the record has never been taken`,
    );
  });

  it('names six surfaces and nine sites, each of them carried by the surface it names', () => {
    const candidate = record();
    assert.ok(pinShape(candidate));
    assert.ok(pinSurfaces(candidate));
    console.log(
      `${RECORD_REL}: ${String(candidate.surfaces.length)} surface(s) — ${candidate.surfaces
        .map((surface) => `${surface.surface} ${String(surface.sites.length)}`)
        .join(', ')} — carrying ${String(candidate.sites.length)} site(s)`,
    );
  });

  it('carries the class, the data-testid and the markup every site rendered', () => {
    const candidate = record();
    assert.ok(pinMarkup(candidate));
    const classed = candidate.sites.filter(
      (site) => site.answer.class !== null,
    );
    assert.equal(
      classed.length,
      candidate.counts.classedSites,
      'the classed sites the record carries are the ones it counts',
    );
    assert.ok(
      classed.length > 0 && classed.length < candidate.sites.length,
      'the record carries both shapes research measured: a classed paragraph and an unclassed one',
    );
    console.log(
      `classed: ${classed.map((site) => site.site).join(', ')}; unclassed: ${candidate.sites
        .filter((site) => site.answer.class === null)
        .map((site) => site.site)
        .join(', ')}`,
    );
  });

  it("states each surface's null answer as an absence with what was searched", () => {
    const candidate = record();
    assert.ok(pinAbsences(candidate));
    console.log(
      candidate.surfaces
        .map(
          (surface) =>
            `${surface.surface}: ${String(surface.pristine.found)} of ${surface.pristine.searched.selector} in ${surface.pristine.searched.within}`,
        )
        .join('; '),
    );
  });

  it('agrees with its own rows on every count', () => {
    const candidate = record();
    assert.ok(pinCounts(candidate));
    console.log(`counts: ${JSON.stringify(candidate.counts)}`);
  });

  it('is the record the manifest of recordings names, with the suite and the arm that write it', () => {
    const rows = readJson(
      RECORDINGS_REL,
      'the manifest that names every recording this repository takes',
    );
    assert.ok(
      Array.isArray(rows),
      `${RECORDINGS_REL} must be the list of recordings`,
    );
    const row = rows.find((candidate) => candidate?.recording === RECORD_REL);
    assert.ok(
      row,
      `${RECORDINGS_REL} names no row for ${RECORD_REL}: a recording this milestone writes is named there with its suite and its arm`,
    );
    assert.equal(
      row.suite,
      WRITER_REL,
      `${RECORDINGS_REL}'s row for ${RECORD_REL} names the suite ${JSON.stringify(row.suite)}, and the suite that writes it is ${WRITER_REL}`,
    );
    assert.equal(
      row.arm,
      ARM,
      `${RECORDINGS_REL}'s row for ${RECORD_REL} names the arm ${JSON.stringify(row.arm)}, and the only arm that writes it is ${ARM}`,
    );
    assert.ok(
      existsSync(join(ROOT, ...WRITER_REL.split('/'))),
      `${WRITER_REL} is the suite this recording names, and this checkout does not carry it`,
    );
    console.log(`${RECORDINGS_REL}: ${JSON.stringify(row)}`);
  });

  it('is not the record this suite writes: this suite writes nothing', () => {
    const before = readText(RECORD_REL);
    const candidate = record();
    pinRecord(candidate);
    assert.equal(
      readText(RECORD_REL),
      before,
      `${RECORD_REL} changed during this run, so this suite is not read-only`,
    );
    const source = readFileSync(fileURLToPath(import.meta.url), 'utf8');
    assert.equal(
      [...source.matchAll(/writeFileSync\(/g)].length,
      0,
      `defect: ${SUITE_REL} writes, and the write half of this recording is the app spec armed by ${ARM}`,
    );
  });
});

describe('the mutants', () => {
  it('a surface with no site reddens the surface pin, naming the surface', () => {
    const candidate = record();
    assert.ok(pinSurfaces(candidate));
    const mutant = clone(candidate);
    const target = mutant.surfaces.find(
      (surface) => surface.surface === 'interop',
    );
    assert.ok(target);
    target.sites = [];
    const failure = reddens(
      () => pinSurfaces(mutant),
      'a surface carrying no site',
    );
    assert.ok(
      failure.message.includes('interop'),
      `the refusal must name the surface; it produced ${JSON.stringify(failure.message.slice(0, 240))}`,
    );
    assert.match(
      failure.message,
      /carries no site/,
      `the refusal must state that the surface carries no site; it produced ${JSON.stringify(failure.message.slice(0, 240))}`,
    );
    assert.ok(pinSurfaces(candidate));
    console.log(
      `surface-without-site mutant: ${failure.message.split('\n')[0]}`,
    );
  });

  it('a site with no testid reddens the markup pin, naming the site', () => {
    const candidate = record();
    assert.ok(pinMarkup(candidate));
    const mutant = clone(candidate);
    const row = mutant.sites[0];
    assert.ok(row);
    row.answer.testid = '';
    const failure = reddens(
      () => pinMarkup(mutant),
      'a site whose paragraph carries no test id',
    );
    assert.ok(
      failure.message.includes(row.site),
      `the refusal must name the site; it produced ${JSON.stringify(failure.message.slice(0, 240))}`,
    );
    assert.match(
      failure.message,
      /test id|testid/,
      `the refusal must state that the site names no test id; it produced ${JSON.stringify(failure.message.slice(0, 240))}`,
    );
    assert.ok(pinMarkup(candidate));
    console.log(
      `site-without-testid mutant: ${failure.message.split('\n')[0]}`,
    );
  });

  it('a markup that omits the class it claims reddens the markup pin, naming the site and the class', () => {
    const candidate = record();
    assert.ok(pinMarkup(candidate));
    const classed = candidate.sites.find((site) => site.answer.class !== null);
    assert.ok(classed);
    const mutant = clone(candidate);
    const row = mutant.sites.find((site) => site.site === classed.site);
    assert.ok(row);
    row.answer.markup = row.answer.markup.replace(' class="ai-answer"', '');
    assert.notEqual(row.answer.markup, classed.answer.markup);
    const failure = reddens(
      () => pinMarkup(mutant),
      'a markup that omits the class it claims',
    );
    assert.ok(
      failure.message.includes(classed.site),
      `the refusal must name the site; it produced ${JSON.stringify(failure.message.slice(0, 240))}`,
    );
    assert.match(
      failure.message,
      /omits the class it claims/,
      `the refusal must state the rule rather than that something differs; it produced ${JSON.stringify(failure.message.slice(0, 240))}`,
    );
    assert.ok(pinMarkup(candidate));
    console.log(`missing-class mutant: ${failure.message.split('\n')[0]}`);
  });

  it('a class no site claims reddens the markup pin, so the check holds both ways', () => {
    const candidate = record();
    const bare = candidate.sites.find((site) => site.answer.class === null);
    assert.ok(bare);
    const mutant = clone(candidate);
    const row = mutant.sites.find((site) => site.site === bare.site);
    assert.ok(row);
    row.answer.markup = row.answer.markup.replace(
      '<p ',
      '<p class="ai-answer" ',
    );
    assert.notEqual(row.answer.markup, bare.answer.markup);
    const failure = reddens(
      () => pinMarkup(mutant),
      'a markup that gains a class it does not claim',
    );
    assert.ok(failure.message.includes(bare.site));
    assert.match(failure.message, /claims the class null/);
    assert.ok(pinMarkup(candidate));
    console.log(`invented-class mutant: ${failure.message.split('\n')[0]}`);
  });

  it('a row dropped from the record reddens the counts pin, naming the sites it still carries', () => {
    const candidate = record();
    assert.ok(pinCounts(candidate));
    const mutant = clone(candidate);
    const dropped = mutant.sites.pop();
    assert.ok(dropped);
    const failure = reddens(
      () => pinCounts(mutant),
      'a record whose rows moved and whose counts did not',
    );
    assert.ok(
      failure.message.includes('the record states the counts'),
      `the refusal must state that the counts disagree with the rows; it produced ${JSON.stringify(failure.message.slice(0, 240))}`,
    );
    assert.ok(
      !failure.message.includes(dropped.site),
      `the counts pin reports the rows it still holds, and it named the dropped row ${dropped.site}`,
    );
    assert.ok(pinCounts(candidate));
    console.log(`dropped-row mutant: ${failure.message.split('\n')[0]}`);
  });

  it('a pristine absence softened into a value reddens the absence pin, naming the surface', () => {
    const candidate = record();
    assert.ok(pinAbsences(candidate));
    const mutant = clone(candidate);
    const surface = mutant.surfaces[0];
    assert.ok(surface);
    surface.pristine.read = true;
    surface.pristine.found = 1;
    const failure = reddens(
      () => pinAbsences(mutant),
      'an absence softened into a value',
    );
    assert.ok(
      failure.message.includes(surface.surface),
      `the refusal must name the surface; it produced ${JSON.stringify(failure.message.slice(0, 240))}`,
    );
    assert.match(failure.message, /pristine/);
    assert.ok(pinAbsences(candidate));
    console.log(`softened-absence mutant: ${failure.message.split('\n')[0]}`);
  });

  it('a harness claimed but not read reddens the shape pin, so the two facts are load-bearing', () => {
    const candidate = record();
    assert.ok(pinShape(candidate));
    const mutant = clone(candidate);
    mutant.harness.markupRead.read = false;
    const failure = reddens(
      () => pinShape(mutant),
      'a record whose markup read is stated as not read',
    );
    assert.match(failure.message, /no markup was read/);
    assert.ok(pinShape(candidate));
    console.log(`unread-harness mutant: ${failure.message.split('\n')[0]}`);
  });
});
