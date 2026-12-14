// M070 T006 — one answer block, now compiled: the paragraph is constructed once, in
// `answer-block.component.ts`, and nowhere else in the tree.
//
// `research/raw/m070-answer-blocks.json` (T001) is the record the shared block serves: nine answer
// sites, six surfaces, two markups. T002 landed the block as `answerBlock(value, className)`, a
// function returning an HTML string; T006 replaces it with a standalone component, because an HTML
// string can only be rendered through `[innerHTML]`, which loses `data-testid` to Angular's
// sanitizer and the compiler's content attribute with it. This suite is retargeted with it, and
// `answer-block.ts` is deleted rather than left beside the component: a second definition of the
// paragraph is exactly what SC3 forbids, and the one-definition scan below would otherwise pass
// against a file nobody renders.
//
// What is left to prove here, from source alone — the rendering itself is proved by
// `answer-block.component.spec.ts`, which mounts the component and reads the DOM:
//
//   the contract    the selector, the two inputs, the `:host { display: contents; }` rule and the
//                   exact paragraph markup are the interface every answer site is moved onto;
//   the absence     the paragraph sits inside an `@if (value())` guard, so an empty answer renders
//                   no paragraph at all — the shape the spec reads from the DOM is pinned here,
//                   where a mutant can redden on it;
//   one definition  the paragraph is constructed in `answer-block.component.ts` and nowhere else
//                   under `apps/angular-ai-devtools/src/app/`, where the nine local copies once
//                   stood and T003 removed them, and `answer-block.ts` is gone;
//   no shell        the block carries no picker and no chain, which stay with the six surfaces.
//
// The one-definition pin was scoped deliberately while the copies stood: at M070 T002's head six
// component templates still held their own `data-testid="ai-answer"` literal, because T003 is the
// task that moves them, so an assertion that no other file names it would have been red before the
// move and would have proved nothing. It is a ceiling per file instead: a count that falls is T003
// landing, a count that rises is a copy added beside a surface's own, and a file that never carried
// one appearing is a second definition. T003 landed, so all six ceilings now stand at zero and any
// local paragraph reddens naming the surface it was written into; the ceiling is kept rather than
// replaced by a plain zero-scan, because it is what says which surface the copy belongs to.
//
// Every mutant is a candidate held by the same guard the real file is held by, so what reddens is
// the guard rather than a comparison written for the mutant, and each mutant asserts that its
// message names the file, the surface, the rule or the value at fault.
//
// It writes nothing: `node --test scripts/answer-block.test.mjs`
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join, sep } from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');

/** The record this block serves, and the paths the one-definition pin is about. */
const RECORD_REL = 'research/raw/m070-answer-blocks.json';
const APP_DIR_REL = 'apps/angular-ai-devtools/src/app';
const DEFINITION_FILE = 'answer-block.component.ts';
const DEFINITION_REL = `${APP_DIR_REL}/${DEFINITION_FILE}`;
const DELETED_FILE = 'answer-block.ts';
const DELETED_REL = `${APP_DIR_REL}/${DELETED_FILE}`;

/** The `data-testid` every answer paragraph answers to, as the record names it for all nine sites. */
const ANSWER_TESTID = 'ai-answer';

/**
 * The paragraph the interface contract pins byte for byte: the class the site passes, the test id,
 * and the value interpolated as text. Every answer site this milestone moves is written against it.
 */
const PARAGRAPH_TEMPLATE =
  '<p [class]="className()" data-testid="ai-answer">{{ value() }}</p>';

/**
 * The interface the component must carry, named so a message says which part of it is missing. It is
 * the block's whole public shape: the selector a site writes, the two inputs it supplies, and the
 * `display: contents` host rule that keeps the compiled host from adding a box the sites never had.
 */
const INTERFACE = [
  ['selector', "selector: 'app-answer'"],
  ['required value input', 'readonly value = input.required<string>();'],
  ['className input', "readonly className = input<string>('');"],
  ['host rule that adds no box', "':host { display: contents; }'"],
];

