// @ts-check
// Run: node --test scripts/copy-check.test.mjs
//
// M048 T001 measures the copy each panel surface declares for itself, and the one surface that
// declares none. `research/raw/m048-surface-copy.json` names, per surface, the map or constant its
// sentences live in, every declared sentence with the key it is declared under, every sentence the
// surface writes inline where no map can reach it, and every label it builds a line from. The
// milestone's premise — that the panel compares a page's rendered strings against its own digest —
// is worth nothing if it is asserted rather than read, and a record nobody re-reads drifts the way
// a comment does. So this suite holds the record to the tree: a cited path must exist, the cited
// line must be the line its number names, and that line must contain the sentence the record quotes
// from it. A record that claims a location holds a sentence the cited line does not contain is the
// failure this suite exists for (INTENT.md SC1, SC2; T001 AC2).
//
// T001's half is the measurement above its own section marker. T002's half is below that marker: the
// digest (`extension/copy-digest.json`), the join that explains the declared sentences against it
// (`extension/copy-check.js`), and the four mutants that prove the pins can fail. Nothing above the
// marker reads either file, so T001's ten tests stay the record's own.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { createContext, runInContext } from 'node:vm';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const RECORD = 'research/raw/m048-surface-copy.json';
const APP = 'apps/angular-ai-devtools/src/app';

/**
 * The name filter both copy-record pins hold a surface's `file` to, and the one predicate they share.
 *
 * A panel surface is a `panel-*.ts` file under `src/app/`, and this tree names one in either of two
 * conventions. The first is a bare stem — `panel-tooltip.ts`. The second is Angular's own kind
 * suffix on that stem — `panel-shell.component.ts`, `panel-clipboard.service.ts`,
 * `panel-confirm.service.ts`, `panel-confirm-dialog.component.ts`, `panel-toast.service.ts` — which
 * is what the framework's own file naming says a component and a service are called.
 *
 * The filter admitted the first convention only (`panel-[a-z0-9-]+\.ts` at the coverage pin below,
 * `panel-[a-z-]+\.ts` in `assertSurface`) and that was the defect, not the measurement: five of the
 * six surfaces M072 T002 and T003 shipped carry the suffix, so no copy record could name them and
 * the pin that holds the two records to the tree was red on a tree that was right. The ambiguity was
 * FIVE files against ONE regex, and the owner's ruling is that the regex is the wrong half of the
 * pair: the pin's invariant is that every panel surface on disk is named by a copy record and that
 * only specs and artefacts are excluded, so this pattern is a name filter and the filter is what
 * moves. The six files are not renamed: `scripts/panel-services-guard.test.mjs`,
 * `scripts/panel-confirm-gate.test.mjs` and `scripts/m072-verdict-claims.test.mjs` pin those names.
 *
 * The exclusion is part of the filter and is not relaxed with it. A kind suffix is admitted only when
 * it is a lowercase word other than `spec` or `test`, so `panel-*.spec.ts` and `panel-*.test.ts` stay
 * out of the surface set by name rather than by luck, and the anchored prefix keeps every path
 * outside `src/app/` out of it. The coverage pin proves both halves: a record row that names a spec
 * reddens there by that spec's path, a record that drops a dotted surface reddens there by that
 * surface's path, and the same read with the kind-exclusion removed admits the spec — which is what
 * makes the lookahead load-bearing rather than decorative.
 */
const PANEL_SURFACE_FILE =
  /^apps\/angular-ai-devtools\/src\/app\/panel-[a-z0-9-]+(?:\.(?!spec\.|test\.)[a-z]+)?\.ts$/;

/** The same filter with its kind-exclusion removed, so the spec refusals below can be shown to bite. */
const PANEL_SURFACE_FILE_ANY_KIND =
  /^apps\/angular-ai-devtools\/src\/app\/panel-[a-z0-9-]+(?:\.[a-z]+)?\.ts$/;

/** The four ways a surface can, or cannot, declare the copy it renders. */
const DECLARES = ['map', 'constants', 'inline-only', 'nothing'];

/** The three kinds of line a surface builds inline. */
const INLINE_KINDS = ['sentence', 'label', 'word'];

/**
 * @typedef {object} Citation a line the record read, quoted back with the line's own text.
 * @property {string} file the repository-relative posix path the line is in.
 * @property {number} line the 1-indexed line.
 * @property {string} lineText that line, trimmed, and nothing else removed.
 */

/**
 * @typedef {object} Sentence one sentence a surface declares, with the key it is declared under.
 * @property {string} key the id or constant name the sentence is declared under.
 * @property {string} text the sentence, verbatim.
 * @property {string} kind where the sentence sits and what it is.
 * @property {string} file the file that declares it.
 * @property {number} line the 1-indexed line the sentence's own text sits on.
 * @property {string} lineText that line, trimmed.
 */

/**
 * @typedef {object} Inline one line a surface builds inside a function or a component template.
 * @property {string} text the literal as it is written, interpolations included.
 * @property {string} kind one of `INLINE_KINDS`.
 * @property {boolean} interpolated whether the literal states a `${slot}`.
 * @property {string} file the file the literal is in.
 * @property {number} line the 1-indexed line.
 * @property {string} lineText that line, trimmed.
 */

/**
 * @typedef {object} Absence the case a surface states no sentence at all.
 * @property {string} statement what the surface is.
 * @property {string} why what the record read before stating the absence.
 * @property {string} consequence what a join has to answer for it.
 * @property {Citation[]} evidence the lines the absence rests on.
 */

/**
 * @typedef {object} Surface one panel surface: the copy it declares and where it declares it.
 * @property {string} id the surface's name in this record.
 * @property {string} file the panel-*.ts file it is.
 * @property {string} renderer the function or component that renders it.
 * @property {string} declares one of `DECLARES`.
 * @property {{kind: string, name: string} & Citation|null} declaration where the map or
 *   constant is, or null for a surface that declares none or declares no map.
 * @property {({name: string} & Citation)[]} [alsoDeclares] the other maps and constants the
 *   same surface declares.
 * @property {Sentence[]} sentences every sentence the surface declares.
 * @property {Inline[]} inline every line the surface builds inline.
 * @property {Absence} [absence] present only on a surface that declares nothing.
 * @property {string[]} notes what the entry does and does not enumerate.
 */

const record = JSON.parse(readFileSync(join(ROOT, RECORD), 'utf8'));

/** The lines of one repository file, read once: a path the tree does not hold throws here. */
const lineCache = new Map();
/**
 * @param {string} path
 * @returns {readonly string[]}
 */
function sourceLines(path) {
  const cached = lineCache.get(path);
  if (cached !== undefined) return cached;
  const lines = readFileSync(join(ROOT, path), 'utf8').split('\n');
  lineCache.set(path, lines);
  return lines;
}

/** The whole text of one repository file, for the verbatim search. */
/**
 * @param {string} path
 * @returns {string}
 */
function sourceText(path) {
  const cached = lineCache.get(`#text:${path}`);
  if (typeof cached === 'string') return cached;
  const text = readFileSync(join(ROOT, path), 'utf8');
  lineCache.set(`#text:${path}`, text);
  return text;
}

/**
 * The cited line, trimmed, read out of the file it names — or an assertion failure when the file
 * holds no such line. Nothing here trusts the record's own quotation: this is the read.
 * @param {Citation} citation
 * @param {string} where
 * @returns {string}
 */
function citedLine(citation, where) {
  assert.equal(typeof citation, 'object', `${where} is a citation`);
  assert.ok(citation !== null, `${where} is not null`);
  assert.equal(typeof citation.file, 'string', `${where}.file is a string`);
  assert.ok(citation.file.length > 0, `${where}.file is not empty`);
  assert.ok(
    !citation.file.startsWith('/'),
    `${where}.file is repository-relative`,
  );
  assert.ok(!citation.file.includes('\\'), `${where}.file is posix`);
  assert.ok(!citation.file.includes('..'), `${where}.file is in the tree`);
  assert.ok(
    Number.isInteger(citation.line) && citation.line >= 1,
    `${where}.line is a 1-indexed line number`,
  );
  assert.equal(
    typeof citation.lineText,
    'string',
    `${where}.lineText is a string`,
  );
  assert.ok(
    citation.lineText.trim().length > 0,
    `${where}.lineText is a line that says something`,
  );

  const lines = sourceLines(citation.file);
  assert.ok(
    citation.line <= lines.length,
    `${where} cites ${citation.file}:${citation.line} and the file holds ${
      lines.length
    } lines`,
  );
  return (lines[citation.line - 1] ?? '').replace(/\r$/, '').trim();
}

/**
 * One citation, held to the file and the line it names: the file exists, the line is one that file
 * has, the record's quotation is exactly that line, and — where the record also quotes text — the
 * line contains it. A citation that slid off its line, or that claims a line holds a sentence it
 * does not, reddens here rather than in review.
 * @param {Citation} citation
 * @param {string} where
 * @param {string} [contains] the text the record says that line holds.
 */
function assertCitation(citation, where, contains) {
  const line = citedLine(citation, where);
  assert.equal(
    line,
    citation.lineText.trim(),
    `${where} quotes ${citation.file}:${citation.line} as "${citation.lineText.trim()}" and the line reads "${line}"`,
  );
  if (contains !== undefined)
    assert.ok(
      line.includes(contains),
      `${where} says ${citation.file}:${citation.line} holds "${contains}" and the line reads "${line}"`,
    );
}

/**
 * One declared sentence: quoted verbatim, cited, and found in the file the record names. The
 * verbatim search runs over the whole file, so a sentence whose key and text sit on different
 * lines is still held to the file that declares it.
 * @param {Sentence} sentence
 * @param {string} where
 */
function assertSentence(sentence, where) {
  assert.equal(typeof sentence.key, 'string', `${where} carries a key`);
  assert.ok(sentence.key.trim().length > 0, `${where}.key names the entry`);
  assert.equal(typeof sentence.text, 'string', `${where}.text is a string`);
  assert.ok(sentence.text.trim().length > 0, `${where}.text says something`);
  assert.equal(
    sentence.text,
    sentence.text.trim(),
    `${where}.text carries no leading or trailing whitespace`,
  );
  assert.match(
    sentence.kind,
    /^(sentence|label|word|fragment)-(in-registry|from-constant)$/,
    `${where}.kind says where the sentence sits and what it is`,
  );
  assert.ok(
    !/<[a-z]+>/.test(sentence.text),
    `${where}.text is a sentence and not markup`,
  );
  assertCitation(sentence, where, sentence.text);
  assert.ok(
    sourceText(sentence.file).includes(sentence.text),
    `${where} says ${sentence.file} declares "${sentence.text}" and the file does not carry it`,
  );
}

/**
 * One inline line: cited, quoted, and classified as the kind of line it is. A `label` must carry
 * the label it prefixes a line with, and an `interpolated` flag must be exactly whether the
 * literal states a slot — the two checks that keep the record's three kinds apart.
 * @param {Inline} entry
 * @param {string} where
 */
function assertInline(entry, where) {
  assert.ok(INLINE_KINDS.includes(entry.kind), `${where}.kind is measured`);
  assert.equal(typeof entry.text, 'string', `${where}.text is a string`);
  assert.ok(entry.text.trim().length > 0, `${where}.text says something`);
  assert.equal(
    typeof entry.interpolated,
    'boolean',
    `${where}.interpolated is a boolean`,
  );
  assert.equal(
    entry.interpolated,
    entry.text.includes('${'),
    `${where}.interpolated is exactly whether the text states a slot`,
  );
  if (entry.kind === 'label')
    assert.ok(
      entry.text.includes(':') || entry.text.includes('${'),
      `${where} is a label and carries the label it prefixes the line with`,
    );
  if (entry.kind === 'sentence')
    assert.ok(
      entry.text.trim().length > 8,
      `${where} is a sentence and says more than a label does`,
    );
  assertCitation(entry, where, entry.text);
}

/**
 * One surface: named once, its declaration cited, its sentences and inline lines each held to the
 * line they name, and its `declares` claim made true of what the entry actually carries.
 * @param {Surface} surface
 * @param {string} where
 */
function assertSurface(surface, where) {
  assert.equal(typeof surface.id, 'string', `${where} carries an id`);
  assert.ok(surface.id.trim().length > 0, `${where}.id names the surface`);
  assert.match(
    surface.file,
    PANEL_SURFACE_FILE,
    `${where}.file is a panel surface`,
  );
  assert.equal(
    typeof surface.renderer,
    'string',
    `${where}.renderer names the function that renders it`,
  );
  assert.ok(
    DECLARES.includes(surface.declares),
    `${where}.declares is measured`,
  );
  assert.ok(
    Array.isArray(surface.notes),
    `${where}.notes is a list, even when empty`,
  );

  assert.ok(Array.isArray(surface.sentences), `${where}.sentences is a list`);
  assert.ok(Array.isArray(surface.inline), `${where}.inline is a list`);
  for (const sentence of surface.sentences)
    assertSentence(sentence, `${where}.sentences[${sentence.key}]`);
  for (const entry of surface.inline)
    assertInline(entry, `${where}.inline[${entry.text}]`);

  if (surface.declaration !== null) {
    assert.equal(
      typeof surface.declaration.kind,
      'string',
      `${where}.declaration says what shape the declaration is`,
    );
    assert.equal(
      typeof surface.declaration.name,
      'string',
      `${where}.declaration names the map or constant`,
    );
    assertCitation(
      surface.declaration,
      `${where}.declaration`,
      surface.declaration.name,
    );
  }
  for (const [index, citation] of (surface.alsoDeclares ?? []).entries()) {
    assert.equal(
      typeof citation.name,
      'string',
      `${where}.alsoDeclares[${index}] names a declaration`,
    );
    assertCitation(citation, `${where}.alsoDeclares[${index}]`, citation.name);
  }

  // Where the copy lives, made true of what the entry carries. A surface recorded as declaring a
  // map must name one, a surface recorded as declaring nothing must carry no sentence and no
  // inline line at all, and a surface recorded as writing its copy inline must declare none.
  if (surface.declares === 'map')
    assert.ok(
      surface.declaration !== null,
      `${where} declares its copy in a map and names it`,
    );
  if (surface.declares === 'constants')
    assert.equal(
      surface.sentences.filter((sentence) =>
        sentence.kind.endsWith('-in-registry'),
      ).length,
      0,
      `${where} declares its copy in constants, so no sentence of it sits in a registry`,
    );
  if (surface.declares === 'inline-only') {
    assert.deepEqual(
      surface.sentences,
      [],
      `${where} declares no sentence outside its own template and functions`,
    );
    assert.equal(
      surface.declaration,
      null,
      `${where} declares no map and no constant`,
    );
  }
  if (surface.declares !== 'nothing')
    assert.ok(
      surface.sentences.length + surface.inline.length > 0,
      `${where} renders copy and the record carries it`,
    );

  const absence = surface.absence;
  if (surface.declares === 'nothing') {
    assert.deepEqual(surface.sentences, [], `${where} declares no sentence`);
    assert.deepEqual(surface.inline, [], `${where} writes no line inline`);
    assert.ok(absence !== undefined, `${where} states the absence it is`);
    assert.ok(
      absence.evidence.length > 0,
      `${where} cites the lines it read before stating the absence`,
    );
    for (const [index, citation] of absence.evidence.entries())
      assertCitation(citation, `${where}.absence.evidence[${index}]`);
    assert.ok(
      absence.statement.trim().length > 0,
      `${where}.absence.statement says what the surface is`,
    );
    assert.ok(
      absence.why.trim().length > 0,
      `${where}.absence.why says what was read`,
    );
    assert.ok(
      absence.consequence.trim().length > 0,
      `${where}.absence.consequence says what follows for a join`,
    );
  } else
    assert.equal(
      absence,
      undefined,
      `${where} declares copy and is not an absence case`,
    );
}

/**
 * The counts the record states, recomputed from the entries it carries: a count that drifted from
 * its own list is a red test rather than a footnote nobody re-reads.
 * @param {Surface[]} surfaces
 * @returns {Record<string, number>}
 */
function measure(surfaces) {
  /** @param {(surface: Surface) => boolean} rule */
  const count = (rule) => surfaces.filter(rule).length;
  /** @param {(sentence: Sentence) => boolean} rule */
  const declared = (rule) =>
    surfaces.reduce(
      (total, surface) => total + surface.sentences.filter(rule).length,
      0,
    );
  /** @param {(entry: Inline) => boolean} rule */
  const inline = (rule) =>
    surfaces.reduce(
      (total, surface) => total + surface.inline.filter(rule).length,
      0,
    );
  return {
    surfaces: surfaces.length,
    surfacesWithMap: count((surface) => surface.declares === 'map'),
    surfacesWithConstantsOnly: count(
      (surface) => surface.declares === 'constants',
    ),
    surfacesWithInlineOnly: count(
      (surface) => surface.declares === 'inline-only',
    ),
    surfacesWithNothing: count((surface) => surface.declares === 'nothing'),
    declaredSentences: declared(
      (sentence) =>
        sentence.kind === 'sentence-in-registry' ||
        sentence.kind === 'sentence-from-constant',
    ),
    declaredLabels: declared(
      (sentence) => sentence.kind === 'label-from-constant',
    ),
    declaredWordsAndFragments: declared(
      (sentence) =>
        sentence.kind === 'word-from-constant' ||
        sentence.kind === 'fragment-from-constant',
    ),
    inlineSentences: inline((entry) => entry.kind === 'sentence'),
    inlineLabels: inline((entry) => entry.kind === 'label'),
    inlineWords: inline((entry) => entry.kind === 'word'),
  };
}

/**
 * Every citation the record makes, with the place it sits and the text it says that line holds, so
 * one walk holds the whole record to the tree.
 * @param {any} candidate
 * @returns {Generator<[string, Citation, (string|undefined)]>}
 */
function* allCitations(candidate) {
  for (const surface of candidate.surfaces ?? []) {
    if (surface.declaration)
      yield [
        `surfaces[${surface.id}].declaration`,
        surface.declaration,
        surface.declaration.name,
      ];
    for (const [index, citation] of (surface.alsoDeclares ?? []).entries())
      yield [
        `surfaces[${surface.id}].alsoDeclares[${index}]`,
        citation,
        citation.name,
      ];
    for (const sentence of surface.sentences ?? [])
      yield [
        `surfaces[${surface.id}].sentences[${sentence.key}]`,
        sentence,
        sentence.text,
      ];
    for (const entry of surface.inline ?? [])
      yield [
        `surfaces[${surface.id}].inline[${entry.text}]`,
        entry,
        entry.text,
      ];
    for (const [index, citation] of (surface.absence?.evidence ?? []).entries())
      yield [
        `surfaces[${surface.id}].absence.evidence[${index}]`,
        citation,
        undefined,
      ];
  }
  for (const correction of candidate.corrections ?? [])
    for (const [index, citation] of (correction.citations ?? []).entries())
      yield [`corrections.citations[${index}]`, citation, undefined];
  for (const entry of candidate.excluded ?? [])
    yield [`excluded[${entry.file}]`, entry, undefined];
}

/**
 * One file's code with its comments removed: the doc comments in these modules are prose and render
 * nothing, so a scan for rendered copy has to read the code and not the file. Returns the quoted
 * string literals it finds and whether it carries a template literal.
 * @param {string} path
 * @returns {{literals: string[], sentences: string[], templates: number}}
 */
