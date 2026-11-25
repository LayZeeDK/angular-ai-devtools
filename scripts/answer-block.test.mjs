// M070 T002 — one answer block, proved against the record it must render and the copies it refuses.
//
// `research/raw/m070-answer-blocks.json` (T001) is the record the shared block serves: nine answer
// sites, six surfaces, two markups. This suite reads it — it is read-only here — and proves three
// things without a DOM and without a browser:
//
//   the record      every one of the nine recorded markups is what `answerBlock` renders from the
//                   text the record measured inside that paragraph and the class that site claims,
//                   byte for byte, once the one attribute Angular adds at render time
//                   (`_ngcontent-…`) is stripped;
//   the absence     an empty or nullish answer renders no paragraph at all, which is what the record
//                   measured in a pristine mount of all six surfaces;
//   one definition  the paragraph is constructed in `answer-block.ts` and nowhere else under
//                   `apps/angular-ai-devtools/src/app/`, above the nine local copies T003 removes.
//
// The last one is scoped deliberately. At this head six component templates still hold their own
// `data-testid="ai-answer"` literal, because T003 is the task that moves them, so an assertion that
// no other file names it would be red before the move and would prove nothing. The pin is a ceiling
// per file instead: a count that falls is T003 landing, a count that rises is a copy added beside a
// surface's own, and a file that never carried one appearing is a second definition. Which files
// still carry a local literal is named in the failure message and in this suite's output.
//
// Every mutant is a candidate held by the same guard the real module is held by, so what reddens is
// the guard rather than a comparison written for the mutant, and each mutant test asserts that the
// message names the field or the surface at fault: the class passthrough, the empty paragraph, a
// copy put back into one surface, and a picker or a chain the block would have to own to render one.
//
// It writes nothing: `node --test scripts/answer-block.test.mjs`
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join, sep } from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';

import {
  ANSWER_TESTID,
  answerBlock,
} from '../apps/angular-ai-devtools/src/app/answer-block.ts';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');

/** The record this block serves, and the two paths the one-definition pin is about. */
const RECORD_REL = 'research/raw/m070-answer-blocks.json';
const APP_DIR_REL = 'apps/angular-ai-devtools/src/app';
const DEFINITION_FILE = 'answer-block.ts';
const DEFINITION_REL = `${APP_DIR_REL}/${DEFINITION_FILE}`;

/**
 * The six surfaces the record covers, in the order it lists them: the name it gives each one and the
 * component file that renders it. A surface's own picker and chain are derived from these files.
 */
const SURFACE_FILES = [
  ['n1-update-cause', 'n1-update-cause.component.ts'],
  ['n2-signal-provenance', 'n2-signal-provenance.component.ts'],
  ['n3-di-doctor', 'n3-di-doctor.component.ts'],
  ['error-explainer', 'error-explainer.component.ts'],
  ['interop', 'interop.component.ts'],
  ['stale-view', 'stale-view.component.ts'],
];

/**
 * The answer paragraphs each surface still constructs at this head, as a ceiling rather than an
 * equality: T003 moves all nine onto `answer-block.ts`, so a count that falls is the move landing
 * and a count that rises is a second definition. Measured at M070 T002's head — the nine the record
 * counts, n1 three, n2 two and the other four one each.
 */
const LOCAL_LITERALS_AT_THIS_HEAD = new Map([
  ['n1-update-cause.component.ts', 3],
  ['n2-signal-provenance.component.ts', 2],
  ['n3-di-doctor.component.ts', 1],
  ['error-explainer.component.ts', 1],
  ['interop.component.ts', 1],
  ['stale-view.component.ts', 1],
]);

/** The nine sites and six surfaces this head renders, so a tenth paragraph is not a re-derivation. */
const SITES_AT_THIS_HEAD = 9;
const SURFACES_AT_THIS_HEAD = 6;