/**
 * The six surfaces the record covers, in the order it lists them: the name it gives each one and the
 * component file that renders it. A surface's own picker and chain are derived from these files, and
 * every message that refuses a copy names the surface it was found in.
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
 * equality: T003 moved all nine onto the component, so every ceiling stands at zero and a count that
 * rises is a second definition. At M070 T002's head the nine were n1 three, n2 two and the other
 * four one each, and the ceilings stood there; each was lowered to zero as its surface moved, so a
 * local paragraph put back into any one of the six reddens naming that surface.
 */
const LOCAL_LITERALS_AT_THIS_HEAD = new Map([
  ['n1-update-cause.component.ts', 0],
  ['n2-signal-provenance.component.ts', 0],
  ['n3-di-doctor.component.ts', 0],
  ['error-explainer.component.ts', 0],
  ['interop.component.ts', 0],
  ['stale-view.component.ts', 0],
]);

/** The nine sites and six surfaces this head renders, so a tenth paragraph is not a re-derivation. */
const SITES_AT_THIS_HEAD = 9;
const SURFACES_AT_THIS_HEAD = 6;

/**
 * What constructs the paragraph: a `<p …>` opening tag carrying the answer test id, spelled as the
 * record's literal in either quote style. The tag is required, so a selector, a doc mention or a
 * string comparison that names the id is not a definition — `explainer-answer-record.spec.ts` and
 * `answer-block.component.spec.ts` each carry such mentions and construct none.
 *
 * The opening tag is read on the line that writes it. Every paragraph the record measured writes
 * `<p …>` on one line, and so does every local copy this head carries, the compiled component's own
 * template and every copy this suite's mutants write, so the bound costs no case and keeps a stray
 * `<p ` inside a string from running on into a later line's mention.
 */