function codeScan(path) {
  const code = sourceText(path)
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\/\/[^\n]*/g, '');
  const literals = [...code.matchAll(/(['"])([^'"\n]*)\1/g)].map(
    (match) => match[2] ?? '',
  );
  return {
    literals,
    sentences: literals.filter((literal) => /\s/.test(literal)),
    templates: [...code.matchAll(/`/g)].length,
  };
}

/**
 * The record's whole shape and every entry's claim. Kept callable so a doctored record can be put
 * through the same check the record itself passes — which is what makes AC2 a pin and not a hope.
 * @param {any} candidate
 */
function validate(candidate) {
  for (const key of [
    'schema',
    'milestone',
    'task',
    'head',
    'measuredAt',
    'lineTextConvention',
    'counts',
    'surfaces',
    'absences',
    'mapSurfaces',
    'noMapSurfaces',
    'excluded',
    'corrections',
    'notCaptured',
    'verdict',
  ])
    assert.ok(key in candidate, `the record carries ${key}`);
  assert.equal(
    candidate.schema,
    'm048-surface-copy/v1',
    'the record declares its schema',
  );
  assert.match(
    String(candidate.head),
    /^[0-9a-f]{40}$/,
    'head is one commit sha, not a branch name',
  );
  assert.ok(
    typeof candidate.measuredAt === 'string' &&
      candidate.measuredAt.trim().length > 0,
    'measuredAt says what was read and what was not',
  );

  assert.ok(Array.isArray(candidate.surfaces), 'surfaces is a list');
  assert.ok(candidate.surfaces.length >= 1, 'at least one surface is measured');
  for (const surface of candidate.surfaces)
    assertSurface(surface, `surfaces[${surface.id}]`);

  /** @type {Surface[]} */
  const surfaces = candidate.surfaces;
  const ids = surfaces.map((surface) => surface.id);
  assert.equal(new Set(ids).size, ids.length, 'each surface is named once');
  const files = surfaces.map((surface) => surface.file);
  assert.equal(
    new Set(files).size,
    files.length,
    'each surface file is recorded once',
  );

  // The absence case SC2 rests on: the surfaces that declare nothing are exactly the record's
  // absences, so a surface cannot be dropped by being left out of one list and not the other.
  assert.deepEqual(
    candidate.absences,
    surfaces.filter((s) => s.declares === 'nothing').map((s) => s.id),
    'the record’s absences are exactly the surfaces that declare nothing',
  );
  assert.deepEqual(
    candidate.mapSurfaces,
    surfaces.filter((s) => s.declares === 'map').map((s) => s.id),
    'the record’s map surfaces are exactly the surfaces that declare a map',
  );
  assert.deepEqual(
    candidate.noMapSurfaces,
    surfaces.filter((s) => s.declares !== 'map').map((s) => s.id),
    'the surfaces left off the map list are exactly the ones that declare no map',
  );

  const measured = measure(surfaces);
  for (const [key, value] of Object.entries(measured))
    assert.equal(
      candidate.counts[key],
      value,
      `counts.${key} is the number its entries carry`,
    );
  assert.equal(
    typeof candidate.counts.citations,
    'number',
    'the record counts the lines it cites',
  );

  assert.ok(Array.isArray(candidate.notCaptured), 'notCaptured is a list');
  assert.ok(
    candidate.notCaptured.length >= 1,
    'the record states what it does not claim',
  );
  for (const claim of candidate.notCaptured)
    assert.ok(
      typeof claim === 'string' && claim.trim().length > 0,
      'every notCaptured entry says something',
    );
  assert.ok(
    Array.isArray(candidate.excluded) && candidate.excluded.length >= 1,
    'the files that match panel-*.ts and are not surfaces are named',
  );

  // A number the record states about a file outside the panel carries the command that produced
  // it, so a reader can re-run the count instead of trusting the sentence around it.
  assert.ok(
    Array.isArray(candidate.measurements),
    'the record carries the commands its off-record numbers came from',
  );
  for (const [index, measurement] of candidate.measurements.entries()) {
    for (const key of ['what', 'command'])
      assert.ok(
        typeof measurement[key] === 'string' &&
          measurement[key].trim().length > 0,
        `measurements[${index}].${key} says something`,
      );
    assert.ok(
      Array.isArray(measurement.output) && measurement.output.length > 0,
      `measurements[${index}] carries the output it was read from`,
    );
    for (const line of measurement.output)
      assert.equal(
        typeof line,
        'string',
        `measurements[${index}].output is text`,
      );
  }
}

/** The record with one surface patched, for the refusals below. */
/**
 * @param {string} id
 * @param {object} patch
 */
function doctored(id, patch) {
  return {
    ...record,
    surfaces: record.surfaces.map((/** @type {Surface} */ surface) =>
      surface.id === id ? { ...surface, ...patch } : surface,
    ),
  };
}

/** One surface of the record, which every refusal below needs. */
/**
 * @param {string} id
 * @returns {Surface}
 */
function surfaceOf(id) {
  const found = record.surfaces.find(
    (/** @type {Surface} */ surface) => surface.id === id,
  );
  assert.ok(found !== undefined, `the record carries ${id}`);
  return found;
}

test('the record is every panel surface, the copy each declares, and the absence', () => {
  validate(record);
  assert.ok(
    record.surfaces.length >= 2,
    'the record measures more than one surface',
  );
  assert.ok(
    record.counts.surfacesWithMap >= 1,
    'at least one surface declares its sentences in a map',
  );
  assert.ok(
    record.counts.declaredSentences >= 1,
    'at least one sentence is declared where a digest can read it',
  );
  assert.ok(
    record.counts.inlineSentences >= 1,
    'at least one sentence is written inline, which is the finding this record carries',
  );
  assert.ok(
    record.absences.length >= 1,
    'at least one surface declares no sentence at all, because that is SC2',
  );
  console.log(
    `T001 surfaces: ${record.counts.surfaces} surfaces, ` +
      `${record.counts.declaredSentences} declared sentences, ` +
      `${record.counts.inlineSentences} inline sentences, ` +
      `${record.absences.length} absence`,
  );
});

test('every cited path and line is the one the record read', () => {
  let citations = 0;
  for (const [where, citation, contains] of allCitations(record)) {
    assertCitation(citation, where, contains);
    citations += 1;
  }
  assert.equal(
    citations,
    record.counts.citations,
    `the record says it cites ${record.counts.citations} lines and this walk read every one`,
  );
  assert.ok(citations >= 100, `the record cites ${citations} lines`);
  console.log(`T001 citations: ${citations} lines re-read`);
});

test('every declared sentence appears verbatim in the file it is cited in', () => {
  let sentences = 0;
  for (const surface of record.surfaces) {
    const text = sourceText(surface.file);
    for (const sentence of surface.sentences) {
      assert.ok(
        text.includes(sentence.text),
        `${surface.id} declares "${sentence.text}" in ${surface.file}, which does not carry it`,
      );
      sentences += 1;
    }
  }
  assert.ok(
    sentences >= 50,
    `the record carries ${sentences} declared sentences`,
  );
  console.log(`T001 verbatim: ${sentences} sentences found in their files`);
});

/**
 * The copy records written after T001's, each of which records one surface's copy in the shape this
 * record uses. `research/raw/m048-surface-copy.json` is T001's measurement of the surfaces that
 * existed at M048, and a later milestone that adds a surface which declares no sentence has nothing
 * to add to it: the digest gains no row, so no sentence of the record moves. The surface still has
 * to be recorded, and its own milestone's surface record is what records it — so the coverage pin
 * below reads both kinds of record and holds the union to the tree. A surface named by neither
 * record, or by both, still reddens there by name.
 */
const LATER_COPY_RECORDS = ['research/raw/m061-surface.json'];

/**
 * The later copy records, parsed from disk: their `surfaces` list is the shape this suite reads, one
 * `{ id, file, declares }` per surface the record measures.
 * @returns {{path: string, surfaces: {id: string, file: string}[]}[]}
 */
function laterCopyRecords() {
  return LATER_COPY_RECORDS.map((path) => ({
    path,
    surfaces: JSON.parse(readFileSync(join(ROOT, path), 'utf8')).surfaces,
  }));
}

// ------------------------------------------------------------------------------------------------
// The copy records, written from a walk of disk under the surface filter.
//
// The coverage pin below holds two rows to the tree: `research/raw/m048-surface-copy.json` names
// every `panel-*.ts` file that is a vitest spec in its `excluded` list, and
// `research/raw/m061-surface.json` names every surface the M048 record does not measure in its
// `surfaces` list. Both lists were authored by hand, so every milestone that shipped a panel file
// added its own rows by hand and the coverage pin was red — the build blocked — until each row
// existed: M072 T006 recorded six panel surfaces and the five specs the pin counts, and M073 T005
// added three more rows. A row a walk of disk can derive is not a row a milestone should have to
// type, so this section is the armed writer, and both records are named in
// `scripts/recordings.json` with this suite and their own arm.
//
// Default run — a read: it hashes both records at load and after the pins, asserts neither moved,
// and asserts each record is byte for byte what this head derives, naming the first field that
// differs when it is not. A default run writes nothing.
//
//   node --test scripts/copy-check.test.mjs
//
// The writes, one arm per record; an arm writes only its own file, only when a byte moved, and only
// a candidate that is a fixed point of this suite's own pins, so a second armed run leaves the file
// byte-identical.
//
//   M048_CAPTURE=1 node --test scripts/copy-check.test.mjs
//   M061_CAPTURE=1 node --test scripts/copy-check.test.mjs
//
// What the walk derives and what it carries. A row's identity is read from the tree: its `file`, the
// `line` and `lineText` of the vitest import a spec is excluded by, and the `id` a surface row is
// keyed by (`panel-<id>`, with Angular's kind suffix dropped — fifteen of the sixteen recorded ids
// are that derivation and one is a name, which `surfaceIdOf` states). What a milestone wrote about a
// row it already recorded — a spec's `why`, a surface's `statement` — is carried byte for byte,
// because a walk cannot write prose; and so is `declares`, which is a reading of the copy a file
// renders and not a property of its code. Measured on the sixteen surfaces the later record carries:
// nine are `inline-only` and six are `nothing`, and the two sets do not separate by any count a walk
// takes — `panel-toast.service.ts` and `panel-confirm-dialog.component.ts` each carry two template
// literals and no sentence-shaped literal and one is `inline-only` and the other `nothing`,
// `panel-tooltip.ts` carries one template and no sentence literal and is `nothing` where eight
// `inline-only` rows carry the same, and `panel-shell.harness.ts` is `nothing` with three
// sentence-shaped literals of its own (the messages it throws and the words a surface it drove
// drew). So a row for a file no record names yet is written from the walk with `declares` recorded
// only where the suite's own absence measure reads it — no template literal and no sentence-shaped
// literal in its code, which is the measure the absence pin above holds `panel-context.ts` to — and
// left out, with the reading owed, where it is a reading the walk did not take.

/** The two records this section writes, and the one arm that writes each. */
const LATER_RECORD = LATER_COPY_RECORDS[0];
const CAPTURE_CHECK = 'node --test scripts/copy-check.test.mjs';
const M048_ARM = 'M048_CAPTURE=1';
const M061_ARM = 'M061_CAPTURE=1';
const M048_ARMED = String(process.env.M048_CAPTURE ?? '').trim() === '1';
const M061_ARMED = String(process.env.M061_CAPTURE ?? '').trim() === '1';

/** The bytes both records carry at load, so the default pin proves a run is a read. */
let m048Baseline = createHash('sha256')
  .update(readFileSync(join(ROOT, RECORD)))
  .digest('hex');
let m061Baseline = createHash('sha256')
  .update(readFileSync(join(ROOT, LATER_RECORD)))
  .digest('hex');

/** One value's sha256, so a run's own bytes can be compared rather than described. */
/** @param {Buffer | string} bytes @returns {string} */
function digestOf(bytes) {
  return createHash('sha256').update(bytes).digest('hex');
}

/** The one serialization each record is written in: two-space JSON and one trailing newline. */
/** @param {any} value @returns {string} */
function canonicalJson(value) {
  return `${JSON.stringify(value, null, 2)}\n`;
}

/**
 * The first place two values differ, as `path: recorded -> derived`, so a stale row is named rather
 * than reported as a difference somewhere in a record of several thousand lines.
 * @param {any} left @param {any} right @param {string} at @returns {string}
 */
function firstRowDifference(left, right, at) {
  if (JSON.stringify(left) === JSON.stringify(right)) return '';
  if (Array.isArray(left) && Array.isArray(right)) {
    if (left.length !== right.length)
      return `${at}: ${String(left.length)} row(s) -> ${String(right.length)} row(s)`;
    for (let index = 0; index < left.length; index += 1) {
      const found = firstRowDifference(
        left[index],
        right[index],
        `${at}[${String(index)}]`,
      );
      if (found !== '') return found;
    }
    return at;
  }
  if (left !== null && right !== null) {
    if (typeof left === 'object' && typeof right === 'object') {
      for (const key of [
        ...new Set([...Object.keys(left), ...Object.keys(right)]),
      ]) {
        const found = firstRowDifference(
          left[key],
          right[key],
          at === '' ? key : `${at}.${key}`,
        );
        if (found !== '') return found;
      }
      return at;
    }
  }
  return `${at}: ${JSON.stringify(left)} -> ${JSON.stringify(right)}`;
}

/**
 * Every `panel-*.ts` file on disk under `src/app/`, split by the one filter the coverage pin holds
 * a surface's `file` to: the surfaces it admits and the specs it refuses.
 * @returns {{ all: string[], surfaces: string[], specs: string[] }}
 */
function panelFilesOnDisk() {
  const all = readdirSync(join(ROOT, APP))
    .filter((name) => /^panel-.*\.ts$/.test(name))
    .map((name) => `${APP}/${name}`)
    .sort();
  return {
    all,
    surfaces: all.filter((file) => PANEL_SURFACE_FILE.test(file)),
    specs: all.filter((file) => !PANEL_SURFACE_FILE.test(file)),
  };
}

/**
 * The id a surface row is keyed by, read off its file name: `panel-<id>.ts`, or
 * `panel-<id>.<kind>.ts` with the kind suffix dropped. Measured on the sixteen rows the later
 * record carries: fifteen ids are this derivation exactly and one is not — `panel-shell.harness.ts`
 * is recorded as `shell-harness`, where dropping the suffix would give `shell`. A carried row keeps
 * the id it was recorded under, so the walk disagrees with no row; a new row takes this derivation,
 * and an id that is a name rather than a derivation is a row's own to change.
 * @param {string} file
 * @returns {string}
 */
function surfaceIdOf(file) {
  const match =
    /^apps\/angular-ai-devtools\/src\/app\/panel-([a-z0-9-]+)(?:\.[a-z]+)?\.ts$/.exec(
      file,
    );
  assert.ok(match !== null, `${file} is a panel surface file name`);
  return String(match[1]);
}

/**
 * The line a spec is excluded by: its first import from vitest, 1-indexed, with that line trimmed
 * exactly as `lineTextConvention` states.
 * @param {string} file
 * @returns {{ line: number, lineText: string }}
 */
function vitestImportLine(file) {
  const lines = sourceLines(file);
  const at = lines.findIndex((line) => /from ['"]vitest['"]/.test(line));
  assert.ok(
    at >= 0,
    `${file} is a spec the record excludes, and its code carries no import from vitest`,
  );
  return {
    line: at + 1,
    lineText: (lines[at] ?? '').replace(/\r$/, '').trim(),
  };
}

/**
 * The capture block a record written by this suite carries: the arm that writes it, the check that
 * reads it, and the one file it writes. `scripts/recordings-manifest.test.mjs` holds every row of
 * `scripts/recordings.json` on four sides, one of which is this block's `command` naming its suite
 * and its arm, so a record the manifest names states the command that writes it.
 * @param {string} recordRel @param {string} arm @param {string} note
 * @returns {any}
 */
function captureBlock(recordRel, arm, note) {
  return {
    command: `${arm} ${CAPTURE_CHECK}`,
    check: CAPTURE_CHECK,
    records: recordRel,
    writes:
      'one: the armed test walks the panel files on disk, re-derives this record’s identity rows and writes the file only when a byte moved, and it refuses a candidate that is not a fixed point of this suite’s own pins, so a second armed run is byte-identical',
    armedBy: arm,
    note,
  };
}

/**
 * The `why` a walk writes for a spec no record names yet: what the file is, read off the vitest
 * import that excludes it, and which walk wrote the row.
 * @param {string} file @param {{ line: number, lineText: string }} citation
 * @returns {string}
 */
function derivedSpecWhy(file, citation) {
  return `a vitest spec, not a surface: \`${file}\` imports the test framework at line ${String(citation.line)} and renders no copy of its own. It matches \`panel-*.ts\`, so it is named here rather than counted as a surface; the row was written by the armed copy-record generator (\`${M048_ARM} ${CAPTURE_CHECK}\`) from a walk of \`${APP}/panel-*.ts\`.`;
}

/**
 * One surface row the walk writes for a file no record names yet: the id its name carries, its file,
 * and — only where the suite's own absence measure reads it — `declares: 'nothing'` with
 * `sentences: 0`. Where the code carries a template literal or a sentence-shaped literal the walk
 * cannot tell whether the words are copy a reader sees (two of the five `nothing` rows the later
 * record carries have templates of their own), so `declares` is left out and the row says so rather
 * than inventing the reading.
 * @param {string} file
 * @returns {any}
 */
function derivedSurfaceRow(file) {
  const id = surfaceIdOf(file);
  const scan = codeScan(file);
  const absent = scan.templates === 0 && scan.sentences.length === 0;
  const walked = `the surface \`${file}\`, written by the armed copy-record generator (\`${M061_ARM} ${CAPTURE_CHECK}\`) from a walk of \`${APP}/panel-*.ts\` rather than by hand: the walk names the file and reads its id \`${id}\` off its name.`;
  const statement = absent
    ? `${walked} Its code carries no template literal and no sentence-shaped string literal, which is the reading the copy record above holds its own absence case to, so the row records \`nothing\`: it renders no copy a digest could explain.`
    : `${walked} Its code carries ${String(scan.templates)} template literal(s) and ${String(scan.sentences.length)} sentence-shaped string literal(s), which does not say whether the words it holds are copy a reader sees, so \`declares\` is left out of this row rather than guessed: a reading of the copy it renders is owed.`;
  return absent
    ? { id, file, declares: 'nothing', sentences: 0, statement }
    : { id, file, statement };
}

/**
 * The M048 copy record with its `excluded` list re-derived from the tree: every `panel-*.ts` spec on
 * disk, in the record's own order for the rows it already carries and by path for the rows this walk
 * adds, each row's citation read from its file. The record's `counts.citations` is recomputed from
 * the entries the candidate carries, which is the same count the pin above re-walks.
 * @param {any} committed
 * @returns {{ record: any, added: string[], dropped: string[] }}
 */
function deriveSurfaceCopyRecord(committed) {
  const disk = panelFilesOnDisk();
  const carried = new Map(
    (committed.excluded ?? []).map((/** @type {any} */ entry) => [
      String(entry.file),
      entry,
    ]),
  );
  /** @type {string[]} */
  const recorded = (committed.excluded ?? []).map((/** @type {any} */ entry) =>
    String(entry.file),
  );
  const kept = recorded.filter((file) => disk.specs.includes(file));
  const dropped = recorded.filter((file) => !disk.specs.includes(file));
  const added = disk.specs.filter((file) => !carried.has(file));
  const excluded = [...kept, ...added].map((file) => {
    const row = carried.get(file);
    const citation = vitestImportLine(file);
    if (row === undefined)
      return {
        file,
        line: citation.line,
        lineText: citation.lineText,
        why: derivedSpecWhy(file, citation),
      };
    return { ...row, file, line: citation.line, lineText: citation.lineText };
  });
  const record = {
    ...committed,
    excluded,
    capture: captureBlock(
      RECORD,
      M048_ARM,
      'the `excluded` list and its citations are the rows the armed walk derives from the tree; the `surfaces`, their sentences, their inline lines and the prose this record carries about them are the M048 measurement and are this suite’s record, not this writer’s',
    ),
  };
  record.counts = {
    ...record.counts,
    citations: [...allCitations(record)].length,
  };
  return { record, added, dropped };
}

/**
 * The later surface record with its `surfaces` list re-derived from the tree: every surface on disk
 * that the M048 record does not measure, in the record's own order for the rows it already carries
 * and by path for the rows this walk adds. A carried row is kept whole — the walk does not rewrite a
 * reading it did not take.
 * @param {any} committed @param {string[]} measuredByM048
 * @returns {{ record: any, added: string[], dropped: string[] }}
 */
function deriveLaterSurfaceRecord(committed, measuredByM048) {
  const disk = panelFilesOnDisk();
  const owed = disk.surfaces.filter((file) => !measuredByM048.includes(file));
  const carried = new Map(
    (committed.surfaces ?? []).map((/** @type {any} */ row) => [
      String(row.file),
      row,
    ]),
  );
  /** @type {string[]} */
  const recorded = (committed.surfaces ?? []).map((/** @type {any} */ row) =>
    String(row.file),
  );
  const kept = recorded.filter((file) => owed.includes(file));
  const dropped = recorded.filter((file) => !owed.includes(file));
  const added = owed.filter((file) => !carried.has(file)).sort();
  const surfaces = [...kept, ...added].map(
    (file) => carried.get(file) ?? derivedSurfaceRow(file),
  );
  const record = {
    ...committed,
    surfaces,
    capture: captureBlock(
      LATER_RECORD,
      M061_ARM,
      'the `surfaces` list is the coverage rows the armed walk derives from the tree; every other field of this record — the route, the loader key, the states, the copy block and the prose — is the M061 measurement and is this suite’s record, not this writer’s',
    ),
  };
  return { record, added, dropped };
}

/** The M048 record on disk, parsed, so a candidate can be held to the coverage pin beside it. */
/** @returns {any} */
function surfaceCopyRecordOnDisk() {
  return JSON.parse(readFileSync(join(ROOT, RECORD), 'utf8'));
}

/**
 * The pin a candidate M048 record must pass before it is written: its own shape and every entry's
 * claim (`validate`), its `excluded` list naming exactly the specs on disk, and every surface it
 * carries being a surface on disk. It does not read the later record for this: an armed run of this
 * record must not be refused because the other record has not been armed yet, which is the order a
 * milestone that ships a panel file and its spec together would arm them in either way round.
 * @param {any} candidate
 */
function pinSurfaceCopyCandidate(candidate) {
  validate(candidate);
  const disk = panelFilesOnDisk();
  assert.deepEqual(
    candidate.excluded
      .map((/** @type {any} */ entry) => String(entry.file))
      .sort(),
    disk.specs,
    'the candidate names every panel-*.ts spec on disk as excluded, and no other file',
  );
  for (const surface of candidate.surfaces)
    assert.ok(
      disk.surfaces.includes(String(surface.file)),
      `${surface.file} is a panel surface and the candidate names it, so it must be one on disk`,
    );
}

/**
 * The pin a candidate later surface record must pass before it is written: the coverage pin's own
 * union test, read against the M048 record's `surfaces` and this candidate, so every surface on
 * disk is named by exactly one copy record and no file is named twice. The M048 record's `excluded`
 * list is not read here, for the reason the other pin does not read this record.
 * @param {any} candidate
 */
function pinLaterSurfaceCandidate(candidate) {
  const disk = panelFilesOnDisk();
  const measured = surfaceCopyRecordOnDisk().surfaces.map(
    (/** @type {any} */ surface) => String(surface.file),
  );
  const later = (candidate.surfaces ?? []).map((/** @type {any} */ surface) =>
    String(surface.file),
  );
  assert.equal(
    new Set([...measured, ...later]).size,
    measured.length + later.length,
    'each surface is measured by one copy record and not by two, so one file is never two rows',
  );
  assert.deepEqual(
    [...measured, ...later].sort(),
    disk.surfaces,
    'the two copy records measure every panel-*.ts surface on disk and no other file',
  );
  for (const file of later)
    assert.match(
      file,
      PANEL_SURFACE_FILE,
      `${file} is a panel surface and not a spec or an artefact`,
    );
}

/**
 * One armed write: derive the candidate from the bytes on disk, compare, and write only when a byte
 * moved, so a second armed run leaves the file byte-identical. Nothing is written unless the
 * candidate passes the pins that hold the file's own rows to the tree and is a fixed point of the
 * derivation — a writer that derives a different shape from its reader writes bytes its own default
 * run calls wrong, silently.
 * @param {string} path
 * @param {(committed: any) => { record: any, added: string[], dropped: string[] }} derive
 * @param {(candidate: any) => void} pin
 * @returns {{ wrote: boolean, before: string, after: string, added: string[], dropped: string[], moved: string }}
 */
function captureRecordFile(path, derive, pin) {
  const text = readFileSync(path, 'utf8');
  const before = digestOf(text);
  const committed = JSON.parse(text);
  const outcome = derive(committed);
  const candidate = canonicalJson(outcome.record);
  if (candidate === text)
    return {
      wrote: false,
      before,
      after: before,
      added: outcome.added,
      dropped: outcome.dropped,
      moved: '',
    };
  const moved = firstRowDifference(committed, outcome.record, '');
  assert.doesNotThrow(
    () => pin(outcome.record),
    'armed capture refused: the candidate record fails the pins that hold it to the tree, so nothing was written',
  );
  assert.equal(
    canonicalJson(derive(JSON.parse(candidate)).record),
    candidate,
    'armed capture refused: the bytes it would write fail this suite’s default pin, so the capture does not derive through the pin its reader holds. Nothing was written.',
  );
  writeFileSync(path, candidate);
  return {
    wrote: true,
    before,
    after: digestOf(readFileSync(path)),
    added: outcome.added,
    dropped: outcome.dropped,
    moved,
  };
}

/** The M048 copy record as this head derives it, from the bytes on disk. */
function derivedSurfaceCopyRecord() {
  const text = readFileSync(join(ROOT, RECORD), 'utf8');
  return { text, ...deriveSurfaceCopyRecord(JSON.parse(text)) };
}

/** The later surface record as this head derives it, from the bytes on disk beside the M048 record. */
function derivedLaterSurfaceRecord() {
  const text = readFileSync(join(ROOT, LATER_RECORD), 'utf8');
  const measured = surfaceCopyRecordOnDisk().surfaces.map(
    (/** @type {any} */ surface) => String(surface.file),
  );
  return {
    text,
    ...deriveLaterSurfaceRecord(JSON.parse(text), measured),
  };
}

// Declared before the coverage pin and the record's own pins, so an armed run writes before the
// read-only pins read the records back: the same pins then prove the freshly written bytes are the
// ones this head derives.
if (M048_ARMED) {
  test('ARMED (M048_CAPTURE=1) — the copy record is written from the walk of disk, and a second run changes no byte', () => {
    const first = captureRecordFile(
      join(ROOT, RECORD),
      deriveSurfaceCopyRecord,
      pinSurfaceCopyCandidate,
    );
    console.log(
      first.wrote
        ? `armed run wrote ${RECORD} (${first.moved}); added ${JSON.stringify(first.added)}, dropped ${JSON.stringify(first.dropped)}`
        : 'armed run: nothing moved, nothing written',
    );
    assert.equal(
      first.after,
      digestOf(readFileSync(join(ROOT, RECORD))),
      'the bytes the armed run reports are not the bytes on disk',
    );
    const second = captureRecordFile(
      join(ROOT, RECORD),
      deriveSurfaceCopyRecord,
      pinSurfaceCopyCandidate,
    );
    assert.equal(
      second.wrote,
      false,
      `a second armed run wrote, and nothing had moved: ${second.moved}`,
    );
    assert.equal(
      second.after,
      first.after,
      'a second armed run changed the record, so the re-capture is not idempotent',
    );
    const written = surfaceCopyRecordOnDisk();
    assert.doesNotThrow(
      () => pinSurfaceCopyCandidate(written),
      'the record the armed run wrote does not pass the pins it was written for',
    );
    m048Baseline = digestOf(readFileSync(join(ROOT, RECORD)));
  });
}

if (M061_ARMED) {
  test('ARMED (M061_CAPTURE=1) — the later surface record is written from the walk of disk, and a second run changes no byte', () => {
    const measured = surfaceCopyRecordOnDisk().surfaces.map(
      (/** @type {any} */ surface) => String(surface.file),
    );
    const derive = (/** @type {any} */ committed) =>
      deriveLaterSurfaceRecord(committed, measured);
    const first = captureRecordFile(
      join(ROOT, LATER_RECORD),
      derive,
      pinLaterSurfaceCandidate,
    );
    console.log(
      first.wrote
        ? `armed run wrote ${LATER_RECORD} (${first.moved}); added ${JSON.stringify(first.added)}, dropped ${JSON.stringify(first.dropped)}`
        : 'armed run: nothing moved, nothing written',
    );
    assert.equal(
      first.after,
      digestOf(readFileSync(join(ROOT, LATER_RECORD))),
      'the bytes the armed run reports are not the bytes on disk',
    );
    const second = captureRecordFile(
      join(ROOT, LATER_RECORD),
      derive,
      pinLaterSurfaceCandidate,
    );
    assert.equal(
      second.wrote,
      false,
      `a second armed run wrote, and nothing had moved: ${second.moved}`,
    );
    assert.equal(
      second.after,
      first.after,
      'a second armed run changed the record, so the re-capture is not idempotent',
    );
    assert.doesNotThrow(
      () =>
        pinLaterSurfaceCandidate(
          JSON.parse(readFileSync(join(ROOT, LATER_RECORD), 'utf8')),
        ),
      'the record the armed run wrote does not pass the pin it was written for',
    );
    m061Baseline = digestOf(readFileSync(join(ROOT, LATER_RECORD)));
  });
}

test('the two copy records are the rows the walk derives, and a default run writes neither', () => {
  // A read: both records carry at the end of this run the bytes they carried at load.
  assert.equal(
    digestOf(readFileSync(join(ROOT, RECORD))),
    m048Baseline,
    `${RECORD} changed during this run, so the suite is not read-only`,
  );
  assert.equal(
    digestOf(readFileSync(join(ROOT, LATER_RECORD))),
    m061Baseline,
    `${LATER_RECORD} changed during this run, so the suite is not read-only`,
  );

  // Each record is byte for byte what this head derives, naming the first row or field that differs.
  const copyDerived = derivedSurfaceCopyRecord();
  assert.equal(
    canonicalJson(copyDerived.record),
    copyDerived.text,
    `${RECORD} is not the rows this head derives: ${firstRowDifference(JSON.parse(copyDerived.text), copyDerived.record, '')} — re-capture with ${M048_ARM} ${CAPTURE_CHECK}`,
  );
  const laterDerived = derivedLaterSurfaceRecord();
  assert.equal(
    canonicalJson(laterDerived.record),
    laterDerived.text,
    `${LATER_RECORD} is not the rows this head derives: ${firstRowDifference(JSON.parse(laterDerived.text), laterDerived.record, '')} — re-capture with ${M061_ARM} ${CAPTURE_CHECK}`,
  );

  // The walk reads every panel file on disk and names it in exactly one of the two records, so a
  // file this head derives no row for is named here rather than silently left out.
  const disk = panelFilesOnDisk();
  console.log(
    `copy records: ${String(disk.all.length)} panel-*.ts files on disk — ` +
      `${String(copyDerived.record.surfaces.length)} measured by ${RECORD}, ` +
      `${String(copyDerived.record.excluded.length)} specs excluded there, ` +
      `${String(laterDerived.record.surfaces.length)} surfaces recorded by ${LATER_RECORD}; ` +
      `sha256 ${m048Baseline.slice(0, 12)} and ${m061Baseline.slice(0, 12)}`,
  );
});

// ------------------------------------------------------------------------------------------------
/**
 * The coverage pin, callable so a doctored pair of records can be put through it: every `panel-*.ts`
 * surface on disk is named by exactly one copy record, every file the records name is a surface the
 * tree holds, and the archetype of a surface that the records leave out reddens by its own path.
 * @param {any} copyRecord T001's record, with its `surfaces` and `excluded` lists.
 * @param {{path: string, surfaces: {id: string, file: string}[]}[]} later the later records.
 */
function assertSurfaceCoverage(copyRecord, later) {
  const onDisk = readdirSync(join(ROOT, APP))
    .filter((name) => /^panel-.*\.ts$/.test(name))
    .map((name) => `${APP}/${name}`)
    .sort();
  const specs = onDisk.filter((file) => file.endsWith('.spec.ts'));
  const surfaces = onDisk.filter((file) => !file.endsWith('.spec.ts'));

  /** @type {string[]} */
  const recorded = copyRecord.surfaces.map(
    (/** @type {Surface} */ surface) => surface.file,
  );
  /** @type {string[]} */
  const laterFiles = later.flatMap((entry) =>
    entry.surfaces.map((surface) => surface.file),
  );

  assert.equal(
    new Set([...recorded, ...laterFiles]).size,
    recorded.length + laterFiles.length,
    'each surface is measured by one copy record and not by two, so one file is never two rows',
  );
  assert.deepEqual(
    [...recorded, ...laterFiles].sort(),
    surfaces,
    'the copy records measure every panel-*.ts surface and no other file, so a surface no record names is a surface nobody measured',
  );
  for (const file of laterFiles)
    assert.match(
      file,
      PANEL_SURFACE_FILE,
      `${file} is a panel surface and not a spec or an artefact`,
    );
  assert.deepEqual(
    copyRecord.excluded.map((/** @type {any} */ entry) => entry.file).sort(),
    specs,
    'the panel-*.ts files that are specs are named as excluded, not dropped',
  );
  for (const file of specs)
    assert.match(
      sourceText(file),
      /from 'vitest'/,
      `${file} is a spec and the record says so`,
    );
  return { surfaces, specs };
}

test('every surface on disk is in a copy record, and the specs are named as excluded', () => {
  const { surfaces, specs } = assertSurfaceCoverage(record, laterCopyRecords());
  console.log(
    `T001 coverage: ${surfaces.length} surfaces and ${specs.length} specs on disk, ` +
      `${record.surfaces.length} measured by ${RECORD} and ` +
      `${surfaces.length - record.surfaces.length} by a later surface record`,
  );

  // Mutant: the surface a later record names dropped from that record. It is on disk and no copy
  // record names it, so the coverage pin must redden naming the file rather than pass on a union
  // that quietly lost a row.
  const withoutLater = laterCopyRecords().map((entry) => ({
    ...entry,
    surfaces: entry.surfaces.filter(
      (surface) => surface.id !== 'locale-correctness',
    ),
  }));
  assert.notDeepEqual(
    withoutLater,
    laterCopyRecords(),
    'the dropped-surface mutant must change the later record',
  );
  assert.throws(
    () => assertSurfaceCoverage(record, withoutLater),
    (err) =>
      err instanceof assert.AssertionError &&
      String(err.message).includes('panel-locale-correctness.ts'),
    'a surface recorded by no copy record must fail the coverage pin naming the file it left out',
  );

  // Mutant: a surface recorded twice — T001's record and the later record both naming it — so a
  // second row explains a surface the first row already measured.
  const doubled = laterCopyRecords().map((entry) => ({
    ...entry,
    surfaces: [
      ...entry.surfaces,
      { id: 'fields', file: `${APP}/panel-fields.ts` },
    ],
  }));
  assert.notDeepEqual(
    doubled,
    laterCopyRecords(),
    'the doubled-surface mutant must change the later record',
  );
  assert.throws(
    () => assertSurfaceCoverage(record, doubled),
    /each surface is measured by one copy record and not by two/,
    'a surface recorded by two copy records must fail the coverage pin naming the double row',
  );

  // Mutant (T006): the five dotted surfaces M072 T002 and T003 shipped, dropped from the record that
  // names them. Each is on disk, each is a surface and not a spec, and the pin must redden naming the
  // one it lost — which is the failure the narrow name filter used to produce for all five at once.
  const dotted = [
    `${APP}/panel-shell.component.ts`,
    `${APP}/panel-clipboard.service.ts`,
    `${APP}/panel-confirm.service.ts`,
    `${APP}/panel-confirm-dialog.component.ts`,
    `${APP}/panel-toast.service.ts`,
  ];
  for (const file of dotted) {
    const withoutDotted = laterCopyRecords().map((entry) => ({
      ...entry,
      surfaces: entry.surfaces.filter((surface) => surface.file !== file),
    }));
    assert.notDeepEqual(
      withoutDotted,
      laterCopyRecords(),
      `the dropped-${file} mutant must change the later record`,
    );
    assert.throws(
      () => assertSurfaceCoverage(record, withoutDotted),
      (err) =>
        err instanceof assert.AssertionError &&
        String(err.message).includes(file),
      `a dotted surface recorded by no copy record must fail the coverage pin naming ${file}, and ${file} was left out without a failure naming it`,
    );
  }

  // Mutant (T006): a copy record re-admits a spec as a surface. The spec is on disk and matches
  // `panel-*.ts`, which is why the record's `excluded` list exists; a row that names it as a surface
  // is the exclusion being loosened, and the pin must redden naming the spec rather than count it.
  const reAdmitted = laterCopyRecords().map((entry) => ({
    ...entry,
    surfaces: [
      ...entry.surfaces,
      { id: 'tooltip', file: `${APP}/panel-tooltip.spec.ts` },
    ],
  }));
  assert.notDeepEqual(
    reAdmitted,
    laterCopyRecords(),
    'the re-admitted-spec mutant must change the later record',
  );
  assert.throws(
    () => assertSurfaceCoverage(record, reAdmitted),
    (err) =>
      err instanceof assert.AssertionError &&
      String(err.message).includes('panel-tooltip.spec.ts'),
    'a spec re-admitted as a surface must fail the coverage pin naming the spec it admitted',
  );
});

test('T006 — the surface filter admits both naming conventions and still refuses specs and artefacts', () => {
  // The two conventions, read through the one predicate the pins above hold a surface's `file` to:
  // a bare stem and Angular's kind suffix. Every one of these is a surface this tree carries.
  const admitted = [
    `${APP}/panel-tooltip.ts`,
    `${APP}/panel-context.ts`,
    `${APP}/panel-fields.ts`,
    `${APP}/panel-shell.component.ts`,
    `${APP}/panel-clipboard.service.ts`,
    `${APP}/panel-confirm.service.ts`,
    `${APP}/panel-confirm-dialog.component.ts`,
    `${APP}/panel-toast.service.ts`,
  ];
  for (const file of admitted)
    assert.match(
      file,
      PANEL_SURFACE_FILE,
      `${file} is a panel surface and the filter must admit it`,
    );

  // The exclusion, which the widening must not have relaxed: a spec, a test file, a spec of a dotted
  // surface, and a path outside `src/app/`. Each reddens by its own path, because the message the pin
  // passes names the file — so the failure a reader gets says which file it refused.
  const refused = [
    `${APP}/panel-tooltip.spec.ts`,
    `${APP}/panel-clipboard.service.spec.ts`,
    `${APP}/panel-shell.component.spec.ts`,
    `${APP}/panel-thing.test.ts`,
    `${APP}/panel-shell.component.test.ts`,
    'apps/angular-ai-devtools/src/app/components/panel-tooltip.ts',
    'apps/other/src/app/panel-tooltip.ts',
    'extension/panel-tooltip.ts',
  ];
  for (const file of refused)
    assert.throws(
      () =>
        assert.match(
          file,
          PANEL_SURFACE_FILE,
          `${file} is a panel surface and not a spec or an artefact`,
        ),
      (err) =>
        err instanceof assert.AssertionError &&
        String(err.message).includes(file),
      `${file} is not a panel surface and the filter must refuse it naming it`,
    );

  // The control, and the reason the lookahead above is load-bearing rather than decorative: the same
  // read with the kind-exclusion removed admits the spec, so the refusal is the exclusion and not the
  // `excluded` list happening to be right today.
  for (const file of [
    `${APP}/panel-tooltip.spec.ts`,
    `${APP}/panel-thing.test.ts`,
  ])
    assert.match(
      file,
      PANEL_SURFACE_FILE_ANY_KIND,
      `the kind-exclusion is what refuses ${file}: without it the filter admits a spec or a test, so a widened filter with no exclusion would have moved the failure rather than fixed it`,
    );
  console.log(
    `T006 filter: ${admitted.length} surfaces admitted in both conventions, ${refused.length} paths refused, and the exclusion-less filter admits a spec`,
  );
});

test('T003 — the later surface record states a copy this suite can check, and its answer is the absence', () => {
  const later = JSON.parse(
    readFileSync(join(ROOT, 'research/raw/m061-surface.json'), 'utf8'),
  );
  const copyRecord = later.surfaces[0];
  assert.ok(copyRecord, 'the later record measures one surface');
  assert.equal(
    copyRecord.declares,
    'inline-only',
    'the surface declares its copy inline and in no map, and the record says so',
  );

  // Its declared copy, in the shape this suite reads: no sentence, and every literal it writes
  // quoted from the line it sits on. A literal that slid off its line reddens here by name.
  const sentences = later.copy.sentences;
  assert.deepEqual(
    sentences,
    [],
    'the surface declares no sentence, so the digest has nothing to explain for it',
  );
  for (const entry of later.copy.inline) {
    const lines = sourceLines(entry.file);
    assert.ok(
      Number.isInteger(entry.line) && entry.line >= 1,
      `the copy line for ${JSON.stringify(entry.text)} is a 1-indexed line`,
    );
    const line = (lines[entry.line - 1] ?? '').replace(/\r$/, '').trim();
    assert.equal(
      line,
      entry.lineText.trim(),
      `the copy line at ${entry.file}:${entry.line} is the line the record quotes`,
    );
    assert.ok(
      line.includes(entry.text),
      `the copy line at ${entry.file}:${entry.line} carries the literal ${JSON.stringify(entry.text)}`,
    );
    assert.ok(
      entry.kind === 'label' || entry.kind === 'word',
      `"${entry.text}" is a ${entry.kind} and not a sentence: this surface writes no prose`,
    );
  }

  // The shipped join over that copy: nothing to compare, and nothing to compare is never "clean".
  const answer = copyOf(
    loadCopy().copyCheck(
      [
        {
          id: copyRecord.id,
          file: copyRecord.file,
          sentences: copyOf(sentences),
          inline: copyOf(later.copy.inline),
        },
      ],
      copyOf(shippedDigest),
    ),
  );
  assert.equal(
    answer.state,
    'cannot-tell',
    `the surface declares no sentence and this join answered "${answer.state}"`,
  );
  assert.equal(
    answer.reason,
    'surface-declares-nothing',
    `the reason is "${answer.reason}"`,
  );
  assert.equal(
    answer.checked,
    0,
    'nothing was compared, which is not zero defects',
  );
  assert.deepEqual(
    answer.unexplained,
    [],
    'an absence is not a list of unexplained strings',
  );
  assert.deepEqual(
    shippedDigest.entries.filter(
      (/** @type {{surface: string}} */ entry) =>
        entry.surface === copyRecord.id,
    ),
    [],
    'no digest row is this surface’s, so no row was invented for a sentence it does not write',
  );
  console.log(
    `T003 later surface: ${copyRecord.id} declares ${later.copy.inline.length} literal(s) and no sentence; ` +
      'copyCheck → cannot-tell (surface-declares-nothing)',
  );
});

test('the counts the record states are the counts its entries carry', () => {
  const measured = measure(record.surfaces);
  for (const [key, value] of Object.entries(measured))
    assert.equal(record.counts[key], value, `counts.${key} is not a claim`);
  assert.deepEqual(
    Object.keys(record.counts).sort(),
    [...Object.keys(measured), 'citations'].sort(),
    'the record counts nothing it does not measure and omits nothing it does',
  );
  const kinds = record.surfaces.flatMap((/** @type {Surface} */ surface) =>
    surface.sentences.map((/** @type {Sentence} */ sentence) => sentence.kind),
  );
  assert.ok(
    kinds.some((/** @type {string} */ kind) => kind.endsWith('-in-registry')),
    'at least one sentence is declared in a registry',
  );
  assert.ok(
    kinds.some((/** @type {string} */ kind) => kind.endsWith('-from-constant')),
    'at least one sentence is declared as a module constant',
  );
  assert.ok(
    record.counts.surfacesWithMap >= 1,
    'some surfaces declare their copy in a map',
  );
  assert.ok(
    record.noMapSurfaces.length >= 1,
    'and some declare no map, which is the shape of the finding',
  );
});

test('a surface that declares no sentences is recorded as an absence, not skipped', () => {
  const absent = record.surfaces.filter(
    (/** @type {Surface} */ surface) => surface.declares === 'nothing',
  );
  assert.ok(
    absent.length >= 1,
    'at least one surface declares no sentences at all',
  );
  for (const surface of absent) {
    assert.deepEqual(surface.sentences, [], `${surface.id} declares nothing`);
    assert.deepEqual(surface.inline, [], `${surface.id} writes nothing inline`);
    assert.ok(
      surface.absence.evidence.length > 0,
      `${surface.id} cites the lines it read before stating the absence`,
    );
    // The absence is measured over the file and not taken from the surface's own word: a template
    // literal, or a quoted string containing a space, anywhere in its code would contradict the
    // claim. The doc comments are prose and are stripped first, which is why the scan reads the
    // code and not the file.
    const scan = codeScan(surface.file);
    assert.equal(
      scan.templates,
      0,
      `${surface.id} declares no template literal, which is why it writes no line`,
    );
    assert.deepEqual(
      scan.sentences,
      [],
      `${surface.id} declares no sentence-shaped literal`,
    );
    assert.ok(
      scan.literals.length > 0,
      `${surface.id} carries literals and they are all single tokens`,
    );
    // The control: the same scan over a surface that does declare copy finds its sentences, so a
    // scan that had gone blind would redden here rather than pass quietly.
    assert.ok(
      codeScan(surfaceOf('components').file).sentences.length >= 5,
      'the same scan finds the sentences a surface declares',
    );
    console.log(
      `T001 absence: ${surface.id} declares nothing, ` +
        `${scan.literals.length} single-token literals, ${scan.templates} templates, ` +
        `and cites ${surface.absence.evidence.length} lines`,
    );
  }
});

test('the record states what it does not claim', () => {
  const claims = record.notCaptured.join(' ');
  assert.match(
    claims,
    /no page text was read/i,
    'the record does not claim to have read a page',
  );
  assert.match(
    claims,
    /no browser was opened/i,
    'the record does not claim a browser was opened',
  );
  assert.match(
    claims,
    /does not measure what a surface renders at runtime/i,
    'the record does not claim to have rendered a surface',
  );
  assert.match(
    record.measuredAt,
    /no browser was opened/i,
    'the measurement itself says no browser was opened',
  );
  assert.match(
    record.verdict,
    /panel-context\.ts/,
    'the verdict names the surface that declares nothing',
  );
});

test('a citation that slid off its line, or lost its text, is refused', () => {
  const components = surfaceOf('components');
  const [first] = components.sentences;
  assert.ok(first !== undefined, 'there is a sentence to move');

  // One line off: the cited line is a real line of the file and is not the one quoted.
  assert.throws(
    () =>
      validate(
        doctored('components', {
          sentences: [
            { ...first, line: first.line + 1 },
            ...components.sentences.slice(1),
          ],
        }),
      ),
    /surfaces\[components\]/,
    'a citation one line off is not the line the record read',
  );

  // A location that is right and a sentence it does not hold: the failure AC2 names.
  assert.throws(
    () =>
      validate(
        doctored('components', {
          sentences: [
            { ...first, text: 'listed: this sentence is in no file' },
            ...components.sentences.slice(1),
          ],
        }),
      ),
    /surfaces\[components\]\.sentences\[state-listed\]/,
    'a location that does not hold the sentence the record quotes is refused',
  );

  // The quotation itself doctored: the line exists, the record's copy of it is an edit.
  assert.throws(
    () =>
      validate(
        doctored('components', {
          sentences: [
            { ...first, lineText: `${first.lineText} (edited)` },
            ...components.sentences.slice(1),
          ],
        }),
      ),
    /surfaces\[components\]\.sentences\[state-listed\]/,
    'a quotation that is an edit of the line is refused',
  );

  // An inline label moved onto a line that carries no such label.
  const inline = components.inline[0];
  assert.ok(inline !== undefined, 'there is an inline line to move');
  assert.throws(
    () =>
      validate(
        doctored('components', {
          inline: [{ ...inline, line: 1 }, ...components.inline.slice(1)],
        }),
      ),
    /surfaces\[components\]\.inline/,
    'an inline line cited where it is not written is refused',
  );
});

test('a surface that declares copy cannot be recorded as declaring nothing', () => {
  const consolePane = surfaceOf('console');
  assert.ok(
    consolePane.sentences.length > 0,
    'the console pane declares sentences',
  );
  assert.throws(
    () =>
      validate(
        doctored('console', {
          declares: 'nothing',
          sentences: [],
          inline: [],
          absence: {
            statement: 'declared nothing',
            why: 'declared nothing',
            consequence: 'declared nothing',
            evidence: [],
          },
        }),
      ),
    /surfaces\[console\]/,
    'a surface recorded as an absence while its file declares sentences is refused',
  );
  assert.throws(
    () => validate(doctored('console', { declaration: null })),
    /surfaces\[console\]/,
    'a surface recorded as declaring a map must name the map',
  );
  assert.throws(
    () => validate(doctored('context', { declares: 'map' })),
    /surfaces\[context\]/,
    'a surface that renders nothing cannot be recorded as declaring a map',
  );
});

test('the record names the task that authors the digest, and measures no join itself', () => {
  // T001's half ends at the measurement: the join and the digest are T002's, and this record still
  // measures no join of its own. The verdict said no digest of this copy existed yet when T001 wrote
  // it; T002 authored that digest from this record and T004 extended it over the twentieth surface,
  // so the pin holds the sentence the record states now — the digest as the first one that holds this
  // copy — rather than the future tense it carried at a head where the digest did not exist.
  assert.match(
    record.verdict,
    /T002/,
    'the record names the task the digest belongs to',
  );
  assert.match(
    record.verdict,
    /is the first one that holds it/,
    'the record names the digest as the first one that holds this copy, as it is once T002 has authored it and T004 has extended it',
  );
  assert.ok(
    record.notCaptured.some((claim) =>
      /does not measure what a surface renders at runtime/i.test(claim),
    ),
    'the record states that it measured no rendered pane',
  );
  console.log(
    'T001 boundary: the copy is measured and the digest is T002’s, not this record’s',
  );
});

// ------------------------------------------------------------------------------------------------
// T002 — the copy digest, and the join that explains the declared sentences against it.
//
// T001 measured 19 surfaces, 79 sentences declared in a map or a module constant and 34 written
// inline where no map can reach them. T004 re-measured the record over the twentieth surface,
// `panel-copy-check.ts`, which declares nine more: 88 sentences in a map or a constant and the same
// 34 inline, which is 122 sentences carrying 121 distinct texts. M049's T003 shipped a twenty-first
// surface, `panel-interaction-story.ts`, and this head re-measures again: 101 sentences in a map or a
// constant, the same 34 inline, which is 135 sentences carrying 133 distinct texts — one more
// occurrence of the `no-reason` string two surfaces already declared. `extension/copy-digest.json` is
// authored from that record and nothing else, and `extension/copy-check.js` is the pure join that
// reads it. This section holds the three together, and each of its claims is a pin rather than a
// paragraph:
//
// 1. The digest is the record's sentences. Every row names a sentence the record carries, under the
//    surface and the key the record gives it; the digest carries no row for a string no surface
//    renders, and no row is a copy of the record's citations (E1, N1). One row per distinct text: the
//    twentieth surface declares `no-reason` with the exact text `components` already declares, and
//    one row explains a string wherever a surface renders it.
// 2. The join explains exactly those strings and nothing else. A sentence one word from a digest row,
//    or the record's U+2019 apostrophe spelled with an ASCII one, is reported rather than explained:
//    the comparison is `===` on the digest's own text (E2, N1).
// 3. The record’s answer is decided in the contract’s order: a missing digest is `cannot-tell` with
//    `no-digest`; zero strings compared is `cannot-tell` with `surface-declares-nothing`; one string
//    the digest does not explain is `unexplained`; otherwise `clean`. A surface that renders no copy
//    is `cannot-tell` in its own row and does not decide the record, so a page whose read copy is
//    explained reads `clean` while the absence stays visible in the row that carries it (E3, E4, N2).
//    E4 is asserted here and nowhere else, and the case it is written about is asserted beside it, so
//    "nothing to compare" cannot pass for "nothing wrong".
// 4. The same record and digest answer identical rows in identical order, and the join writes
//    neither input (E6).
//
// The module is evaluated in a bare `node:vm` context, the way `console-join.test.mjs` loads its own:
// it is a classic extension script publishing `globalThis.angularAiCopyCheck`, so it holds no imports
// and can be read from disk as the bytes that ship. Each of the four defects T002 names is a mutation
// of those bytes applied in memory, so the checkout is never written by this file and the mutation
// cannot drift from the file it mutates.

/** The two declared kinds T001 counts as a sentence, and the one inline kind that is one. */
const SENTENCE_KINDS = ['sentence-in-registry', 'sentence-from-constant'];
const INLINE_SENTENCE_KIND = 'sentence';

const COPY_SOURCE = readFileSync(join(ROOT, 'extension/copy-check.js'), 'utf8');
const DIGEST_PATH = 'extension/copy-digest.json';
const DIGEST_TEXT = readFileSync(join(ROOT, DIGEST_PATH), 'utf8');
const shippedDigest = JSON.parse(DIGEST_TEXT);
const RECORD_BYTES = readFileSync(join(ROOT, RECORD)).length;

/**
 * The sentences one surface declares, recomputed from T001's record rather than asked of the module:
 * a module that read the wrong kinds must not also rewrite the expectation it is held to.
 * @param {Surface} surface
 * @returns {{key: string|null, text: string}[]}
 */
function recordSentences(surface) {
  /** @type {{key: string|null, text: string}[]} */
  const rows = [];
  for (const sentence of surface.sentences)
    if (SENTENCE_KINDS.includes(sentence.kind))
      rows.push({ key: sentence.key, text: sentence.text });
  for (const line of surface.inline)
    if (line.kind === INLINE_SENTENCE_KIND)
      rows.push({ key: null, text: line.text });
  return rows;
}

/**
 * Every sentence the record carries, in the record's own order, with the surface that declares it.
 * @returns {{surface: string, key: string|null, text: string}[]}
 */
function recordSentenceRows() {
  return record.surfaces.flatMap((/** @type {Surface} */ surface) =>
    recordSentences(surface).map((row) => ({ ...row, surface: surface.id })),
  );
}

/**
 * One declared sentence's text, read from the record by the key it is declared under — with the
 * read asserted, so a probe built on it cannot quietly become a probe of the empty string.
 * @param {string} id
 * @param {string} key
 * @returns {string}
 */
function recordSentenceText(id, key) {
  const found = surfaceOf(id).sentences.find(
    (/** @type {Sentence} */ sentence) =>
      sentence.key === key && SENTENCE_KINDS.includes(sentence.kind),
  );
  assert.ok(found !== undefined, `the record declares ${id}/${key}`);
  return found.text;
}

/** A vm-realm value as a plain value, so a deepEqual compares data and not two realms' prototypes. */
/** @param {any} value */
function copyOf(value) {
  return JSON.parse(JSON.stringify(value));
}

/**
 * The module as it sits on disk, evaluated in a bare context: no DOM, no clock, no filesystem.
 * @param {string} [source]
 */
function loadCopy(source = COPY_SOURCE) {
  const context = createContext({});
  runInContext(source, context);
  const api = context.angularAiCopyCheck;
  assert.ok(api, 'extension/copy-check.js publishes angularAiCopyCheck');
  for (const name of ['copyCheck', 'explainedTexts'])
    assert.equal(
      typeof api[name],
      'function',
      `extension/copy-check.js exports ${name}`,
    );
  return api;
}

/** The shipped digest with the rows declared under these keys removed — a stale digest. */
/** @param {string[]} keys */
function digestWithout(keys) {
  const drop = new Set(keys);
  return {
    ...shippedDigest,
    entries: shippedDigest.entries.filter(
      (/** @type {{key: string|null}} */ entry) => !drop.has(entry.key),
    ),
  };
}

test('T002 — the digest is the record’s sentences, under the surface and key each is declared under', () => {
  assert.equal(
    shippedDigest.schema,
    'copy-digest/v1',
    'the digest declares its own schema',
  );
  assert.equal(
    typeof shippedDigest.version,
    'string',
    'the digest declares the version it was authored at',
  );
  assert.equal(
    shippedDigest.source,
    RECORD,
    'the digest names the record it was authored from',
  );
  assert.deepEqual(
    Object.keys(shippedDigest).sort(),
    ['entries', 'schema', 'source', 'version'],
    'the digest is a digest and not the record: no citations, no lineText, no notes',
  );

  const entries = shippedDigest.entries;
  assert.ok(Array.isArray(entries), 'the digest carries an entries list');
  // One row per distinct sentence text, not per sentence occurrence. Two surfaces can declare the
  // same string — `panel-copy-check.ts:128` declares `no-reason` with the exact text
  // `panel-components.ts:147` already declares — and the join explains a string wherever it is
  // rendered, so a second row for one text would be a second explanation of one string. The
  // difference between the sentences and the rows is measured from the record rather than assumed:
  // it must be exactly the texts another sentence already carries, so the row count leaves no
  // sentence out and no row is written for a sentence the record does not carry.
  const sentences = recordSentenceRows();
  const distinct = new Set(
    sentences.map((/** @type {{text: string}} */ row) => row.text),
  );
  const repeats = sentences.length - distinct.size;
  assert.equal(
    entries.length,
    distinct.size,
    `the digest carries one row per distinct sentence the record declares (${distinct.size}) and none besides; it carries ${entries.length} row(s) for ${sentences.length} sentence(s)`,
  );
  assert.equal(
    entries.length + repeats,
    record.counts.declaredSentences + record.counts.inlineSentences,
    'every sentence the record declares is either the row that explains it or an occurrence of a text a row already explains, so the row count leaves no sentence unexplained',
  );

  // Every row is a sentence the record carries, under the surface and the key the record gives it.
  // One `find` over all three fields, so a row attributed to the wrong surface, filed under a key no
  // surface declares, or invented outright is one failure with the row's own text in it (E1, N1).
  const declared = recordSentenceRows();
  for (const [index, entry] of entries.entries()) {
    const where = `entries[${index}]`;
    assert.deepEqual(
      Object.keys(entry).sort(),
      ['key', 'surface', 'text'],
      `${where} carries the surface that renders it, the key it came from, and its text`,
    );
    assert.ok(
      typeof entry.text === 'string' && entry.text.trim().length > 0,
      `${where}.text is a sentence`,
    );
    assert.equal(
      entry.text,
      entry.text.trim(),
      `${where}.text is the sentence as it is written, with no padding added`,
    );
    const row = declared.find(
      (candidate) =>
        candidate.surface === entry.surface &&
        candidate.key === entry.key &&
        candidate.text === entry.text,
    );
    assert.ok(
      row !== undefined,
      `${where} names "${entry.text}" under ${entry.surface}/${entry.key}, and the record carries no such sentence`,
    );
  }

  const texts = entries.map(
    (/** @type {{text: string}} */ entry) => entry.text,
  );
  assert.equal(
    new Set(texts).size,
    texts.length,
    'no sentence is digested twice, so no row is a second explanation of one string',
  );
  assert.equal(
    new Set(
      entries
        .filter((/** @type {{key: string|null}} */ entry) => entry.key !== null)
        .map(
          (/** @type {{surface: string, key: string|null}} */ entry) =>
            `${entry.surface}\u0000${entry.key}`,
        ),
    ).size,
    entries.filter(
      (/** @type {{key: string|null}} */ entry) => entry.key !== null,
    ).length,
    'each declared key is one row',
  );
  assert.equal(
    entries.filter(
      (/** @type {{key: string|null}} */ entry) => entry.key === null,
    ).length,
    record.counts.inlineSentences,
    'a sentence written inline is declared under no key, so its row carries null and there is one per inline sentence the record measured',
  );

  // A digest, not the corpus copied wholesale: it is smaller than the record it was authored from,
  // and it is a digest of sentences rather than of every literal the record cites.
  const digestBytes = Buffer.byteLength(DIGEST_TEXT);
  assert.ok(
    digestBytes < RECORD_BYTES,
    `the digest (${digestBytes} bytes) is authored from the record (${RECORD_BYTES} bytes) and is not a copy of it`,
  );
  assert.ok(
    texts.length >= 100,
    `the digest carries ${texts.length} sentences, which is the copy this milestone measured`,
  );
  console.log(
    `T002 digest: ${texts.length} rows for ${sentences.length} sentences (${repeats} repeat(s)), ${digestBytes} bytes against the record's ${RECORD_BYTES}`,
  );
});

test('T002 — the scope reads the sentences and reads past the labels and value words by count', () => {
  const api = loadCopy();
  const scope = copyOf(api.SCOPE);
  assert.deepEqual(
    scope.declared.read,
    SENTENCE_KINDS,
    'the declared kinds the join reads are the kinds T001 counts as sentences',
  );
  assert.deepEqual(
    scope.inline.read,
    [INLINE_SENTENCE_KIND],
    'the one inline kind the join reads is the one T001 counts as a sentence',
  );

  /** @param {(surface: Surface) => number} rule */
  const total = (rule) =>
    record.surfaces.reduce(
      (/** @type {number} */ sum, /** @type {Surface} */ surface) =>
        sum + rule(surface),
      0,
    );

  // Nothing the record carries is unaccounted for: every literal kind is either read or read past by
  // name, and the two halves add up to the counts T001 states. A kind added to the record without a
  // line here would be a literal nobody reads, not a silent miss.
  const declaredRead = total(
    (surface) =>
      surface.sentences.filter((sentence) =>
        scope.declared.read.includes(sentence.kind),
      ).length,
  );
  const declaredPassedOver = total(
    (surface) =>
      surface.sentences.filter((sentence) =>
        scope.declared.passedOver.includes(sentence.kind),
      ).length,
  );
  const inlineRead = total(
    (surface) =>
      surface.inline.filter((entry) => scope.inline.read.includes(entry.kind))
        .length,
  );
  const inlinePassedOver = total(
    (surface) =>
      surface.inline.filter((entry) =>
        scope.inline.passedOver.includes(entry.kind),
      ).length,
  );

  assert.equal(
    declaredRead,
    record.counts.declaredSentences,
    'the declared sentences the join reads are the count the record states',
  );
  assert.equal(
    inlineRead,
    record.counts.inlineSentences,
    'the inline sentences the join reads are the count the record states',
  );
  assert.equal(
    declaredPassedOver,
    record.counts.declaredLabels + record.counts.declaredWordsAndFragments,
    'the declared labels, words and fragments the join reads past are the count the record states',
  );
  assert.equal(
    inlinePassedOver,
    record.counts.inlineLabels + record.counts.inlineWords,
    'the inline labels and words the join reads past are the count the record states',
  );
  assert.equal(
    declaredRead + declaredPassedOver,
    total((surface) => surface.sentences.length),
    'every declared literal the record carries is either read or read past: none is unaccounted for',
  );
  assert.equal(
    inlineRead + inlinePassedOver,
    total((surface) => surface.inline.length),
    'every inline literal the record carries is either read or read past: none is unaccounted for',
  );
  console.log(
    `T002 scope: ${declaredRead} declared + ${inlineRead} inline sentences read, ` +
      `${declaredPassedOver + inlinePassedOver} labels and value words read past`,
  );
});

test('T002 — the pluralised word the pane never renders whole is a recorded decision, not a digest row', () => {
  const api = loadCopy();
  const decisions = copyOf(api.NOT_DIGESTED);
  const reasons = copyOf(api.NOT_DIGESTED_REASONS);
  assert.ok(
    decisions.length >= 1,
    'the decision not to digest a string the pane never renders whole is carried as data',
  );
  for (const decision of decisions) {
    assert.ok(
      reasons.includes(decision.reason),
      `"${decision.reason}" is one of the reasons a string is deliberately not digested`,
    );

    // The decision is about a string the record really carries, so it is read off T001's measurement
    // and not invented to excuse a hole in the digest.
    const surface = surfaceOf(decision.surface);
    const carried = [...surface.sentences, ...surface.inline].some(
      (/** @type {{text: string}} */ entry) => entry.text === decision.text,
    );
    assert.ok(
      carried,
      `the record carries "${decision.text}" in ${decision.surface}, and the decision names it`,
    );
    assert.ok(
      !shippedDigest.entries.some(
        (/** @type {{text: string}} */ entry) => entry.text === decision.text,
      ),
      `the digest holds no row for "${decision.text}", which no surface renders as a whole string`,
    );

    // And the join does not manufacture an unexplained row for it either: the decision is a scope,
    // not a defect the pane is asked to report on itself.
    const answer = copyOf(
      api.copyCheck(copyOf([surface]), copyOf(shippedDigest)),
    );
    assert.deepEqual(
      answer.unexplained.filter(
        (/** @type {{string: string}} */ row) => row.string === decision.text,
      ),
      [],
      'the join reports no row for a string the pane never renders whole',
    );
    console.log(
      `T002 not digested: ${decision.surface} "${decision.text}" (${decision.reason})`,
    );
  }

  // The record's own note says why, so the decision rests on T001's measurement of `counted()` and
  // not on this suite's reading of the source.
  assert.ok(
    surfaceOf('sanitizer').notes.some((/** @type {string} */ note) =>
      /pluralis/i.test(note),
    ),
    'the record states that panel-sanitizer.ts:180 is a pluraliser',
  );
});

test('T002 — every sentence a surface declares is explained, and the surface that renders no copy is cannot-tell', () => {
  const api = loadCopy();
  const lines = [];
  let copyBearing = 0;
  for (const surface of record.surfaces) {
    const sentences = recordSentences(surface);
    const answer = copyOf(
      api.copyCheck(copyOf([surface]), copyOf(shippedDigest)),
    );
    if (sentences.length === 0) {
      assert.equal(
        answer.state,
        'cannot-tell',
        `${surface.id} renders no copy and is an input like any other, and its answer is "${answer.state}" rather than a clean one with nothing in it`,
      );
      assert.equal(
        answer.reason,
        'surface-declares-nothing',
        `${surface.id} renders no copy, and the reason is "${answer.reason}"`,
      );
      assert.equal(
        answer.checked,
        0,
        `${surface.id} declares no sentence, so nothing was compared`,
      );
      assert.deepEqual(
        answer.unexplained,
        [],
        'an absence is not a list of unexplained strings',
      );
      lines.push(`${surface.id}: cannot-tell (surface-declares-nothing)`);
      continue;
    }
    copyBearing += 1;
    const first = answer.unexplained[0];
    assert.equal(
      answer.state,
      'clean',
      `${surface.id}: every sentence it declares is in the digest, and the answer is "${answer.state}"` +
        (first === undefined
          ? ''
          : ` naming "${first.string}" as one the digest does not carry`),
    );
    assert.equal(
      answer.checked,
      sentences.length,
      `${surface.id} declares ${sentences.length} sentences and ${answer.checked} were compared`,
    );
    lines.push(`${surface.id}: clean, ${answer.checked} sentences`);
  }
  assert.equal(
    copyBearing,
    record.surfaces.length - record.absences.length,
    'every surface but the record’s one absence declares copy this join can check',
  );
  assert.ok(
    copyBearing >= 2,
    `the sweep read ${copyBearing} copy-bearing surfaces`,
  );
  console.log(`T002 per surface: ${lines.join(' | ')}`);
});

test('T002 — the record as measured is clean, and the surface that renders no copy is its own row', () => {
  const api = loadCopy();
  const answer = copyOf(
    api.copyCheck(copyOf(record.surfaces), copyOf(shippedDigest)),
  );
  assert.equal(
    answer.state,
    'clean',
    `the whole record answers "${answer.state}": every sentence the record declares is in the digest, and panel-context.ts renders no copy in its row rather than deciding the record`,
  );
  assert.equal(answer.reason, undefined, 'a clean answer states no reason');
  assert.equal(
    answer.checked,
    record.counts.declaredSentences + record.counts.inlineSentences,
    'every sentence the record declares was compared',
  );
  assert.deepEqual(
    answer.unexplained,
    [],
    `the shipped digest explains all ${answer.checked} sentences`,
  );

  // The absence is still visible, in the row that carries it: the record reads clean and the surface
  // that renders no copy still answers cannot-tell on its own, so neither answer hides the other.
  const row = copyOf(
    api.copyCheck([copyOf(surfaceOf('context'))], copyOf(shippedDigest)),
  );
  assert.equal(
    row.state,
    'cannot-tell',
    `context renders no copy and its own row answers "${row.state}"`,
  );
  assert.equal(
    row.reason,
    'surface-declares-nothing',
    `context’s row states the reason "${row.reason}"`,
  );
  assert.equal(
    row.checked,
    0,
    'context declares no sentence, so nothing was compared',
  );
  console.log(
    `T002 record: clean, ${answer.checked} sentences compared, ${answer.unexplained.length} unexplained; ` +
      'context row: cannot-tell (surface-declares-nothing)',
  );
});

// The contract states the order the record's own answer is decided in. Each of the four cases is
// pinned below on the record that carries a surface declaring no copy, so the pins cannot pass by
// leaving that surface out — and each pin states the case that loses, not only the one that wins.

test('T002 / precedence 1 — a missing digest is cannot-tell with "no-digest", before anything else', () => {
  const api = loadCopy();

  // The record carries panel-context.ts, the surface that renders no copy: it did decide the record
  // under the old order. It does not decide this one — the digest is the first absence, and the
  // record with no digest and a surface with nothing to declare together answer "no-digest".
  for (const digest of [undefined, null, {}, { entries: [] }]) {
    const answer = copyOf(
      api.copyCheck(
        copyOf(record.surfaces),
        digest === undefined ? undefined : copyOf(digest),
      ),
    );
    assert.equal(
      answer.state,
      'cannot-tell',
      `a record with no digest is cannot-tell, and this answered "${answer.state}"`,
    );
    assert.equal(
      answer.reason,
      'no-digest',
      `the first absence is the digest, so the reason is "no-digest"; this said "${answer.reason}"`,
    );
    assert.equal(
      answer.checked,
      0,
      'nothing was compared against a digest that is not there, so checked is 0',
    );
    assert.deepEqual(
      answer.unexplained,
      [],
      'nothing was compared, so no string is reported',
    );
  }
  console.log(
    'T002 precedence: no digest → cannot-tell (no-digest), checked 0',
  );
});

test('T002 / precedence 2 — zero strings compared is cannot-tell with "surface-declares-nothing"', () => {
  const api = loadCopy();

  // Zero strings compared is the same answer whether the record carried the one surface that
  // renders nothing or no surface at all: the state is decided by the comparison, not by counting
  // surfaces, and a record with nothing to compare is never clean.
  const zero = [
    ['the only surface renders no copy', [copyOf(surfaceOf('context'))]],
    ['the record carries no surface', []],
    ['no surface list was handed over', undefined],
  ];
  for (const [what, surfaces] of zero) {
    const answer = copyOf(api.copyCheck(surfaces, copyOf(shippedDigest)));
    assert.equal(
      answer.state,
      'cannot-tell',
      `a record with zero strings (${what}) is cannot-tell, and this answered "${answer.state}"`,
    );
    assert.equal(
      answer.reason,
      'surface-declares-nothing',
      `zero strings compared states "surface-declares-nothing" (${what}); this said "${answer.reason}"`,
    );
    assert.equal(
      answer.checked,
      0,
      `nothing was compared (${what}), so checked is 0`,
    );
    assert.deepEqual(
      answer.unexplained,
      [],
      'zero comparisons is not a list of unexplained strings',
    );
  }
  console.log(
    'T002 precedence: zero strings → cannot-tell (surface-declares-nothing), checked 0',
  );
});

test('T002 / precedence 3 — one unexplained string is "unexplained" even when a surface renders no copy', () => {
  const api = loadCopy();
  const dropped = recordSentenceText('components', 'state-listed');
  const answer = copyOf(
    api.copyCheck(
      copyOf(record.surfaces),
      copyOf(digestWithout(['state-listed'])),
    ),
  );
  assert.equal(
    answer.state,
    'unexplained',
    `a record carrying panel-context.ts and one string the digest does not explain is "unexplained", and this answered "${answer.state}"`,
  );
  assert.equal(
    answer.reason,
    undefined,
    'an unexplained answer states no reason: it names the strings instead',
  );
  assert.deepEqual(
    answer.unexplained,
    [{ string: dropped, surface: 'components' }],
    'the one string the digest does not explain is named with the surface that renders it',
  );
  assert.equal(
    answer.checked,
    record.counts.declaredSentences + record.counts.inlineSentences,
    'every sentence the record declares was compared, so the unexplained one is found rather than inferred',
  );
  console.log(
    `T002 precedence: one unexplained string → unexplained, naming "${dropped.slice(0, 24)}…" (components)`,
  );
});

test('T002 / precedence 4 — a fully explained record with an absent surface is clean, and its absent row is cannot-tell', () => {
  const api = loadCopy();

  // Every sentence is explained and one surface renders no copy: the record is clean, and the
  // absence is still visible in the row that carries it.
  const answer = copyOf(
    api.copyCheck(copyOf(record.surfaces), copyOf(shippedDigest)),
  );
  assert.equal(
    answer.state,
    'clean',
    `a fully explained record is clean whatever its rows declare nothing, and this answered "${answer.state}"`,
  );
  assert.equal(
    answer.checked,
    record.counts.declaredSentences + record.counts.inlineSentences,
    'every sentence the record declares was compared',
  );
  assert.deepEqual(
    answer.unexplained,
    [],
    'no string is reported when the digest explains them all',
  );

  // The rows are each surface's own answer, in record order, and the record's answer is that order
  // over them: checked is what they compared, unexplained is what they reported, and the one row
  // that declares nothing is still cannot-tell.
  const rows = record.surfaces.map((/** @type {Surface} */ surface) =>
    copyOf(api.copyCheck([copyOf(surface)], copyOf(shippedDigest))),
  );
  assert.equal(
    answer.checked,
    rows.reduce((sum, row) => sum + row.checked, 0),
    'the record compared exactly what its rows compared',
  );
  assert.deepEqual(
    answer.unexplained,
    rows.flatMap(
      (/** @type {{unexplained: {string: string, surface: string}[]}} */ row) =>
        row.unexplained,
    ),
    'the record reports exactly what its rows reported, in record order',
  );
  for (const [index, surface] of record.surfaces.entries()) {
    const row = rows[index];
    if (surface.declares !== 'nothing') {
      assert.equal(
        row.state,
        'clean',
        `${surface.id} declares copy the digest explains, and its row answers "${row.state}"`,
      );
      continue;
    }
    assert.equal(
      row.state,
      'cannot-tell',
      `${surface.id} renders no copy and its row answers "${row.state}", not the record's clean`,
    );
    assert.equal(
      row.reason,
      'surface-declares-nothing',
      `${surface.id}’s row states the reason "${row.reason}"`,
    );
    assert.equal(
      row.checked,
      0,
      `${surface.id} declares no sentence, so its row compared nothing`,
    );
  }
  console.log(
    `T002 precedence: fully explained record → clean (${answer.checked} compared), ` +
      `context row → cannot-tell (surface-declares-nothing)`,
  );
});

test('T002 — the states and the reasons are closed lists the module publishes', () => {
  const api = loadCopy();
  assert.deepEqual(
    copyOf(api.STATES),
    ['clean', 'unexplained', 'cannot-tell'],
    'the three states the contract names, in the order the contract lists them',
  );
  const reasons = copyOf(api.REASONS);
  assert.ok(
    reasons.length >= 1,
    'the module publishes the reasons it can state',
  );
  assert.equal(
    new Set(reasons).size,
    reasons.length,
    'no reason is listed twice',
  );
  for (const reason of reasons)
    assert.match(
      reason,
      /^[a-z]+(-[a-z]+)*$/,
      `"${reason}" is a word a surface renders and not a sentence it would have to explain`,
    );
  assert.ok(
    Object.isFrozen(api.REASONS) && Object.isFrozen(api.STATES),
    'the lists are frozen: a caller cannot add a word the surface has no sentence for',
  );

  // Every cannot-tell the join can answer states one of those words, and a reason is present exactly
  // where the state is cannot-tell: never on a clean answer, never on an unexplained one.
  const inputs = [
    [undefined, shippedDigest],
    [copyOf([surfaceOf('context')]), shippedDigest],
    [copyOf([surfaceOf('components')]), undefined],
    [copyOf([surfaceOf('components')]), {}],
    [copyOf(record.surfaces), shippedDigest],
    [copyOf([surfaceOf('components')]), copyOf(shippedDigest)],
    [copyOf([surfaceOf('components')]), digestWithout(['state-listed'])],
  ];
  for (const [surfaces, digest] of inputs) {
    const answer = copyOf(
      api.copyCheck(
        surfaces === undefined ? undefined : copyOf(surfaces),
        digest === undefined ? undefined : copyOf(digest),
      ),
    );
    assert.ok(
      copyOf(api.STATES).includes(answer.state),
      `"${answer.state}" is one of the states the module publishes`,
    );
    if (answer.state === 'cannot-tell')
      assert.ok(
        reasons.includes(answer.reason),
        `a cannot-tell answer states a published reason, and this one stated "${answer.reason}"`,
      );
    else
      assert.equal(
        answer.reason,
        undefined,
        'a reason is present only where the state is cannot-tell',
      );
  }
});

test('T002 / E4 — a surface with strings and no digest is cannot-tell, and the same surface beside a stale digest is reported', () => {
  const api = loadCopy();
  const components = copyOf(surfaceOf('components'));

  // (a) Nothing to compare. A missing digest, an object carrying no entries list and an entry-less
  // digest are one answer: nobody compared the strings, so the answer is cannot-tell and not clean.
  const absent = [
    undefined,
    null,
    {},
    { entries: [] },
    { entries: [{ surface: 'components' }] },
  ];
  for (const digest of absent) {
    const answer = copyOf(
      api.copyCheck(
        copyOf([components]),
        digest === undefined ? undefined : copyOf(digest),
      ),
    );
    assert.equal(
      answer.state,
      'cannot-tell',
      `a surface with strings and no digest reports cannot-tell with the reason "no-digest", because nobody compared the strings; this reported "${answer.state}"`,
    );
    assert.equal(
      answer.reason,
      'no-digest',
      `the digest ${JSON.stringify(digest)} holds nothing to compare, and the reason this reported was "${answer.reason}"`,
    );
    assert.equal(
      answer.checked,
      0,
      'nothing was compared, so nothing is counted as compared',
    );
    assert.deepEqual(
      answer.unexplained,
      [],
      'the absence of a comparison reports no string: it is the reason that says so',
    );
  }

  // (b) The same surface and the same strings beside a digest that lacks one of them: reported, with
  // the surface that renders it. Asserted here, beside (a), so "nothing to compare" cannot pass for
  // "nothing wrong" (held-out E4).
  const [first] = recordSentences(surfaceOf('components'));
  assert.ok(first !== undefined, 'the components pane declares a sentence');
  const answer = copyOf(
    api.copyCheck(
      copyOf([components]),
      copyOf(digestWithout([/** @type {string} */ (first.key)])),
    ),
  );
  assert.equal(
    answer.state,
    'unexplained',
    `the same surface beside a digest that lacks "${first.text}" is reported and not clean, and this answered "${answer.state}"`,
  );
  assert.equal(
    answer.reason,
    undefined,
    'an unexplained answer states no reason: it names the strings instead',
  );
  assert.deepEqual(
    answer.unexplained,
    [{ string: first.text, surface: 'components' }],
    'the reported string is the digest’s missing sentence, with the surface that renders it',
  );
  assert.equal(
    answer.checked,
    recordSentences(surfaceOf('components')).length,
    'every sentence of the surface was compared, not only the reported one',
  );
});

test('T002 — a match is the digest’s own text: a near-miss sentence and a respelled apostrophe are reported', () => {
  const api = loadCopy();

  // One word edited in a declared sentence: the copy drifted and the digest did not. A similarity
  // rule would explain it; the digest's own text does not contain it.
  const original = recordSentenceText('components', 'state-filtered');
  const nearMiss = original.replace('rows matched', 'rows match');
  assert.notEqual(
    nearMiss,
    original,
    'the near-miss probe differs from the sentence the digest carries',
  );
  const drifted = copyOf(surfaceOf('components'));
  drifted.sentences = drifted.sentences.map(
    (/** @type {Sentence} */ sentence) =>
      sentence.key === 'state-filtered'
        ? { ...sentence, text: nearMiss }
        : sentence,
  );
  const reported = copyOf(
    api.copyCheck(copyOf([drifted]), copyOf(shippedDigest)),
  );
  assert.equal(
    reported.state,
    'unexplained',
    `a sentence is explained by the digest's own text and never by similarity, and this near-miss was explained: "${nearMiss}" (components)`,
  );
  assert.deepEqual(
    reported.unexplained,
    [{ string: nearMiss, surface: 'components' }],
    `the near-miss "${nearMiss}" is the one string the digest does not carry, and the answer names it`,
  );

  // The record's own warning about normalisation: the stability pane spells `page’s` with U+2019, so
  // a digest that carried an ASCII apostrophe would hold a different string than the pane renders.
  const typographic = recordSentenceText('stability', 'unstable');
  const ascii = typographic.replace(/\u2019/g, "'");
  assert.notEqual(
    ascii,
    typographic,
    'the probe sentence really carries the typographic apostrophe',
  );
  const respelled = {
    ...shippedDigest,
    entries: shippedDigest.entries.map(
      (
        /** @type {{surface: string, key: string|null, text: string}} */ entry,
      ) =>
        entry.surface === 'stability' && entry.key === 'unstable'
          ? { ...entry, text: ascii }
          : entry,
    ),
  };
  const apostrophe = copyOf(
    api.copyCheck(copyOf([surfaceOf('stability')]), copyOf(respelled)),
  );
  assert.equal(
    apostrophe.state,
    'unexplained',
    `a digest entry respelled with an ASCII apostrophe explains nothing, and this answered "${apostrophe.state}" for "${typographic}" (stability)`,
  );
  assert.deepEqual(
    apostrophe.unexplained,
    [{ string: typographic, surface: 'stability' }],
    'the sentence the pane renders is reported, and the digest’s respelling is not accepted in its place',
  );
  console.log(
    `T002 exact text: "${nearMiss}" and "${ascii}" are reported rather than explained`,
  );
});

test('T002 / E6 — the same record and digest answer identical rows in identical order, and the join writes neither', () => {
  const api = loadCopy();
  const records = copyOf(record.surfaces);
  const stale = digestWithout(['no-reason', 'cannot-tell', 'state-empty']);
  const digest = copyOf(stale);
  const before = JSON.stringify([records, digest]);

  const first = copyOf(api.copyCheck(copyOf(records), copyOf(digest)));
  const second = copyOf(api.copyCheck(copyOf(records), copyOf(digest)));

  assert.equal(
    JSON.stringify(second),
    JSON.stringify(first),
    'the same inputs twice answer the same rows in the same order',
  );
  assert.deepEqual(second, first, 'the second answer is the first answer');
  assert.equal(
    JSON.stringify([records, digest]),
    before,
    'the join reads its inputs and writes neither of them',
  );

  // The order is the record's: surface order, then the order each surface declares its sentences in.
  const explained = new Set(
    digest.entries.map((/** @type {{text: string}} */ entry) => entry.text),
  );
  const expected = recordSentenceRows()
    .filter((row) => !explained.has(row.text))
    .map((row) => ({ string: row.text, surface: row.surface }));
  assert.deepEqual(
    first.unexplained,
    expected,
    'the rows are the record’s order, surface by surface and sentence by sentence',
  );
  assert.ok(
    first.unexplained.length > 1,
    `the stale digest leaves ${first.unexplained.length} strings to report, so the order is not tested by one row`,
  );
  assert.equal(
    first.state,
    'unexplained',
    `the stale digest leaves ${first.unexplained.length} strings unexplained, so the record is unexplained and the rows name them`,
  );
  console.log(
    `T002 idempotency: ${first.unexplained.length} rows, twice, identical and in record order`,
  );
});

test('T002 — the join is one implementation, reads no page, and reads no file', () => {
  assert.doesNotMatch(
    COPY_SOURCE,
    /\bdocument\b|\bchrome\b|\binnerText\b|\btextContent\b/,
    'the join reads neither a page nor the extension API: its inputs are the record and the digest',
  );
  assert.doesNotMatch(
    COPY_SOURCE,
    /\breadFileSync\b|\brequire\(|\bimport\s/,
    'the join takes both sides as arguments and reads no file of its own',
  );
  const extension = new URL('../extension/', import.meta.url);
  const implementers = readdirSync(extension)
    .filter((name) => name.endsWith('.js') && name !== 'copy-check.js')
    .filter((name) =>
      readFileSync(
        new URL(`../extension/${name}`, import.meta.url),
        'utf8',
      ).includes('copyCheck'),
    );
  assert.deepEqual(implementers, [], 'no other file implements copyCheck');
  const digestReaders = readdirSync(extension)
    .filter((name) => name.endsWith('.js') && name !== 'copy-check.js')
    .filter((name) =>
      readFileSync(
        new URL(`../extension/${name}`, import.meta.url),
        'utf8',
      ).includes('copy-digest.json'),
    );
  assert.deepEqual(
    digestReaders,
    [],
    'the digest is read by the join’s caller and not by a second reader of it',
  );
});

// Each mutation is one edit of the shipped source, applied in memory by this file. `defect` is the
// word the failing pin must be shown to name, `names` the string in its failure text: a mutant that
// reddens with a stack and no sentence would prove nothing about the copy.
const COPY_MUTATIONS = [
  {
    id: 'digest-entry-dropped',
    // A string the surface renders becomes unexplained, and the pin says which string.
    defect: 'unexplained',
    names: 'listed: the record names these components',
    anchor: '    const explained = new Set(explainedTexts(digest));',
    replacement:
      "    const explained = new Set(\n      explainedTexts(digest).filter((text) => !text.startsWith('listed:')),\n    );",
  },
  {
    id: 'similarity-match',
    // The comparison, replaced by a prefix rule: a near-miss sentence is wrongly explained. The
    // precedence moved this comparison into `surfaceRow`, one level less deeply nested than it was,
    // so the anchor names it there.
    defect: 'similarity',
    names: 'how many rows match',
    anchor: '      if (!explained.has(text))',
    replacement:
      '        const near = [...explained].some(\n          (candidate) => candidate.slice(0, 24) === text.slice(0, 24),\n        );\n        if (!near)',
  },
  {
    id: 'invented-row',
    // N1 built into the module: the digest-reading step answers with a row the digest does not carry.
    defect: 'invented',
    names: 'cannot tell: no panel copy can be named',
    anchor: '      const entry = entries[i];',
    replacement:
      "      const entry =\n        i === 0\n          ? { text: 'cannot tell: no panel copy can be named' }\n          : entries[i];",
  },
  {
    id: 'missing-digest-reported-clean',
    // E4 built backwards: nothing to compare is answered as nothing wrong.
    defect: 'cannot-tell',
    names: 'no-digest',
    anchor:
      '    if (explained.size === 0) {\n      return {\n        state: CANNOT_TELL,\n        unexplained: [],\n        checked: 0,\n        reason: NO_DIGEST,\n      };\n    }',
    replacement:
      '    if (explained.size === 0) {\n      return { state: CLEAN, unexplained: [], checked: 0 };\n    }',
  },
];

/** One mutation, written into the source on disk's bytes — and asserted to have changed them. */
/** @param {{anchor: string, replacement: string}} mutation */
function mutatedCopy(mutation) {
  const mutated = COPY_SOURCE.replace(mutation.anchor, mutation.replacement);
  assert.notEqual(
    mutated,
    COPY_SOURCE,
    `mutation ${mutation.anchor} must change the source it is applied to`,
  );
  return mutated;
}

/** The pin the digest-explanations of the whole record are held to: every sentence explained. */
/** @param {any} api */
function pinCleanOnTheRecord(api) {
  const surfaces = record.surfaces.filter(
    (/** @type {Surface} */ surface) => surface.declares !== 'nothing',
  );
  const answer = copyOf(api.copyCheck(copyOf(surfaces), copyOf(shippedDigest)));
  const first = answer.unexplained[0];
  assert.equal(
    answer.state,
    'clean',
    `every sentence the copy-bearing surfaces declare is in the digest, and the answer is "${answer.state}"` +
      (first === undefined
        ? ''
        : ` naming "${first.string}" (${first.surface}) as unexplained`),
  );
  assert.deepEqual(
    answer.unexplained,
    [],
    'no string is reported when the digest explains them all',
  );
  assert.equal(
    answer.checked,
    record.counts.declaredSentences + record.counts.inlineSentences,
    'every sentence the record declares was compared',
  );
}

/** The pin the exact-text rule is held to: a near-miss and a respelling are reported. */
/** @param {any} api */
function pinExactText(api) {
  const original = recordSentenceText('components', 'state-filtered');
  const nearMiss = original.replace('rows matched', 'rows match');
  const drifted = copyOf(surfaceOf('components'));
  drifted.sentences = drifted.sentences.map(
    (/** @type {Sentence} */ sentence) =>
      sentence.key === 'state-filtered'
        ? { ...sentence, text: nearMiss }
        : sentence,
  );
  const answer = copyOf(
    api.copyCheck(copyOf([drifted]), copyOf(shippedDigest)),
  );
  assert.equal(
    answer.state,
    'unexplained',
    `a sentence is explained by the digest's own text and never by similarity, and this near-miss was explained: "${nearMiss}" (components)`,
  );
  assert.deepEqual(
    answer.unexplained,
    [{ string: nearMiss, surface: 'components' }],
    `the near-miss "${nearMiss}" is the one string the digest does not carry`,
  );

  const typographic = recordSentenceText('stability', 'unstable');
  const ascii = typographic.replace(/\u2019/g, "'");
  const respelled = {
    ...shippedDigest,
    entries: shippedDigest.entries.map(
      (
        /** @type {{surface: string, key: string|null, text: string}} */ entry,
      ) =>
        entry.surface === 'stability' && entry.key === 'unstable'
          ? { ...entry, text: ascii }
          : entry,
    ),
  };
  const apostrophe = copyOf(
    api.copyCheck(copyOf([surfaceOf('stability')]), copyOf(respelled)),
  );
  assert.equal(
    apostrophe.state,
    'unexplained',
    `a digest entry respelled with an ASCII apostrophe explains nothing, and this answered "${apostrophe.state}" for "${typographic}" (stability)`,
  );
  assert.deepEqual(
    apostrophe.unexplained,
    [{ string: typographic, surface: 'stability' }],
    'the sentence the pane renders is reported, and the digest’s respelling is not accepted in its place',
  );
}

/** The pin the digest-reading step is held to: it explains the digest's own texts and no others. */
/** @param {any} api */
function pinNoInventedRow(api) {
  const explained = copyOf(api.explainedTexts(copyOf(shippedDigest)));
  const declared = new Set(recordSentenceRows().map((row) => row.text));
  const invented = explained.filter((text) => !declared.has(text));
  assert.deepEqual(
    invented,
    [],
    `an invented row is not an explanation, and this module explains ` +
      (invented.length > 0
        ? `"${invented[0]}", which no surface in the record renders`
        : 'nothing it was not given'),
  );
  assert.deepEqual(
    explained,
    shippedDigest.entries.map(
      (/** @type {{text: string}} */ entry) => entry.text,
    ),
    'the module explains the digest’s own texts, in the digest’s order, and adds none of its own',
  );
  // The digest as shipped is held to the same rule: a row the record does not carry is invented
  // whatever wrote it.
  const unrendered = shippedDigest.entries
    .map(
      (
        /** @type {{surface: string, key: string|null, text: string}} */ entry,
      ) => entry,
    )
    .filter(
      (entry) =>
        !recordSentenceRows().some(
          (row) =>
            row.surface === entry.surface &&
            row.key === entry.key &&
            row.text === entry.text,
        ),
    );
  assert.deepEqual(
    unrendered,
    [],
    `the digest carries a row no surface renders: ${JSON.stringify(unrendered[0] ?? null)}`,
  );
}

/** The pin E4 is written about: no digest is cannot-tell, never clean. */
/** @param {any} api */
function pinNoDigestIsCannotTell(api) {
  const components = copyOf(surfaceOf('components'));
  for (const digest of [undefined, null, {}, { entries: [] }]) {
    const answer = copyOf(
      api.copyCheck(
        copyOf([components]),
        digest === undefined ? undefined : copyOf(digest),
      ),
    );
    assert.equal(
      answer.state,
      'cannot-tell',
      `a surface with strings and no digest reports cannot-tell with the reason "no-digest", because nobody compared the strings; this reported "${answer.state}"`,
    );
    assert.equal(
      answer.reason,
      'no-digest',
      `nothing to compare states the reason "no-digest", and this reported "${answer.reason}"`,
    );
    assert.equal(
      answer.checked,
      0,
      'nothing was compared, so nothing is counted as compared',
    );
    assert.deepEqual(
      answer.unexplained,
      [],
      'the absence of a comparison reports no string',
    );
  }
}

/** The pin each mutation is held to, by the mutation it exists for. */
const COPY_PINS = {
  'digest-entry-dropped': pinCleanOnTheRecord,
  'similarity-match': pinExactText,
  'invented-row': pinNoInventedRow,
  'missing-digest-reported-clean': pinNoDigestIsCannotTell,
};

test('T002 mutants — every anchor is one place in the shipped module and really changes it', () => {
  assert.ok(
    COPY_MUTATIONS.length === 4,
    'the four defects T002 names are armed',
  );
  for (const mutation of COPY_MUTATIONS) {
    assert.equal(
      COPY_SOURCE.split(mutation.anchor).length - 1,
      1,
      `mutation ${mutation.id} anchors on exactly one place in extension/copy-check.js`,
    );
    mutatedCopy(mutation);
    assert.equal(
      typeof COPY_PINS[mutation.id],
      'function',
      `mutation ${mutation.id} has a pin`,
    );
  }
});

test('T002 mutants — each defect reddens its pin, and the failure names the defect by string', () => {
  const lines = [];
  for (const mutation of COPY_MUTATIONS) {
    const pin = COPY_PINS[mutation.id];

    // The pin is green on the module as it sits on disk first, so a failure below is the mutation's
    // and not a pin that was already red — and a pin that never loaded the module would fail here.
    pin(loadCopy());

    let failure = null;
    try {
      pin(loadCopy(mutatedCopy(mutation)));
    } catch (error) {
      failure = /** @type {Error} */ (error);
    }
    assert.ok(
      failure !== null,
      `mutation ${mutation.id} must redden the pin that names it, and it reddened nothing`,
    );
    assert.match(
      failure.message,
      new RegExp(mutation.defect),
      `mutation ${mutation.id} must redden a pin naming "${mutation.defect}", and it said: ${failure.message.split('\n')[0]}`,
    );
    assert.ok(
      failure.message.includes(mutation.names),
      `mutation ${mutation.id} must redden naming "${mutation.names}", and it said: ${failure.message.split('\n')[0]}`,
    );
    lines.push(`${mutation.id}: ${failure.message.split('\n')[0]}`);
  }
  console.log(`T002 mutants: ${lines.join(' || ')}`);
});

// ------------------------------------------------------------------------------------------------
// T004 — the twentieth surface, measured and digested; then the twenty-first, re-measured the same way.
//
// `panel-copy-check.ts` shipped in T003 as the twentieth `panel-*.ts` surface, and a record that
// stopped at nineteen was a check that could not see its own surface: the drift it reports on every
// other pane was invisible in the one that renders its answer, and `panel-demo.spec.ts` did not exist
// to notice it either. T004 re-measured the record over all twenty — every citation re-read, the
// twentieth surface's nine sentences and seven inline labels cited — and authored the digest rows for
// the new sentences from that measurement rather than from the pane's own render, which is the one
// source that would make the digest agree with the surface by construction.
//
// M049's T003 then shipped `panel-interaction-story.ts` as the twenty-first surface, so the same task
// re-measured the record over all twenty-one and authored twelve more digest rows from that module's
// own `PANE_SENTENCES` — read out of the source, never out of a rendered pane. The thirteenth sentence
// it declares, `no-reason`, is byte for byte the string two surfaces already declare, so the digest
// needed no new row for it.
//
// M050's T003 shipped `panel-dead-click.ts` as the twenty-second surface, so this task re-measured the
// record over all twenty-two and authored eighteen more digest rows from that module's own
// `PANE_SENTENCES` — read out of the source, never out of a rendered pane. Its nineteenth sentence,
// `no-reason`, is byte for byte the string three surfaces already declare, so the digest needed no new
// row for it.
//
// M051's T003 shipped `panel-what-changed.ts` as the twenty-third surface and re-measured the record
// over all twenty-three, authoring ten more digest rows from that module's own `PANE_SENTENCES` — read
// out of the source, never out of a rendered pane. Its eleventh sentence, `no-reason`, is byte for byte
// the string four surfaces already declare, so the digest needed no new row for it. The same pass
// re-read the three `panel-demo.ts` citations the new loader key and sample fact moved, in this record
// and in the three route records `scripts/copy-check.test.mjs` re-reads.
//
// M052's T003 shipped `panel-webmcp.ts` as the twenty-fourth surface, so T004 re-measured the record
// over all twenty-four — every citation re-read, the twenty-fourth surface's nine registry sentences
// and eight labels cited — and authored eight more digest rows from that module's own `PANE_SENTENCES`.
// Its ninth sentence, `no-reason`, is byte for byte the string five surfaces already declare, so the
// digest needed no new row for it. The same pass re-read the three `panel-demo.ts` citations and the one
// `panel-demo.spec.ts` citation the M052 T003 commit moved.
//
// M053's T003 shipped `panel-webmcp-rehearsal.ts` as the twenty-fifth surface, so T004 re-measured the
// record over all twenty-five — every citation re-read, the twenty-fifth surface's ten registry
// sentences and eleven labels cited — and authored seven more digest rows from that module's own
// `PANE_SENTENCES`. Three of its sentences (`no-tool-name`, `no-reason-code`, `no-reason-detail`) are
// byte for byte strings `panel-webmcp.ts` already declares, so those needed no new row; its `no-reason`
// is **not** that shared text — this pane says the record carries no reason rather than that the answer
// reported cannot-tell without one — so it is one of the seven rows. The same pass re-read the
// `panel-demo.ts` citations the M053 T003 commit moved (the template's `h2` and `state` lines, the
// loader resolution block, and the no-such-surface line) and the one `panel-demo.spec.ts` import line.
//
// M055's T003 shipped `panel-tutor-foundations.ts` as the twenty-seventh surface, so T004 re-measured
// the record over all twenty-seven — every citation re-read, the twenty-seventh surface's six registry
// sentences, its two reading-label constants (`ARTEFACT_LABEL`, `MISSING_ARTEFACT_LABEL`) and its six
// labels cited — and authored six more digest rows from that module's own `PANE_SENTENCES`. None of
// the six is a text another surface already declares, so each needed its own row, and the surface
// writes no sentence inline: its whole prose is the six registry entries.
//
// M057's T004 shipped `panel-tutor-signals.ts` as the twenty-eighth surface, so M057's T007 re-measured
// the record over all twenty-eight — every citation re-resolved by searching each file for the exact
// line it quotes, the twenty-eighth surface's six registry sentences, its fifteen label constants
// (`LABELS`) and its one inline label cited — and authored six more digest rows from that module's own
// `PANE_SENTENCES`, none of them a text another surface already declares. The surface writes no
// sentence inline: the one line it builds, `${label}: ${value}`, is a label of the answer's own field.
//
// M058's T003 shipped `panel-tutor-routing.ts` as the twenty-ninth surface, so T003 re-measured the
// record over all twenty-nine — every citation re-resolved by searching each file for the exact line
// it quotes, the twenty-ninth surface's five registry sentences, its thirty-one label constants
// (`LABELS`) and its one inline label cited — and authored five more digest rows from that module's
// own `PANE_SENTENCES`, none of them a text another surface already declares. The surface writes no
// sentence inline: the one line it builds, `${label}: ${value}`, is a label of the answer's own
// field, so the digest holds no row for it.
//
// M059's T003 shipped `panel-teardown-leak.ts` as the thirtieth surface, so T003 re-measured the
// record over all thirty — every citation re-resolved by searching each file for the exact line it
// quotes, the thirtieth surface's six registry sentences, its eleven label constants (`LABELS`) and
// its one inline label cited — and authored six more digest rows from that module's own
// `PANE_SENTENCES`, none of them a text another surface already declares. The surface writes no
// sentence inline: the one line it builds, `${label}: ${value}`, is a label of the answer's own
// field, so the digest holds no row for it.
//
// Two facts the pins below state rather than assume:
//
//   * the digest holds one row per distinct sentence text, so 204 rows explain 213 sentences: the
//     `no-reason` sentence `panel-copy-check.ts:128`, `panel-interaction-story.ts:150`,
//     `panel-dead-click.ts:202`, `panel-what-changed.ts:154`, `panel-webmcp.ts:138` and
//     `panel-error-routing.ts:143` declare is byte for byte the one `panel-components.ts:147`
//     declares, and the one row explains all seven;
//   * no sentence is written inline on the copy-check pane. Its seven inline entries are labels
//     (`state:`, `string:`, `surface:`, `checked:`, `reason:`), the answer's own fields, so every one
//     of them is a kind the join reads past and none of them is a row the digest could hold. The
//     interaction-story pane is the same shape: its nine inline literals are labels of the
//     narration's fields, and its whole prose is the thirteen registry entries. The dead-click pane
//     is the same shape again: its fifteen inline literals are labels of the answer's, a finding's
//     and a window's fields, and its whole prose is the nineteen registry entries. The
//     tutor-foundations pane is the same shape again: its six inline literals are the labels
//     (`state:`, `question:`, `milestone:`, `criterion:`, `<the reading>: <the path>`, `detail:`) of
//     the answer's own fields, and its whole prose is the six registry entries. The tutor-signals pane
//     is the same shape a third time: its one inline literal is the label `line()` builds every line
//     from, and its whole prose is the six registry entries. The tutor-routing pane is the fourth: its
//     one inline literal is the same label, and its whole prose is its five registry entries.

test('T004 — the twentieth surface is measured, and the digest explains every sentence the record carries', () => {
  const api = loadCopy();
  const copyCheck = surfaceOf('copy-check');

  assert.equal(
    record.counts.surfaces,
    31,
    `the record measures every panel-*.ts surface the tree carries, and it measures ${record.counts.surfaces}`,
  );
  assert.equal(
    copyCheck.file,
    `${APP}/panel-copy-check.ts`,
    'the twentieth surface is the copy-check pane',
  );
  assert.equal(
    copyCheck.declares,
    'map',
    'the pane declares its copy in a registry rather than inline',
  );
  assert.equal(
    copyCheck.declaration?.name,
    'PANE_SENTENCES',
    'and the registry is the one its declaration names',
  );

  // The nine sentences, in the order the registry states them: the three states, then the six
  // absences the pane can state about the answer it was handed.
  const sentences = recordSentences(copyCheck);
  assert.deepEqual(
    sentences.map((row) => row.key),
    [
      'state-clean',
      'state-unexplained',
      'state-cannot-tell',
      'no-copy-check-answer',
      'no-checked',
      'no-unexplained-list',
      'no-unexplained-string',
      'no-unexplained-surface',
      'no-reason',
    ],
    'the pane declares the three state sentences and the six absences, in the order its registry states them',
  );
  assert.equal(
    sentences.length,
    9,
    `the pane declares ${sentences.length} sentences and its registry carries nine`,
  );

  // Seven distinct interpolated literals, every one of them a label, so none is a sentence and none
  // is digested. Five of the seven are built once; two are built twice, and the record cites the
  // first line that builds each — the reading it already gives panel-fields.ts's `submit: ${submit}`.
  assert.equal(
    copyCheck.inline.length,
    7,
    `the pane builds ${copyCheck.inline.length} distinct labels inline and the record carries seven`,
  );
  for (const line of copyCheck.inline) {
    assert.equal(
      line.kind,
      'label',
      `the pane writes "${line.text}" inline and it is a label of the answer's own field`,
    );
    assert.equal(
      line.interpolated,
      true,
      `"${line.text}" is built from a value, so it is interpolated`,
    );
  }
  assert.equal(
    copyCheck.inline.filter((line) => line.kind === 'sentence').length,
    0,
    'no sentence is written inline on this pane, which is why no inline entry of it is digested',
  );

  // The digest's cardinality, stated as the two numbers it is: one row per distinct text, and the
  // repeated occurrence named so the row count cannot be read as a sentence left out.
  const all = recordSentenceRows();
  assert.equal(
    shippedDigest.entries.length,
    204,
    `the digest carries ${shippedDigest.entries.length} rows and the record carries 204 distinct sentence texts`,
  );
  assert.equal(
    shippedDigest.entries.length,
    new Set(all.map((row) => row.text)).size,
    'a row per distinct sentence text, and none besides',
  );
  assert.equal(
    all.length,
    213,
    `the record carries ${all.length} sentences: 179 declared in a map or a constant and 34 written inline`,
  );

  // The one repeated sentence: seven surfaces declare it, the digest holds one row for it, and the
  // row is filed under the surface that declared it first.
  const shared = recordSentenceText('copy-check', 'no-reason');
  assert.equal(
    shared,
    recordSentenceText('components', 'no-reason'),
    'the twentieth surface declares the same `no-reason` sentence the components pane declares, byte for byte',
  );
  assert.equal(
    shared,
    recordSentenceText('interaction-story', 'no-reason'),
    'the twenty-first surface declares the same `no-reason` sentence too, byte for byte',
  );
  assert.equal(
    shared,
    recordSentenceText('dead-click', 'no-reason'),
    'the twenty-second surface declares the same `no-reason` sentence too, byte for byte',
  );
  assert.equal(
    shared,
    recordSentenceText('what-changed', 'no-reason'),
    'the twenty-third surface declares the same `no-reason` sentence too, byte for byte',
  );
  assert.equal(
    shared,
    recordSentenceText('webmcp', 'no-reason'),
    'the twenty-fourth surface declares the same `no-reason` sentence too, byte for byte',
  );
  const sharedRows = shippedDigest.entries.filter(
    (/** @type {{text: string}} */ entry) => entry.text === shared,
  );
  assert.equal(
    sharedRows.length,
    1,
    `the digest holds ${sharedRows.length} row(s) for "${shared}": one row explains a string wherever a surface renders it`,
  );
  assert.deepEqual(
    sharedRows[0],
    { surface: 'components', key: 'no-reason', text: shared },
    'the shared row is filed under the surface that declared it first, and copy-check’s sentence is explained by it',
  );

  // The pane's own row over its own surface: the digest explains all nine of its sentences.
  const row = copyOf(api.copyCheck(copyOf([copyCheck]), copyOf(shippedDigest)));
  assert.deepEqual(
    row,
    { state: 'clean', unexplained: [], checked: 9 },
    `the copy-check pane's own row answers ${JSON.stringify(row)} rather than clean over nine compared sentences`,
  );

  // The twenty-first surface, measured the same way at this head: thirteen registry sentences in the
  // order the registry states them, nine inline labels and no inline sentence, and its own row clean
  // over thirteen compared strings. The twelve digest rows filed under it are its own sentences — the
  // thirteenth is the shared `no-reason`, explained by the row the components pane declared first.
  const story = surfaceOf('interaction-story');
  assert.equal(
    story.file,
    `${APP}/panel-interaction-story.ts`,
    'the twenty-first surface is the interaction-story pane',
  );
  assert.equal(
    story.declares,
    'map',
    'the pane declares its copy in a registry rather than inline',
  );
  assert.equal(
    story.declaration?.name,
    'PANE_SENTENCES',
    'and the registry is the one its declaration names',
  );
  const storySentences = recordSentences(story);
  assert.deepEqual(
    storySentences.map((row) => row.key),
    [
      'state-steps',
      'state-cannot-tell',
      'no-story-answer',
      'no-steps',
      'no-step-stream',
      'no-step-at',
      'no-step-fields',
      'no-cannot-tell-stream',
      'no-cannot-tell-streams',
      'empty-beside-steps',
      'no-empty-reason',
      'no-reason',
      'no-bounded-statement',
    ],
    'the pane declares the two state sentences and the eleven absences, in the order its registry states them',
  );
  assert.equal(
    storySentences.length,
    13,
    `the pane declares ${storySentences.length} sentences and its registry carries thirteen`,
  );
  assert.equal(
    story.inline.length,
    9,
    `the pane builds ${story.inline.length} distinct labels inline and the record carries nine`,
  );
  for (const line of story.inline) {
    assert.equal(
      line.kind,
      'label',
      `the pane writes "${line.text}" inline and it is a label of the narration's own field`,
    );
    assert.equal(
      line.interpolated,
      true,
      `"${line.text}" is built from a value, so it is interpolated`,
    );
  }
  assert.equal(
    story.inline.filter((line) => line.kind === 'sentence').length,
    0,
    'no sentence is written inline on this pane, which is why no inline entry of it is digested',
  );
  const storyRow = copyOf(
    api.copyCheck(copyOf([story]), copyOf(shippedDigest)),
  );
  assert.deepEqual(
    storyRow,
    { state: 'clean', unexplained: [], checked: 13 },
    `the interaction-story pane's own row answers ${JSON.stringify(storyRow)} rather than clean over thirteen compared sentences`,
  );
  const storyRows = shippedDigest.entries.filter(
    (/** @type {{surface: string}} */ entry) =>
      entry.surface === 'interaction-story',
  );
  assert.equal(
    storyRows.length,
    12,
    `the digest files ${storyRows.length} row(s) under the twenty-first surface: its twelve new sentences, and none for the shared one`,
  );
  for (const entry of storyRows)
    assert.ok(
      storySentences.some(
        (/** @type {{key: string|null, text: string}} */ candidate) =>
          candidate.key === entry.key && candidate.text === entry.text,
      ),
      `the digest's row ${entry.key} is "${entry.text}", which the record does not carry under that key`,
    );

  // The twenty-second surface, measured the same way at this head: nineteen registry sentences in the
  // order the registry states them, fifteen inline labels and no inline sentence, and its own row clean
  // over nineteen compared strings. The eighteen digest rows filed under it are its own sentences — the
  // nineteenth is the shared `no-reason`, explained by the row the components pane declared first.
  const deadClick = surfaceOf('dead-click');
  assert.equal(
    deadClick.file,
    `${APP}/panel-dead-click.ts`,
    'the twenty-second surface is the dead-click pane',
  );
  assert.equal(
    deadClick.declares,
    'map',
    'the pane declares its copy in a registry rather than inline',
  );
  assert.equal(
    deadClick.declaration?.name,
    'PANE_SENTENCES',
    'and the registry is the one its declaration names',
  );
  const deadSentences = recordSentences(deadClick);
  assert.deepEqual(
    deadSentences.map((row) => row.key),
    [
      'state-findings',
      'state-clean',
      'state-cannot-tell',
      'no-dead-click-answer',
      'no-considered',
      'no-findings-list',
      'no-finding-chain',
      'no-finding-event',
      'no-finding-window',
      'no-window-field',
      'no-window-kind',
      'no-window-length',
      'no-window-final',
      'not-final',
      'refused-chains',
      'no-refusals',
      'no-refused-chain',
      'no-refused-reason',
      'no-reason',
    ],
    'the pane declares the three state sentences and the sixteen absences, in the order its registry states them',
  );
  assert.equal(
    deadSentences.length,
    19,
    `the pane declares ${deadSentences.length} sentences and its registry carries nineteen`,
  );
  assert.equal(
    deadClick.inline.length,
    15,
    `the pane builds ${deadClick.inline.length} distinct labels inline and the record carries fifteen`,
  );
  for (const line of deadClick.inline) {
    assert.equal(
      line.kind,
      'label',
      `the pane writes "${line.text}" inline and it is a label of the answer's or a finding's own field`,
    );
    assert.equal(
      line.interpolated,
      true,
      `"${line.text}" is built from a value, so it is interpolated`,
    );
  }
  assert.equal(
    deadClick.inline.filter((line) => line.kind === 'sentence').length,
    0,
    'no sentence is written inline on this pane, which is why no inline entry of it is digested',
  );
  const deadRow = copyOf(
    api.copyCheck(copyOf([deadClick]), copyOf(shippedDigest)),
  );
  assert.deepEqual(
    deadRow,
    { state: 'clean', unexplained: [], checked: 19 },
    `the dead-click pane's own row answers ${JSON.stringify(deadRow)} rather than clean over nineteen compared sentences`,
  );
  const deadRows = shippedDigest.entries.filter(
    (/** @type {{surface: string}} */ entry) => entry.surface === 'dead-click',
  );
  assert.equal(
    deadRows.length,
    18,
    `the digest files ${deadRows.length} row(s) under the twenty-second surface: its eighteen new sentences, and none for the shared one`,
  );
  for (const entry of deadRows)
    assert.ok(
      deadSentences.some(
        (/** @type {{key: string|null, text: string}} */ candidate) =>
          candidate.key === entry.key && candidate.text === entry.text,
      ),
      `the digest's row ${entry.key} is "${entry.text}", which the record does not carry under that key`,
    );

  // The twenty-fourth surface, measured the same way at this head: nine registry sentences in the
  // order the registry states them, eight inline labels and no inline sentence, and its own row clean
  // over nine compared strings. The eight digest rows filed under it are its own sentences — the
  // ninth is the shared `no-reason`, explained by the row the components pane declared first.
  const webmcp = surfaceOf('webmcp');
  assert.equal(
    webmcp.file,
    `${APP}/panel-webmcp.ts`,
    'the twenty-fourth surface is the webmcp pane',
  );
  assert.equal(
    webmcp.declares,
    'map',
    'the pane declares its copy in a registry rather than inline',
  );
  assert.equal(
    webmcp.declaration?.name,
    'PANE_SENTENCES',
    'and the registry is the one its declaration names',
  );
  const webmcpSentences = recordSentences(webmcp);
  assert.deepEqual(
    webmcpSentences.map((row) => row.key),
    [
      'state-tools',
      'state-empty',
      'state-cannot-tell',
      'no-webmcp-reading',
      'no-tools-list',
      'no-tool-name',
      'no-reason',
      'no-reason-code',
      'no-reason-detail',
    ],
    'the pane declares the three state sentences and the six absences, in the order its registry states them',
  );
  assert.equal(
    webmcpSentences.length,
    9,
    `the pane declares ${webmcpSentences.length} sentences and its registry carries nine`,
  );
  assert.equal(
    webmcp.inline.length,
    8,
    `the pane builds ${webmcp.inline.length} distinct labels inline and the record carries eight`,
  );
  for (const line of webmcp.inline) {
    assert.equal(
      line.kind,
      'label',
      `the pane writes "${line.text}" inline and it is a label of the reading’s own field or the reason’s`,
    );
    assert.equal(
      line.interpolated,
      true,
      `"${line.text}" is built from a value, so it is interpolated`,
    );
  }
  assert.equal(
    webmcp.inline.filter((line) => line.kind === 'sentence').length,
    0,
    'no sentence is written inline on this pane, which is why no inline entry of it is digested',
  );
  const webmcpRow = copyOf(
    api.copyCheck(copyOf([webmcp]), copyOf(shippedDigest)),
  );
  assert.deepEqual(
    webmcpRow,
    { state: 'clean', unexplained: [], checked: 9 },
    `the webmcp pane's own row answers ${JSON.stringify(webmcpRow)} rather than clean over nine compared sentences`,
  );
  const webmcpRows = shippedDigest.entries.filter(
    (/** @type {{surface: string}} */ entry) => entry.surface === 'webmcp',
  );
  assert.equal(
    webmcpRows.length,
    8,
    `the digest files ${webmcpRows.length} row(s) under the twenty-fourth surface: its eight new sentences, and none for the shared one`,
  );
  for (const entry of webmcpRows)
    assert.ok(
      webmcpSentences.some(
        (/** @type {{key: string|null, text: string}} */ candidate) =>
          candidate.key === entry.key && candidate.text === entry.text,
      ),
      `the digest's row ${entry.key} is "${entry.text}", which the record does not carry under that key`,
    );

  // The twenty-fifth surface, measured the same way at this head: ten registry sentences in the order
  // the registry states them, eleven inline labels and no inline sentence, and its own row clean over
  // ten compared strings. The seven digest rows filed under it are its own sentences — the other three
  // are the `no-tool-name`, `no-reason-code` and `no-reason-detail` strings the webmcp pane already
  // declares, explained by that pane's rows. Its `no-reason` is a different text, which is why it is
  // one of the seven rather than one more use of the shared row.
  const rehearsal = surfaceOf('webmcp-rehearsal');
  assert.equal(
    rehearsal.file,
    `${APP}/panel-webmcp-rehearsal.ts`,
    'the twenty-fifth surface is the webmcp-rehearsal pane',
  );
  assert.equal(
    rehearsal.declares,
    'map',
    'the pane declares its copy in a registry rather than inline',
  );
  assert.equal(
    rehearsal.declaration?.name,
    'PANE_SENTENCES',
    'and the registry is the one its declaration names',
  );
  const rehearsalSentences = recordSentences(rehearsal);
  assert.deepEqual(
    rehearsalSentences.map((row) => row.key),
    [
      'state-rehearsed',
      'state-no-tool',
      'state-refused',
      'state-unavailable',
      'no-rehearsal-record',
      'no-tool-name',
      'no-result-value',
      'no-reason',
      'no-reason-code',
      'no-reason-detail',
    ],
    'the pane declares the four state sentences and the six absences, in the order its registry states them',
  );
  assert.equal(
    rehearsalSentences.length,
    10,
    `the pane declares ${rehearsalSentences.length} sentences and its registry carries ten`,
  );
  assert.equal(
    rehearsal.inline.length,
    11,
    `the pane builds ${rehearsal.inline.length} distinct labels inline and the record carries eleven`,
  );
  for (const line of rehearsal.inline) {
    assert.equal(
      line.kind,
      'label',
      `the pane writes "${line.text}" inline and it is a label of the join’s own field or the reason’s`,
    );
    assert.equal(
      line.interpolated,
      true,
      `"${line.text}" is built from a value, so it is interpolated`,
    );
  }
  assert.equal(
    rehearsal.inline.filter((line) => line.kind === 'sentence').length,
    0,
    'no sentence is written inline on this pane, which is why no inline entry of it is digested',
  );
  const rehearsalRow = copyOf(
    api.copyCheck(copyOf([rehearsal]), copyOf(shippedDigest)),
  );
  assert.deepEqual(
    rehearsalRow,
    { state: 'clean', unexplained: [], checked: 10 },
    `the webmcp-rehearsal pane's own row answers ${JSON.stringify(rehearsalRow)} rather than clean over ten compared sentences`,
  );
  const rehearsalRows = shippedDigest.entries.filter(
    (/** @type {{surface: string}} */ entry) =>
      entry.surface === 'webmcp-rehearsal',
  );
  assert.equal(
    rehearsalRows.length,
    7,
    `the digest files ${rehearsalRows.length} row(s) under the twenty-fifth surface: its seven new sentences, and none for the three the webmcp pane declares`,
  );
  for (const entry of rehearsalRows)
    assert.ok(
      rehearsalSentences.some(
        (/** @type {{key: string|null, text: string}} */ candidate) =>
          candidate.key === entry.key && candidate.text === entry.text,
      ),
      `the digest's row ${entry.key} is "${entry.text}", which the record does not carry under that key`,
    );
  // The measured difference: this pane's `no-reason` is not the shared text, so the digest needed a
  // row for it, and the one row under `webmcp` does not explain it.
  const rehearsalNoReason = recordSentenceText('webmcp-rehearsal', 'no-reason');
  assert.notEqual(
    rehearsalNoReason,
    shared,
    'the twenty-fifth surface states a `no-reason` of its own rather than the shared one',
  );
  assert.ok(
    rehearsalRows.some(
      (/** @type {{key: string|null, text: string}} */ entry) =>
        entry.key === 'no-reason' && entry.text === rehearsalNoReason,
    ),
    'the digest files that distinct sentence under its own row',
  );

  // The whole record, at the counts this milestone re-measured.
  const whole = copyOf(
    api.copyCheck(copyOf(record.surfaces), copyOf(shippedDigest)),
  );
  assert.equal(
    whole.state,
    'clean',
    `the record answers "${whole.state}" naming "${whole.unexplained[0]?.string ?? ''}"`,
  );
  assert.equal(
    whole.checked,
    213,
    `every sentence the record declares is compared, the shared one at all seven surfaces, and ${whole.checked} were`,
  );
  assert.equal(
    whole.checked,
    record.counts.declaredSentences + record.counts.inlineSentences,
    'the count the record states is the count the join compared',
  );
  assert.deepEqual(
    whole.unexplained,
    [],
    `the digest explains all ${whole.checked} sentences`,
  );
  console.log(
    `T004 surface: copy-check declares ${sentences.length} sentences and builds ${copyCheck.inline.length} labels; ` +
      `the digest holds ${shippedDigest.entries.length} rows for ${whole.checked} sentences, nine of them one text`,
  );
});

// The route record `research/raw/m048-surface.json` is T004's second half: the route, the loader key,
// the three states and the field of the answer each reads, so a reader can reach the pane without
// opening the browser. It is a new file with no suite of its own in the milestone's file list, so the
// pin lives here — every citation it makes is re-read, and the text each citation says its line holds
// must be on that line. A citation that slid off its line, or a name whose line moved, reddens here
// rather than in review.
const SURFACE_RECORD = 'research/raw/m048-surface.json';

/**
 * Every citation one record makes, wherever it sits and whatever it is called: an object carrying a
 * `file` and a 1-indexed `line` is a citation, and the walk names the path it sits at.
 * @param {any} value
 * @param {string} where
 * @returns {Generator<[string, Citation]>}
 */
function* citationsIn(value, where) {
  if (Array.isArray(value)) {
    for (const [index, item] of value.entries())
      yield* citationsIn(item, `${where}[${index}]`);
    return;
  }
  if (value === null || typeof value !== 'object') return;
  if (typeof value.file === 'string' && Number.isInteger(value.line)) {
    yield [where, value];
    return;
  }
  for (const [key, item] of Object.entries(value))
    yield* citationsIn(item, where === '' ? key : `${where}.${key}`);
}

test('T004 — the route record names the route, the loader key, the three states and what each reads', () => {
  const surfaceRecord = JSON.parse(
    readFileSync(join(ROOT, SURFACE_RECORD), 'utf8'),
  );
  assert.equal(
    surfaceRecord.schema,
    'm048-surface/v1',
    'the route record declares its own schema',
  );
  assert.match(
    String(surfaceRecord.head),
    /^[0-9a-f]{40}$/,
    'the route record names the one commit it was read at',
  );

  // The route and the loader key are the same name: the demo looks the key up by the name the
  // route's `data.surface` states, so a record whose two names differ describes a route that
  // reaches nothing.
  assert.equal(
    surfaceRecord.route.name,
    'copy-check',
    `the route the record names is "${surfaceRecord.route.name}"`,
  );
  assert.equal(
    surfaceRecord.loader.key,
    surfaceRecord.route.name,
    'the loader key is the name the route states in its data',
  );
  assert.match(
    surfaceRecord.loader.module,
    /^apps\/angular-ai-devtools\/src\/app\/panel-copy-check\.ts$/,
    `the loader key reaches ${surfaceRecord.loader.module}`,
  );

  // The three states the record names are the join's three, in the join's order, and each one names
  // the report field it reads — which is what makes the record a reading of the answer rather than a
  // list of words.
  const api = loadCopy();
  assert.deepEqual(
    surfaceRecord.states.map(
      (/** @type {{word: string}} */ state) => state.word,
    ),
    copyOf(api.STATES),
    'the states the route record names are the three the join publishes, in its order',
  );
  for (const state of surfaceRecord.states) {
    assert.ok(
      Array.isArray(state.reads) && state.reads.length > 0,
      `${state.word} names the field of the answer it reads`,
    );
    for (const one of state.reads)
      assert.equal(
        typeof one.field,
        'string',
        `${state.word}’s read names a field of the answer`,
      );
    assert.ok(
      state.sentenceAt.length > 0,
      `${state.word} cites the sentence the pane renders for it`,
    );
  }
  const read = surfaceRecord.states.flatMap(
    (/** @type {{reads: {field: string}[]}} */ state) =>
      state.reads.map((one) => one.field),
  );
  for (const field of ['state', 'checked', 'unexplained', 'reason'])
    assert.ok(
      read.includes(field),
      `the record names "${field}" among the fields its states read`,
    );

  // Every citation, re-read from the file it names.
  let citations = 0;
  for (const [where, citation] of citationsIn(surfaceRecord, '')) {
    const line = citedLine(citation, `${SURFACE_RECORD}:${where}`);
    assert.equal(
      line,
      citation.lineText.trim(),
      `${SURFACE_RECORD}:${where} quotes the line as "${citation.lineText.trim()}" and the file reads "${line}"`,
    );
    for (const key of ['holds', 'name'])
      if (typeof citation[key] === 'string')
        assert.ok(
          line.includes(citation[key]),
          `${SURFACE_RECORD}:${where} says the line holds "${citation[key]}" and the line reads "${line}"`,
        );
    citations += 1;
  }
  assert.ok(
    citations >= 40,
    `the route record cites ${citations} line(s), and every name in it carries one`,
  );
  console.log(
    `T004 route record: ${citations} citations re-read, ${surfaceRecord.states.length} states, ` +
      `loader key "${surfaceRecord.loader.key}", fields ${JSON.stringify([...new Set(read)])}`,
  );
});

// `research/raw/m049-surface.json` is the same half for M049's route, and it is pinned the same way:
// the route, the loader key, the two states and the field of the narration's answer each reads — plus
// the fifth field, `bounded`, which the four-field contract does not name. The join is evaluated in a
// bare `node:vm` context so the two state words the record lists are compared with the join's own
// exports rather than with two strings written here.
const STORY_SURFACE_RECORD = 'research/raw/m049-surface.json';
const STORY_JOIN = 'extension/interaction-story.js';

/** `extension/interaction-story.js` as it sits on disk, evaluated with nothing in the context. */
function loadStory() {
  const context = createContext({});
  runInContext(readFileSync(join(ROOT, STORY_JOIN), 'utf8'), context);
  const api = context.angularAiInteractionStory;
  assert.ok(api, `${STORY_JOIN} publishes angularAiInteractionStory`);
  assert.equal(
    typeof api.interactionStory,
    'function',
    `${STORY_JOIN} exports interactionStory`,
  );
  return api;
}

test('T004 — the interaction-story route record names the route, the loader key, the two states, what each reads and the fifth field', () => {
  const surfaceRecord = JSON.parse(
    readFileSync(join(ROOT, STORY_SURFACE_RECORD), 'utf8'),
  );
  assert.equal(
    surfaceRecord.schema,
    'm049-surface/v1',
    'the interaction-story route record declares its own schema',
  );
  assert.match(
    String(surfaceRecord.head),
    /^[0-9a-f]{40}$/,
    'the interaction-story route record names the one commit it was read at',
  );

  // The route and the loader key are the same name, and the key reaches this milestone's own module.
  assert.equal(
    surfaceRecord.route.name,
    'interaction-story',
    `the route the record names is "${surfaceRecord.route.name}"`,
  );
  assert.equal(
    surfaceRecord.loader.key,
    surfaceRecord.route.name,
    'the loader key is the name the route states in its data',
  );
  assert.match(
    surfaceRecord.loader.module,
    /^apps\/angular-ai-devtools\/src\/app\/panel-interaction-story\.ts$/,
    `the loader key reaches ${surfaceRecord.loader.module}`,
  );

  // The states the record names are the two the join publishes, in the join's order.
  const api = loadStory();
  assert.deepEqual(
    surfaceRecord.states.map(
      (/** @type {{word: string}} */ state) => state.word,
    ),
    [copyOf(api.STEPS), copyOf(api.CANNOT_TELL)],
    'the states the route record names are the two the join publishes, in its order',
  );
  for (const state of surfaceRecord.states) {
    assert.ok(
      Array.isArray(state.reads) && state.reads.length > 0,
      `${state.word} names the field of the answer it reads`,
    );
    for (const one of state.reads)
      assert.equal(
        typeof one.field,
        'string',
        `${state.word}’s read names a field of the answer`,
      );
    assert.ok(
      state.sentenceAt.length > 0,
      `${state.word} cites the sentence the pane renders for it`,
    );
  }
  const read = surfaceRecord.states.flatMap(
    (/** @type {{reads: {field: string}[]}} */ state) =>
      state.reads.map((one) => one.field),
  );
  for (const field of ['state', 'steps', 'cannotTell', 'reason', 'bounded'])
    assert.ok(
      read.includes(field),
      `the record names "${field}" among the fields its states read`,
    );

  // The answer is four contract fields beside a fifth, and the record states the fifth rather than
  // hiding it: `bounded` is the join's own `BOUNDED_STATEMENT`, handed over by the demo because a
  // panel surface may not import the join.
  assert.deepEqual(
    surfaceRecord.answer.fields.map(
      (/** @type {{field: string}} */ one) => one.field,
    ),
    ['state', 'steps', 'cannotTell', 'reason', 'bounded'],
    'the record carries the four contract fields and the fifth field beside them',
  );
  assert.deepEqual(
    copyOf(api.REASONS),
    surfaceRecord.reasonSet.members.map(
      (/** @type {{id: string}} */ member) => member.id,
    ),
    'the reasons the record names are the join’s closed set, in its order',
  );
  assert.equal(
    typeof api.BOUNDED_STATEMENT,
    'string',
    'the join publishes the statement the fifth field carries',
  );

  // Every citation, re-read from the file it names.
  let citations = 0;
  for (const [where, citation] of citationsIn(surfaceRecord, '')) {
    const line = citedLine(citation, `${STORY_SURFACE_RECORD}:${where}`);
    assert.equal(
      line,
      citation.lineText.trim(),
      `${STORY_SURFACE_RECORD}:${where} quotes the line as "${citation.lineText.trim()}" and the file reads "${line}"`,
    );
    for (const key of ['holds', 'name'])
      if (typeof citation[key] === 'string')
        assert.ok(
          line.includes(citation[key]),
          `${STORY_SURFACE_RECORD}:${where} says the line holds "${citation[key]}" and the line reads "${line}"`,
        );
    citations += 1;
  }
  assert.ok(
    citations >= 40,
    `the interaction-story route record cites ${citations} line(s), and every name in it carries one`,
  );
  console.log(
    `T004 interaction-story record: ${citations} citations re-read, ${surfaceRecord.states.length} states, ` +
      `loader key "${surfaceRecord.loader.key}", fields ${JSON.stringify([...new Set(read)])}`,
  );
});

// `research/raw/m050-surface.json` is the same half for M050's route, and it is pinned the same way:
// the route, the loader key, the three states and the field of the answer each reads — plus the fifth
// field, `refusals`, which the four-field contract does not name. The join is evaluated in a bare
// `node:vm` context so the three state words the record lists are compared with the join's own
// exports rather than with three strings written here.
const DEAD_SURFACE_RECORD = 'research/raw/m050-surface.json';
const DEAD_JOIN = 'extension/dead-click.js';

/** `extension/dead-click.js` as it sits on disk, evaluated with nothing in the context. */
function loadDeadClick() {
  const context = createContext({});
  runInContext(readFileSync(join(ROOT, DEAD_JOIN), 'utf8'), context);
  const api = context.angularAiDeadClick;
  assert.ok(api, `${DEAD_JOIN} publishes angularAiDeadClick`);
  assert.equal(
    typeof api.deadClick,
    'function',
    `${DEAD_JOIN} exports deadClick`,
  );
  return api;
}

test('T004 — the dead-click route record names the route, the loader key, the three states, what each reads and the fifth field', () => {
  const surfaceRecord = JSON.parse(
    readFileSync(join(ROOT, DEAD_SURFACE_RECORD), 'utf8'),
  );
  assert.equal(
    surfaceRecord.schema,
    'm050-surface/v1',
    'the dead-click route record declares its own schema',
  );
  assert.match(
    String(surfaceRecord.head),
    /^[0-9a-f]{40}$/,
    'the dead-click route record names the one commit it was read at',
  );

  // The route and the loader key are the same name, and the key reaches this milestone's own module.
  assert.equal(
    surfaceRecord.route.name,
    'dead-click',
    `the route the record names is "${surfaceRecord.route.name}"`,
  );
  assert.equal(
    surfaceRecord.loader.key,
    surfaceRecord.route.name,
    'the loader key is the name the route states in its data',
  );
  assert.match(
    surfaceRecord.loader.module,
    /^apps\/angular-ai-devtools\/src\/app\/panel-dead-click\.ts$/,
    `the loader key reaches ${surfaceRecord.loader.module}`,
  );

  // The states the record names are the three the join publishes, in the join's order.
  const api = loadDeadClick();
  assert.deepEqual(
    surfaceRecord.states.map(
      (/** @type {{word: string}} */ state) => state.word,
    ),
    [copyOf(api.FINDINGS), copyOf(api.CLEAN), copyOf(api.CANNOT_TELL)],
    'the states the route record names are the three the join publishes, in its order',
  );
  for (const state of surfaceRecord.states) {
    assert.ok(
      Array.isArray(state.reads) && state.reads.length > 0,
      `${state.word} names the field of the answer it reads`,
    );
    for (const one of state.reads)
      assert.equal(
        typeof one.field,
        'string',
        `${state.word}’s read names a field of the answer`,
      );
    assert.ok(
      state.sentenceAt.length > 0,
      `${state.word} cites the sentence the pane renders for it`,
    );
  }
  const read = surfaceRecord.states.flatMap(
    (/** @type {{reads: {field: string}[]}} */ state) =>
      state.reads.map((one) => one.field),
  );
  for (const field of ['state', 'findings', 'considered', 'reason', 'refusals'])
    assert.ok(
      read.includes(field),
      `the record names "${field}" among the fields its states read`,
    );

  // The answer is four contract fields beside a fifth, and the record states the fifth rather than
  // hiding it: `refusals` is the join's own `REFUSALS`, handed over by the demo because a panel
  // surface may not import the join.
  assert.deepEqual(
    surfaceRecord.answer.fields.map(
      (/** @type {{field: string}} */ one) => one.field,
    ),
    ['state', 'findings', 'considered', 'reason', 'refusals'],
    'the record carries the four contract fields and the fifth field beside them',
  );
  assert.deepEqual(
    copyOf(api.REASONS),
    surfaceRecord.reasonSet.members.map(
      (/** @type {{id: string}} */ member) => member.id,
    ),
    'the reasons the record names are the join’s closed set, in its order',
  );
  assert.deepEqual(
    copyOf(api.REFUSALS).map(
      (/** @type {{chain: string}} */ refusal) => refusal.chain,
    ),
    surfaceRecord.refusals.members.map(
      (/** @type {{chain: string}} */ member) => member.chain,
    ),
    'the refused chains the record names are the join’s own, in its order',
  );

  // Every citation, re-read from the file it names.
  let citations = 0;
  for (const [where, citation] of citationsIn(surfaceRecord, '')) {
    const line = citedLine(citation, `${DEAD_SURFACE_RECORD}:${where}`);
    assert.equal(
      line,
      citation.lineText.trim(),
      `${DEAD_SURFACE_RECORD}:${where} quotes the line as "${citation.lineText.trim()}" and the file reads "${line}"`,
    );
    for (const key of ['holds', 'name'])
      if (typeof citation[key] === 'string')
        assert.ok(
          line.includes(citation[key]),
          `${DEAD_SURFACE_RECORD}:${where} says the line holds "${citation[key]}" and the line reads "${line}"`,
        );
    citations += 1;
  }
  assert.ok(
    citations >= 40,
    `the dead-click route record cites ${citations} line(s), and every name in it carries one`,
  );
  console.log(
    `T004 dead-click record: ${citations} citations re-read, ${surfaceRecord.states.length} states, ` +
      `loader key "${surfaceRecord.loader.key}", fields ${JSON.stringify([...new Set(read)])}`,
  );
});