/**
 * What constructs the paragraph: a `<p …>` opening tag carrying the answer test id, spelled as the
 * record's literal in either quote style or as the constant the shared block routes it through. The
 * tag is required, so a selector, a doc mention or a string comparison that names the id is not a
 * definition — `explainer-answer-record.spec.ts` carries three such mentions and constructs none.
 *
 * The opening tag is read on the line that writes it. Every paragraph the record measured writes
 * `<p …>` on one line, and so does every local copy this head carries and every copy this suite's
 * mutants write, so the bound costs no case and keeps a stray `<p ` inside a string from running on
 * into a later line's mention.
 */
const PARAGRAPH_CONSTRUCTIONS = [
  /<p\b[^>\n]*data-testid="ai-answer"/g,
  /<p\b[^>\n]*data-testid='ai-answer'/g,
  /<p\b[^>\n]*\$\{ANSWER_TESTID\}/g,
];

/**
 * The markup a surface owns and the block must not: a component picker on n1, n2 and n3, a chain on
 * n1 and n2. The owner of each is derived from the six surface files rather than written here, so a
 * mutant's message names a surface this head really renders that way.
 */
const SHELL_MARKERS = [
  { marker: '<select', what: 'picker' },
  { marker: 'class="picker"', what: 'picker' },
  { marker: 'data-testid="component-picker"', what: 'picker' },
  { marker: 'class="chain"', what: 'chain' },
  { marker: 'data-testid="chain"', what: 'chain' },
];
const OWNER_MARKERS = { picker: 'class="picker"', chain: 'class="chain"' };

/** The one attribute Angular's emulated encapsulation adds at render time, and the only strip here. */
const ANGULAR_CONTENT_ATTRIBUTE = '\\s_ngcontent-[^=\\s]+=""';

/** A fixed map of the entities the block writes, in the order it must unescape them. */
const ENTITIES = { '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"' };

// ------------------------------------------------------------------ helpers ----

/** @param {string} rel @returns {string} */
function at(rel) {
  return join(ROOT, ...rel.split('/'));
}

/** @param {string} rel @returns {string} */
function readText(rel) {
  return readFileSync(at(rel), 'utf8');
}

/** @param {string} message @returns {never} */
function fail(message) {
  assert.fail(message);
}

/**
 * A file's code with its comments removed, because a construction is code: this module's own header
 * quotes both shapes and the record's spec names the literal in prose, and neither is a definition.
 * Only whole-line `//` comments and block comments are stripped, so a line of code that happens to
 * contain `//` inside a string is left exactly as it is.
 * @param {string} source @returns {string}
 */