const PARAGRAPH_CONSTRUCTIONS = [
  /<p\b[^>\n]*data-testid="ai-answer"/g,
  /<p\b[^>\n]*data-testid='ai-answer'/g,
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

/** @param {string} text @returns {string} */
function collapseWhitespace(text) {
  return text.replace(/\s+/g, ' ').trim();
}

/**
 * A file's code with its comments removed, because a construction is code: this suite's own header
 * quotes both shapes and the component's header names the paragraph in prose, and neither is a
 * definition. Only whole-line `//` comments and block comments are stripped, so a line of code that
 * happens to contain `//` inside a string is left exactly as it is.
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

/** The first answer paragraph a code constructs, or `null` when it constructs none. */
function firstParagraph(code) {
  let found = null;
  for (const marker of PARAGRAPH_CONSTRUCTIONS) {
    const match = new RegExp(marker.source).exec(code);
    if (match === null) continue;
    if (found === null || match.index < found.index) {
      found = { index: match.index, text: match[0] };
    }
  }
  return found;
}

/**
 * The text between the bracket at `openIndex` and its matching close, and the index of that close.
 * @param {string} code @param {number} openIndex @param {string} open @param {string} close
 * @returns {{ inner: string, end: number } | null}
 */
function enclosed(code, openIndex, open, close) {
  let depth = 0;
  for (let index = openIndex; index < code.length; index += 1) {
    const character = code[index];
    if (character === open) depth += 1;
    else if (character === close) {
      depth -= 1;
      if (depth === 0)
        return { inner: code.slice(openIndex + 1, index), end: index };
    }
  }
  return null;
}

/**
 * Every `@if (<condition>) { … }` block in a source, with the indices of its `@if`, its opening
 * brace, its closing brace and its condition. Brace counting is safe here because the only braces a
 * template writes besides the block's own are an interpolation's `{{ … }}`, which balance.
 * @param {string} source @returns {{ code: string, blocks: Array<{ start: number, condition: string, braceOpen: number, braceClose: number }> }}
 */
function ifBlocks(source) {
  const code = codeOf(source);
  const blocks = [];
  const pattern = /@if\s*\(/g;
  let match;
  while ((match = pattern.exec(code)) !== null) {
    const condition = enclosed(
      code,
      match.index + match[0].length - 1,
      '(',
      ')',
    );
    if (condition === null) continue;
    const braceOpen = code.indexOf('{', condition.end);
    if (braceOpen === -1) continue;
    const block = enclosed(code, braceOpen, '{', '}');
    if (block === null) continue;
    blocks.push({
      start: match.index,
      condition: collapseWhitespace(condition.inner),
      braceOpen,
      braceClose: block.end,
    });
  }
  return { code, blocks };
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

/** The record T001 took: the specification of what the block serves. */
function record() {
  return JSON.parse(readText(RECORD_REL));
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

// --------------------------------------------------------------------- pins ----

/**
 * The interface the milestone shares: the selector a site writes, the two inputs it supplies and the
 * `display: contents` host rule. A block that named any of them differently would be a second block
 * rather than the one every surface is moved onto.
 * @param {string} source @param {string} where
 */
function pinInterface(source, where) {
  const code = codeOf(source);
  for (const [what, literal] of INTERFACE) {
    if (code.includes(literal)) continue;
    fail(
      `defect: ${where} carries no ${what} — ${literal} — and every answer site this milestone moves is written against exactly that interface; a component that names it differently is a second block rather than the one shared block`,
    );
  }
  return true;
}

/** The component's template, which is where the compiled paragraph must stand. */
function templateOf(source, where) {
  const match = /template:\s*`([\s\S]*?)`/.exec(codeOf(source));
  if (match === null || match[1] === undefined) {
    fail(
      `${where} declares no template literal, and the block's paragraph is compiled in one — an HTML string rendered through [innerHTML] is the shape T002 landed and T006 replaces`,
    );
  }
  return match[1];
}

/**
 * The paragraph markup, byte for byte after whitespace is collapsed: the class the site passes, the
 * test id the record names for all nine sites, and the value interpolated as text.
 * @param {string} source @param {string} where
 */
function pinParagraphShape(source, where) {
  const template = templateOf(source, where);
  const paragraphs = (template.match(/<p\b/g) ?? []).length;
  if (paragraphs !== 1) {
    fail(
      `defect: ${where}'s template writes ${String(paragraphs)} paragraph(s), and the one block is one paragraph — a second one in the same template is a shape the record does not hold`,
    );
  }
  if (
    !collapseWhitespace(template).includes(
      collapseWhitespace(PARAGRAPH_TEMPLATE),
    )
  ) {
    fail(
      `defect: ${where}'s template is ${JSON.stringify(collapseWhitespace(template))}, and the paragraph the interface contract pins for every answer site is exactly ${PARAGRAPH_TEMPLATE} — a class bound any other way, or a test id retyped instead of data-testid="${ANSWER_TESTID}" which the record names for all nine sites, is a paragraph the record does not hold`,
    );
  }
  return true;
}

/**
 * The absence: the paragraph must stand inside an `@if (value())` guard, so an empty answer renders
 * no paragraph at all rather than an empty one — the shape the record measured for a pristine mount
 * of all six surfaces, and the shape `answer-block.component.spec.ts` reads from the DOM.
 * @param {string} source @param {string} where
 */
function pinAbsenceGuard(source, where) {
  const { code, blocks } = ifBlocks(source);
  const construction = firstParagraph(code);
  if (construction === null) {
    fail(
      `${where} constructs no answer paragraph at all, and the one block is the paragraph every answer site renders`,
    );
  }
  const guard = blocks.find(
    (block) =>
      block.braceOpen < construction.index &&
      construction.index < block.braceClose &&
      block.condition === 'value()',
  );
  if (guard === undefined) {
    fail(
      `defect: ${where} constructs the paragraph outside an @if (value()) guard, so an empty value renders <p data-testid="ai-answer"></p> — an empty paragraph where the record measured none; an empty or nullish answer must render nothing at all, which is what @if (answer()) does at every one of the nine sites today`,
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
    if (!codeOf(source).includes(marker)) continue;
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
 * One definition: `answer-block.component.ts` constructs the paragraph exactly once, `answer-block.ts`
 * is gone, every other module under `src/app` stays at or below the copies this head already carries,
 * and a file that carries one it did not carry before is a second definition named with the file
 * that already defines it.
 * @param {Map<string, string>} sources
 */
function pinOneDefinition(sources) {
  const definition = sources.get(DEFINITION_FILE);
  if (definition === undefined) {
    fail(
      `${DEFINITION_REL} is missing — the block has no definition at all, and every answer site renders a paragraph something must define`,
    );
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
    if (file === DELETED_FILE) {
      fail(
        `defect: ${DELETED_REL} constructs ${String(count)} answer paragraph(s) beside ${DEFINITION_REL}, which already defines the one block — a restored second definition of the paragraph is exactly what SC3 forbids, because only one of the two can be the paragraph the six surfaces render`,
      );
    }
    const surface = SURFACE_FILES.find(([, name]) => name === file);
    const which =
      surface === undefined
        ? `${file} carries none at this head`
        : ceiling === 0
          ? `${surface[0]} (${file}) carries no local paragraph at this head`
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
      `defect: ${file} constructs ${String(count)} answer paragraph(s) and ${which}, so this is a second definition — ${DEFINITION_REL} already defines the one block, the compiled component every answer site renders. At this head ${stillCarried}, so a paragraph constructed here is exactly the second definition this suite refuses`,
    );
  }

  if (total > SITES_AT_THIS_HEAD || holders.length > SURFACES_AT_THIS_HEAD) {
    fail(
      `defect: ${String(total)} answer paragraph(s) across ${String(holders.length)} surface file(s), and this head renders ${String(SITES_AT_THIS_HEAD)} sites across ${String(SURFACES_AT_THIS_HEAD)} surfaces — a tenth is a second definition`,
    );
  }
  return { definitionCount, holders, total };
}

// ------------------------------------------------------------------- mutants ----

/**
 * The mutant AC1 names: the component with its `@if (value())` guard cut out, which is the paragraph
 * rendering for an empty answer where the guard renders nothing.
 * @param {string} source @returns {string}
 */
function withoutGuard(source) {
  const { code, blocks } = ifBlocks(source);
  const guard = blocks.find((block) => block.condition === 'value()');
  if (guard === undefined) {
    fail(
      'the component carries no @if (value()) block to cut out, and a mutant derived from the real file is the only one that proves the guard',
    );
  }
  return (
    code.slice(0, guard.start) +
    code.slice(guard.braceOpen + 1, guard.braceClose) +
    code.slice(guard.braceClose + 1)
  );
}

// -------------------------------------------------------------------- tests ----

describe('the interface the answer sites are written against', () => {
  it('declares the selector, the two inputs, the host rule and the paragraph exactly', () => {
    const definition = readText(DEFINITION_REL);
    assert.ok(pinInterface(definition, DEFINITION_REL));
    assert.ok(pinParagraphShape(definition, DEFINITION_REL));
    assert.ok(pinAbsenceGuard(definition, DEFINITION_REL));
    console.log(
      `${DEFINITION_REL}: ${INTERFACE.map(([, literal]) => literal).join(' | ')}; paragraph: ${PARAGRAPH_TEMPLATE}`,
    );
  });

  it('reddens naming the host rule when a copy lets the compiled host add a box', () => {
    // `replaceAll`, because the component's own header names the rule too, and a mutant that only
    // rewrote the prose would be a copy the guard is right to accept.
    const error = caught(
      () =>
        pinInterface(
          readText(DEFINITION_REL).replaceAll(
            "':host { display: contents; }'",
            "'p { margin: 0; }'",
          ),
          'the host-rule-dropping copy',
        ),
      'the host-rule-dropping copy',
    );
    assert.match(
      error.message,
      /display: contents/,
      `the host-rule mutant must name the rule it dropped: ${error.message}`,
    );
    assert.match(error.message, /adds no box/);
    console.log(`host-rule mutant: ${error.message.split('\n')[0]}`);
  });

  it('reddens naming the empty value when the guard is cut out of the component', () => {
    const error = caught(
      () =>
        pinAbsenceGuard(
          withoutGuard(readText(DEFINITION_REL)),
          'the unguarded copy',
        ),
      'the unguarded copy',
    );
    assert.match(
      error.message,
      /empty value/,
      `the empty-paragraph mutant must name the value it was given: ${error.message}`,
    );
    assert.match(error.message, /empty paragraph/);
    assert.match(error.message, /nothing at all/);
    console.log(`empty-value mutant: ${error.message.split('\n')[0]}`);
  });

  it('reddens naming the paragraph when a copy binds the class some other way', () => {
    const error = caught(
      () =>
        pinParagraphShape(
          readText(DEFINITION_REL).replace(
            '[class]="className()"',
            'class="ai-answer"',
          ),
          'the fixed-class copy',
        ),
      'the fixed-class copy',
    );
    assert.match(
      error.message,
      /className\(\)/,
      `the shape mutant must name the paragraph the contract pins: ${error.message}`,
    );
    console.log(`paragraph-shape mutant: ${error.message.split('\n')[0]}`);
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

describe('the one definition', () => {
  it('constructs the paragraph in answer-block.component.ts, and in none of the six surfaces', () => {
    const sources = appSources();
    assert.ok(
      sources.has(DEFINITION_FILE),
      `${DEFINITION_REL} must be the file the block is declared in`,
    );
    const pinned = pinOneDefinition(sources);
    assert.equal(pinned.definitionCount, 1);
    assert.ok(
      pinned.total <= SITES_AT_THIS_HEAD,
      `${String(pinned.total)} answer paragraph(s) at this head, and the record counts ${String(SITES_AT_THIS_HEAD)}`,
    );
    const measured = SURFACE_FILES.map(
      ([name, file]) =>
        `${name} (${file}): ${String(paragraphCount(sources.get(file) ?? ''))}`,
    );
    console.log(
      `one definition in ${DEFINITION_REL}; ${pinned.holders.length === 0 ? 'no local literal remains: all nine sites render through it' : `T003 has yet to move these: ${pinned.holders.join(', ')}`}`,
    );
    console.log(`the six surfaces, named: ${measured.join(', ')}`);
  });

  it('has deleted answer-block.ts, so one definition of the paragraph exists', () => {
    assert.equal(
      existsSync(at(DELETED_REL)),
      false,
      `${DELETED_REL} still exists, and a second definition of the answer paragraph is exactly what SC3 forbids — the paragraph the six surfaces render is the one compiled in ${DEFINITION_REL}`,
    );
  });

  it('names the six surfaces and the nine sites the record holds, and counts them the same way', () => {
    const candidate = record();
    const names = [...new Set(candidate.sites.map((site) => site.surface))];
    const files = candidate.sources.map((source) =>
      source.path.split('/').pop(),
    );
    assert.deepEqual(
      names,
      SURFACE_FILES.map(([name]) => name),
      `the record covers ${names.join(', ')}, and this suite names the six surfaces it refuses copies in`,
    );
    assert.deepEqual(
      files,
      SURFACE_FILES.map(([, file]) => file),
      'the record reads the six surface files this suite scans',
    );
    assert.equal(
      names.length,
      SURFACES_AT_THIS_HEAD,
      `the record covers ${String(names.length)} surface(s) and this head renders ${String(SURFACES_AT_THIS_HEAD)}`,
    );
    assert.equal(
      candidate.sites.length,
      SITES_AT_THIS_HEAD,
      `the record counts ${String(candidate.sites.length)} site(s) and this head renders ${String(SITES_AT_THIS_HEAD)}`,
    );
    assert.deepEqual(
      [...LOCAL_LITERALS_AT_THIS_HEAD.keys()],
      SURFACE_FILES.map(([, file]) => file),
      'the ceiling map names exactly the six surfaces the record covers, in its order',
    );
    const ceiling = [...LOCAL_LITERALS_AT_THIS_HEAD.values()].reduce(
      (total, sites) => total + sites,
      0,
    );
    assert.ok(
      ceiling <= SITES_AT_THIS_HEAD,
      `the ceiling map counts ${String(ceiling)} site(s) and the record measured ${String(SITES_AT_THIS_HEAD)} — a ceiling above the record is a copy this head does not carry`,
    );
    console.log(
      `the six surfaces: ${names.join(', ')}; ${String(candidate.sites.length)} site(s); ceiling ${String(ceiling)} of ${String(SITES_AT_THIS_HEAD)}`,
    );
  });

  it('reddens naming the surface and the definition when the paragraph is written into a component template', () => {
    const sources = appSources();
    for (const [name, file] of SURFACE_FILES) {
      const surface = sources.get(file);
      if (surface === undefined) {
        fail(
          `${file} is one of the six surfaces the record reads, and it is missing`,
        );
      }
      const mutant = new Map(sources);
      mutant.set(
        file,
        `${surface}\n        <p data-testid="ai-answer">{{ svc.answer() }}</p>\n`,
      );
      const error = caught(
        () => pinOneDefinition(mutant),
        `the paragraph written into ${name}`,
      );
      assert.match(
        error.message,
        new RegExp(name),
        `the copy mutant's message must name the surface it was written into — ${name}: ${error.message}`,
      );
      assert.match(
        error.message,
        /answer-block\.component\.ts already defines the one block/,
        `the copy mutant's message must name the file that already defines the block: ${error.message}`,
      );
    }
    console.log(
      `second-definition mutant: refused in all six surfaces — ${SURFACE_FILES.map(([name]) => name).join(', ')}`,
    );
  });

  it('reddens naming both files when answer-block.ts is restored as a second definition', () => {
    const sources = appSources();
    const mutant = new Map(sources);
    mutant.set(
      DELETED_FILE,
      [
        "export const ANSWER_TESTID = 'ai-answer';",
        'export function answerBlock(value: string): string {',
        '  return `<p data-testid="ai-answer">${value}</p>`;',
        '}',
        '',
      ].join('\n'),
    );
    const error = caught(
      () => pinOneDefinition(mutant),
      'the restored answer-block.ts',
    );
    assert.match(
      error.message,
      /answer-block\.ts/,
      `the restored-module mutant's message must name the file it restored: ${error.message}`,
    );
    assert.match(
      error.message,
      /answer-block\.component\.ts/,
      `the restored-module mutant's message must name the file that already defines the block: ${error.message}`,
    );
    assert.match(error.message, /second definition/);
    console.log(`restored-module mutant: ${error.message.split('\n')[0]}`);
  });

  it('reddens naming a file that carried none when a copy is added there', () => {
    const sources = appSources();
    const target = 'app.ts';
    const mutant = new Map(sources);
    mutant.set(
      target,
      `${sources.get(target) ?? ''}\n    <p data-testid="ai-answer">{{ answer() }}</p>\n`,
    );
    const error = caught(
      () => pinOneDefinition(mutant),
      `the copy added to ${target}`,
    );
    assert.match(error.message, /app\.ts/);
    assert.match(error.message, /already defines the one block/);
    console.log(`new-file mutant: ${error.message.split('\n')[0]}`);
  });
});
