// @ts-check
//
// M044 T001 - the three gate shapes, measured at this head and published as one record
// (INTENT.md SC1, SC2, SC4; T001's AC1, AC2, AC3, AC4).
//
// Three measurements, each re-derived on every run rather than remembered:
//
//   archive    Every `.project/` reference in every authored suite under `scripts/`, `extension/` and
//              `apps/` is enumerated by `git ls-files --cached --others --exclude-standard`, so a file
//              this head carries cannot hide by not being staged yet, and each reference is
//              classified by the one question the archive-path rule needs answered: does the
//              milestone's own archive move delete the path this reference names? The set of
//              subtrees the move relocates is derived from `.project/archive/<NNN>-<slug>/` - the
//              directories every archived milestone carries - so a milestone that archives nothing
//              added to that set is not a case this file guesses. A resolved path under a relocated
//              subtree is `archived-by-the-move`; a path under `.project/archive` is
//              `deliberate-archive-read`; anything else, and every reference that resolves no path at
//              all (a comment, a regular expression, a path named inside a longer message), is
//              `undecided` WITH its reason recorded - named, never guessed. A path built segment by
//              segment is this repository's only when the root it is built on is the module root that
//              file binds, which is what keeps a suite writing its own `.project` fixture from being
//              recorded as a defect.
//
//   fixRecord  M035's T006 claims in its own `## Log` that `nx.json` no longer caches
//              `@angular/build:unit-test`. That claim is held against M035's own range - derived from
//              the two ship commits git records for M034 and M035 - and the range's `--name-status`
//              carries no `nx.json` at all. The tree fact is kept in a separate field, read at
//              `d94502d1` (the head the intent measured at) and again from the working tree, because a
//              check must report the range fact without asserting the tree fact. A rename is recorded
//              as the pair it produces: the M035 range carries none (measured, and that is the
//              finding), so the pair is measured from the commit-shaped range at `d94502d1`, where the
//              archive move appears as `R100` and a claim naming the new name is true while a naive
//              set-membership test reports it absent.
//
//   skipped    `research/raw/m041-navigation.json` is read and every `NavigationSkipped` entry is
//              recorded with its id, its url and whether that id carries a start entry - in the whole
//              recording and in the entry's own frame, which are two different facts because each
//              frame is one probe run. The event-type number is read from the installed
//              `@angular/router` chunk, not written here, and the entries found by number must equal
//              the entries found by class name.
//
// What a default run does: it re-derives all three measurements and asserts the committed recording is
// exactly what this head derives, then asserts the record's bytes hash the same before and after, so
// the run is a read. It spawns nothing but `git` reads (`ls-files`, `log`, `rev-parse`, `diff`, `show` and `cat-file -e`),
// opens no browser, binds no port and writes no file. The one deviation from the
// capture-suite shape it follows (`scripts/navigation-capture.test.mjs`,
// `scripts/stability-capture.test.mjs`) is stated rather than hidden: those suites re-derive
// in-process and so spawn nothing, while two of these measurements are *commands* - `git ls-files` and
// `git diff --name-status` - and a measurement that replaced its own command with a filesystem walk
// would be measuring something else.
//
// `M044_CAPTURE=1` arms the one write: re-derive, compare, and write only when a value moved, so two
// armed runs with nothing moved leave the recording byte-identical.
//
// Armed, on Windows cmd.exe (a bare `set M044_CAPTURE=1 &&` puts the space inside the variable):
//
//   set "M044_CAPTURE=1"&& node --experimental-strip-types --test "scripts/gate-integrity.test.mjs"
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { before, test } from 'node:test';

const SELF_PATH = fileURLToPath(import.meta.url);
const HERE = dirname(SELF_PATH);
const ROOT = join(HERE, '..');

const RECORD_REL = 'research/raw/m044-gate-shapes.json';
const RECORD_PATH = join(ROOT, RECORD_REL);
const NAVIGATION_REL = 'research/raw/m041-navigation.json';
const NAVIGATION_PATH = join(ROOT, NAVIGATION_REL);
const CHUNK_REL = 'node_modules/@angular/router/fesm2022/_router-chunk.mjs';
const CHUNK_PATH = join(ROOT, CHUNK_REL);
const ARCHIVE_DIR = join('.project', 'archive');

const SCRIPT = 'scripts/gate-integrity.test.mjs';
const CHECK_COMMAND = `node --experimental-strip-types --test "${SCRIPT}"`;
const ARMED_CAPTURE_COMMAND = `set "M044_CAPTURE=1"&& node --experimental-strip-types --test "${SCRIPT}"`;

/** The head the intent measured its tree fact at. An input the brief names, not a derived value. */
const MEASURED_HEAD = 'd94502d1';

/** The milestone whose task log is held against its own range (T001's AC2). */
const CLAIM_MILESTONE = '035';

/** The one path M035's claim names, and the target default the tree fact is read from. */
const CLAIMED_PATH = 'nx.json';
const CACHE_SETTING = '@angular/build:unit-test';

/** The three classes a reference may carry. `undecided` is a recorded answer, never a pass. */
const CLASSES = [
  'archived-by-the-move',
  'deliberate-archive-read',
  'undecided',
];

/** The one volatile field of the capture block: the time the file was written. */
const VOLATILE_CAPTURE_FIELD = 'at';

/** Every file this suite would write, named so a default run can prove that none of them moved. */
const WOULD_WRITE = [
  { path: RECORD_PATH, why: 'the recording T001 made, re-derived in place' },
];

/** The success criteria this task answers, read from the intent rather than retyped. */
const CRITERIA = ['SC1', 'SC2', 'SC4'];

/** The record's own provenance, which no reading of the tree can settle. */
const TITLE = 'Measure the three gate shapes and publish one record';
const QUESTION =
  'does the archive move delete a path a committed suite resolves, does the milestone range carry what a task log claims, and does the recorded stream carry a terminal for a navigation id that has already ended?';
const VERDICT =
  'all three measurements examined a non-zero number of inputs at this head: the archive-reference rule has one reference decided each way in the tree it must police, the fix-record rule has a claim its own range does not carry beside a rename the same command shape records as two names, and the recorded stream carries a skipped navigation the narrator drops today';

const ARMED = String(process.env.M044_CAPTURE ?? '').trim() === '1';

const SHA_AT_LOAD = existsSync(RECORD_PATH)
  ? sha256(readFileSync(RECORD_PATH))
  : null;

/**
 * The bytes the read-only pin holds the file to. An armed run moves the recording on purpose, so it
 * re-bases this after its own write; a default run leaves it exactly where the file was at load.
 */
let baseline = SHA_AT_LOAD;

// ---------------------------------------------------------------- helpers ----

/** @param {string} message @returns {never} */
function fail(message) {
  throw new Error(message);
}

/** @param {unknown} value @returns {boolean} */
function isObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

/** @param {string} path @returns {string} */
function displayPath(path) {
  return relative(ROOT, path).split(sep).join('/');
}

/** @param {Buffer | string} bytes @returns {string} */
function sha256(bytes) {
  return createHash('sha256').update(bytes).digest('hex');
}

/** @template T @param {T} value @returns {T} */
function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

/**
 * The bytes the recording is written as, and re-read as, on every run: one canonical
 * serialisation, so an armed run that changes nothing cannot change a byte.
 *
 * @param {unknown} record
 * @returns {string}
 */
function canonical(record) {
  return `${JSON.stringify(record, null, 2)}\n`;
}

/** @param {string} text @returns {string} */
function stripBom(text) {
  return text.charCodeAt(0) === 0xfeff ? text.slice(1) : text;
}

/** @param {string} path @param {string} why @returns {string} */
function readText(path, why) {
  if (!existsSync(path)) fail(`${displayPath(path)} is missing - ${why}`);
  return readFileSync(path, 'utf8');
}

/** @param {string} path @param {string} why @returns {any} */
function readJson(path, why) {
  const text = stripBom(readText(path, why));
  try {
    return JSON.parse(text);
  } catch (error) {
    return fail(
      `${displayPath(path)} is not JSON (${error instanceof Error ? error.message : error})`,
    );
  }
}

/** @param {string} text @param {number} index @returns {number} */
function lineOfIndex(text, index) {
  return text.slice(0, index).split('\n').length;
}

/** @param {string} text @returns {string} */
function escapeForRegExp(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * One read-only git invocation, from one place, so the record's own command strings are the
 * commands this suite ran rather than a sentence beside them.
 *
 * @param {string[]} args
 * @returns {string}
 */
function git(args) {
  const result = spawnSync('git', args, {
    cwd: ROOT,
    encoding: 'utf8',
    maxBuffer: 256 * 1024 * 1024,
  });
  if (result.error) {
    fail(`git ${args.join(' ')} could not run: ${result.error.message}`);
  }
  if (result.status !== 0) {
    fail(
      `git ${args.join(' ')} exited ${String(result.status)}: ${String(result.stderr).trim()}`,
    );
  }
  return String(result.stdout);
}

/**
 * Every `[key, value]` pair of a parsed record, with the path it sits at.
 *
 * @param {unknown} value
 * @param {string} path
 * @param {(value: unknown, key: string, path: string) => void} visit
 * @returns {void}
 */
function walk(value, path, visit) {
  if (Array.isArray(value)) {
    value.forEach((entry, index) => walk(entry, `${path}[${index}]`, visit));
    return;
  }
  if (!isObject(value)) return;
  for (const [key, entry] of Object.entries(value)) {
    const next = path === '' ? key : `${path}.${key}`;
    visit(entry, key, next);
    walk(entry, next, visit);
  }
}

/**
 * A dotted-path inventory of one object's sections: what an armed run re-measures. Derived from
 * the derivation itself, so the list in the record cannot go stale behind the code.
 *
 * @param {Record<string, any>} tree
 * @returns {string[]}
 */
function sectionsOf(tree) {
  /** @type {string[]} */
  const sections = [];
  for (const [key, value] of Object.entries(tree)) {
    if (isObject(value) && Object.keys(value).length > 0) {
      for (const inner of Object.keys(value)) sections.push(`${key}.${inner}`);
      continue;
    }
    sections.push(key);
  }
  return sections.sort();
}

// --------------------------------------------------- measurement 1: the lexer ----

/** The keywords a `/` may follow and still open a regular expression, not a division. */
const REGEX_KEYWORDS = new Set([
  'return',
  'typeof',
  'instanceof',
  'in',
  'of',
  'new',
  'delete',
  'void',
  'case',
  'do',
  'else',
  'yield',
]);

/** The punctuation a `/` may follow and still open a regular expression. */
const REGEX_PRECEDERS = new Set([
  '',
  '(',
  ',',
  ';',
  ':',
  '[',
  '=',
  '!',
  '&',
  '|',
  '?',
  '{',
  '}',
  '+',
  '-',
  '*',
  '%',
  '<',
  '>',
  '~',
  '^',
]);

/**
 * The state of every character of one suite's source, plus every string and regular-expression
 * literal it carries. A `.project` inside a string is a path a suite expresses; inside a comment or
 * a regular expression it is prose; the two are told apart here rather than guessed from the line.
 * Quotes inside regexes and `//` inside regexes are what make a naive scan mis-read the rest of a
 * file, so both are tracked.
 *
 * @param {string} text
 * @returns {{ modes: string[], literals: Array<{ start: number, end: number, quote: string }> }}
 */
function lexSource(text) {
  /** @type {string[]} */
  const modes = new Array(text.length).fill('code');
  /** @type {Array<{ start: number, end: number, quote: string }>} */
  const literals = [];
  let mode = 'code';
  let start = -1;
  let inClass = false;
  let previous = '';
  let word = '';

  for (let index = 0; index < text.length; index += 1) {
    const character = text[index];
    const next = text[index + 1];

    if (mode === 'code') {
      modes[index] = 'code';
      if (character === '/' && next === '/') {
        modes[index + 1] = 'line';
        mode = 'line';
        index += 1;
        continue;
      }
      if (character === '/' && next === '*') {
        modes[index + 1] = 'block';
        mode = 'block';
        index += 1;
        continue;
      }
      if (character === "'" || character === '"' || character === '`') {
        mode =
          character === "'"
            ? 'single'
            : character === '"'
              ? 'double'
              : 'template';
        start = index + 1;
        word = '';
        previous = character;
        continue;
      }
      if (
        character === '/' &&
        (REGEX_KEYWORDS.has(word) || REGEX_PRECEDERS.has(previous))
      ) {
        mode = 'regex';
        start = index + 1;
        inClass = false;
        word = '';
        previous = '/';
        continue;
      }
      if (/\s/.test(character)) continue;
      if (/[\w$]/.test(character)) {
        word += character;
        previous = character;
        continue;
      }
      word = '';
      previous = character;
      continue;
    }

    modes[index] = mode;

    if (mode === 'line') {
      if (character === '\n') mode = 'code';
      continue;
    }
    if (mode === 'block') {
      if (character === '*' && next === '/') {
        modes[index + 1] = 'block';
        index += 1;
        mode = 'code';
      }
      continue;
    }
    if (mode === 'regex') {
      if (character === '\\') {
        modes[index + 1] = 'regex';
        index += 1;
        continue;
      }
      if (character === '[') inClass = true;
      else if (character === ']') inClass = false;
      else if (character === '/' && !inClass) {
        literals.push({ start, end: index, quote: '/' });
        mode = 'code';
      }
      continue;
    }
    if (character === '\\') {
      modes[index + 1] = mode;
      index += 1;
      continue;
    }
    const close = mode === 'single' ? "'" : mode === 'double' ? '"' : '`';
    if (character === close) {
      literals.push({ start, end: index, quote: close });
      mode = 'code';
    }
  }

  return { modes, literals };
}

/**
 * The innermost `(` or `[` still open where a `.project` segment sits, so a `join(` spread over
 * four lines is cited by the line that opens it. Answers -1 when nothing is open, and the caller
 * then cites the segment's own line and records no root.
 *
 * @param {string} text
 * @param {string[]} modes
 * @param {number} from
 * @returns {number}
 */
function opening(text, modes, from) {
  let depth = 0;
  for (let index = from - 1; index >= 0; index -= 1) {
    if (modes[index] !== 'code') continue;
    const character = text[index];
    if (character === ')' || character === ']') {
      depth += 1;
      continue;
    }
    if (character === '(' || character === '[') {
      if (depth === 0) return index;
      depth -= 1;
    }
  }
  return -1;
}

/**
 * The identifiers one file binds to its own module's root: the directory the module's own URL
 * resolves into, and the directory one level above it. Derived from the file's own text, because
 * `ROOT` in one suite is `repoRoot` in another and a list of names written here would go stale.
 *
 * @param {string} text
 * @returns {Set<string>}
 */
function moduleRoots(text) {
  const roots = new Set();
  for (const match of text.matchAll(
    /const\s+([A-Za-z_$][\w$]*)\s*=\s*[^;\n]*import\.meta\.url/g,
  )) {
    roots.add(match[1] ?? '');
  }
  let grew = true;
  while (grew) {
    grew = false;
    for (const match of text.matchAll(
      /const\s+([A-Za-z_$][\w$]*)\s*=\s*(?:join|resolve)\(\s*([A-Za-z_$][\w$]*)\s*,\s*'\.\.'\s*[,)]/g,
    )) {
      const [name, parent] = [match[1] ?? '', match[2] ?? ''];
      if (roots.has(parent) && !roots.has(name)) {
        roots.add(name);
        grew = true;
      }
    }
  }
  roots.delete('');
  return roots;
}

/**
 * The root one segment run resolves against, and how the run was spelled. A `join(ROOT, '.project',
 * ...)` names the module root and a path in this repository; a `join(scratch, '.project', ...)` or a
 * `join('.project', ...)` names a directory the suite itself creates, which the archive move never
 * touches. Telling the two apart is the difference between a finding and a false positive, so the
 * root is read from the text rather than assumed.
 *
 * @param {string} text
 * @param {string[]} modes
 * @param {Map<number, { start: number, end: number, quote: string }>} byQuote
 * @param {number} open
 * @returns {{ root: string | null, construct: string }}
 */
function segmentRoot(text, modes, byQuote, open) {
  if (open < 0) return { root: null, construct: 'none' };
  if (text[open] === '[') {
    // An array literal: it names no root itself, so the root is the one a `...NAME` spread is
    // joined with somewhere in the same file.
    const before = text.slice(Math.max(0, open - 120), open);
    const name = /const\s+([A-Za-z_$][\w$]*)\s*=\s*$/.exec(before)?.[1];
    if (name === undefined) return { root: null, construct: 'array' };
    const spread = new RegExp(
      `(?:join|resolve)\\(\\s*([A-Za-z_$][\\w$]*)\\s*,\\s*\\.\\.\\.${name}\\b`,
    ).exec(text);
    return { root: spread?.[1] ?? null, construct: 'array' };
  }
  // A call: its first argument, when that argument is a bare identifier, is the root.
  let depth = 0;
  let end = open + 1;
  for (; end < text.length; end += 1) {
    if (modes[end] !== 'code') continue;
    const character = text[end];
    if (character === '(' || character === '[' || character === '{') depth += 1;
    else if (character === ')' || character === ']' || character === '}') {
      if (depth === 0) break;
      depth -= 1;
    } else if (character === ',' && depth === 0) break;
  }
  const argument = text.slice(open + 1, end).trim();
  return {
    root: /^[A-Za-z_$][\w$]*$/.test(argument) ? argument : null,
    construct: 'call',
  };
}

/**
 * The string literals that continue a `.project` segment: `join(ROOT, '.project', 'intent',
 * 'INTENT.md')` and `['.project', 'research', 'x.md']` both build one path from one segment, and a
 * reader that only saw the segment would resolve `.project` and miss the path. The run stops at the
 * first thing that is not a literal or a separator, so a variable in the middle ends it rather than
 * being guessed at.
 *
 * @param {string} text
 * @param {Map<number, { start: number, end: number, quote: string }>} byQuote
 * @param {number} from
 * @returns {string[]}
 */
function continuation(text, byQuote, from) {
  /** @type {string[]} */
  const segments = [];
  let index = from;
  while (index < text.length) {
    const character = text[index];
    if (/\s/.test(character) || character === ',') {
      index += 1;
      continue;
    }
    if (character === '/' && text[index + 1] === '/') {
      const end = text.indexOf('\n', index);
      index = end === -1 ? text.length : end + 1;
      continue;
    }
    const literal = byQuote.get(index);
    if (literal === undefined) break;
    segments.push(text.slice(literal.start, literal.end));
    index = literal.end + 1;
  }
  return segments;
}

/** The token every `.project` reference carries, escaped form included. */
const PROJECT_TOKEN = /\\?\.project\b/g;

/**
 * Every `.project` reference in one suite's source, with the line it is named on, the path it
 * resolves to where one resolves, and how it is named (`path`, `citation`, `segment`, `message`,
 * `comment`, `pattern`, `bare`).
 *
 * @param {string} file
 * @param {string} text
 * @returns {Array<{ file: string, line: number, path: string | null, site: string }>}
 */
function referencesIn(file, text) {
  const { modes, literals } = lexSource(text);
  const byQuote = new Map(literals.map((entry) => [entry.start - 1, entry]));
  /** @type {Array<{ file: string, line: number, path: string | null, site: string }>} */
  const found = [];
  PROJECT_TOKEN.lastIndex = 0;
  let match;
  while ((match = PROJECT_TOKEN.exec(text)) !== null) {
    const at = match.index;
    const line = lineOfIndex(text, at);
    if (text[at] === '\\') {
      found.push({ file, line, path: null, site: 'pattern' });
      continue;
    }
    const literal = literals.find(
      (entry) => entry.start <= at && at < entry.end,
    );
    if (literal === undefined) {
      const mode = modes[at] ?? 'code';
      found.push({
        file,
        line,
        path: null,
        site: mode === 'code' ? 'bare' : 'comment',
      });
      continue;
    }
    const raw = text.slice(literal.start, literal.end);
    const tail = raw.slice(at - literal.start);
    const leading = /^\.project(?:\/[A-Za-z0-9_.@+-]+)*/.exec(tail)?.[0] ?? '';
    if (leading === '') {
      found.push({ file, line, path: null, site: 'bare' });
      continue;
    }
    const remainder = tail.slice(leading.length).replace(/^\/+$/, '');
    if (remainder === '' && leading === '.project') {
      const segments = continuation(text, byQuote, literal.end + 1);
      const open = opening(text, modes, literal.start);
      const resolved = segmentRoot(text, modes, byQuote, open);
      found.push({
        file,
        line: open < 0 ? line : lineOfIndex(text, open),
        path: ['.project', ...segments].join('/'),
        site: 'segment',
        root: resolved.root,
        construct: resolved.construct,
      });
      continue;
    }
    const site =
      remainder === ''
        ? 'path'
        : /^:\d+(?:-\d+)?$/.test(remainder)
          ? 'citation'
          : 'message';
    found.push({
      file,
      line,
      path: leading.replace(/\/+$/, '') || '.project',
      site,
    });
  }
  return found;
}

/**
 * The subtrees the archive move relocates, derived from the repository's own archives: every
 * directory name any `.project/archive/<NNN>-<slug>/` carries. `MANIFEST.md` is not in the set
 * because it is a file the move writes there rather than a live subtree it moves, which is why the
 * derivation asks for directories and not for entries.
 *
 * @returns {{ archives: string[], subtrees: string[] }}
 */
function movedSubtrees() {
  const archiveRoot = join(ROOT, ARCHIVE_DIR);
  const archives = readdirSync(archiveRoot, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort();
  /** @type {Set<string>} */
  const subtrees = new Set();
  for (const archive of archives) {
    for (const entry of readdirSync(join(archiveRoot, archive), {
      withFileTypes: true,
    })) {
      if (entry.isDirectory()) subtrees.add(entry.name);
    }
  }
  if (subtrees.size === 0) {
    fail(
      `${ARCHIVE_DIR} carries no milestone directory, so the archive move relocates nothing and the classification would be vacuous`,
    );
  }
  return { archives, subtrees: [...subtrees].sort() };
}

/**
 * One reference's class, and the reason for it, both derived from the path it resolves, the set of
 * subtrees the archive move relocates, and - for a path built segment by segment - the root the
 * construction resolves against. Nothing here reads the class from the recording: the recording is
 * what this derivation is compared against.
 *
 * @param {{ path: string | null, site: string, root?: string | null, construct?: string }} reference
 * @param {{ subtrees: string[] }} moved
 * @param {Set<string>} roots the identifiers the file binds to its own module root
 * @returns {{ class: string, reason: string }}
 */
function classify(reference, moved, roots) {
  const { path, site } = reference;
  if (path === null) {
    const why =
      site === 'comment'
        ? 'named in a comment, which resolves no path and is read by nothing'
        : site === 'pattern'
          ? 'named in a regular expression, which resolves no path'
          : '.project stands in code outside any literal, so no path resolves';
    return { class: 'undecided', reason: `${why}, so neither class applies` };
  }
  const segments = path.split('/');
  if (segments[0] !== '.project') {
    return {
      class: 'undecided',
      reason: `${path} does not resolve under .project, so neither class applies`,
    };
  }
  if (segments[1] === 'archive') {
    return {
      class: 'deliberate-archive-read',
      reason: `resolves to ${path}, inside .project/archive - the destination the archive move writes - so the suite names an archived path on purpose`,
    };
  }
  const subtree = segments.length > 1 ? segments[1] : '';
  if (!moved.subtrees.includes(subtree)) {
    return {
      class: 'undecided',
      reason: `resolves to ${path}, and .project/${segments.slice(1).join('/')} is neither a subtree the archive move relocates (${moved.subtrees.join(', ')}) nor a path inside .project/archive, so neither class applies`,
    };
  }
  // A path this repository names in a string is the repository's own relative path; a path built
  // segment by segment is only the repository's when the root it is built on is the module's own.
  const root = reference.root ?? null;
  if (site !== 'segment' || (root !== null && roots.has(root))) {
    return {
      class: 'archived-by-the-move',
      reason: `resolves to ${path}, whose .project subtree ${subtree} is one the archive move relocates to .project/archive/<NNN>-<slug>/${subtree}, so that path is deleted when the milestone archives`,
    };
  }
  const where =
    root !== null
      ? `is built on ${root}, which this file does not bind to its own module root, so it names a directory the suite creates rather than this repository's live ${path}`
      : reference.construct === 'array'
        ? `is spelled as a path prefix in a list with no root argument, so nothing resolves it from this repository's root`
        : "is built with no root argument, so it resolves against whatever directory the process is standing in rather than this repository's root";
  return {
    class: 'undecided',
    reason: `${where}, and the archive move deletes nothing it names here - .project/${subtree} is a subtree the move relocates, but not this path`,
  };
}

/**
 * The archive-reference measurement, re-derived: the suites `git ls-files` names - staged and
 * untracked alike, so a suite this head carries cannot hide by not being staged yet - every reference
 * in each, and each reference's class and reason.
 *
 * @returns {Record<string, any>}
 */
function deriveArchiveReferences() {
  const moved = movedSubtrees();
  const tracked = git([
    'ls-files',
    '--cached',
    '--others',
    '--exclude-standard',
    '--',
    'scripts',
    'extension',
    'apps',
  ])
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line !== '');
  const suites = tracked.filter((file) =>
    /\.(test|spec)\.(mjs|cjs|js|mts|ts)$/.test(file),
  );
  if (suites.length === 0) {
    fail(
      'git ls-files named no authored suite under scripts/, extension/ or apps/, so this measurement examined nothing',
    );
  }
  /** @type {Array<Record<string, any>>} */
  const references = [];
  for (const file of suites) {
    const text = readFileSync(join(ROOT, file), 'utf8');
    if (!text.includes('.project')) continue;
    const roots = moduleRoots(text);
    for (const reference of referencesIn(file, text)) {
      const verdict = classify(reference, moved, roots);
      /** @type {Record<string, any>} */
      const row = {
        file: reference.file,
        line: reference.line,
        path: reference.path,
        site: reference.site,
        class: verdict.class,
        reason: verdict.reason,
      };
      if (reference.root !== undefined) {
        row.root = reference.root;
        row.construct = reference.construct;
      }
      references.push(row);
    }
  }
  /** @type {Record<string, number>} */
  const counts = Object.fromEntries(CLASSES.map((name) => [name, 0]));
  /** @type {Record<string, number>} */
  const sites = {};
  for (const reference of references) {
    counts[reference.class] += 1;
    sites[reference.site] = (sites[reference.site] ?? 0) + 1;
  }
  return {
    command:
      'git ls-files --cached --others --exclude-standard -- scripts extension apps',
    suiteSelection:
      'a tracked file under scripts/, extension/ or apps/ whose basename carries `.test.` or `.spec.` before its extension',
    filesExamined: tracked.length,
    suitesExamined: suites.length,
    examined: references.length,
    movedSubtrees: moved.subtrees,
    movedSubtreesDerivedFrom: {
      command: `readdir ${ARCHIVE_DIR}/<NNN>-<slug>`,
      archivesExamined: moved.archives.length,
      rule: 'every directory name any archived milestone directory carries is a subtree the archive move relocates; a file the archive writes there (MANIFEST.md) is not',
    },
    counts,
    sites,
    references,
    reading:
      'every .project reference in every authored suite is enumerated by git ls-files and classified by whether the archive move relocates the path it resolves; a reference that resolves no path, or a path the move keeps, is recorded undecided with its reason and named rather than guessed',
  };
}

// --------------------------------------------- measurement 2: the fix record ----

/**
 * Every milestone's ship commit, by the number its subject carries, newest first. The range a
 * milestone owns is derived from these two commits rather than written here, so a re-cut history
 * moves the range rather than leaving a stale pair behind.
 *
 * @returns {Map<string, { sha: string, subject: string }>}
 */
function shipCommits() {
  /** @type {Map<string, { sha: string, subject: string }>} */
  const ships = new Map();
  for (const line of git(['log', '--format=%H%x09%s']).split('\n')) {
    if (line.trim() === '') continue;
    const tab = line.indexOf('\t');
    const sha = line.slice(0, tab);
    const subject = line.slice(tab + 1);
    const number = /^ship:\s*M(\d{3})\b/.exec(subject)?.[1];
    if (number === undefined) continue;
    if (!ships.has(number)) ships.set(number, { sha, subject });
  }
  return ships;
}

/**
 * One range's `--name-status -M`, one row per changed path, a rename carrying both of its names.
 *
 * @param {string} range
 * @returns {Array<{ status: string, paths: string[] }>}
 */
function nameStatus(range) {
  const out = git(['diff', '--name-status', '-M', range]);
  const rows = [];
  for (const line of out.split('\n')) {
    if (line.trim() === '') continue;
    const [status, ...paths] = line.split('\t');
    rows.push({ status, paths });
  }
  if (rows.length === 0) {
    fail(
      `git diff --name-status -M ${range} carries no path, so the range examined nothing`,
    );
  }
  return rows;
}

/** The tracked paths a name resolves to: the path itself, else every path it is a suffix of. */
function resolveTracked(name, tracked) {
  if (tracked.includes(name)) return [name];
  return tracked.filter((path) => path.endsWith(`/${name}`));
}

/**
 * Whether one path exists in one commit. A rename's two names are one path's two states at the same
 * commit, and `git cat-file -e` is the read that says which state the commit carries.
 *
 * @param {string} commit
 * @param {string} path
 * @returns {boolean}
 */
function presentAtCommit(commit, path) {
  try {
    git(['cat-file', '-e', `${commit}:${path}`]);
    return true;
  } catch {
    return false;
  }
}

/**
 * The `## Log` of one task file, as the lines it carries after the heading, each with its number.
 *
 * @param {string} file
 * @param {string} text
 * @returns {Array<{ line: number, text: string }>}
 */
function logLines(file, text) {
  const lines = stripBom(text).split(/\r?\n/);
  const start = lines.findIndex((line) => /^## Log\s*$/.test(line));
  if (start < 0) return [];
  const out = [];
  for (let index = start + 1; index < lines.length; index += 1) {
    const line = lines[index] ?? '';
    if (/^## /.test(line)) break;
    if (line.trim() === '') continue;
    out.push({ line: index + 1, text: line });
  }
  return out;
}

/** A token a `## Log` line names as a path, by the shape of the name rather than by a list. */
const PATH_LIKE =
  /^[\w@.-]+(?:[/\\][\w@.-]+)*\.(?:mjs|cjs|js|mts|ts|json|md|html|css)$/;

/**
 * The fix-record measurement, re-derived: M035's own range, the paths its task logs claim, what the
 * range carries for each, the tree fact read at the head the intent measured at, and a rename
 * recorded as the pair of names it produces.
 *
 * @returns {Record<string, any>}
 */
function deriveFixRecord() {
  const ships = shipCommits();
  const head = ships.get(CLAIM_MILESTONE);
  const base = ships.get(String(Number(CLAIM_MILESTONE) - 1).padStart(3, '0'));
  if (head === undefined || base === undefined) {
    fail(
      `git log names no ship commit for M${String(Number(CLAIM_MILESTONE) - 1).padStart(3, '0')} and M${CLAIM_MILESTONE}, so the range this claim is held against cannot be derived`,
    );
  }
  const range = `${base.sha}..${head.sha}`;
  const rows = nameStatus(range);
  const changed = rows.flatMap((row) => row.paths);
  const tracked = git(['ls-files'])
    .split('\n')
    .filter((line) => line !== '');

  const archive = join(
    ROOT,
    ARCHIVE_DIR,
    `${CLAIM_MILESTONE}-onpush-readiness`,
  );
  const taskDir = join(archive, 'tasks');
  if (!existsSync(taskDir)) {
    fail(
      `${displayPath(taskDir)} is missing - the claiming milestone's tasks are archived there`,
    );
  }
  const tasks = readdirSync(taskDir)
    .filter((name) => name.endsWith('.md'))
    .sort();

  /** @type {Array<Record<string, any>>} */
  const claims = [];
  let tasksExamined = 0;
  for (const name of tasks) {
    const path = join(taskDir, name);
    const text = readFileSync(path, 'utf8');
    const logs = logLines(path, text);
    if (logs.length === 0) continue;
    tasksExamined += 1;
    const task = /^id:\s*(\S+)\s*$/m.exec(stripBom(text))?.[1] ?? name;
    for (const log of logs) {
      for (const match of log.text.matchAll(/`([^`]+)`/g)) {
        const named = (match[1] ?? '').trim();
        if (!PATH_LIKE.test(named)) continue;
        const statuses = rows
          .filter((row) =>
            row.paths.some((entry) => entry.endsWith(named) || entry === named),
          )
          .map((row) => ({ status: row.status, paths: row.paths }));
        const resolved = resolveTracked(named, tracked);
        claims.push({
          task,
          at: `${displayPath(path)}:${log.line}`,
          named,
          text: log.text.trim(),
          inRange: statuses.length > 0,
          statuses,
          resolvesTo: resolved,
          presentInTheTree: resolved.length > 0,
        });
      }
    }
  }
  if (claims.length === 0) {
    fail(
      `no task log under ${displayPath(taskDir)} names a path, so the fix-record measurement examined no claim`,
    );
  }

  const claimed = claims.filter((claim) => claim.named === CLAIMED_PATH);
  if (claimed.length === 0) {
    fail(
      `no task log under ${displayPath(taskDir)} names ${CLAIMED_PATH}, so the claim this measurement reproduces is not there`,
    );
  }

  const headSha = git(['rev-parse', MEASURED_HEAD]).trim();
  const headSubject = git(['log', '-1', '--format=%s', headSha]).trim();
  const readCache = (/** @type {any} */ manifest) => {
    const entry = manifest?.targetDefaults?.[CACHE_SETTING];
    if (!isObject(entry) || typeof entry.cache !== 'boolean') {
      fail(
        `${CLAIMED_PATH} carries no boolean targetDefaults["${CACHE_SETTING}"].cache, so the tree fact this measurement states does not exist`,
      );
    }
    return entry.cache;
  };
  const atHead = readCache(
    JSON.parse(git(['show', `${headSha}:${CLAIMED_PATH}`])),
  );
  const workingTree = readCache(
    readJson(join(ROOT, CLAIMED_PATH), 'run npm ci'),
  );

  const ownRange = nameStatus(`${headSha}^..${headSha}`);
  const renames = ownRange.filter((row) => /^R/.test(row.status));
  if (renames.length === 0) {
    fail(
      `the commit-shaped range ${MEASURED_HEAD}^..${MEASURED_HEAD} carries no rename, so there is no pair to record`,
    );
  }
  const rename = renames[0];

  /** @type {Array<Record<string, any>>} */
  const findings = [];
  for (const claim of claims) {
    if (claim.inRange) continue;
    findings.push({
      kind: 'claim-absent-from-the-range',
      task: claim.task,
      at: claim.at,
      named: claim.named,
      statusesInTheRange: claim.statuses,
      presentInTheTree: claim.presentInTheTree,
    });
  }

  return {
    command: `git diff --name-status -M ${range} (and the reads below, each stated with its own value)`,
    examined: changed.length,
    tasksExamined,
    claimsExamined: claims.length,
    range: {
      milestone: `M${CLAIM_MILESTONE}`,
      base: { sha: base.sha, subject: base.subject },
      head: { sha: head.sha, subject: head.subject },
      command: 'git log --format=%H%x09%s (every ship commit, newest first)',
      diffCommand: `git diff --name-status -M ${range}`,
    },
    claim: {
      task: claimed[0].task,
      at: claimed[0].at,
      named: CLAIMED_PATH,
      text: claimed[0].text,
      inRange: claimed[0].inRange,
      statusesInTheRange: claimed[0].statuses,
    },
    claims,
    tree: {
      path: CLAIMED_PATH,
      setting: `targetDefaults["${CACHE_SETTING}"].cache`,
      atCommit: {
        commit: headSha,
        named: MEASURED_HEAD,
        subject: headSubject,
        cache: atHead,
      },
      workingTree: { cache: workingTree },
      command: `git show ${headSha}:${CLAIMED_PATH}`,
    },
    rename: {
      range: `${MEASURED_HEAD}^..${MEASURED_HEAD}`,
      command: `git diff --name-status -M ${MEASURED_HEAD}^..${MEASURED_HEAD}`,
      examined: ownRange.length,
      renamesInTheRange: renames.length,
      recorded: {
        status: rename.status,
        from: rename.paths[0],
        to: rename.paths[1],
        names: [rename.paths[0], rename.paths[1]],
      },
      // A rename's two names are one path's two states at the same commit: the old name is gone
      // there and the new name is there. Measured, because that is the fact the archive move makes
      // true of a live `.project` path and the fact a claim's reader has to know about.
      presentAtTheHead: {
        command: `git cat-file -e ${MEASURED_HEAD}:<path>`,
        liveNamePresent: presentAtCommit(headSha, rename.paths[0] ?? ''),
        archiveNamePresent: presentAtCommit(headSha, rename.paths[1] ?? ''),
      },
      note: `the milestone range ${range} carries ${String(rows.filter((row) => /^R/.test(row.status)).length)} rename row(s), and a rename needs both of its names to be read as present; the pair recorded here is measured from the commit-shaped range at ${MEASURED_HEAD}, which carries ${String(renames.length)}`,
    },
    findings,
    reading:
      'the claim a task log makes is held against the range the milestone owns, and the tree fact is kept in a separate field, so a check can report the range fact without asserting the tree fact; a rename is recorded as the two names it produces, because a claim naming the new name is true while a naive set-membership test reports it absent',
  };
}

// -------------------------------------- measurement 3: the skipped navigations ----

/**
 * One enum's members, by name and number, from the IIFE the shipped router chunk executes. A
 * declaration file would not prove what the page runs; this does.
 *
 * @param {string} text
 * @param {string} name
 * @returns {Array<{ name: string, value: number }>}
 */
function readEnum(text, name) {
  const start = text.indexOf(`var ${name};`);
  if (start === -1) fail(`${CHUNK_REL} declares no \`var ${name};\``);
  const end = text.indexOf(`})(${name} ||`, start);
  if (end === -1) fail(`${CHUNK_REL} closes no ${name} IIFE`);
  const pattern = new RegExp(
    `${name}\\[${name}\\["([A-Za-z]+)"\\] = (\\d+)\\]`,
    'g',
  );
  /** @type {Array<{ name: string, value: number }>} */
  const members = [];
  const body = text.slice(start, end === -1 ? text.length : end);
  let match;
  while ((match = pattern.exec(body)) !== null) {
    members.push({ name: match[1] ?? '', value: Number(match[2]) });
  }
  if (members.length === 0) fail(`${CHUNK_REL} declares no ${name} member`);
  return members;
}

/** @param {unknown} value @returns {boolean} */
function isEvent(value) {
  return (
    isObject(value) &&
    typeof value.type === 'number' &&
    typeof value.class === 'string'
  );
}

/**
 * Every recorded event stream in a navigation recording, by the path it sits at. A stream is an
 * `events` array of event-shaped entries, or - where a frame carries no array - its single `event`
 * or `terminal` reading. A frame that carries both is one stream: its `terminal` repeats an event
 * the array already holds, and counting it twice would inflate what the measurement examined.
 *
 * @param {any} record
 * @returns {Array<{ frame: string, events: any[] }>}
 */
function navigationFrames(record) {
  /** @type {Array<{ frame: string, events: any[] }>} */
  const frames = [];
  /** @param {any} node @param {string} at @returns {void} */
  const visit = (node, at) => {
    if (!isObject(node)) return;
    if (Array.isArray(node.events) && node.events.some(isEvent)) {
      frames.push({ frame: `${at}.events`, events: node.events });
      return;
    }
    for (const key of ['event', 'terminal']) {
      if (isEvent(node[key])) {
        frames.push({ frame: `${at}.${key}`, events: [node[key]] });
      }
    }
    for (const [key, value] of Object.entries(node)) {
      if (key === 'events') continue;
      if (isObject(value)) visit(value, at === '' ? key : `${at}.${key}`);
    }
  };
  visit(record, '');
  return frames;
}

/**
 * The skipped-navigation measurement, re-derived: every `NavigationSkipped` entry the recording
 * carries, whether that id carries a start entry in the whole recording and in the entry's own
 * frame, and the counts both readings produce.
 *
 * @returns {Record<string, any>}
 */
function deriveSkippedNavigations() {
  const record = readJson(
    NAVIGATION_PATH,
    'the M041 recording is part of this repository',
  );
  const chunk = readText(CHUNK_PATH, 'run npm ci');
  const types = new Map(
    readEnum(chunk, 'EventType').map((member) => [member.name, member.value]),
  );
  const skippedType = types.get('NavigationSkipped');
  const startType = types.get('NavigationStart');
  if (typeof skippedType !== 'number' || typeof startType !== 'number') {
    fail(
      `${CHUNK_REL} declares no EventType member for NavigationSkipped and NavigationStart`,
    );
  }
  const frames = navigationFrames(record);
  const examined = frames.reduce((sum, entry) => sum + entry.events.length, 0);
  if (examined === 0) {
    fail(
      `${NAVIGATION_REL} carries no recorded navigation event, so this measurement examined nothing`,
    );
  }
  /** @type {Array<Record<string, any>>} */
  const entries = [];
  let byClass = 0;
  for (const { frame, events } of frames) {
    for (const event of events) {
      if (event.class === 'NavigationSkipped') byClass += 1;
      if (event.type !== skippedType) continue;
      const id = event.payload?.id ?? null;
      const startFrames = frames
        .filter((other) =>
          other.events.some(
            (entry) => entry.type === startType && entry.payload?.id === id,
          ),
        )
        .map((other) => other.frame);
      entries.push({
        frame,
        id,
        url: event.payload?.url ?? null,
        code: event.payload?.code ?? null,
        hasStartInTheRecording: startFrames.length > 0,
        startFrames,
        hasStartInItsOwnFrame: startFrames.includes(frame),
      });
    }
  }
  return {
    command: `read ${NAVIGATION_REL}, with the EventType numbers read from ${CHUNK_REL}`,
    examined,
    framesExamined: frames.length,
    frames: frames.map((entry) => ({
      frame: entry.frame,
      events: entry.events.length,
    })),
    eventTypesFrom: CHUNK_REL,
    skippedType,
    startType,
    entries,
    counts: {
      skippedByType: entries.length,
      skippedByClass: byClass,
      withAStartInTheRecording: entries.filter(
        (entry) => entry.hasStartInTheRecording,
      ).length,
      withAStartInItsOwnFrame: entries.filter(
        (entry) => entry.hasStartInItsOwnFrame,
      ).length,
    },
    reading:
      'every NavigationSkipped entry the recording carries is recorded with its id, its url and whether that id carries a start entry, in the whole recording and in the entry own frame; the two readings differ because each frame is one probe run, and the difference is recorded rather than averaged away',
  };
}

// ---------------------------------------------------------------- the record ----

/** @type {Record<string, any> | null} */
let MEASURED = null;

/**
 * The three measurements, taken once per run. Each is a set of git reads over the same head, so a
 * second read would only repeat them; one object also means every assertion compares against the
 * same reading rather than against a fresh one that could have moved underneath it.
 *
 * @returns {Record<string, any>}
 */
function derivedSections() {
  if (MEASURED === null) {
    MEASURED = {
      archiveReferences: deriveArchiveReferences(),
      fixRecord: deriveFixRecord(),
      skippedNavigations: deriveSkippedNavigations(),
      // T004's three sections: the two checks driven on their instances and their controls, the suite
      // diff against the head the intent measured at, and the tree the project verify runs.
      drivenChecks: derivedDrivenChecks(),
      suiteDiff: deriveSuiteDiff(),
      wholeTree: deriveWholeTree(),
    };
  }
  return MEASURED;
}

/**
 * Everything this run derives, with the capture block on top. Nothing here copies a derived value
 * forward, so a field the derivation stops producing shows up as a divergence against the recording
 * rather than as a silent pass.
 *
 * @param {string} at the write time, stamped only when a write happens
 * @param {number | null} recordedAt the time already on disk, carried when nothing moved
 * @returns {Record<string, any>}
 */
function derive(at, recordedAt) {
  const measured = derivedSections();
  return {
    ...measured,
    capture: {
      task: 'T001',
      command: ARMED_CAPTURE_COMMAND,
      check: CHECK_COMMAND,
      records: RECORD_REL,
      criteria: CRITERIA,
      remeasured: sectionsOf(measured),
      reading:
        'an armed run re-measures all three sections from the repository it is standing in: the suites git tracks, the range git records for the milestone, and the recorded navigation stream with its event types read from the installed router chunk. A default run reads the same three measurements back and asserts the recording is exactly what this head derives.',
      [VOLATILE_CAPTURE_FIELD]: recordedAt === null ? at : recordedAt,
    },
  };
}

/** The record's own shape and provenance: the fields no reading of the tree can settle. */
function assertShape(record) {
  if (!isObject(record)) fail('the recording is not an object');
  if (record.schema !== 'm044-gate-shapes/v1') {
    fail(`the recording schema is ${JSON.stringify(record.schema)}`);
  }
  if (record.milestone !== 'gate-integrity') {
    fail(`the recording milestone is ${JSON.stringify(record.milestone)}`);
  }
  if (record.task !== 'T001') {
    fail(`the recording task is ${JSON.stringify(record.task)}`);
  }
  for (const key of ['title', 'question', 'verdict']) {
    if (typeof record[key] !== 'string' || record[key].trim() === '') {
      fail(`missing the recording's ${key}`);
    }
  }
  const capture = record.capture;
  if (!isObject(capture)) {
    fail(
      'the record carries no capture block: it has never been re-derived behind the opt-in switch',
    );
  }
  if (capture.command !== ARMED_CAPTURE_COMMAND) {
    fail(
      `capture.command is ${JSON.stringify(capture.command)}; the armed form is ${JSON.stringify(ARMED_CAPTURE_COMMAND)}`,
    );
  }
  if (capture.check !== CHECK_COMMAND) {
    fail(`capture.check is ${JSON.stringify(capture.check)}`);
  }
  if (capture.records !== RECORD_REL) {
    fail(`capture.records is ${JSON.stringify(capture.records)}`);
  }
  if (JSON.stringify(capture.criteria) !== JSON.stringify(CRITERIA)) {
    fail(`capture.criteria is ${JSON.stringify(capture.criteria)}`);
  }
  if (
    typeof capture[VOLATILE_CAPTURE_FIELD] !== 'string' ||
    !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?Z$/.test(
      capture[VOLATILE_CAPTURE_FIELD],
    )
  ) {
    fail(
      `capture.${VOLATILE_CAPTURE_FIELD} is ${String(capture[VOLATILE_CAPTURE_FIELD])}, not the time the file was written`,
    );
  }
  if (!Array.isArray(capture.remeasured) || capture.remeasured.length === 0) {
    fail('capture.remeasured is empty, so the record does not say what moved');
  }
}

/**
 * `examined: 0` is a failed measurement, never a clean result. Stated once, so every section is held
 * to it and a section that measured nothing reddens rather than passing.
 *
 * @param {any} section
 * @param {string} what
 * @returns {void}
 */
function assertExamined(section, what) {
  if (!isObject(section)) fail(`missing ${what}`);
  if (typeof section.command !== 'string' || section.command.trim() === '') {
    fail(`${what} states no command, so nothing says what produced it`);
  }
  if (section.examined === 0) {
    fail(
      `${what} examined 0 input(s), which is a failed measurement and not a clean result: ${section.command}`,
    );
  }
  if (typeof section.examined !== 'number' || section.examined < 0) {
    fail(`${what} records examined ${JSON.stringify(section.examined)}`);
  }
}

/**
 * One archive-reference measurement against another, entry by entry, so a disagreement names the
 * file, the line and the path rather than a pair of arrays. This is the comparator the mutant has to
 * redden, which is why it is written per entry instead of as one `deepEqual`.
 *
 * @param {any} recorded
 * @param {any} derived
 * @returns {string[]}
 */
function compareArchiveReferences(recorded, derived) {
  /** @type {string[]} */
  const problems = [];
  if (!isObject(recorded))
    return ['the recorded archiveReferences section is missing'];
  for (const field of [
    'command',
    'suiteSelection',
    'filesExamined',
    'suitesExamined',
    'examined',
    'movedSubtrees',
    'counts',
    'sites',
  ]) {
    const left = canonicalJson(recorded[field]);
    const right = canonicalJson(derived[field]);
    if (left !== right)
      problems.push(`archiveReferences.${field}: ${left} -> ${right}`);
  }
  const rows = Array.isArray(recorded.references) ? recorded.references : [];
  const mine = Array.isArray(derived.references) ? derived.references : [];
  if (rows.length !== mine.length) {
    problems.push(
      `archiveReferences.references: ${rows.length} row(s) recorded -> ${mine.length} row(s) derived`,
    );
  }
  const key = (/** @type {any} */ row) =>
    `${row?.file}:${row?.line}:${row?.path ?? 'no-path'}`;
  const mineByKey = new Map(mine.map((row) => [key(row), row]));
  for (const row of rows) {
    const other = mineByKey.get(key(row));
    if (other === undefined) {
      problems.push(
        `${row?.file}:${row?.line} names ${JSON.stringify(row?.path)} and the derivation does not`,
      );
      continue;
    }
    if (row.class !== other.class) {
      problems.push(
        `${row.file}:${row.line} ${String(row.path)} is recorded ${row.class} (${row.site}) and the tree derives ${other.class} (${other.site})`,
      );
    }
    if (row.reason !== other.reason) {
      problems.push(
        `${row.file}:${row.line} reason: ${row.reason} -> ${other.reason}`,
      );
    }
    if (row.site !== other.site) {
      problems.push(
        `${row.file}:${row.line} site: ${row.site} -> ${other.site}`,
      );
    }
    for (const field of ['root', 'construct']) {
      const left = JSON.stringify(row[field]);
      const right = JSON.stringify(other[field]);
      if (left !== right) {
        problems.push(`${row.file}:${row.line} ${field}: ${left} -> ${right}`);
      }
    }
  }
  return problems;
}

/**
 * The record's claims this file can check without re-deriving everything: the classes are the three
 * the contract names, every entry carries a file, a line, a class and a reason, the counts are the
 * counts, and at least one reference is decided each way - a measurement that found no reference of
 * either class would be a rule nobody has evidence for.
 *
 * @param {any} section
 * @returns {void}
 */
function assertArchiveReferencesShape(section) {
  assertExamined(section, 'archiveReferences');
  const rows = section.references;
  if (!Array.isArray(rows) || rows.length === 0) {
    fail('archiveReferences carries no reference, so nothing was enumerated');
  }
  if (rows.length !== section.examined) {
    fail(
      `archiveReferences.examined is ${section.examined} and it carries ${rows.length} reference(s)`,
    );
  }
  for (const row of rows) {
    if (typeof row.file !== 'string' || row.file === '') {
      fail('an archive reference names no file');
    }
    if (typeof row.line !== 'number' || row.line < 1) {
      fail(`${row.file}: a reference records line ${JSON.stringify(row.line)}`);
    }
    if (!CLASSES.includes(row.class)) {
      fail(
        `${row.file}:${row.line} carries class ${JSON.stringify(row.class)}`,
      );
    }
    if (typeof row.reason !== 'string' || row.reason.trim() === '') {
      fail(
        `${row.file}:${row.line} carries no reason for ${row.class}, so its class is a guess`,
      );
    }
    if (row.class === 'archived-by-the-move') {
      const subtree = String(row.path).split('/')[1];
      if (!section.movedSubtrees.includes(subtree)) {
        fail(
          `${row.file}:${row.line} is ${row.class} and its path ${String(row.path)} sits under a subtree the archive move does not relocate`,
        );
      }
      // A path built segment by segment is this repository's only when the root it is built on is
      // the one the suite's own module resolves. Checked against that file's own bindings, so a
      // live reference to a scratch tree cannot be recorded as a defect.
      if (row.site === 'segment') {
        const source = readFileSync(join(ROOT, row.file), 'utf8');
        if (
          typeof row.root !== 'string' ||
          !moduleRoots(source).has(row.root)
        ) {
          fail(
            `${row.file}:${row.line} is ${row.class} and its construction names ${JSON.stringify(row.root)}, which that file does not bind to its own module root`,
          );
        }
      }
    }
    if (row.class === 'deliberate-archive-read') {
      if (!String(row.path).startsWith('.project/archive')) {
        fail(
          `${row.file}:${row.line} is ${row.class} and its path ${String(row.path)} names no archive path`,
        );
      }
    }
  }
  for (const name of CLASSES) {
    if (
      section.counts?.[name] !== rows.filter((row) => row.class === name).length
    ) {
      fail(
        `archiveReferences.counts.${name} is ${JSON.stringify(section.counts?.[name])} and ${rows.filter((row) => row.class === name).length} row(s) carry it`,
      );
    }
  }
  const undecided = rows.filter((row) => row.class === 'undecided');
  if (
    undecided.length > 0 &&
    !undecided.every((row) => row.reason.length > 0)
  ) {
    fail('an undecided reference carries no reason, so it is a guess');
  }
}

/**
 * The fix-record section's own shape, and the two facts T001's AC2 is written about: the range
 * carries nothing for the claimed path, and the tree carries the setting the claim says it changed.
 *
 * @param {any} section
 * @returns {void}
 */
function assertFixRecordShape(section) {
  assertExamined(section, 'fixRecord');
  if (!isObject(section.claim)) fail('fixRecord carries no claim');
  if (section.claim.named !== CLAIMED_PATH) {
    fail(`fixRecord.claim.named is ${JSON.stringify(section.claim.named)}`);
  }
  if (!Array.isArray(section.claim.statusesInTheRange)) {
    fail('fixRecord.claim carries no statusesInTheRange list');
  }
  if (section.claim.inRange !== section.claim.statusesInTheRange.length > 0) {
    fail(
      `fixRecord.claim.inRange is ${JSON.stringify(section.claim.inRange)} and ${section.claim.statusesInTheRange.length} status row(s) carry the claimed path`,
    );
  }
  if (!isObject(section.range)) fail('fixRecord carries no range');
  for (const end of ['base', 'head']) {
    const value = section.range[end];
    if (
      !isObject(value) ||
      !/^[0-9a-f]{40}$/.test(String(value.sha)) ||
      !String(value.subject).startsWith('ship:')
    ) {
      fail(
        `fixRecord.range.${end} is not a ship commit: ${JSON.stringify(value)}`,
      );
    }
  }
  const tree = section.tree;
  if (!isObject(tree) || !isObject(tree.atCommit)) {
    fail('fixRecord carries no tree reading');
  }
  if (typeof tree.atCommit.cache !== 'boolean') {
    fail(
      `fixRecord.tree.atCommit.cache is ${JSON.stringify(tree.atCommit.cache)}`,
    );
  }
  if (typeof tree.workingTree?.cache !== 'boolean') {
    fail(
      `fixRecord.tree.workingTree.cache is ${JSON.stringify(tree.workingTree?.cache)}`,
    );
  }
  if (tree.atCommit.commit?.startsWith(MEASURED_HEAD) !== true) {
    fail(
      `fixRecord.tree.atCommit.commit is ${JSON.stringify(tree.atCommit.commit)} and the measurement was taken at ${MEASURED_HEAD}`,
    );
  }
  const rename = section.rename;
  if (!isObject(rename) || !isObject(rename.recorded)) {
    fail('fixRecord carries no rename pair');
  }
  if (!/^R\d+$/.test(String(rename.recorded.status))) {
    fail(
      `fixRecord.rename.recorded.status is ${JSON.stringify(rename.recorded.status)}, which is not a rename`,
    );
  }
  if (
    typeof rename.recorded.from !== 'string' ||
    typeof rename.recorded.to !== 'string' ||
    rename.recorded.from === rename.recorded.to
  ) {
    fail(
      `fixRecord.rename.recorded is not a pair of names: ${JSON.stringify(rename.recorded)}`,
    );
  }
  if (!Array.isArray(rename.recorded.names)) {
    fail('the rename pair does not carry both of its names as a list');
  }
  if (rename.presentAtTheHead?.liveNamePresent !== false) {
    fail(
      `the rename's old name is recorded as present at ${MEASURED_HEAD}: ${JSON.stringify(rename.presentAtTheHead)}`,
    );
  }
  if (rename.presentAtTheHead?.archiveNamePresent !== true) {
    fail(
      `the rename's new name is recorded as absent at ${MEASURED_HEAD}: ${JSON.stringify(rename.presentAtTheHead)}`,
    );
  }
  if (!Array.isArray(section.claims) || section.claims.length === 0) {
    fail('fixRecord examined no claim');
  }
  if (!Array.isArray(section.findings)) {
    fail('fixRecord carries no findings list');
  }
}

/**
 * The skipped-navigation section's own shape, and the fact T001's AC3 is written about: every entry
 * carries an id, a url and the start reading, and the count found by event type equals the count
 * found by class name - a wrong type number would otherwise quietly examine nothing.
 *
 * @param {any} section
 * @returns {void}
 */
function assertSkippedNavigationsShape(section) {
  assertExamined(section, 'skippedNavigations');
  if (!Array.isArray(section.entries) || section.entries.length === 0) {
    fail(
      'skippedNavigations carries no NavigationSkipped entry, so the shape the narrator drops was not found in the stream',
    );
  }
  if (section.counts.skippedByType !== section.entries.length) {
    fail(
      `skippedNavigations.counts.skippedByType is ${JSON.stringify(section.counts.skippedByType)} and it carries ${section.entries.length} entry(ies)`,
    );
  }
  if (section.counts.skippedByType !== section.counts.skippedByClass) {
    fail(
      `the stream carries ${section.counts.skippedByType} NavigationSkipped event(s) by type ${section.skippedType} and ${section.counts.skippedByClass} by class name, so the type number and the class disagree`,
    );
  }
  for (const entry of section.entries) {
    if (typeof entry.id !== 'number') {
      fail(
        `${entry.frame}: a NavigationSkipped entry records id ${JSON.stringify(entry.id)}`,
      );
    }
    if (typeof entry.url !== 'string' || entry.url === '') {
      fail(`${entry.frame}: NavigationSkipped id ${entry.id} records no url`);
    }
    if (typeof entry.hasStartInTheRecording !== 'boolean') {
      fail(
        `${entry.frame}: NavigationSkipped id ${entry.id} records no start reading`,
      );
    }
    if (entry.hasStartInTheRecording !== entry.startFrames.length > 0) {
      fail(
        `${entry.frame}: hasStartInTheRecording is ${String(entry.hasStartInTheRecording)} and ${entry.startFrames.length} frame(s) carry a start for id ${entry.id}`,
      );
    }
    if (
      entry.hasStartInItsOwnFrame !== entry.startFrames.includes(entry.frame)
    ) {
      fail(
        `${entry.frame}: hasStartInItsOwnFrame disagrees with the start frames it lists`,
      );
    }
  }
  const withStart = section.entries.filter(
    (entry) => entry.hasStartInTheRecording,
  ).length;
  if (section.counts.withAStartInTheRecording !== withStart) {
    fail(
      `skippedNavigations.counts.withAStartInTheRecording is ${JSON.stringify(section.counts.withAStartInTheRecording)} and ${withStart} entry(ies) carry one`,
    );
  }
}

/**
 * The whole check of one record: its shape, the three sections' own claims, and every value the
 * derivation can settle compared entry by entry.
 *
 * @param {any} recorded
 * @param {any} derived
 * @param {{ text?: string }} [options]
 * @returns {any}
 */
function validateRecord(recorded, derived, options = {}) {
  assertShape(recorded);
  assertArchiveReferencesShape(recorded.archiveReferences);
  assertFixRecordShape(recorded.fixRecord);
  assertSkippedNavigationsShape(recorded.skippedNavigations);
  const problems = [
    ...compareArchiveReferences(
      recorded.archiveReferences,
      derived.archiveReferences,
    ),
  ];
  for (const field of ['fixRecord', 'skippedNavigations']) {
    const left = JSON.stringify(recorded[field]);
    const right = JSON.stringify(derived[field]);
    if (left !== right) {
      problems.push(
        `${field} is not what this head derives: the recorded section and the derived one first differ at ${JSON.stringify(firstDifference(recorded[field], derived[field], '') || field)}`,
      );
    }
  }
  if (problems.length > 0) {
    fail(
      `the recording disagrees with this run's derivation at ${problems.length} value(s): ${problems.slice(0, 8).join('; ')}`,
    );
  }
  if (options.text !== undefined) assertCanonical(options.text, recorded);
  return recorded;
}

/**
 * The first place two values differ, as `path: recorded -> derived`. Arrays are walked row by row.
 *
 * @param {any} left
 * @param {any} right
 * @param {string} at
 * @returns {string}
 */
function firstDifference(left, right, at) {
  if (Array.isArray(left) && Array.isArray(right)) {
    if (left.length !== right.length) {
      return `${at}: ${left.length} row(s) -> ${right.length} row(s)`;
    }
    for (let index = 0; index < left.length; index += 1) {
      const found = firstDifference(
        left[index],
        right[index],
        `${at}[${index}]`,
      );
      if (found !== '') return found;
    }
    return '';
  }
  if (isObject(left) && isObject(right)) {
    for (const key of [
      ...new Set([...Object.keys(left), ...Object.keys(right)]),
    ]) {
      const found = firstDifference(
        left[key],
        right[key],
        at === '' ? key : `${at}.${key}`,
      );
      if (found !== '') return found;
    }
    return '';
  }
  if (JSON.stringify(left) === JSON.stringify(right)) return '';
  return `${at}: ${JSON.stringify(left)} -> ${JSON.stringify(right)}`;
}

/**
 * The recording on disk must be the canonical serialisation of its own record, or a re-capture would
 * not reproduce these bytes.
 *
 * @param {string} text
 * @param {any} record
 * @returns {void}
 */
function assertCanonical(text, record) {
  const expected = canonical(record);
  if (text === expected) return;
  let at = 0;
  while (at < text.length && text[at] === expected[at]) at += 1;
  fail(
    `the recording is not the canonical serialisation of its record: the two agree for ${at} character(s) and then ${JSON.stringify(text.slice(at, at + 24))} sits where ${JSON.stringify(expected.slice(at, at + 24))} belongs`,
  );
}

/** @returns {any} */
function recorded() {
  return readJson(RECORD_PATH, 'the measurement has not been recorded');
}

// ------------------------------------------------------------------- capture ----

/**
 * The armed capture: re-derive, compare, write only when a value moved. A file that is current and
 * canonical is not touched at all, which is what makes two armed runs byte-identical.
 *
 * @param {string} path
 * @param {string} at
 * @returns {{ wrote: boolean, before: string, after: string, moved: string[] }}
 */
function capture(path, at) {
  const present = existsSync(path);
  const text = present ? readText(path, 'the recording has not been made') : '';
  const before = present ? sha256(text) : null;
  const record = present ? JSON.parse(text) : {};
  const recordedAt = record.capture?.[VOLATILE_CAPTURE_FIELD] ?? null;
  const candidate = {
    schema: 'm044-gate-shapes/v1',
    milestone: 'gate-integrity',
    task: 'T001',
    title: TITLE,
    question: QUESTION,
    verdict: VERDICT,
    ...derive(at, recordedAt),
  };
  /** @type {string[]} */
  const moved = [];
  if (present) {
    const drift = firstDifference(record, candidate, '');
    if (drift !== '') moved.push(drift);
    if (text !== canonical(record)) {
      moved.push('the file is not the canonical serialisation of its record');
    }
  } else {
    moved.push('the recording had not been made');
  }
  if (moved.length === 0) {
    return { wrote: false, before, after: before, moved };
  }
  candidate.capture[VOLATILE_CAPTURE_FIELD] = at;
  const bytes = canonical(candidate);
  // Never write a record that would fail its own check.
  const check = JSON.parse(bytes);
  check.capture[VOLATILE_CAPTURE_FIELD] = recordedAt ?? at;
  validateRecord(check, derive(at, check.capture[VOLATILE_CAPTURE_FIELD]));
  writeFileSync(path, bytes);
  return {
    wrote: true,
    before,
    after: sha256(readFileSync(path)),
    moved,
  };
}

// ------------------------------------------------------------ the armed run ----
//
// Declared first, so an armed run captures before the read-only pins read the file back: the same
// pins then prove the freshly written recording is still the one this head derives.

if (ARMED) {
  test('armed: re-derive, write only what moved, and a second run changes no byte', (t) => {
    // This capture counts each task's own ## Log, so a capture taken before the Log is written cannot
    // agree with the verify that follows it. Refuse rather than write a record born stale.
    const owned = derivedSections().fixRecord?.tasks ?? [];
    const logged = owned.filter((row) => String(row.log ?? '').trim() !== '');
    if (owned.length > 0 && logged.length === 0) {
      assert.fail(
        'armed capture refused: the fix-record census reads this milestone task ## Log and none is written yet, so the recording would be born stale. Write the Log first. Nothing was written to research/raw/m044-gate-shapes.json.',
      );
    }
    const first = capture(RECORD_PATH, new Date().toISOString());
    t.diagnostic(
      first.wrote
        ? `armed run wrote ${RECORD_REL}; moved: ${first.moved.slice(0, 6).join('; ')}`
        : 'armed run: nothing moved, nothing written',
    );
    assert.equal(
      first.after,
      sha256(readFileSync(RECORD_PATH)),
      'the bytes the armed run reports are not the bytes on disk',
    );
    const second = capture(RECORD_PATH, new Date().toISOString());
    assert.equal(
      second.wrote,
      false,
      `the second armed run wrote, and nothing had moved: ${second.moved.slice(0, 4).join('; ')}`,
    );
    assert.equal(
      second.after,
      first.after,
      'a second armed run changed the recording, so the re-capture is not idempotent',
    );
    t.diagnostic(
      `armed idempotence: ${readFileSync(RECORD_PATH).length} bytes, sha256 ${second.after} before and after the second run`,
    );
    // The armed run is the only writer this suite has; the read-only pin below holds the bytes it
    // left, so an armed run is a capture rather than a failure of the read-only assertion.
    baseline = sha256(readFileSync(RECORD_PATH));
  });
}

// ------------------------------------------------------------ the default run ----

test('E6: a default run is a read: the recording hashes the same before and after', (t) => {
  const now = sha256(readFileSync(RECORD_PATH));
  t.diagnostic(
    `${RECORD_REL} at load: ${readFileSync(RECORD_PATH).length} bytes, sha256 ${baseline}`,
  );
  t.diagnostic(`${RECORD_REL} after the run: sha256 ${now}`);
  assert.equal(
    now,
    baseline,
    `${RECORD_REL} changed during this run, so the suite is not read-only`,
  );
  assert.equal(WOULD_WRITE.length, 1, 'the file list must name what it writes');
  assert.equal(WOULD_WRITE[0]?.path, RECORD_PATH);
  t.diagnostic(
    `an armed run would write: ${WOULD_WRITE.map((file) => displayPath(file.path)).join(', ')} - ${ARMED_CAPTURE_COMMAND}`,
  );
});

test('the recording is the canonical serialisation of its own record', () => {
  const text = stripBom(readFileSync(RECORD_PATH, 'utf8'));
  assertCanonical(text, JSON.parse(text));
});

test('the recording still re-derives from the tree, the range and the stream this head carries', (t) => {
  const text = stripBom(readFileSync(RECORD_PATH, 'utf8'));
  const record = JSON.parse(text);
  const derived = derive('a run that found nothing to move', null);
  const checked = { ...derived };
  checked.capture = record.capture;
  assert.doesNotThrow(
    () =>
      validateRecord(record, checked, {
        text,
      }),
    'the committed recording must be what this head derives',
  );
  const references = record.archiveReferences;
  t.diagnostic(
    `archiveReferences: ${references.examined} reference(s) in ${references.suitesExamined} suite(s) of ${references.filesExamined} listed file(s); ${JSON.stringify(references.counts)}`,
  );
  t.diagnostic(
    `fixRecord: ${record.fixRecord.claimsExamined} claim(s) in ${record.fixRecord.tasksExamined} task log(s) over ${record.fixRecord.examined} changed path(s); ${CLAIMED_PATH} in range: ${String(record.fixRecord.claim.inRange)}; tree cache at ${MEASURED_HEAD}: ${String(record.fixRecord.tree.atCommit.cache)}`,
  );
  t.diagnostic(
    `skippedNavigations: ${record.skippedNavigations.entries.length} NavigationSkipped entry(ies) among ${record.skippedNavigations.examined} event(s) in ${record.skippedNavigations.framesExamined} frame(s); ${JSON.stringify(record.skippedNavigations.counts)}`,
  );
});

// ------------------------------------------------------------- AC1: archive ----

test('every .project reference is enumerated and classified, and each class names the path it resolves', () => {
  const derived = derivedSections().archiveReferences;
  assert.doesNotThrow(() => assertArchiveReferencesShape(derived));

  const decided = derived.references.filter((row) => row.class !== 'undecided');
  assert.ok(
    decided.some((row) => row.class === 'archived-by-the-move'),
    'no reference resolves to a live .project path the archive move relocates, so the first class has no evidence in this tree',
  );
  assert.ok(
    decided.some((row) => row.class === 'deliberate-archive-read'),
    'no reference names .project/archive on purpose, so the second class has no evidence in this tree',
  );

  // The two shapes the brief names, found by the path they resolve rather than by a literal grep:
  // a `join(ROOT, '.project', ...)` construction is caught, and a deliberate archive read is not
  // reported as a live reference.
  const constructed = derived.references.filter(
    (row) => row.site === 'segment' && row.path !== '.project',
  );
  assert.ok(
    constructed.length > 0,
    'no reference is built from a .project segment, so a scan that only read whole literals would have passed this tree',
  );
  const archiveRead = derived.references.find(
    (row) =>
      row.class === 'deliberate-archive-read' &&
      row.site === 'segment' &&
      /error-boundary-capture/.test(row.file),
  );
  assert.ok(
    archiveRead,
    'the deliberate archive read in scripts/error-boundary-capture.test.mjs is not recorded as an archive read',
  );
  const source = readFileSync(join(ROOT, archiveRead.file), 'utf8').split('\n');
  assert.match(
    source[archiveRead.line - 1] ?? '',
    /join\(/,
    `the recorded line ${archiveRead.file}:${archiveRead.line} must be the line that opens the join() the reference is built in`,
  );
  assert.ok(
    archiveRead.path.startsWith('.project/archive/'),
    `${archiveRead.path} must be an archive path`,
  );

  // Every undecided reference is named with its reason, and every reason is a sentence about this
  // tree rather than a placeholder.
  for (const row of derived.references.filter((r) => r.class === 'undecided')) {
    assert.ok(
      row.reason.length > 40,
      `${row.file}:${row.line} is undecided and its reason is not a statement: ${JSON.stringify(row.reason)}`,
    );
  }
});

// ------------------------------------------------- AC2: the fix record ----

test('the M035 nx.json claim is absent from its range, and the tree fact is a separate field', () => {
  const derived = derivedSections().fixRecord;
  assert.doesNotThrow(() => assertFixRecordShape(derived));

  assert.deepEqual(
    derived.claim.statusesInTheRange,
    [],
    `the range must carry nothing for ${CLAIMED_PATH}, and it carried ${JSON.stringify(derived.claim.statusesInTheRange)}`,
  );
  assert.equal(
    derived.claim.inRange,
    false,
    `the recorded claim must be absent from the range it is held against`,
  );
  assert.equal(
    derived.tree.atCommit.cache,
    true,
    `the tree at ${MEASURED_HEAD} must carry ${CACHE_SETTING} with cache true, which is the fact the claim contradicts`,
  );
  assert.ok(
    derived.claims.some((claim) => claim.inRange),
    'no claim in the record matches a path the range carries, so the measurement would report every claim absent',
  );
  assert.ok(
    derived.findings.some(
      (finding) =>
        finding.named === CLAIMED_PATH && finding.presentInTheTree === true,
    ),
    `the absent claim must be recorded as a path that exists in the tree, or it is not the defect this measurement reproduces`,
  );
  assert.equal(
    derived.rename.recorded.status.startsWith('R'),
    true,
    'the rename pair is recorded with a rename status',
  );
});

test('a rename is recorded as the pair it produces, and the M035 range carries none', () => {
  const derived = derivedSections().fixRecord;
  const pair = derived.rename.recorded;
  assert.deepEqual(
    Object.keys(pair).sort(),
    ['from', 'names', 'status', 'to'],
    'the rename is recorded as its status and both of its names',
  );
  assert.deepEqual(
    pair.names,
    [pair.from, pair.to],
    'the pair states both names, in the order the status carries them',
  );
  assert.notEqual(pair.from, pair.to, 'a rename names two different paths');
  // The pair is one path's two states at one commit: the live name is gone there and the archive
  // copy is there, which is the fact the archive move makes true of every reference measurement 1
  // calls `archived-by-the-move`.
  assert.equal(
    derived.rename.presentAtTheHead.liveNamePresent,
    false,
    `the rename's old name must be absent at ${MEASURED_HEAD}`,
  );
  assert.equal(
    derived.rename.presentAtTheHead.archiveNamePresent,
    true,
    `the rename's new name must be present at ${MEASURED_HEAD}`,
  );
  assert.match(
    derived.rename.note,
    /carries 0 rename row\(s\)/,
    `the M035 range's own rename count is recorded rather than assumed: ${derived.rename.note}`,
  );
});

// --------------------------------------------- AC3: the skipped navigations ----

test('every NavigationSkipped entry is recorded with its id, its url and its start reading', () => {
  const derived = derivedSections().skippedNavigations;
  assert.doesNotThrow(() => assertSkippedNavigationsShape(derived));
  const stream = readJson(NAVIGATION_PATH, 'the M041 recording');
  const frames = navigationFrames(stream);
  for (const entry of derived.entries) {
    const frame = frames.find((candidate) => candidate.frame === entry.frame);
    assert.ok(frame, `${entry.frame} is not a frame of the recording`);
    assert.ok(
      frame.events.some(
        (event) =>
          event.type === derived.skippedType &&
          event.payload?.id === entry.id &&
          event.payload?.url === entry.url,
      ),
      `${entry.frame} carries no NavigationSkipped with id ${entry.id} and url ${entry.url}`,
    );
  }
  assert.equal(
    derived.eventTypesFrom,
    CHUNK_REL,
    'the event-type numbers are read from the installed router chunk rather than written here',
  );
});

// --------------------------------------------------- AC4: nothing examined ----

test('a measurement that examined nothing is a failure, and every section states its command', () => {
  const record = recorded();
  for (const [name, what] of [
    ['archiveReferences', 'archiveReferences'],
    ['fixRecord', 'fixRecord'],
    ['skippedNavigations', 'skippedNavigations'],
  ]) {
    const section = record[name];
    assert.equal(
      typeof section.command,
      'string',
      `${what} must state the command that produced it`,
    );
    assert.ok(section.examined > 0, `${what}.examined is ${section.examined}`);
    const zeroed = clone(section);
    zeroed.examined = 0;
    assert.throws(
      () => assertExamined(zeroed, what),
      new RegExp(`${what} examined 0 input`),
      `${what} must treat examined: 0 as a failure rather than a clean result`,
    );
  }
  // And the whole record's check refuses the same shape, so the refusal is load-bearing rather than
  // a test beside it.
  const zeroed = clone(record);
  zeroed.skippedNavigations.examined = 0;
  assert.throws(
    () => validateRecord(zeroed, zeroed),
    /skippedNavigations examined 0 input/,
    'a record whose measurement examined nothing must not validate',
  );
});

// ---------------------------------------------------------------- mutants ----

test('a planted misclassification reddens the archive-reference pin and names the file', (t) => {
  const record = recorded();
  const derived = derivedSections().archiveReferences;
  assert.doesNotThrow(
    () => compareArchiveReferences(record.archiveReferences, derived),
    'the untouched record must pass the comparator first',
  );
  const planted = clone(record.archiveReferences);
  // The victim is another suite's archive read, not this file's own: the mutant must redden a file
  // the rule is written for, and a mutant that only moved this suite's own row would prove less.
  const victim =
    planted.references.find(
      (row) =>
        row.class === 'deliberate-archive-read' &&
        row.file === 'scripts/error-boundary-capture.test.mjs',
    ) ??
    planted.references.find((row) => row.class === 'deliberate-archive-read');
  assert.ok(victim, 'the record must carry an archive read to misclassify');
  victim.class = 'archived-by-the-move';
  victim.reason = 'planted: an archive read called a live reference';

  let message = '';
  try {
    const problems = compareArchiveReferences(planted, derived);
    assert.deepEqual(problems, []);
  } catch (error) {
    message = error instanceof Error ? error.message : String(error);
  }
  t.diagnostic(`mutant failure: ${message}`);
  assert.match(
    message,
    new RegExp(
      `${escapeForRegExp(victim.file)}:${victim.line} .*is recorded archived-by-the-move`,
    ),
    `the mutant must redden the comparator naming ${victim.file}:${victim.line}; it produced ${JSON.stringify(message.slice(0, 240))}`,
  );
});

test('the arming gate guards the one write, and the suite spawns nothing but read-only git', () => {
  const source = readText(SELF_PATH, 'this file');
  const gate = source.indexOf(['if (ARM', 'ED) {'].join(''));
  assert.notEqual(gate, -1, 'the arming gate is not in this file');

  // One write, inside `capture`, and `capture` is called from nowhere but the gate: the gate is
  // what makes the write reachable, and this is the proof that no other call site can.
  const write = ['writeFile', 'Sync', '('].join('');
  assert.equal(
    source.split(write).length - 1,
    1,
    'this suite writes its record in exactly one place',
  );
  const call = ['capture(RECORD', '_PATH'].join('');
  let at = source.indexOf(call);
  let calls = 0;
  while (at !== -1) {
    calls += 1;
    assert.ok(
      at > gate,
      `${call} is called outside the M044_CAPTURE gate, so a default run would write`,
    );
    at = source.indexOf(call, at + call.length);
  }
  assert.ok(calls >= 2, 'the gate must actually capture, twice');

  // Every child process is one read-only git invocation, from the one helper.
  const spawn = ['spawn', 'Sync('].join('');
  assert.equal(
    source.split(spawn).length - 1,
    1,
    'this suite spawns from one place, so every read is named by the same helper',
  );
  const helper = source.slice(source.indexOf('function git('));
  assert.match(
    helper.slice(0, 400),
    /spawnSync\('git'/,
    'the one spawn must be a git read rather than a shell, a browser or a server',
  );

  // No browser, no server, no port: the three measurements are text, git and a recorded stream.
  for (const needle of [
    ['puppe', 'teer'].join(''),
    ['play', 'wright'].join(''),
    ['createServer', '('].join(''),
    ['chrome-remote', '-interface'].join(''),
  ]) {
    assert.equal(
      source.includes(needle),
      false,
      `this suite must drive no browser and bind no port, and it names ${needle}`,
    );
  }
});

// ================== T002: the archive-path and the fix-record checks (SC1, SC2, SC5) ==================
//
// The two checks T003 wires into the gate, held against the rows T001 measured rather than against
// strings written here: the record's own `archived-by-the-move` rows are the live paths, its
// `deliberate-archive-read` rows are the archived ones, and M035's range is the claim list that
// carries a file change the range never made. A dot-project path is spelled through `DOTTED`
// throughout, because the record enumerates this file's own references by line: an added reference,
// or an added line above one, would move a count or a key behind the record's back. Everything
// below is therefore appended after the last line the record pins.

import { mkdirSync, mkdtempSync, rmSync } from 'node:fs';
import { writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import {
  MUTANTS,
  checkArchivePaths,
  checkFixRecord,
  gate,
  main,
  shipRange,
  workRange,
} from './gate-integrity.mjs';

/** The first characters of a dot-project path, kept apart so no added line is a reference. */
const DOTTED = '.' + 'project';

/** The milestone whose own archive move the archive-path check is pointed at. */
const LIVE_MILESTONE = 'M044';

/** The two suites the record and the check agree name the same live path, one naming it and one reading it. */
const NAMING_SUITE = 'scripts/overlay-verdict-claims.test.mjs';
const READING_SUITE = 'scripts/navigation-capture.test.mjs';

/** The archive-path report over this repository, derived once: the check reads 141 suites. */
let archiveReport = null;

/**
 * @returns {any}
 */
function archiveCheck() {
  if (archiveReport === null) {
    archiveReport = checkArchivePaths({
      root: ROOT,
      milestone: LIVE_MILESTONE,
    });
  }
  return archiveReport;
}

/** The reference rows T001 recorded, which is the enumeration every assertion below is driven from. */
function referenceRows() {
  return recorded().archiveReferences.references;
}

/** One row's identity in the record and in the check: the file, the line and the path it resolves. */
function rowKey(/** @type {any} */ row) {
  return `${String(row?.file)}:${String(row?.line)}:${String(row?.path ?? 'no-path')}`;
}

/**
 * The suite the fixture tree is written to, as the four lines every suite needs to bind its own
 * module root: the check resolves `join(ROOT, DOTTED, ...)` against a root the file binds itself.
 *
 * @param {...string} body
 * @returns {string}
 */
function fixtureSuite(...body) {
  return [
    "import { readFileSync } from 'node:fs';",
    "import { dirname, join } from 'node:path';",
    "import { fileURLToPath } from 'node:url';",
    "const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');",
    ...body,
    '',
  ].join('\n');
}

// --------------------------------------------------- AC1: the three halves ----

test('AC1: the live paths this tree carries are all namings, and the four reads T002 measured open none', (t) => {
  const report = archiveCheck();
  const rows = referenceRows();

  // The naming half, from the record's own row: the path is computed and held against an answer,
  // and nothing opens it.
  const named = rows.find(
    (row) => row.class === 'archived-by-the-move' && row.file === NAMING_SUITE,
  );
  assert.ok(
    named,
    `the record must carry the ${NAMING_SUITE} row that only names the live path`,
  );
  const namingRow = report.rows.find(
    (row) => row.file === named.file && row.line === named.line,
  );
  assert.ok(
    namingRow,
    `${named.file}:${named.line} is recorded and the check enumerates no reference there`,
  );
  assert.equal(namingRow.class, 'archived-by-the-move');
  assert.equal(
    namingRow.use,
    'naming',
    `${named.file}:${named.line} resolves the live path ${String(
      named.path,
    )} and only names it, so the check must record a naming rather than a read`,
  );
  assert.ok(
    namingRow.usedBy,
    'a clean row records the use it saw as well as a finding does',
  );
  assert.equal(
    namingRow.verdict,
    'clean',
    `a reference that names the live path is clean: reporting it would redden every milestone after its own archive`,
  );
  assert.equal(
    report.findings.some((finding) => finding.file === named.file),
    false,
    `${named.file} must not be reported, and it was`,
  );

  // The reading half the record measured, named rather than dropped: `scripts/navigation-capture.
  // test.mjs` built the live intent and copied it with `copyFileSync` at its own line 1763. T003
  // repaired that read, and it repaired it further than a resolver: that suite's own pin forbids a
  // claims suite from spelling the intent path at all, so it now asks
  // `scripts/verdict-claims-intent.mjs` for the answer and opens the file at that answer. The live
  // path is therefore not named by that suite any more, which is the strongest form of the fact this
  // half asserts: no live path of the archive move is named there, let alone read.
  const claimsSuite = READING_SUITE;
  assert.deepEqual(
    report.rows
      .filter(
        (row) =>
          row.file === claimsSuite && row.class === 'archived-by-the-move',
      )
      .map((row) => `${row.line} ${String(row.path)}`),
    [],
    `${claimsSuite} must name no live path of its own: the archive-or-live decision belongs to the shared resolver`,
  );
  assert.equal(
    readFileSync(join(ROOT, claimsSuite), 'utf8').includes(
      `${DOTTED}/intent/INTENT.md`,
    ),
    false,
    `${claimsSuite} must not spell the live intent path; it asks the shared resolver instead`,
  );
  assert.match(
    readFileSync(join(ROOT, claimsSuite), 'utf8'),
    /intentPathForMilestone\(ROOT, boundMilestone\(\)\)/,
    `${claimsSuite} must take the intent from the shared resolver`,
  );

  // The live reads T002 measured, each repaired to resolve the path rather than open it. Named one by
  // one, so a repair of two of the three cannot pass as a repair of the set.
  const repaired = [
    'scripts/autonomy-gaps.test.mjs',
    'scripts/docs-audit-disposition.test.mjs',
    'scripts/retired-suites.test.mjs',
  ];
  for (const file of repaired) {
    const live = report.rows.filter(
      (row) => row.file === file && row.class === 'archived-by-the-move',
    );
    assert.ok(
      live.length > 0,
      `${file} must still name the live path the archive move deletes, and the check recorded none`,
    );
    for (const row of live) {
      assert.equal(
        row.use,
        'naming',
        `${row.file}:${String(
          row.line,
        )} opens the live path ${String(row.path)}; T003's repair must resolve it instead`,
      );
      assert.equal(
        row.verdict,
        'clean',
        `${row.file}:${String(row.line)} resolves the path, so the check must record a clean row`,
      );
      for (const field of ['file', 'line', 'claim', 'class', 'use']) {
        assert.ok(
          row[field] !== null && row[field] !== undefined,
          `a row must carry ${field}: ${JSON.stringify(row)}`,
        );
      }
    }
  }

  // The check's own verdict on this tree: no finding at all, and a stated non-zero examined count.
  assert.deepEqual(
    report.findings.map((finding) => `${finding.file}:${String(finding.line)}`),
    [],
    `this milestone's tree must report no live read; the check reported ${report.findings
      .map(
        (finding) =>
          `${finding.file}:${String(finding.line)} ${String(finding.path)}`,
      )
      .join(', ')}`,
  );
  assert.ok(
    report.filesExamined > 0 && report.examined > 0,
    `the check must state what it examined: ${String(
      report.examined,
    )} live reference(s) in ${String(report.filesExamined)} suite(s)`,
  );
  t.diagnostic(
    `archivePaths: ${String(report.examined)} live reference(s) of ${String(
      report.referencesExamined,
    )} in ${String(report.filesExamined)} suite(s); findings: none; repaired: ${repaired.join(
      ', ',
    )}, ${claimsSuite} (asks the shared resolver)`,
  );
});

test('AC1: every class the record decided is the class the check derives, and no row diverges', () => {
  const report = archiveCheck();
  const rows = referenceRows();
  const at = new Map(report.rows.map((row) => [rowKey(row), row]));
  for (const row of rows) {
    assert.ok(
      at.has(rowKey(row)),
      `${row.file}:${row.line} is recorded and the check enumerates no reference there`,
    );
  }
  for (const row of rows.filter((entry) => entry.class !== 'undecided')) {
    const mine = at.get(rowKey(row));
    assert.equal(
      mine.class,
      row.class,
      `${row.file}:${row.line} is recorded ${row.class} and the check derives ${String(
        mine.class,
      )}`,
    );
  }
  // A suite that reads an archived path is clean whatever it does with it: the move writes that
  // path rather than deleting it.
  for (const mine of report.rows.filter(
    (row) => row.class === 'deliberate-archive-read',
  )) {
    assert.equal(
      mine.verdict,
      'clean',
      `${mine.file}:${mine.line} reads an archived path and must be clean`,
    );
  }

  // T002 recorded one divergence here: `scripts/navigation-capture.test.mjs:1595` was undecided in
  // the record - its reader stopped at `import.meta.url`, so a `const ROOT = join(HERE, '..')` root
  // looked like a directory the suite invented - while the check followed the binding and called the
  // row live. T003 repaired that read: the suite takes the intent from `verdict-claims-intent.mjs`
  // and names no live path at all, so the divergence is gone rather than moved. The assertion is the
  // stronger one now — no row at all is decided one way by the record and the other by the check.
  const diverged = rows
    .filter((row) => at.get(rowKey(row))?.class !== row.class)
    .map(
      (row) =>
        `${row.file}:${row.line} is recorded ${row.class} and the check derives ${String(
          at.get(rowKey(row))?.class,
        )}`,
    );
  assert.deepEqual(
    diverged,
    [],
    `the record and the check must decide every reference the same way: ${JSON.stringify(
      diverged,
    )}`,
  );

  // What closed it, named rather than assumed. The suite T002 left undecided names no live path any
  // more - nothing of the archive move's is left there to classify - and the live row T003 repointed
  // instead, the docs audit, is a whole-path literal the archive move deletes, decided the same way by
  // both readers.
  assert.deepEqual(
    report.rows
      .filter(
        (row) =>
          row.file === 'scripts/navigation-capture.test.mjs' &&
          row.class === 'archived-by-the-move',
      )
      .map((row) => `${row.line} ${String(row.path)}`),
    [],
    'the suite T002 left undecided must name no live path now, which is why the divergence closed rather than moved',
  );
  const repointed = report.rows.find(
    (row) =>
      row.file === 'scripts/docs-audit-disposition.test.mjs' &&
      row.path === `${DOTTED}/research/DOCS-AUDIT.md`,
  );
  assert.ok(
    repointed,
    `the docs audit T003 repointed must be enumerated: ${JSON.stringify(
      report.rows
        .filter((row) => row.file === 'scripts/docs-audit-disposition.test.mjs')
        .map((row) => `${row.line} ${String(row.path)}`),
    )}`,
  );
  assert.equal(repointed.class, 'archived-by-the-move');
  assert.equal(
    repointed.site,
    'path',
    'the repaired reference is a whole path literal the archive move deletes',
  );
  assert.equal(
    at.get(rowKey(repointed))?.class,
    repointed.class,
    'the record carries the class the check derives for the repaired row',
  );
});

test('AC1: a live read is a finding, a live naming is clean with its use, and an archived read is clean', async () => {
  const root = mkdtempSync(join(tmpdir(), 'm044-archive-paths-'));
  try {
    mkdirSync(join(root, 'scripts'), { recursive: true });
    mkdirSync(join(root, DOTTED, 'research'), { recursive: true });
    mkdirSync(join(root, DOTTED, 'archive', '001-fixture', 'research'), {
      recursive: true,
    });
    await writeFile(join(root, DOTTED, 'research', 'x.md'), 'the live note\n');
    await writeFile(
      join(root, DOTTED, 'archive', '001-fixture', 'research', 'x.md'),
      'the archived note\n',
    );
    // A path built segment by segment and read: the shape a literal grep misses.
    await writeFile(
      join(root, 'scripts', 'live.test.mjs'),
      fixtureSuite(
        `export const note = readFileSync(join(ROOT, '${DOTTED}', 'research', 'x.md'), 'utf8');`,
      ),
    );
    // The same path, named and never read.
    await writeFile(
      join(root, 'scripts', 'named.test.mjs'),
      fixtureSuite(
        `const note = join(ROOT, '${DOTTED}', 'research', 'x.md');`,
        'export const clean = String(note);',
      ),
    );
    // An archived path, read on purpose: the move writes this one rather than deleting it.
    await writeFile(
      join(root, 'scripts', 'archived.test.mjs'),
      fixtureSuite(
        `export const note = readFileSync(join(ROOT, '${DOTTED}', 'archive', '001-fixture', 'research', 'x.md'), 'utf8');`,
      ),
    );

    const report = checkArchivePaths({ root, milestone: LIVE_MILESTONE });
    assert.equal(
      report.filesExamined,
      3,
      `the check must state how many suites it examined: ${String(
        report.filesExamined,
      )}`,
    );
    assert.deepEqual(
      report.movedSubtrees,
      ['research'],
      'the relocated subtrees are derived from the archive directory the fixture carries',
    );
    assert.equal(report.referencesExamined, 3);
    assert.equal(
      report.examined,
      2,
      `the two references that resolve a live path are the ones examined: ${String(
        report.examined,
      )}`,
    );

    const live = report.rows.find(
      (row) => row.file === 'scripts/live.test.mjs',
    );
    assert.ok(live);
    assert.equal(
      live.claim,
      `${DOTTED}/research/x.md`,
      'the segment-built path is resolved, so the reference names the file and not the segment',
    );
    assert.equal(live.class, 'archived-by-the-move');
    assert.equal(live.use, 'read');
    assert.equal(live.verdict, 'finding');

    const naming = report.rows.find(
      (row) => row.file === 'scripts/named.test.mjs',
    );
    assert.ok(naming);
    assert.equal(naming.class, 'archived-by-the-move');
    assert.equal(naming.use, 'naming');
    assert.match(
      String(naming.usedBy),
      /String/,
      `the clean row records the use it saw: ${JSON.stringify(naming.usedBy)}`,
    );
    assert.equal(naming.verdict, 'clean');

    const archived = report.rows.find(
      (row) => row.file === 'scripts/archived.test.mjs',
    );
    assert.ok(archived);
    assert.equal(archived.class, 'deliberate-archive-read');
    assert.equal(archived.use, 'read');
    assert.equal(
      archived.verdict,
      'clean',
      'reading an archived path is not a reference the move can break',
    );

    assert.equal(report.findings.length, 1);
    assert.equal(report.findings[0]?.file, 'scripts/live.test.mjs');
    assert.equal(report.ok, false);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

// ------------------------------------------------ AC3: nothing examined ----

test('AC3: the archive-path check reports examined 0 as a finding, for a move that deletes nothing and for a call with no input', () => {
  const empty = mkdtempSync(join(tmpdir(), 'm044-archive-empty-'));
  try {
    const report = checkArchivePaths({
      root: empty,
      milestone: LIVE_MILESTONE,
    });
    assert.equal(
      report.examined,
      0,
      `an archive move that relocates nothing examines zero live paths: ${String(
        report.examined,
      )}`,
    );
    assert.equal(
      report.ok,
      false,
      'a check that examined nothing must not report itself as passing',
    );
    assert.equal(report.findings.length, 1);
    assert.equal(report.findings[0]?.class, 'nothing-examined');
    assert.equal(report.findings[0]?.file, `${DOTTED}/archive`);
    assert.match(
      String(report.findings[0]?.reason),
      /carries no milestone directory/,
      'the refusal names the empty input it was pointed at',
    );
  } finally {
    rmSync(empty, { recursive: true, force: true });
  }

  const bare = checkArchivePaths({});
  assert.equal(bare.examined, 0);
  assert.equal(bare.ok, false);
  assert.equal(bare.findings.length, 1);
  assert.equal(bare.findings[0]?.class, 'nothing-examined');
});

// ------------------------------------------------------ AC2: the fix record ----

test('AC2: M035 own range carries no nx.json, and the claim is a finding naming the task and the file', (t) => {
  const range = shipRange({ root: ROOT, milestone: '035' });
  assert.equal(range.error, '', `the range must derive: ${range.error}`);
  assert.match(
    range.range,
    /^[0-9a-f]{40}\.\.[0-9a-f]{40}$/,
    `the range is a pair of ship commits: ${range.range}`,
  );
  const report = checkFixRecord({
    root: ROOT,
    range: range.range,
    tasks: `${DOTTED}/archive/035-onpush-readiness/tasks`,
  });
  assert.ok(
    report.examined > 0,
    'the check must hold at least one claim against the range',
  );
  assert.ok(
    report.claims.some((claim) => claim.inTheRange),
    'a claim the range carries must not be reported absent, or the check would report every claim',
  );

  // `nx.json` is the measured instance of the reading this check used to get wrong. M035's range does
  // not change it - `git diff --name-status -M 99054909..eb24d1e2` has no row for it - but its commits
  // touch it twice, so the range carried the path and T006's claim is true. The check reads both
  // readings, so a claim is absent only when neither names it, and the mutant keeps the endpoint reading
  // alone: the same instance answers both questions rather than a synthetic one.
  const claimed = report.findings.find((finding) => finding.file === 'nx.json');
  assert.equal(
    claimed,
    undefined,
    `M035's T006 claims nx.json and M035's commits touch nx.json, so the claim is not absent; findings: ${JSON.stringify(
      report.findings.map((finding) => `${finding.task} ${finding.file}`),
    )}`,
  );
  const carried = report.claims.find((claim) => claim.file === 'nx.json');
  assert.ok(carried, 'the claim is recorded rather than dropped');
  assert.equal(
    carried.inTheRange,
    true,
    'the history reading carries the path',
  );
  assert.deepEqual(
    carried.statusesInTheRange,
    [],
    'the endpoint fact stays empty for that path, so the two readings are distinguishable',
  );
  assert.equal(
    'cache' in carried,
    false,
    'the check reports the range fact and never asserts the tree fact as its verdict',
  );
  assert.equal('tree' in report, false);
  assert.match(
    String(carried.claim),
    /nx\.json/,
    `the claim carries the log line it was made on: ${String(carried.claim)}`,
  );
  assert.match(
    String(carried.taskFile),
    /T006-make-the-gate-measure-instead-of-remember\.md$/,
    'the claim names the task file it sits in as well as the file it claims',
  );
  // The finding branch is what the history reading must not swallow, so it is driven on the mutant,
  // which reads the endpoints alone and reports the claim the shipped check reported.
  const mutantReport = checkFixRecord({
    root: ROOT,
    range: range.range,
    tasks: `${DOTTED}/archive/035-onpush-readiness/tasks`,
    mutant: MUTANTS.fixRecord,
  });
  const absent = mutantReport.findings.find(
    (finding) => finding.file === 'nx.json',
  );
  assert.ok(
    absent,
    'with the endpoint reading alone the claim is absent again, so the history reading is what carries it',
  );
  assert.equal(absent.task, 'T006');
  assert.equal(absent.class, 'claim-absent-from-the-range');
  assert.deepEqual(
    absent.statusesInTheRange,
    [],
    'the range fact is an empty status list for that path',
  );
  t.diagnostic(
    `fixRecord: ${String(report.examined)} claim(s) from ${String(
      report.tasksExamined,
    )} task log(s) over ${String(report.range.changed)} changed path(s); ${String(
      report.findings.length,
    )} absent: ${report.findings
      .map((finding) => `${finding.task} ${finding.file}`)
      .join('; ')}`,
  );
});

test('AC2: a claim naming the new name of a rename is not reported absent, because a rename carries both names', () => {
  const pair = recorded().fixRecord.rename.recorded;
  const range = recorded().fixRecord.rename.range;
  assert.notEqual(pair.from, pair.to, 'the record carries a rename pair');
  const text = [
    '---',
    'id: T901',
    '---',
    '',
    '## Log',
    `- M044 says it moved \`${pair.from}\` to \`${pair.to}\``,
    '',
  ].join('\n');
  const report = checkFixRecord({
    root: ROOT,
    range,
    tasks: [{ id: 'T901', file: 'fixture/T901-rename.md', text }],
  });
  assert.ok(
    report.range.renames > 0,
    `the range must carry the rename the record measured: ${String(
      report.range.renames,
    )}`,
  );
  assert.equal(report.claimsExamined, 2);
  assert.deepEqual(
    report.claims.map((claim) => claim.inTheRange),
    [true, true],
    `a rename carries both of its names, so a claim about ${pair.from} and one about ${pair.to} are both true`,
  );
  assert.deepEqual(
    report.findings,
    [],
    'nothing is absent when the range carries both names of the rename',
  );
});

test('AC3: the fix-record check reports examined 0 as a finding, for an empty range and an empty task list', () => {
  const task = {
    id: 'T902',
    file: 'fixture/T902.md',
    text: '## Log\n- the gate now caches `nx.json`\n',
  };
  const emptyRange = checkFixRecord({
    root: ROOT,
    range: 'HEAD..HEAD',
    tasks: [task],
  });
  assert.equal(emptyRange.examined, 0);
  assert.equal(emptyRange.ok, false);
  assert.equal(emptyRange.findings.length, 1);
  assert.equal(emptyRange.findings[0]?.class, 'nothing-examined');
  assert.match(
    String(emptyRange.findings[0]?.reason),
    /carries no changed path/,
    'the refusal names the empty range it was pointed at',
  );

  const noTasks = checkFixRecord({
    root: ROOT,
    range: recorded().fixRecord.rename.range,
    tasks: [],
  });
  assert.equal(noTasks.examined, 0);
  assert.equal(noTasks.ok, false);
  assert.equal(noTasks.findings[0]?.class, 'nothing-examined');
  assert.match(
    String(noTasks.findings[0]?.reason),
    /no claim was compared/,
    'the refusal names the empty claim list it was pointed at',
  );

  const bare = checkFixRecord({});
  assert.equal(bare.examined, 0);
  assert.equal(bare.findings[0]?.class, 'nothing-examined');
});

// --------------------------------------------------------- AC4: the mutants ----

/**
 * A tree carrying one repaired suite as this head has it, and the same suite with the repair reverted
 * to the hardcoded live path T002 measured. The source is read out of this checkout, so the two forms
 * differ by the one change T003 made rather than by a fixture written to be caught: the repaired form
 * resolves whichever copy exists, the reverted form opens the live name — the shape AC6 says must
 * redden the check naming the file. The tree carries both copies of the audit the suite pins, so the
 * reverted form is a file that exists now and is deleted when the milestone archives.
 *
 * @returns {Promise<{ root: string, file: string, path: string, repaired: string, reverted: string }>}
 */
async function repairedFixture() {
  const root = mkdtempSync(join(tmpdir(), 'm044-gate-fixture-'));
  mkdirSync(join(root, 'scripts'), { recursive: true });
  mkdirSync(join(root, DOTTED, 'research'), { recursive: true });
  mkdirSync(join(root, DOTTED, 'archive', '001-fixture', 'research'), {
    recursive: true,
  });
  await writeFile(
    join(root, DOTTED, 'research', 'DOCS-AUDIT.md'),
    '# the live audit\n',
  );
  await writeFile(
    join(root, DOTTED, 'archive', '001-fixture', 'research', 'DOCS-AUDIT.md'),
    '# the archived audit\n',
  );

  const file = 'scripts/docs-audit-disposition.test.mjs';
  const repaired = readFileSync(join(ROOT, file), 'utf8');
  // The one line T003 changed in this suite, back to the hardcoded live read it replaced.
  const anchor = `const headAuditPath = resolveArtefact('${DOTTED}/research/DOCS-AUDIT.md');`;
  const reverted = repaired.replace(
    anchor,
    `const headAuditPath = join(repoRoot, '${DOTTED}', 'research', 'DOCS-AUDIT.md');`,
  );
  assert.notEqual(
    reverted,
    repaired,
    `the fixture must be able to revert the repair ${file} carries, and its source no longer carries ${JSON.stringify(
      anchor,
    )}`,
  );
  return {
    root,
    file,
    path: `${DOTTED}/research/DOCS-AUDIT.md`,
    repaired,
    reverted,
  };
}

/**
 * The archive-path check over one fixture tree with the named suite written into it.
 *
 * @param {{ root: string, file: string }} fixture
 * @param {string} source
 * @returns {Record<string, any>}
 */
async function checkFixture(fixture, source) {
  await writeFile(join(fixture.root, fixture.file), source);
  return checkArchivePaths({ root: fixture.root, milestone: LIVE_MILESTONE });
}

test('AC4: removing the use distinction reddens the archive-path check, naming the file and the path', async (t) => {
  const fixture = await repairedFixture();
  try {
    // The control: the repaired source the fixture was made from is clean over the same tree, so the
    // finding below is the reverted line and not a fixture that was caught whatever it said.
    const control = await checkFixture(fixture, fixture.repaired);
    assert.deepEqual(
      control.findings,
      [],
      `the repaired source must be clean over the fixture tree: ${JSON.stringify(
        control.findings.map((finding) => `${finding.file}:${finding.line}`),
      )}`,
    );

    const real = await checkFixture(fixture, fixture.reverted);
    const expected = real.findings.find(
      (finding) => finding.file === fixture.file,
    );
    assert.ok(
      expected,
      `the hardcoded live read must be a finding before the mutant is run; the check reported ${JSON.stringify(
        real.findings.map((finding) => `${finding.file}:${finding.line}`),
      )}`,
    );
    assert.equal(expected.use, 'read');
    assert.equal(expected.usedBy, 'readFileSync');
    assert.equal(expected.path, fixture.path);

    const mutated = checkArchivePaths({
      root: fixture.root,
      milestone: LIVE_MILESTONE,
      mutant: MUTANTS.archivePaths,
    });
    assert.equal(
      mutated.findings.filter(
        (finding) => finding.class === 'archived-by-the-move',
      ).length,
      0,
      'the mutant removes the naming/read distinction, so no live reference is a finding in it',
    );

    let message = '';
    try {
      const found = mutated.findings.find(
        (finding) =>
          finding.file === expected.file && finding.path === expected.path,
      );
      assert.ok(
        found,
        `the live path ${String(expected.path)} that ${expected.file}:${String(
          expected.line,
        )} reads with ${String(
          expected.usedBy,
        )} must be a finding; the mutant reported it clean because a naming and a read are no longer told apart`,
      );
    } catch (error) {
      message = error instanceof Error ? error.message : String(error);
    }
    t.diagnostic(`mutant failure: ${message}`);
    assert.match(
      message,
      new RegExp(escapeForRegExp(expected.file)),
      `the mutant must redden the check naming ${expected.file}; it produced ${JSON.stringify(
        message.slice(0, 240),
      )}`,
    );
    assert.match(
      message,
      new RegExp(escapeForRegExp(String(expected.path))),
      `the mutant must redden the check naming the path ${String(
        expected.path,
      )}; it produced ${JSON.stringify(message.slice(0, 240))}`,
    );
  } finally {
    rmSync(fixture.root, { recursive: true, force: true });
  }
});

test('AC4: treating a rename as absent reddens the fix-record check, naming the task and the file', (t) => {
  const pair = recorded().fixRecord.rename.recorded;
  const range = recorded().fixRecord.rename.range;
  const tasks = [
    {
      id: 'T903',
      file: 'fixture/T903.md',
      text: [
        '---',
        'id: T903',
        '---',
        '',
        '## Log',
        `- the archive move put it at \`${pair.to}\``,
        '',
      ].join('\n'),
    },
  ];
  const clean = checkFixRecord({ root: ROOT, range, tasks });
  assert.deepEqual(
    clean.findings,
    [],
    'the untouched check must pass first: the range carries the new name of the rename',
  );

  const mutated = checkFixRecord({
    root: ROOT,
    range,
    tasks,
    mutant: MUTANTS.fixRecord,
  });
  let message = '';
  try {
    assert.deepEqual(
      mutated.findings,
      [],
      `the claim names the new name of the rename ${pair.to}, which the range carries`,
    );
  } catch (error) {
    message = error instanceof Error ? error.message : String(error);
  }
  t.diagnostic(`mutant failure: ${message}`);
  assert.match(
    message,
    /T903/,
    `the mutant must redden the check naming the task; it produced ${JSON.stringify(
      message.slice(0, 240),
    )}`,
  );
  assert.match(
    message,
    new RegExp(escapeForRegExp(pair.to)),
    `the mutant must redden the check naming the file the claim names; it produced ${JSON.stringify(
      message.slice(0, 240),
    )}`,
  );
});

// ------------------------------------ AC6: this tree, and one reverted repair ----

test('AC6: this tree is clean with a non-zero examined count, and one reverted repair reddens it naming the file', async (t) => {
  const fixture = await repairedFixture();
  try {
    // This milestone's own tree: the four live reads T002 measured now resolve the path, so the
    // check reports no finding and still says how much it examined.
    const report = archiveCheck();
    assert.deepEqual(
      report.findings,
      [],
      `this tree must report no live read: ${JSON.stringify(
        report.findings.map(
          (finding) =>
            `${finding.file}:${finding.line} ${String(finding.path)} read by ${String(finding.usedBy)}`,
        ),
      )}`,
    );
    assert.equal(report.ok, true);
    assert.ok(
      report.examined > 0,
      `the check must examine a non-zero number of live references on this tree: ${String(
        report.examined,
      )}`,
    );

    // The mutant AC6 names: one of the four repairs restored to the hardcoded live path. The check
    // must redden on it and name the file, the path and the call that reads it.
    const reverted = await checkFixture(fixture, fixture.reverted);
    assert.equal(
      reverted.ok,
      false,
      'the check must redden on a suite that reads the live name, which is the defect SC1 is written about',
    );
    const finding = reverted.findings.find((one) => one.file === fixture.file);
    assert.ok(
      finding,
      `the reverted repair must be a finding naming ${fixture.file}; the check reported ${JSON.stringify(
        reverted.findings.map((one) => `${one.file}:${one.line}`),
      )}`,
    );
    assert.equal(finding.class, 'archived-by-the-move');
    assert.equal(finding.use, 'read');
    assert.equal(finding.usedBy, 'readFileSync');
    assert.match(
      String(finding.reason),
      /deleted when the milestone archives/,
      `the finding must say why the path is a defect: ${String(finding.reason)}`,
    );
    assert.match(
      String(finding.reason),
      /throws the moment the path is gone/,
      `the finding must say what the read does: ${String(finding.reason)}`,
    );
    t.diagnostic(
      `AC6 mutant: ${finding.file}:${String(finding.line)} ${String(
        finding.path,
      )} read by ${String(finding.usedBy)} at line ${String(
        finding.useLine,
      )} - ${String(finding.reason)}`,
    );
  } finally {
    rmSync(fixture.root, { recursive: true, force: true });
  }
});

// ---------------------------------------------- AC2: the gate's exit codes ----

test('AC2: a red check reaches the gate as a refusal, and this milestone’s own tree passes it', async (t) => {
  const fixture = await repairedFixture();
  try {
    // This milestone's own tree: both stages run, both are clean, and the run says what it examined.
    const clean = gate({ root: ROOT, milestone: LIVE_MILESTONE });
    assert.equal(
      clean.code,
      0,
      `the gate must exit zero on this milestone's own tree: ${clean.lines.join(' | ')}`,
    );
    assert.equal(clean.ok, true);
    assert.ok(
      clean.archive?.examined > 0,
      `the archive-path stage must state a non-zero examined count: ${clean.lines.join(' | ')}`,
    );
    assert.ok(
      clean.fix?.examined > 0,
      `the fix-record stage must hold a non-zero claim count against the range: ${clean.lines.join(' | ')}`,
    );
    assert.match(
      String(clean.range),
      /^[0-9a-f]{40}\.\.[0-9a-f]{40}$/,
      `the gate must derive the range it is held to: ${String(clean.range)}`,
    );

    // The fixture resolving an archived-then-deleted path: the reverted repair is written into it
    // first, so the tree the gate is pointed at carries a suite that opens the live name.
    await writeFile(join(fixture.root, fixture.file), fixture.reverted);
    const red = gate({
      root: fixture.root,
      milestone: LIVE_MILESTONE,
      check: 'archive',
    });
    assert.equal(
      red.code,
      1,
      `a finding must reach the gate as a non-zero exit: ${red.lines.join(' | ')}`,
    );
    assert.equal(red.ok, false);
    const refusal = red.lines.find((line) =>
      line.startsWith('gate-integrity: refusal '),
    );
    assert.ok(
      refusal,
      `the refusal must be printed as a refusal line: ${red.lines.join(' | ')}`,
    );
    assert.match(
      refusal,
      new RegExp(escapeForRegExp(fixture.file)),
      `the refusal must name the file it reddens on: ${refusal}`,
    );
    assert.match(
      refusal,
      new RegExp(escapeForRegExp(fixture.path)),
      `the refusal must name the path it reddens on: ${refusal}`,
    );

    // An argument the gate cannot run with is a refusal of its own: exit 2, not a pass and not a
    // finding, so a typo cannot be mistaken for a clean tree.
    assert.equal(
      gate({ root: ROOT, milestone: LIVE_MILESTONE, check: 'nonsense' }).code,
      0,
      'an unknown --check falls back to both stages rather than measuring nothing',
    );
    const before = process.stdout.write;
    process.stdout.write = () => true;
    let usage = 0;
    try {
      usage = main(['--check', 'nonsense']);
    } finally {
      process.stdout.write = before;
    }
    assert.equal(
      usage,
      2,
      '--check nonsense must be exit 2: the gate cannot run a stage it does not have',
    );

    t.diagnostic(
      `AC2: clean exit ${String(clean.code)} on this tree (${String(
        clean.archive?.examined,
      )} live reference(s), ${String(
        clean.fix?.examined,
      )} claim(s) over ${String(clean.range)}); refused exit ${String(
        red.code,
      )} on the fixture with ${refusal ?? 'no refusal line'}`,
    );
  } finally {
    rmSync(fixture.root, { recursive: true, force: true });
  }
});

// ------------------------------- AC7: a claim is what the task declares ----

test('AC7: a log token is a claim only where its task declares it, and claims: log still reports nx.json', (t) => {
  // M044's own task logs, which its archive move put here: the live directory now holds another
  // milestone's logs, so the stage's default input names those rather than these, and `nx.json` is
  // named by M044's T001 and by no later task. Naming the directory is what keeps this measurement
  // measuring the logs its assertions are about; `DOTTED` keeps the path off this file's recorded
  // reference list. The gate's default input is exercised by AC2 below.
  const ownTasks = `${DOTTED}/archive/044-gate-integrity/tasks`;
  // The range M044's own logs are held to, derived from the two ship commits git records rather than
  // read to this tree's head as `gate` does when no range is given. A milestone's logs claim what
  // that milestone changed, and a range that reached this head credits M044 with every later
  // milestone's change: M061's cache-policy commit edits `nx.json`, so the drifted range carries the
  // path M044's T001 claims and the absent-claim half of this test would state the opposite of what
  // the tree does. Holding the logs to M044's own range keeps every assertion below true and makes
  // it about M044's own changes rather than about every change since.
  const ownRange = shipRange({ root: ROOT, milestone: LIVE_MILESTONE });
  assert.equal(
    ownRange.error,
    '',
    `M044's own range must derive, or the claims below are held to nothing: ${String(ownRange.error)}`,
  );
  const declaredRun = gate({
    root: ROOT,
    milestone: LIVE_MILESTONE,
    check: 'fix-record',
    range: ownRange.range,
    tasks: ownTasks,
  });
  assert.equal(
    declaredRun.code,
    0,
    `the gate's declared run must be clean over M044's own tasks: ${declaredRun.lines.join(' | ')}`,
  );
  const declared = declaredRun.fix;
  assert.equal(
    declared.claimsMode,
    'declared',
    'the gate wires the fix-record check with claims: declared',
  );
  assert.ok(
    declared.examined > 0,
    `the run must hold a non-zero number of claims: ${declaredRun.lines.join(' | ')}`,
  );
  assert.deepEqual(
    declared.findings,
    [],
    `no claim a task declares may be absent from the range: ${JSON.stringify(
      declared.findings.map((finding) => `${finding.task} ${finding.file}`),
    )}`,
  );
  assert.ok(
    declared.mentions.length > 0,
    'the run must record the tokens its tasks do not declare as mentions rather than dropping them',
  );
  const mentionedNx = declared.mentions.find(
    (mention) => mention.file === CLAIMED_PATH,
  );
  assert.ok(
    mentionedNx,
    `M044's own T001 names ${CLAIMED_PATH} while measuring M035, so it must be a mention: ${JSON.stringify(
      declared.mentions.map((mention) => `${mention.task} ${mention.file}`),
    )}`,
  );
  assert.equal(mentionedNx.task, 'T001');
  assert.match(
    String(mentionedNx.reason),
    /does not declare it/,
    `a mention must state why it is not judged: ${String(mentionedNx.reason)}`,
  );
  for (const mention of declared.mentions) {
    assert.ok(
      mention.task !== '' && mention.file !== '' && mention.at !== '',
      `a mention must name the task, the file and the line it sits at: ${JSON.stringify(mention)}`,
    );
  }

  // The same run with the export's default: the mention becomes a claim, and it is absent.
  const loggedRun = gate({
    root: ROOT,
    milestone: LIVE_MILESTONE,
    check: 'fix-record',
    range: ownRange.range,
    claims: 'log',
    tasks: ownTasks,
  });
  assert.equal(
    loggedRun.code,
    1,
    `the log-mode run must refuse on M044's own tasks: ${loggedRun.lines.join(' | ')}`,
  );
  assert.equal(
    loggedRun.fix.claimsMode,
    'log',
    'claims: log must stay the export default the gate can ask for',
  );
  const claimed = loggedRun.fix.findings.find(
    (finding) => finding.file === CLAIMED_PATH,
  );
  assert.ok(
    claimed,
    `the log-mode run must still report ${CLAIMED_PATH}: ${JSON.stringify(
      loggedRun.fix.findings.map(
        (finding) => `${finding.task} ${finding.file}`,
      ),
    )}`,
  );
  assert.equal(claimed.task, 'T001');
  assert.equal(claimed.class, 'claim-absent-from-the-range');
  assert.deepEqual(
    loggedRun.fix.mentions,
    [],
    'claims: log judges every path-like token, so it records no mention',
  );
  t.diagnostic(
    `AC7: declared ${String(declared.examined)} claim(s) and ${String(
      declared.mentions.length,
    )} mention(s), 0 absent; log ${String(
      loggedRun.fix.examined,
    )} claim(s), ${String(loggedRun.fix.findings.length)} absent (${CLAIMED_PATH} among them)`,
  );
});

test('AC7: a declared suite or recording the range did not change is a pin, and an undeclared one is never promoted', (t) => {
  // M035's range carries no m031-field-state.json, and that recording is byte-identical across it. A
  // task that declares the recording and names it in its Log is pinning it, not claiming the range
  // changed it.
  const PINNED_PATH = 'research/raw/m031-field-state.json';
  const range = shipRange({ root: ROOT, milestone: '035' });
  assert.equal(range.error, '', `M035's range must derive: ${range.error}`);
  const pinned = {
    id: 'T904',
    file: 'fixture/T904-pin.md',
    text: [
      '---',
      'id: T904',
      'files:',
      `  - ${PINNED_PATH}`,
      '---',
      '',
      '## Log',
      `- the gate pins \`${PINNED_PATH}\` while measuring the tree fact`,
      '',
    ].join('\n'),
  };
  const declared = checkFixRecord({
    root: ROOT,
    range: range.range,
    tasks: [pinned],
    claims: 'declared',
  });
  assert.deepEqual(
    declared.findings,
    [],
    `a declared path the range did not change must not be a finding: ${JSON.stringify(declared.findings)}`,
  );
  assert.equal(
    declared.pins.length,
    1,
    `the declared path must be recorded as one pin: ${JSON.stringify(declared.pins)}`,
  );
  assert.equal(declared.pins[0]?.file, PINNED_PATH);
  assert.equal(declared.pins[0]?.task, 'T904');
  assert.equal(
    declared.pins[0]?.byteIdentical,
    true,
    'the pin records the reading that satisfied it, not the range name list',
  );
  assert.equal(
    declared.claims.length,
    0,
    'a pin is not also counted as a claim held against the range',
  );
  assert.ok(
    declared.examined > 0,
    'a pin is an input the check examined, so the run cannot report examined 0',
  );

  // The same token with `claims: 'log'`: every path-like token is a claim, so the refusal still fires.
  const logged = checkFixRecord({
    root: ROOT,
    range: range.range,
    tasks: [pinned],
    claims: 'log',
  });
  assert.equal(logged.pins.length, 0, 'log mode promotes no token to a pin');
  assert.equal(logged.claims.length, 1);
  assert.equal(logged.findings.length, 1);
  assert.equal(logged.findings[0]?.file, PINNED_PATH);

  // A token the task does not declare is a mention, and never a pin, even when it is byte-identical.
  const undeclared = {
    id: 'T906',
    file: 'fixture/T906-mention.md',
    text: [
      '---',
      'id: T906',
      'files:',
      '  - scripts/gate-integrity.mjs',
      '---',
      '',
      '## Log',
      `- measuring \`${CLAIMED_PATH}\` while reading another milestone's log`,
      '',
    ].join('\n'),
  };
  // A control task declares a path M035's range does carry, so the run has a claim beside the
  // mention and cannot refuse `nothing-examined` for the fixture's own shape.
  const control = {
    id: 'T907',
    file: 'fixture/T907-change.md',
    text: [
      '---',
      'id: T907',
      'files:',
      '  - .project/STATE.md',
      '---',
      '',
      '## Log',
      '- updated `.project/STATE.md` while the milestone landed',
      '',
    ].join('\n'),
  };
  const mentioned = checkFixRecord({
    root: ROOT,
    range: range.range,
    tasks: [undeclared, control],
    claims: 'declared',
  });
  assert.equal(mentioned.pins.length, 0);
  assert.equal(mentioned.mentions.length, 1);
  assert.equal(mentioned.mentions[0]?.file, CLAIMED_PATH);
  assert.deepEqual(mentioned.findings, []);

  t.diagnostic(
    `AC7 pin: declared ${String(declared.claimsExamined)} claim(s) and ${String(
      declared.pinsExamined,
    )} pin(s), 0 absent; log ${String(logged.claimsExamined)} claim(s), ${String(
      logged.findings.length,
    )} absent; undeclared ${String(mentioned.mentionsExamined)} mention(s), 0 pin(s)`,
  );
});

test('AC7: a declared path the range changed is a claim, not a pin', (t) => {
  const range = shipRange({ root: ROOT, milestone: '044' });
  assert.equal(range.error, '', `M044's range must derive: ${range.error}`);
  const changed = 'research/raw/m044-gate-shapes.json';
  const task = {
    id: 'T905',
    file: 'fixture/T905-change.md',
    text: [
      '---',
      'id: T905',
      'files:',
      `  - ${changed}`,
      '---',
      '',
      '## Log',
      `- wrote \`${changed}\` at this head`,
      '',
    ].join('\n'),
  };
  const report = checkFixRecord({
    root: ROOT,
    range: range.range,
    tasks: [task],
    claims: 'declared',
  });
  assert.equal(
    report.pins.length,
    0,
    'a path the range changed is a claim, never a pin',
  );
  assert.equal(report.claims.length, 1);
  assert.equal(report.claims[0]?.inTheRange, true);
  assert.deepEqual(report.findings, []);
  t.diagnostic(
    `AC7 claim: ${changed} is in M044's range, recorded as ${String(
      report.claims[0]?.inTheRange,
    )}, with ${String(report.pins.length)} pin(s)`,
  );
});

/**
 * A value as JSON with its object keys in one order. A count map is compared by the counts it
 * carries, never by the order its keys were inserted: `sites` is built in the order the references
 * are met, and `git ls-files` lists an untracked file ahead of the staged ones, so a checkout that
 * carries this suite untracked and one that carries it committed record the same counts in two
 * orders. The counts are the measurement; the insertion order is a property of the run. Declared
 * here rather than above, because the record pins the line numbers of this file's references.
 *
 * @param {unknown} value
 * @returns {string}
 */
function canonicalJson(value) {
  return JSON.stringify(value, (_key, inner) =>
    isObject(inner)
      ? Object.fromEntries(
          Object.keys(inner)
            .sort()
            .map((key) => [key, inner[key]]),
        )
      : inner,
  );
}

// ============ T004: the recording of the checks' behaviour, the suite diff and the tree counts ============
//
// AC1 asks for a recording of behaviour rather than of intent: each of T002's two checks is pointed at
// the tree or the claim list that exposed the defect it was written for, and then at a control that
// differs from it by the one change that reproduces that defect, and both readings are kept — the
// bytes the gate printed and the status it exited with. AC4's suite diff and AC3's counts are recorded
// beside them, in the same file and through the same armed path, so a default run holds all three to
// what this head derives.
//
//   drivenChecks  `node scripts/gate-integrity.mjs --check archive|fix-record`, run in process through
//                 `main` with stdout captured, so the recorded bytes are the bytes the command prints.
//                 The archive-path instance is `scripts/docs-audit-disposition.test.mjs` with T003's
//                 repair reverted to the hardcoded live read T002 measured; its control is the same
//                 suite as this checkout carries it. The fix-record instance is a task log claiming the
//                 path M035's own log claims and M035's range does not carry; its control claims the new
//                 name of the rename that range does carry. Both fixtures are written into the operating
//                 system's temp directory and removed again, and every temp path is recorded as
//                 `<fixture>`, so the recording names the tree it was driven on rather than where this
//                 machine put it. The fixture write is the one reason this section is measured in a root
//                 `before` hook instead of inline: `writeFile` is asynchronous, and every reader of
//                 `derivedSections()` is not.
//
//   suiteDiff     `git diff --numstat` against the head the intent measured at (SC6, AC4): every suite
//                 the tree carries, whether it differs from that head, how many lines moved, and how
//                 many of the moved lines were an assertion. A suite that differs and carries no
//                 recorded reason fails the derivation, so the list cannot grow behind the record's back.
//
//   wholeTree     the count of suites and test declarations the project's own verify runs (AC3): the
//                 number a removed test moves downward.
//
// None of the three reads a page, binds a port or spawns anything but the one read-only `git` helper
// this file already had; the fixture trees are temp directories, and the gate is the library T002 and
// T003 shipped rather than a second process.

/** The word the record uses where a fixture's own temp path would otherwise be written. */
const FIXTURE = '<fixture>';

/** The word the record uses where this checkout's own absolute path would otherwise be written. */
const ROOT_WORD = '<root>';

/** The prefix every fixture directory this section writes is named with. */
const FIXTURE_PREFIX = 'm044-driven-';

/** A suite, by the file-name shape the archive-path check and this milestone's own record both use. */
const SUITE_FILE = /\.(test|spec)\.(mjs|cjs|js|mts|ts)$/;

/** What a line that asserts something carries, counted rather than judged. */
const ASSERTION = /\bassert\.|\bassert\(|\bexpect\(/;

/** The roots this milestone's suites are enumerated under: the three the check scans and the two skill trees. */
const TREE_ROOTS = [
  'scripts',
  'extension',
  'apps',
  'src',
  '.claude/skills',
  '.commandcode/skills',
];

/**
 * Why each suite that differs from the head the intent measured at differs, read from the diff
 * `deriveSuiteDiff` records. A suite that differs and is not named here is a failed derivation, not an
 * unexamined row: the list is a reading of the diffs, so a diff nobody read cannot appear in it.
 */
const SUITE_DIFF_REASONS = {
  'scripts/panel-bundle-budget.test.mjs':
    'the suite gained the freshness rule M050 T005 added: a present extension/panel build older than the newest source file the panel build reads is refused by name, with the rebuild command in the message, instead of being compared as current — proven in both directions by doctoring the build index.html mtime and restoring it; the baseline constant, the synthetic measurement and the real comparison are untouched and the five added assertion lines are all additions, none removed',
  'scripts/panel-routes.test.mjs':
    'the surface list gained `console-read`, so E1 checks that route and E2 exports it; E4 gained a mutant that drops its LOADERS key and E1 gained one that deletes its route entry, and no existing assertion was removed; M047 T003 appends `components` to the same list and adds its E2 export, its E3 direct-call guard and the E1/E4 mutants that delete its route entry and drop its LOADERS key, and every earlier assertion still runs; M048 T003 appends `copy-check` to the same list with its E2 export, its E3 direct-call guard and the E1/E4 mutants that delete its route entry and drop its LOADERS key, and every earlier assertion still runs; M049 T003 appends `interaction-story` to the same list with its E2 export, its E3 direct-call guard and the E1/E4 mutants that delete its route entry and drop its LOADERS key, and every earlier assertion still runs; M050 T005 replaced the twenty-one per-surface route literals with the PANEL_SURFACES list and one literal mapped over it, so E1 now reads the list, the single literal and the absence of any spelled-out surface route, its per-surface mutants drop a name from that list, the own-closure and second-definition mutants and every E2/E3/E4 assertion are carried unchanged, `console` joins the per-surface list it was missing from, and no assertion line was removed',
  'scripts/copy-to-agent.test.mjs':
    'a suite this milestone added rather than changed: it pins the measurement record `research/raw/m046-pane-and-copy.json`, its five assertions are all additions and none was removed, and every cited path and line is read from that record rather than spelled here',
  'scripts/doc-fix-alignment.test.mjs':
    'the two-tree loop over `.commandcode` and `.claude` became one read of the maintained tree, because the owner deleted the mirror; the four assertions it carried still run, once, and the only deleted lines are the loop scaffolding and the second root',
  'scripts/docs-correction.test.mjs':
    'same reason: the cross-tree loop became a single read, the three assertions that existed only to prove the two trees agreed were replaced by equivalents on the maintained file alone, and the re-attribution pin now asserts checks/state.mjs:321, the line that carries the 600 s timeout, instead of :253 - the Chromium build-and-revision shape, the maintain rationale standing as its own paragraph, and the reference citing the `.commandcode` path',
  'tests/docs-alignment.test.mjs':
    'same reason: the byte-equality assertion between the two health-check copies cannot hold with one tree, so the surviving `/Exit 0 and nineteen check lines/` match is asserted against the maintained file',
  'scripts/performance-capture.test.mjs':
    'the live intent is asked of `verdict-claims-intent.mjs` rather than spelled, so the suite reads whichever intent was most recently current when none is live between milestones; two assertion lines added and none dropped',
  'scripts/autonomy-gaps.test.mjs':
    'the live audit path is resolved at read time instead of opened by name, so the suite reads whichever copy the checkout carries; no assertion line was removed',
  'scripts/docs-audit-disposition.test.mjs':
    'the live audit path is resolved at read time instead of bound once at load, so the suite reads whichever copy the checkout carries; no assertion line was removed',
  'scripts/navigation-blocking.test.mjs':
    'the navigation pin named in SC6: the answer key set gained `skipped`, the E3 message counts five fields, and the E7/E8 pins for an ended id were added — the one edited assertion SC6 permits; M071 T006 added the citation list and the intent’s own edge rows to the claim row this census writes, with the `testTitles` reader they are derived through, and re-spelled the two commands it records into the shape the claims readers parse while keeping the cmd.exe spelling beside them, adding lines and removing none',
  'scripts/navigation-capture.test.mjs':
    'the live intent path is asked of `verdict-claims-intent.mjs` rather than spelled, so the suite decides nothing about the archive move itself; one assertion line was re-cut to the resolver’s answer with its call and its subject unchanged, and none was dropped',
  'scripts/panel-typecheck-scope.test.mjs':
    'the check-chain pin was re-cut from six stages to twelve when T003 wired the two gate stages in, with the red half widened to a dropped, swapped or extra stage of each; strengthened rather than weakened',
  'scripts/retired-suites.test.mjs':
    'the live record path became a candidate the resolver tests before opening, so nothing opens the name the archive move deletes; no assertion line was removed',
  'scripts/gate-integrity.test.mjs':
    'added at this head: T001 measured the three shapes, T002 the two checks, T003 the wiring and T004 these recordings, so the measured commit carries no such file to edit',
  'scripts/gate-integrity-default-tasks.test.mjs':
    'wholly added at this head: M056 T002 measured the fix-record stage’s default task directory on fixture trees, a reading the measured commit carries no file to edit',
  'scripts/gate-stability-record.test.mjs':
    'wholly added at this head: M056 T001 spawned the three refusing commands and published what each printed, a reading the measured commit carries no file to edit',
  'scripts/console-join.test.mjs':
    'wholly added at this head: M045 T002 pins the join of a captured diagnostic to the shipped digest by the code it carries — one finding per diagnostic in capture order, a code the digest lacks named rather than counted, a message with no code saying so, and an empty capture kept distinct from no diagnostics — with five mutants each reddening the pin that names its defect, a reading the measured commit carries no file to edit',
  'apps/angular-ai-devtools/src/app/app.spec.ts':
    'the ordered route-table pin gained the `console` surface M045 T003 appends last, and the lazy-component / route-data / own-name block for it; every earlier path is unchanged and no assertion line was removed; M047 T003 appends `components` to the same pin with its own lazy-component / route-data / own-name block, and no assertion line was removed; M048 T003 appends `copy-check` to the same pin with its own lazy-component / route-data / own-name block, and no assertion line was removed; M049 T003 appends `interaction-story` to the same pin with its own lazy-component / route-data / own-name block, and no assertion line was removed',
  'apps/angular-ai-devtools/src/app/chat-entry.component.spec.ts':
    'the chat suite’s two ordered route-table pins gained the `console` surface M045 T003 appends last — in the full path list and in the lazy list — and the per-surface loop names it; no earlier path was reordered and no assertion line was removed; M047 T003 appends `components` to both ordered lists and to that loop, and no earlier path was reordered; M048 T003 appends `copy-check` to both ordered lists and to that loop, and no earlier path was reordered; M049 T003 appends `interaction-story` to both ordered lists and to that loop, and no earlier path was reordered',
  'apps/angular-ai-devtools/src/app/page-picker.component.spec.ts':
    'the picker suite’s lazy-path list gained the `console` surface M045 T003 appends last, so a route appended without registering still reddens here; the comment above it says so, and no assertion line was removed; M047 T003 appends `components` to both lists and moves the pinned count to twenty-seven, and no assertion line was removed; M048 T003 appends `copy-check` to both lists and moves the pinned count to twenty-eight, and no assertion line was removed; M049 T003 appends `interaction-story` to both lists and moves the pinned count to twenty-nine, and no assertion line was removed',
  'apps/angular-ai-devtools/src/app/panel-demo.spec.ts':
    'the demo suite gained the M045 T003 console pin: its route, its sample fact held to the shipped digest and to the join, and its rendered lines held to E7 — no cause, no element, no remedy, no count and no empty list; the earlier surfaces’ pins are unchanged and no assertion line was removed; M047 T003 adds the components pin — its route, its sample fact held to the shipped component-search join, and the four states with a stated count, a stated absence for a missing count, the filtered count and the cannot-tell reason — and the table pin gains `components`; M048 T003 adds the copy-check pin — its route, its sample fact held to the shipped copy-check join over T001’s recorded surfaces and the digest, and the three states with the clean count, each unexplained string named with its surface verbatim, and the cannot-tell reason never rendered as clean — and the table pin gains `copy-check`; M049 T003 adds the interaction-story pin — its route, its sample fact held to the shipped interaction-story join over a record rebuilt from T001’s measured field lists, the steps in `at` order with their recorded fields, the empty stream named beside the story, and the cannot-tell reasons — and the table pin gains `interaction-story`',
  'scripts/console-panel-render.test.mjs':
    'wholly added at this head: M045 T003 pins the console pane’s rendering of the join’s `{ state, findings[] }` — captured-nothing as a statement, an unmatched code named rather than counted, and no cause, element, remedy or unattributed wording — with six mutants each reddening the pin that names its defect, a reading the measured commit carries no file to edit',
  'scripts/console-panel-record.test.mjs':
    'wholly added at this head: M045 T004 pins the console pane’s behaviour as one recorded reading of it — every case’s join `state`, each finding’s `text` with its `code`/`title`/`reason` exactly where the contract places them, and the pane’s own rendered lines — by re-deriving all of it from the join, the shipped digest and the pane, with a code the digest lacks named rather than counted, captured-nothing stated rather than rendered as an empty list, the two absences kept as two statements, and the one write behind `M045_CAPTURE=1` so a default run reads the same bytes; two mutants each redden the pin that names its defect, a reading the measured commit carries no file to edit',
  'scripts/component-search.test.mjs':
    'wholly added at this head: M047 T001 measured the names the page agent yields and the absences it states, and T002 pinned the filter over them, so the suite holds `research/raw/m047-names-and-absences.json` to the tree line by line and `extension/component-search.js` to that record — sixteen tests appended, no assertion line removed and no earlier suite touched, a reading the measured commit carries no file to edit',
};

/** The driven-check recording, measured once in the root `before` hook below. */
let DRIVEN = /** @type {any} */ (null);

/**
 * The driven-check recording, or a failure. A default run reads it rather than deriving it twice, and a
 * run that reached this before the hook ran refuses instead of recording an empty measurement.
 *
 * @returns {Record<string, any>}
 */
function derivedDrivenChecks() {
  if (DRIVEN === null) {
    fail(
      'the driven-check measurement has not been taken: it runs in the root before hook, so a caller that reached it earlier would record nothing',
    );
  }
  return DRIVEN;
}

/**
 * The lines one run's stdout carried, without the trailing newline's empty entry.
 *
 * @param {string} text
 * @returns {string[]}
 */
function linesOf(text) {
  const lines = text.split('\n');
  if (lines[lines.length - 1] === '') lines.pop();
  return lines;
}

/**
 * Every spelling of one absolute path a printed line could carry, so a temp directory's own name never
 * reaches the recording.
 *
 * @param {string} root
 * @returns {string[]}
 */
function pathForms(root) {
  const shown = displayPath(root);
  const forms = [
    root,
    root.split(sep).join('/'),
    shown,
    shown.split('/').join('\\'),
  ];
  return [...new Set(forms)].filter((form) => form !== '');
}

/**
 * One text with every path a run printed replaced by the word the record uses for it: the fixture tree's
 * own temp directory, and this checkout's absolute path — because a recording that pinned where one
 * machine put a checkout would re-derive on that machine only, which is the defect a milestone about
 * gates would be the last one entitled to ship.
 *
 * @param {string} text
 * @param {Array<[string, string]>} pairs the path and the word that replaces it
 * @returns {string}
 */
function sanitise(text, pairs) {
  let out = text;
  for (const [root, word] of pairs) {
    for (const form of pathForms(root)) out = out.split(form).join(word);
  }
  return out;
}

/**
 * One gate run, printed: `main` is the entry point that writes the lines and answers the status, so
 * capturing its stdout is what records what the command printed rather than what it meant to.
 *
 * @param {string[]} argv
 * @returns {{ code: number, printed: string[] }}
 */
function runGate(argv) {
  const chunks = [];
  const original = process.stdout.write;
  process.stdout.write = (chunk) => {
    chunks.push(String(chunk));
    return true;
  };
  let code = 0;
  try {
    code = main(argv);
  } finally {
    process.stdout.write = original;
  }
  return { code, printed: linesOf(chunks.join('')) };
}

/**
 * One recorded run: what the check printed, sanitised, and the status `main` answered.
 *
 * @param {string} check
 * @param {string} shape
 * @param {string[]} argv
 * @param {Array<[string, string]>} pairs the paths to replace and the words that replace them
 * @returns {Record<string, any>}
 */
function recordRun(check, shape, argv, pairs) {
  const run = runGate(argv);
  const printed = run.printed.map((line) => sanitise(line, pairs));
  return {
    check,
    shape,
    argv: argv.map((argument) => sanitise(argument, pairs)),
    exitStatus: run.code,
    refusals: printed.filter((line) =>
      line.startsWith('gate-integrity: refusal '),
    ).length,
    printed,
  };
}

/**
 * One task file whose `## Log` claims one path, which is all the fix-record check reads.
 *
 * @param {string} id
 * @param {string} named
 * @returns {string}
 */
function claimTask(id, named) {
  return [
    '---',
    `id: ${id}`,
    '---',
    '',
    '## Log',
    `- the log claims \`${named}\` was changed`,
    '',
  ].join('\n');
}

/**
 * The two checks driven against the instance that exposed each and against a clean control. The
 * archive-path pair shares one fixture tree, so the control and the instance differ by the one suite
 * body; the fix-record pair shares one range and one task-file shape, so they differ by the one name
 * the log claims.
 *
 * @returns {Promise<Record<string, any>>}
 */
async function measureDrivenChecks() {
  const measured = recorded();
  const archive = await repairedFixture();
  const claims = mkdtempSync(join(tmpdir(), `${FIXTURE_PREFIX}claims-`));
  try {
    const rename = measured.fixRecord.rename.recorded;
    const range = measured.fixRecord.rename.range;
    const absent = measured.fixRecord.claim.named;
    mkdirSync(join(claims, 'instance'), { recursive: true });
    mkdirSync(join(claims, 'control'), { recursive: true });
    await writeFile(
      join(claims, 'instance', 'T901.md'),
      claimTask('T901', absent),
    );
    await writeFile(
      join(claims, 'control', 'T902.md'),
      claimTask('T902', String(rename.to)),
    );

    const archiveArgv = [
      '--check',
      'archive',
      '--root',
      archive.root,
      '--milestone',
      LIVE_MILESTONE,
    ];
    await writeFile(join(archive.root, archive.file), archive.repaired);
    const archiveControl = recordRun('archive-paths', 'control', archiveArgv, [
      [archive.root, FIXTURE],
      [ROOT, ROOT_WORD],
    ]);
    await writeFile(join(archive.root, archive.file), archive.reverted);
    const archiveInstance = recordRun(
      'archive-paths',
      'instance',
      archiveArgv,
      [
        [archive.root, FIXTURE],
        [ROOT, ROOT_WORD],
      ],
    );

    const fixArgv = (tasks) => [
      '--check',
      'fix-record',
      '--root',
      ROOT,
      // The milestone is named rather than left to `.project/STATE.md`, because that file moves at
      // every shipment and a recorded run that named whichever milestone the state happened to bind
      // would re-derive a different answer the moment this milestone shipped - the same phase
      // dependency the range had, in a field the range does not reach.
      '--milestone',
      LIVE_MILESTONE,
      '--range',
      range,
      '--tasks',
      tasks,
      '--claims',
      'log',
    ];
    const fixControl = recordRun(
      'fix-record',
      'control',
      fixArgv(join(claims, 'control')),
      [
        [claims, FIXTURE],
        [ROOT, ROOT_WORD],
      ],
    );
    const fixInstance = recordRun(
      'fix-record',
      'instance',
      fixArgv(join(claims, 'instance')),
      [
        [claims, FIXTURE],
        [ROOT, ROOT_WORD],
      ],
    );

    const runs = [archiveControl, archiveInstance, fixControl, fixInstance];
    return {
      command:
        "node scripts/gate-integrity.mjs --check <archive|fix-record> --root <fixture>|. --milestone M044 --range <the record's rename range> --tasks <fixture> --claims log, run in process through main(argv) with stdout captured; every fixture path is recorded as <fixture>",
      examined: runs.length,
      fixtures: {
        archive: {
          suite: archive.file,
          path: archive.path,
          instance:
            "the suite with T003's repair reverted to the hardcoded live read T002 measured, so it opens a path the archive move deletes",
          control:
            'the same suite as this checkout carries it, resolving the path at read time so it opens whichever copy exists',
          tree: `a temp directory holding ${FIXTURE} with the live audit and its archive copy, and ${archive.file} written into it`,
        },
        fixRecord: {
          range,
          instance: `a task log claiming ${absent}, which ${range} carries no path for`,
          control: `a task log claiming ${String(rename.to)}, the new name of the rename ${range} carries as ${String(rename.status)}`,
          tree: `two temp directories under ${FIXTURE}, one task file each, so the pair differs by the one name the log claims`,
        },
      },
      runs,
      reading:
        'each check prints a clean line naming what it examined and a refusal line naming the file, the path or the task it reddened on; the instance run of each check exits 1 with a refusal and its control exits 0 with a named non-zero examined count, so the pair records the behaviour rather than the intent',
    };
  } finally {
    rmSync(archive.root, { recursive: true, force: true });
    rmSync(claims, { recursive: true, force: true });
  }
}

/**
 * One assertion line as the assertion it calls and the expression it asserts about, so a line that is
 * re-cut — the same assertion, with a different expected value — can be told from one that is deleted.
 * The shape is the call's own name and its first argument's text, which is the subject the assertion is
 * about; a re-cut keeps both.
 *
 * @param {string} line
 * @returns {string | null}
 */
function assertionShape(line) {
  const match = /\b(assert\.[A-Za-z]+|assert|expect)\(/.exec(line);
  if (match === null) return null;
  const start = match.index + match[0].length;
  let depth = 0;
  let end = start;
  for (; end < line.length; end += 1) {
    const character = line[end];
    if (character === '(' || character === '[' || character === '{') depth += 1;
    else if (character === ')' || character === ']' || character === '}') {
      if (depth === 0) break;
      depth -= 1;
    } else if (character === ',' && depth === 0) break;
  }
  return `${match[1]}(${line.slice(start, end).trim()}`;
}

/**
 * The assertion lines one differing suite gained, lost and re-cut against the measured head, with the
 * shape of every re-cut one so the record says which assertion moved rather than only how many. A suite
 * the head does not carry is wholly added, so its assertion count is read from the file.
 *
 * @param {string} baseline
 * @param {string} file
 * @param {boolean} present
 * @returns {{ added: number, removed: number, recut: number, dropped: number, shapes: string[] }}
 */
function assertionCounts(baseline, file, present) {
  if (!present) {
    const text = readFileSync(join(ROOT, file), 'utf8');
    return {
      added: text.split('\n').filter((line) => ASSERTION.test(line)).length,
      removed: 0,
      recut: 0,
      dropped: 0,
      shapes: [],
    };
  }
  const removed = [];
  const added = [];
  for (const line of git(['diff', baseline, '--', file]).split('\n')) {
    if (line.startsWith('---') || line.startsWith('+++')) continue;
    if (line.startsWith('-')) removed.push(line.slice(1));
    else if (line.startsWith('+')) added.push(line.slice(1));
  }
  const shown = added.filter((line) => ASSERTION.test(line));
  const grown = new Set(
    shown.map((line) => assertionShape(line)).filter((shape) => shape !== null),
  );
  const gone = removed.filter((line) => ASSERTION.test(line));
  const shapes = gone
    .map((line) => assertionShape(line))
    .filter((shape) => shape !== null && grown.has(shape));
  return {
    added: shown.length,
    removed: gone.length,
    recut: shapes.length,
    dropped: gone.length - shapes.length,
    shapes,
  };
}

/**
 * The line count of one file, counted the way `git diff --numstat` counts a wholly added path: every
 * line of it, a final newline closing the last line rather than opening an empty one.
 *
 * @param {string} file
 * @returns {number}
 */
function lineCount(file) {
  const text = readFileSync(join(ROOT, file), 'utf8');
  const lines = text.split('\n');
  return text.endsWith('\n') ? lines.length - 1 : lines.length;
}

/**
 * The suite diff against the head the intent measured at (SC6, AC4): every suite the tree carries,
 * whether the measured commit carries it at all, how many lines moved, and how many of those lines were
 * assertions. A suite that differs with no reason read for it is a failed derivation.
 *
 * @returns {Record<string, any>}
 */
// The suites a derivation found with no reason row. Held beside the section rather than inside it: the
// record is a reading of the tree, and adding a key to it would make every capture stale for a reason
// that has nothing to do with the tree changing.
let suiteDiffUnexplained = [];

function deriveSuiteDiff() {
  const baseline = git(['rev-parse', MEASURED_HEAD]).trim();
  const atBaseline = new Set(
    git(['ls-tree', '-r', '--name-only', baseline])
      .split('\n')
      .map((line) => line.trim())
      .filter((line) => line !== ''),
  );
  const listed = git([
    'ls-files',
    '--cached',
    '--others',
    '--exclude-standard',
    '--',
    ...TREE_ROOTS,
  ])
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line !== '')
    // `git ls-files --cached --others` lists an untracked path ahead of the indexed ones, so this
    // list's order would move the moment the landing commit appeared. The measurement is a set of
    // suites, so it is sorted here and the record does not depend on whether that commit has been
    // made yet - the same rule M056 T006 applied to the range.
    .sort();
  const suites = listed.filter((file) => SUITE_FILE.test(file));
  if (suites.length === 0) {
    fail(
      'git ls-files named no suite under the trees this milestone owns, so the diff would compare nothing',
    );
  }
  const moved = new Map();
  for (const line of git(['diff', '--numstat', baseline]).split('\n')) {
    if (line.trim() === '') continue;
    const [added, removed, file] = line.split('\t');
    if (file === undefined) continue;
    moved.set(file, {
      added: /^\d+$/.test(String(added)) ? Number(added) : null,
      removed: /^\d+$/.test(String(removed)) ? Number(removed) : null,
    });
  }

  const differing = [];
  // A missing reason row is collected rather than thrown. Throwing here used to kill every derived section
  // for every consumer, so one unexplained suite reddened nine assertions and none of them said what to
  // paste; the assertion that owns this section reports the rows instead, and everything else still reads
  // the tree it can see.
  const unexplained = (suiteDiffUnexplained = []);
  for (const file of suites) {
    const present = atBaseline.has(file);
    const counts = moved.get(file);
    if (present && counts === undefined) continue;
    const reason = SUITE_DIFF_REASONS[file];
    if (typeof reason !== 'string' || reason === '') {
      unexplained.push(file);
      continue;
    }
    const assertions = assertionCounts(baseline, file, present);
    // A suite the measured head lacks and the index does not carry either - the tree a capture runs on
    // has not committed it yet: `git diff --numstat` is silent about an untracked path, so the reading
    // is taken from the file, where every line is added and none is removed. That is the answer the
    // same command gives once the landing commit carries the path, so the record does not drift the
    // moment it does, and a row is measured rather than left null.
    const addedLines = counts?.added ?? (present ? null : lineCount(file));
    const removedLines = counts?.removed ?? (present ? null : 0);
    differing.push({
      file,
      status: present ? 'M' : 'A',
      atTheMeasuredHead: present,
      addedLines,
      removedLines,
      addedAssertionLines: assertions.added,
      removedAssertionLines: assertions.removed,
      recutAssertionLines: assertions.recut,
      droppedAssertionLines: assertions.dropped,
      recutAssertions: assertions.shapes,
      reason,
    });
  }
  if (differing.length === 0) {
    fail(
      `no suite differs from ${MEASURED_HEAD}, so the diff this section exists to record has nothing in it`,
    );
  }
  const edited = differing.filter((row) => row.atTheMeasuredHead);
  return {
    command: `git diff --numstat ${MEASURED_HEAD} over ${TREE_ROOTS.join(' ')}, and git diff ${MEASURED_HEAD} -- <suite> for each suite that differs; git ls-tree -r --name-only ${MEASURED_HEAD} says which the measured head carries`,
    baseline: { named: MEASURED_HEAD, commit: baseline },
    examined: suites.length,
    filesListed: listed.length,
    differing,
    counts: {
      differing: differing.length,
      edited: edited.length,
      added: differing.length - edited.length,
      removedAssertionLines: differing.reduce(
        (sum, row) => sum + row.removedAssertionLines,
        0,
      ),
      recutAssertionLines: differing.reduce(
        (sum, row) => sum + row.recutAssertionLines,
        0,
      ),
      droppedAssertionLines: differing.reduce(
        (sum, row) => sum + row.droppedAssertionLines,
        0,
      ),
      addedAssertionLines: differing.reduce(
        (sum, row) => sum + row.addedAssertionLines,
        0,
      ),
    },
    reading:
      'every suite this tree carries is compared with the head the intent measured at, and each one that differs carries the reason it differs, the lines it moved and the assertion lines among them; a removed assertion line whose own assertion was added back with the same call and the same subject is recorded as re-cut, and one that was not is recorded as dropped, so no suite that differs is left unexplained and no assertion is argued about rather than counted',
  };
}

/**
 * The count of suites and test declarations the project's own verify runs (AC3): the number a removed
 * test moves downward, derived from the files rather than from a run of the suite itself, because this
 * measurement is taken inside that run.
 *
 * @returns {Record<string, any>}
 */
function deriveWholeTree() {
  const command = `git ls-files --cached --others --exclude-standard -- ${TREE_ROOTS.join(' ')}`;
  const listed = git([
    'ls-files',
    '--cached',
    '--others',
    '--exclude-standard',
    '--',
    ...TREE_ROOTS,
  ])
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line !== '');
  const suites = listed.filter((file) => SUITE_FILE.test(file));
  if (suites.length === 0) {
    fail(
      'git ls-files named no suite, so the count this section records would be zero rather than a reading',
    );
  }
  /** @type {Record<string, number>} */
  const byRoot = { scripts: 0, extension: 0, apps: 0, src: 0, skills: 0 };
  for (const file of suites) {
    const root = file.startsWith('.') ? 'skills' : (file.split('/')[0] ?? '');
    if (!Object.hasOwn(byRoot, root)) {
      fail(
        `${file} sits under ${root}, which this count does not name, so the total would not be the whole tree`,
      );
    }
    byRoot[root] += 1;
  }
  let tests = 0;
  let describes = 0;
  for (const file of suites) {
    const text = readFileSync(join(ROOT, file), 'utf8');
    tests += (text.match(/^[ \t]*(?:test|it)\(/gm) ?? []).length;
    describes += (text.match(/^[ \t]*describe\(/gm) ?? []).length;
  }
  return {
    command,
    examined: suites.length,
    filesListed: listed.length,
    suites: { ...byRoot, total: suites.length },
    declarations: { tests, describes, total: tests + describes },
    rule: 'a suite is a file under one of the named roots whose basename carries `.test.` or `.spec.` before its extension; a declaration is a line whose first token is `test(`, `it(` or `describe(`',
    run: {
      command: 'npm run check && npm test',
      reading:
        'the run is the project verify itself, so its own totals are pasted in T004s report rather than recorded here: a measurement taken inside the run cannot report the run',
    },
    reading:
      'the suite count and the declaration count are read from the files the project verify would run, so a removed test moves the number downward and a green run on a smaller tree is visible as a smaller tree',
  };
}

/**
 * The driven-check section's own shape: both checks, both shapes, both readings and both statuses.
 *
 * @param {any} section
 * @returns {void}
 */
function assertDrivenChecksShape(section) {
  assertExamined(section, 'drivenChecks');
  if (
    !Array.isArray(section.runs) ||
    section.runs.length !== section.examined
  ) {
    fail(
      `drivenChecks.examined is ${JSON.stringify(section.examined)} and it carries ${String(section.runs?.length)} run(s)`,
    );
  }
  for (const check of ['archive-paths', 'fix-record']) {
    for (const shape of ['instance', 'control']) {
      const run = section.runs.find(
        (one) => one?.check === check && one?.shape === shape,
      );
      if (run === undefined) {
        fail(`drivenChecks carries no ${shape} run of the ${check} check`);
      }
      if (!Array.isArray(run.printed) || run.printed.length === 0) {
        fail(
          `the ${shape} run of ${check} records no printed line, so what it printed is not in the record`,
        );
      }
      if (typeof run.exitStatus !== 'number') {
        fail(
          `the ${shape} run of ${check} records exit status ${JSON.stringify(run.exitStatus)}`,
        );
      }
      const refusals = run.printed.filter((line) =>
        line.startsWith('gate-integrity: refusal '),
      ).length;
      if (run.refusals !== refusals) {
        fail(
          `the ${shape} run of ${check} records ${String(run.refusals)} refusal(s) and its printed lines carry ${String(refusals)}`,
        );
      }
    }
  }
  if (!isObject(section.fixtures)) {
    fail('drivenChecks does not say which tree each run was driven on');
  }
}

/**
 * The suite-diff section's own shape: every differing suite carries a reason and its line counts, and
 * the counts add up to the rows.
 *
 * @param {any} section
 * @returns {void}
 */
function assertSuiteDiffShape(section) {
  assertExamined(section, 'suiteDiff');
  if (!Array.isArray(section.differing) || section.differing.length === 0) {
    fail('suiteDiff carries no differing suite, so nothing was compared');
  }
  if (section.counts?.differing !== section.differing.length) {
    fail(
      `suiteDiff.counts.differing is ${JSON.stringify(section.counts?.differing)} and it carries ${section.differing.length} row(s)`,
    );
  }
  for (const row of section.differing) {
    if (typeof row.file !== 'string' || !SUITE_FILE.test(row.file)) {
      fail(
        `suiteDiff records ${JSON.stringify(row.file)}, which is not a suite`,
      );
    }
    if (typeof row.reason !== 'string' || row.reason.length < 60) {
      fail(
        `${row.file} differs and its reason is not a statement about the diff: ${JSON.stringify(row.reason)}`,
      );
    }
    if (row.droppedAssertionLines !== 0) {
      fail(
        `${row.file} records ${String(row.droppedAssertionLines)} dropped assertion line(s): SC6 permits the navigation pin to be replaced and no assertion to be deleted`,
      );
    }
    if (
      row.removedAssertionLines - row.recutAssertionLines !==
      row.droppedAssertionLines
    ) {
      fail(
        `${row.file} records ${String(row.removedAssertionLines)} removed assertion line(s), ${String(row.recutAssertionLines)} re-cut and ${String(row.droppedAssertionLines)} dropped, which do not add up`,
      );
    }
  }
  for (const row of section.differing.filter((one) => !one.atTheMeasuredHead)) {
    if (row.status !== 'A' || row.removedLines !== 0) {
      fail(
        `${row.file} is absent from ${MEASURED_HEAD} and is recorded ${String(row.status)} with ${String(row.removedLines)} removed line(s)`,
      );
    }
  }
}

/**
 * The whole-tree section's own shape: the roots add up to the total, and the declarations are counted.
 *
 * @param {any} section
 * @returns {void}
 */
function assertWholeTreeShape(section) {
  assertExamined(section, 'wholeTree');
  const named = ['scripts', 'extension', 'apps', 'src', 'skills'];
  const sum = named.reduce((total, root) => total + section.suites[root], 0);
  if (sum !== section.suites.total) {
    fail(
      `wholeTree.suites.total is ${JSON.stringify(section.suites.total)} and its roots add up to ${String(sum)}`,
    );
  }
  for (const key of ['tests', 'describes', 'total']) {
    if (typeof section.declarations[key] !== 'number') {
      fail(
        `wholeTree.declarations.${key} is ${JSON.stringify(section.declarations[key])}`,
      );
    }
  }
  if (section.declarations.total === 0) {
    fail(
      'wholeTree counted no test declaration, so a removed test would not show',
    );
  }
}

// The fixture write is asynchronous and every reader of `derivedSections()` is not, so the one
// measurement that needs a tree on disk is taken here, before any test in this file runs.
before(async () => {
  DRIVEN = await measureDrivenChecks();
});

test('T004 AC1: each check is driven on its measured instance and a clean control, with what it printed and its exit status', (t) => {
  const section = derivedDrivenChecks();
  assert.doesNotThrow(() => assertDrivenChecksShape(section));

  for (const check of ['archive-paths', 'fix-record']) {
    const instance = section.runs.find(
      (run) => run.check === check && run.shape === 'instance',
    );
    const control = section.runs.find(
      (run) => run.check === check && run.shape === 'control',
    );
    assert.ok(instance, `the record must carry the ${check} instance run`);
    assert.ok(control, `the record must carry the ${check} control run`);
    assert.equal(
      instance.exitStatus,
      1,
      `the ${check} instance must exit 1 as a refusal: ${instance.printed.join(' | ')}`,
    );
    assert.equal(
      control.exitStatus,
      0,
      `the ${check} control must exit 0 as a clean run: ${control.printed.join(' | ')}`,
    );
    assert.ok(
      instance.refusals > 0,
      `the ${check} instance must print a refusal line: ${instance.printed.join(' | ')}`,
    );
    assert.equal(
      control.refusals,
      0,
      `the ${check} control must print no refusal: ${control.printed.join(' | ')}`,
    );
    assert.match(
      control.printed.join('\n'),
      /clean - examined [1-9]/,
      `the ${check} control must state a non-zero examined count rather than passing over nothing: ${control.printed.join(' | ')}`,
    );
    t.diagnostic(
      `${check}: instance exit ${String(instance.exitStatus)} with ${String(instance.refusals)} refusal(s), control exit ${String(control.exitStatus)} with 0`,
    );
  }

  // The instance of each check names the artefact the defect sits in, and the control is the same
  // fixture with the one repair restored, so the pair is a control rather than two unrelated runs.
  const archiveInstance = section.runs.find(
    (run) => run.check === 'archive-paths' && run.shape === 'instance',
  );
  assert.ok(
    archiveInstance.printed.some(
      (line) =>
        line.includes(String(section.fixtures.archive.suite)) &&
        line.includes(String(section.fixtures.archive.path)),
    ),
    `the archive-path refusal must name the suite and the path: ${archiveInstance.printed.join(' | ')}`,
  );
  const fixInstance = section.runs.find(
    (run) => run.check === 'fix-record' && run.shape === 'instance',
  );
  assert.ok(
    fixInstance.printed.some(
      (line) => line.includes('T901') && line.includes(CLAIMED_PATH),
    ),
    `the fix-record refusal must name the task and the file: ${fixInstance.printed.join(' | ')}`,
  );

  // A control is a control rather than a second run: the archive-path pair shares one argument list, so
  // the two differ by the suite body and nothing else, and the fix-record pair differs at exactly one
  // argument, the task directory the claim is read from.
  const archiveRuns = section.runs.filter(
    (run) => run.check === 'archive-paths',
  );
  assert.equal(
    new Set(archiveRuns.map((run) => run.argv.join(' '))).size,
    1,
    `the archive-path pair must be driven with one argument list: ${JSON.stringify(archiveRuns.map((run) => run.argv))}`,
  );
  const fixRuns = section.runs.filter((run) => run.check === 'fix-record');
  assert.equal(
    fixRuns.length,
    2,
    'the fix-record check carries one instance and one control',
  );
  const left = fixRuns[0]?.argv ?? [];
  const right = fixRuns[1]?.argv ?? [];
  assert.equal(
    left.length,
    right.length,
    'the fix-record pair is driven with the same flags',
  );
  assert.equal(
    left.filter((argument, index) => argument !== right[index]).length,
    1,
    `the fix-record pair must differ at one argument, the task directory the claim is read from: ${JSON.stringify([left, right])}`,
  );
});

test('T004 AC4: every suite is diffed against the measured head, and an unexplained difference fails', (t) => {
  const section = derivedSections().suiteDiff;
  assertSuiteDiffShape(section);

  // One assertion owns the missing rows, and it prints the row to paste. The rest of the run reads the
  // tree it can see, because a suite with no reason row no longer throws out of the derivation.
  if (suiteDiffUnexplained.length > 0) {
    const rows = suiteDiffUnexplained
      .map(
        (file) =>
          `  '${file}': '<what the suite is, what it reads, what it refuses>',`,
      )
      .join('\n');
    assert.fail(
      `${suiteDiffUnexplained.join(', ')} differs from ${MEASURED_HEAD} and SUITE_DIFF_REASONS has no row for it.\n` +
        'Add, appended after the last Object.assign in this file:\n\n' +
        `Object.assign(SUITE_DIFF_REASONS, {\n${rows}\n});\n\n` +
        'No other assertion in this run is affected.',
    );
  }

  const edited = section.differing.filter((row) => row.atTheMeasuredHead);
  assert.ok(
    edited.length > 0,
    `no suite the measured head carries differs, so the diff proves nothing: ${JSON.stringify(section.differing.map((row) => row.file))}`,
  );
  const pin = edited.find(
    (row) => row.file === 'scripts/navigation-blocking.test.mjs',
  );
  assert.ok(
    pin,
    `the navigation pin SC6 names must appear in the diff: ${JSON.stringify(edited.map((row) => row.file))}`,
  );
  assert.ok(
    pin.addedAssertionLines > 0,
    `the replaced pin must carry added assertion lines, or nothing was asserted: ${JSON.stringify(pin)}`,
  );
  for (const row of edited) {
    assert.match(
      row.reason,
      /\S/,
      `${row.file} differs and no reason was recorded for it`,
    );
  }
  assert.equal(
    section.counts.droppedAssertionLines,
    0,
    `no assertion line may be dropped from a shipped suite (SC6): ${JSON.stringify(
      section.differing
        .filter((row) => row.droppedAssertionLines > 0)
        .map((row) => row.file),
    )}`,
  );
  // A removed assertion line is only a re-cut when the same assertion is added back about the same
  // subject, so the navigation-capture re-pin is recorded as one re-cut rather than as a deletion.
  for (const row of edited.filter((one) => one.removedAssertionLines > 0)) {
    assert.equal(
      row.droppedAssertionLines,
      0,
      `${row.file} removed ${String(row.removedAssertionLines)} assertion line(s) and dropped ${String(row.droppedAssertionLines)}: ${JSON.stringify(row.recutAssertions)}`,
    );
    assert.ok(
      row.recutAssertions.length > 0,
      `${row.file} records a re-cut assertion and names none: ${JSON.stringify(row)}`,
    );
  }
  // A row the derivation cannot explain is refused rather than recorded: planted here, so the refusal
  // is exercised instead of asserted about.
  let message = '';
  try {
    assert.doesNotThrow(() => {
      const planted = clone(section);
      planted.counts.differing += 1;
      planted.differing.push({
        file: 'scripts/planted.test.mjs',
        status: 'M',
        atTheMeasuredHead: true,
        addedLines: 1,
        removedLines: 1,
        addedAssertionLines: 1,
        removedAssertionLines: 1,
        recutAssertionLines: 0,
        droppedAssertionLines: 1,
        recutAssertions: [],
        reason:
          'planted: a removed assertion line, to prove the guard refuses one',
      });
      assertSuiteDiffShape(planted);
    });
  } catch (error) {
    message = error instanceof Error ? error.message : String(error);
  }
  t.diagnostic(`mutant failure: ${message}`);
  assert.match(
    message,
    /dropped assertion line/,
    `a suite whose diff drops an assertion line must redden the shape guard; it produced ${JSON.stringify(message.slice(0, 240))}`,
  );
  t.diagnostic(
    `suiteDiff: ${String(section.examined)} suite(s) compared with ${MEASURED_HEAD}, ${String(
      section.counts.differing,
    )} differ (${String(section.counts.edited)} edited, ${String(
      section.counts.added,
    )} added), ${String(section.counts.removedAssertionLines)} assertion line(s) removed of which ${String(
      section.counts.recutAssertionLines,
    )} were re-cut and ${String(section.counts.droppedAssertionLines)} dropped`,
  );
  for (const row of section.differing) {
    t.diagnostic(
      `${row.status} ${row.file}: +${String(row.addedLines)}/-${String(
        row.removedLines,
      )}, assertions +${String(row.addedAssertionLines)}/-${String(
        row.removedAssertionLines,
      )} (${String(row.recutAssertionLines)} re-cut, ${String(
        row.droppedAssertionLines,
      )} dropped) - ${row.reason}`,
    );
  }
});

test('T004 AC3: the tree the project verify runs is counted, so a removed test is a smaller number', (t) => {
  const section = derivedSections().wholeTree;
  assert.doesNotThrow(() => assertWholeTreeShape(section));
  for (const root of ['scripts', 'extension', 'src', 'skills']) {
    assert.ok(
      section.suites[root] > 0,
      `wholeTree.suites.${root} is ${String(section.suites[root])}, so a root the verify runs examined nothing`,
    );
  }
  assert.ok(
    section.declarations.tests > 0 && section.declarations.describes > 0,
    `the tree must carry both test and describe declarations: ${JSON.stringify(section.declarations)}`,
  );
  t.diagnostic(
    `wholeTree: ${String(section.suites.total)} suite(s) of ${String(
      section.filesListed,
    )} listed file(s) ${JSON.stringify(section.suites)}, ${String(
      section.declarations.tests,
    )} test declaration(s) in ${String(section.declarations.describes)} group(s)`,
  );
});

test('T004: the three new sections are what this head derives, so a default run is a read', (t) => {
  const record = recorded();
  const derived = derivedSections();
  for (const name of ['drivenChecks', 'suiteDiff', 'wholeTree']) {
    assert.deepEqual(
      record[name],
      derived[name],
      `${name} in the recording is not what this head derives: ${JSON.stringify(
        firstDifference(record[name], derived[name], name),
      )}`,
    );
  }
  assert.deepEqual(
    record.capture.remeasured,
    sectionsOf(derived),
    'the capture block must name every section an armed run re-measures, so the list cannot go stale',
  );
  t.diagnostic(
    `sections re-measured by an armed run: ${record.capture.remeasured.join(', ')}`,
  );
});

// ============ T003: the range the stage is held to at this head (SC3, SC4; E5, E7, E8) ============
//
// Appended after the last line the record pins, so no line above moves. This section names no such
// path and spawns nothing: it drives the exported `workRange` and the gate's printed line, both of
// which read this tree's `git log` and nothing else. Both milestones below are read from that log
// rather than named: naming them is what left this fixture asserting M044 was newest after M045
// shipped, and M055's predecessor unshipped after M055 shipped at 1aff7555.
/** Every ship commit `git log` records, newest first. */
const SHIPPED_MILESTONES = execFileSync(
  'git',
  ['log', '--format=%s', '--grep=^ship: M'],
  { cwd: ROOT, encoding: 'utf8' },
)
  .split('\n')
  .map((line) => /^ship: (M\d+)/.exec(line)?.[1] ?? '')
  .filter((id) => id !== '');
assert.ok(SHIPPED_MILESTONES.length > 0, 'git log names a ship commit');
/** The newest ship commit the log carries, which the fallback's base is: the property is "newest". */
const NEWEST_SHIPPED_MILESTONE = SHIPPED_MILESTONES[0];
/**
 * The milestone whose numerically previous id carries no ship commit: the lowest id the log records
 * no shipment for, plus one, so the instance moves with the log instead of being named here.
 */
const UNSHIPPED_PREDECESSOR = (() => {
  let id = 1;
  while (SHIPPED_MILESTONES.includes(`M${String(id).padStart(3, '0')}`))
    id += 1;
  return `M${String(id).padStart(3, '0')}`;
})();
const UNSHIPPED_MILESTONE = `M${String(Number(UNSHIPPED_PREDECESSOR.slice(1)) + 1).padStart(3, '0')}`;

test('T003 E5, E7: a milestone whose numerically previous id is unshipped derives a range, and the base it used is printed', (t) => {
  const newest = shipRange({ root: ROOT, milestone: NEWEST_SHIPPED_MILESTONE });
  assert.equal(
    newest.error,
    '',
    `git log must record ${NEWEST_SHIPPED_MILESTONE}'s ship commit for this measurement to mean anything: ${newest.error}`,
  );
  assert.ok(
    newest.head !== null,
    `${NEWEST_SHIPPED_MILESTONE} must have a ship commit for the fallback to have a base`,
  );

  // The defect this task repairs: the numerically previous id is unshipped, and the range is
  // derived anyway rather than stopping with the predecessor's missing ship commit named.
  const derived = workRange(ROOT, UNSHIPPED_MILESTONE);
  assert.equal(
    derived.error,
    '',
    `an unshipped predecessor id must not stop the derivation: ${derived.error}`,
  );
  assert.equal(
    derived.mode,
    'newest-ship',
    `the rule that answered must be named in the answer, and it must be the fallback rather than the refusal: ${JSON.stringify({ mode: derived.mode, rule: derived.rule })}`,
  );
  assert.equal(
    derived.base?.sha,
    newest.head.sha,
    `the base must be the newest ship commit git log carries, not an invented one: ${JSON.stringify(derived.base)}`,
  );
  assert.match(
    String(derived.rule),
    new RegExp(`no ship commit for ${UNSHIPPED_PREDECESSOR}\\b`),
    `the rule that answered must name the predecessor id it could not use: ${String(derived.rule)}`,
  );
  assert.match(
    String(derived.rule),
    new RegExp(derived.base.sha.slice(0, 8)),
    `the rule must print the base it used: ${String(derived.rule)}`,
  );
  assert.equal(
    derived.range,
    `${derived.base.sha}..${derived.head.sha}`,
    `the range must be the base the rule answered to this tree's head: ${derived.range}`,
  );
  assert.match(
    derived.range,
    /^[0-9a-f]{40}\.\.[0-9a-f]{40}$/,
    `the range must be a pair of commits: ${derived.range}`,
  );

  // E5: the head is this tree's HEAD whether or not the milestone's own ship commit exists, so the
  // range derives the same answer before the shipment and after it: its own ship commit is a base.
  const shipped = workRange(ROOT, NEWEST_SHIPPED_MILESTONE);
  const predecessor = shipRange({
    root: ROOT,
    milestone: `M${String(Number(NEWEST_SHIPPED_MILESTONE.slice(1)) - 1).padStart(3, '0')}`,
  });
  assert.equal(
    shipped.mode,
    'ship',
    `a shipped milestone must start from its predecessor's ship commit: ${JSON.stringify({ mode: shipped.mode, rule: shipped.rule })}`,
  );
  assert.equal(
    shipped.base?.sha,
    predecessor.head?.sha,
    `the base must be M043's ship commit: ${JSON.stringify(shipped.base)}`,
  );
  assert.notEqual(
    shipped.head?.sha,
    newest.head.sha,
    `the head must not be the milestone's own ship commit, or the range would move the moment that commit appeared: ${JSON.stringify(shipped.head)}`,
  );
  assert.equal(
    shipped.head?.sha,
    derived.head.sha,
    `one tree has one head, so the two derivations must agree on it: ${JSON.stringify(
      {
        derived: derived.head,
        shipped: shipped.head,
      },
    )}`,
  );

  // The stage prints which rule answered and which base it used, so a reader of the run sees the
  // range's origin rather than only its pair of shas.
  const run = gate({
    root: ROOT,
    milestone: UNSHIPPED_MILESTONE,
    check: 'fix-record',
  });
  assert.equal(
    run.code,
    0,
    `the stage must pass on this tree once the range is derived: ${run.lines.join(' | ')}`,
  );
  const reading = run.lines.find((line) =>
    line.includes('gate-integrity: fix-record '),
  );
  assert.ok(
    reading,
    `the stage must print the line it decided on: ${run.lines.join(' | ')}`,
  );
  assert.match(
    String(reading),
    /rule newest-ship: /,
    `the printed line must name the rule that answered: ${String(reading)}`,
  );
  assert.match(
    String(reading),
    new RegExp(derived.base.sha.slice(0, 8)),
    `the printed line must name the base it used: ${String(reading)}`,
  );
  assert.match(
    String(reading),
    new RegExp(derived.range.replace(/\.\./, '\\.\\.')),
    `the printed line must name the range it held the claims to: ${String(reading)}`,
  );
  t.diagnostic(
    `E7: ${UNSHIPPED_MILESTONE} derives ${derived.range} by rule ${derived.mode} - ${derived.rule}`,
  );
  t.diagnostic(
    `E5: ${NEWEST_SHIPPED_MILESTONE} derives ${shipped.range} by rule ${shipped.mode}`,
  );
  t.diagnostic(`printed: ${String(reading)}`);
});

test(`T003 E8: restoring the numeric-predecessor rule refuses this milestone, and the refusal names ${UNSHIPPED_PREDECESSOR}`, (t) => {
  // The mutant is the branch a regression would take: the predecessor's ship commit or nothing. The
  // pair below differs by that rule alone, so the failure the mutant produces is the one the repair
  // removes rather than a failure the measurement was going to report anyway.
  const repaired = workRange(ROOT, UNSHIPPED_MILESTONE);
  const restored = workRange(
    ROOT,
    UNSHIPPED_MILESTONE,
    null,
    MUTANTS.workRange,
  );
  assert.equal(
    repaired.error,
    '',
    `the repaired rule must derive a range, or the pair proves nothing: ${repaired.error}`,
  );
  assert.equal(
    restored.mode,
    'none',
    `the mutant must refuse, so restoring the rule is what reddens the test above: ${JSON.stringify({ mode: restored.mode, rule: restored.rule })}`,
  );
  assert.equal(
    restored.range,
    '',
    `a refusal must carry no range: ${JSON.stringify(restored.range)}`,
  );
  assert.equal(
    restored.base,
    null,
    `a refusal must name no base: ${JSON.stringify(restored.base)}`,
  );
  assert.match(
    String(restored.error),
    new RegExp(`names no ship commit for ${UNSHIPPED_PREDECESSOR}\\b`),
    `the refusal must name the predecessor id whose ship commit git log does not carry: ${String(restored.error)}`,
  );
  assert.match(
    String(restored.error),
    /numeric-predecessor rule/,
    `the refusal must name the rule that failed: ${String(restored.error)}`,
  );
  // The gate cannot derive a range under the mutant either, and its refusal names the rule.
  t.diagnostic(`E8 mutant failure: ${String(restored.error)}`);
  t.diagnostic(
    `E8: the repair answers ${repaired.range}; the restored rule answers ${JSON.stringify(restored.range)} and refuses`,
  );
});

// ======== T006: existence, one normalised token, two ends, and one markdown file of tasks ========
//
// Wave 4's review proved the pin branch disarmed the exists-nowhere refusal for exactly the two path
// shapes tasks declare: `isPinnable` tested a *spelling* (`SUITE_PATH`, `RECORDING_PATH`,
// `existsSync`) and the pin branch accepted two absences as equal, so a declared suite-shaped name and
// a recording-shaped name that no commit and no tree carried were printed as `pin … not judged as a
// change`. Three smaller defects sat beside it in the same reading: the declaration match stripped a
// leading `./` while the range match did not, `rangeEnds` split a three-dot range into a base and a
// head that does not exist, and `--tasks` given one markdown file crashed with `ENOTDIR` because the
// directory listing came first. One test per defect below, each named so a red run says which rule it
// is about. Appended after the last line the record pins, and no line here spells a dot-project path,
// so the record's own enumeration of this file's references does not move.

/** The suite-shaped path no commit of M035's range and no tree carries: the shape tasks declare most. */
const ABSENT_SUITE = 'scripts/absent-probe-suite.test.mjs';

/** The recording-shaped path no commit of M035's range and no tree carries. */
const ABSENT_RECORDING = 'research/raw/m999-absent-recording.json';

/**
 * One task file whose `files:` front matter declares `named` and whose `## Log` names `logged`, in the
 * shape the fix-record check reads: the declaration is what makes the token judged rather than a
 * mention, and the log line is where the pin and the claim are read from.
 *
 * @param {string} id
 * @param {string} named the path the task declares
 * @param {string} logged the token its `## Log` names - the same path, or the same path another way
 * @returns {{ id: string, file: string, text: string }}
 */
function declaringTask(id, named, logged) {
  return {
    id,
    file: `fixture/${id}-declare.md`,
    text: [
      '---',
      `id: ${id}`,
      'files:',
      `  - ${named}`,
      '---',
      '',
      '## Log',
      `- the gate reads \`${logged}\` while measuring the tree fact`,
      '',
    ].join('\n'),
  };
}

test('T006: a declared suite-shaped path no commit and no tree carries is refused, not pinned', (t) => {
  const range = shipRange({ root: ROOT, milestone: '035' });
  assert.equal(range.error, '', `M035's range must derive: ${range.error}`);
  assert.equal(
    existsSync(join(ROOT, ABSENT_SUITE)),
    false,
    `${ABSENT_SUITE} must exist nowhere for this test to measure the defect: this tree carries it`,
  );
  const tasks = [declaringTask('T908', ABSENT_SUITE, ABSENT_SUITE)];

  const report = checkFixRecord({
    root: ROOT,
    range: range.range,
    tasks,
    claims: 'declared',
  });
  assert.deepEqual(
    report.pins,
    [],
    `a suite-shaped path that exists nowhere is not a pin: the pin rule must not absolve a path that exists nowhere, and it pinned ${JSON.stringify(
      report.pins.map((pin) => pin.file),
    )}`,
  );
  assert.equal(
    report.claims.length,
    1,
    `a declared path the range does not carry is a claim held against it: ${JSON.stringify(
      report.claims,
    )}`,
  );
  const finding = report.findings.find((one) => one.file === ABSENT_SUITE);
  assert.ok(
    finding,
    `a declared suite-shaped path no commit in ${range.range} carries and this tree does not carry must be a finding naming ${ABSENT_SUITE}: the pin rule must not absolve a path that exists nowhere, and the run reported ${JSON.stringify(
      report.findings.map(
        (one) => `${one.task} ${String(one.file)} ${String(one.class)}`,
      ),
    )}`,
  );
  assert.equal(finding.class, 'claim-absent-from-the-range');
  assert.match(
    String(finding.reason),
    new RegExp(escapeForRegExp(range.range)),
    `the finding must name the range it was held against: ${String(finding.reason)}`,
  );
  assert.equal(report.ok, false);

  // The mutant restores the spelling rule, so `SUITE_PATH` alone makes the absent path pinnable and
  // two absences are read as equal. That pin is the defect; the assertion above is the one an armed run
  // reddens, and it names the rule the pin breaks.
  const mutated = checkFixRecord({
    root: ROOT,
    range: range.range,
    tasks,
    claims: 'declared',
    mutant: MUTANTS.fixRecordPin,
  });
  assert.deepEqual(
    mutated.findings,
    [],
    `the spelling rule must absolve ${ABSENT_SUITE} by its name, which is the defect the existence rule removes: ${JSON.stringify(
      mutated.findings,
    )}`,
  );
  assert.equal(
    mutated.pins.length,
    1,
    `the mutant must pin ${ABSENT_SUITE} although no commit and no tree carries it, or the armed run below proves nothing: ${JSON.stringify(
      mutated.pins,
    )}`,
  );
  t.diagnostic(
    `T006 pin: ${ABSENT_SUITE} is a claim absent from ${range.range}; under ${MUTANTS.fixRecordPin} it is 1 pin and 0 finding`,
  );
});

test('T006: a declared recording-shaped path no commit and no tree carries is refused, not pinned', (t) => {
  const range = shipRange({ root: ROOT, milestone: '035' });
  assert.equal(range.error, '', `M035's range must derive: ${range.error}`);
  assert.equal(
    existsSync(join(ROOT, ABSENT_RECORDING)),
    false,
    `${ABSENT_RECORDING} must exist nowhere for this test to measure the defect: this tree carries it`,
  );
  const tasks = [declaringTask('T909', ABSENT_RECORDING, ABSENT_RECORDING)];

  const report = checkFixRecord({
    root: ROOT,
    range: range.range,
    tasks,
    claims: 'declared',
  });
  assert.deepEqual(
    report.pins,
    [],
    `a recording-shaped path that exists nowhere is not a pin: the pin rule must not absolve a path that exists nowhere, and it pinned ${JSON.stringify(
      report.pins.map((pin) => pin.file),
    )}`,
  );
  const finding = report.findings.find((one) => one.file === ABSENT_RECORDING);
  assert.ok(
    finding,
    `a declared recording-shaped path no commit in ${range.range} carries and this tree does not carry must be a finding naming ${ABSENT_RECORDING}: the pin rule must not absolve a path that exists nowhere, and the run reported ${JSON.stringify(
      report.findings.map(
        (one) => `${one.task} ${String(one.file)} ${String(one.class)}`,
      ),
    )}`,
  );
  assert.equal(finding.class, 'claim-absent-from-the-range');
  assert.match(
    String(finding.reason),
    new RegExp(escapeForRegExp(range.range)),
    `the finding must name the range it was held against: ${String(finding.reason)}`,
  );
  assert.equal(report.ok, false);

  const mutated = checkFixRecord({
    root: ROOT,
    range: range.range,
    tasks,
    claims: 'declared',
    mutant: MUTANTS.fixRecordPin,
  });
  assert.deepEqual(
    mutated.findings,
    [],
    `the spelling rule must absolve ${ABSENT_RECORDING} by its name, which is the defect the existence rule removes: ${JSON.stringify(
      mutated.findings,
    )}`,
  );
  assert.equal(
    mutated.pins.length,
    1,
    `the mutant must pin ${ABSENT_RECORDING} although no commit and no tree carries it, or the armed run below proves nothing: ${JSON.stringify(
      mutated.pins,
    )}`,
  );
  t.diagnostic(
    `T006 pin: ${ABSENT_RECORDING} is a claim absent from ${range.range}; under ${MUTANTS.fixRecordPin} it is 1 pin and 0 finding`,
  );
});

test('T006: a path named with a leading dot-slash and one named bare produce the same verdict', (t) => {
  const range = shipRange({ root: ROOT, milestone: '044' });
  assert.equal(range.error, '', `M044's range must derive: ${range.error}`);
  // A path M044's own range carries, so neither spelling can be pinned: the pair differs by how the
  // token is spelled and by nothing else.
  const named = 'research/raw/m044-gate-shapes.json';

  const verdict = (spelling, mutant = null) => {
    const run = checkFixRecord({
      root: ROOT,
      range: range.range,
      tasks: [declaringTask('T910', named, spelling)],
      claims: 'declared',
      mutant,
    });
    return {
      ok: run.ok,
      claimsExamined: run.claimsExamined,
      pinsExamined: run.pinsExamined,
      inTheRange: run.claims.map((claim) => claim.inTheRange),
      findings: run.findings.map(
        (one) => `${String(one.file)} ${String(one.class)}`,
      ),
    };
  };

  const bare = verdict(named);
  const dotted = verdict(`./${named}`);
  assert.deepEqual(
    dotted,
    bare,
    `a Log naming ./${named} and one naming ${named} must produce the same verdict at ${range.range}: the token must be normalised once, before the declaration test and the range test, and the two runs read ${JSON.stringify(
      { bare, dotted },
    )}`,
  );
  assert.deepEqual(
    bare.inTheRange,
    [true],
    `the bare spelling must be a claim the range carries: ${JSON.stringify(bare)}`,
  );
  assert.deepEqual(bare.findings, []);

  // The mutant reads the range with the token as written, which is the asymmetry the review measured:
  // the dot-slash spelling is refused `claim-absent-from-the-range` while the bare spelling passes.
  const mutated = verdict(`./${named}`, MUTANTS.fixRecordToken);
  assert.deepEqual(
    mutated.findings,
    [`${named} claim-absent-from-the-range`],
    `the mutant must refuse the dot-slash spelling the bare spelling passes, which is the asymmetry one normalisation removes: ${JSON.stringify(
      mutated,
    )}`,
  );
  t.diagnostic(
    `T006 token: ${named} reads ${JSON.stringify(bare)} bare and ${JSON.stringify(
      dotted,
    )} with a leading ./; under ${MUTANTS.fixRecordToken} the dot-slash form reads ${JSON.stringify(mutated)}`,
  );
});

test('T006: a three-dot range is refused with its form named, not read as a two-dot range', (t) => {
  const range = shipRange({ root: ROOT, milestone: '044' });
  assert.equal(range.error, '', `M044's range must derive: ${range.error}`);
  const named = 'research/raw/m044-gate-shapes.json';
  const tasks = [declaringTask('T911', named, named)];

  // The control: the same task over the same two commits, spelled `base..head`, is clean. So the
  // refusal below is the range's form rather than the claim.
  const pair = checkFixRecord({
    root: ROOT,
    range: range.range,
    tasks,
    claims: 'declared',
  });
  assert.equal(
    pair.ok,
    true,
    `the two-dot range must read the same task cleanly, or the refusal below is not the range's form: ${JSON.stringify(
      pair.findings.map((one) => `${String(one.file)} ${String(one.class)}`),
    )}`,
  );

  const three = range.range.replace('..', '...');
  assert.equal(three, `${range.base.sha}...${range.head.sha}`);
  const report = checkFixRecord({
    root: ROOT,
    range: three,
    tasks,
    claims: 'declared',
  });
  assert.equal(
    report.ok,
    false,
    `a three-dot range must be refused rather than read as a two-dot range: ${JSON.stringify(
      report,
    ).slice(0, 240)}`,
  );
  assert.equal(
    report.examined,
    0,
    `the refusal must judge nothing, so no head is guessed: examined ${String(report.examined)}`,
  );
  const finding = report.findings[0];
  assert.ok(
    finding,
    `a three-dot range must be refused with a finding naming its form: ${JSON.stringify(report.findings)}`,
  );
  assert.equal(finding.class, 'nothing-examined');
  assert.match(
    String(finding.reason),
    /three-dot range/,
    `the refusal must name the form it was given rather than only that it refused: ${String(finding.reason)}`,
  );
  assert.match(
    String(finding.reason),
    new RegExp(escapeForRegExp(three)),
    `the refusal must name the range it was given: ${String(finding.reason)}`,
  );
  assert.equal(
    String(finding.reason).includes(`${range.base.sha}..${range.head.sha}`),
    false,
    `the refusal must not read the three-dot range as the two-dot pair: ${String(finding.reason)}`,
  );
  t.diagnostic(`T006 range: ${three} is refused - ${String(finding.reason)}`);
});

test('T006: --tasks given one markdown file reads it, and a directory still reads every task file', async (t) => {
  const range = shipRange({ root: ROOT, milestone: '044' });
  assert.equal(range.error, '', `M044's range must derive: ${range.error}`);
  const named = 'research/raw/m044-gate-shapes.json';
  const dir = mkdtempSync(join(tmpdir(), 'm044-one-task-'));
  try {
    await writeFile(
      join(dir, 'T912.md'),
      declaringTask('T912', named, named).text,
    );
    await writeFile(
      join(dir, 'T913.md'),
      declaringTask('T913', named, named).text,
    );

    // One markdown file, named as the argument: the stage must read that file and exit 0. Before the
    // repair it listed the file as a directory first and threw ENOTDIR instead of reading it.
    const single = gate({
      root: ROOT,
      milestone: LIVE_MILESTONE,
      check: 'fix-record',
      range: range.range,
      tasks: join(dir, 'T912.md'),
      claims: 'declared',
    });
    assert.equal(
      single.code,
      0,
      `--tasks must read a single markdown file before any directory listing, so it reads that file rather than throwing ENOTDIR: ${single.lines.join(' | ')}`,
    );
    assert.equal(
      single.fix?.tasksExamined,
      1,
      `the one named file is the one task read: ${single.lines.join(' | ')}`,
    );
    assert.deepEqual(
      single.fix?.declarations.map((entry) => entry.task),
      ['T912'],
      `the task read must be the one the argument named: ${JSON.stringify(
        single.fix?.declarations,
      )}`,
    );

    // A directory is still a directory: every task file it holds is read.
    const directory = gate({
      root: ROOT,
      milestone: LIVE_MILESTONE,
      check: 'fix-record',
      range: range.range,
      tasks: dir,
      claims: 'declared',
    });
    assert.equal(
      directory.code,
      0,
      `a directory --tasks must still read its task files: ${directory.lines.join(' | ')}`,
    );
    assert.equal(
      directory.fix?.tasksExamined,
      2,
      `a directory must read every task file it holds: ${directory.lines.join(' | ')}`,
    );
    t.diagnostic(
      `T006 tasks: one file read ${String(single.fix?.tasksExamined)} task (${String(
        single.code,
      )}), the directory read ${String(directory.fix?.tasksExamined)} (${String(
        directory.code,
      )})`,
    );
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

// ==== T011: a tail is a claim, never a pin; two tails are never chosen between; a name is not a kind ====
//
// Wave 4's cycle-2 review found one change nothing asked for beside T006's four repairs: the fix-record
// check resolved any Log token that was a proper tail of a declaration to that declaration, and then
// judged the pin and the range on the resolved path. With the console module declared, a Log naming
// `src/app/console-…` with its first directory levels truncated — a spelling absent at every commit in
// range — was pinned instead of reported, and a second variant read clean; two declarations sharing a
// tail were separated by front-matter order with nothing reported. A spelling that exists nowhere is a
// claim and a finding, however it relates to a declaration, so the resolution is kept only where the
// spelling the Log used names a file, and the corpus reading's own counts are pinned beside it so no
// branch can move them without a red test. Appended after the last line the record pins, and no line
// here spells a dot-project path, so the record's own enumeration of this file's references holds.

/** The console module M045 declares, in this tree. */
const CONSOLE_MODULE = 'apps/angular-ai-devtools/src/app/panel-console.ts';

/** The same module with its first two directory levels truncated: the spelling the review measured. */
const CONSOLE_TRUNCATED = 'src/app/panel-console.ts';

/** A file this tree carries at the root, and a declaration of a neighbour that ends in its name. */
const ROOT_TS_CONFIG = 'tsconfig.json';
const EXTENSION_TS_CONFIG = 'extension/tsconfig.json';

/** A root manifest the pair below can share as a tail. */
const ROOT_MANIFEST = 'nx.json';
const SHARED_TAIL = ['apps/one/nx.json', 'apps/two/nx.json'];

/**
 * The commit and the range the corpus counts below are the reading of: the head this task was written
 * against, and the range this milestone's fix-record stage derives from it. A recording names both, so
 * the counts are settled rather than following whatever a task log appended beside this one says next -
 * a total that moves with the working tree is not a recording, and a branch that moves it moves this
 * reading too.
 */
const CORPUS_HEAD = '516b24506336cbcb8937090f94ad13156ff6f346';
const CORPUS_RANGE =
  'b8d3341cf8a00e01af0d9cbba3a7cd1e0d226b55..516b24506336cbcb8937090f94ad13156ff6f346';

/**
 * The claims, pins and mentions that corpus reading holds. A recording rather than a derivation: a
 * branch that resolves a token, promotes one to a pin or drops one into the mentions moves one of
 * these three numbers, and the test below reddens naming all three rather than agreeing with itself.
 */
const CORPUS_COUNTS = { claims: 83, pins: 1, mentions: 93 };

/**
 * Every task file the corpus carries at one commit, as the inline entries the check reads rather than
 * as paths in the working tree: the reading is of that commit's logs, so an edit landing in the tree
 * afterwards cannot move it.
 *
 * @param {string} commit
 * @returns {Array<{ id: string, file: string, text: string }>}
 */
function corpusAt(commit) {
  const listed = git([
    'ls-tree',
    '-r',
    '--name-only',
    commit,
    '--',
    `${DOTTED}/tasks`,
  ])
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line.endsWith('.md'))
    .sort();
  return listed.map((file) => {
    const text = git(['show', `${commit}:${file}`]);
    return { id: /^id:\s*(\S+)\s*$/m.exec(text)?.[1] ?? file, file, text };
  });
}

/** The three numbers one run records, so two runs are compared as the reading they are. */
function countReading(/** @type {any} */ run) {
  return {
    claims: run.claimsExamined,
    pins: run.pinsExamined,
    mentions: run.mentionsExamined,
  };
}

/**
 * One task file whose `files:` front matter declares every path in `declared` and whose `## Log` names
 * `logged`: the shape `declaringTask` gives, widened to the two declarations the ambiguity rule is
 * about, so the pair differs by the number of declarations that share the tail and by nothing else.
 *
 * @param {string} id
 * @param {string[]} declared
 * @param {string} logged
 * @returns {{ id: string, file: string, text: string }}
 */
function taskDeclaring(id, declared, logged) {
  return {
    id,
    file: `fixture/${id}-declare.md`,
    text: [
      '---',
      `id: ${id}`,
      'files:',
      ...declared.map((path) => `  - ${path}`),
      '---',
      '',
      '## Log',
      `- the gate reads \`${logged}\` while measuring the tree fact`,
      '',
    ].join('\n'),
  };
}

test('T011: a declared tail whose spelling exists nowhere is reported, not pinned', (t) => {
  const range = shipRange({ root: ROOT, milestone: '035' });
  assert.equal(range.error, '', `M035's range must derive: ${range.error}`);
  assert.equal(
    existsSync(join(ROOT, CONSOLE_TRUNCATED)),
    false,
    `${CONSOLE_TRUNCATED} must exist nowhere for this test to measure the defect: this tree carries it`,
  );
  assert.equal(
    existsSync(join(ROOT, CONSOLE_MODULE)),
    true,
    `${CONSOLE_MODULE} must exist, so the resolution below has blobs to lend the truncated spelling unless the rule refuses to lend them`,
  );
  const tasks = [declaringTask('T920', CONSOLE_MODULE, CONSOLE_TRUNCATED)];

  const report = checkFixRecord({
    root: ROOT,
    range: range.range,
    tasks,
    claims: 'declared',
  });
  assert.deepEqual(
    report.pins,
    [],
    `${CONSOLE_TRUNCATED} is a spelling no commit in ${range.range} and no tree carries, so it is not a pin: the resolution must not lend it the blobs of ${CONSOLE_MODULE}, and the run pinned ${JSON.stringify(
      report.pins.map((pin) => pin.file),
    )}`,
  );
  assert.deepEqual(
    report.claims,
    [],
    `${CONSOLE_TRUNCATED} is a token its own files: list does not declare, so no declaration's path may be judged in its place: ${JSON.stringify(
      report.claims.map((claim) => claim.file),
    )}`,
  );
  const mention = report.mentions.find((one) => one.file === CONSOLE_TRUNCATED);
  assert.ok(
    mention,
    `the truncated spelling must still be recorded, naming it and the line it sits on: ${JSON.stringify(
      report.mentions.map((one) => `${one.task} ${one.file}`),
    )}`,
  );
  assert.match(
    String(mention.at),
    /^fixture\/T920-declare\.md:\d+$/,
    `the record must name where the spelling was named: ${String(mention.at)}`,
  );

  // With `claims: 'log'` every path-like token is held against the range, so the same spelling is a
  // claim and a finding naming the spelling and the range rather than a path nobody carries.
  const logged = checkFixRecord({
    root: ROOT,
    range: range.range,
    tasks,
    claims: 'log',
  });
  const finding = logged.findings.find((one) => one.file === CONSOLE_TRUNCATED);
  assert.ok(
    finding,
    `the spelling must be a finding naming ${CONSOLE_TRUNCATED}: ${JSON.stringify(
      logged.findings.map((one) => `${String(one.file)} ${String(one.class)}`),
    )}`,
  );
  assert.equal(finding.class, 'claim-absent-from-the-range');
  assert.equal(
    finding.path,
    CONSOLE_TRUNCATED,
    `the finding must name the spelling the Log used rather than the declaration it tails: ${String(
      finding.path,
    )}`,
  );
  assert.match(
    String(finding.reason),
    new RegExp(escapeForRegExp(range.range)),
    `the finding must name the range it was held against: ${String(finding.reason)}`,
  );
  assert.equal(
    String(finding.reason).includes(CONSOLE_MODULE),
    false,
    `the finding must not borrow the declaration's name for the spelling: ${String(finding.reason)}`,
  );

  // The mutant is the rule the review measured: any proper tail is the declaration it tails, so the
  // spelling is pinned by the declaration's blobs although it exists nowhere.
  const mutated = checkFixRecord({
    root: ROOT,
    range: range.range,
    tasks,
    claims: 'declared',
    mutant: MUTANTS.fixRecordTail,
  });
  assert.equal(
    mutated.pins.length,
    1,
    `under ${MUTANTS.fixRecordTail} the truncation must be pinned, or the assertion above is not the rule this task repairs: ${JSON.stringify(
      mutated.pins,
    )}`,
  );
  assert.equal(mutated.pins[0]?.file, CONSOLE_MODULE);
  t.diagnostic(
    `T011 tail: ${CONSOLE_TRUNCATED} is 1 mention naming it and, in claims: log, a finding naming the spelling and ${range.range}; under ${MUTANTS.fixRecordTail} it is 1 pin of ${CONSOLE_MODULE}`,
  );
});

test('T011: a basename that names a file this tree carries still resolves to its declaration', (t) => {
  const range = shipRange({ root: ROOT, milestone: '035' });
  assert.equal(range.error, '', `M035's range must derive: ${range.error}`);
  assert.equal(
    existsSync(join(ROOT, ROOT_TS_CONFIG)),
    true,
    `${ROOT_TS_CONFIG} must be a file this tree carries, or the spelling below names nothing and resolves nothing`,
  );
  assert.equal(
    EXTENSION_TS_CONFIG.endsWith(`/${ROOT_TS_CONFIG}`),
    true,
    `${EXTENSION_TS_CONFIG} must end in ${ROOT_TS_CONFIG} for the token to be a tail of it`,
  );
  assert.equal(
    existsSync(join(ROOT, EXTENSION_TS_CONFIG)),
    true,
    `${EXTENSION_TS_CONFIG} must exist, so the declaration's own blobs are the ones read`,
  );
  const tasks = [declaringTask('T921', EXTENSION_TS_CONFIG, ROOT_TS_CONFIG)];

  const report = checkFixRecord({
    root: ROOT,
    range: range.range,
    tasks,
    claims: 'declared',
  });
  assert.deepEqual(
    report.mentions,
    [],
    `${ROOT_TS_CONFIG} names a file this tree carries and is a tail of ${EXTENSION_TS_CONFIG}, so it must be the declaration rather than a mention: ${JSON.stringify(
      report.mentions.map((one) => one.file),
    )}`,
  );
  assert.deepEqual(
    [...report.claims, ...report.pins].map((one) => one.file),
    [EXTENSION_TS_CONFIG],
    `the token must be judged as ${EXTENSION_TS_CONFIG}, the file the front matter declares: ${JSON.stringify(
      report.claims.map((one) => one.file),
    )}`,
  );
  assert.deepEqual(report.findings, []);

  // The mutant drops the resolution entirely, which is the other direction the rule can fail in: a
  // token that does name a file stops being judged as the declaration behind it.
  const mutated = checkFixRecord({
    root: ROOT,
    range: range.range,
    tasks,
    claims: 'declared',
    mutant: MUTANTS.fixRecordTailOff,
  });
  assert.deepEqual(
    [...mutated.claims, ...mutated.pins],
    [],
    `under ${MUTANTS.fixRecordTailOff} nothing may be judged as ${EXTENSION_TS_CONFIG}, or the assertion above is not the resolution: ${JSON.stringify(
      [...mutated.claims, ...mutated.pins].map((one) => one.file),
    )}`,
  );
  assert.deepEqual(
    mutated.mentions.map((one) => one.file),
    [ROOT_TS_CONFIG],
    `under ${MUTANTS.fixRecordTailOff} the token must fall back to a mention of ${ROOT_TS_CONFIG}: ${JSON.stringify(
      mutated.mentions.map((one) => one.file),
    )}`,
  );
  t.diagnostic(
    `T011 basename: ${ROOT_TS_CONFIG} resolves to ${EXTENSION_TS_CONFIG} as 1 pin, 0 mention; under ${MUTANTS.fixRecordTailOff} it is 0 pin and a mention of ${ROOT_TS_CONFIG}`,
  );
});

test('T011: two declarations that share a tail are reported, never separated by front-matter order', (t) => {
  const range = shipRange({ root: ROOT, milestone: '044' });
  assert.equal(range.error, '', `M044's range must derive: ${range.error}`);
  assert.equal(
    existsSync(join(ROOT, ROOT_MANIFEST)),
    true,
    `${ROOT_MANIFEST} must be a file this tree carries, so the ambiguity rule rather than the existence rule is what this test measures`,
  );
  const shared = SHARED_TAIL;
  const tasks = [taskDeclaring('T922', shared, ROOT_MANIFEST)];

  const report = checkFixRecord({
    root: ROOT,
    range: range.range,
    tasks,
    claims: 'declared',
  });
  assert.equal(
    report.ambiguities.length,
    1,
    `the run must record the ambiguity rather than resolve it: ${JSON.stringify(
      report.ambiguities,
    )}`,
  );
  assert.deepEqual(
    report.ambiguities[0]?.declarations,
    shared,
    `the ambiguity must name both declarations: ${JSON.stringify(
      report.ambiguities[0]?.declarations,
    )}`,
  );
  const finding = report.findings.find(
    (one) => one.class === 'ambiguous-declaration',
  );
  assert.ok(
    finding,
    `the ambiguity must be a finding, not a silent choice: ${JSON.stringify(
      report.findings.map((one) => `${String(one.file)} ${String(one.class)}`),
    )}`,
  );
  assert.equal(finding.path, ROOT_MANIFEST);
  for (const declaration of shared) {
    assert.match(
      String(finding.reason),
      new RegExp(escapeForRegExp(declaration)),
      `the finding must name ${declaration} as one of the declarations it will not choose between: ${String(
        finding.reason,
      )}`,
    );
  }
  assert.deepEqual(
    [...report.claims, ...report.pins].map((one) => one.file),
    [ROOT_MANIFEST],
    `the token must be judged as itself rather than as either declaration: ${JSON.stringify(
      report.claims.map((one) => one.file),
    )}`,
  );

  // The mutant restores front-matter order: the first declaration wins and the second is never named,
  // which is the silent choice this rule removes.
  const mutated = checkFixRecord({
    root: ROOT,
    range: range.range,
    tasks,
    claims: 'declared',
    mutant: MUTANTS.fixRecordAmbiguity,
  });
  assert.deepEqual(
    mutated.ambiguities,
    [],
    `under ${MUTANTS.fixRecordAmbiguity} the ambiguity must not be recorded at all: ${JSON.stringify(
      mutated.ambiguities,
    )}`,
  );
  assert.equal(
    mutated.findings.some((one) => one.class === 'ambiguous-declaration'),
    false,
    `under ${MUTANTS.fixRecordAmbiguity} nothing may report the ambiguity: ${JSON.stringify(
      mutated.findings.map((one) => String(one.class)),
    )}`,
  );
  assert.deepEqual(
    [...mutated.claims, ...mutated.pins].map((one) => one.file),
    [shared[0]],
    `under ${MUTANTS.fixRecordAmbiguity} the first declaration in front-matter order must win: ${JSON.stringify(
      mutated.claims.map((one) => one.file),
    )}`,
  );
  assert.equal(
    JSON.stringify([mutated.claims, mutated.pins]).includes(shared[1] ?? ''),
    false,
    `under ${MUTANTS.fixRecordAmbiguity} the declaration it did not choose must not be named at all`,
  );
  t.diagnostic(
    `T011 ambiguity: ${ROOT_MANIFEST} tails ${shared.join(' and ')}, so the run reports both and judges the token as itself; under ${MUTANTS.fixRecordAmbiguity} it judges ${String(
      shared[0],
    )} and never names ${String(shared[1])}`,
  );
});

test('T011: --tasks given a directory named with the markdown suffix is read, not thrown as EISDIR', async (t) => {
  const range = shipRange({ root: ROOT, milestone: '044' });
  assert.equal(range.error, '', `M044's range must derive: ${range.error}`);
  const named = 'research/raw/m044-gate-shapes.json';
  const parent = mkdtempSync(join(tmpdir(), 'm044-tasks-directory-'));
  const directory = join(parent, 'tasks.md');
  try {
    mkdirSync(directory);
    await writeFile(
      join(directory, 'T914.md'),
      declaringTask('T914', named, named).text,
    );
    await writeFile(
      join(directory, 'T915.md'),
      declaringTask('T915', named, named).text,
    );

    // What the argument is decides how it is read. Before the repair the markdown suffix decided
    // first, so this path was read as a file and `readFileSync` threw EISDIR out of the gate.
    const report = checkFixRecord({
      root: ROOT,
      range: range.range,
      tasks: directory,
      claims: 'declared',
    });
    assert.equal(
      report.tasksExamined,
      2,
      `a directory must be read for the task files it holds whatever its name is, and this one holds two: ${JSON.stringify(
        report.declarations.map((one) => one.task),
      )}`,
    );
    assert.deepEqual(
      report.declarations.map((one) => one.task),
      ['T914', 'T915'],
      `both task files must be read: ${JSON.stringify(report.declarations)}`,
    );

    // The run names the path it read, so a reader sees which directory the log lines came from.
    const run = gate({
      root: ROOT,
      milestone: LIVE_MILESTONE,
      check: 'fix-record',
      range: range.range,
      tasks: directory,
      claims: 'declared',
    });
    assert.equal(
      run.code,
      0,
      `the gate must exit zero over this directory: ${run.lines.join(' | ')}`,
    );
    assert.ok(
      run.lines.some((line) => line.includes(directory)),
      `the printed reading must name ${directory}: ${run.lines.join(' | ')}`,
    );

    // The mutant restores the suffix test, so the directory is read as a file and the throw returns.
    assert.throws(
      () =>
        checkFixRecord({
          root: ROOT,
          range: range.range,
          tasks: directory,
          claims: 'declared',
          mutant: MUTANTS.tasksDirectory,
        }),
      /EISDIR/,
      `under ${MUTANTS.tasksDirectory} reading ${directory} as a file must throw EISDIR, which is the defect the filesystem test removes`,
    );
    t.diagnostic(
      `T011 tasks directory: ${directory} read ${String(
        report.tasksExamined,
      )} task file(s) and the gate named it on exit ${String(
        run.code,
      )}; under ${MUTANTS.tasksDirectory} the same argument throws EISDIR`,
    );
  } finally {
    rmSync(parent, { recursive: true, force: true });
  }
});

test('T011: the corpus reading counts are pinned, so no branch can move them silently', (t) => {
  const tasks = corpusAt(CORPUS_HEAD);
  assert.ok(
    tasks.length > 0,
    `the corpus at ${CORPUS_HEAD} must carry a task file, or the counts below are a reading of nothing`,
  );
  const report = checkFixRecord({
    root: ROOT,
    range: CORPUS_RANGE,
    tasks,
    claims: 'declared',
  });
  assert.equal(
    report.ok,
    true,
    `the corpus must read clean before its counts are pinned, or the numbers below record a defect: ${JSON.stringify(
      report.findings.map((one) => `${one.task} ${String(one.file)}`),
    )}`,
  );
  const reading = countReading(report);
  assert.deepEqual(
    reading,
    CORPUS_COUNTS,
    `the corpus at ${CORPUS_HEAD} reads ${String(
      reading.claims,
    )} claim(s), ${String(reading.pins)} pin(s) and ${String(
      reading.mentions,
    )} mention(s) over ${CORPUS_RANGE}, and the recording holds ${JSON.stringify(
      CORPUS_COUNTS,
    )}: a branch that resolves a token, promotes one to a pin or drops one into the mentions moved a count without a red test`,
  );

  // The resolution the review measured is the branch that moves them, so the pin is load-bearing:
  // restoring it moves the same three numbers, by the same nine tokens, that the review measured.
  const restored = checkFixRecord({
    root: ROOT,
    range: CORPUS_RANGE,
    tasks,
    claims: 'declared',
    mutant: MUTANTS.fixRecordTail,
  });
  const mutated = countReading(restored);
  assert.deepEqual(
    {
      claims: mutated.claims - reading.claims,
      pins: mutated.pins - reading.pins,
      mentions: mutated.mentions - reading.mentions,
    },
    { claims: 8, pins: 1, mentions: -9 },
    `under ${MUTANTS.fixRecordTail} the corpus must read as the review measured it - nine tokens the repair leaves as mentions judged again, one of them pinned - and it read ${JSON.stringify(
      mutated,
    )} against ${JSON.stringify(reading)}`,
  );
  t.diagnostic(
    `T011 counts: the corpus at ${CORPUS_HEAD} reads ${String(
      reading.claims,
    )} claim(s), ${String(reading.pins)} pin(s) and ${String(
      reading.mentions,
    )} mention(s) over ${CORPUS_RANGE}; under ${MUTANTS.fixRecordTail} it reads ${String(
      mutated.claims,
    )}, ${String(mutated.pins)} and ${String(mutated.mentions)}`,
  );
});

// The reason for a suite this milestone added after the lines the M044 recording pins in this file.
// It travels here rather than in the literal above because every project-directory reference in
// this file is recorded with its line number, and a line added above one of them would stale a
// pinned row by moving it. The reason is the same kind of reading as the entries above: what
// differs and why.
Object.assign(SUITE_DIFF_REASONS, {
  'scripts/teardown-leak.test.mjs':
    'wholly added at this head: M059 T002 pins the pure join extension/teardown-leak.js - the code and the body read from the message own text with the stack dropped, the owner only from a field the message carries, the two absences owner-not-in-the-message and handle-record-not-held kept as two states in every answer, and the sequence rendered as release-then-diagnostic with no handle named as a cause; eighteen tests with seven in-memory mutants, each pinning the shipped answer first and then naming the defect by string, and no shipped assertion was loosened',
  'scripts/teardown-leak-shapes.test.mjs':
    'edited here rather than renamed: M059 T006 added the four artefacts this milestone itself adds to the suite exclusion list - its own source, the record, extension/teardown-leak.js and scripts/teardown-leak.test.mjs - because without them a landing elsewhere moved the denominators from 38 modules and 136 suites to 39 and 137, and because a record that merely quotes NG0205 flipped the derived producible verdict from not-produced to produced with eighteen page hits nobody observed; the head recorded by the git rev-parse entry is now derived from the capture own head so the record cannot state one commit and print another; the thirteen default assertions and fourteen armed ones are additions to the rule, none removed',
  'scripts/copy-check.test.mjs':
    'wholly added at this head: M048 T002 pins the join `extension/copy-check.js` — the record-level clean answer with its compared count, each unexplained string with the surface that renders it, and the two cannot-tell reasons in the contract order — over T001’s measured surfaces and the shipped digest, with a copy-less surface kept in its own row rather than deciding the record, a reading the measured commit carries no file to edit',
  'scripts/interaction-story.test.mjs':
    'wholly added at this head: M049 T001 measures the three arrival-ordered streams in `research/raw/m049-streams.json` and T002 pins the narration `extension/interaction-story.js` over the interleaved order, the one-empty and all-empty refusals, the equal-`at` instant and the unreadable record, a reading the measured commit carries no file to edit',
  'scripts/dead-click.test.mjs':
    'wholly added at this head: M050 T001 measures the three consequence chains in `research/raw/m050-chains.json` and T002 pins the judgement `extension/dead-click.js` over the router chain, the two refused chains, the unbounded and empty records and the four mutants, a reading the measured commit carries no file to edit',
  'scripts/what-changed.test.mjs':
    'wholly added at this head: M051 T001 measures what a recorded snapshot carries and what binds two of them in `research/raw/m051-snapshots.json`, and T002 pins the judgement `extension/what-changed.js` over the differing pair, the added and removed field, the unmeasured key, the unbound pair, the absent snapshot, the two refused shapes and the five mutants, a reading the measured commit carries no file to edit',
  'scripts/webmcp-api.test.mjs':
    'wholly added at this head: M052 T001 measures what `document.modelContext` exposes to a page — a registration function, a readable tool list or neither — in `research/raw/m052-webmcp-api.json`, and the suite re-reads every `path:line` citation the recording makes against the tree, holds the recorded shape to the canary and the browser fixtures it cites, and reddens when a citation slides off its line or the recording drifts from the file it names, a reading the measured commit carries no file to edit',
  'scripts/webmcp-audit.test.mjs':
    'wholly added at this head: M052 T002 pins the pure reading `extension/webmcp-audit.js` over the shape T001 recorded — `tools` naming each declared tool with the name and description the API reports, `empty` for a list the API answered with nothing in it, and `cannot-tell` naming the absence where no list is readable — with the DOM-derived name, the empty list rendered as a count, the refusal collapsed into an empty list and the re-registration used to observe each reddening the pin that names it, plus the held-out description-less descriptor, a reading the measured commit carries no file to edit',
  'scripts/user-scope-autonomy.test.mjs':
    'one assertion line re-pinned, one added and one removed, none deleted: the P3 check_handoffs behavioural assertion named the reason string `Intent coverage row is unreadable`, which `git log -S` over every branch of the upstream source shows check_handoffs.py never emitted in any revision and no copy carries today, so the test side was wrong and the pin was re-pointed at the reason the code actually raises for a dropped coverage row, `PLAN.md Intent coverage has no rows` (check_handoffs.py:1056, measured exit 1 over a three-cell row); the readable-row exit-0 half of the same assertion and every other assertion in the file are untouched',
});

// The reason for the two suites M053's first two waves added. They travel here, appended after the last
// line the M044 recording pins in this file, for the same reason the block above does: a row added above
// one of those pinned references would stale it by moving it. Each is a reading of its own diff — what the
// suite is, which recording it reads and what it refuses — rather than a name admitted to the list.
Object.assign(SUITE_DIFF_REASONS, {
  'scripts/webmcp-execute-tool.test.mjs':
    'wholly added at this head: M053 T001 measured what `document.modelContext.executeTool` needs and answers — one argument of type `Tool`, a Promise in every case, a TypeError rejection rather than a synchronous throw, a `Tool` whose constructor is illegal, and a `no-model` answer the launches could not produce — in `research/raw/m053-execute-tool.json`, and the suite re-reads every `path:line` citation that recording makes against the tree, holds each `measurement` member to the observations it cites, and reddens when a citation slides off its line, when a state the recording marks unobserved is claimed as observed, or when the recording drifts from the file it names; a reading the measured commit carries no file to edit',
  'scripts/webmcp-rehearsal.test.mjs':
    'wholly added at this head: M053 T002 pins `extension/webmcp-rehearsal.js` — the awaited caller that hands `getTools()`’s resolved list to the shipped reader, and the pure join `rehearse(reading, chosen, invocation)` answering `rehearsed`, `no-tool`, `refused` or `unavailable` and no fifth state — over the interleaved cases and their absences, with the name taken from a fixture list, a result rendered for a rehearsal that never ran, an invented model turn, a re-registration used to observe, an un-awaited synchronous return judged as a list and a join that refuses every input each reddening the pin that names its defect, plus a token scan proving the module reads no DOM, registers nothing and invokes nothing; a reading the measured commit carries no file to edit',
});

// The reason for the two suites M054's first two waves added. They travel here, appended after the last
// line the M044 recording pins in this file, for the same reason the blocks above do: a row added above
// one of those pinned references would stale it by moving it. Each is a reading of its own diff — what
// the suite is, which recording it reads and what it refuses — rather than a name admitted to the list.
Object.assign(SUITE_DIFF_REASONS, {
  'scripts/visual-qa-style-read.test.mjs':
    'wholly added at this head: M054 T001 measured whether the panel runtime can read its own document’s computed style, which properties the measurement declares and whether the relay carries a style read — the six properties with the hook and line that declares each, the injected default each side is not, the relay’s six page types and two panel-to-page routes, the zero `getComputedStyle` call sites, the `tabId`-only `inspectedWindow` reads and the unused `scripting` permission — in `research/raw/m054-style-read.json`, and the suite re-reads every `path:line` citation that recording makes against the tree, holds the two live runs apart (the fresh build’s sheet behind `media="print"` with the CSP refusal in its log, the artefact at head applying every declaration), and reddens when a citation slides off its line, when a property names no declaring line, when an unobserved member is claimed observed or when the recording drifts from the file it names; a reading the measured commit carries no file to edit',
  'scripts/visual-qa-style.test.mjs':
    'wholly added at this head: M054 T002 pins the pure join `extension/visual-qa.js` — one row per declared property with the element’s computed value and the stylesheet’s declared value under their own labels, or one of the three absences `no-such-element`, `no-document` and `no-baseline` — over the interleaved cases and their absences, with a property hidden, one value printed for both sides, a declaration labelled as the computed reading, an absence rendered as a row of matching readings, a wrong absence named, placeholder values for a measurement that did not run, a name folded, trimmed or prefix-matched, a value normalised into the declaration’s spelling and a join that refuses every input each reddening the pin that names its defect; a reading the measured commit carries no file to edit',
});

// The reason for the two suites M055's first two waves added. They travel here, appended after the last
// line the M044 recording pins in this file, for the same reason the blocks above do: a row added above
// one of those pinned references would stale it by moving it. Each is a reading of its own diff — what
// the suite is, which recording it reads and what it refuses — rather than a name admitted to the list.
Object.assign(SUITE_DIFF_REASONS, {
  'scripts/tutor-record-shapes.test.mjs':
    'wholly added at this head: M055 T001 measured what the records actually carry against what a traceability answer needs — the 34 verdict-claims records and 9 surface records, `claims[].artefactPath` carried by 12 of the 34 and 44 claims, `evidence.recordings` and `evidence.suites` by 11 of 34, the 22 records from M022 to M043 carrying none of them in four different shapes (M022’s portal-verdict block, M023–M037 four keys with the file named only inside `reason` and 0 of M023’s 4 rows naming a file at all, M038–M040 adding `criterionCharacters`, M041–M043 `artefact` prose plus `proves` as a string), the two spellings of the `milestone` field, and all 44 `artefactPath` values resolving at the head — in `research/raw/m055-record-shapes.json`, and the suite re-reads every `path:line` citation that recording makes against the tree, holds each counted shape to the records it names, and reddens when a citation slides off its line, when a count drifts from the records, or when the recording claims a dead path or an unobserved state; a reading the measured commit carries no file to edit',
  'scripts/tutor-answer.test.mjs':
    'wholly added at this head: M055 T002 pins the two files this milestone authors — the one authored mapping `extension/tutor-index.js`, rows of the question text, the criterion id and the milestone and nothing else (no path, no value, no answer text), every criterion id held to the record on disk that names it, and the pure join `extension/tutor-foundations.js`, `tutorAnswer(question, sources)` answering `answered`, `no-matching-criterion`, `no-artefact-named`, `records-unreadable` or `missing-artefact` with the milestone from the record’s own `milestone`, the criterion from its `claims[].criterion` and the path from its `claims[].artefactPath`, presence read through the injected `sources.exists` on every answer — over the 44 claims that carry the field and the 22 records that carry none, with an index row carrying a path, a value or an answer text, an answer assembled from the template prose or by file naming, the load-bearing mutant that replaces a record’s `artefactPath` with a hard-coded constant and still answers, an unanswered question rendered as an answer, the absences folded into one blank state, a missing artefact rendered as unanswered, a join that ignores the reader and answers from a bake, a criterion id the record does not carry, a path re-rooted, normalised or shortened and a join that refuses every question each reddening the pin that names its defect; it owns held-out E4, whose dead-path input is constructed because all 44 values resolve at this head, and the recording is asserted to say so rather than manufacturing a live instance; a reading the measured commit carries no file to edit',
});

// The reason for the three suites M057's first three waves added. They travel here, appended after
// the last line the M044 recording pins in this file, for the same reason the blocks above do: a row
// added above one of those pinned references would stale it by moving it. Each is a reading of its own
// diff — what the suite is, which recording it reads and what it refuses — rather than a name admitted
// to the list.
Object.assign(SUITE_DIFF_REASONS, {
  'scripts/tutor-signals-shapes.test.mjs':
    'wholly added at this head: M057 T001 measured what the two records the answer may cite actually carry and what no record carries — the graph side `serializeGraph` and the one per-check field that carries its result, read for `index`, `kind` and `label` per node and the two ends per edge, and the render/effect side `renderPhase`, the effect finding’s four fields, its read list and the three published absences — in `research/raw/m057-record-shapes.json`, and the suite re-resolves every `path:line` citation the recording makes by searching the file it names for the exact line the recording quotes rather than trusting the typed number, holds each side’s declared field set to the tree, re-derives the two negatives from the source and the edge keys rather than reading them back (the `extension/` scan for the five write-record needles, and no edge carrying a field that would order a write), asserts that a fresh `serializeGraph` writes `id: String(n.id)` and never an `index`, and states the premise the second measurement refuted rather than the plan’s prose; nothing here builds and nothing writes, a reading the measured commit carries no file to edit; now armed behind M057_CAPTURE=1, which writes research/raw/m057-record-shapes.json and refuses a non-deterministic derivation by name',
  'scripts/tutor-signals.test.mjs':
    'wholly added at this head: M057 T002 pins the pure join `extension/tutor-signals.js`, `tutorSignals(records)`, over the two records T001 measured — the effect named by the label the graph gives it and by the node’s own `index` rather than its position in the `nodes` array or a number minted from an id, every claim carrying the artefact path and line that states it, the ordering always the named absence `no-write-record-no-order` with a recorded change-detection message kept as a second claim and never joined to the effect, the three absences `graph-unreadable`, `no-render-entry` and `no-effect-node` kept as three states with their own sentences, and every producer end or effect reference the graph cannot place named in `unplaced` by end and value — with the real-record leg answering `index: null` and naming the reference there rather than numbering it from its position, purity proved by running the module in a bare `node:vm` context and by a byte scan for every reach a pure join must not have, and each of the in-memory mutants reddening the pin that names its defect; a reading the measured commit carries no file to edit',
  'scripts/tutor-signals-graph.test.mjs':
    'wholly added at this head: M057 T003 reads the graph record the answer comes from, PLAN C8 having retargeted it at `research/raw/m039-render-phase.json`’s `/effect/freshRead` — six nodes each carrying a numeric `index`, the effect at `index` 5 with the empty label, and its consumer edge reaching the node the graph labels `count` at `index` 2 — pins the record’s own `capture` block as the record states it while claiming no `head` the record does not state, loads T002’s join in a bare `node:vm` context and hands it the record’s own node and edge lists so the answer is the record’s statement and not one this milestone composes, and proves the capture leg was deleted: its import list names node builtins only, `research/raw/m057-signal-graph.json` exists nowhere under `research/raw/`, and no page global reaches the context; the three named defects — a position read instead of `index`, a claimed portal read and an invented provenance field — each redden the pin that names them; a reading the measured commit carries no file to edit',
});

// The reason for the three suites M058 added. They travel here, appended after the last line the M044
// recording pins in this file, for the same reason the blocks above do: a row added above one of those
// pinned references would stale it by moving it. Each is a reading of its own diff — what the suite is,
// which record it reads and what it refuses — rather than a name admitted to the list. The first two are
// the milestone's own measure and its join, the two the plan's wave 7 names; the third is T007's
// proof-skill pin, which the repair wave landed after those rows were written, so the suite diff this
// head derives demands its reason exactly as it demands theirs.
Object.assign(SUITE_DIFF_REASONS, {
  'scripts/tutor-routing-shapes.test.mjs':
    'wholly added at this head: M058 T001 measured what the records the milestone’s answer may cite actually state — the recorded navigation stream, the recorded router config, the one coded console message the router emits for a URL no route matches, and the injector walk `extension/agent-main.js` already makes — and writes `research/raw/m058-record-shapes.json` behind `M058_CAPTURE=1`, its twenty declarations holding the recording to the tree four ways: every `path:line` the recording makes is re-resolved by searching the file it quotes for the exact line, each citing a needle that selects exactly one line of its file; the field map’s terminal-class key sets, the config’s five fields and row shapes, and the attribution-by-`id`-and-`route.path` rule are re-derived from the records; the two absences are re-derived from the shapes that force them, as states rather than gaps; and the reach is re-derived from the agent’s own source, so a named new tap, a second observable or a live page read reddens. Two mutants redden a doctored citation and an invented field, the inventory names exactly the two records this milestone owes and no other, the default run is asserted to be a read that leaves the recording’s bytes where they were, and nothing here builds, opens a page or starts a browser; the 149 assertion lines are all additions and none was removed, a reading the measured commit carries no file to edit',
  'scripts/tutor-routing.test.mjs':
    'wholly added at this head: M058 T002 builds the pure join `extension/tutor-routing.js` and then mutates it in memory, one defect at a time. Its eleven declarations read the answer the join returns over the records T001 measured — the terminal class the stream recorded for the `id` asked about with only that class’s own fields, the config entry the navigation’s own address names by its `path` and the fields it states, the two absences kept as two states on one navigation with `shouldActivate` never rendered as a verdict and `redirectTo` never rendered as the decision, `cannot-tell` naming the last recorded class and nothing else, and an unmatched segment named unconfigured beside the paths compared rather than resolved to `**` or to a `redirectTo` row. Purity is proved by running the module in a bare `node:vm` context with nothing in it, by a scan of its code for every reach a pure join must not have, and by an answer that does not move on a second read; sixteen mutants each redden the pin that names its defect by string, among them a route read from the final URL, a held navigation reported landed, a destination read from the address bar, from `router.url` or from `currentNavigation()`, and an event attributed by arrival across a reused `id`; held-out E5 and E7 are two of the eleven, and the 154 assertion lines are all additions with none removed, a reading the measured commit carries no file to edit',
  'scripts/prove-skills-audited.test.mjs':
    'wholly added at this head: M058 T007 pins the docs audit’s coverage of the four proof skills the milestone lands, because the rows are landed and the audit check passes over them but no suite `npm test` runs re-reads the document, so a later audit edit that dropped one of the four would redden nothing. One reader answers two things and never a guess — the documents the audit covers, read from the paths its `## Doc:` headings name beside the paths its `## Descriptive docs` bullets carry, and the Summary’s descriptive-docs row as a number counted from the bullets that section holds rather than typed twice — and three cases hold it: the four proof-skill documents each named as a heading or as a descriptive entry, with a refusal that names the document rather than the tally, the Summary’s count held to the list it describes, and the pin’s own proof, which removes one bullet from a copy of the audit held in memory and drives the same coverage check again so the refusal is asserted to read the sentence naming the skill that went missing. The audit is opened for reading only, every mutation is a string, and the mutant case re-reads the document’s bytes to say the file was never written; the document is resolved through the shared resolver the docs-audit disposition suite uses rather than opened by a live path, so the archive move does not strand the suite; the fifteen assertion lines are all additions and none was removed, a reading the measured commit carries no file to edit',
});

// The reasons for the two suites M060's first two waves added. They travel here, appended after the
// last line the M044 recording pins in this file, for the same reason the blocks above do: a row
// added above one of those pinned references would stale it by moving it. Each is a reading of its
// own diff — what the suite is, which record it reads and what it refuses — rather than a name
// admitted to the list.
Object.assign(SUITE_DIFF_REASONS, {
  'scripts/error-routing-shapes.test.mjs':
    'wholly added at this head: M060 T001 measured what the two records the join may read actually carry — the global error listener’s record at `extension/agent-main.js:2550-2561` with the two listeners N4 wires and the payload `captureErrorPayload` reduces each arrival to, the boundary record at `extension/agent-main.js:1904-1944` with its `BOUNDARY_ENTRY_LIMIT` 128 page-health guard and the two `details` shapes whose absent fields read as null — in `research/raw/m060-record-shapes.json`, written only by an armed `M060_CAPTURE=1` capture that states its own byte total and derives its head from `git rev-parse HEAD`, and the suite re-reads the record field by field against the source at that head: the listener list, the limit, the phase absence’s count and its no-listeners-added sentence, the inventory whose four outside-the-map entries each cite the task that owns them, the absence of any numeric bytes field, and the scans that exclude the milestone’s own four files; a second armed run is byte-identical, a default run is asserted to be a read that leaves the record where it was, and nothing here builds, opens a page or starts a browser; a reading the measured commit carries no file to edit',
  'scripts/error-routing.test.mjs':
    'wholly added at this head: M060 T002 pins the pure join `extension/error-routing.js`, `errorRouting(records)`, over the two records T001 measured — an uncaught text beside a handler in force is `uncaught-with-handler` naming the message, the code the message’s own text carries and the owner the arrival’s own record states, a text a boundary entry carries is `reached-handler` with no finding, no handler resolved is `no-handler-provided` with no handler name invented, the phase is a record’s own field or the absence `phase-not-recorded` and never the message’s, an empty boundary record is its own `no-boundary-entry` absence beside the other, and whatever the records do not name is `cannot-tell` — every answer carrying exactly the eight contract fields in every state, the owner never borrowed from a neighbouring arrival or from the live page. Purity is proved by running the module in a bare `node:vm` context with every host global a trap, by a token scan of its code for every reach a pure join must not have, and by an answer that does not move on a second read; seven in-memory mutants each redden the pin that names its defect by string, and the assertion lines are all additions with none removed, a reading the measured commit carries no file to edit',
});

// The reasons for the four suites M061 and its cache-policy commit added. They travel here, appended
// after the last line the M044 recording pins in this file, for the same reason the blocks above do:
// a row added above one of those pinned references would stale it by moving it. Each is a reading of
// its own diff — what the suite is, which record it reads and what it refuses — rather than a name
// admitted to the list. The policy suite is not a task suite: it landed with the commit that made the
// build uncacheable, so the first capture after it is the one that owes it a reason.
Object.assign(SUITE_DIFF_REASONS, {
  'scripts/locale-correctness-shapes.test.mjs':
    'wholly added at this head by M061 T001 and re-cut by T005: T001 measured the provider entry the injector walk carries and the formatter no record in this tree names — the four fields the reduction keeps and no fifth, the kind probes and their order, the token rule with its comment, every line range, the call sites of the one provider read, and the censuses of records and of words — in `research/raw/m061-record-shapes.json`, written only by an armed `M061_CAPTURE=1` capture; the default run re-derives every measured section from `extension/agent-main.js` at this checkout, executes the reduction the record reports over the fixture whose token is the installed `@angular/core` `LOCALE_ID`, and asserts the committed bytes against a fresh serialization, so a second armed run is byte-identical and a default run is a read; every `path:line` citation the record makes is re-read against the tree. T005 then re-cut the same suite so the word scan excludes this milestone’s own files by a named `OWN_FILES` constant rather than by a filter inside the scan, the recorded command is built from that list so the scan the record states and the scan it performed cannot drift apart, a fourth mutant reddens when the module that names the locale token is added back, and the census sentence names the exclusion; four mutants in all — an entry matched by position instead of by token, an entry that carries the `useValue`, a second provider read and the scan with the module added back — each redden the pin that names them, the assertion lines are all additions and none was removed, a reading the measured commit carries no file to edit',
  'scripts/locale-correctness.test.mjs':
    'wholly added at this head: M061 T002 pins the join `extension/locale-correctness.js`, `localeCorrectness(records)` published on `globalThis.angularAiLocaleCorrectness`, over the provider record T001 measured — one object of six fields in every state, `locale-provider-entry`, `locale-token-absent`, `formatted-outside-i18n` and `cannot-tell`, with `token` and `provider` filled only from fields a record carries and `locale-value-not-recorded` present whenever `provider` is not null; the record under test is the committed measurement handed over as it stands, and the token the answer must name is derived from the installed `@angular/core` as `String(LOCALE_ID)` rather than from the literal `LOCALE_ID`, so a literal-matching join matches nothing on a real page and reddens by name here; purity is proved in two `node:vm` contexts whose `navigator`, `window`, `document`, `performance` and `Intl` are throw-on-touch traps, shown to bite before anything is asserted through them, and every mutant is applied to a copy of the module source after the unmutated module is pinned with the same function, so a surviving mutant would be a vacuous pin; nothing here builds, opens a page or starts a browser, the assertion lines are all additions and none was removed, a reading the measured commit carries no file to edit',
  'scripts/nx-config-policy.test.mjs':
    'wholly added at this head by the cache-policy commit that edits `nx.json`, not by a task suite: it holds the policy SC4 states as a check rather than as a comment — `build-extension` and the app unit-test target set `"cache": false`, `targetDefaults["@angular/build:unit-test"]` sets it too so a later test target cannot inherit a cacheable verdict, the unit-test inputs include the `extensionArtifacts` and `projectBookkeeping` named inputs `nx.json` defines, `generate-error-digest` declares the output it writes so the digest is in the graph, and no live source asks a reader to skip the cache or disable the daemon; each assertion carries the reason it is a correctness rule rather than a preference, measured in M060 when a cache restore left the built panel at its checkout mtime and the freshness suites refused a current build; five tests, the assertion lines are all additions and none was removed, a reading the measured commit carries no file to edit',
  'scripts/panel-copy.test.mjs':
    'wholly added at this head: M061 T003 pins the copy of the locale-correctness surface — the record it writes, `research/raw/m061-surface.json`, the pane it records, `panel-locale-correctness.ts`, the route and loader key that reach the pane, and the copy the pane does not declare; every `{ file, line, lineText }` citation the record makes is re-read from the tree and the quotation must sit on the line it names; the record must name one `PANEL_SURFACES` entry, one `LOADERS` key pointing at the pane and one `FACTS` entry whose keys are exactly the six contract fields; the four states and the four absences the record and the pane name must be the words the shipped join answers with; the pane declares no sentence — its code is scanned with comments stripped and every line it renders over the join’s answers must be one of its own labels joined to a value the answer carries, and a seventh field renders no line at all; and the copy record does not grow by this surface, so the shipped copy join handed the pane’s labels answers `cannot-tell / surface-declares-nothing` rather than `clean`; every pin carries an in-memory mutant — a sentence added to the pane, a page read added to it, a citation one line off, a state word the join does not answer and a label the answer does not carry — each asserted to change the text it mutates and to redden the pin that names its defect; the assertion lines are all additions and none was removed, a reading the measured commit carries no file to edit',
});

// The reason for the two suites M062's first wave added. They travel here, appended after the last
// line the M044 recording pins in this file, for the same reason the blocks above do: a row added
// above one of those pinned references would stale it by moving it. Each is a reading of its own
// diff — what the suite is, what it reads and what it refuses — rather than a name admitted to the
// list.
Object.assign(SUITE_DIFF_REASONS, {
  'scripts/extension-manifest.test.mjs':
    'wholly added at this head: M062 T001 pins the manifest registration of the outlet record reader the milestone writes, `outlet-state.js` — it is declared by exactly one `content_scripts` entry, that entry is the MAIN-world declaration `agent-main.js` is declared in, at its shipped `document_idle`, listed before the script that reads it, and it is the only module the manifest registers whose name carries an outlet, because a second registration would be a second place an outlet name comes from (N3, E5); the second registration is applied to a copy of the parsed manifest and asserted to be the red, naming `outlet-mirror.js`, before the shipped pins are read again, so the mutant cannot be the object the pins read; nothing here builds and nothing writes, the assertion lines are all additions and none was removed, a reading the measured commit carries no file to edit',
  'scripts/outlet-state.test.mjs':
    'wholly added at this head: M062 T001 pins the record `extension/outlet-state.js` — the router state the agent already holds reduced to `{ requested, matched, path }` per activated route, `state` one of `outlet-recorded`, `outlet-absent` and `cannot-tell`, `requested` and `matched` filled only from the fields the record carries and otherwise null with the absence named (`outlet-not-requested`, `route-config-absent`, `outlet-name-absent`, `outlet-name-empty`, `path-absent`, `no-route-chain`, `chain-truncated`), an unnamed outlet kept as the absence it is rather than normalised into `primary`, and two outlets declared on one route both named in declaration order; the module is loaded in a bare `node:vm` context and proved to need no page surface, its source scanned so no other module under `extension/` produces an outlet record (a planted second reader reddens the scan by name), and every pin carries an in-memory mutant — the outlet renamed in the route configuration, `requested` read from the state, `matched` read from the configuration, and `matched` filled from a selector over the rendered tree — each driven with a fake DOM only where the mutant is supposed to use one, each asserted to move the field it names and to redden the pin that names it, plus the unreadable values and getters that throw, held to `cannot-tell` rather than an exception; nothing here builds and nothing writes, the assertion lines are all additions and none was removed, a reading the measured commit carries no file to edit',
});

// The reasons for the two suites M062's second and third waves added. They travel here, appended
// after the last line the M044 recording pins in this file, for the same reason the blocks above do:
// a row added above one of those pinned references would stale it by moving it. Each is a reading of
// its own diff — what the suite is, what it reads and what it refuses — rather than a name admitted
// to the list. The first of the two is T002's, which landed without this row and left the diff
// naming it as an unexplained difference; this task reads it and records it rather than leaving the
// derivation to refuse a suite its own milestone shipped.
Object.assign(SUITE_DIFF_REASONS, {
  'scripts/outlet-answer.test.mjs':
    'wholly added at this head: M062 T002 pins the join `extension/outlet-answer.js`, `outletAnswer(record)`, published on `globalThis.angularAiOutletAnswer` — one object of five fields in every state, `outlet-matched`, `outlet-unnamed-primary`, `outlet-absent` and `cannot-tell`, with `requested` and `matched` filled only from fields the record carries and an absent `requested` reported as `primary` because an unnamed outlet and the outlet named `primary` are the same outlet; the route it answers about is the first row naming an outlet other than the unnamed primary in the record’s own order, and the record’s absences are copied as stated, filtered to that route by its own path with every entry about the chain itself kept; purity is proved by running the module in a bare `node:vm` context and by a scan of its code for every reach a pure join must not have, the join throws on no input because a non-record is answered `cannot-tell` and a field whose getter throws reads as an absent field, every in-memory mutant reddens the pin that names its defect by string, and the assertion lines are all additions and none was removed, a reading the measured commit carries no file to edit',
  'apps/angular-ai-devtools/src/app/panel-outlet.spec.ts':
    'wholly added at this head: M062 T003 pins the display half of the same milestone, `outletPanel(answer)` in `apps/angular-ai-devtools/src/app/panel-outlet.ts` — the state, the request, the matched name and the route’s own path each under its own label, one line per absence the answer carries with the absence’s own path and reason on lines of their own, no line at all for a field the answer carries as null, the empty path rendered as its own value because a componentless route’s path is a path, and an answer that is no answer or names a state nobody wrote rendered as the bare word it was given; every line is held to the pane’s own label table and to a value the answer carries, so a seventh field renders nothing and no remedy, cause or schematic can appear; the file also scans the pane’s code with its comments stripped and refuses a sentence-shaped literal, a page read and a runtime import, and four mutants — a remedy sentence, a page read, a seventh label and a label with no value behind it — each redden the pin that names the defect by string, the assertion lines are all additions and none was removed, a reading the measured commit carries no file to edit',
});

// The reason for the one suite M062's fourth wave added. It travels here, appended after the last line
// the M044 recording pins in this file, for the same reason the blocks above do: a row added above one
// of those pinned references would stale it by moving it. It is a reading of the suite's own diff — what
// the suite is, what it reads and what it refuses — rather than a name admitted to the list.
Object.assign(SUITE_DIFF_REASONS, {
  'scripts/outlet-verdict-claims.test.mjs':
    'wholly added at this head: M062 T004 writes the milestone’s claim list, `research/raw/m062-verdict-claims.json`, behind its own armed flag `M062_CAPTURE=1` and reads it back unarmed, because the census `scripts/navigation-blocking.test.mjs` carries cannot derive a list for this milestone — its plan resolves SC4’s two edges to two suites, so the one-citation rule refuses, and its `## Held-out checks` row for E8 names T002 while its `## Intent coverage` table assigns T002 to SC1/SC2 and SC4 to T003, so the cross-table rule refuses as well; the new suite derives every criterion from the resolved intent with the parser `scripts/overlay-verdict-claims.test.mjs` uses, quotes each one character for character with its length, reads each edge’s suite from the plan’s held-out rows and each claim’s suite and test from this checkout, and refuses a claim whose suite does not declare the test it names, naming both — proven on a planted missing test and on a planted absent suite; it also refuses a row that quotes a criterion in its own words, naming the claim and the field `claims[0].criterionText`, and proves the stale-capture direction by editing the intent in memory and showing the derivation names `claims[0].criterionText` as the field that moved; the plan’s own two-table disagreements are recorded under `evidence.plan.disagreements` and held to both tables in both directions rather than refused; an armed run writes only when a value moved and a second armed run is byte-identical, a default run asserts the list is exactly what this head derives and that its own bytes did not move, and the suite reads and writes nothing but that one record — the assertion lines are all additions and none was removed, a reading the measured commit carries no file to edit',
});

// The reason for the one suite M062's fifth wave added. It travels here, appended after the last line
// the M044 recording pins in this file, for the same reason the blocks above do: a row added above one
// of those pinned references would stale it by moving it. It is a reading of the suite's own diff —
// what the suite is, what it reads and what it refuses — rather than a name admitted to the list.
Object.assign(SUITE_DIFF_REASONS, {
  'scripts/outlet-record-shapes.test.mjs':
    'wholly added at this head: M062 T005 re-derives this milestone’s own map, `research/raw/m062-record-shapes.json`, behind its own armed flag `M062_CAPTURE=1` and reads it back unarmed. The record states the shape of the two artefacts the milestone ships, and every value it states is measured rather than typed: `extension/outlet-state.js` and `extension/outlet-answer.js` are each run in a bare `node:vm` context and their publications read back, so the record carries the reader’s three fields, its route rows’ and absence rows’ three fields, its three states and seven absence reasons, the route cap a chain deeper than it admits answers (64 rows and the `chain-truncated` absence), one sample record for a route whose configuration requested `panel` while the state matched `sidebar`, and the join’s five fields, four observed states, two own absences and the `primary` normalisation. Three rules hold it to the tree: a default run derives the same record at the head the file names and asserts the committed bytes are that serialization, so a mutant that moves one counted field without re-capturing reddens naming the record and the field `records[0].shape.counts.routeLimit`; a record whose head is a commit this history does not carry, or one that predates a change in a file it measures, refuses to land naming both heads and the file that moved, proven on the parent of the commit that last changed `extension/outlet-answer.js`; and the map names the claim list T004 publishes outside itself, states its own capture command, and the suite that command names carries this record’s path and the flag — the rule `scripts/tutor-record-shapes.test.mjs` and `scripts/tutor-answer.test.mjs` apply to a record its own census holds. Nothing here builds, opens a page or starts a browser, an armed run writes only when a value moved, a second armed run is byte-identical and a default run writes nothing; the assertion lines are all additions and none was removed, a reading the measured commit carries no file to edit',
});

// The reason for the one suite M063's first wave added. It travels here, appended after the last line
// the M044 recording pins in this file, for the same reason the blocks above do: a row added above one
// of those pinned references would stale it by moving it. It is a reading of the suite's own diff —
// what the suite is, what it reads and what it refuses — rather than a name admitted to the list.
Object.assign(SUITE_DIFF_REASONS, {
  'scripts/guard-phase.test.mjs':
    'wholly added at this head: M063 T001 pins the record `extension/guard-phase.js` — the ordered guard observations a navigation carried reduced to `{ phase, guard, verdict, path }` rows in arrival order, `state` one of `guard-verdict-recorded`, `guard-phase-only`, `guard-verdict-absent` and `cannot-tell`, `phase` one of the four words the router names and otherwise null with the absence that says which case it is, `guard` and `verdict` filled only from the fields the observation carries and otherwise null with `guard-not-recorded` or `verdict-not-recorded`, the empty string kept as a componentless route’s own path and an absent path named, and a record carrying no observation answering `cannot-tell` with the narrator’s own `guard-verdict-not-recorded` token read from `extension/navigation-narrator.js` rather than retyped here; the module is loaded in a bare `node:vm` context and proved to need no page surface, its source scanned with comments stripped for every reach a record must not have, every `field(...)` call it makes held to the four row fields it exports so the record’s fields and the reducer’s inputs are one list, and no other module under `extension/` may produce a guard phase (a planted second reader reddens that scan by name); every pin carries a mutant — the cancel recorded before the guard’s phase, reddening the SC1 pin with the phase named, two arrivals swapped and the shipped push made an unshift, both reddening the arrival-order pin with `canMatch` named, the absent guard filled from the record’s logged line, reddening the absence pin and the page-surface scan, an empty record answered as recorded, reddening the narrator’s absence, and a phase word outside the four answered as `canMatch` — each mutated value asserted to move before its pin is driven, so a mutation that changes nothing cannot be credited with a red; nothing here builds, opens a page or starts a browser, the assertion lines are all additions and none was removed, a reading the measured commit carries no file to edit',
  'extension/manifest.test.mjs':
    'one test added, and no assertion line removed: M063 T001 registers the guard record in the manifest in the same task that writes it, so the manifest’s own suite gains the pin that holds the registration — `guard-phase.js` is declared by exactly one `content_scripts` entry, that entry is the one `agent-main.js` is declared in, at its shipped `document_idle` and in world MAIN, and the named file exists beside the extension — with the second registration applied to a copy of the parsed manifest (a second declaration listing the record, so the count the pin reads is declarations rather than duplicate entries) and asserted to be the red before the shipped pins are read again, so the mutant is never the object those pins read; a `countOfDeclarations` helper and the `GUARD_PHASE` constant are the only other additions, and every earlier assertion in the file still runs unchanged, a reading the measured commit carries no file to edit',
});

// The reasons for the suites M063's second, third and fourth waves added. They travel here, appended
// after the last line the M044 recording pins in this file, for the same reason the blocks above do: a
// row added above one of those pinned references would stale it by moving it. Two of the three landed
// without their row — the whole-suite derivation names a suite that differs with no reason read for
// it, and this task reads those diffs rather than leaving the derivation to refuse a suite its own
// milestone shipped. Each row is a reading of the suite's own diff — what the suite is, what it reads
// and what it refuses — rather than a name admitted to the list.
Object.assign(SUITE_DIFF_REASONS, {
  'scripts/guard-answer.test.mjs':
    'wholly added at this head: M063 T002 pins the pure join `extension/guard-answer.js`, `guardAnswer(record)`, published on `globalThis.angularAiGuardAnswer` — one object of five fields in every state, `state` one of `guard-cancelled`, `guard-phase-only`, `guard-allowed` and `cannot-tell`, with `phase` and `guard` filled only from fields a record carries and otherwise null, and a verdict that names a phase but no guard reported as `guard-phase-only` rather than attributed to a route; the answer is the first refusal the record states in arrival order, an allowed row is never the row the cancellation is about, every absence is the record’s own, and a row whose guard is unknown keeps `guard` null with no name taken from the logged line; purity is proved by running the module in a bare `node:vm` context with every host global a trap, by a token scan of its code for every reach a pure join must not have, and by an answer that does not move on a second read or a second record handed in beside the first; the record’s row fields and the join’s inputs are held to one exported list, the module throws on no input and answers the same five fields for each, and eight in-memory mutants — refusals reordered, the rows read in the other order, the guard filled from the logged line, a missing verdict answered as a pass, a phase taken from the route that matched afterwards, an empty record answered as a verdict, a phase the join invents and a remedy added to the answer — each redden the pin that names its defect by string; a reading the measured commit carries no file to edit',
  'apps/angular-ai-devtools/src/app/panel-guard-phase.spec.ts':
    'wholly added at this head: M063 T003 pins the display half of the same milestone, `guardPhasePanel(answer)` in `apps/angular-ai-devtools/src/app/panel-guard-phase.ts` — the state and the three row fields the answer carries each under its own label, one line per absence in the answer’s own order, no line at all for a field the answer carries as null, the phase and the verdict kept apart, and an answer that is no answer or names a state nobody wrote rendered as the bare word it was given; every line is held to the pane’s own label table and to a value the answer carries, so a sixth field renders nothing and no remedy, cause or schematic can appear; the file also scans the pane’s code with its comments stripped and refuses a sentence-shaped literal, a page read and a runtime import, and three mutants — a remedy sentence, a page read and a seventh label — each redden the pin that names the defect by string, the assertion lines are all additions and none was removed, a reading the measured commit carries no file to edit',
  'scripts/guard-verdict-claims.test.mjs':
    'wholly added at this head: M063 T004 writes the milestone’s claim list, `research/raw/m063-verdict-claims.json`, behind its own armed flag `M063_CAPTURE=1` and reads it back unarmed, because the census `scripts/navigation-blocking.test.mjs` carries cannot derive a list for this milestone — the plan resolves SC1’s edges to two suites (E1/E2 at `guard-answer.test.mjs`, E7 at `panel-routes.test.mjs`), so its one-artefact rule refuses, and its `## Held-out checks` row for E7 names T003 while its `## Intent coverage` table assigns T003 to SC4 and never to SC1, so the cross-table rule refuses as well; the new suite derives every criterion from the resolved intent with the parser `scripts/overlay-verdict-claims.test.mjs` uses, quotes each one character for character with its length, reads each edge’s suite from the plan’s held-out rows and each claim’s suite and test from this checkout, and refuses a claim whose suite does not declare the test it names, naming both — proven on a planted missing test and on a planted absent suite; it also refuses a row that quotes a criterion in its own words, naming the claim and the field `claims[0].criterionText`, and proves the stale-capture direction by editing the intent in memory and showing the derivation names `claims[0].criterionText` as the field that moved; the plan’s own two-table disagreements are recorded under `evidence.plan.disagreements` and held to both tables in both directions rather than refused; an armed run writes only when a value moved and a second armed run is byte-identical, a default run asserts the list is exactly what this head derives and that its own bytes did not move, and the suite reads and writes nothing but that one record — the assertion lines are all additions and none was removed, a reading the measured commit carries no file to edit',
});

// The reason for the one suite M063's fifth wave added. It travels here, appended after the last line
// the M044 recording pins in this file, for the same reason the blocks above do: a row added above one
// of those pinned references would stale it by moving it. It is a reading of the suite's own diff —
// what the suite is, what it reads and what it refuses — rather than a name admitted to the list.
Object.assign(SUITE_DIFF_REASONS, {
  'scripts/guard-record-shapes.test.mjs':
    'wholly added at this head: M063 T005 re-derives this milestone’s own map, `research/raw/m063-record-shapes.json`, behind its own armed flag `M063_CAPTURE=1` and reads it back unarmed. The record states the shape of the two artefacts the milestone ships, and every value it states is measured rather than typed: `extension/guard-phase.js` and `extension/guard-answer.js` are each run in a bare `node:vm` context and their publications read back, so the record carries the record’s three fields, its rows’ and absences’ three and four fields, the four phases and two verdicts it exports, one record of four observations and the rows it answered in arrival order, the four states four records established, the seven absence reasons three records produced (each one a record here produced, so the module exports no name it cannot answer), and the join’s five fields, four states, absence fields, the two record fields it reads (proved by removing each), the state word it demonstrably does not read and the three records each answering its own absence; a purity scan of both modules with their comments stripped finds none of sixteen forbidden reaches, so no page, no console line, no clock and no neighbouring record is touched. Three rules hold it to the tree: a default run derives the same record at the head the file names and asserts the committed bytes are that serialization, so a mutant that moves one counted field without re-capturing reddens naming the record and the field `records[0].shape.counts.absenceReasons`; a record whose head is a commit this history does not carry, or one that predates a change in a file it measures, refuses to land naming both heads and the file that moved, proven on the parent of the commit that last changed `extension/guard-answer.js`; and the map names the claim list T004 publishes outside itself, states its own capture command, and the suite that command names carries this record’s path and the flag — the rule `scripts/tutor-record-shapes.test.mjs` and `scripts/tutor-answer.test.mjs` apply to a record its own census holds. Nothing here builds, opens a page or starts a browser, an armed run writes only when a value moved, a second armed run is byte-identical and a default run writes nothing; the assertion lines are all additions and none was removed, a reading the measured commit carries no file to edit',
});

// The reasons for the four suites M064's first three waves added, and the capture T005 published. They
// travel here, appended after the last line the M044 recording pins in this file, for the same reason
// the blocks above do: a row added above one of those pinned references would stale it by moving it.
// Each is a reading of the suite's own diff — what the suite is, what it reads and what it refuses —
// rather than a name admitted to the list. The join's suite and the copy suite landed before this task
// and the derivation named them unexplained; the claims and capture suites are the census and the
// portal measurement this milestone's last waves add.
Object.assign(SUITE_DIFF_REASONS, {
  'scripts/import-failure.test.mjs':
    'wholly added at this head: M064 T001 pins the record `extension/import-failure.js` — one entry per dynamic-import attempt, carrying the specifier the import was given, the route path whose configuration requested it and either the response the request produced (its status and the content hash of its body) or the fact that the attempt never completed — by running the module in a bare `node:vm` context and asserting on what it answered, by holding the two facts it rests on to the tree (the agent’s own record names no chunk, and the narrator’s navigation payloads carry `route` and `type` and no import), and by writing `research/raw/m064-import-failure.json` behind `M064_CAPTURE=1` so a default run reads the same bytes; the assertion lines are all additions and none was removed, a reading the measured commit carries no file to edit',
  'scripts/chunk-failure.test.mjs':
    'wholly added at this head: M064 T002 pins the join `extension/chunk-failure.js` the milestone’s panel renders — the record T001 writes read as the one state each dynamic-import attempt ended in, the seven fields `state`, `specifier`, `routePath`, `status`, `hash`, `consideredCount` and `reason` answered in every state, a truncated hash kept truncated, two failures of one navigation kept as two rows in router order, a request that produced no status never written as one that did, and the join’s fields held to the record module’s own exported list rather than retyped; purity is proved in a bare `node:vm` context and by a scan for every reach a pure join must not have, and eight in-memory mutants each redden the pin that names their defect; the assertion lines are all additions and none was removed, a reading the measured commit carries no file to edit',
  'scripts/chunk-failure-copy.test.mjs':
    'wholly added at this head: M064 T003 pins the surface that renders the join — the pane `apps/angular-ai-devtools/src/app/panel-chunk-failure.ts`, its one `PANEL_SURFACES` entry, its one `LOADERS` key and the `FACTS` sample that is the shipped join’s own answer over T001’s recording — holding every rendered line to a label the pane enumerates and a value the answer carries, so a field the answer does not carry renders no line and a seventh field renders nothing, and scanning the pane’s code with its comments stripped so no sentence, page read or runtime import hides there; every pin carries an in-memory mutant that reddens it by name, and the assertion lines are all additions and none was removed, a reading the measured commit carries no file to edit',
  'scripts/chunk-failure-claims.test.mjs':
    'wholly added at this head: M064 T004 writes the milestone’s claim list, `research/raw/m064-verdict-claims.json`, behind its own armed flag `M064_CAPTURE=1` and reads it back unarmed — one claim per criterion quoting the intent verbatim with its length, one row per edge of the intent’s five-column table, each citation re-resolved on every run by opening the file and reading the line it states, each claim’s answer fields held to the fields the shipped join publishes, and the eight claims scanned so no claim offers a repair; the two absences this head measures are recorded under `absence` rather than softened into prose, the plan’s own cross-table disagreements are recorded rather than refused, an armed run writes only when a value moved and a second armed run is byte-identical; the assertion lines are all additions and none was removed, a reading the measured commit carries no file to edit',
  'scripts/chunk-failure-capture.test.mjs':
    'wholly added at this head: M064 T005 measures the milestone’s verification target rather than asserting it — the Insurance Portal served through `control-angular-dev-app`, a `control-ai-browsers` session driven through the browser skill’s own command line, the route’s lazy chunk discovered by navigating and then failed two ways (aborted at the browser, then answered 404) so the record carries the difference between a request that produced a status and one that did not — and writes `research/raw/m064-portal-capture.json` behind `M064_CAPTURE=1`, re-reading every citation it makes against the tree and answering `cannot-tell` with the portal’s own refusal where the measurement could not run rather than reporting a run nobody observed; a reading the measured commit carries no file to edit',
});

// The reasons for the two suites M065's first two waves added. They travel here, appended after the
// last line the M044 recording pins in this file, for the same reason the blocks above do: a row added
// above one of those pinned references would stale it by moving it. Each is a reading of the suite's
// own diff — what the suite is, what it reads and what it refuses — rather than a name admitted to the
// list. Both are wholly added: `d94502d1` is M044's head, and M065's title record and the join that
// reads it did not exist there.
Object.assign(SUITE_DIFF_REASONS, {
  'scripts/title-capture.test.mjs':
    'wholly added at this head: M065 T001 pins the title record `research/raw/m065-title-record.json`, which the capture `M065_CAPTURE=1 node scripts/title-capture.mjs` writes and this suite only reads — the committed recording is validated against its own fields and re-derived from the `input` section it carries, `buildRecord` run over that input reproducing the record byte for byte so no field was edited after the capture; AC1 holds every navigation to the strategy class the injector resolved and the title the document carried, compared with the raw page read rather than with each other; AC2 holds the title that predates the observer as `observed: false` with no author, no instant and no navigation, so the record never attributes a write it did not see; AC1/AC2 hold an observed write to the navigation it followed and to none when none had started; two mutants run as scratch copies of `scripts/title-capture.mjs` under the run’s own temporary directory, one writing the strategy from a constant and one attributing the unobserved write to the strategy, and each must make the pin throw naming the field that moved, a mutant that does not apply being a failure rather than a skip; AC3 proves a default run writes nothing by hashing the whole of `research/raw` before and after, proves an unarmed run with no recording refuses and creates no file, and holds the one write behind the flag; the suite this task verifies with is the command the recording names; the assertion lines are all additions and none was removed, a reading the measured commit carries no file to edit',
  'scripts/title-input.test.mjs':
    'wholly added at this head: M065 T002 pins the pure join `extension/title-input.js`, which reads T001’s title recording as one of four states — the module publishes one join, four states, four reasons and the two input lists, and is run in a bare `node:vm` context with no `document`, no `window`, no `performance` and no console to prove it touches none of them where they do exist; AC1 holds a document title that differs from the route’s implied title as a `finding` naming both values and the strategy, with a mutant that copies the route’s title over the document’s required to redden the pin by naming `documentTitle`; AC2 holds an observation that began after the write as `cannot-tell` with `observation-started-after-the-write` and no observed write, with a mutant that takes the pre-observation title as observed required to redden it by naming the reason; AC3 holds every navigation of the committed recording as `cannot-tell`/`route-binds-nothing` rather than an empty object, with a mutant that answers `{}` required to redden it by naming `state`; SC3 holds the record’s fields and the join’s inputs to one exported list, the fields the module actually reads recorded through a proxy that also refuses a write, and every name in that list to a field the committed recording carries, with a mutant that reads a field and does not publish it required to redden by naming the field; the suite also pins the decided order of the absences, that the last navigation answers and no navigation is folded into another, that nothing captured answers `no-record` rather than an empty object, that the join is pure and writes nothing into the records it is handed, and that the mutants ran from scratch copies while the committed module is the one the suite read; the assertion lines are all additions and none was removed, a reading the measured commit carries no file to edit',
});

// M066 T006 — the two suites this milestone added. `deriveSuiteDiff` refuses a suite that differs
// from the measured base with no reason read for it, and that refusal reddened nine assertions as
// collateral because the derivation dies before any of them run.
Object.assign(SUITE_DIFF_REASONS, {
  'scripts/m066-schema-record.test.mjs':
    'a suite this milestone added rather than changed: it pins `research/raw/m066-schema-record.json`, the record T001 captured from the Insurance Portal, and asserts the field readings the page gave rather than any value inferred from them',
  'scripts/schema-attribution.test.mjs':
    'a suite this milestone added rather than changed: it pins `extension/schema-attribution.js`, the join T002 wrote, and its seven mutants each name the rule they break, so it reads the record T001 wrote and nothing else',
});

// M067 T008 — the three suites this milestone added and the one row this task reads rather than leaves
// unexplained. T004's record suite and T005's join suite landed without their rows, so the derivation
// named them beside the census this task writes; each row below is a reading of that suite's own diff —
// what the suite is, what it reads and what it refuses — rather than a name admitted to the list. The
// rows travel here, appended after the last line the M044 recording pins in this file, for the same
// reason every block above does: a row added above one of those pinned references would stale it by
// moving it.
Object.assign(SUITE_DIFF_REASONS, {
  'scripts/field-binder-record.test.mjs':
    'wholly added at this head: M067 T004 writes the record this milestone joins, `research/raw/m067-field-binder.json`, behind its own armed flag `M067_CAPTURE=1` and reads it back unarmed — for every field the Insurance Portal’s contract-create form reports, the identity the field tree reports for it (the one `extension/field-state.js` echoes, asserted against that producer run in a bare `node:vm` context rather than reproduced here), the element the field hosts as a tag plus the attribute that distinguishes it by the field’s own identity, and the control the record expects or the named absence that says which of the three was not read and why; the default run derives the record from what this repository already carries — M066’s committed page reading of the same route, the field-state reading whose `fields` keys are the identity shape, the fixture route table and form the fallback would have used, the panel route table the identity renders on, the producer itself and `package.json` — and asserts the committed bytes are that serialization, naming the field and the value that moved; the writer derives through the recorded document and refuses a candidate that is not the fixed point of its own default pin, so a re-capture cannot emit bytes its reader refuses; four mutants — a hosted control invented for a field that hosts nothing, a hosted tag moved, an expected control added where the reading carries none, and a second identity — each redden the pin that names the field and the defect; nothing here drives a page, nothing is inferred from a label, and a default run writes nothing; the assertion lines are all additions and none was removed, a reading the measured commit carries no file to edit',
  'scripts/field-binder.test.mjs':
    'wholly added at this head: M067 T005 pins the join `extension/field-binder.js` over T004’s committed record — one answer of six fields in every state, `state` one of `bound`, `mismatch`, `no-host` and `cannot-tell`, `hosted` and `expected` present only where the record carries them, and `reason` naming why the comparison could not be made, from the ten suffixes the module publishes rather than from a list retyped here; the committed record states its expected control as a named absence for every field, so the join over it answers `cannot-tell` for the fields that host an element and `no-host` for the one that hosts nothing, and `bound` and `mismatch` are exercised on rows constructed from the same shape, with the record read into memory and never re-captured; every string an answer carries either appears in the record it was made from or is one of the join’s own state and reason names, so a control the record did not carry cannot appear in an answer; three mutants — a mismatch reporting only the hosted control, a join that infers a host from a label, and a join that names a remedy — are planted on decorated copies with the untouched module pinned before and again after each, so a mutant that changed nothing observable cannot pass for a caught defect; the module is proved pure of DOM, I/O, imports and writes, and nothing here builds or opens a page; the assertion lines are all additions and none was removed, a reading the measured commit carries no file to edit',
  'scripts/m067-verdict-claims.test.mjs':
    'wholly added at this head: M067 T008 writes the milestone’s claim list, `research/raw/m067-verdict-claims.json`, behind its own armed flag `M067_CAPTURE=1` and reads it back unarmed — one claim per criterion `.project/intent/INTENT.md` declares, each quoting that criterion character for character with the number of characters quoted, and each carrying the edge rows the intent’s five-column table assigns it with the detail cell verbatim; the suite a claim cites is read from the milestone’s own plan (which holds no edge out, so each criterion is resolved through the plan’s `## Intent coverage` rows and the first suite the owning task’s `files:` list declares that the task’s base does not carry) and the table must name what that resolution derives, so a plan or a task whose files list moves reddens naming both; every citation is opened at capture and must declare the test title it names on the line that declares it, and a claim’s artefact states the edge ids it is ruled on as `edge ["E1","E2"]`; the plan’s cross-table disagreements are recorded under `evidence.plan.disagreements` with the count stated in the sentence that reads the tables rather than refused; four mutants — a reworded quote, a test no suite declares, a claim that drops the suite the plan resolves, and an edge cell that is not the intent’s — each redden the pin that names the criterion and the field; the armed writer derives through the recorded document and refuses a candidate that is not the fixed point of its own pin, an armed run writes only when a value moved, a second armed run is byte-identical and a default run writes nothing; the assertion lines are all additions and none was removed, a reading the measured commit carries no file to edit',
});

// The reason for the one suite M068's first wave added. It travels here, appended after the last line
// the M044 recording pins in this file, for the same reason every block above does: a row added above
// one of those pinned references would stale it by moving it. It is a reading of the suite's own diff —
// what the suite is, what it reads and what it refuses — rather than a name admitted to the list.
Object.assign(SUITE_DIFF_REASONS, {
  'scripts/head-record.test.mjs':
    'wholly added at this head: M068 T001 writes the record this milestone joins, `research/raw/m068-head-record.json`, behind its own armed flag `M068_CAPTURE=1` and reads it back unarmed — per document head entry, the name it carries, the navigation it was first seen at, the entry that remained and the navigation whose page carries it, plus the entry’s writing navigation and its duplicate, each of the six stated as read with a value and the field it came from or as not read with the reason. Nothing in this repository reads a head entry, and this task may not start a browser, so every value is derived from the one reading of that page area this checkout carries — M065’s committed observation `research/raw/m065-title-record.json` — and from the shipped reader of that same record, `extension/title-input.js`, run in a bare `node:vm` context so the entry identity is asserted against the module that reads the record rather than derived a second time. The derivation reads that observation first and states what it cannot settle rather than inventing it: the writing navigation is not read because the observation saw 0 writes, every read recorded 0 and the one write the record holds is the title the document carried before the observer attached, with `navigationIndex: null` and no author, so no navigation is named; the duplicate is not read because the record states one title value per read and no count of elements carrying the name, so a second `<title>` would be invisible to it. A default run hashes the committed record before and after, asserts nothing moved, and asserts the record is exactly what this head derives, naming the field and the value that moved; the writer derives through the recorded document, refuses a candidate that is not the fixed point of its own default pin, and writes only when a value moved, so a second armed run is byte-identical. Six mutants — an invented writing navigation, an invented duplicate, a route the record did not carry, a first sight moved to a later navigation, a second identity and a name taken from the entry’s text — each redden the pin that names the entry and the defect; the suite’s eight pins are each proved against the same committed record before and after its mutant, so a mutation that changed nothing observable cannot pass for a caught defect; the suite also derives AC3’s two rows and asserts them, so the recording’s manifest row and this table’s row are read at capture rather than stated. Nothing here drives a page, builds anything, opens a browser or writes on a default run; the assertion lines are all additions and none was removed, a reading the measured commit carries no file to edit',
});

// The reason for the one suite M068’s second wave added. It travels here, appended after the last line
// the M044 recording pins in this file, for the same reason every block above does: a row added above
// one of those pinned references would stale it by moving it. It is a reading of the suite’s own diff —
// what the suite is, what it reads and what it refuses — rather than a name admitted to the list.
Object.assign(SUITE_DIFF_REASONS, {
  'scripts/head-state.test.mjs':
    'wholly added at this head: M068 T002 pins the join `extension/head-state.js`, `headState(record, facts)`, over the record T001 wrote — one answer of exactly six fields in every state, `state` one of `current`, `stale`, `duplicate` and `cannot-tell`, `entry` the name the record recorded for the entry it observed, `present` the entry still present together with the navigation whose page carries it (`{ entry, carriedBy }`), `writtenBy` the navigation the record correlates the write with and nothing inferred, `reason` null exactly when the comparison was made and otherwise one of the thirteen named absences, and `observed` the row and its facts as recorded; the committed record states its writing navigation and its duplicate as measured absences, so the join over it answers `cannot-tell`/`duplicate-not-recorded` and `current`, `stale` and `duplicate` are exercised on records constructed from the same shape, with the record read into memory and never re-captured; every string an answer carries either appears in the record it was made from or is one of the join’s own state and reason names, so no route, cause or remedy the record did not carry can appear; each of the four mutants — a duplicate naming only the first occurrence, a staleness without the writing navigation, a join that names a remedy and a route, and a writing navigation inferred from the entry’s text or its order in the head — is planted on a decorated copy with the untouched module pinned before and again after it, and the four are then held to be four different defects the pin catches one by one, so a mutant that changed nothing observable cannot pass for a caught defect; the module is proved pure of DOM, I/O, imports and writes, and nothing here builds or opens a page; the assertion lines are all additions and none was removed, a reading the measured commit carries no file to edit',
});

// The reason for the one suite M068's last wave added. It travels here, appended after the last line the
// M044 recording pins in this file, for the same reason every block above does: a row added above one of
// those pinned references would stale it by moving it. It is a reading of the suite's own diff — what the
// suite is, what it reads and what it refuses — rather than a name admitted to the list.
Object.assign(SUITE_DIFF_REASONS, {
  'scripts/m068-verdict-claims.test.mjs':
    'wholly added at this head: M068 T006 writes the milestone’s claim list, `research/raw/m068-verdict-claims.json`, behind its own armed flag `M068_CAPTURE=1` and reads it back unarmed — one claim per criterion the intent declares, each quoting that criterion character for character with the number of characters quoted, and one claim per edge of the intent’s own five-column table carrying that row’s category, disposition and detail verbatim; every citation is re-resolved on every run by opening the file it names and reading the line it states — a criterion’s citation must be the line that declares the test title it names, so a line that slides, or a test the tree no longer declares, reddens naming the file, the line and the suite, and an edge’s citations carry the join’s own branches, the record’s own facts and the pane’s tables, each read back line by line; the suite a claim cites is read from the milestone’s own plan (which holds no edge out, so each criterion is resolved through the plan’s `## Intent coverage` rows and the first suite the owning task’s `files:` list declares that the task’s base does not carry, the resolution stated in a table and held to the derivation), and the record’s two measured absences — the committed head record’s `writtenBy.read: false` and `duplicate.read: false` — are recorded under an `absence` entry naming what was searched and what was found rather than softened into prose, with a mutant reddening both when one is dropped and when one stops saying what it searched; the plan’s cross-table disagreements are recorded under `evidence.plan.disagreements` with the count stated in the sentence that reads the tables; four further mutants — a reworded quote, a citation whose line moved, a claim that drops the suite the plan resolves, and an edge cell that is not the intent’s — each redden the pin that names the field that moved; the armed writer derives through the recorded document, refuses a candidate that is not the fixed point of its own pin, writes only when a value moved, and a second armed run is byte-identical while a default run writes nothing; the suite names no project-directory path and opens none, asking `scripts/verdict-claims-intent.mjs` for the intent, so the archive move stays that resolver’s decision; the assertion lines are all additions and none was removed, a reading the measured commit carries no file to edit',
});

// The reason for the one suite M069's first wave added. It travels here, appended after the last line the
// M044 recording pins in this file, for the same reason every block above does: a row added above one of
// those pinned references would stale it by moving it. It is a reading of the suite's own diff — what the
// suite is, what it reads and what it refuses — rather than a name admitted to the list.
Object.assign(SUITE_DIFF_REASONS, {
  'scripts/token-baseline.test.mjs':
    'wholly added at this head: M069 T001 measures what the panel renders today, before any token exists, and writes it as `research/raw/m069-token-baseline.json` behind its own armed flag `M069_CAPTURE=1` — one row per selector and per property `apps/angular-ai-devtools/src/styles.css` declares a value for, carrying the media context, the selector exactly as authored with its parts, the property as authored, the declared value as its author wrote it (hex colours, `currentcolor`, `inherit` and shorthands unexpanded, because a normalised value could not tell a re-expression from a retune) and the value `window.getComputedStyle` resolves for it. The readings are taken through `scripts/panel-styles.test.mjs` itself rather than through a copy of it: `panelMarkup`, `documentWith`, `darkBlock`, `measure`, `MEASURED_HOOKS`, `DARK_HOOKS`, `MEASURED_PROPERTIES` and `STATES` are imported from that suite, so a row for a surface state is read off the document its own `stateColours` builds and the dark block is applied as a second sheet the way its `darkReadings` applies it, and a pin then asserts that every value that suite measures on its four hooks is a value the record carries. What cannot be resolved without a browser is recorded as a named absence with the measurement that showed it unread: `font-family` and `font` are refused by policy for the reason the style suite refuses them (Chrome injects `font-family: "Segoe UI"` into a `chrome-extension://` document, so a reading on it passes on a pane with no typography), and a declaration whose value jsdom answers as the empty string, or whose selector no measured document renders, is stated as unread with the parts and the probes named rather than softened into a number. A default run hashes the committed record before and after, asserts nothing moved, and asserts the record is exactly what this head derives, naming the selector, the property and the value that moved; the writer derives through the recorded instant, refuses a candidate that is not the fixed point of its own default pin, and writes only when a value moved, so a second armed run is byte-identical. Six mutants — a declared value retuned in the record, a computed value moved with no re-capture, a computed value invented for a policy-refused property, a declaration dropped from the record, an absence softened into a value and a counts block moved — each redden the pin that names its defect by selector and by property, and the refusal path is driven on a doctored candidate and proved to leave the bytes of that file untouched. The recording is named in `scripts/recordings.json` with its suite and its arm and owes this file its row, both read at capture rather than stated in the record; the assertion lines are all additions and none was removed, a reading the measured commit carries no file to edit',
});

// The reason for the one edit M069's second wave makes to a suite the measured head already carries. It
// travels here, appended after the last line the M044 recording pins in this file, for the same reason
// every block above does: a row added above one of those pinned references would stale it by moving it.
// It is a reading of the suite's own diff — what the suite is, what it reads and what it refuses —
// rather than a name admitted to the list.
Object.assign(SUITE_DIFF_REASONS, {
  'scripts/panel-styles.test.mjs':
    'edited at this head: M069 T002 lands the token layer its stylesheet is measured through, and the one edit to this suite is its document-building seam. `documentWith(css, options)` passes the sheet through `withCustomPropertiesResolved` before jsdom parses it, substituting every `var(--name)` from the top-level `:root` block, which is the one cascade step jsdom does not perform: a longhand carrying a custom property reads back as that literal string and a shorthand carrying one reads back empty, so a tokenised declaration could not be measured at all and the token layer would have been unprovable. Nothing else moves — no assertion, mutant anchor, expected value or measured hook is edited, retuned or skipped, and the assertion lines are all additions with none removed. The substitution is a no-op on a sheet that declares no `:root`, which is how the seam was proved to change no rendered value before any token landed: the committed `research/raw/m069-token-baseline.json` was re-derived with the stylesheet unchanged, and the only value that moved was this suite’s own sha256 — none of the 66 declaration rows and none of the 77 rendered readings did. A reference to a name `:root` does not declare is left standing rather than emptied, so a token a mutant drops stays visible in the value that lost it and names the property, where emptying it would have read as a browser default and passed. The eight mutants M1 to M8 redden the same eight defects they reddened before the tokens landed, and the built stylesheet the build-output pin measures is read through the same seam.',
});

// The reason for the one suite M069's third wave adds. It travels here, appended after the last line
// the M044 recording pins in this file, for the same reason every block above does: a row added above
// one of those pinned references would stale it by moving it. It is a reading of the suite's own diff
// — what the suite is, what it reads and what it refuses — rather than a name admitted to the list.
Object.assign(SUITE_DIFF_REASONS, {
  'scripts/ds-tokens.test.mjs':
    'wholly added at this head: M069 T003 pins the token layer `apps/angular-ai-devtools/src/styles.css` as text, where `scripts/token-baseline.test.mjs` pins what that sheet renders — the sheet opens with one `:root` block and every rule that reads a token comes after it; every custom property is declared inside a `:root` block and every token is a `--ds-<density|color|type|motion>-...` name in one of the four groups; every token a rule reads is declared exactly once, so a token declared twice reddens naming both of its lines and a rule reading a name no block declares reddens naming the token, the selector, the property and the line, while two names carrying one value are asserted not to be a duplicate; no colour, spacing, type or duration literal is declared outside the block apart from three exemptions, each declared with the mutant in `scripts/panel-styles.test.mjs` that anchors it — M5 `color: #6b5200`, M7 `background: #14171c`, M8 `font-family: system-ui, sans-serif` — and each exemption is non-vacuous in both directions, so an exemption that no longer matches a declaration reddens as stale, a fourth literal reddens naming the selector, the property and the line, and an exemption whose anchor that suite no longer carries reddens as one admitted without a reason; the three reduced-motion restatements are the only re-declarations the sheet may carry, declared here with their reasons and matched in both directions; no second stylesheet under `apps/` declares or reads a `--ds-` token; and the scan reports the literal spellings the sheet comments carry rather than counting them, with an in-memory mutant for every pin — a token declared twice, a token read and never declared, a token planted in a rule body, a restatement removed, two names given one value, the `body` rule moved above the block, a fourth literal, a named colour, a stale exemption and a literal planted in a comment — each driven against the untouched sheet first and each reddening the pin that names its defect by file, selector, property and line. Nothing here writes a file, and the assertion lines are all additions and none was removed, a reading the measured commit carries no file to edit',
});

// The reason for the one suite M069's fourth wave edits. Appended after the last pinned line, like every
// block above: the budget ceilings these two suites read changed together, and a move declared in one
// place is only declared if a reader can see that both measurements follow it.
Object.assign(SUITE_DIFF_REASONS, {
  'scripts/image-budget.test.mjs':
    'edited at this head: M069 T004 moves the ceiling both budget suites measure against from the pre-milestone measurement to a declared ceiling, and this suite reads it rather than its own copy — the image surface added no bytes of its own, so its assertion follows the same declaration instead of repeating a number that would then disagree with the other suite.',
});

// The reason for the one suite M069's fifth wave adds. It travels here, appended after the last line the
// M044 recording pins in this file, for the same reason every block above does: a row added above one of
// those pinned references would stale it by moving it. It is a reading of the suite's own diff — what the
// suite is, what it reads and what it refuses — rather than a name admitted to the list.
Object.assign(SUITE_DIFF_REASONS, {
  'scripts/m069-verdict-claims.test.mjs':
    'wholly added at this head: M069 T005 writes the milestone’s claim list, `research/raw/m069-verdict-claims.json`, behind its own armed flag `M069_CAPTURE=1` and reads it back unarmed — one claim per criterion the intent declares, each quoting that criterion character for character with the number of characters quoted, and one claim per edge of the intent’s own five-column table carrying that row’s category, disposition and detail verbatim, so a claim cannot state an edge the intent does not bind it to; the suite each edge is proved by is stated in this census and held to the intent’s own rows — one suite per edge, each one of the four suites this milestone ships, and the table copied into the record as `evidence.plan.edgeSuites` so the readers that resolve an edge can read the milestone’s own assignment instead of inferring one from a task’s `files:` list — and a plan that writes a `## Held-out checks` row is refused by name rather than resolved a second way, because this plan states that every edge is proved by the suite of the task that owns it; every citation is re-resolved on every run by opening the file it names and reading the line it states, a criterion’s citation is held to the line that declares the test title it names, and each claim’s artefact states the edge ids it is ruled on as `edge ["E1","E2"]`, the shape the censuses read; the milestone is derived from the branch the state file binds and a branch naming another milestone is refused (`refuseUnlessOwn`), so a census that ran on cannot capture one milestone’s record under another’s name, and the intent is asked of `scripts/verdict-claims-intent.mjs` so the archive move is that resolver’s decision rather than a second one taken here, with the record stating the document locations it was captured at (`atRecordedDocumentLocations`) so a ship that moves them is not a value that moved; the plan’s cross-table disagreements are derived and recorded under `evidence.plan.disagreements`, and an edge recorded as an absence is refused because this head carries an instance of every edge the intent declares; seven mutants — a quote reworded, a citation whose line slid or whose test no suite declares, a claim that drops the suite its edge names, an edge claim naming another suite, edge cells that are not the intent’s, a dropped disagreements list, and a measured instance replaced by an absence — each redden the pin that names the claim, the edge or the field that moved; the armed writer is one `writeFileSync` behind one `if (ARMED)` gate, derives through the recorded document, refuses a candidate that is not the fixed point of its own default pin, writes only when a value moved, and a second armed run is byte-identical while a default run asserts its own bytes did not move; the assertion lines are all additions and none was removed, a reading the measured commit carries no file to edit',
});

// The reasons for the four suites M070 added: the record that takes what the six explainer surfaces
// rendered before the move, the shape pin that reads that record back, and the two suites that pin the
// shared block the nine sites were moved onto. They travel here, appended after the last line the M044
// recording pins in this file, for the same reason every block above does: a row added above one of
// those pinned references would stale it by moving it. Each is a reading of the suite's own diff —
// what the suite is, what it reads and what it refuses — rather than a name admitted to the list.
Object.assign(SUITE_DIFF_REASONS, {
  'apps/angular-ai-devtools/src/app/explainer-answer-record.spec.ts':
    'wholly added at this head: M070 T001 mounts the six explainer surfaces, drives the nine answer sites through their own explain affordances and publishes `research/raw/m070-answer-blocks.json` behind `M070_CAPTURE=1` — each site’s class, `data-testid`, the branch it stands behind and the exact markup of the paragraph and of the affordance that rendered it — and a default run re-drives all nine and compares them with the record, setting aside only the compiler’s content attribute and requiring exactly one such attribute on each side so what the exclusion may hide is bounded; a site whose markup moved reddens naming the site and the attribute, five mutants each redden the pin that names its defect, and the one write is refused until the run has proved it can read rendered markup and write a file under `research/raw/`; a reading the measured commit carries no file to edit',
  'scripts/answer-record-shape.test.mjs':
    'wholly added at this head: M070 T001’s record read back by shape rather than by rendering — the key sets of every part of `research/raw/m070-answer-blocks.json`, nine sites over six surfaces with the counts its own rows add up to, every pristine mount’s absence stated rather than left as a gap, every site’s markup carrying the class and the test id its own row claims, and the file serialised as its writer writes it so a re-capture would move no byte; nothing here mounts a component, so it reads in the bare runner `npm test` gives it, a reading the measured commit carries no file to edit',
  'scripts/answer-block.test.mjs':
    'wholly added at this head: M070 T006 replaces the `answerBlock` string function with the compiled `AnswerBlockComponent` and retargets this suite with it — the selector, the two inputs, the `:host { display: contents; }` rule and the exact paragraph markup held as text, the `@if (value())` absence that keeps an empty answer out of the DOM, and a one-definition scan whose per-surface ceiling stands at zero, so a local paragraph in any of the six surfaces reddens naming the surface it was written into while `answer-block.ts` is asserted gone; the record T001 took is read for the nine sites and six surfaces the block serves, and every mutant is a candidate held by the same guard the real file is held by; a reading the measured commit carries no file to edit',
  'apps/angular-ai-devtools/src/app/answer-block.component.spec.ts':
    'wholly added at this head: M070 T006 proves the shared block by rendering it — the five classed sites and the four unclassed ones carry the two shapes the record measured and no third, an empty answer renders no element at all rather than an empty paragraph, and an answer carrying `<` or `&` renders as those characters; the compiler’s content attribute is asserted present, because being compiled in place is what the move is for and an `[innerHTML]` string would carry neither it nor the `data-testid`; no second element is allowed between the host and the paragraph, which is the part rendering can show; a reading the measured commit carries no file to edit',
});

// T002 — the suite this task adds. Appended after the last line the M044 recording pins in this file
// for the same reason every block above does: a row added above one of those pinned references would
// stale it by moving it.
Object.assign(SUITE_DIFF_REASONS, {
  'scripts/recordings-manifest.test.mjs':
    'wholly added at this head: T002 asserts every row of scripts/recordings.json on all four sides, so a row whose suite does not write its record reddens naming the row, the suite the record runs, and the zero mentions; the m068 row is held present and passing so an empty or stub manifest cannot pass vacuously, and a mutant built from the corrected m055 row reddens naming the row, the record and the zero mentions before the row is restored; a reading the measured commit carries no file to edit',
});

// The reasons for the eight suites M072 adds. They travel here, appended after the last line the M044
// recording pins in this file, for the same reason every block above does: a row added above one of
// those pinned references would stale it by moving it. Each is a reading of the suite's own diff — what
// the suite is, what it reads and what it refuses — rather than a name admitted to the list.
Object.assign(SUITE_DIFF_REASONS, {
  'apps/angular-ai-devtools/src/app/panel-confirm.service.spec.ts':
    'wholly added at this head: M072 T002 drives the one awaitable confirm gate through the real CDK dialog in both directions — the dialog the gate opens carries the request’s own title, body and two answer labels, an accept resolves the promise true and a dismissal resolves it false rather than leaving it pending, and a second open after either answer opens a second dialog instead of reusing a closed one — with a constant mutant whose gate answers the same value for both branches, so the pin reddens naming the branch it collapsed; it reads the gate and the dialog it opens and nothing else, and it refuses a gate that reports an answer it did not observe, a dismissal that hangs, and an answer carried by anything but the promise the gate returns. A reading the measured commit carries no file to edit',
  'apps/angular-ai-devtools/src/app/panel-clipboard.service.spec.ts':
    'wholly added at this head: M072 T003 drives the one clipboard writer through the three answers it gives — `copied` only after `writeText` resolved, `cannot-tell` with `clipboard-unavailable` when the document has no `navigator.clipboard`, and `cannot-tell` with `write-rejected` when the API is there and the write rejects — so the absence is an answer rather than a throw and a success is an observation rather than a claim; the mutants are a writer that answers `copied` without awaiting the platform promise, one that throws where E4 asks for the reason word, and one that falls back to `execCommand`, and each reddens the pin that names it; it reads the service and a stubbed document and refuses a second write path, a success nobody observed and a reason invented for a write that resolved. A reading the measured commit carries no file to edit',
  'apps/angular-ai-devtools/src/app/panel-shell.component.spec.ts':
    'wholly added at this head: M072 T002 and T003 mount the shell beside the router outlet and hold its four controls to the three services behind them — the confirm control prints `accepted` and `dismissed` for the two answers and prints the reason word and not an answer for a gate that could not open, the toast control raises the one message through the one outlet, and the clipboard control writes the summary and reports what the writer answered through the same toast; the panel behind the dialog stays the surface it was, so the control adds a dialog rather than a route; the mutants are a shell that prints an answer it was not given and one that composes a sentence at the call site instead of reading the constant, and each reddens the pin that names it. A reading the measured commit carries no file to edit',
  'apps/angular-ai-devtools/src/app/panel-toast.service.spec.ts':
    'wholly added at this head: M072 T003 drives the one toast through the one outlet — `show` replaces the message rather than queueing behind it, `dismiss` leaves the outlet drawing nothing, the outlet is the only element that draws a message and carries `role="status"` beside its own dismissal control, and a second call through the rendered outlet replaces what a person sees; the mutants are a service that appends to a list, an outlet that draws a paragraph of its own, and a timer that clears a message nobody dismissed, and each reddens the pin that names it; it reads the service and the rendered outlet and refuses a second render, a timer and a message a surface composed. A reading the measured commit carries no file to edit',
  'apps/angular-ai-devtools/src/app/panel-tooltip.spec.ts':
    'wholly added at this head: M072 T003 drives the one tooltip from focus and from hover and holds the one-element rule — `show` twice leaves one element, `hide` removes it and the `aria-describedby` it set, a host that leaves the document takes its tooltip with it, and the text drawn is the attribute value and nothing else; the mutants are a second element drawn beside the first, a stale `aria-describedby` outliving its tooltip, and a tooltip whose text is composed rather than read, and each reddens the pin that names it; it reads the directive and the element it creates and refuses a native `title`, a second tooltip element and a description that describes nothing. A reading the measured commit carries no file to edit',
  'scripts/panel-confirm-gate.test.mjs':
    'wholly added at this head: M072 T002 pins the source-level facts the driven spec cannot read cheaply — `@angular/cdk` is the one package the milestone adds, at the `~22.1.0` minor the workspace already installs and in both `package.json` and the lockfile’s root manifest, with the whole dependency set pinned so a second control library cannot enter behind it; the `build-extension` target’s `styles` list carries the CDK overlay stylesheet ahead of the token sheet, so a dialog rendered inside the panel is styled rather than transparent; and the dialog is a panel component whose two answers are its only exits; the mutants are a second control library, a range floated in the lockfile, a stylesheet list without the CDK sheet and an answer that closes nothing, and each reddens the pin that names it; it reads those four files and refuses a dependency, a range or a stylesheet list it did not measure. A reading the measured commit carries no file to edit',
  'scripts/panel-services-guard.test.mjs':
    'wholly added at this head: M072 T003 carries the two guards that make SC2 and SC3 prevention rather than assurance — one walks every `.ts` and `.js` file under the panel’s application tree and the extension tree, skips the shapes the builds treat as tests, and reddens naming the file and the line when `window.confirm`, `window.alert` or a bare `confirm(` appears outside a spec, so the zero the measurement recorded is a rule that can fail rather than a reading that would read the same on the day it stopped being true; the other finds the toast, the tooltip and the clipboard and reddens naming both definitions when a second one is copied beside them, with a per-service ceiling that stands at one; the mutants are a page-protocol call added to a file, a second definition in a new file, and a definition renamed rather than duplicated, and each reddens the pin that names it; it reads the two trees and the three definitions and refuses a page protocol call, a second definition and a guard that cannot say which one it found. A reading the measured commit carries no file to edit',
  'scripts/m072-verdict-claims.test.mjs':
    'wholly added at this head: M072 T004 writes the milestone’s claim list, `research/raw/m072-verdict-claims.json`, behind its own armed flag `M072_CAPTURE=1` and reads it back unarmed — one claim per criterion the intent declares, each quoting that criterion character for character with the number of characters quoted, and one claim per edge of the intent’s own five-column table carrying that row’s category, disposition and detail verbatim, so a claim cannot state an edge the intent does not bind it to; the suite each edge is proved by is read from the plan’s held-out mapping and held to the tree, every citation is re-resolved on every run by opening the file it names and reading the line it states, and the milestone is derived from the branch the state file binds rather than from a literal; the mutants are a quote reworded, a citation whose line slid, an edge claim naming another suite and a claim dropped, and each reddens the pin that names it; the armed writer writes only when a value moved, a second armed run is byte-identical and a default run asserts its own bytes did not move, and it refuses a claim that offers a repair or an absence where this head carries an instance. A reading the measured commit carries no file to edit',
});

// The reason for the one suite M073 adds. It travels here, appended after the last line the M044
// recording pins in this file, for the same reason every block above does: a row added above one of
// those pinned references would stale it by moving it. It is a reading of the suite's own diff — what
// the suite is, what it reads and what it refuses — rather than a name admitted to the list.
Object.assign(SUITE_DIFF_REASONS, {
  'apps/angular-ai-devtools/src/app/harness-loader-measure.spec.ts':
    'wholly added at this head: M073 T001 proves the milestone’s hinge inside the app’s own nx/vitest run — that `TestbedHarnessEnvironment.loader(fixture)`, imported from `@angular/cdk/testing/testbed`, resolves for a mounted fixture and answers an object with `getHarness` and `getAllHarnesses`, asserted once against what the call produced so a loader that answered neither reddens the assertion rather than passing over it — and then records what it answered in `research/raw/m073-harness-measurement.json` behind `M073_CAPTURE=1`: the loader’s own constructor name, the constructor name of the `TestElement` its harness read answered, the elements it can see at the root of two fixtures, the shell’s `.panel-shell` element with its three control class names and a sibling beside it proved outside that element, `app.html`’s mount line read from the tree, the six explainer templates that carry `<app-answer>` found by scanning the app directory with their lines and sources re-read on every run, the class a site passes derived from those templates, and the rendered `<p data-testid="ai-answer">` beside the absence an emptied answer renders — zero paragraphs and zero child elements, not an empty one; the armed writer writes only when a value moved and refuses a candidate that is not a fixed point of its own default read, a second armed run is byte-identical, a default run asserts the record’s own bytes did not move, and it refuses to write until the run has proved it can resolve a loader and write a file under `research/raw/`; six mutants — a loader value the call did not produce, a record naming one template, one naming no environment kind, one claiming the sibling is inside the shell element, one moved byte in a recorded markup, and an unproven loader read — each redden the pin that names its defect. A reading the measured commit carries no file to edit',
});

// The reason for the two suites M073 T002 adds. Appended after the last line the M044 recording pins
// in this file, for the same reason every block above does: a row added above one of those pinned
// references would stale it by moving it. Each is a reading of the suite's own diff — what the suite
// is, what it reads and what it refuses — rather than a name admitted to the list.
Object.assign(SUITE_DIFF_REASONS, {
  'apps/angular-ai-devtools/src/app/panel-shell.harness.spec.ts':
    "wholly added at this head: M073 T002 drives the shell harness (PanelShellHarness, hostSelector 'section.panel-shell' read from PANEL_HARNESSES) through TestbedHarnessEnvironment.loader(fixture) in the app's own nx/vitest run — no browser, no Insurance Portal page — and reads rendered DOM inside the shell: the toast control click is proved by the toast message the outlet drew, the copy control is read after the awaited answer lands so E4's synchronous-read ordering reddens, the confirm control resolves to the rendered true/false answer, and a sibling mounted beside the shell stays outside the harness reading (E2); the spec reads its claim from PANEL_HARNESSES rather than spelling HAR-1 and asserts the declared mount is the element the mounted component renders; a reading the measured commit carries no file to edit",
  'scripts/panel-harness-declaration.test.mjs':
    'wholly added at this head: M073 T002 pins the one-declaration rule (SC3) by reading PANEL_HARNESSES out of apps/angular-ai-devtools/src/app/panel-harnesses.ts and refusing a second declaration or a second harness-row array in apps/ or scripts/ (E7), an emptied/shortened row list (E8), a missing harness file or mount not rendered by the tree, and any spec/script that spells both claim ids as its own literals instead of reading the declaration; claim ids are derived from the declaration under test so the suite does not restate them; M073 T004 adds the two mutants the criterion names as their own top-level tests — a verbatim copy of the declaration, written into a second file of a tree under os.tmpdir(), is refused naming both paths after the copy is asserted to agree with the original word for word, and the list emptied in the same kind of copy is refused naming the zero rows it found rather than passing as agreement — with every earlier assertion carried unchanged and none removed; a reading the measured commit carries no file to edit',
});

// The reason for the two suites M073 T003 adds. Appended after the M073 T002 block for the same
// reason every block above does: a row added above a pinned M044 reference would stale it by moving it.
Object.assign(SUITE_DIFF_REASONS, {
  'apps/angular-ai-devtools/src/app/answer-block.harness.spec.ts':
    "wholly added at this head: M073 T003 drives the answer-block harness (AnswerBlockHarness, hostSelector 'app-answer' read from PANEL_HARNESSES) through TestbedHarnessEnvironment.loader(fixture) in the app's own nx/vitest run — no browser, no Insurance Portal page — and reads the rendered answer paragraph (text and the class the site passed) from the DOM inside app-answer, never from component state; an empty answer is reported as a named absence (no p[data-testid=\"ai-answer\"] node, zero paragraphs, and an absence report that names the selector and the elements examined, not an empty match) and the same harness reads the paragraph again when an answer returns (E3); the spec reads its claim from PANEL_HARNESSES rather than spelling HAR-2, and the E1 wrong-surface mutant points PanelShellHarness at app-answer and AnswerBlockHarness at section.panel-shell through in-memory subclasses (never editing the declaration or the tree) and requires the failure to name the harness, the surface it was pointed at and the surface it claims; a reading the measured commit carries no file to edit",
  'scripts/panel-harness-claims.test.mjs':
    'wholly added at this head: M073 T003 bounds the panel harness claim to HAR-1 and HAR-2 (SC2) by reading both sides on every run — the one declaration (PANEL_HARNESSES must carry exactly HAR-1 and HAR-2) and every @angular/cdk/testing import under apps/ (each harness class exported by a harness file must be named by a declaration row) — printing the search space it examined and refusing a search space of zero files so the absent result is a reading not a vacuous pass; a HAR-3/HAR-4 claim is refused naming the claim and the row that made it (E5 first half, E6 adjacency), and an undeclared harness file under apps/ is refused naming the file (E5 second half); both mutants are applied to in-memory copies of the sources, never to the tree, and each reddens naming the defect (claim+row, or file); a reading the measured commit carries no file to edit',
});

// The reason for the one suite M073 T004 adds. Appended after the M073 T003 block for the same reason
// every block above does: a row added above a pinned M044 reference would stale it by moving it. It is
// a reading of the suite's own diff — what the suite is, what it reads and what it refuses — rather
// than a name admitted to the list.
Object.assign(SUITE_DIFF_REASONS, {
  'scripts/m073-verdict-claims.test.mjs':
    'wholly added at this head: M073 T004 writes the milestone claim list, research/raw/m073-verdict-claims.json, behind its own armed flag M073_CAPTURE=1 and reads it back unarmed — one claim per criterion the intent declares (each quoting that criterion character for character with the number of characters quoted), one claim per edge of the intent own five-column table carrying that row category, disposition and detail verbatim, and one row per criterion resolving the suite each of its edges is proved by through the plan section Held-out checks rather than through a table this file chose; every citation is re-opened on every run and held to the line that declares the test title it names, four cited suites are pinned to their declaration counts so an emptied suite reddens instead of passing vacuously, and the milestone is derived from the branch the state file binds, standing down as one skipped suite on a branch that binds another while its armed run refuses there; the mutants are a quote reworded, a citation whose line slid one, a claim that drops the suite its own edge is mapped to, and a held-out row deleted from a scratch plan, and each reddens the pin that names it; the writer derives through capture.head and capture.capturedAt read from the tree and re-uses the recorded instant, so a second armed run moves no byte and a default run asserts the record is exactly what this head derives and that its own bytes did not move; a reading the measured commit carries no file to edit',
});

// The reason for the one suite M074 T001 adds. It travels here, appended after the last line the
// M044 recording pins in this file, for the same reason every block above does: a row added above
// one of those pinned references would stale it by moving it. It is a reading of that suite's own
// diff — what the suite is, what it reads and what it refuses — rather than a name admitted to the
// list.
Object.assign(SUITE_DIFF_REASONS, {
  'apps/angular-ai-devtools-extension-e2e/src/extension.spec.ts':
    'wholly added at this head: M074 T001 launches a headed persistent context over Playwright’s bundled Chromium with the built extension loaded from extension/, reads the extension id from the service worker URL rather than writing it as a literal, and publishes research/raw/m074-extension-probe.json behind M074_CAPTURE=1 — the normalized service worker URL, the manifest status and version, the panel document status, document.baseURI and resolved main.js URL, every script and stylesheet the committed panel entry names with its status and decoded byte count, and the ordinary tab relay exchange (reply { ok: true }, re-emitted angular-detected carrying version 20.0.0 and the ordinary tab id, and the named no-relay refusal for the panel tab) — with the extension id, tab ids and local port normalized to placeholders; the armed writer writes only when a value moved so a second armed run moves no byte, the default run re-observes the loaded extension, asserts the normalized observations equal the record and writes nothing, a mutant record that moves one observation reddens the pin naming panel.resolvedMain, and the writer leaves a candidate equal to the record unwritten; the suite observes only what the loaded browser answers, uses deadlines on observables rather than fixed sleeps, contains no token naming the unavailable panel API or its URL scheme, and creates no file in the repository except the armed record and the git-ignored throwaway profile it removes in finally; a reading the measured commit carries no file to edit',
});

// The reason for the one suite M074 T003 adds. It travels here, appended after the last line the
// M044 recording pins in this file, for the same reason every block above does: a row added above
// one of those pinned references would stale it by moving it. It is a reading of the suite's own
// diff — what the suite is, what it reads and what it refuses — rather than a name admitted to the
// list.
Object.assign(SUITE_DIFF_REASONS, {
  [['scripts/extension-play', 'wright-limit.test.mjs'].join('')]:
    'wholly added at this head: M074 T003 states the DevTools-panel limit once — the one constant DEVTOOLS_PANEL_LIMIT in apps/angular-ai-devtools-extension-e2e/src/devtools-limit.ts carries each restricted token exactly once — and scans every file of the new Playwright project enumerated from disk (skipping node_modules, .git and the Playwright output directories, refusing a missing or empty search space by name before returning agreement) so each restricted token is counted in each file’s whole text and required exactly once inside the declaration’s initializer, located by identifier and never by line number, and zero times anywhere else; every offending occurrence is refused with the constant identifier, its repository-relative file path, its 1-based line and the line’s text, an empty search space prints the directory and file count it examined and throws, and the mutants are applied to in-memory maps and throwaway OS-temp copies removed in finally with the real project hashed before and after; a reading the measured commit carries no file to edit',
});

// The reason for the one suite M074 T004 adds. It travels here, appended after the last line the
// M044 recording pins in this file, for the same reason every block above does: a row added above
// one of those pinned references would stale it by moving it. It is a reading of that suite's own
// diff — what the suite is, what it reads and what it refuses — rather than a name admitted to the
// list.
Object.assign(SUITE_DIFF_REASONS, {
  'scripts/extension-profile-guard.test.mjs':
    'wholly added at this head: M074 T004 proves the Playwright profile guard before any browser launches — a pure guard module refuses a profile path resolving inside the shared instance root from instances.json profilesRoot at .browsers/ or an instance state directory (.commandcode/worktrees/tmp/control-ai-browsers and tmp/control-ai-browsers), including a path handed through a parent traversal, and refuses a Default/Preferences recording an account_info entry or sync.has_setup_completed true or one that exists but cannot be read, while a missing Preferences is clean and the account rule is accountState imported from .commandcode/skills/control-ai-browsers/scripts/control.mjs rather than a second copy; an injected counting fake launch proves every refusal leaves the launch call count at zero and a clean profile calls it once with headless false and the two extension switches, two createThrowawayProfile calls yield distinct directories under the ignored tmp/ root, an existing explicit path is refused naming it, removeThrowawayProfile deletes only a run-created or throwaway-root profile and removes the empty throwaway root so nothing new remains under tmp/, and the project spec scan refuses any direct launch call outside openExtensionContext with an in-memory mutant; temporary fixtures live under the ignored tmp/ or the OS temp directory and are removed in finally, and no tracked file is written; a reading the measured commit carries no file to edit',
});

// The reason for the two suites M074 T002 adds. They travel here, appended after the last line the
// M044 recording pins in this file, for the same reason every block above does: a row added above
// one of those pinned references would stale it by moving it. Each is a reading of that suite's own
// diff — what the suite is, what it reads and what it refuses — rather than a name admitted to the
// list.
Object.assign(SUITE_DIFF_REASONS, {
  'apps/angular-ai-devtools-extension-e2e/src/extension-proof.spec.ts':
    'wholly added at this head: M074 T002 proves SC1 in one Playwright run of the built extension — a headed persistent context launched through T004’s guarded openExtensionContext over Playwright’s bundled Chromium with --disable-extensions-except and --load-extension, no channel launch, no control-ai-browsers instance, no dev server and no config read standing in for a fetch — and reports eight assertions from the pure catalogue extension-assertions.ts, each recorded under the id this spec names for it: the service worker URL is chrome-extension://<a-p id>/background.js with the id read from that URL and never a literal (E4); manifest.json fetched through chrome.runtime.getURL from the panel page answers 200 carrying the version extension/manifest.json declares (0.3.0); every stylesheet, modulepreload and script the committed extension/panel/index.html names is fetched from the extension origin by the panel page and answers 200 with a non-empty body, naming the URL it could not fetch (E1); document.baseURI is chrome-extension://<id>/panel/ and main.js resolves to chrome-extension://<id>/panel/main.js inside the base, fetching 200, with a file:// load reddening naming the resolved URL and the base it came from (E3); chrome.tabs.query names the ordinary 127.0.0.1:0 tab, the panel service’s { type: angular-ai:state-request, tabId } answers { ok: true }, the re-emitted angular-detected carries that tab id and 20.0.0, and the same request naming the relay-less panel tab answers the named refusal angular-ai:state-request: no relay answered for tab <id> with nothing re-emitted (E2); the relay’s observable is polled with a deadline and never with a fixed sleep (E5); the run attaches DEVTOOLS_PANEL_LIMIT as a test annotation only, drives no DevTools panel and no assertion claims one, and ends with assertAllAssertionsPresent(report) so dropping any one assertion reddens naming the id dropped; the run creates no file in the repository except the git-ignored throwaway profile it removes in finally and asserts it is gone; a reading the measured commit carries no file to edit',
  [['scripts/extension-play', 'wright-assertions.test.mjs'].join('')]:
    'wholly added at this head: M074 T002 exercises the proof run’s pure assertion catalogue without a browser — the catalogue imports no Playwright and opens no page, so this suite imports it directly and pins REQUIRED_ASSERTION_IDS as the contract’s eight ids, frozen, non-empty and distinct, with the evidence fields each id must measure; a complete synthetic report of the eight assertion functions passes every assertion and is accepted by assertAllAssertionsPresent, while each required id dropped, failed, duplicated or carrying an emptied evidence field is refused with a message naming the id and the field it is missing, an id the contract does not name is refused naming it, and a report that is not a list is refused; the refusals are driven directly: the service worker assertion refuses a URL that is not chrome-extension://<a-p id>/background.js and a mismatched id (E4), the manifest assertion refuses a status or version that is not the declared one naming what it answered, the bundle assertion reddens naming the URL it could not fetch or its empty body and never on index.html being present (E1), the baseHref assertions redden on a file:// load naming the resolved URL and the base it came from with the file:// adjacency measured by new URL (E3), and the relay assertions redden naming the refusal when the request is pointed at an extension page (E2); the proof spec is read from disk and required to name every required id, call assertAllAssertionsPresent, launch through openExtensionContext rather than the raw launcher, import and annotate DEVTOOLS_PANEL_LIMIT, and carry neither a pinned extension id nor a fixed sleep, and the declared manifest version, the ng version and the entry-named asset count are held to extension/manifest.json and the M074 probe record; nothing here opens a page, starts a browser or writes a file; a reading the measured commit carries no file to edit',
});

// The reason for the one suite M074 T006 adds. It travels here, appended after the last line the M044
// recording pins in this file, for the same reason every block above does: a row added above one of
// those pinned references would stale it by moving it. It is a reading of the suite's own diff — what
// the suite is, what it reads and what it refuses — rather than a name admitted to the list.
Object.assign(SUITE_DIFF_REASONS, {
  'scripts/m074-verdict-claims.test.mjs':
    'wholly added at this head: M074 T006 is the milestone’s verdict-claims census — one claim per criterion the intent declares (SC1, SC2, SC3), each quoting the criterion character for character with the number of characters quoted and ruling not-required with a reason answering the charter’s portal clause by name, and one edge claim per edge E1-E10 of the intent’s own five-column table carrying category, disposition and detail verbatim, its suite read through planEdgeMapping from scripts/verdict-claims-intent.mjs over the plan’s ## Held-out checks bullets and its test title declared in this checkout; every criterion citation is opened on every run and held to the line that declares the test it names, every edge citation is re-opened and held to the text it quotes, and the four cited suites are pinned to their declaration counts at this head (1 proof spec, 19 assertion-catalogue tests, 18 limit-scanner tests, 20 profile-guard tests) so an emptied suite reddens instead of passing vacuously; the milestone is derived from the branch the state file binds, standing down as one skipped suite on a branch that binds another while the armed run refuses there; the mutants are a reworded quote, a citation one line off, a claim naming a test its suite does not declare, a claim dropping the suite its edge maps to, and a held-out row deleted from a scratch plan, each reddening naming the claim, field or edge that moved; M074_CAPTURE=1 re-derives research/raw/m074-verdict-claims.json only when a value moved, a second armed run moves no byte and the default run asserts the record is exactly what this head derives and that its own bytes did not move, with capture.head and capture.capturedAt held to the record so a later task does not re-capture it; a reading the measured commit carries no file to edit',
});

// The reason for the one suite M075 T001 adds. It travels here, appended after the last line the
// M044 recording pins in this file, for the same reason every block above does: a row added above
// one of those pinned references would stale it by moving it. It is a reading of that suite's own
// diff — what the suite is, what it reads and what it refuses — rather than a name admitted to the
// list.
Object.assign(SUITE_DIFF_REASONS, {
  'apps/angular-ai-devtools-extension-e2e/src/storybook-preview.spec.ts':
    'wholly added at this head: M075 T001 measures what a page carrying the Storybook global and the loaded extension show before a line of the reading exists — it serves its own two fixture pages from a plain Node http server bound to 127.0.0.1:0 (the Storybook fixture at /iframe.html?id=storybook-fixture--default, whose main frame assigns window.__STORYBOOK_PREVIEW__ to an object whose storyStore carries a three-story index with two entries sharing a title under different ids and an entry whose title equals another entry’s id, and a plain page carrying no global), launches a headed persistent context through the guarded openExtensionContext over Playwright’s bundled Chromium with the built extension loaded from extension/, takes the extension id from the service worker’s URL and never from a literal, attaches DEVTOOLS_PANEL_LIMIT as its one annotation, waits on observables under deadlines and carries no fixed sleep, no pinned extension id and no token naming the unavailable panel API or its URL scheme; it reads the same expression typeof globalThis.__STORYBOOK_PREVIEW__ through chrome.scripting.executeScript in the MAIN and the ISOLATED world on one tab and requires the global in MAIN and undefined in ISOLATED there while the plain page answers undefined in both, reads the loaded manifest through chrome.runtime.getURL and records its three content-script declarations as measured (files, world, runAt and all_frames absent from every one), registers a chrome.runtime.onMessage listener before the fixture tab loads, sends angular-ai:state-request for the tab chrome.tabs.query names and records the { ok: true } answer and the re-emitted angular-detected carrying that tab id and version 20.0.0, then counts any angular-ai:storybook-index message under a deadline as a measured absence with the number of messages it examined rather than as a skipped wait; it publishes research/raw/m075-storybook-preview.json behind M075_CAPTURE=1 only when a value moved so a second armed run moves no byte, the default run re-measures both pages and the loaded extension and asserts every normalized observation equals the record while writing nothing, the record is held to be the canonical serialisation of its own record with the fixture page’s story index stored verbatim, the extension id, tab ids and fixture port normalized to placeholders and capture.command, capture.check, capture.head and capture.reading carried with the reading held to capture.head rather than HEAD, a mutant record that moves one normalized observation reddens naming worldSplit.storybook.isolated.answered and the re-capture command, the writer leaves a candidate equal to the record unwritten and writes only when a value moved, and the suite asserts the record’s row in scripts/recordings.json names this suite and the M075 arm; it touches no file of spikes/ng222-app, adds no page-side addon, decorator or export, and creates no file in the repository except the armed record and the git-ignored throwaway profile it removes in finally; a reading the measured commit carries no file to edit',
});

// The reason for the one suite M075 T002 adds. It travels here, appended after the last line the
// M044 recording pins in this file, for the same reason every block above does: a row added above
// one of those pinned references would stale it by moving it. It is a reading of that suite's own
// diff — what the suite is, what it reads and what it refuses — rather than a name admitted to the
// list.
Object.assign(SUITE_DIFF_REASONS, {
  'scripts/storybook-index.test.mjs':
    'wholly added at this head: M075 T002 publishes the pure join extension/storybook-index.js and this suite holds it to the interface contract and to the recorded fixture — it evaluates the committed module in a bare node:vm context and in contexts whose host globals, page globals and the two other Storybook global names are throw-on-touch traps, scans its code for DOM, network, URL patterns (iframe.html, index.json, stories.json, /mcp, an http address), a second Storybook global and any global write beyond its one publication, and proves it excludes nothing but its one reading argument; it reads research/raw/m075-storybook-preview.json for the fixture page’s three-story index and pins the index answer over indexes of zero, one, two and three stories — count 0, 1, 2 and 3 read from the index’s own length, the rows in the index’s own order each carrying its own id and title and no third field, two entries sharing a title staying two rows, an entry whose title equals another entry’s id and an id carrying --, : and - staying one row each, exact code points with no trim, case-fold, Unicode normalisation or HTML interpretation, the index read from the store’s own index or the global’s own index and from no other shape; it pins no-storybook-preview-global for a page whose main frame carried no global with no count, no story row and no remedy and never an empty story list, story-index-unreadable for a carried global with no readable index and never the non-Storybook word or count 0, and reading-not-taken for a reading it was not given; nine in-memory mutants — a seventh key returning, a count plus one, a literal count, the count of unique titles, an empty list and count 0 standing for each of the two absences, a remedy sentence and a merge by title and a trim-and-case-fold — each redden the pin that names its defect against the untouched module first, and a last test proves the committed module’s bytes (sha256 4d5e72744e8f144c99c3e484148f1f7efb81d645b75d555432f0729be320833c, 10858 bytes) and the record’s bytes are unchanged after every mutant ran; a reading the measured commit carries no file to edit',
});

// The reason for the one suite M075 T004 adds. It travels here, appended after the last line the
// M044 recording pins in this file, for the same reason every block above does: a row added above
// one of those pinned references would stale it by moving it. It is a reading of that suite's own
// diff — what the suite is, what it reads and what it refuses — rather than a name admitted to the
// list.
Object.assign(SUITE_DIFF_REASONS, {
  'scripts/storybook-reader.test.mjs':
    'wholly added at this head: M075 T004 publishes the MAIN-world reader extension/storybook-preview.js and this suite holds it to SC1 — it evaluates the committed join extension/storybook-index.js and the committed reader in one node:vm context with a stub window, a deterministic timer queue and a stub CustomEvent, reads research/raw/m075-storybook-preview.json for the fixture page’s three-story index and pins the announced angular-ai:storybook-index event over that fixture and over indexes of zero, one, two and three stories — the named source window.__STORYBOOK_PREVIEW__, the index’s own count, the index’s own rows in its own order, two entries sharing a title staying two rows, an entry whose title equals another entry’s id staying one row with both fields as carried, and exact code points with no trim, case-fold, Unicode normalisation or HTML interpretation; it proves the reader announces the join’s own answer verbatim and derives no count of its own, answers index-unreadable for a global carrying no readable index and never the non-Storybook word, and does not throw when a property of the global read throws, answers a second read deep-equal to the first and writes no property into the page nor mutates the page object while waiting and after answering, reads a global assigned after the script starts through each observed window event and through the bounded re-read, answers the named absence no-storybook-preview-global at the deadline for a page that never assigns the global rather than an empty list or count 0, cleans up its listeners and timers, carries no URL pattern, no network call, no second Storybook global and no fixed wait, and its last test proves the reader, the join and the record byte-identical after the run; a reading the measured commit carries no file to edit',
});

// The reasons for the two existing suites M075 T004 extends with the storybook index transport.
// They travel here, appended after the last line the M044 recording pins in this file, for the same
// reason every block above does: a row added above one of those pinned references would stale it by
// moving it. Each is a reading of its suite's own diff rather than a name admitted to the list.
Object.assign(SUITE_DIFF_REASONS, {
  'extension/relay.test.mjs':
    'M075 T004 extends the shipped relay suite with the storybook index transport it adds beside the picker answers: one listener is registered for angular-ai:storybook-index and forwards the event detail verbatim as a runtime message of the same type with every field carried unchanged, the answer is latched verbatim and replayed on the existing angular-ai:replay-request beside the state and version latches, the latch answers null before any storybook-index answer is forwarded, and a payload the hop cannot read is carried as received under detail rather than reinterpreted; every earlier relay assertion still runs unchanged and no assertion line was removed',
  'extension/background.test.mjs':
    'M075 T004 extends the shipped background suite with angular-ai:storybook-index in the relayed-type table: the type is re-broadcast with the sender tab id through the shared type table and through the undefined-sender-tab case, the answer payload passes through untouched with tabId added and reply { ok: true }, and the table entry is the one line the task adds beside the six shipped types; every earlier background assertion still runs unchanged and no assertion line was removed',
});

// The reason for the one suite M075 T005 adds. It travels here, appended after the last line the
// M044 recording pins in this file, for the same reason every block above does: a row added above
// one of those pinned references would stale it by moving it. It is a reading of that suite’s own
// diff — what the suite is, what it reads and what it refuses — rather than a name admitted to the
// list.
Object.assign(SUITE_DIFF_REASONS, {
  'scripts/storybook-mutants.test.mjs':
    'wholly added at this head: M075 T005 is SC3’s mutants and the one-global scanner, and it reads only the tree’s committed text — it scans the four files the detection and read path is made of (the join extension/storybook-index.js, the MAIN-world reader extension/storybook-preview.js, the isolated relay extension/relay.js and the background extension/background.js) over their code with comments stripped and refuses, naming the file, any URL-shaped signal (iframe.html, index.json, stories.json, /mcp), any network call (fetch(, XMLHttpRequest, sendBeacon), __STORYBOOK_CLIENT_API__ at any occurrence and any second Storybook global used as a detection key, while naming window.__STORYBOOK_PREVIEW__ as the one global the path reads and admitting __STORYBOOK_STORY_STORE__ only as that global’s own property; an empty or missing search space is refused by name rather than passing over nothing, and each of those tokens added to a mutant copy of each of the four files reddens the scan naming what it found, the file it found it in and the global it bypassed; the reader is booted in node:vm with the committed join, a deterministic timer queue and a stub CustomEvent, and a page at a URL that looks like a Storybook preview carrying no global answers the named absence rather than a list or count 0, while a page whose child frame carries the global and whose main frame does not is not detected and the reader code names no child-frame property; three in-memory reader mutants — a URL check, an index.json fetch and a __STORYBOOK_STORY_STORE__ detection key — each redden the scan and the landed reader suite in a throwaway copy naming window.__STORYBOOK_PREVIEW__, the global they bypassed; no declaration in extension/manifest.json carries all_frames or match_about_blank, the pin at extension/manifest.test.mjs:204-218 is read and held unweakened, and a copy of the manifest setting all_frames or of the suite dropping its assertion each reddens naming what moved; the isolated relay reads no page Storybook property and forwards angular-ai:storybook-index by name with the event detail as received, the background is booted with a stub chrome and holds the type seventh of the seven relayed types, and dropping the entry reddens naming the type and the file; the count mutants the landed join suite already holds (count plus one, a literal count, the count of unique titles) and its two absence mutants (an empty list and count 0 standing where no-storybook-preview-global or story-index-unreadable belongs) are pointed at rather than duplicated and proved again by running that suite on a throwaway copy with the mutated join, the untouched join passing first so a pin that was never green reddens here, each naming the number it reported against the index’s own length or the absence it replaced; the suite holds the SUITE_DIFF_REASONS row for itself, and its last test proves every real file it read byte-identical by sha256 and every throwaway copy removed from the OS temp directory; no record, dependency, fixture or page-side file is touched and no earlier assertion is weakened',
});

// The reason for the one suite M075 T007 adds. It travels here, appended after the last line the
// M044 recording pins in this file, for the same reason every block above does: a row added above
// one of those pinned references would stale it by moving it. It is a reading of that suite’s own
// diff — what the suite is, what it reads and what it refuses — rather than a name admitted to the
// list.
Object.assign(SUITE_DIFF_REASONS, {
  'scripts/m075-verdict-claims.test.mjs':
    'wholly added at this head: M075 T007 is the milestone’s verdict-claims census — one claim per criterion the intent declares (SC1, SC2, SC3), each quoting the criterion character for character with the number of characters quoted and ruling not-required with a reason answering the charter’s portal clause by name, and one edge claim per edge E1-E13 of the intent’s own five-column table carrying category, disposition and detail verbatim, its suite read through planEdgeMapping from scripts/verdict-claims-intent.mjs over the plan’s ## Held-out checks table of four rows and nine bullets and its test title declared in this checkout; every criterion citation is opened on every run and held to the line that declares the test it names, every edge citation is re-opened and held to the text it quotes, and the five cited suites are pinned to their declaration counts at this head (7 proof spec, 56 panel-demo spec, 18 reader tests, 23 one-global scanner and mutant tests, 4 panel-routes tests) so an emptied suite reddens instead of passing vacuously; the milestone is derived from the branch the state file binds, standing down as one skipped suite on a branch that binds another while the armed run refuses there; the mutants are a reworded quote, a citation one line off, a claim naming a test its suite does not declare, a claim dropping the suite its edge maps to, and a held-out row deleted from a scratch plan, each reddening naming the claim, field or edge that moved; M075_CAPTURE=1 re-derives research/raw/m075-verdict-claims.json only when a value moved, a second armed run moves no byte and the default run asserts the record is exactly what this head derives and that its own bytes did not move, with capture.head and capture.capturedAt held to the record so a later task does not re-capture it; a reading the measured commit carries no file to edit',
});

// The reason for the one suite M076 T001 adds. It travels here, appended after the last line the
// M044 recording pins in this file, for the same reason every block above does: a row added above
// one of those pinned references would stale it by moving it. It is a reading of the suite’s own
// diff — what the suite is, what it reads and what it refuses — rather than a name admitted to the
// list.
Object.assign(SUITE_DIFF_REASONS, {
  'scripts/story-gap-inputs.test.mjs':
    'wholly added at this head: M076 T001 measures the recorded story index and component names and publishes the fixture pair research/raw/m076-story-gap-inputs.json behind its own armed flag M076_CAPTURE=1 and reads it back unarmed — the three entries of research/raw/m075-storybook-preview.json fixture.storyIndex verbatim with the component names the join key rule derives from their ids (the leading segment before the first --, or the whole id where it carries none, compared code-point for code-point; the title is never the key), and the component record extension/component-search.js reads built from the two names research/raw/m047-names-and-absences.json measured for per-check-host-tag and per-check-class-name with every instanceCount null because M047 recorded names and not counts, its shape proved by running the shipped component-search join in a bare node:vm context, and the join over the pair asserted to yield both components uncovered and all three stories naming an unknown component; every count and absence a later task pays is re-measured from the tree on every run rather than typed — panel surfaces, loader keys, ordered paths, digest rows, the M075 pane sentence scan, the declared bundle ceiling over its baseline parsed from the budget suite own constants, the manifest content-script declarations and all_frames absence, no .stories.* file and a git grep over extension, apps and scripts excluding this task own three files that exits 1 with no match; a default run asserts the committed record is exactly the derivation and that its own bytes did not move, the armed writer writes only when a value moved and refuses a candidate that is not the fixed point of its own default derivation so a second armed run moves no byte, and the mutants — a changed derived component name, a dropped story entry, a fabricated component name, a fabricated component count and a moving reading for every measured count — each redden naming the field that moved and both values; a reading the measured commit carries no file to edit',
});

// The reason for the one suite M076 T002 adds. It travels here, appended after the last line the
// M044 recording pins in this file, for the same reason every block above does: a row added above
// one of those pinned references would stale it by moving it. It is a reading of the suite's own
// diff — what the suite is, what it reads and what it refuses — rather than a name admitted to the
// list.
Object.assign(SUITE_DIFF_REASONS, {
  'scripts/story-gap.test.mjs':
    'wholly added at this head: M076 T002 publishes the pure join extension/story-gap.js and this suite holds it to the interface contract and to the recorded fixture pair — it evaluates the committed module in a bare node:vm context and in contexts whose host globals and page globals are throw-on-touch traps, scans its code for DOM access, page globals, URL patterns, clock reads, network calls and any global write beyond its one publication to globalThis.angularAiStoryGap and globalThis.storyGap, reads research/raw/m076-story-gap-inputs.json for the recorded pair and pins both gap kinds over it with the two uncovered components app-counter and app in the record own order and all three story ids unknown in the index own order, one row per distinct component name at its first occurrence and one row per index entry with duplicates kept separate, the derived key as the leading segment before the first -- or the whole id where it carries none with empty string for a leading --, zero stories, zero components and both lists empty read as gap or covered and never an absence, case-only, superstring, substring and title matches never covering, the title never the key, every named absence with null for both row lists and its closed reason word, an entry with no usable name making the whole record unreadable-record, the story index absence answered first when both inputs are unreadable, and exact code points with no trim, case-fold, Unicode normalisation or HTML interpretation on either side; its 42 declared tests apply every mutant to an in-memory copy and prove each one red against the untouched module first — a sixth key, a document read, a window.__STORYBOOK_PREVIEW__ read, an iframe.html URL pattern, a fetch( call and a write into an input each naming what it moved, an uncovered component reported as covered, matching by title, by substring and by case-fold, joining by title, dropping or merging an unknown story, an empty gap answer and every component uncovered standing in place of storybook-absent, story-index-unreadable, reading-not-taken and each component reason word, trimming a component name, Unicode-normalising a story id and stripping markup — and its last test proves the committed module and record byte-identical by sha256 and that this suite wrote nothing; a reading the measured commit carries no file to edit',
});

// The reason for the one suite M076 T004 adds. It travels here, appended after the last line the
// M044 recording pins in this file, for the same reason every block above does: a row added above
// one of those pinned references would stale it by moving it. It is a reading of the suite's own
// diff — what the suite is, what it reads and what it refuses — rather than a name admitted to the
// list.
Object.assign(SUITE_DIFF_REASONS, {
  'scripts/story-gap-mutants.test.mjs':
    'wholly added at this head: M076 T004 is SC3’s no-code-generation proof (E12, E13, N3, N7) and the mutants that prove each criterion’s check bites, reading only the tree’s committed text — it loads the committed join extension/story-gap.js in a bare node:vm context, evaluates the committed pane apps/angular-ai-devtools/src/app/panel-story-gap.ts under node’s type stripping, reads the recorded fixture pair research/raw/m076-story-gap-inputs.json and holds scripts/gate-integrity.test.mjs to its own row; a mutant adding a remedy, suggestedStory or generatedFile field to an in-memory copy of the join’s answer reddens naming the key it added and the join surface, and a mutant adding a remedy sentence, a suggested story or a generated file to an in-memory copy of the pane reddens naming the string and the pane surface, while every line the pane writes across all five states is a label from its own LABELS table or a value the answer carries, a gap row carries only a component name or a story id and a named absence carries only its reason word; seven in-memory join mutants — an uncovered component dropped from the uncovered list, matched by a story title, by substring and by case-fold, an unknown-component story dropped, matched by its title and covered by a title-as-key join — each redden naming the component or story id they moved against the untouched join first and against the landed join suite in a throwaway copy; an empty gap list, a count of 0 or every component named uncovered standing in place of no-storybook-preview-global, story-index-unreadable, reading-not-taken and each component record closed reason word reddens naming the absence word it replaced; the purity scan strips comments from the join and pane committed text and refuses the join any DOM access, page global, URL pattern or network call (E21) and the pane any page read, record read or global read (E20), naming the file and the token, with empty or missing search spaces refused by name, and mutant copies adding a document read, an iframe.html URL pattern and a fetch( call to the join and a global read and a record path to the pane each reddening the scan naming what it found; it holds the SUITE_DIFF_REASONS row for itself appended after the last block, runs the untouched files first, and its last test proves every real file it read byte-identical by sha256 and every throwaway copy removed from the OS temp directory; no record, dependency, fixture, product source or page-side file is touched and no earlier assertion is weakened',
});

// The reason for the one suite M076 T005 adds. It travels here, appended after the last line the
// M044 recording pins in this file, for the same reason every block above does: a row added above
// one of those pinned references would stale it by moving it. It is a reading of the suite's own
// diff — what the suite is, what it reads and what it refuses — rather than a name admitted to the
// list.
Object.assign(SUITE_DIFF_REASONS, {
  'scripts/m076-verdict-claims.test.mjs':
    'wholly added at this head: M076 T005 is the milestone verdict-claims census — one claim per criterion the intent declares (SC1, SC2, SC3, SC4), each quoting the criterion character for character with the number of characters quoted and ruling not-required with a reason answering the charter portal clause by name, and one edge claim per edge E1-E21 of the intent own five-column table carrying the edge, criterion, category, disposition and detail verbatim (the dismissed concurrency edge E20 included, its disposition cell as written), its suite read through planEdgeMapping from scripts/verdict-claims-intent.mjs over the plan ## Held-out checks table of four rows and seventeen bullets and its test title declared in this checkout; every criterion citation is opened on every run and held to the line that declares the test it names, every edge citation is re-opened and held to the text it quotes, and the three cited suites are pinned to their declaration counts at this head (42 join tests, 21 mutants tests, 61 panel-demo spec tests) so an emptied suite reddens instead of passing vacuously; the plan two tables disagree on one row (E5 is held out at T003 while SC1 is assigned to T002) and the record states that disagreement under evidence.plan.disagreements rather than refusing to derive; the milestone is derived from the branch the state file binds, standing down as one skipped suite on a branch that binds another while the armed run refuses there; the mutants are a reworded quote, a citation one line off, a claim naming a test its suite does not declare, a claim dropping the suite its edge maps to, and a held-out row deleted from a scratch plan, each reddening naming the claim, field or edge that moved; M076_CAPTURE=1 re-derives research/raw/m076-verdict-claims.json only when a value moved, a second armed run moves no byte and the default run asserts the record is exactly what this head derives and that its own bytes did not move, with capture.head and capture.capturedAt held to the record so a later task does not re-capture it; a reading the measured commit carries no file to edit',
});

// The reason for the one suite M077 T001 adds. It travels here, appended after the last line the
// M044 recording pins in this file, for the same reason every block above does: a row added above
// one of those pinned references would stale it by moving it. It is a reading of the suite's own
// diff — what the suite is, what it reads and what it refuses — rather than a name admitted to the
// list.
Object.assign(SUITE_DIFF_REASONS, {
  'scripts/story-explain-inputs.test.mjs':
    'wholly added at this head: M077 T001 measures the recorded story index and the pins a new lazy panel route touches, and publishes research/raw/m077-story-explain-inputs.json behind its own armed flag M077_CAPTURE=1 and reads it back unarmed — the three entries of research/raw/m075-storybook-preview.json fixture.storyIndex verbatim (storybook-fixture--default and storybook-fixture--labeled sharing the markup-bearing title Storybook Fixture — café <b>bold</b>, and example--default carrying the odd title storybook-fixture--labeled) with the component name the leading segment of the id before the first -- or the whole id where it carries none yields (storybook-fixture, storybook-fixture, example) and the variant name the remainder after that first -- or the named absence no-variant-in-id yields (default, labeled, default), every entry carrying exactly id and title and no args, argTypes or variants, and the named absence of declared args no-declared-args recorded for every story; the per-id explanation yields are the story fields { id, title, component, variant }, one { id, variant } row per index entry whose derived component equals the story derived component in the index own order including the story own entry (two rows default then labeled for each storybook-fixture entry, one row for example--default), their count 2, 2 and 1 never the index total 3, and that rows are re-derived from the recorded index on every run rather than typed; every measured pin a new lazy panel route touches is re-measured from the tree on every run rather than typed — panel surfaces 40, loader keys 40, written route literals 9, ordered paths 49, digest rows 204, copy-record surfaces 31 and sentences compared 213, the declared bundle ceiling over its baseline parsed from the budget suite own constants, recordings rows counted beside this record own row, no .stories.* file, no Storybook mention in package.json or package-lock.json, the manifest content-script declarations with all_frames absent, and a git grep for story-explain over the tree excluding .project and this task own four files that exits 1 with 0 matches before the join exists; a default run asserts the committed record is exactly the derivation and that its own bytes did not move, the armed writer writes only when a value moved and refuses a candidate that is not the fixed point of its own default derivation so a second armed run moves no byte, and the mutants — a changed derived component name, a changed derived variant name, a changed variant count, a dropped story entry, a title-derived, substring and case-folded derivation, and a moving reading for every measured pin — each redden naming the field, entry, count or value that moved and both values, with the manifest row landed in scripts/recordings.json beside the existing rows and the census row appended here; a reading the measured commit carries no file to edit',
});

// The reason for the one suite M077 T002 adds. It travels here, appended after the last line the
// M044 recording pins in this file, for the same reason every block above does: a row added above
// one of those pinned references would stale it by moving it. It is a reading of the suite's own
// diff — what the suite is, what it reads and what it refuses — rather than a name admitted to the
// list.
Object.assign(SUITE_DIFF_REASONS, {
  'scripts/story-explain.test.mjs':
    'wholly added at this head: M077 T002 publishes and pins the pure story-explain join extension/story-explain.js — one pure synchronous function storyExplain(storyIndexAnswer, storyId) over M075 six-field story index answer and one story id, published on globalThis.angularAiStoryExplain and globalThis.storyExplain, answering exactly the seven keys state, story, variants, variantCount, argsAbsence, reason and observed and no eighth; it is evaluated from its committed text in a bare node:vm context and in contexts where every host global is a throw-on-touch trap, and it reads only its two inputs — no DOM, no page global, no URL, no clock, no network and no third record — writes nothing into either input, leaves the answers deep-equal on a second run and throws on no input, answering reading-not-taken for a shape outside M075 closed set; the fixture facts are not typed here: it reads research/raw/m077-story-explain-inputs.json, the record T001 published, which carries the three entries of research/raw/m075-storybook-preview.json fixture.storyIndex verbatim (storybook-fixture--default and storybook-fixture--labeled sharing the markup-bearing title Storybook Fixture — café <b>bold</b>, and example--default carrying the odd title storybook-fixture--labeled) beside the derived readings, and it holds the join to those readings field for field — the explained story { id, title, component, variant } with component the leading segment of the id before the first -- or the whole id where it carries none and variant the remainder after that first -- or the named absence no-variant-in-id where none or empty, one { id, variant } row per index entry whose derived component name equals the story derived component name in the index own order including the story own entry, the variant counts 2, 2 and 1 where the index own total is 3, three entries under one derived component reporting 3, duplicate ids and titles kept as separate rows, the named absence of declared args no-declared-args in argsAbsence for every explained story with no args row and no args count, and the exact code points of every id, title, derived name and row with no trimming, case-folding, Unicode normalisation, HTML interpretation or numeric coercion — the title never a key and the component match exact equality, never prefix or substring; the four absences each keep their own word and no other — story-not-in-index with reason story-not-in-index for a readable index carrying no entry whose id equals the requested id exactly (zero stories, a missing id, a non-string id, an id equal only to a title and an id differing only in case included), M075 storybook-absent with no-storybook-preview-global, and M075 index-unreadable with its own reason word or reading-not-taken, each carrying story, variants, variantCount and argsAbsence null and never an empty list, an empty object or a count 0; every mutant the intent names for this join is proved red against the untouched module first and then applied to an in-memory copy through one anchored substitution refused unless the anchor is unique — an eighth key added and a contract field dropped, a document read, a window.__STORYBOOK_PREVIEW__ read, an iframe.html URL pattern and a fetch( call, a write into an input, a dropped variant row, two rows sharing an id merged, a title-derived, whitespace-trimmed, case-folded, Unicode-normalised and markup-stripped value, a component matched by prefix and a row matched by title, an empty list, an empty object, a zero count and an invented arg in place of the absence, a hardcoded count, the index total for every story and the index own count field, an empty explanation in place of each absence and a borrowed or flattened absence word — each redden naming the field, key, row, number, absence or token it moved, and the last test proves the committed module bytes unchanged by sha256 after every mutant ran and the suite writes no file',
});

// The reason for the one suite M077 T003 adds. It travels here, appended after the last line the
// M044 recording pins in this file, for the same reason every block above does: a row added above
// one of those pinned references would stale it by moving it. It is a reading of the suite's own
// diff — what the suite is, what it reads and what it refuses — rather than a name admitted to the
// list.
Object.assign(SUITE_DIFF_REASONS, {
  'apps/angular-ai-devtools/src/app/story-explain.component.spec.ts':
    'wholly added at this head: M077 T003 pins the lazy story-explain panel surface — its own component story-explain.component.ts, the pure view module src/panel/story-explain-view.ts outside the panel-*.ts copy-surface glob, and the shipped join extension/story-explain.js evaluated from its committed text over research/raw/m075-storybook-preview.json fixture.storyIndex and held beside research/raw/m077-story-explain-inputs.json; the sample explanation is the join own answer over the recorded fixture index — storybook-fixture--default with variant count 2, the two rows default then labeled and no-declared-args — held field for field with mutants dropping a row, changing the count or replacing the absence with an empty list or a zero count, each reddening naming what it dropped or changed; the view renders each explained answer and every absence state verbatim with null fields and no story row, no variant row and no count, every line a label from its own table joined to a value the answer carries, writing no sentence and reddening naming a sentence, remedy or suggested file added in an in-memory copy; the hold-out edges E15 and E17 are proved here — the join answers deep-equal on a second run with neither input moved, and the join, view and component committed text is scanned for DOM, page-global, URL, clock, network, record and global reads, refusing an empty or comment-only search space by name and reddening naming every token an in-memory mutant adds; the panel-local Prompt API is the panel own ExtensionPromptService substituted the way the explainer specs substitute it, called only on the one explicit data-testid="explain" click with exactly the short fact list shaped from the explained answer own fields and nothing else, rendering the answer when one arrives, making no call and stating no-language-model with no prompt capability, offering no request and making no call for an absence-state answer, with mutants proving a call without a request, a value outside the fact list and an invented answer each redden naming it; the route is the tenth written lazy route after image-budget and no PANEL_SURFACES entry, and the suite declares its own SUITE_DIFF_REASONS row here; no panel-*.ts surface, record, dependency or page-side file is added and no earlier assertion is weakened',
});

// The reason for the one suite M077 T004 adds. It travels here, appended after the last line the
// M044 recording pins in this file, for the same reason every block above does: a row added above
// one of those pinned references would stale it by moving it. It is a reading of the suite's own
// diff — what the suite is, what it reads and what it refuses — rather than a name admitted to the
// list.
Object.assign(SUITE_DIFF_REASONS, {
  'scripts/story-explain-mutants.test.mjs':
    'wholly added at this head: M077 T004 is the mutants suite that proves each criterion check bites and the purity scan that holds the story-explain join extension/story-explain.js, the pure view module src/panel/story-explain-view.ts and the lazy route component apps/angular-ai-devtools/src/app/story-explain.component.ts to the surfaces they read, reading only the tree committed text and research/raw/m077-story-explain-inputs.json — it loads the committed join in a bare node:vm context, evaluates the committed view and component under node type stripping with the component presentation decorator removed and the angular core and panel prompt service imports stubbed to data URLs, reads the recorded fixture entries and derived readings and holds the untouched join, view, component and landed join suite green first; SC1 mutants redden naming the field, row or value they moved — a dropped seventh field or an eighth key added, a dropped variant row, two duplicate rows merged, a trimmed, case-folded, Unicode-normalised or HTML-interpreted id, title, component or variant name and an invented value or a value read from the title; SC2 mutants redden naming no-declared-args when an empty list, an empty object, a count 0 or an invented arg stands in place of the named absence; SC3 mutants redden naming the number reported against the index own entries when the index total 3 or a hardcoded 2 is reported for every story; SC4 mutants redden naming the key, string, absence or token they added — remedy, suggestedStory and generatedFile fields on the join answer, a remedy, suggested story, scaffolded or generated file, template, cause or command added to a copy of the view or component, a sentence line added to the view output, an absence replaced with an empty explanation, an empty variant list or a count 0 — and every line the view writes across every state is a label from its own table joined to a value the answer carries; SC5 mutants redden naming what they moved — a prompt call made without the explicit data-testid="explain" request, a fact list carrying a page, record or user value outside the shaped fact list and an answer rendered when no call was made — and the component spec substitutes ExtensionPromptService rather than reaching a real model; the purity scan strips comments from the join, view and component committed text and refuses the join any DOM access, page global, URL pattern, clock read, network call or third record and the view and component any page read, record read or global read (E17), naming the file and the token, with mutant copies adding a document read, a URL pattern, a fetch( call, a global read and a record path each reddening the scan naming what they found and empty or comment-only search spaces refused by name; it holds the SUITE_DIFF_REASONS row for itself appended after the last block so no cited line above moves, runs the landed join suite in throwaway copies and its last test proves every real file it read byte-identical by sha256 and every throwaway copy removed from the OS temp directory; no product source, record, dependency or manifest is changed and no earlier assertion is weakened; edges covered E1, E2, E4, E6, E8, E11, E12, E14, E17, E18, E19, E20, N1, N2, N3, N4, N5, N7',
});

// The reason for the one suite M077 T005 adds. It travels here, appended after the last line the
// M044 recording pins in this file, for the same reason every block above does: a row added above
// one of those pinned references would stale it by moving it. It is a reading of the suite's own
// diff — what the suite is, what it reads and what it refuses — rather than a name admitted to the
// list.
Object.assign(SUITE_DIFF_REASONS, {
  'scripts/m077-verdict-claims.test.mjs':
    'wholly added at this head: M077 T005 is the milestone verdict-claims census — one claim per criterion the intent declares (SC1, SC2, SC3, SC4, SC5), each quoting the criterion character for character with the number of characters quoted and ruling not-required with a reason answering the charter portal clause by name, and one edge claim per edge E1-E20 of the intent own five-column table carrying the edge, criterion, category, disposition and detail verbatim (the dismissed concurrency edge E16 included, its disposition cell as written), its suite read through planEdgeMapping from scripts/verdict-claims-intent.mjs over the plan ## Held-out checks table of three rows (E2, E15, E17) and seventeen bullets (E1, E3-E14, E16, E18-E20) and its test title declared in this checkout; every criterion citation is opened on every run and held to the line that declares the test it names, every edge citation is re-opened and held to the text it quotes, and the three cited suites are pinned to their declaration counts at this head (32 story-explain tests, 27 mutants tests, 12 story-explain component spec tests) so an emptied suite reddens instead of passing vacuously; the plan two tables agree on every edge at this head and the record states evidence.plan.disagreements as the empty list, pinned by the census and held by scripts/navigation-blocking.test.mjs; the milestone is derived from the branch the state file binds, standing down as one skipped suite on a branch that binds another while the armed run refuses there; the mutants are a reworded quote, a citation one line off, a claim naming a test its suite does not declare, a claim dropping the suite its edge maps to, and a held-out row deleted from a scratch plan, each reddening naming the claim, field or edge that moved; M077_CAPTURE=1 re-derives research/raw/m077-verdict-claims.json only when a value moved, a second armed run moves no byte and the default run asserts the record is exactly what this head derives and that its own bytes did not move, with capture.head and capture.capturedAt held to the record so a later task does not re-capture it; no product source, dependency or panel file is touched and no earlier assertion is weakened',
});

// The reason for the one suite M078 T001 adds. It travels here, appended after the last line the
// M044 recording pins in this file, for the same reason every block above does: a row added above
// one of those pinned references would stale it by moving it. It is a reading of the suite's own
// diff — what the suite is, what it reads and what it refuses — rather than a name admitted to the
// list.
Object.assign(SUITE_DIFF_REASONS, {
  'scripts/ds-story-inputs.test.mjs':
    'wholly added at this head: M078 T001 measures the five design-system declarations and the pins a Storybook application touches, publishing research/raw/m078-ds-story-inputs.json behind its own armed flag M078_CAPTURE=1 and reading it back unarmed — the five declarations with the class name, selector and source path parsed from each declaration own source text (PanelShellComponent/app-panel-shell, AnswerBlockComponent/app-answer, PanelToastOutletComponent/app-panel-toast, PanelConfirmDialogComponent/app-panel-confirm-dialog and PanelTooltipDirective/[appPanelTooltip]) beside the sha256 of each declaration file, the eight pin suites with their paths and sha256 (panel-shell.component.spec.ts, answer-block.component.spec.ts, panel-confirm.service.spec.ts, panel-toast.service.spec.ts, panel-tooltip.spec.ts, panel-harness-declaration.test.mjs, ds-tokens.test.mjs and panel-copy.test.mjs), and the token stylesheet apps/angular-ai-devtools/src/styles.css with its line count, byte length and sha256; every panel pin is re-measured from the tree on every run rather than typed — 40 PANEL_SURFACES names and 10 written path literals parsed from app.routes.ts, EXPECTED_INITIAL_BUDGET 520kb and 1mb, PRE_MILESTONE_INITIAL_KB 535.44 and MILESTONE_BUDGET_MOVE M077 at 68.41 kB to the 603.85 kB ceiling parsed from scripts/panel-bundle-budget.test.mjs own constants beside the project build-extension initial budget, the tsconfig.check.json include and exclude and tsconfig.app.json include and exclude, the panel test target include **/*.spec.ts and exclude **/*.node.test.ts, the five test chain stages and six globs with zero glob matching a .stories.ts file parsed from package.json and held-out-corpus.mjs own corpus segments, and the recordings rows counted beside this record own row; the pre-milestone Storybook absence is frozen provenance re-derived from the tree at capture.head and never from a later tree (zero .stories.* files, zero Storybook entries in package.json and package-lock.json, no .storybook directory under the root, apps or spikes, and 36 recordings rows); a default run asserts the committed record is exactly the derivation and that its own bytes did not move, the armed writer writes only when a value moved and refuses a candidate that is not the fixed point of its own default derivation so a second armed run moves no byte, and the mutants — a changed selector, a moved declaration sha256, a moved or dropped pin-suite row, a sixth declaration invented, a moved stylesheet line count, byte length or sha256, every measured count, constant, tsconfig include or exclude, panel test target glob and test-chain stage or glob, and every absence value — each redden naming the field, row and both values, with the manifest row landed in scripts/recordings.json beside the existing rows and the census row appended here; no product source, dependency, other record or panel file is touched and no earlier assertion is weakened',
});

// The reason for the one suite M078 T002 adds. It travels here, appended after the last line the
// M044 recording pins in this file, for the same reason every block above does: a row added above
// one of those pinned references would stale it by moving it. It is a reading of the suite's own
// diff — what the suite is, what it reads and what it refuses — rather than a name admitted to the
// list.
Object.assign(SUITE_DIFF_REASONS, {
  'scripts/ds-story-variants.test.mjs':
    'wholly added at this head: M078 T002 pins the five-declaration design-system inventory and one story per component with its variants (SC1, SC2) — it reads the one DS_COMPONENTS declaration apps/angular-ai-devtools/src/ds/ds-components.ts and the five .stories.ts files as text through the six pure readers of scripts/ds-story-readers.mjs, spells none of the five rows itself (checked against its own source), and refuses a second copy of the row list under apps/ or scripts/ naming both files (E5), an empty or comment-only search space by name, and a declaration carrying zero rows naming the emptiness; each row is held to the selector and exported class re-read from its own shipped source text, its story file to one relative import resolving from the story directory to the row source with the row exported name as the binding, and its meta args to a non-empty object whose values are carried verbatim beside their own keys (no undefined, no title-derived or case-folded value); each story named exports are read in file order as { name, args, override } rows beside an independent top-level export-name scan, the variant count is that list own length and never a typed number or the corpus total, a one-variant story answers one row and the three-variant story answers three, a default-export-only story is refused naming zero variants, and names, arg keys and values carrying markup, reserved words, quoted or computed spellings, non-ASCII code points or numeric-looking text are reported as the file carries them with no trim, case-fold, Unicode normalisation, HTML interpretation or numeric coercion (E10 proved as a named test: two calls answer deep-equal values, nothing moves in the input text or the answered objects, and a comparator naming the first differing field proves a reader that answered differently or mutated a result reddens naming the field); sixteen in-memory mutants over copies of the declaration and story texts — a removed story, an emptied, dropped or undefined-only args, a copy, neighbour or wrong-binding import, an invented selector or missing source, a dropped or added row, a reader that drops the last variant or invents one, a typed or corpus-total variant count, a title-derived and a case-folded arg value — each redden naming the component, its selector, the file and the variant or number it moved; the six readers are proved import-free and file-free and the last test proves every real file the suite read byte-identical by sha256; a reading the measured commit carries no file to edit',
});

// The reason for the one suite M078 T003 adds. It travels here, appended after the last line the
// M044 recording pins in this file, for the same reason every block above does: a row added above
// one of those pinned references would stale it by moving it. It is a reading of the suite's own
// diff — what the suite is, what it reads and what it refuses — rather than a name admitted to the
// list.
Object.assign(SUITE_DIFF_REASONS, {
  'scripts/ds-storybook-app.test.mjs':
    'wholly added at this head: M078 T003 authors the one Storybook application configuration pair and its single dependency pin (SC3, SC4; E11-E16) — it reads the committed texts of .storybook/main.ts, .storybook/preview.ts, package.json, package-lock.json, apps/angular-ai-devtools/project.json, apps/angular-ai-devtools/src/ds/ds-components.ts and the shipped tree file list synchronously as static text through readStorybookConfig, readTestChain, readDependencyPin and readDsInventory, installing nothing and starting no listener, port or watcher (E16 dismissed as concurrency, proved by its own source scan); SC3 enumerates the test script and every npm run stage it calls plus the panel test target include **/*.spec.ts and exclude **/*.node.test.ts, prints the eight stages and six globs examined, refuses any test-storybook, storybook test, @storybook/addon-vitest or @storybook/test-runner stage and applies every chain glob to the tree proving 268 non-story files matched and zero .stories.* files, with mutants appending a test-storybook stage, a storybook test stage, an @storybook/addon-vitest stage and an @storybook/test-runner stage and planting a *.spec.ts story file under the panel app and under src, each reddening naming the stage, glob and file it added; SC4 reads the one story glob ../apps/angular-ai-devtools/src/ds/*.stories.ts from .storybook/main.ts and requires it to resolve from .storybook to exactly the five DS story files the declaration names and no others, reads the one stylesheet ../apps/angular-ai-devtools/src/styles.css resolving to apps/angular-ai-devtools/src/styles.css, requires @storybook/angular at 11.0.6 identically in package.json and package-lock.json devDependencies with the locked node_modules entry at 11.0.6 and no fabricated resolved or integrity hash, refuses a second .storybook path or second story glob list anywhere in the tree and proves build-extension and npm test name neither .storybook nor .stories, with mutants emptying the story list, aiming the glob at a directory holding no stories, removing the configuration, adding a second glob over panel showcase stories, naming an unshipped or second stylesheet, editing one pin manifest without the other, removing the locked entry and naming .storybook in build-extension, each reddening naming the glob, file, stylesheet, manifest pair, stage or value it moved; the last test proves every real file read byte-identical by sha256; no product source, dependency, panel surface, route, story file or extension file is changed and no earlier assertion is weakened',
});

// The reason for the one suite M078 T004 adds. It travels here, appended after the last line the
// M044 recording pins in this file, for the same reason every block above does: a row added above
// one of those pinned references would stale it by moving it. It is a reading of the suite's own
// diff — what the suite is, what it reads and what it refuses — rather than a name admitted to the
// list.
Object.assign(SUITE_DIFF_REASONS, {
  'scripts/ds-panel-unchanged.test.mjs':
    'wholly added at this head: M078 T004 proves the panel a person opens is unchanged (SC5; E17, E18) — it reads the committed texts of apps/angular-ai-devtools/src/app/app.routes.ts, scripts/panel-bundle-budget.test.mjs, apps/angular-ai-devtools/src/main.ts, apps/angular-ai-devtools/src/app/app.ts, apps/angular-ai-devtools/src/app/app.html and research/raw/m078-ds-story-inputs.json synchronously as static text and hands the panel texts to the pure reader readPanelPins of scripts/ds-story-readers.mjs, building nothing, starting no browser, Storybook server or DevTools-panel drive and writing no file; surfaces and routes: the PANEL_SURFACES names in order and the written path: literals in order parsed from the route table are asserted 40 surfaces and 10 written routes with both counts reported in the diagnostic, the record measured counts held to the same tree reading, and mutants adding one surface name or one written path: literal redden naming the count they read against 40 or 10 (E17); budget: EXPECTED_INITIAL_BUDGET 520kb warning and 1mb error, PRE_MILESTONE_INITIAL_KB 535.44 kB and MILESTONE_BUDGET_MOVE naming M077 with costKb 68.41 kB to the 603.85 kB ceiling read from the budget suite own constants and reported in the diagnostic, with mutants moving costKb by 0.01 kB, moving the baseline by 0.01 kB and widening maximumWarning to 600kb or maximumError to 2mb each reddening naming the byte, ceiling or budget they moved; components: the five design-system declarations (shell, answer block, confirm dialog, toast outlet, tooltip directive) and the eight pin suites (harness, token and copy/surface suites beside the five component specs) hash to the thirteen sha256 values the record recorded, each reading reported, and mutants changing a rendered value in the shell declaration and editing one assertion line of the shell pin suite each redden naming the file, its current sha256 and the recorded baseline (E18); entry: main.ts, app.ts and app.html name no .stories import or reference, app.html mounts <app-panel-shell></app-panel-shell> once and main.ts boots app.ts through bootstrapApplication, with mutants adding a story import to main.ts and to app.ts each reddening naming the file and the import line it added; an empty or comment-only search space is refused by name, the reader answers deep-equal on a second call without moving its inputs, the census row is checked present once in a SUITE_DIFF_REASONS block, and the last test proves every real file the suite read byte-identical by sha256 with the suite writing no file and no panel source, route, budget constant, pin suite or record changed',
});

// The reason for the one suite M078 T005 adds. It travels here, appended after the last line the
// M044 recording pins in this file, for the same reason every block above does: a row added above
// one of those pinned references would stale it by moving it. It is a reading of the suite's own
// diff — what the suite is, what it reads and what it refuses — rather than a name admitted to the
// list.
Object.assign(SUITE_DIFF_REASONS, {
  'scripts/ds-story-mutants.test.mjs':
    'wholly added at this head: scripts/ds-story-mutants.test.mjs is M078 T005, the suite of mutants that prove each criterion check bites (SC1-SC5; E1-E18, N1-N10) — it imports the six pure readers of scripts/ds-story-readers.mjs and reads the committed declaration apps/angular-ai-devtools/src/ds/ds-components.ts, the five design-system .stories.ts files and their sources, .storybook/main.ts, .storybook/preview.ts, package.json, package-lock.json, apps/angular-ai-devtools/project.json, apps/angular-ai-devtools/src/app/app.routes.ts, scripts/panel-bundle-budget.test.mjs, apps/angular-ai-devtools/src/main.ts, apps/angular-ai-devtools/src/app/app.ts, apps/angular-ai-devtools/src/app/app.html and research/raw/m078-ds-story-inputs.json synchronously as static text through readDsInventory, readStory, readStorybookConfig, readTestChain, readDependencyPin and readPanelPins, building nothing, starting no Storybook server or panel drive and changing no product source, story, configuration, manifest or record; the untouched files pass first before any mutant runs; SC1 mutants act on in-memory copies of the declaration and stories and redden naming the component, selector and file they came from — a removed row, an added sixth row, a zero-row declaration, an absent story file in the tree list, an emptied, dropped or undefined-only args object, a story pointed at a neighbouring component with the similar selector app-answer against app-answer-block, an import re-exported through another file and a component copy declared inside the story; SC2 mutants redden naming the file and the variant, number or value they dropped, invented, hardcoded or coerced — a dropped last variant, a default-export-only story refused naming zero variants, an invented variant, two merged variants, a hardcoded count including the typed 1 and the corpus total of five, an override replacing rather than sitting beside the meta args and trimmed, case-folded, Unicode-normalised, HTML-interpreted or number-coerced names, keys or values; SC3 mutants act on in-memory copies of package.json and project.json through readTestChain and the chain globs and redden naming the stage or glob they added — a test-storybook stage, a storybook test call, an @storybook/addon-vitest stage, an @storybook/test-runner stage and a *.spec.ts story file planted under the panel app and under src; SC4 mutants act on in-memory copies of the configuration texts and the two manifests through readStorybookConfig and readDependencyPin and redden naming the glob, path or file pair they changed — an empty story list, a story glob at a directory holding no stories, a missing configuration refused naming the missing path including from a throwaway copy, a second glob covering panel surface showcase stories, a stylesheet the design system does not ship and one pin manifest edited without the other; SC5 mutants act on in-memory copies of the route table, budget constants, the shell declaration, the shell pin suite and the panel entry through readPanelPins and the baseline hashes and redden naming the value, count, byte, ceiling or import they moved — a surface added to PANEL_SURFACES against 40, a written path: literal added against 10, a rendered value changed in the shell declaration and an assertion line changed in the shell pin suite each naming the file, its current sha256 and the recorded baseline, costKb grown from 68.41 to 68.51 against the 603.85 ceiling and a .stories import added to the panel entry; every empty, comment-only or missing search space is refused by name rather than passed over nothing, the readers answer deep-equal on a second call and the suite own mutants write nothing into the inputs they are handed (E10, N10), no mutant writes a .stories. file into the tree, every throwaway copy lives under the OS temp directory and is removed in finally, the suite holds its own SUITE_DIFF_REASONS row present once appended after the previous block so no cited line above moves, and its last test proves every real file it read byte-identical by sha256; no earlier assertion is weakened',
});

// The reason for the one suite M078 T006 adds. It travels here, appended after the last line the
// M044 recording pins in this file, for the same reason every block above does: a row added above
// one of those pinned references would stale it by moving it. It is a reading of the suite's own
// diff — what the suite is, what it reads and what it refuses — rather than a name admitted to the
// list.
Object.assign(SUITE_DIFF_REASONS, {
  'scripts/m078-verdict-claims.test.mjs':
    'wholly added at this head: M078 T006 is the milestone verdict-claims census — one claim per criterion the intent declares (SC1-SC5), each quoting the criterion character for character with the number of characters quoted and ruling not-required with a reason answering the charter portal clause by name, and one edge claim per edge E1-E18 of the intent own five-column table carrying edge, criterion, category, disposition and detail verbatim (the dismissed concurrency edge E16 included, its disposition cell as written), its suite read through planEdgeMapping from scripts/verdict-claims-intent.mjs over the plan ## Held-out checks two-row table (E5, E10) and sixteen bullets (E1-E4, E6-E9, E11-E18) and its test title declared in this checkout; every criterion citation is opened on every run and held to the line that declares the test it names, every edge citation is re-opened and held to the text it quotes, and the four cited suites are pinned to their declaration counts at this head (14 ds-story-variants tests, 12 ds-storybook-app tests, 10 ds-panel-unchanged tests, 22 ds-story-mutants tests) so an emptied suite reddens instead of passing vacuously; the plan two tables agree on every edge at this head and the record states evidence.plan.disagreements as the empty list, pinned by the census and held by scripts/navigation-blocking.test.mjs; the milestone is derived from the branch the state file binds, standing down as one skipped suite on a branch that binds another while the armed run refuses there; the mutants are a reworded quote, a citation one line off, a claim naming a test its suite does not declare, a claim dropping the suite its edge maps to, and a held-out row deleted from a scratch plan, each reddening naming the claim, field or edge that moved; M078_CAPTURE=1 re-derives research/raw/m078-verdict-claims.json only when a value moved, a second armed run moves no byte and the default run asserts the record is exactly what this head derives and that its own bytes did not move, with capture.head and capture.capturedAt held to the record so a later task does not re-capture it; the claim-list enumerators scripts/tutor-answer.test.mjs and scripts/tutor-signals-shapes.test.mjs gain M078 rows; no product source, dependency or panel file is touched and no earlier assertion is weakened',
});

// The reason for the one suite M079 T001 adds. It travels here, appended after the last line the
// M044 recording pins in this file, for the same reason every block above does: a row added above
// one of those pinned references would stale it by moving it. It is a reading of the suite's own
// diff — what the suite is, what it reads and what it refuses — rather than a name admitted to the
// list.
Object.assign(SUITE_DIFF_REASONS, {
  'scripts/capability-guidance-inputs.test.mjs':
    'wholly added at this head: M079 T001 measures the panel prompt capability, the seven surfaces and the pins this milestone touches and publishes research/raw/m079-capability-guidance-inputs.json behind its own armed flag M079_CAPTURE=1, reading it back unarmed — every measured value is re-derived from the committed tree at capture.head through git show rather than from the working tree, so a later task that edits a surface, the budget or the recordings manifest moves nothing in this baseline; the service readings carry the globalThis.LanguageModel read at extension-prompt.service.ts:39 inside the languageModel function at :38, the status signal :44 idle and availability signal :45 unknown, the no LanguageModel answer :59, the avail || unknown empty answer :65, the available branch :66, the four browser availability words available/downloadable/downloading/unavailable read from extension-prompt.service.spec.ts and the session path create :107, prompt :108 and destroy :118; the seven surfaces carry their call site and absent-capability behaviour with file and line read through readSurfaceWiring — error-explainer :69 silent return at :67-68, n3-di-doctor :106 silent return at :104-105, n1-update-cause :243 and :255 with Prompt API: {{ prompt.availability() }} at :55-58, n2-signal-provenance :289 with the same availability word at :90-93, interop :372 through interop.service.ts with unavailable: signal graph destroyed at interop.component.ts:21-24 and the unavailable setter at interop.service.ts:367-371, stale-view :91 through stale-view.service.ts with the same render at stale-view.component.ts:18-21 and the setter at stale-view.service.ts:86-90, and story-explain :180 with no-language-model at :174-178; the held-out pins carry the sha256 of tests/held-out/fixture-explainers-unchanged.test.mjs beside the four pinned explainer sources parsed from its PINS table at :79-88 with the questions note at :589; the measured pins carry the 40 PANEL_SURFACES names and 10 written path literals and 50 ordered paths parsed from app.routes.ts, the 40 LOADERS keys parsed from panel-demo.ts, 204 digest rows parsed from extension/copy-digest.json, the copy record 31 surfaces and 213 sentences parsed from research/raw/m048-surface-copy.json beside the M061 counts block 40/40/50/204/31/213 parsed from research/raw/m061-surface.json, EXPECTED_INITIAL_BUDGET 520kb and 1mb, PRE_MILESTONE_INITIAL_KB 535.44 and MILESTONE_BUDGET_MOVE M077 at 68.41 kB to the 603.85 kB ceiling parsed from scripts/panel-bundle-budget.test.mjs own constants, the five test-chain stages and six globs parsed from package.json and held-out-corpus.mjs own segments beside the panel test target include **/*.spec.ts and exclude **/*.node.test.ts parsed from project.json, and the 38 recordings rows beside this record own row; the cited sources are frozen provenance at capture.head read from the committed plan and intent at capture.head — the Chrome page and the Edge page, status 200, last updated 2026-11-23, captured 2026-12-16, with the four availability answers, the edge://flags enable steps, edge://on-device-internals, On-device AI under Settings > Copilot and AI and the first-use download statements — and a source whose evidence is absent is recorded absent with no statement guessed; the six shared pure readers of scripts/capability-guidance-readers.mjs (readCapabilityService, readSurfaceWiring, readGuide, readGuidanceRender, readPanelCounts and readBudgetPins) read no file of their own, write nothing into their inputs, answer deep-equal on a second call, refuse an empty or comment-only search space by name and mask comments and string, template and regular-expression literals when locating declarations so a quotation is a citation rather than a second copy; a default run asserts the committed record is exactly the derivation and that its own bytes did not move, the armed writer writes only when a value moved and refuses a candidate that is not the fixed point of its own default derivation so a second armed run moves no byte, and the mutants — a changed selector, service reading, surface reading, held-out pin hash, measured count, budget constant, test-chain stage or glob, panel test target glob, recordings row, sources absence or statement — each redden naming the field, surface, source and both values; every real file the suite read is proved byte-identical by sha256 at the end, the manifest row is landed in scripts/recordings.json beside the existing rows with none dropped and this row is appended after the last block here; no product source, dependency, panel file or other record is touched and no earlier assertion is weakened',
});

// The reason for the one suite M079 T002 adds. It travels here, appended after the last line the
// M044 recording pins in this file, for the same reason every block above does: a row added above
// one of those pinned references would stale it by moving it. It is a reading of the suite's own
// diff — what the suite is, what it reads and what it refuses — rather than a name admitted to the
// list.
Object.assign(SUITE_DIFF_REASONS, {
  'scripts/prompt-capability.test.mjs':
    'wholly added at this head: M079 T002 is SC1\'s proof of the one pure prompt-capability state module src/panel/prompt-capability.ts, which turns a handed-in observation { globalPresent, availability, createRejected } into one word of the closed seven states in the order C3 lists them (no-prompt-api, prompt-api-unavailable, model-downloadable, model-downloading, advertised-but-failing, ready, capability-unreported), compares the availability answer as exact code points with no trim, case fold, normalisation or coercion so Available, " available", "available " and AVAILABLE are capability-unreported, answers capability-unreported and never ready for an empty, unknown, non-string, missing or thrown answer and for a missing, null or non-object observation, answers no-prompt-api where globalPresent is false and capability-unreported where globalPresent is not true, and answers advertised-but-failing for available with a rejected create() — whether true, an Error or a string — beside ready for available with no observed failure; the suite evaluates the committed module from its own text under node type stripping and imports it from a data URL so every mutant is an in-memory copy and the tree is never written, reads its source text as the purity scan\'s subject with comments and string literals blanked so a quotation is not a read and refuses an empty, missing or comment-only search space by name; it pins one test per state at its boundary (E1), the empty and failing observations (E2), the encoding near-misses (E3), one word of the closed seven and no eighth with ready earned by exactly the one available-without-failure observation over an exhaustive grid and only the seven state words, four availability words and the one typeof tag as literals (E4), and the held-out E5 edge as a named test proving two calls answer deep-equal state words, a frozen observation is accepted untouched and a write-throwing observation guard is never touched, and the module runs in a throw-on-touch host context whose traps for DOM, page globals, navigator, URL, clock, network and second-record names bite and whose answers equal the bare realm; every named mutant — a state mapped to another, an unreported or empty answer treated as ready, a trimmed or case-folded availability word, an added global, page-element, navigator, URL, clock, network or second-record token, a guarded page and record read and a latched first answer — reddens naming the observation and the state or token it moved, and the last test proves both real files byte-identical by sha256',
});

// The reason for the one suite M079 T003 adds. It travels here, appended after the last line the
// M044 recording pins in this file, for the same reason every block above does: a row added above
// one of those pinned references would stale it by moving it. It is a reading of the suite's own
// diff — what the suite is, what it reads and what it refuses — rather than a name admitted to the
// list.
Object.assign(SUITE_DIFF_REASONS, {
  'scripts/prompt-capability-guide.test.mjs':
    'wholly added at this head: M079 T003 is SC2 proof of the cited Prompt API capability guide data file src/panel/prompt-capability-guide.ts and the guidance rendering component apps/angular-ai-devtools/src/app/prompt-capability-guidance.component.ts, holding held-out E6-E10 — it reads its own source, the guide, the component, src/panel/prompt-capability.ts, scripts/capability-guidance-readers.mjs and research/raw/m079-capability-guidance-inputs.json as static text, executes the guide and capability modules under node type stripping from data URLs so every mutant is an in-memory copy and the tree is never written, builds nothing, starts no browser, Storybook server or DevTools-panel drive, and reads the guide through the pure reader readGuide and the component through readGuidanceRender; GUIDE_STATES holds every capability state but ready in capability order and PROMPT_CAPABILITY_GUIDE carries a missing line and a non-empty row list for every guidance state with ready stated as the one zero-row state; GUIDE_SOURCES carries the two captured sources with url, status 200, captured 2026-12-16 and the exact statements — Chrome developer.chrome.com/docs/ai/prompt-api with 2 statements and Edge learn.microsoft.com/en-us/microsoft-edge/web-platform/prompt-api with 5 statements — each held to the T001 capture record; E6 every row carries its browser label, step, source URL and capture date, the URL and date resolve to a GUIDE_SOURCES entry whose statements state the printed internal page, flag name or download step (edge://flags, edge://on-device-internals, search Prompt API, select Enabled, On-device AI under Settings > Copilot and AI, the first-use download), and chrome://flags is refused because no capture states it; E7 no row or missing line names a page edit, application-code change, package install, schematic or file to create, and every row names the Prompt API or the on-device model and a browser-local step; E8 a guidance state with zero rows, a missing state key, ready counted as a guidance state or a zero-row guide reddens naming the state and the emptiness; E9 the guide rows stay in the guide own order each under its Chrome, Edge or browser-free label with both Chrome and Edge rows rendered in order, never sorted, merged or deduplicated, and no navigator, userAgent, Platform, DOM, address or host read exists in the guide or component with comments and literals masked so a quotation is a citation; E10 internal pages, flag names and step text are pinned as exact code points with no HTML escaping, trimming, case folding or link rewriting; the pure readers readGuide and readGuidanceRender answer deep-equal on a second call, write nothing into their answers, mask quoted declarations and refuse an empty or comment-only search space by name, and the readers module reads no file of its own; the named mutants — a page edit, application-code change, package install, schematic and file to create; an invented internal page, invented flag name and chrome://flags; rows reordered, merged and deduplicated; a dropped label, source URL and capture date; an uncaptured row URL and a changed captured statement; a trimmed, case-folded and HTML-escaped word; browser detection tokens added to the guide and component and a quotation in a comment or literal — each redden naming the row, string or state it changed, and the last test proves all six real files it read byte-identical by sha256; no product surface, route, dependency, manifest, story or record is changed and no earlier assertion is weakened',
});

// The reason for the one suite M079 T004 adds. It travels here, appended after the last line the
// M044 recording pins in this file, for the same reason every block above does: a row added above
// one of those pinned references would stale it by moving it. It is a reading of the suite's own
// diff — what the suite is, what it reads and what it refuses — rather than a name admitted to the
// list.
Object.assign(SUITE_DIFF_REASONS, {
  'scripts/prompt-capability-absent.test.mjs':
    'wholly added at this head: M079 T004 is SC3\'s committed-text proof of the capability read through the panel service and the guidance rendered in place of the call on all seven surfaces (E11-E15) — it reads the committed texts of the seven surfaces, the two services, apps/angular-ai-devtools/src/app/extension-prompt.service.ts, apps/angular-ai-devtools/src/app/prompt-capability-guidance.component.ts, src/panel/story-explain-view.ts and src/panel/prompt-capability.ts through the milestone\'s shared reader module scripts/capability-guidance-readers.mjs (SURFACE_FILES and AVAILABILITY_WORDS), applies every mutant to an in-memory copy so the tree is never written and proves every real file it read byte-identical by sha256; E11 each surface mounts app-prompt-capability-guidance with [state]="prompt.capability()" in the @else branch of a prompt.capability() === ready guard, offers data-testid="explain" and data-testid="ai-explain" only behind that guard, awaits this.prompt.readCapability() on its request path and returns when the capability is not ready before any explainFacts, explainVersion, explain, create or session call, and extension-prompt.service.ts declares the capability signal initialised to a non-ready word, computes ready only from capability() === ready, imports readPromptCapability, reads the panel-local globalThis.LanguageModel through languageModel() on every readCapability(), hands globalPresent, availability and createRejected in, and sets the same signal from checkAvailability() with no read at module load or construction; E12 no surface names Prompt API: <word> (built from the four availability words), prompt.availability(), availability-reason, signal graph destroyed or data-testid="unavailable", nor the silent return or the checkAvailability guard C2 measured, while story-explain keeps NO_LANGUAGE_MODEL and the pure view enumerates no-language-model beside the guidance; E13 no surface, the two services, the prompt service or the guidance component names navigator, userAgent, @angular/cdk/platform, a page global, a page element, a research/raw record path, readFile, inspectedWindow or chrome.devtools; E14 each of the seven surfaces keeps its own absence state (empty-state and EMPTY_STATE, no components recorded yet, the no-interop-findings empty-state, no stale-view findings, the selectedPath guard and the compare prompt, canRequest and its early return); E15 the guidance component and every surface carry no setTimeout, setInterval, queueMicrotask, requestAnimationFrame or new Promise, the guidance render is a synchronous computed over its state input with no await or Promise, and working() still refuses a second session; the named in-memory mutants — a model call planted before the readCapability() guard on every one of the seven surfaces, a page global read, a research/raw record read, a bare Prompt API: {{ prompt.availability() }} line, a signal graph destroyed word, a navigator.userAgent read and a @angular/cdk/platform import each planted in a surface, a surface with the guidance mount removed and story-explain dropping NO_LANGUAGE_MODEL, and a setTimeout added to the guidance render — each redden naming the surface and the call, answer, token or word it added; no product source, dependency, route, manifest or record is changed and no earlier assertion is weakened',
});

// The reason for the one suite M079 T005 adds. It travels here, appended after the last line the
// M044 recording pins in this file, for the same reason every block above does: a row added above
// one of those pinned references would stale it by moving it. It is a reading of the suite's own
// diff — what the suite is, what it reads and what it refuses — rather than a name admitted to the
// list.
Object.assign(SUITE_DIFF_REASONS, {
  'scripts/prompt-capability-ready.test.mjs':
    'wholly added at this head: M079 T005 is SC4\'s committed-text proof of the ready state, the explicit-click-only path, the unchanged questions and the live capability read on all seven surfaces (E16, E17, E18) — it reads the committed texts of the seven surfaces, the two services, apps/angular-ai-devtools/src/app/extension-prompt.service.ts and its spec, apps/angular-ai-devtools/src/app/prompt-capability-guidance.component.ts, src/panel/prompt-capability-guide.ts and src/panel/prompt-capability.ts through the milestone\'s shared reader module scripts/capability-guidance-readers.mjs (SURFACE_FILES, readGuide and readGuidanceRender), applies every mutant to an in-memory copy so the tree is never written and proves every real file it read byte-identical by sha256; E16 each surface mounts app-prompt-capability-guidance with [state]="prompt.capability()" only in the @else of its prompt.capability() === ready guard, renders data-testid="explain" and data-testid="ai-explain" only inside the ready branch, embeds no guide word, label, row or URL, and the guidance component renders nothing at all for ready because GUIDE_STATES carries the six guidance states with no ready, PROMPT_CAPABILITY_GUIDE carries no ready entry, its computed returns null for ready, and its selector, class, state input and seven guidance test ids are read through readGuidanceRender; E18 no model call (explainFacts, explainVersion, explainWithFacts, explainChain, explainFactList, explain, create or a session call) is reachable on load, render or route entry — every model call in a component stands in a method bound to an explicit (click) handler, a service call stands in its explain method reached from a click-bound component method, no lifecycle hook or module-load call exists — and each surface\'s question-building source is pinned today (buildErrorExplainFacts(err, digest), shapeInteropFactList and the sourceId/sourceLabel/producers/consumers/limitation fact array, walkChain({ check, cycle }) with this.prompt.explain(c) and the version question, this.service.buildFacts(prov, ap), buildDiExplainFacts(p), shapeStaleViewFactList and the field/component/pattern fact array, and explainFactsOf with the story fact lines); E17 extension-prompt.service.ts imports readPromptCapability, declares the capability signal initialised to a non-ready word, computes ready from capability() === ready, declares readCapability() as Promise<PromptCapabilityState>, observes the panel-local globalThis.LanguageModel through languageModel(), hands globalPresent, availability and createRejected through readPromptCapability and sets capability unconditionally with no latch field and no guard, sets the same signal from checkAvailability(), calls nothing at module load and has no constructor, the spec states the four availability words, and each surface calls readCapability() only inside a click-reached request method or its service explain method, stores no readCapability answer in a field, writes no capability signal and names no latch; the named in-memory mutants — guidance rendered beside the affordance on every one of the seven surfaces, a model call planted without the explicit click on every surface, a changed question token on every surface, a service keeping a latched model-downloadable answer, a service reading the capability at module load and a surface reading readCapability() once at class construction on every surface — each redden naming the surface and the guidance, affordance, call, changed token, latch or latched word it added; no product source, dependency, route, manifest or record is changed and no earlier assertion is weakened',
});

// The reason for the one suite M079 T006 adds. It travels here, appended after the last line the
// M044 recording pins in this file, for the same reason every block above does: a row added above
// one of those pinned references would stale it by moving it. It is a reading of the suite's own
// diff — what the suite is, what it reads and what it refuses — rather than a name admitted to the
// list.
Object.assign(SUITE_DIFF_REASONS, {
  'scripts/prompt-capability-unchanged.test.mjs':
    'wholly added at this head: M079 T006 holds SC5 with E19, E20 and E21 over committed text, building nothing, starting no browser, Storybook server or DevTools-panel drive and writing no file — it reads the committed texts of apps/angular-ai-devtools/src/app/app.routes.ts, apps/angular-ai-devtools/src/app/panel-demo.ts, extension/copy-digest.json, research/raw/m048-surface-copy.json, research/raw/m061-surface.json, scripts/panel-bundle-budget.test.mjs, src/panel/prompt-capability.ts, src/panel/prompt-capability-guide.ts, apps/angular-ai-devtools/src/app/prompt-capability-guidance.component.ts, tests/held-out/fixture-explainers-unchanged.test.mjs, extension/manifest.json, extension/background.js, extension/relay.js, the extension runtime files, apps/angular-ai-devtools-extension-e2e/src/devtools-limit.ts, scripts/gate-integrity.test.mjs and the M079 suites synchronously as static text and hands the five count texts and the budget text to the shared pure readers readPanelCounts and readBudgetPins of scripts/capability-guidance-readers.mjs; E19 the panel counts derived through readPanelCounts are 40 PANEL_SURFACES names, 10 written path literals, 40 LOADERS keys, 50 ordered paths, 204 digest rows and the copy record 31 surfaces and 213 compared sentences with the M061 counts block agreeing on every count, the guidance pure module, guide data and rendering component sit outside the panel-*.ts copy-surface glob with neither copy record nor the digest carrying a row for them, and mutants adding one surface name, one written path: literal, one loader key or one digest row and a guidance file renamed into the glob or named as a copy surface each redden naming the count, the file and the copy-record count it would move; E21 the budget pins EXPECTED_INITIAL_BUDGET 520kb/1mb and PRE_MILESTONE_INITIAL_KB 535.44 kB unchanged, MILESTONE_BUDGET_MOVE naming M079 with a 75.95 kB cumulative move (7.54 kB share beside the M077 68.41 kB move) to the 611.39 kB ceiling, the reason stating the measured 611,386 B (611.39 kB) inside the 611,390 B ceiling with 4 B of slack, and mutants growing the measured total one byte past the declared ceiling to 611,391 B, widening maximumWarning to 600kb and growing costKb to 76.95 each reddening naming the byte, the ceiling or the budget it moved; E20 the four held-out pins still hash the four explainer sources and the four pinned questions N1_QUESTION, N2_QUESTION, N3_QUESTION and ERROR_QUESTION are unchanged with the pin suite own live-pin mutants still declared, a mutant changing any one of the four questions reddening naming the question and the entry it changed; M075-M078 extension reading is untouched — the manifest top-level entries and three content_scripts declarations, extension/background.js RELAYED_TYPES and the twelve quoted message types in background.js and relay.js are exactly the shipped reading and no extension runtime file carries edge://, chrome://, On-device AI, LanguageModel, navigator.userAgent or a prompt capability identifier — with mutants adding a step string to extension/story-explain.js, a content script to the manifest, a manifest entry and a message type each reddening naming the file and the token it added; no M079 suite test title claims the DevTools panel was driven or a real model answered, no M079 suite carries a Playwright import or page drive and apps/angular-ai-devtools-extension-e2e/src/devtools-limit.ts states the limit, with a mutant test title claiming the DevTools panel was driven reddening naming the title; the readers answer deep-equal on a second call without moving their inputs, the census row is checked present once in a SUITE_DIFF_REASONS block, and the last test proves every real file the suite read byte-identical by sha256; no product source, dependency, route, manifest or record is changed and no earlier assertion is weakened',
});

// The reason for the one suite M079 T007 adds. It travels here, appended after the last line the
// M044 recording pins in this file, for the same reason every block above does: a row added above
// one of those pinned references would stale it by moving it. It is a reading of the suite's own
// diff — what the suite is, what it reads and what it refuses — rather than a name admitted to the
// list.
Object.assign(SUITE_DIFF_REASONS, {
  'scripts/m079-verdict-claims.test.mjs':
    'wholly added at this head: M079 T007 is the milestone verdict-claims census — one claim per criterion the intent declares (SC1-SC5), each quoting the criterion character for character with the number of characters quoted and ruling not-required with a reason answering the charter portal clause by name, and one edge claim per edge E1-E21 of the intent own five-column table carrying edge, criterion, category, disposition and detail verbatim (the dismissed concurrency edge E15 included, its disposition cell as written), its suite read through planEdgeMapping from scripts/verdict-claims-intent.mjs over the plan ## Held-out checks two-row table (E5, E17) and nineteen bullets (E1-E4, E6-E16, E18-E21) and its test title declared in this checkout; every criterion citation is opened on every run and held to the line that declares the test it names, every edge citation is re-opened and held to the text it quotes, and the seven cited suites are pinned to their declaration counts at this head (27 prompt-capability tests, 18 prompt-capability-guide tests, 13 prompt-capability-absent tests, 14 prompt-capability-absent spec tests, 13 prompt-capability-ready tests, 8 prompt-capability-ready spec tests, 15 prompt-capability-unchanged tests) so an emptied suite reddens instead of passing vacuously; the plan two tables agree on every edge at this head and the record states evidence.plan.disagreements as the empty list, pinned by the census and held by scripts/navigation-blocking.test.mjs; the milestone is derived from the branch the state file binds, standing down as one skipped suite on a branch that binds another while the armed run refuses there; the mutants are a reworded quote, a citation one line off, a claim naming a test its suite does not declare, a claim dropping the suite its edge maps to, and a held-out row deleted from a scratch plan, each reddening naming the claim, field or edge that moved; M079_CAPTURE=1 re-derives research/raw/m079-verdict-claims.json only when a value moved, a second armed run moves no byte and the default run asserts the record is exactly what this head derives and that its own bytes did not move, with capture.head and capture.capturedAt held to the record so a later task does not re-capture it; a reading the measured commit carries no file to edit',
});

// The reason for the one spec M079 T004 edits. It travels here, appended after the last line the
// M044 recording pins in this file, for the same reason every block above does: a row added above
// one of those pinned references would stale it by moving it. It is a reading of the suite's own
// diff — what the suite is, what it reads and what it refuses — rather than a name admitted to the
// list.
Object.assign(SUITE_DIFF_REASONS, {
  'apps/angular-ai-devtools/src/app/extension-prompt.service.spec.ts':
    'edited at this head: M079 T004 added three assertion blocks over the panel capability signal — 58 lines added and none removed, the eleven earlier tests untouched: readCapability() reads globalThis.LanguageModel afresh on every call through the pure readPromptCapability and maps no-prompt-api, prompt-api-unavailable, model-downloadable, model-downloading and ready, with Available capability-unreported and ready() true only while capability() === ready; checkAvailability() sets the same capability signal and reports ready only while it is ready; and available with a rejected create() reports advertised-but-failing with ready() false and a fresh readCapability() answering advertised-but-failing',
});

// The reason for the one spec M079 T004 adds. It travels here, appended after the last line the
// M044 recording pins in this file, for the same reason every block above does: a row added above
// one of those pinned references would stale it by moving it. It is a reading of the suite's own
// diff — what the suite is, what it reads and what it refuses — rather than a name admitted to the
// list.
Object.assign(SUITE_DIFF_REASONS, {
  'apps/angular-ai-devtools/src/app/prompt-capability-absent.spec.ts':
    'wholly added at this head: M079 T004 mounts all seven prompt surfaces with ExtensionPromptService substituted by a signal-backed stand-in to prove the absent-capability boundary (SC3; E11-E15) — each surface renders app-prompt-capability-guidance with [state]="prompt.capability()" in the @else of its prompt.capability() === ready guard, offers data-testid="explain" and data-testid="ai-explain" only behind that guard, awaits readCapability() and returns before any explainFacts, explainVersion, explain, create or session call when not ready (E11); the four behaviours C2 measured are replaced — no bare Prompt API availability word, availability-reason, signal graph destroyed, unavailable test id or silent return survives while story-explain keeps NO_LANGUAGE_MODEL verbatim beside the guidance and the pure view enumerates no-language-model (E12); the observation is the panel service own read of globalThis.LanguageModel and never a page global, navigator.userAgent, CDK platform, URL or record (E13); a surface in its own absence state offers no request and invents no answer (E14); a state change moves every surface between guidance and its affordance synchronously with no timer, queue, promise or automatic path and working() still refuses a second session (E15); source pins and in-memory mutants that name a cause, page global, record, reader token or bare availability line, call the model before the guard, or render an answer when no call was made each redden naming the surface and token they moved; nothing drives the DevTools panel, opens a browser profile or claims a real model answered',
});

// The reason for the one spec M079 T003 adds. It travels here, appended after the last line the
// M044 recording pins in this file, for the same reason every block above does: a row added above
// one of those pinned references would stale it by moving it. It is a reading of the suite's own
// diff — what the suite is, what it reads and what it refuses — rather than a name admitted to the
// list.
Object.assign(SUITE_DIFF_REASONS, {
  'apps/angular-ai-devtools/src/app/prompt-capability-guidance.component.spec.ts':
    'wholly added at this head: M079 T003 proves PromptCapabilityGuidanceComponent by rendering it through TestBed rather than reading its source (SC2, C7; E6-E10) — every guidance state renders its missing line and every row label, step, source and capture date verbatim in the guide own order under the seven test ids, ready renders nothing at all, and the internal pages, flag name and step text keep their exact code points with no HTML interpretation, trimming, case folding or link rewriting; the committed component text is scanned for browser detection, page or host reads, address reads, HTML interpretation, trimming or case folding, the four behaviours the panel-services guard counts, native title attributes and page protocol calls, with comments blanked so a citation in a comment is not a read, and its path is asserted outside the panel-*.ts copy-surface glob; in-memory template mutants rendering the guidance for ready, dropping a row label or source, and trimming and case-folding a rendered step each redden naming the state, row and field they moved',
});

// The reason for the one spec M079 T005 adds. It travels here, appended after the last line the
// M044 recording pins in this file, for the same reason every block above does: a row added above
// one of those pinned references would stale it by moving it. It is a reading of the suite's own
// diff — what the suite is, what it reads and what it refuses — rather than a name admitted to the
// list.
Object.assign(SUITE_DIFF_REASONS, {
  'apps/angular-ai-devtools/src/app/prompt-capability-ready.spec.ts':
    'wholly added at this head: M079 T005 mounts all seven prompt surfaces with ExtensionPromptService substituted by a signal-backed stand-in to prove the ready-capability boundary (SC4; E16, E17, E18) — with ready none of the seven renders a guidance test id, word, label, row or URL while each renders its existing data-testid="explain" affordance and makes no call on mount or render, the explicit data-testid="explain" click is the one call site and each surface sends the same fact list and question it sends today, and with ready and no answer yet neither guidance nor invented text renders (E16, E18); the held-out E17 test moves a substituted observation model-downloadable then ready and ready then prompt-api-unavailable on the same mounted fixture with no reload and no restart while a mutant latching the first capability answer reddens naming the latched word and the state it answered; source pins and in-memory mutants rendering the guidance beside the affordance or latching the first capability answer each redden naming both on every surface or the latched word; nothing drives the DevTools panel, opens a browser profile or claims a real model answered',
});

// The reason for the one suite M080 T001 adds. It travels here, appended after the last line the
// M044 recording pins in this file, for the same reason every block above does: a row added above
// one of those pinned references would stale it by moving it. It is a reading of the suite's own
// diff — what the suite is, what it reads and what it refuses — rather than a name admitted to the
// list.
Object.assign(SUITE_DIFF_REASONS, {
  'scripts/showcase-stories-inputs.test.mjs':
    'wholly added at this head: M080 T001 measures what the showcase-stories milestone hosts and publishes research/raw/m080-showcase-stories-inputs.json behind its own armed flag M080_CAPTURE=1, reading it back unarmed — every value is re-read from the tree at the record own capture.head through git show rather than from the working tree, so a later task that lands the stories, the configuration or a recordings row moves nothing in the baseline, and the one working-tree reading is the absence of node_modules/@storybook because node_modules is not committed; the eight pure readers of scripts/showcase-stories-readers.mjs are the one text-reading module every later suite imports — maskStringLiterals, readStorybookConfig, readDsInventory, readStory, readTestChain, readPanelPins, readSurfaceSpec and readRecordedFacts — each synchronous over the texts it is handed, importing no file-system module and reading no DOM, page global, URL, clock or network, answering deep-equal on a second call without moving its inputs, refusing an empty or comment-only search space by name and locating declarations in masked code so a quotation in a comment or a string literal is a citation; the record carries the Storybook configuration pair (.storybook/main.ts 6 lines and 355 bytes with its one design-system story glob and no framework and no addons, .storybook/preview.ts 5 lines and 249 bytes, the one stylesheet the pair names), the @storybook/angular 11.0.6 pin in package.json:42 and package-lock.json:34 beside the locked entry at 8904-8907 and the absence of node_modules/@storybook, DS_COMPONENTS five rows beside the five design-system story files with their byte lengths and sha256, the six explainer surfaces of apps/angular-ai-devtools/src/app/explainer-answer-record.spec.ts with surface, component class, selector, source sha256, route and the recorded fact each own drive reaches, the recorded facts themselves (the answer, cycle, diPath, the captured NG0100 error, the node-1 graph and the cart/total finding) beside the FACTS keys of panel-demo.ts naming none of the six and the M070 mirror, the panel pins 40/40/10/50/204/31/213 with the budget constants 520kb and 1mb, 535.44 kB and the M079 move of 75.95 kB at its 611.39 kB ceiling, the tsconfig.check.json and tsconfig.app.json include and exclude lists, the panel test target include and exclude, the test chain five stages and six globs with zero story glob matches, the M078 pins EXPECTED_STORY_GLOB and EXPECTED_STORIES 5 and EXPECTED_ROWS 5, the recordings rows beside this record own row and the record names and arms of the eight records this milestone stales; every numeric byte total the record carries is stated in prose with the word bytes so scripts/recording-consistency.test.mjs reads the prose against the same record; the unarmed run derives every invariant field and asserts the record is exactly that derivation while refusing a missing record by name, M080_CAPTURE=1 re-derives and writes only a moved value so a second armed run moves no byte, and the in-memory mutants — a changed selector, a moved Storybook line, byte or sha256 reading, a moved pin line or locked entry, a moved story hash, a changed surface fact, a moved recorded fact, any moved count, constant, glob, stage, pin or stale-record arm — each redden naming the field and both values; nothing installs a package, starts a Storybook server, drives the DevTools panel or touches a product source',
});

// The reason for the one suite M080 T002 adds. It travels here, appended after the last line the
// M044 recording pins in this file, for the same reason every block above does: a row added above
// one of those pinned references would stale it by moving it. It is a reading of the suite's own
// diff — what the suite is, what it reads and what it refuses — rather than a name admitted to the
// list.
Object.assign(SUITE_DIFF_REASONS, {
  'scripts/showcase-inventory.test.mjs':
    'wholly added at this head: M080 T002 proves SC1 over committed text through the pure readers of scripts/showcase-stories-readers.mjs (maskStringLiterals, readStory, readSurfaceSpec and readRecordedFacts) with no file write, no build and no browser — it reads the one declaration apps/angular-ai-devtools/src/showcase/showcase-surfaces.ts and derives the six rows of SHOWCASE_SURFACES from it without spelling one, asserting exactly six rows and no seventh in the measured order of the six explainer surfaces of apps/angular-ai-devtools/src/app/explainer-answer-record.spec.ts:185-225, each row carrying its surface first and then component, selector, source and story in the interface order, with no second copy of the row list under apps/ or scripts/ and no panel file importing it, so the initial bundle moves no byte; it reads each row story file from the shipped tree, resolves the story one relative import to the row source path verbatim, holds the imported binding and the default export component to the row component class, re-reads the selector out of the shipped component source, holds the title to Panel Showcase/<surface> and holds the declared answer and the surface own recorded fact to the readings of readRecordedFacts and readSurfaceSpec, and refuses a story that carries a Storybook package, a play function, a stories key, a chrome member, a page global, a clipboard write, a dialog open, the tooltip directive or a class or component decorator of its own; surface names, component classes, selectors, source paths and story paths are reported and compared as exact code points with no trimming, case folding, Unicode normalisation, HTML interpretation or coercion; the held-out E5 test proves the suite spells no row itself, that a second copy of the row list reddens naming both files, that a declaration carrying zero rows reddens naming the emptiness, and that an empty or comment-only search space is refused by name; every mutant is applied to an in-memory copy so the tree is never written — a neighbouring component, a copy, a re-export, a component copy declared inside a story, an absent story file, a story naming no component, a seventh row added as story-explain, panel-demo or a material aria component, a row removed, a story or selector field emptied, a trimmed, case-folded, Unicode normalised, HTML interpreted or coerced value, a second row list, a moved answer, a Storybook import, a chrome member, a page global, a stories key and a play function — each reddening naming the surface, its selector and the file it moved, and the last test proves every real file the suite read byte-identical by sha256; nothing installs a package, writes a record or configuration, starts a Storybook server or touches a component, service or route',
});

// The reason for the one suite M080 T003 adds. It travels here, appended after the last line the
// M044 recording pins in this file, for the same reason every block above does: a row added above
// one of those pinned references would stale it by moving it. It is a reading of the suite own
// diff — what the suite is, what it reads and what it refuses — rather than a name admitted to the
// list.
Object.assign(SUITE_DIFF_REASONS, {
  'scripts/showcase-data.test.mjs':
    "wholly added at this head: M080 T003 is SC2's proof over committed text through the pure readers of scripts/showcase-stories-readers.mjs (maskStringLiterals, readStory, readRecordedFacts and readSurfaceSpec) with no file write, no build and no browser — it reads the one declaration apps/angular-ai-devtools/src/showcase/showcase-surfaces.ts, the six showcase story texts it enumerates, apps/angular-ai-devtools/src/app/explainer-answer-record.spec.ts, apps/angular-ai-devtools/src/app/app.routes.ts, apps/angular-ai-devtools/src/app/panel-demo.ts and research/raw/m070-answer-blocks.json as static text, derives each surface recorded fact from the surface suite own committed text (the ANSWER constant, the cycle() object, the diPath() object, the capturedErrors entry, the processGraph argument and the findings entry) and reads each showcase story declared data from its own args declaration, reporting the declared value value for value as exact code points with no trimming, case folding, Unicode normalisation, HTML interpretation or coercion; the per-surface boundary holds — the AppCounter cycle for n1-update-cause and n2-signal-provenance, the CartComponent DI path for n3-di-doctor, the captured NG0100 error for error-explainer, the node-1/toSignal.source graph for interop, the cart/total finding for stale-view and the answer The answer the record was taken with. on every surface — and a fact borrowed from another surface own suite, from panel-demo.ts FACTS (which carries no key for any of the six) or from a record holding markups rather than facts reddens naming the story and the surface whose fact it borrowed; a story with no declared data, an empty data object, a missing fact or a fact no surface suite records reddens naming the story and the missing fact, and a surface suite whose recorded fact cannot be found (the answer emptied, the cycle() or diPath() declaration removed, the recorded object emptied) is refused by name rather than compared against an empty string; a near-miss that only a trimmed, folded, Unicode-normalised, HTML-interpreted or coerced comparison would accept reddens naming the field and both values, and the exact comparator is proved to be what refuses it beside each loosened comparator that tolerates it; the held-out E10 test proves two readings of the declaration, the six story texts and the suite text answer deep-equal rows and facts in the same order and write nothing into the declaration, the story texts, the suite text or the row objects it is handed (the handed object is deep-frozen and snapshotted), while a mutant reader that reorders its answer on the second reading or mutates the row objects it is handed reddens naming the field and the second reading; every mutant is applied to an in-memory copy so the tree is never written, an empty or comment-only search space is refused by name by every reader and by the check, and the last test proves every real file the suite read byte-identical by sha256; no story, component, declaration, configuration, manifest or record is changed",
});

// The reason for the one suite M080 T004 adds. It travels here, appended after the last line the
// M044 recording pins in this file, for the same reason every block above does: a row added above
// one of those pinned references would stale it by moving it. It is a reading of the suite own
// diff — what the suite is, what it reads and what it refuses — rather than a name admitted to the
// list.
Object.assign(SUITE_DIFF_REASONS, {
  'scripts/showcase-test-chain.test.mjs':
    'wholly added at this head: M080 T004 proves SC3 over committed text through the pure readers of scripts/showcase-stories-readers.mjs (readTestChain, readStory and maskStringLiterals) with no file write, no build and no live Storybook surface, reading package.json, apps/angular-ai-devtools/project.json, scripts/held-out-corpus.mjs, .storybook/main.ts, .storybook/preview.ts, the one declaration apps/angular-ai-devtools/src/showcase/showcase-surfaces.ts and the six showcase story files the declaration names: it enumerates the test chain five stages and six globs (the four node --test globs, the test:skills glob and the held-out corpus glob derived through CORPUS_SEGMENTS and SUITE_SUFFIX) beside the panel test target include **/*.spec.ts and exclude **/*.node.test.ts over the panel source root, reports every stage and glob examined, applies all eight globs to all six showcase story file paths (48 applications, 0 matches) and reddens when a chain glob matches a story file naming the file and the glob, a showcase story named *.spec.ts under the panel app matching **/*.spec.ts and one under src matching src/**/*.spec.ts each reddening naming the file and the glob; it refuses a chain whose stage list or glob list cannot be read or that carries no readable test stage naming the missing text, refuses any test-storybook, storybook test, @storybook/addon-vitest or @storybook/test-runner stage, any test:stories script, any panel test target option or executor wiring a runner, any Storybook addon name in .storybook/main.ts or .storybook/preview.ts and any play function, interaction test or @storybook/* import in the six stories or the declaration, naming the stage, target option, script, file and token; E14 is recorded as static committed text read synchronously with no live surface, and the E14 test scans the suite own test titles, imports and live-surface needles so no title or assertion claims a live surface; every mutant is applied to an in-memory copy so the tree is never written — a test-storybook stage, a storybook test stage, an @storybook/addon-vitest stage, an @storybook/test-runner stage, a test:stories script and stage, a panel test target runner option and @storybook/test-runner executor, a **/*.stories.ts glob added to the panel include, a *.spec.ts showcase story under the panel app and under src, a play function, an interaction test, a Storybook import, an addon name in .storybook/main.ts, an empty or comment-only package.json, panel project, corpus runner, declaration, Storybook configuration or story file and a package.json with no test script, a test script with no stage, an undeclared stage, zero globs, a clean panel project, a project with no test target, a test target with no include and exclude lists and an empty include list — each reddening naming the stage, target option, script, file, glob, token or missing text, and the last test proves every one of the 14 real files the suite read byte-identical by sha256; no manifest, configuration, story, declaration or record is changed',
});

// The reason for the one suite M080 T005 adds. It travels here, appended after the last line the
// M044 recording pins in this file, for the same reason every block above does: a row added above
// one of those pinned references would stale it by moving it. It is a reading of the suite own
// diff — what the suite is, what it reads and what it refuses — rather than a name admitted to the
// list.
Object.assign(SUITE_DIFF_REASONS, {
  'scripts/showcase-storybook.test.mjs':
    "wholly added at this head: M080 T005 is SC4's proof over committed text through the pure readers of scripts/showcase-stories-readers.mjs (readStorybookConfig and readDsInventory) beside readShowcaseInventory and readDependencyPin of scripts/ds-story-readers.mjs and the git ls-files shipped tree file list, with no file write, no install and no live Storybook surface — it reads .storybook/main.ts, .storybook/preview.ts, package.json, package-lock.json, apps/angular-ai-devtools/src/ds/ds-components.ts and apps/angular-ai-devtools/src/showcase/showcase-surfaces.ts synchronously as static text and proves one .storybook directory holding the one configuration pair, one story glob list in .storybook/main.ts with exactly one glob ../apps/angular-ai-devtools/src/**/*.stories.ts and no framework and no addons, that glob resolved from .storybook over the shipped tree matching exactly eleven .stories.ts files — the five DS_COMPONENTS story files plus the six SHOWCASE_SURFACES story files and no other — .storybook/preview.ts naming only the design-system token stylesheet apps/angular-ai-devtools/src/styles.css, @storybook/angular pinned at 11.0.6 identically in the root devDependencies of package.json and the locked package-lock.json entry with no resolved or integrity hash, no node_modules/@storybook directory installed, and DS_COMPONENTS keeping exactly five rows with no showcase story carried as a design-system component row; its named in-memory mutants — a second glob or a second .storybook directory, a glob at a directory holding no stories, a glob whose match omits a showcase story or a DS story or includes a file outside the eleven, a framework or addon key, a stylesheet the design system does not ship, a second stylesheet, one pin manifest edited without the other, a sixth DS row naming a showcase story, a showcase story carried as a DS row, an installed Storybook package, an absent, empty or comment-only configuration or declaration, an empty tree list and a missing configuration path — each redden naming the glob, path, row or file pair it changed (E15, E16, E17), every empty or comment-only search space is refused by name, and the last test proves every real file the suite read byte-identical by sha256; nothing is installed, no Storybook server, manager page or preview iframe is started and no product source, manifest or record is changed",
});

// The reason for the one suite M080 T006 adds. It travels here, appended after the last line the
// M044 recording pins in this file, for the same reason every block above does: a row added above
// one of those pinned references would stale it by moving it. It is a reading of the suite own
// diff — what the suite is, what it reads and what it refuses — rather than a name admitted to the
// list.
Object.assign(SUITE_DIFF_REASONS, {
  'scripts/showcase-panel-unchanged.test.mjs':
    'wholly added at this head: M080 T006 is SC5 proof over committed text through the pure readers of scripts/showcase-stories-readers.mjs (readPanelPins, readSurfaceSpec, readRecordedFacts, readStory and maskStringLiterals) beside readShowcaseInventory of scripts/ds-story-readers.mjs and the read-only git ls-tree and git cat-file baseline the measurement record research/raw/m080-showcase-stories-inputs.json names at its capture.head, with no file write, no build, no install and no live surface — the suite spells no panel count and no baseline hash itself: it reads the 40 PANEL_SURFACES names, 10 written route literals, 40 LOADERS keys, 50 ordered paths, 204 digest rows and the copy record 31 surfaces and 213 compared sentences from the record and re-derives them from apps/angular-ai-devtools/src/app/app.routes.ts, apps/angular-ai-devtools/src/app/panel-demo.ts, extension/copy-digest.json, research/raw/m048-surface-copy.json and research/raw/m061-surface.json; it holds the budget constants EXPECTED_INITIAL_BUDGET 520kb/1mb, PRE_MILESTONE_INITIAL_KB 535.44 kB and MILESTONE_BUDGET_MOVE { milestone: M079, costKb: 75.95 } at the 611.39 kB ceiling with the measured total inside it; it proves every showcase story is a .stories.ts file under apps/angular-ai-devtools/src/showcase/ and never a panel-*.ts file in the copy-surface glob, imported or named by no panel entry (main.ts, app.ts, app.html and the route table), importing only its one shipped component and never a @storybook package, and type-checked because tsconfig.check.json includes src/**/*.ts and tsconfig.app.json excludes specs and tests and not stories while the panel test target charges no story; it proves no chrome.* member, page global, page read, content script, manifest entry or message type appears in any showcase story or the showcase declaration, hashes the six surface sources, the M079 prompt-capability files, the extension reading (3 content_scripts declarations, 10 manifest entries, 7 RELAYED_TYPES and 12 message types derived from extension/manifest.json, extension/background.js and extension/relay.js) and the tracked spikes/ng222-app files to the baseline, declares every M080 suite row in SUITE_DIFF_REASONS and every record this milestone writes or re-derives in scripts/recordings.json with its own armed writer, reads apps/angular-ai-devtools-extension-e2e/src/devtools-limit.ts and scans every M080 suite title for a drive claim; its named in-memory mutants — a surface name, a written route literal, a loader key, a digest row, a panel-*.ts story name, a story imported from main.ts or app.ts, a @storybook/angular import, a chrome member and a story excluded from type-check, a widened maximumWarning, a widened costKb and a measured total one byte past the ceiling, an added manifest entry, content script, RELAYED_TYPE and message type, a changed surface source, prompt-capability file, extension runtime file and fixture file, a hand-edited measurement record, a suite without its SUITE_DIFF_REASONS row, a record with no manifest row and a hand-edited declared record, and a title claiming a panel drive — each redden naming the count, byte, token, file, suite or record it moved (E18, E19, E20), every empty or comment-only search space is refused by name, two readings answer deep-equal and a determinism test proves the check writes nothing into its inputs, and the last test proves every real file the suite read byte-identical by sha256; nothing is installed, no browser, Storybook server, manager page or DevTools panel is driven and no product source, story, manifest, configuration or record is changed',
});

// The reason for the one suite M080 T007 adds. It travels here, appended after the last line the
// M044 recording pins in this file, for the same reason every block above does: a row added above
// one of those pinned references would stale it by moving it. It is a reading of the suite own
// diff — what the suite is, what it reads and what it refuses — rather than a name admitted to the
// list.
Object.assign(SUITE_DIFF_REASONS, {
  'scripts/m080-verdict-claims.test.mjs':
    'wholly added at this head: M080 T007 is the milestone verdict-claims census — one claim per criterion the intent declares (SC1-SC5), each quoting the criterion character for character with the number of characters quoted and ruling not-required with a reason answering the charter portal clause by name, and one edge claim per edge E1-E20 of the intent own five-column table carrying edge, criterion, category, disposition and detail verbatim (the dismissed concurrency edge E14 included, its disposition cell as written, beside the held-out edges E5 and E10), its suite read through planEdgeMapping from scripts/verdict-claims-intent.mjs over the plan ## Held-out checks two-row table (E5, E10) and eighteen bullets (E1-E4, E6-E9, E11-E20) and its test title declared in this checkout; every criterion citation is opened on every run and held to the line that declares the test it names, every edge citation is re-opened and held to the text it quotes, and the five cited suites are pinned to their declaration counts at this head (16 showcase-inventory tests, 11 showcase-data tests, 14 showcase-test-chain tests, 6 showcase-storybook tests, 14 showcase-panel-unchanged tests) so an emptied suite reddens instead of passing vacuously; the plan two tables agree on every edge at this head and the record states evidence.plan.disagreements as the empty list, pinned by the census and held by scripts/navigation-blocking.test.mjs; the milestone is derived from the branch the state file binds, standing down as one skipped suite on a branch that binds another while the armed run refuses there; the mutants are a reworded quote, a citation one line off, a claim naming a test its suite does not declare, a claim dropping the suite its edge maps to, and a held-out row deleted from a scratch plan, each reddening naming the claim, field or edge that moved; M080_CAPTURE=1 re-derives research/raw/m080-verdict-claims.json only when a value moved, a second armed run moves no byte and the default run asserts the record is exactly what this head derives and that its own bytes did not move, with capture.head and capture.capturedAt held to the record so a later task does not re-capture it; a reading the measured commit carries no file to edit',
});

// The reason for the one suite M081 T001 adds. It travels here, appended after the last line the
// M044 recording pins in this file, for the same reason every block above does: a row added above
// one of those pinned references would stale it by moving it. It is a reading of the suite own
// diff — what the suite is, what it reads and what it refuses — rather than a name admitted to the
// list.
Object.assign(SUITE_DIFF_REASONS, {
  'scripts/defer-payload-cost-inputs.test.mjs':
    'wholly added at this head: M081 T001 measures the defer-payload baseline over committed text through the pure readers of scripts/defer-payload-readers.mjs — the nine defer-block keys and six resource keys with their committed values and per-result counts, the panel counts 40/40/10/50/204/31/213, the 24 FACTS keys, the M061 counts and 18 surface rows, the four budget constants, the 42 recordings rows with the manifest bytes and the SUITE_DIFF_REASONS anchor and row count, the four pinned explainer hashes and two fixture tree hashes, the dependency snapshot and the devtools-limit.ts line pair — published at research/raw/m081-defer-payload-cost-inputs.json behind M081_CAPTURE=1 with a second armed run moving no byte; it reads no product source, installs nothing, starts no browser and edits no fixture',
});

// The reason for the one suite M081 T002 adds. It travels here, appended after the last line the
// M044 recording pins in this file, for the same reason every block above does: a row added above
// one of those pinned references would stale it by moving it. It is a reading of the suite own
// diff — what the suite is, what it reads and what it refuses — rather than a name admitted to the
// list.
Object.assign(SUITE_DIFF_REASONS, {
  'scripts/defer-payload-cost.test.mjs':
    'wholly added at this head: M081 T002 lands the pure defer-payload-cost join extension/defer-payload-cost.js and its armed record writer, proving SC1 over committed text and the committed record with modules evaluated in a bare node:vm context and every mutant applied to an in-memory copy so the tree is never written — the join publishes globalThis.angularAiDeferPayloadCost and globalThis.deferPayloadCost beside the published field lists DEFER_FIELDS (the nine defer-record fields), RESOURCE_FIELDS (the six resource-entry fields), PAIRING_FIELDS (observation, pairs, blockId, entryId, completed), STATES (answered, cannot-tell), REASONS (no-paired-entry, block-not-loaded, missing-or-non-numeric-size, shared-entry-or-block, record-unreadable) and LIMIT (observation-window-pairing-no-recorded-chunk-identity), reads only the record it is handed with no DOM, page global, chrome.* member, clock, URL, network, process or require read, writes nothing into its input and answers deep-equal on a second call; the armed writer M081_CAPTURE=1 derives research/raw/m081-defer-payload-record.json from the two committed observations read as text through scripts/defer-payload-readers.mjs (readDeferBlockShape and readResourceShape) at capture.head — the SSR block after.blocks["app-root"] type 0 under blockId ssr-fixture-b0 with its nine fields verbatim and no pair, the three committed ssr-transfer.json results resource entries (0 + 1 + 1 = 2 entries) with entryIds derived from their result and entry positions and completed true, the labelled paired sample block labelled-sample-b0 carrying the same nine fields at state complete and incrementalHydrationState hydrated, its entry labelled-sample-e0 carrying the six fields of the committed /?transfer=0 entry verbatim with completed true, the observation window covering its startTime and the one pair naming both, and the top-level labelledSample label labelled-paired-sample with a statement that it is a recorded sample and no live capture — writing only on a moved value, refusing a candidate that is not the fixed point of its own default derivation, with a second armed run moving no byte and a default run asserting the committed record is exactly its derivation and its own bytes did not move; the SC1 E1-E5 pins answer one cost row for the loaded-and-paired sample naming the block facts (state, incrementalHydrationState, triggers), the entry name verbatim, its transferSize value verbatim and field transferSize with the stated limit, the SSR block cannot-tell with no cost, a non-loaded block paired in an in-memory record cannot-tell and never a cost, a transferSize of 0 answered as 0 with the field named and never confused with an absent or unusable size, and blocks and paired entries kept in the record own order; the in-memory mutants — a hardcoded cost, a cost read from encodedBodySize, decodedBodySize or duration, a cost taken from another entry, arithmetic or unit conversion, a resource named that the record did not pair with the block, a pairing of a non-loaded block, a cost reported for a non-loaded block, a re-sorted block list, deduplicated rows, one block entry attributed to its neighbour, a trimmed or normalised URL, a rounded or locale-grouped number, a renamed field and a forbidden DOM, page-global, chrome, clock, URL, network, process or require read — each redden naming the block, the resource, the field or the exact value it changed, every empty or comment-only search space is refused by name, the recordings manifest and SUITE_DIFF_REASONS rows name the record and the suite, and the suite last test proves every real file it read byte-identical by sha256; nothing is installed, no browser, server or DevTools panel is started, no live capture is taken and no product source or fixture is changed',
});

// The reason for the one suite M081 T003 adds. It travels here, appended after the last line the
// M044 recording pins in this file, for the same reason every block above does: a row added above
// one of those pinned references would stale it by moving it. It is a reading of the suite own
// diff — what the suite is, what it reads and what it refuses — rather than a name admitted to the
// list.
Object.assign(SUITE_DIFF_REASONS, {
  'scripts/defer-payload-record-shape.test.mjs':
    'wholly added at this head: M081 T003 owns SC2 and proves the record and join input list, the join purity and no new page-side instrumentation over committed text and the committed record through the pure readers of scripts/defer-payload-readers.mjs (maskStringLiterals and readGateReasons), evaluating the join from its committed text in bare node:vm contexts with no file write, no install and nothing opened — E6 asserts one published field list: every block row carries blockId plus exactly the nine DEFER_FIELDS (type, state, incrementalHydrationState, hasErrorBlock, loadingBlock, placeholderBlock, triggers, hostNode, rootNodes), every resource row entryId and completed plus exactly the six RESOURCE_FIELDS (name, initiatorType, startTime, duration, transferSize, responseStatus), every pair exactly blockId and entryId, the observation the window startTime and endTime, and the join published DEFER_FIELDS, RESOURCE_FIELDS, PAIRING_FIELDS and its STATES, REASONS and LIMIT equal the record own field names, with a proxy recording every top-level read so the join reads no top-level field outside observation, blocks, resources and pairs; E7 strips the join comments and scans its committed text for document, window, ng, performance, navigator, location, storage, chrome, Date, Intl, timers, URL, URLSearchParams, fetch, XMLHttpRequest, WebSocket, EventSource, require, process, eval, Function, module, exports, file reads, message types, DOM nodes, defineProperty, import(, ɵgetControlFlowBlocks, another angularAi global, a URL literal and a second-record path; E9 scans the record writer committed text for no monkey-patch, injected script, DOM node, chrome mock, manifest entry, message type or network read beside its nine allowed imports and its one armed writeFileSync, and scans the record structurally so its top-level keys, capture and labelledSample blocks, block, resource and pair rows and observation window carry exactly their declared fields and no instrumentation key, with capture.armedBy M081_CAPTURE=1 and capture.command M081_CAPTURE=1 node --test scripts/defer-payload-cost.test.mjs stating the armed writer only; E8 is held with a throw-on-touch host context over every forbidden host member — two calls over the same record answer deep-equal in the record block order, a deep clone taken before the calls shows no key added, moved or deleted, the record is unchanged over a frozen copy and no trap is reached; E10 answers a zero-block record cannot-tell with blocks [], reason no-paired-entry and limit null, zero resource entries cannot-tell with no-paired-entry for its block, and a record missing observation, blocks, resources or pairs or a row missing a declared readability field cannot-tell with blocks [] and reason record-unreadable, while a missing transferSize is the join named missing-or-non-numeric-size case and never a fabricated cost; its named in-memory mutants — a block row carrying an extra field or missing one, a join DEFER_FIELDS, RESOURCE_FIELDS or PAIRING_FIELDS list with a field added, dropped or renamed, a join reading the top-level capture or labelledSample field, each forbidden join read, timer, URL literal and second-record path, each writer instrumentation token, manifest-entry literal and network import, a record top-level messageType, block-row script and tampered capture.armedBy or capture.manifest, a join writing into its input, re-ordering rows, drifting on a second reading and touching each forbidden host member, a join fabricating a block, a resource entry or a missing field, and a gate suite without this suite SUITE_DIFF_REASONS row — each redden naming the field, token, literal, host member or second reading and the file; every empty or comment-only search space is refused by name, and the last test proves every real file the suite read byte-identical by sha256; no record, product source, fixture or configuration file is edited and the gate row is appended after the last block so no cited line above moves',
});

// The reason for the one suite M081 T004 adds. It travels here, appended after the last line the
// M044 recording pins in this file, for the same reason every block above does: a row added above
// one of those pinned references would stale it by moving it. It is a reading of the suite own
// diff — what the suite is, what it reads and what it refuses — rather than a name admitted to the
// list.
Object.assign(SUITE_DIFF_REASONS, {
  'scripts/defer-payload-cannot-tell.test.mjs':
    'wholly added at this head: M081 T004 owns SC3 and proves the cannot-tell answers, the shared-entry limit and the closed reason words over committed text and the committed record through the pure readers of scripts/defer-payload-readers.mjs (maskStringLiterals and readGateReasons), evaluating the join extension/defer-payload-cost.js from its committed text in bare node:vm contexts with no file write, no install and nothing opened — E11 asserts each no-loaded-chunk case answers cannot-tell with a closed reason word and no cost and no URL: a block in initial, placeholder, loading or error or whose incrementalHydrationState is not-configured or dehydrated answers block-not-loaded for the block the record pairs ssr-fixture-b0 and labelled-sample-b0 apart, a block with no paired entry, an empty pair list, an empty resource list and a record whose paired entry is gone each answer no-paired-entry, and mutants answering a zero-byte cost row, writing transferSize 0, writing an empty cost string beside the absence or reporting a zero-byte cost row for a block with no paired entry each redden naming the block and the reason word; E12 asserts a paired entry whose transferSize is absent, null, NaN, a string, a negative number or Infinity answers missing-or-non-numeric-size and never 0, an uncompleted entry or one starting before or after the observation window answers no-paired-entry while an entry starting at either inclusive window edge answers cost, and a measured transferSize of 0 is answered as the 0 the entry states with field transferSize beside the absent size, with mutants coercing an unusable size to 0, rejecting a measured 0 and reading the window end as exclusive each reddening naming the block and the reason word or the edge; E13 asserts an ordinary single pair answers cost naming the entry name and its transferSize verbatim with the limit observation-window-pairing-no-recorded-chunk-identity and no chunk claim and no chunk name, a block paired with more than one entry and one entry paired with several blocks each answer shared-entry-or-block in the record own block order with no borrowed size and no per-block cost, and mutants picking one shared entry, dropping the shared entry, dropping the limit word and claiming a recorded chunk identity each redden naming the block and the limit they changed; E14 asserts the join publishes exactly the five closed reason words no-paired-entry, block-not-loaded, missing-or-non-numeric-size, shared-entry-or-block and record-unreadable, the two states answered and cannot-tell and the one limit word, that six cannot-tell scenarios each name one of the five words with no cost, no URL and no cause or remedy beside it, and that an answered-cost answer carries no cause, remedy, suggestion or remedy-shaped word over its keys and values, with mutants adding a sixth reason word, a URL or a cost beside an absence and a remedy key, a cause key and a remedy-shaped value reddening naming the word or the block; every mutant is applied to an in-memory copy so the tree is never written, every empty or comment-only search space is refused by name, the suite own test titles are scanned so no title claims a driven panel, an opened browser or a taken capture, no record or product source is edited, and the last test proves every real file the suite read byte-identical by sha256',
});

// The reason for the one suite M081 T005 adds. It travels here, appended after the last line the
// M044 recording pins in this file, for the same reason every block above does: a row added above
// one of those pinned references would stale it by moving it. It is a reading of the suite own
// diff — what the suite is, what it reads and what it refuses — rather than a name admitted to the
// list.
Object.assign(SUITE_DIFF_REASONS, {
  'scripts/defer-payload-pane.test.mjs':
    'wholly added at this head: M081 T005 owns SC4 and proves the one lazy panel surface defer-payload-cost, every enumerating pin it moves and the budget move it declares over committed text through the pure readers of scripts/defer-payload-readers.mjs (maskStringLiterals, readPanelPins, readBudgetConstants and readGateReasons), executing the pane module this tree ships and the join extension/defer-payload-cost.js from its committed text in bare node:vm contexts with no file write, no install and no browser or panel drive — E15 asserts the pane enumerates the join own two states, four rendered fields, nine labels and five closed reason words, that every line it writes is one of its labels joined to a value the answer carries over the committed answer, a measured-zero answer, a no-paired-entry answer, a record-unreadable answer and an empty-blocks answer, that the closed cannot-tell reason word prints with no cost and no URL beside it and that the cost row alone carries the entry name, its transferSize and the field word, with mutants adding a sentence, a cause, a remedy, a schematic file or an unlabelled line to the pane and a page read to it each reddening naming the pane and the line or token it wrote; E16 asserts PANEL_SURFACES carries 41 names, LOADERS 41 keys, the route table 10 written path literals and 51 ordered paths, the copy digest 204 rows, the copy record 31 surfaces and 213 compared sentences and research/raw/m061-surface.json 41/41/51 counts with 19 surface rows including one armed row for the pane, with mutants omitting the route entry, omitting or doubling the surface name, omitting the loader key, omitting an ordered path, moving an M061 count, omitting or doubling the pane census row, omitting a copy-record row and adding a digest row each reddening naming the item it changed; E17 asserts the demo sample fact is the join own answer over research/raw/m081-defer-payload-record.json field for field, with mutants inlining another entry byte count, inlining a cost onto the cannot-tell row and dropping the fact reddening naming the record and the fact they changed; E18 asserts the entry URL, a fractional transferSize, a URL carrying surrounding spaces and an HTML fragment, the state word and the reason word each render verbatim with no trimming, rounding, locale grouping or case folding, with mutants trimming, rounding, grouping, folding or escaping a value reddening naming the pane and the call that reshaped it; the budget test asserts EXPECTED_INITIAL_BUDGET stays 520kb/1mb, PRE_MILESTONE_INITIAL_KB stays 535.44, MILESTONE_BUDGET_MOVE names M081 with its measured eager share stated and MILESTONE_INITIAL_KB is that baseline plus the declared cost, with mutants raising the ceiling, widening the warning, editing the baseline and naming a stale milestone each reddening naming the value they moved; the static-reading test pins that the suite names no browser driver, server, watcher, timer, process spawn or file write and reads its texts synchronously; every mutant is applied to an in-memory copy so the tree is never written, every empty or comment-only search space is refused by name, the suite own test titles are scanned so no title claims a driven panel, an opened browser or a taken capture, and the last test proves every real file the suite read byte-identical by sha256',
});

// The reason for the one suite M081 T006 adds. It travels here, appended after the last line the
// M044 recording pins in this file, for the same reason every block above does: a row added above
// one of those pinned references would stale it by moving it. It is a reading of the suite own
// diff — what the suite is, what it reads and what it refuses — rather than a name admitted to the
// list.
Object.assign(SUITE_DIFF_REASONS, {
  'scripts/defer-payload-unchanged.test.mjs':
    'wholly added at this head: M081 T006 owns SC5 and proves the budget boundary (E19), the record discipline (E20), the vetoes (E21) and held-out armed-writer idempotence (E22) over committed text through the pure readers of scripts/defer-payload-readers.mjs (maskStringLiterals, readBudgetConstants, readGateReasons, readHeldOutPins, readManifestRows and readPackageSnapshot), reading the baseline research/raw/m081-defer-payload-cost-inputs.json at its own capture.head through git ls-tree and git cat-file with no file write, no build, no install, no browser or DevTools panel drive and no live capture; E19 asserts EXPECTED_INITIAL_BUDGET stays 520kb/1mb, PRE_MILESTONE_INITIAL_KB stays 535.44 kB, MILESTONE_BUDGET_MOVE names M081 with its 0.02 kB measured eager share stated in its reason beside the measured 611,406 B (611.41 kB) total and the eager main.js growth 20 B (162,334 B -> 162,354 B), and the computed ceiling (535.44 + 75.97).toFixed(2) = 611.41 kB holds the measured 611,406 B with 4 B of slack while one byte over the ceiling fails, with mutants raising costKb, editing the baseline, omitting the measured share and widening the warning each reddening naming the value it moved; E20 asserts the recordings manifest carries a row with a writer suite and an armed M0NN_CAPTURE=1 token for every record this milestone writes or re-derives (the baseline inputs record, the defer-payload record, the re-derived surface record, the copy-check surface records, the staled gate-shape, stability, record-shape and fixture records, and the verdict-claims census once its row is present), every row suite exists and reads its own arm, the record capture block names its arm and suite, no baseline manifest row or gate row from capture.head is dropped or changed, and every suite this milestone adds carries a non-empty SUITE_DIFF_REASONS row appended after the literal declaration with the own row after the previous suite, with mutants adding a suite without its row, dropping a manifest row, changing a baseline row and hand-editing a record capture block each reddening naming the suite or record; E21 asserts the four pinned explainer sources, the two fixture trees at their git tree hashes, the extension manifest and runtime files, the package dependency and devDependency name sets, page-reads.ts and devtools-limit.ts hash to the baseline, the extension reading carries no added manifest entry, content script, RELAYED_TYPE or message type, the held-out pins still name the four sources and redden when an in-memory copy is doctored, and no chrome member, chrome mock, content script, code generator or Tier 2 opt-in token appears in the milestone source, with mutants changing a fixture, explainer, dependency, extension runtime file, manifest entry, content script, message type or token each reddening naming the file, token or dependency; held-out E22 re-runs each armed writer the manifest declares for this milestone beside the copy-check surface records twice and then unarmed, asserting each record byte-identical by sha256 with no write on the second armed run and none on the default run, and proves the rule bites with an in-memory writer mutant that writes on the second armed run or on the default run reddening naming the record and the run; N12 scans every title, assertion and annotation of the suites this milestone adds for a live-surface claim with mutants reddening naming the suite and the claim; every mutant is applied to an in-memory copy so the tree is never written, every empty or comment-only search space is refused by name, two readings answer deep-equal and write nothing into their inputs, and the last test proves every real file the suite read byte-identical by sha256; no record, product source, fixture, dependency or configuration file is edited and the row is appended after the last block so no cited line above moves',
});

// The reason for the one suite M081 T007 adds. It travels here, appended after the last line the
// M044 recording pins in this file, for the same reason every block above does: a row added above
// one of those pinned references would stale it by moving it. It is a reading of the suite own
// diff — what the suite is, what it reads and what it refuses — rather than a name admitted to the
// list.
Object.assign(SUITE_DIFF_REASONS, {
  'scripts/m081-verdict-claims.test.mjs':
    'wholly added at this head: M081 T007 is the milestone verdict-claims census — one claim per criterion the intent declares (SC1-SC5), each quoting the criterion character for character with the number of characters quoted and ruling not-required with a reason answering the charter portal clause by name, and one edge claim per edge E1-E23 of the intent own five-column table carrying edge, criterion, category, disposition and detail verbatim (the dismissed concurrency edge E23 included, its disposition cell as written, beside the held-out edges E8 and E22), its suite read through planEdgeMapping from scripts/verdict-claims-intent.mjs over the plan ## Held-out checks two-row table (E8, E22) and twenty-one bullets (E1-E7, E9-E21, E23) and its test title declared in this checkout; every criterion citation is opened on every run and held to the line that declares the test it names, every edge citation is re-opened and held to the text it quotes, and the five cited suites are pinned to their declaration counts at this head (27 defer-payload-cost tests, 12 defer-payload-record-shape tests, 13 defer-payload-cannot-tell tests, 15 defer-payload-pane tests, 19 defer-payload-unchanged tests) so an emptied suite reddens instead of passing vacuously; the plan two tables agree on every edge at this head and the record states evidence.plan.disagreements as the empty list, pinned by the census and held by scripts/navigation-blocking.test.mjs; the milestone is derived from the branch the state file binds, standing down as one skipped suite on a branch that binds another while the armed run refuses there; the mutants are a reworded quote, a citation one line off, a claim naming a test its suite does not declare, a claim dropping the suite its edge maps to, and a held-out row deleted from a scratch plan, each reddening naming the claim, field or edge that moved; M081_CAPTURE=1 re-derives research/raw/m081-verdict-claims.json only when a value moved, a second armed run moves no byte and the default run asserts the record is exactly what this head derives and that its own bytes did not move, with capture.head and capture.capturedAt held to the record so a later task does not re-capture it; a reading the measured commit carries no file to edit',
});

// The reason for the one suite M082 T001 adds. It travels here, appended after the last line the
// M044 recording pins in this file, for the same reason every block above does: a row added above
// one of those pinned references would stale it by moving it. It is a reading of the suite own
// diff — what the suite is, what it reads and what it refuses — rather than a name admitted to the
// list.
Object.assign(SUITE_DIFF_REASONS, {
  'scripts/trigger-payoff-inputs.test.mjs':
    'wholly added at this head: M082 T001 measures the trigger-payoff baseline over committed text through the pure readers of scripts/trigger-payoff-readers.mjs — the nine app-root type-0 defer-block keys in committed order with the block before and after values verbatim, the state initial to complete and incrementalHydrationState dehydrated to hydrated transitions, the unchanged trigger strings hydrate on interaction and on idle, the measuredAt, base and trigger provenance, the other block containers and their blocks with no fired trigger, per-trigger state or timestamp named, the panel counts 41/41/10/51/204/31/213, the 24 FACTS keys, the M061 counts 41/41/51/204/31/213 with 19 surface rows, the four budget constants with the M081 move at its 611.41 kB ceiling, the 45 recordings rows with the manifest bytes and the SUITE_DIFF_REASONS anchor line 3594 and 155 rows, the four pinned explainer hashes and two fixture tree hashes, the dependency snapshot and the devtools-limit.ts line pair — published at research/raw/m082-trigger-payoff-inputs.json behind M082_CAPTURE=1 with a second armed run moving no byte and a default run writing nothing; it reads no product source, installs nothing, starts no browser and edits no fixture',
});

// The reason for the one suite M082 T002 adds. It travels here, appended after the last line the
// M044 recording pins in this file, for the same reason every block above does: a row added above
// one of those pinned references would stale it by moving it. It is a reading of the suite own
// diff — what the suite is, what it reads and what it refuses — rather than a name admitted to the
// list.
Object.assign(SUITE_DIFF_REASONS, {
  'scripts/trigger-payoff.test.mjs':
    'wholly added at this head: M082 T002 lands the pure trigger-payoff join extension/trigger-payoff.js and its armed record writer, deriving research/raw/m082-trigger-payoff-record.json behind M082_CAPTURE=1 from the committed SSR-fixture observation research/raw/ssr-defer.json read as text through scripts/trigger-payoff-readers.mjs — one block ssr-fixture-b0 pairing the before and after observations of the app-root type-0 defer block, each carrying the nine defer fields verbatim at that side, beside the committed observation source, measuredAt and base verbatim and a committed-pair label stating no live capture was taken; the record is re-derived at capture.head through git show rather than the working tree, a second armed run moves no byte, a default run asserts the record is exactly that derivation and leaves its bytes where they were, and the armed writer refuses a candidate that is not the fixed point of its own derivation; the join is evaluated from its committed text in a bare node:vm context holding no page global and its SC1 proof runs over the committed record and in-memory copies, asserting the one moved row naming the block, the trigger strings hydrate on interaction and on idle verbatim in the record own order and the state initial to complete and incrementalHydrationState dehydrated to hydrated, with the stated observation-window pairing limit and never a fired trigger; the cannot-tell rows answer no-paired-observation, zero-configured-triggers, shared-or-unreadable-observation and no-observed-move with no trigger string and no state value, an empty block list answers no-paired-observation and an unreadable record or row answers record-unreadable with blocks []; the named in-memory mutants — a hardcoded trigger, a trigger from the before field, a trigger from another block, a re-ordered array, a de-duplicated array, a dropped string, a renamed before or after state or hydration word, an invented movement, a movement reported for an equal-state block, a borrowed observation, a trimmed string, a case-folded string, a trimmed array, a fired-trigger claim, a dropped limit word and an added cause, beside a DOM, page-global, chrome, clock, URL, network, process or require read added to the module — each redden naming the block, the token, the value or the code point it changed; every empty or comment-only search space is refused by name, every mutant is applied to an in-memory copy so the tree is never written, and the last test proves every real file the suite read byte-identical by sha256; it reads no product source, installs nothing, starts no browser and edits no fixture',
});

// The reason for the one suite M082 T003 adds. It travels here, appended after the last line the
// M044 recording pins in this file, for the same reason every block above does: a row added above
// one of those pinned references would stale it by moving it. It is a reading of the suite own
// diff — what the suite is, what it reads and what it refuses — rather than a name admitted to the
// list.
Object.assign(SUITE_DIFF_REASONS, {
  'scripts/trigger-payoff-record-shape.test.mjs':
    'wholly added at this head: M082 T003 owns SC2 and proves the trigger-payoff record and join input list are one published list (E5), the join purity and no new page-side instrumentation (E6, E7), held-out E4 and the empty and missing-field cases (E8) over committed text and the committed record through the pure readers of scripts/trigger-payoff-readers.mjs (maskStringLiterals and readGateReasons), evaluating the join extension/trigger-payoff.js from its committed text in bare node:vm contexts with no file write, no install and no live surface; E5 asserts an observation row carries observationId, blockId and side plus exactly the nine DEFER_FIELDS in committed order, a block row carries exactly blockId, beforeId and afterId, the observation object carries source, measuredAt and base, the published DEFER_FIELDS and PAIRING_FIELDS equal the record own field names and the join reads no top-level field outside observation, observations and blocks, with mutants adding, dropping, renaming or re-ordering a field in the record or the join list each reddening naming the field and both lists; E6 strips comments from the join committed text and refuses document, window, ng, performance, chrome, Date, Intl, fetch, XMLHttpRequest, WebSocket, require, process, import(, timers, a URL, a path or a second record path, with a mutant adding any one read, literal or second record path reddening naming the token and the file; E7 scans the committed writer scripts/trigger-payoff.test.mjs and the record for a monkey-patch of ng or a defer loader, an injected script, a DOM node, a chrome member or mock, a manifest entry, a message type or a network read, refusing each token or literal by name, with writer and record mutants reddening naming the token, literal or field and the file; held-out E4 evaluates the join in a bare node:vm context whose forbidden host members throw when touched, calls it twice over the committed record and a two-block copy and asserts the two answers deep-equal in the record block order, the record unchanged against a deep clone and no throw-on-touch member reached, with mutants writing into the input, re-ordering the rows, drifting on a second call and touching each forbidden host member each reddening naming the field, the second reading or the host member and the file; E8 asserts a record with zero blocks answers cannot-tell with blocks [], reason no-paired-observation and limit null, zero observation rows answers cannot-tell with no-paired-observation for its block, a record missing observation, observations or blocks or a row missing a declared field answers cannot-tell with blocks [] and reason record-unreadable, and no block, observation, field, trigger string or movement is fabricated, with mutants fabricating a block, an observation and trigger string, a missing field and a movement each reddening naming it; the gate row test asserts this suite SUITE_DIFF_REASONS row is appended after scripts/trigger-payoff.test.mjs; N12 scans this suite test titles and joined claim pairs so no title, assertion or annotation claims a live surface, with mutants reddening naming the suite and the claim; every mutant is applied to an in-memory copy so the tree is never written, every empty or comment-only search space is refused by name, and the last test proves every real file the suite read byte-identical by sha256; no record, product source, fixture or configuration file is edited',
});

// The reason for the one suite M082 T004 adds. It travels here, appended after the last line the
// M044 recording pins in this file, for the same reason every block above does: a row added above
// one of those pinned references would stale it by moving it. It is a reading of the suite own
// diff — what the suite is, what it reads and what it refuses — rather than a name admitted to the
// list.
Object.assign(SUITE_DIFF_REASONS, {
  'scripts/trigger-payoff-cannot-tell.test.mjs':
    'wholly added at this head: M082 T004 owns SC3 and proves the cannot-tell answers, the observation-window limit and the closed reason words (E9-E12) over committed text and the committed record research/raw/m082-trigger-payoff-record.json through the pure readers of scripts/trigger-payoff-readers.mjs (maskStringLiterals and readGateReasons), evaluating the join extension/trigger-payoff.js from its committed text in bare node:vm contexts with no file write, no install and no live surface — E9 proves a block whose before and after state and incrementalHydrationState are equal answers cannot-tell with no-observed-move, no trigger string, no state value and no movement, while a state-only move and an incrementalHydrationState-only move each answer a moved row naming exactly the field pair the record states, the equal pair being the boundary, with mutants reporting a movement, a trigger string and a state value for the equal-state block each reddening naming the block and the reason; E10 proves a block whose beforeId or afterId names no observation the record carries or carries no observation id, a record with zero observation rows and a block row missing its pairing key each answer cannot-tell (no-paired-observation, or record-unreadable with blocks [] for a row that cannot be read), a block whose after observation carries triggers [] and a crafted observation carrying triggers [] answer zero-configured-triggers while a non-string trigger entry is refused as record-unreadable with no coerced trigger string, and a record missing a declared observation key, the observation object or a top-level key answers cannot-tell with the one closed reason word record-unreadable and blocks [], with mutants inventing a trigger for a zero-trigger block and coercing a non-string trigger entry each reddening naming the block and the reason; E11 proves a block whose beforeId and afterId name the same observation, two blocks naming the same observations, two observation rows under one observation id, an observation paired into the wrong side and an observation naming another block each answer cannot-tell with shared-or-unreadable-observation and never borrow a movement from a neighbour observation while an observation row that is no object answers record-unreadable with blocks [], an ordinary moved pair answers moved with the limit observation-window-pairing-no-recorded-fired-trigger and carries no fired-trigger claim, no chunk identity, no timestamp claim and no cause or remedy, and mutants borrowing an observation across blocks, picking one of two shared observations, dropping the limit word and claiming a recorded fired trigger in the limit or on the moved row each redden naming the block and the limit they changed; E12 proves the join publishes exactly the five closed reason words no-observed-move, no-paired-observation, zero-configured-triggers, shared-or-unreadable-observation and record-unreadable, the states answered and cannot-tell, the outcomes moved and cannot-tell and the one limit word, that five cannot-tell scenarios each name exactly one of the five closed reason words with no trigger string and no state value beside it, and that a moved answer and the join committed code name no cause, remedy, suggestion, schematic or modern-Angular token, with mutants adding a sixth reason word, a trigger string and a state value beside an absence, a remedy key on the answer, a cause key on the row and a remedy identifier in the module code each reddening naming the word or the block; the gate row test asserts scripts/gate-integrity.test.mjs carries this suite SUITE_DIFF_REASONS row appended after scripts/trigger-payoff-record-shape.test.mjs, the N12 test scans this suite test titles and joined claim pairs so no title, assertion or annotation claims a live surface, every mutant is applied to an in-memory copy so the tree is never written, every empty or comment-only search space is refused by name, and the last test proves every real file the suite read byte-identical by sha256; no record, product source, fixture or configuration file is edited',
});

// The reason for the one suite M082 T005 adds. It travels here, appended after the last line the
// M044 recording pins in this file, for the same reason every block above does: a row added above
// one of those pinned references would stale it by moving it. It is a reading of the suite own
// diff — what the suite is, what it reads and what it refuses — rather than a name admitted to the
// list.
Object.assign(SUITE_DIFF_REASONS, {
  'scripts/trigger-payoff-pane.test.mjs':
    'wholly added at this head: M082 T005 owns SC4 and proves the one lazy panel surface trigger-payoff, every enumerating pin it moves and the budget move it declares over committed text through the pure readers of scripts/trigger-payoff-readers.mjs (maskStringLiterals, readPanelPins, readBudgetConstants and readGateReasons), executing the pane module this tree ships and the join extension/trigger-payoff.js from its committed text in bare node:vm contexts with no file write, no install and no browser or panel drive — E14 asserts the pane enumerates the join own two states, four rendered fields, nine labels, five closed reason words, eight outcomes and the stated observation-window pairing limit, that every line it writes is one of its labels joined to a value the answer carries over the committed answer, the equal-state no-observed-move answer, the zero-configured-triggers answer, the shared-or-unreadable-observation answer, the record-unreadable answer, a crafted cannot-tell answer and a crafted moved answer, that moved trigger strings and before and after state words render verbatim and a cannot-tell row prints its closed reason word with no trigger string and no state movement beside it, and that a sentence, cause, remedy, schematic, suggestion, unreturned line, trimmed value, rounded value, case-folded value or added page read each redden naming the pane and the line, value or call it changed; E13 asserts PANEL_SURFACES carries 42 names, LOADERS 42 keys, the route table 10 written path literals and 52 ordered paths, the copy digest 204 rows, the copy record 31 surfaces and 213 compared sentences and research/raw/m061-surface.json 42/42/52 counts with 20 surface rows including one armed row for the pane, with mutants omitting or doubling the route entry, omitting or doubling the loader key, omitting an ordered path, adding a written route literal, moving an M061 count, omitting or doubling the M061 surface row, omitting a copy-record row and adding a digest row each reddening naming the item it changed; E13 also asserts the demo sample fact is the join own answer over research/raw/m082-trigger-payoff-record.json field for field, with mutants inlining another state value and omitting the fact reddening naming the record, the fact and the block they changed, and asserts EXPECTED_INITIAL_BUDGET stays 520kb/1mb, PRE_MILESTONE_INITIAL_KB stays 535.44, MILESTONE_BUDGET_MOVE names M082 with its measured 0.02 kB eager share, 611,424 B measured total and main.js eager file evidence, and MILESTONE_INITIAL_KB is the baseline plus the declared 75.99 kB to the 611.43 kB ceiling, with mutants naming a stale milestone, raising the cost, moving the baseline and widening the warning each reddening naming the value they moved; E19 asserts the suite reads committed text synchronously and starts no browser, server, watcher, timer, port, process spawn or file write, that the gate suite carries this suite SUITE_DIFF_REASONS row appended after scripts/trigger-payoff-cannot-tell.test.mjs, and that no test title claims the DevTools panel was driven, a browser was opened or a live capture was taken, with mutant titles reddening naming the suite and the claim; every mutant is applied to an in-memory copy so the tree is never written, every empty or comment-only search space is refused by name, no record, product source, fixture or configuration file is edited, and the last test proves every real file the suite read byte-identical by sha256',
});

// The reason for the one suite M082 T006 adds. It travels here, appended after the last line the
// M044 recording pins in this file, for the same reason every block above does: a row added above
// one of those pinned references would stale it by moving it. It is a reading of the suite own
// diff — what the suite is, what it reads and what it refuses — rather than a name admitted to the
// list.
Object.assign(SUITE_DIFF_REASONS, {
  'scripts/trigger-payoff-unchanged.test.mjs':
    'wholly added at this head: M082 T006 owns SC5 and proves the budget boundary (E15), the record discipline (E16), the vetoes (E17) and held-out armed-writer idempotence (E18) beside the no-live-claim rule (N12) over committed text through the pure readers of scripts/trigger-payoff-readers.mjs (maskStringLiterals, readBudgetConstants, readGateReasons, readHeldOutPins, readManifestRows and readPackageSnapshot), reading the baseline research/raw/m082-trigger-payoff-inputs.json at its own capture.head through git ls-tree and git cat-file with no build, no browser, no panel drive and no file write — E15 asserts EXPECTED_INITIAL_BUDGET stays 520kb/1mb, PRE_MILESTONE_INITIAL_KB stays 535.44 kB, MILESTONE_BUDGET_MOVE names M082 with its measured 0.02 kB eager share, its 611,424 B measured total and the main.js eager file growth of 18 B (162,354 B to 162,372 B), that the computed ceiling 611.43 kB holds the measured total with 6 B of slack while one byte over the ceiling fails naming the byte and the ceiling, and that mutants raising the cost, editing the baseline, omitting the measured share and widening the warning each redden naming the value they moved; E16 asserts every record this milestone writes or re-derives carries a manifest row with its own writer suite and armed token — the baseline inputs record, the trigger-payoff record, the re-derived surface record, the copy-check surface-copy record and the staled gate-shape, stability, record-shape and three fixture records — that the verdict-claims census row is picked up once it lands, that the 45 baseline rows from capture.head are neither dropped nor changed nor re-ordered and that every appended row carries M082_CAPTURE=1, and that every M082-header suite carries a SUITE_DIFF_REASONS row appended after the literal block with its own row after scripts/trigger-payoff-pane.test.mjs, with mutants dropping a manifest row, changing a baseline row, hand-editing a record capture block and adding a suite without its gate row each reddening naming the record or the suite; E17 asserts the four pinned explainer sources, the two fixture trees, the extension manifest and runtime files and the package dependency name sets hash to the baseline, that extension/trigger-payoff.js is the one extension runtime file this milestone adds, that the held-out pin suite still names the four sources and still reddens when an in-memory copy is doctored, that page-reads.ts keeps the no-page-request reading and devtools-limit.ts keeps the no-panel-drive reading and its line pair, and that no chrome member or mock, message send or listener, content script, code generator or Tier 2 opt-in token is added, with mutants changing a fixture, an explainer source, a dependency, an extension runtime file, a manifest entry, a RELAYED_TYPE, a message type, the page-read port and the DevTools limit each reddening naming the file, token or dependency; E18 re-runs the armed writer of each m082 record and of both copy-check surface records twice and then unarmed, asserting every record byte-identical by sha256 with no write on the second armed run and none on the default run, with an in-memory writer mutant that removes the write-only-when-moved guard or pins the armed flag true reddening naming the record and the run; N12 scans the test titles and the joined claim pairs of every M082-header suite so no title, assertion or annotation claims a live surface, reading a pair behind a negation cue as the prohibition it states, with mutant titles and annotations reddening naming the suite and the claim; two readings answer deep-equal with the inputs unchanged, every empty or comment-only search space is refused by name, every mutant is applied to an in-memory copy so the tree is never written, no record, product source, fixture, dependency or configuration file is edited, and the last test proves every real file the suite read byte-identical by sha256',
});

// The reason for the one suite M082 T007 adds. It travels here, appended after the last line the
// M044 recording pins in this file, for the same reason every block above does: a row added above
// one of those pinned references would stale it by moving it. It is a reading of the suite own
// diff — what the suite is, what it reads and what it refuses — rather than a name admitted to the
// list.
Object.assign(SUITE_DIFF_REASONS, {
  'scripts/m082-verdict-claims.test.mjs':
    'wholly added at this head: M082 T007 is the milestone verdict-claims census — one claim per criterion the intent declares (SC1-SC5), each quoting the criterion character for character with the number of characters quoted and ruling not-required with a reason answering the charter portal clause by name, and one edge claim per edge E1-E20 of the intent own five-column table carrying edge, criterion, category, disposition and detail verbatim (the held-out edges E4 and E18 and the dismissed edge E19 with its disposition cell as written), its suite read through planEdgeMapping from scripts/verdict-claims-intent.mjs over the plan ## Held-out checks two-row table (E4, E18) and eighteen bullets (E1-E3, E5-E17, E19, E20) and its test title declared in this checkout; every criterion citation is opened on every run and held to the line that declares the test it names, every edge citation is re-opened and held to the text it quotes, and the five cited suites are pinned to their declaration counts at this head (29 trigger-payoff tests, 13 trigger-payoff-record-shape tests, 16 trigger-payoff-cannot-tell tests, 10 trigger-payoff-pane tests, 20 trigger-payoff-unchanged tests) so an emptied suite reddens instead of passing vacuously; the plan two tables agree on every edge at this head and the record states evidence.plan.disagreements as the empty list, pinned by the census and held by scripts/navigation-blocking.test.mjs; the milestone is derived from the branch the state file binds, standing down as one skipped suite on a branch that binds another while the armed run refuses there; the mutants are a reworded quote, a citation one line off, a claim naming a test its suite does not declare, a claim dropping the suite its edge maps to, and a held-out row deleted from a scratch plan, each reddening naming the claim, field or edge that moved; M082_CAPTURE=1 re-derives research/raw/m082-verdict-claims.json only when a value moved, a second armed run moves no byte and the default run asserts the record is exactly what this head derives and that its own bytes did not move, with capture.head and capture.capturedAt held to the record so a later task does not re-capture it; a reading the measured commit carries no file to edit',
});