function codeOf(source) {
  return source
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .split('\n')
    .filter((line) => !/^\s*\/\//.test(line))
    .join('\n');
}

/**
 * How many answer paragraphs a file constructs, counted in its code rather than in its prose.
 * @param {string} source @returns {number}
 */
function paragraphCount(source) {
  const code = codeOf(source);
  let total = 0;
  for (const marker of PARAGRAPH_CONSTRUCTIONS) {
    total += (code.match(new RegExp(marker.source, 'g')) ?? []).length;
  }
  return total;
}

/** Every `.ts` file under `src/app`, keyed by its path relative to that directory. */
function appSources() {
  const dir = at(APP_DIR_REL);
  const sources = new Map();
  for (const name of readdirSync(dir, { recursive: true })) {
    const file = String(name).split(sep).join('/');
    if (!file.endsWith('.ts')) continue;
    sources.set(file, readFileSync(join(dir, ...file.split('/')), 'utf8'));
  }
  return sources;
}

/** @param {string} markup @returns {string | null} */
function openingTag(markup) {
  const match = /^<p\b[^>]*>/.exec(markup);
  return match === null ? null : match[0];
}

/** @param {string} tag @param {string} name @returns {string | null} */
function attribute(tag, name) {
  const match = new RegExp(`\\s${name}="([^"]*)"`).exec(tag);
  return match === null ? null : match[1];
}

/** @param {string} tag @returns {string[]} */
function attributeNames(tag) {
  return [...tag.slice(2).matchAll(/([a-zA-Z][a-zA-Z-]*)="/g)].map(
    (match) => match[1],
  );
}

/** @param {string} text @returns {string} */
function unescapeHtml(text) {
  return text.replace(/&(?:amp|lt|gt|quot);/g, (match) => ENTITIES[match]);
}

/** The text one rendered paragraph carries, unescaped back to what a caller passed. */
function paragraphText(markup) {
  const open = markup.indexOf('>');
  return unescapeHtml(markup.slice(open + 1, markup.length - '</p>'.length));
}

/** The markup without the one attribute Angular adds at render time. */
function stripAngularContent(markup) {
  return markup.replace(new RegExp(ANGULAR_CONTENT_ATTRIBUTE, 'g'), '');
}

/** How many Angular content attributes a recorded markup carries. */
function countAngularContent(markup) {
  return (markup.match(new RegExp(ANGULAR_CONTENT_ATTRIBUTE, 'g')) ?? [])
    .length;
}

/**
 * The paragraph a candidate rendered, held against the shape it claims: the test id the record
 * names, the class it was handed (or no class attribute at all), no third attribute, and the text it
 * was given. Every failure names the field at fault.
 * @param {unknown} markup @param {{ where: string, value: string, className?: string }} expected
 */
function pinParagraph(markup, expected) {
  const where = expected.where;
  if (typeof markup !== 'string') {
    fail(`${where}: markup is not a string, it is ${typeof markup}`);
  }
  const tag = openingTag(markup);
  if (tag === null || !markup.endsWith('</p>')) {
    fail(
      `${where}: markup is not one whole paragraph: ${JSON.stringify(markup)}`,
    );
  }
  if (attribute(tag, 'data-testid') !== ANSWER_TESTID) {
    fail(
      `${where}: data-testid is ${JSON.stringify(attribute(tag, 'data-testid'))}, and every answer paragraph keeps data-testid="${ANSWER_TESTID}", the id the record names for all nine sites`,
    );
  }
  const wanted = expected.className === undefined ? null : expected.className;
  if (attribute(tag, 'class') !== wanted) {
    fail(
      `${where}: className ${JSON.stringify(wanted)} was not passed through — the markup carries ${JSON.stringify(attribute(tag, 'class'))}, and a class the caller names is the one property the record pins byte for byte`,
    );
  }
  const expectedAttributes =
    wanted === null ? ['data-testid'] : ['data-testid', 'class'];
  const carried = attributeNames(tag);
  if (carried.join(',') !== expectedAttributes.join(',')) {
    fail(
      `${where}: the opening tag carries ${carried.join(', ')}, and the ${wanted === null ? 'unclassed' : 'classed'} shape carries exactly ${expectedAttributes.join(' and ')} — a third attribute is a shape the record does not hold`,
    );
  }
  const text = paragraphText(markup);
  if (text !== expected.value) {
    fail(
      `${where}: the paragraph renders the text ${JSON.stringify(text)}, and the value it was given is ${JSON.stringify(expected.value)}`,
    );
  }
  return true;
}

/**
 * The absence a candidate rendered for an answer that is not there: the empty string, never an empty
 * paragraph.
 * @param {unknown} markup @param {string} where
 */
function pinAbsent(markup, where) {
  if (markup !== '') {
    fail(
      `${where}: an empty or nullish answer rendered ${JSON.stringify(markup)}, and it must render nothing at all — no paragraph rather than an empty one`,
    );
  }
  return true;
}

/**
 * The block carries no picker and no chain: each surface owns its own, so a marker found here names
 * every surface whose own markup it would replace.
 * @param {string} source @param {string} where
 */
function pinCarriesNoShell(source, where) {
  for (const { marker, what } of SHELL_MARKERS) {
    if (!source.includes(marker)) continue;
    const owners = surfacesOwning(what);
    fail(
      `${where} carries ${what} markup (${marker}), and ${owners.join(', ')} own their own ${what} — a block that rendered one would replace the ${what} of ${owners[0]}, which is the shell this milestone refuses`,
    );
  }
  return true;
}

/** The surfaces of this head whose own template carries the given shell markup. */
function surfacesOwning(what) {
  const marker = OWNER_MARKERS[what];
  return SURFACE_FILES.filter(([, file]) =>
    readText(`${APP_DIR_REL}/${file}`).includes(marker),
  ).map(([name]) => name);
}

/**
 * One definition: `answer-block.ts` constructs the paragraph exactly once, every other module under
 * `src/app` stays at or below the copies this head already carries, and a file that carries one it
 * did not carry before is a second definition named with the file that already defines it.
 * @param {Map<string, string>} sources
 */
function pinOneDefinition(sources) {
  const definition = sources.get(DEFINITION_FILE);
  if (definition === undefined) {
    fail(`${DEFINITION_REL} is missing — the block has no definition at all`);
  }
  const definitionCount = paragraphCount(definition);
  if (definitionCount !== 1) {
    fail(
      `${DEFINITION_REL} constructs ${String(definitionCount)} answer paragraphs, and the block is declared there exactly once`,
    );
  }

  const holders = [];
  let total = 0;
  for (const [file, source] of sources) {
    if (file === DEFINITION_FILE) continue;
    const count = paragraphCount(source);
    if (count === 0) continue;
    total += count;
    holders.push(file);
  }

  for (const [file, source] of sources) {
    if (file === DEFINITION_FILE) continue;
    const count = paragraphCount(source);
    const ceiling = LOCAL_LITERALS_AT_THIS_HEAD.get(file) ?? 0;
    if (count <= ceiling) continue;
    const surface = SURFACE_FILES.find(([, name]) => name === file);
    const which =
      surface === undefined
        ? `${file} carries none at this head`
        : `${surface[0]} (${file}) already carries ${String(ceiling)}`;
    const others = [...LOCAL_LITERALS_AT_THIS_HEAD]
      .filter(
        ([name]) =>
          name !== file && paragraphCount(sources.get(name) ?? '') > 0,
      )
      .map(([name, sites]) => `${name} (${String(sites)})`);
    const stillCarried =
      others.length === 0
        ? 'no local literal remains'
        : `the local literals are still carried by ${others.join(', ')}`;
    fail(
      `defect: ${file} constructs ${String(count)} answer paragraph(s) and ${which}, so this is a second definition — ${DEFINITION_REL} already defines the one block, the module that declares ANSWER_TESTID. At this head ${stillCarried}, and a copy added beside them is the second definition this suite refuses`,
    );
  }

  if (total > SITES_AT_THIS_HEAD || holders.length > SURFACES_AT_THIS_HEAD) {
    fail(
      `defect: ${String(total)} answer paragraph(s) across ${String(holders.length)} surface file(s), and this head renders ${String(SITES_AT_THIS_HEAD)} sites across ${String(SURFACES_AT_THIS_HEAD)} surfaces — a tenth is a second definition`,
    );
  }
  return { definitionCount, holders, total };
}

/** The record T001 took: the specification of what the block must render. */
function record() {
  return JSON.parse(readText(RECORD_REL));
}

/** The number of sites whose recorded paragraph text differs from the answer all nine were driven with. */
function paddedSites(candidate) {
  return candidate.sites.filter(
    (site) => paragraphText(site.answer.markup) !== candidate.drive.answer,
  );
}

/** A failure the given call raised, so a mutant can be asserted on its message. */
function caught(fn, what) {
  try {
    fn();
  } catch (error) {
    return error;
  }
  return fail(
    `${what} did not redden, and a guard that cannot redden proves nothing`,
  );
}

/** The mutant AC1 names: a copy of the block that forgets the class it was handed. */
function answerBlockWithoutClass(value) {
  const text = String(value ?? '');
  if (text === '') return '';
  return `<p data-testid="${ANSWER_TESTID}">${text}</p>`;
}

/** The mutant AC1 names: a copy that renders an empty paragraph where there is no answer. */
function answerBlockWithEmptyParagraph(value, className) {
  if (String(value ?? '') === '') {
    return `<p data-testid="${ANSWER_TESTID}"></p>`;
  }
  return answerBlock(value, className);
}

// -------------------------------------------------------------------- tests ----

describe('the block the record specifies', () => {
  it('renders every one of the nine recorded markups byte for byte', () => {
    const candidate = record();
    for (const site of candidate.sites) {
      const recorded = site.answer.markup;
      assert.equal(
        countAngularContent(recorded),
        1,
        `${site.site}: the recorded markup carries one Angular content attribute, and stripping anything but that one attribute would hide the shape this pin compares`,
      );
      const value = paragraphText(recorded);
      const rendered = answerBlock(value, site.answer.class ?? undefined);
      assert.equal(
        rendered,
        stripAngularContent(recorded),
        `${site.site}: the block renders ${rendered} and the record measured ${stripAngularContent(recorded)}`,
      );
    }
    console.log(
      `${RECORD_REL}: ${String(candidate.sites.length)} site(s) re-rendered, byte for byte, from the text each recorded paragraph carried`,
    );
  });

  it('carries the two shapes the record holds, and no third', () => {
    const candidate = record();
    const classed = candidate.sites.filter(
      (site) => site.answer.class !== null,
    );
    const unclassed = candidate.sites.filter(
      (site) => site.answer.class === null,
    );
    assert.equal(
      classed.length,
      candidate.counts.classedSites,
      'the classed sites are the ones the record counts',
    );
    assert.equal(
      unclassed.length,
      candidate.counts.unclassedSites,
      'the unclassed sites are the ones the record counts',
    );
    const shapes = new Set(
      candidate.sites.map((site) =>
        site.answer.class === null
          ? '(unclassed)'
          : `class="${site.answer.class}"`,
      ),
    );
    assert.equal(
      shapes.size,
      2,
      `the record holds ${String(shapes.size)} opening-tag shapes: ${[...shapes].join(', ')} — the block renders the classed paragraph and the unclassed one`,
    );
    for (const site of candidate.sites) {
      assert.ok(
        pinParagraph(
          answerBlock(
            paragraphText(site.answer.markup),
            site.answer.class ?? undefined,
          ),
          {
            where: `sites[${site.site}]`,
            value: paragraphText(site.answer.markup),
            className: site.answer.class ?? undefined,
          },
        ),
        `${site.site} is one of the two shapes the record holds`,
      );
    }
    console.log(
      `classed: ${String(classed.length)} (${[...new Set(classed.map((site) => site.surface))].join(', ')}); unclassed: ${String(unclassed.length)} (${[...new Set(unclassed.map((site) => site.surface))].join(', ')})`,
    );
  });

  it('adds no whitespace of its own, and names the four recorded paragraphs that carry it', () => {
    const candidate = record();
    const padded = paddedSites(candidate);
    for (const site of padded) {
      assert.equal(
        paragraphText(site.answer.markup).trim(),
        candidate.drive.answer,
        `${site.site}: the padding around the recorded answer is one space either side, so it is the site's layout rather than another answer`,
      );
    }
    assert.equal(
      padded.length,
      4,
      `the record pads ${String(padded.length)} of its nine paragraphs: ${padded.map((site) => site.site).join(', ')} — n1 twice and n2 twice, the four sites whose paragraph is one line per interpolation`,
    );
    const classedAndUnpadded = candidate.sites.filter(
      (site) =>
        site.answer.class !== null &&
        paragraphText(site.answer.markup) === candidate.drive.answer,
    );
    assert.equal(
      classedAndUnpadded.length,
      1,
      'exactly one classed site is recorded unpadded, which is how the record shows the whitespace is the surface layout and not the shape',
    );
    for (const site of candidate.sites) {
      assert.equal(
        paragraphText(
          answerBlock(candidate.drive.answer, site.answer.class ?? undefined),
        ),
        candidate.drive.answer,
        `${site.site}: the block adds no whitespace of its own, so the text it renders is the value it was handed`,
      );
    }
    console.log(
      `padding is the site's, not the shape's: ${padded.map((site) => site.site).join(', ')} | classed and unpadded: ${classedAndUnpadded.map((site) => site.site).join(', ')}`,
    );
  });

  it('escapes an answer as text, as the interpolation it replaces did', () => {
    const hostile = '<b>a & b</b>';
    const markup = answerBlock(hostile, 'ai-answer');
    assert.equal(
      markup.includes('<b>'),
      false,
      `an answer carrying markup characters rendered as markup: ${markup} — every site this replaces interpolates the answer, and interpolation renders it as text`,
    );
    assert.ok(
      markup.includes('&lt;b&gt;a &amp; b&lt;/b&gt;'),
      `the answer was not escaped as text: ${markup}`,
    );
    assert.equal(
      paragraphText(markup),
      hostile,
      'the escaped paragraph still reads as the answer that was passed',
    );
  });

  it('renders nothing at all for an empty or nullish answer', () => {
    for (const value of ['', undefined, null]) {
      assert.ok(
        pinAbsent(answerBlock(value), `answerBlock(${JSON.stringify(value)})`),
        `${JSON.stringify(value)} renders no paragraph`,
      );
    }
  });
});

describe('the mutants each naming their own field', () => {
  it('reddens naming className when a copy drops the class passthrough', () => {
    const error = caught(
      () =>
        pinParagraph(answerBlockWithoutClass('The answer.', 'ai-answer'), {
          where: 'the class-dropping copy',
          value: 'The answer.',
          className: 'ai-answer',
        }),
      'the class-dropping copy',
    );
    assert.match(
      error.message,
      /className/,
      `the class mutant's message must name the field it dropped: ${error.message}`,
    );
    assert.match(error.message, /ai-answer/);
    console.log(`class mutant: ${error.message.split('\n')[0]}`);
  });

  it('reddens naming the empty value when a copy renders an empty paragraph', () => {
    const error = caught(
      () =>
        pinAbsent(
          answerBlockWithEmptyParagraph('', 'ai-answer'),
          'the empty-paragraph copy',
        ),
      'the empty-paragraph copy',
    );
    assert.match(
      error.message,
      /empty or nullish answer/,
      `the empty-value mutant's message must name the value it was given: ${error.message}`,
    );
    assert.match(error.message, /nothing at all/);
    console.log(`empty-value mutant: ${error.message.split('\n')[0]}`);
  });
});

describe('the one definition', () => {
  it('constructs the paragraph in answer-block.ts, above the copies this head still carries', () => {
    const sources = appSources();
    const definition = sources.get(DEFINITION_FILE);
    assert.ok(
      definition !== undefined,
      `${DEFINITION_REL} must be the module the block is declared in`,
    );
    const tags = codeOf(definition).match(/<p\b[^>]*>/g) ?? [];
    assert.equal(
      tags.length,
      1,
      `${DEFINITION_REL} constructs ${String(tags.length)} paragraph(s), and the one block is one paragraph`,
    );
    assert.ok(
      tags[0].includes(`data-testid="\${ANSWER_TESTID}"`),
      `${DEFINITION_REL} constructs ${tags[0]}, and the paragraph's data-testid is routed through ANSWER_TESTID rather than retyped`,
    );
    const pinned = pinOneDefinition(appSources());
    assert.equal(pinned.definitionCount, 1);
    assert.ok(
      pinned.total <= SITES_AT_THIS_HEAD,
      `${String(pinned.total)} answer paragraph(s) at this head, and the record counts ${String(SITES_AT_THIS_HEAD)}`,
    );
    console.log(
      `one definition in ${DEFINITION_REL}; ${pinned.holders.length === 0 ? 'no local literal remains' : `T003 has yet to move these: ${pinned.holders.join(', ')}`}`,
    );
  });

  it('reddens naming the surface and the definition when a copy is put back into one surface', () => {
    const sources = appSources();
    const target = 'stale-view.component.ts';
    const mutant = new Map(sources);
    mutant.set(
      target,
      `${sources.get(target)}\n        <p data-testid="ai-answer">{{ svc.answer() }}</p>\n`,
    );
    const error = caught(
      () => pinOneDefinition(mutant),
      `the copy put back into ${target}`,
    );
    assert.match(
      error.message,
      /stale-view\.component\.ts/,
      `the copy mutant's message must name the surface it was added to: ${error.message}`,
    );
    assert.match(
      error.message,
      /answer-block\.ts already defines the one block/,
      `the copy mutant's message must name the file that already defines the block: ${error.message}`,
    );
    assert.match(
      error.message,
      /n1-update-cause\.component\.ts \(3\)/,
      `the copy mutant's message must say which files still carry a local literal: ${error.message}`,
    );
    console.log(`second-definition mutant: ${error.message.split('\n')[0]}`);
  });

  it('reddens naming a file that carried none when a copy is added there', () => {
    const sources = appSources();
    const target = 'app.ts';
    const mutant = new Map(sources);
    mutant.set(
      target,
      `${sources.get(target)}\n    <p data-testid="ai-answer">{{ answer() }}</p>\n`,
    );
    const error = caught(
      () => pinOneDefinition(mutant),
      `the copy added to ${target}`,
    );
    assert.match(error.message, /app\.ts/);
    assert.match(error.message, /already defines the one block/);
    console.log(`new-file mutant: ${error.message.split('\n')[0]}`);
  });

  it('carries no picker and no chain, and names the surfaces that own them', () => {
    pinCarriesNoShell(readText(DEFINITION_REL), DEFINITION_REL);
    assert.deepEqual(
      surfacesOwning('picker'),
      ['n1-update-cause', 'n2-signal-provenance', 'n3-di-doctor'],
      'the pickers this head renders are n1, n2 and n3 — derived from their own templates',
    );
    assert.deepEqual(
      surfacesOwning('chain'),
      ['n1-update-cause', 'n2-signal-provenance'],
      'the chains this head renders are n1 and n2 — derived from their own templates',
    );
    console.log(
      `no picker and no chain in ${DEFINITION_REL}; pickers: ${surfacesOwning('picker').join(', ')}; chains: ${surfacesOwning('chain').join(', ')}`,
    );
  });

  it('reddens naming the surface whose own picker it would replace', () => {
    const error = caught(
      () =>
        pinCarriesNoShell(
          `${readText(DEFINITION_REL)}\n<select data-testid="component-picker"></select>`,
          'the picker-carrying copy',
        ),
      'the picker-carrying copy',
    );
    assert.match(
      error.message,
      /n1-update-cause/,
      `the picker mutant's message must name a surface whose own picker it would replace: ${error.message}`,
    );
    assert.match(error.message, /picker/);
    console.log(`picker mutant: ${error.message.split('\n')[0]}`);
  });

  it('reddens naming the surface whose own chain it would replace', () => {
    const error = caught(
      () =>
        pinCarriesNoShell(
          `${readText(DEFINITION_REL)}\n<div class="chain" data-testid="chain"></div>`,
          'the chain-carrying copy',
        ),
      'the chain-carrying copy',
    );
    assert.match(
      error.message,
      /n1-update-cause/,
      `the chain mutant's message must name a surface whose own chain it would replace: ${error.message}`,
    );
    assert.match(error.message, /chain/);
    console.log(`chain mutant: ${error.message.split('\n')[0]}`);
  });
});
