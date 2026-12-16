/**
 * No showcase story runs in `npm test` — M080 T004 (INTENT.md SC3, C7, C8; E11-E14).
 *
 * This suite reads committed text only, through the pure readers of
 * `scripts/showcase-stories-readers.mjs` (`readTestChain`, `readStory` and
 * `maskStringLiterals`): `package.json`, `apps/angular-ai-devtools/project.json`,
 * `scripts/held-out-corpus.mjs`, `.storybook/main.ts`, `.storybook/preview.ts`, the one showcase
 * declaration `apps/angular-ai-devtools/src/showcase/showcase-surfaces.ts` and the six showcase
 * story files the declaration names. It writes no file, builds nothing and starts no Storybook
 * server, addon-vitest stage, watcher or port.
 *
 * `readTestChain` reads `package.json`'s `scripts.test` and every script it calls plus the panel
 * test target's include and exclude. The reading enumerates the five stages and the six chain
 * globs — the four `node --test` globs, the `test:skills` glob and the held-out corpus glob derived
 * from the corpus runner's own `CORPUS_SEGMENTS` and `SUITE_SUFFIX` — beside the panel test target
 * include and exclude globs over the panel source root, and applies every one of those globs to
 * the six showcase story file paths: 0 matches. A story named
 * `*.spec.ts` under the panel app or under `src/` reddens naming the file and the glob that matched
 * it. A chain whose stage list or glob list cannot be read, or that carries no readable test stage,
 * is refused naming the missing text rather than passing on nothing.
 *
 * No stage, npm script or configuration names `test-storybook`, `storybook test`,
 * `@storybook/addon-vitest` or `@storybook/test-runner`, no `test:stories` script exists, and no
 * panel test target option or executor wires a Storybook runner. The six showcase story files and
 * the declaration carry no `play` function, no interaction test and no `@storybook/*` import; each
 * refusal names the file and the token it found.
 *
 * E14 is a dismissed concurrency edge stated as the static committed text it is: the stories, the
 * manifests and the configuration are read synchronously at suite time and no Storybook server,
 * addon-vitest stage, watcher or port exists or is started by this milestone, so no test title or
 * assertion claims a server was started, a story rendered or the DevTools panel driven.
 *
 * Every mutant is applied to an in-memory copy, so the tree is never written: a Storybook test
 * stage wired into `scripts.test`, a runner wired into the panel test target, a `test:stories`
 * script, an `@storybook/addon-vitest` or `@storybook/test-runner` stage, a showcase story named
 * `*.spec.ts` under the panel app and one under `src/`, a stories glob added to the panel include, a
 * `play` function, an interaction test or a Storybook import added to a story and an addon name
 * added to the Storybook configuration each redden naming the stage, target option, script, file and
 * glob or file and token they added. Every empty or comment-only search space is refused by name,
 * and the last test proves every real file this suite read byte-identical by sha256.
 *
 *   node --test scripts/showcase-test-chain.test.mjs
 */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';

import {
  maskStringLiterals,
  readStory,
  readTestChain,
} from './showcase-stories-readers.mjs';

const ROOT = path.resolve(import.meta.dirname, '..');

/** The committed texts this suite reads and the one suite it proves. */
const PACKAGE_REL = 'package.json';
const PROJECT_REL = 'apps/angular-ai-devtools/project.json';
const CORPUS_REL = 'scripts/held-out-corpus.mjs';
const DECL_REL = 'apps/angular-ai-devtools/src/showcase/showcase-surfaces.ts';
const MAIN_REL = '.storybook/main.ts';
const PREVIEW_REL = '.storybook/preview.ts';
const READERS_REL = 'scripts/showcase-stories-readers.mjs';
const SUITE_REL = 'scripts/showcase-test-chain.test.mjs';

/** The declaration's row constant and the six showcase story files every glob is applied to. */
const DECLARATION_NAME = 'SHOWCASE_SURFACES';
const EXPECTED_STORY_FILES = 6;

/** The measured test chain: five stages, six globs, and the panel test target's include/exclude. */
const EXPECTED_STAGES = 5;
const EXPECTED_GLOBS = [
  'scripts/**/*.test.mjs',
  'extension/**/*.test.mjs',
  'src/**/*.test.ts',
  'src/**/*.spec.ts',
  '.commandcode/skills/**/*.test.mjs',
  'tests/held-out/**/*.test.mjs',
];
const EXPECTED_PANEL_INCLUDE = ['**/*.spec.ts'];
const EXPECTED_PANEL_EXCLUDE = ['**/*.node.test.ts'];

/** The modules this suite imports: static committed-text reads and no live surface. */
const ALLOWED_IMPORTS = [
  'node:assert/strict',
  'node:crypto',
  'node:fs',
  'node:path',
  'node:test',
  './showcase-stories-readers.mjs',
];

/**
 * Tokens a showcase story or the declaration may not carry: a `play` function, an interaction
 * test's harness tokens and any `@storybook/*` package reference.
 */
const PLAY_PATTERNS = [
  { token: 'play:', pattern: /\bplay\s*:/ },
  { token: 'play(', pattern: /\bplay\s*\(/ },
  {
    token: 'play =',
    pattern: /\bplay\s*=\s*(?:async\s*)?(?:\(|function\b|[A-Za-z_$])/,
  },
];
const INTERACTION_PATTERNS = [
  { token: 'within(', pattern: /\bwithin\s*\(/ },
  { token: 'userEvent', pattern: /\buserEvent\b/ },
  { token: 'fireEvent', pattern: /\bfireEvent\b/ },
  { token: 'waitFor(', pattern: /\bwaitFor\s*\(/ },
  { token: 'step(', pattern: /\bstep\s*\(/ },
];

/**
 * The affirmative claims no test title or assertion may make: a server or watcher started, a port
 * open, a story rendered or the DevTools panel driven.
 */
const E14_CLAIM_PATTERNS = [
  {
    what: 'a server start claim',
    pattern:
      /\bserver\s+(?:is\s+|was\s+|gets\s+)?(?:started|starts|running|launched)\b/i,
  },
  {
    what: 'a watcher start claim',
    pattern: /\bwatcher\s+(?:is\s+|was\s+)?(?:started|starts|running)\b/i,
  },
  {
    what: 'an open port claim',
    pattern: /\bport\s+(?:is\s+|was\s+)?(?:open|opened|listening|bound)\b/i,
  },
  {
    what: 'a story render claim',
    pattern:
      /\bstory\s+(?:is\s+|was\s+|gets\s+)?(?:rendered|renders|rendering)\b/i,
  },
  {
    what: 'a panel drive claim',
    pattern: /\bpanel\s+(?:is\s+|was\s+|gets\s+)?(?:driven|drives|drove)\b/i,
  },
];

/**
 * Live-surface needles the suite's own source may not carry, each spelled as parts so the scan
 * does not match the needle list itself.
 */
const LIVE_NEEDLES = [
  ['child process spawn', ['child_', 'process']],
  ['spawn call', ['spawn', '(']],
  ['spawnSync call', ['spawnSync', '(']],
  ['execFile call', ['execFile', '(']],
  ['execSync call', ['execSync', '(']],
  ['fetch call', ['fetch', '(']],
  ['XHR global', ['XMLHttp', 'Request']],
  ['web socket global', ['Web', 'Socket']],
  ['createServer call', ['createServer', '(']],
  ['listen call', ['.listen', '(']],
  ['setTimeout call', ['setTimeout', '(']],
  ['setInterval call', ['setInterval', '(']],
  ['setImmediate call', ['setImmediate', '(']],
  ['process env read', ['process.', 'env']],
];

/** Every real file this suite read, by repository-relative path, with the sha256 it carried then. */
const READ_HASHES = new Map();

/** @param {string | Buffer} bytes @returns {string} */
function sha256(bytes) {
  return createHash('sha256').update(bytes).digest('hex');
}

/** @param {string} rel @returns {string} */
function abs(rel) {
  return path.join(ROOT, ...rel.split('/'));
}

/**
 * One real file of the tree, read once and hashed at first read.
 * @param {string} rel
 * @returns {string}
 */
function readReal(rel) {
  const bytes = readFileSync(abs(rel));
  if (!READ_HASHES.has(rel)) READ_HASHES.set(rel, sha256(bytes));
  return bytes.toString('utf8');
}

/** @param {string} rel @returns {string | null} */
function readRealOrNull(rel) {
  if (!existsSync(abs(rel))) return null;
  return readReal(rel);
}

/** @param {string} message @returns {never} */
function fail(message) {
  throw new Error(message);
}

/** @param {unknown} error @returns {string} */
function messageOf(error) {
  return error instanceof Error ? error.message : String(error);
}

// ------------------------------------------------------------ text scanning ----

/**
 * The text with comments blanked to spaces (newlines kept) while every string, template and
 * character of code stays readable, so an addon name, runner token or import specifier carried in
 * code or in a string literal is read where a comment quotation is a citation. An empty or
 * comment-only text is refused by name.
 * @param {string} text
 * @param {string} name
 * @returns {string}
 */
function stripComments(text, name) {
  let out = '';
  let i = 0;
  const n = text.length;
  while (i < n) {
    const ch = text[i];
    const next = text[i + 1];
    if (ch === "'" || ch === '"' || ch === '`') {
      const quote = ch;
      out += ch;
      i += 1;
      while (i < n) {
        const c = text[i];
        if (c === '\\') {
          out += c;
          i += 1;
          if (i < n) {
            out += text[i];
            i += 1;
          }
          continue;
        }
        out += c;
        i += 1;
        if (c === quote) break;
        if (c === '\n') break;
      }
      continue;
    }
    if (ch === '/' && next === '/') {
      while (i < n && text[i] !== '\n') {
        out += ' ';
        i += 1;
      }
      continue;
    }
    if (ch === '/' && next === '*') {
      out += '  ';
      i += 2;
      while (i < n && !(text[i] === '*' && text[i + 1] === '/')) {
        out += text[i] === '\n' ? '\n' : ' ';
        i += 1;
      }
      if (i < n) {
        out += '  ';
        i += 2;
      }
      continue;
    }
    out += ch;
    i += 1;
  }
  if (out.trim() === '') {
    throw new Error(
      `${name}: empty or comment-only search space - the reader refuses to pass over nothing`,
    );
  }
  return out;
}

/**
 * Every Storybook runner, addon or `test:stories` token one text names, in the order found.
 * @param {string} text
 * @returns {string[]}
 */
function runnerTokensIn(text) {
  const found = [];
  /** @param {string} token */
  const add = (token) => {
    if (!found.includes(token)) found.push(token);
  };
  if (/test-storybook/i.test(text)) add('test-storybook');
  if (/\bstorybook\s+test\b/i.test(text)) add('storybook test');
  for (const match of text.matchAll(/@storybook\/addon-[\w-]+/g)) {
    add(match[0]);
  }
  for (const match of text.matchAll(/@storybook\/test-runner\b/g)) {
    add(match[0]);
  }
  if (/\btest:stories\b/.test(text)) add('test:stories');
  return found;
}

/**
 * Every `@storybook/*` package token one comment-free text names.
 * @param {string} text
 * @returns {string[]}
 */
function storybookRefsIn(text) {
  const found = [];
  for (const match of text.matchAll(/@storybook\/[A-Za-z0-9._-]+/g)) {
    if (!found.includes(match[0])) found.push(match[0]);
  }
  if (found.length === 0 && /@storybook\//.test(text))
    found.push('@storybook/');
  return found;
}

/**
 * Refuse a non-string, empty or whitespace-only text naming the file and the search space it is.
 * @param {unknown} value
 * @param {string} rel
 * @param {string} what
 * @returns {string}
 */
function requireNonEmptyText(value, rel, what) {
  if (typeof value !== 'string') {
    fail(
      `${rel}: the ${what} is missing, so the search space cannot be read and nothing is examined`,
    );
  }
  if (value.trim() === '') {
    fail(
      `${rel}: the ${what} is empty, so the search space is refused rather than passed over nothing`,
    );
  }
  return value;
}

// -------------------------------------------------- the declaration's stories ----

/** @param {string} code @param {number} openIndex @returns {number} */
function matchingBracket(code, openIndex) {
  const open = code[openIndex];
  const close =
    open === '[' ? ']' : open === '{' ? '}' : open === '(' ? ')' : null;
  if (close === null) {
    fail(
      `expected an opening bracket at offset ${String(openIndex)}, found ${JSON.stringify(open)}`,
    );
  }
  let depth = 0;
  for (let i = openIndex; i < code.length; i += 1) {
    if (code[i] === open) depth += 1;
    else if (code[i] === close) {
      depth -= 1;
      if (depth === 0) return i;
    }
  }
  fail(`the ${open} at offset ${String(openIndex)} is never closed`);
}

/** @param {string} text @param {number} index @returns {number} */
function skipSpace(text, index) {
  let i = index;
  while (i < text.length && /\s/.test(text[i])) i += 1;
  return i;
}

/**
 * The first `=` after `fromIndex` that is not part of `=>`, `==`, `!=`, `>=` or `<=`.
 * @param {string} code
 * @param {number} fromIndex
 * @returns {number}
 */
function assignmentEquals(code, fromIndex) {
  const pattern = /(?<![=!<>])=(?![=>])/g;
  pattern.lastIndex = fromIndex;
  const match = pattern.exec(code);
  return match === null ? -1 : match.index;
}

/**
 * The top-level comma-separated spans between two offsets.
 * @param {string} code
 * @param {number} start
 * @param {number} end
 * @returns {Array<{ start: number, end: number }>}
 */
function splitMembers(code, start, end) {
  /** @type {Array<{ start: number, end: number }>} */
  const spans = [];
  let depth = 0;
  let current = start;
  for (let i = start; i < end; i += 1) {
    const ch = code[i];
    if (ch === '(' || ch === '[' || ch === '{') depth += 1;
    else if (ch === ')' || ch === ']' || ch === '}') depth -= 1;
    else if (ch === ',' && depth === 0) {
      spans.push({ start: current, end: i });
      current = i + 1;
    }
  }
  spans.push({ start: current, end });
  return spans;
}

/**
 * One quoted string read out of the original text at the offset a masked scan named.
 * @param {string} text
 * @param {number} offset
 * @param {string} name
 * @returns {{ value: string, end: number }}
 */
function readQuotedAt(text, offset, name) {
  const start = skipSpace(text, offset);
  const quote = text[start];
  if (quote !== "'" && quote !== '"') {
    fail(
      `${name}: expected a quoted string at offset ${String(start)}, found ${JSON.stringify(text.slice(start, start + 32))}`,
    );
  }
  let out = '';
  let i = start + 1;
  while (i < text.length) {
    const c = text[i];
    if (c === '\\') {
      out += text[i + 1] ?? '';
      i += 2;
      continue;
    }
    if (c === quote) return { value: out, end: i + 1 };
    out += c;
    i += 1;
  }
  fail(`${name}: unterminated string literal at offset ${String(start)}`);
}

/**
 * `readShowcaseStoryRows(declarationText)` -> one `{ surface, story }` row per `SHOWCASE_SURFACES`
 * entry, in the declaration's own order, each read out of the declaration's text at the offset the
 * masked scan named. A declaration carrying no row is refused naming the emptiness.
 * @param {string} declarationText
 * @returns {Array<{ surface: string, story: string }>}
 */
function readShowcaseStoryRows(declarationText) {
  const name = `readShowcaseStoryRows(${DECL_REL})`;
  const code = maskStringLiterals(declarationText);
  if (code.trim() === '') {
    fail(
      `${DECL_REL}: empty or comment-only search space - the reader refuses to pass over nothing`,
    );
  }
  const pattern = new RegExp(`\\bconst\\s+${DECLARATION_NAME}\\b`, 'g');
  const matches = [...code.matchAll(pattern)];
  if (matches.length === 0) {
    fail(
      `${name}: no ${DECLARATION_NAME} declaration in code - a quotation inside a string literal or a comment is a citation, not a declaration`,
    );
  }
  if (matches.length > 1) {
    fail(
      `${name}: ${String(matches.length)} ${DECLARATION_NAME} declarations in code where one is expected`,
    );
  }
  const from = matches[0].index ?? 0;
  const equals = assignmentEquals(code, from);
  if (equals < 0) fail(`${name}: ${DECLARATION_NAME} carries no assignment`);
  const open = skipSpace(code, equals + 1);
  if (code[open] !== '[')
    fail(`${name}: ${DECLARATION_NAME} is not an array literal`);
  const close = matchingBracket(code, open);
  const spans = splitMembers(code, open + 1, close).filter(
    (span) => code.slice(span.start, span.end).trim() !== '',
  );
  if (spans.length === 0) {
    fail(
      `${DECLARATION_NAME} declares zero rows: the declaration carries no row, and an empty inventory is refused rather than walked`,
    );
  }
  /** @type {Array<{ surface: string, story: string }>} */
  const rows = [];
  for (const [index, span] of spans.entries()) {
    const braceStart = code.indexOf('{', span.start);
    if (braceStart < 0 || braceStart >= span.end) {
      fail(
        `${name}: ${DECLARATION_NAME} carries an entry at offset ${String(span.start)} that is not an object literal, so its story cannot be read`,
      );
    }
    const braceClose = matchingBracket(code, braceStart);
    /** @type {Record<string, string>} */
    const row = {};
    for (const part of splitMembers(code, braceStart + 1, braceClose)) {
      const start = skipSpace(code, part.start);
      if (start >= part.end) continue;
      const keyMatch = /^([A-Za-z_$][\w$]*)\s*:/.exec(
        code.slice(start, part.end),
      );
      if (keyMatch === null) {
        fail(
          `${name}: ${DECLARATION_NAME} row ${String(index + 1)} carries a member at offset ${String(start)} that names no field`,
        );
      }
      const key = keyMatch[1] ?? '';
      if (key !== 'surface' && key !== 'story') continue;
      const colon = start + keyMatch[0].length - 1;
      row[key] = readQuotedAt(declarationText, colon + 1, name).value;
    }
    if (typeof row.surface !== 'string' || row.surface === '') {
      fail(
        `${name}: ${DECLARATION_NAME} row ${String(index + 1)} carries no surface string`,
      );
    }
    if (typeof row.story !== 'string' || row.story === '') {
      fail(
        `${name}: ${DECLARATION_NAME} row ${String(index + 1)} carries no story string`,
      );
    }
    rows.push({ surface: row.surface, story: row.story });
  }
  return rows;
}

// ------------------------------------------------------------ glob matching ----

/** @param {string} glob @returns {RegExp} */
function globToRegExp(glob) {
  let out = '^';
  for (let index = 0; index < glob.length; index += 1) {
    const ch = glob[index];
    if (ch === '*') {
      if (glob[index + 1] === '*') {
        if (glob[index + 2] === '/') {
          out += '(?:.*/)?';
          index += 2;
        } else {
          out += '.*';
          index += 1;
        }
      } else {
        out += '[^/]*';
      }
    } else if ('\\^$.|?+()[]{}'.includes(ch)) {
      out += `\\${ch}`;
    } else {
      out += ch;
    }
  }
  return new RegExp(`${out}$`);
}

/** @param {string} base @param {string} file @returns {string | null} */
function relativeToBase(base, file) {
  const normalized = path.posix.normalize(base === '' ? '.' : base);
  if (normalized === '.') return file;
  if (!file.startsWith(`${normalized}/`)) return null;
  return file.slice(normalized.length + 1);
}

/**
 * The stage, script or corpus runner one chain glob was read from.
 * @param {string} glob
 * @param {Record<string, unknown>} scripts
 * @returns {string}
 */
function locateGlobSource(glob, scripts) {
  const quoted = `"${glob}"`;
  for (const [name, value] of Object.entries(scripts)) {
    if (typeof value === 'string' && value.includes(quoted)) {
      return `${PACKAGE_REL} scripts.${name}`;
    }
  }
  return `${CORPUS_REL} held-out corpus glob (CORPUS_SEGMENTS and SUITE_SUFFIX)`;
}

// ------------------------------------------------------------- target scan ----

/**
 * Every Storybook runner, addon or `test:stories` token any target name, executor or option of the
 * panel project carries, each naming the target option trail it sits at.
 * @param {any} project
 * @returns {Array<{ trail: string, value: unknown, tokens: string[] }>}
 */
function targetTokenHits(project) {
  const targets =
    project !== null &&
    typeof project === 'object' &&
    project.targets !== null &&
    typeof project.targets === 'object' &&
    !Array.isArray(project.targets)
      ? project.targets
      : {};
  /** @type {Array<{ trail: string, value: unknown, tokens: string[] }>} */
  const hits = [];
  /** @param {unknown} value @param {string} trail @returns {void} */
  const visit = (value, trail) => {
    if (typeof value === 'string') {
      const tokens = runnerTokensIn(value);
      if (tokens.length === 0 && /storybook/i.test(value))
        tokens.push('storybook');
      if (tokens.length > 0) hits.push({ trail, value, tokens });
      return;
    }
    if (Array.isArray(value)) {
      value.forEach((item, index) => visit(item, `${trail}[${String(index)}]`));
      return;
    }
    if (value !== null && typeof value === 'object') {
      for (const [key, child] of Object.entries(value)) {
        const nextTrail = `${trail}.${key}`;
        const keyTokens = runnerTokensIn(key);
        if (keyTokens.length === 0 && /storybook/i.test(key)) {
          keyTokens.push('storybook');
        }
        if (keyTokens.length > 0) {
          hits.push({ trail: nextTrail, value: key, tokens: keyTokens });
        }
        visit(child, nextTrail);
      }
    }
  };
  for (const [name, target] of Object.entries(targets)) {
    const nameTokens = runnerTokensIn(name);
    if (nameTokens.length === 0 && /storybook|test:stories/i.test(name)) {
      nameTokens.push(name);
    }
    if (nameTokens.length > 0) {
      hits.push({ trail: `targets.${name}`, value: name, tokens: nameTokens });
    }
    visit(target, `targets.${name}`);
  }
  return hits;
}

// ------------------------------------------------------- showcase text scan ----

/**
 * Refuse one showcase story text or the declaration carrying a `play` function, an interaction
 * test or a Storybook import, naming the file and the token found.
 * @param {string} kind
 * @param {string} file
 * @param {string} text
 * @returns {{ kind: string, file: string, tokensChecked: number }}
 */
function scanShowcaseText(kind, file, text) {
  const code = maskStringLiterals(text);
  if (code.trim() === '') {
    fail(
      `${file}: empty or comment-only search space - the reader refuses to pass over nothing`,
    );
  }
  for (const entry of PLAY_PATTERNS) {
    if (entry.pattern.test(code)) {
      fail(
        `the showcase ${kind} ${JSON.stringify(file)} carries a play function token ${JSON.stringify(entry.token)}: no showcase story, and no declaration, may carry a play function or an interaction test`,
      );
    }
  }
  for (const entry of INTERACTION_PATTERNS) {
    if (entry.pattern.test(code)) {
      fail(
        `the showcase ${kind} ${JSON.stringify(file)} carries an interaction test token ${JSON.stringify(entry.token)}: no showcase story, and no declaration, may carry a play function or an interaction test`,
      );
    }
  }
  const stripped = stripComments(text, `${kind} ${file}`);
  const refs = storybookRefsIn(stripped);
  if (refs.length > 0) {
    fail(
      `the showcase ${kind} ${JSON.stringify(file)} carries the Storybook import token ${JSON.stringify(refs[0])}: no showcase story, and no declaration, may import or name any @storybook/* package`,
    );
  }
  return {
    kind,
    file,
    tokensChecked:
      PLAY_PATTERNS.length + INTERACTION_PATTERNS.length + refs.length,
  };
}

// ------------------------------------------------------------- the SC3 check ----

/**
 * Everything SC3 asserts over one set of handable texts. The real run passes the committed files;
 * every mutant passes an in-memory copy with one text moved, so the same check proves each rule
 * bites. Nothing here writes a file, builds anything or starts a server, watcher or port.
 *
 * @param {{ packageJson: string, project: string, corpus: string, declaration: string, stories: Map<string, string | null>, storybookMain: string, storybookPreview: string }} inputs
 * @returns {{ stages: string[], globs: string[], storybookStages: string[], panelInclude: string[], panelExclude: string[], globsExamined: Array<{ glob: string, base: string, source: string }>, storyFiles: string[], applications: Array<{ file: string, glob: string, base: string, source: string, matched: boolean }>, storyMatches: Array<{ file: string, glob: string, base: string, source: string }>, rows: Array<{ surface: string, story: string }>, storyScans: Array<{ kind: string, file: string, tokensChecked: number }>, declarationScan: { kind: string, file: string, tokensChecked: number }, scriptsScanned: number, configScanned: string[] }}
 */
function verifyTestChain(inputs) {
  const packageJson = requireNonEmptyText(
    inputs.packageJson,
    PACKAGE_REL,
    'package.json text',
  );
  const project = requireNonEmptyText(
    inputs.project,
    PROJECT_REL,
    'panel project text',
  );
  const corpus = requireNonEmptyText(
    inputs.corpus,
    CORPUS_REL,
    'held-out corpus runner text',
  );
  const declaration = requireNonEmptyText(
    inputs.declaration,
    DECL_REL,
    'showcase declaration text',
  );
  const storybookMain = requireNonEmptyText(
    inputs.storybookMain,
    MAIN_REL,
    'Storybook main configuration text',
  );
  const storybookPreview = requireNonEmptyText(
    inputs.storybookPreview,
    PREVIEW_REL,
    'Storybook preview configuration text',
  );
  if (!(inputs.stories instanceof Map)) {
    fail(
      'the showcase story text map is missing: 0 story file(s) were handed, so no story could be scanned',
    );
  }

  // The test chain: package.json's scripts.test and every stage it calls, the panel test target's
  // include and exclude, and the held-out corpus glob derived from the corpus runner's own text.
  let chain;
  try {
    chain = readTestChain(packageJson, project, corpus);
  } catch (error) {
    const message = messageOf(error);
    const prefix = /panelProjectText/.test(message)
      ? PROJECT_REL
      : /corpusText/.test(message)
        ? CORPUS_REL
        : PACKAGE_REL;
    fail(`${prefix}: the test chain cannot be read - ${message}`);
  }
  if (!Array.isArray(chain.stages) || chain.stages.length === 0) {
    fail(
      `${PACKAGE_REL}: the test chain carries 0 readable test stage(s), so no stage was examined and the chain is refused rather than passed over nothing`,
    );
  }
  if (!Array.isArray(chain.globs) || chain.globs.length === 0) {
    fail(
      `${PACKAGE_REL}: the test chain carries 0 readable glob(s) over its ${String(chain.stages.length)} stage(s) (${chain.stages.map((stage) => JSON.stringify(stage)).join(' | ')}), so no glob was examined and the chain is refused rather than passed over nothing`,
    );
  }

  // No stage of the chain names a Storybook runner or a test:stories stage.
  for (const stage of chain.stages) {
    const tokens = runnerTokensIn(stage);
    if (tokens.length > 0) {
      fail(
        `the npm test chain stage ${JSON.stringify(stage)} names ${tokens.join(', ')}: no test-storybook, storybook test, @storybook/addon-vitest, @storybook/test-runner or test:stories stage may run in npm test`,
      );
    }
  }
  if (
    Array.isArray(chain.storybookStages) &&
    chain.storybookStages.length > 0
  ) {
    fail(
      `${PACKAGE_REL}: the npm test chain carries ${String(chain.storybookStages.length)} Storybook test runner stage(s): ${chain.storybookStages.join(' | ')}`,
    );
  }

  // No npm script names a Storybook runner or a test:stories script.
  let packageObject;
  try {
    packageObject = JSON.parse(packageJson);
  } catch (error) {
    fail(`${PACKAGE_REL}: not one JSON document - ${messageOf(error)}`);
  }
  const scripts =
    packageObject !== null &&
    typeof packageObject === 'object' &&
    packageObject.scripts !== null &&
    typeof packageObject.scripts === 'object' &&
    !Array.isArray(packageObject.scripts)
      ? packageObject.scripts
      : {};
  const scriptNames = Object.keys(scripts);
  if (scriptNames.length === 0) {
    fail(
      `${PACKAGE_REL}: the scripts block declares 0 script(s), so the script scan is refused rather than passed over nothing`,
    );
  }
  for (const [name, value] of Object.entries(scripts)) {
    if (/storybook/i.test(name) || /\btest:stories\b/.test(name)) {
      fail(
        `${PACKAGE_REL}: the script ${JSON.stringify(name)} names a Storybook runner or a test:stories stage, which the chain may not carry`,
      );
    }
    if (typeof value === 'string') {
      const tokens = runnerTokensIn(value);
      if (tokens.length > 0) {
        fail(
          `${PACKAGE_REL}: the script ${JSON.stringify(name)} names ${tokens.join(', ')}: no Storybook runner or test:stories script may sit in package.json`,
        );
      }
    }
  }

  // No Storybook configuration names a Storybook addon or runner.
  const configScanned = [MAIN_REL, PREVIEW_REL];
  for (const [rel, text] of [
    [MAIN_REL, storybookMain],
    [PREVIEW_REL, storybookPreview],
  ]) {
    const stripped = stripComments(text, rel);
    const tokens = runnerTokensIn(stripped);
    if (tokens.length > 0) {
      fail(
        `the configuration ${rel} names ${tokens.join(', ')}: no npm script or configuration may name a Storybook addon or runner`,
      );
    }
  }

  // The panel project: its source root and no target option or executor naming a Storybook runner.
  let projectObject;
  try {
    projectObject = JSON.parse(project);
  } catch (error) {
    fail(`${PROJECT_REL}: not one JSON document - ${messageOf(error)}`);
  }
  const sourceRoot =
    projectObject !== null &&
    typeof projectObject === 'object' &&
    typeof projectObject.sourceRoot === 'string' &&
    projectObject.sourceRoot !== ''
      ? projectObject.sourceRoot
      : null;
  if (sourceRoot === null) {
    fail(
      `${PROJECT_REL}: the project declares no sourceRoot, so the panel test target include cannot be applied to the panel source tree`,
    );
  }
  const targetHits = targetTokenHits(projectObject);
  if (targetHits.length > 0) {
    const first = targetHits[0];
    fail(
      `${PROJECT_REL}: the target option ${JSON.stringify(first.trail)} names ${first.tokens.join(', ')} (read ${JSON.stringify(first.value)}): no panel test target option or executor may wire a Storybook runner or a test:stories stage`,
    );
  }

  // The measured chain: five stages and the six globs, each read.
  if (chain.stages.length !== EXPECTED_STAGES) {
    fail(
      `${PACKAGE_REL}: the test chain carries ${String(chain.stages.length)} stage(s) where the measured chain carries ${String(EXPECTED_STAGES)}: ${chain.stages.map((stage) => JSON.stringify(stage)).join(' | ')}`,
    );
  }
  for (const expected of EXPECTED_GLOBS) {
    if (!chain.globs.includes(expected)) {
      fail(
        `${PACKAGE_REL}: the test chain carries no glob ${JSON.stringify(expected)}, so its glob list cannot be read as the measured six-glob list (read ${JSON.stringify(chain.globs)})`,
      );
    }
  }
  for (const glob of chain.globs) {
    if (!EXPECTED_GLOBS.includes(glob)) {
      fail(
        `${PACKAGE_REL}: the test chain carries the glob ${JSON.stringify(glob)}, which the measured six chain globs do not carry (read ${JSON.stringify(chain.globs)})`,
      );
    }
  }

  // The panel test target include and exclude: both non-empty and readable.
  const panelInclude = Array.isArray(chain.panelTestTarget?.include)
    ? chain.panelTestTarget.include
    : [];
  const panelExclude = Array.isArray(chain.panelTestTarget?.exclude)
    ? chain.panelTestTarget.exclude
    : [];
  if (panelInclude.length === 0) {
    fail(
      `${PROJECT_REL}: the test target include list is empty, so the panel test include cannot be read`,
    );
  }
  if (!panelInclude.includes('**/*.spec.ts')) {
    fail(
      `${PROJECT_REL}: the test target include list carries no **/*.spec.ts glob (read ${JSON.stringify(panelInclude)}), so the panel test include cannot be read`,
    );
  }
  if (!panelExclude.includes('**/*.node.test.ts')) {
    fail(
      `${PROJECT_REL}: the test target exclude list carries no **/*.node.test.ts glob (read ${JSON.stringify(panelExclude)}), so the panel test exclude cannot be read`,
    );
  }

  // The six showcase story files, derived from the declaration rather than spelled here.
  const rows = readShowcaseStoryRows(declaration);
  if (rows.length !== EXPECTED_STORY_FILES) {
    fail(
      `${DECL_REL}: ${DECLARATION_NAME} carries ${String(rows.length)} row(s) where the ${String(EXPECTED_STORY_FILES)} showcase story files are expected: ${rows.map((row) => `${row.surface} -> ${row.story}`).join(', ')}`,
    );
  }
  const storyFiles = rows.map((row) => row.story);
  const duplicateStories = storyFiles.filter(
    (file, index) => storyFiles.indexOf(file) !== index,
  );
  if (duplicateStories.length > 0) {
    fail(
      `${DECL_REL}: ${DECLARATION_NAME} names the same showcase story file more than once: ${[...new Set(duplicateStories)].join(', ')}`,
    );
  }
  // Every glob the chain carries, the panel include over the panel source root and the panel
  // exclude, applied to every one of the six showcase story file paths: zero matches.
  const globEntries = [];
  for (const glob of chain.globs) {
    globEntries.push({
      glob,
      base: '',
      source: locateGlobSource(glob, scripts),
      excludes: false,
    });
  }
  for (const glob of panelInclude) {
    globEntries.push({
      glob,
      base: sourceRoot,
      source: `${PROJECT_REL} test target include`,
      excludes: true,
    });
  }
  for (const glob of panelExclude) {
    globEntries.push({
      glob,
      base: sourceRoot,
      source: `${PROJECT_REL} test target exclude`,
      excludes: false,
    });
  }
  const excludeEntries = panelExclude.map((glob) => ({
    glob,
    base: sourceRoot,
  }));
  const applications = [];
  const storyMatches = [];
  for (const file of storyFiles) {
    for (const entry of globEntries) {
      const relative = relativeToBase(entry.base, file);
      let matched = false;
      if (relative !== null && globToRegExp(entry.glob).test(relative)) {
        matched = true;
        if (entry.excludes) {
          matched = !excludeEntries.some((exclude) => {
            const excluded = relativeToBase(exclude.base, file);
            return (
              excluded !== null && globToRegExp(exclude.glob).test(excluded)
            );
          });
        }
      }
      applications.push({
        file,
        glob: entry.glob,
        base: entry.base,
        source: entry.source,
        matched,
      });
      if (matched) {
        storyMatches.push({
          file,
          glob: entry.glob,
          base: entry.base,
          source: entry.source,
        });
      }
    }
  }
  if (applications.length === 0) {
    fail(
      `the glob application search space is empty: ${String(storyFiles.length)} story file(s) x ${String(globEntries.length)} glob(s), so a zero-match reading would pass over nothing`,
    );
  }
  if (storyMatches.length > 0) {
    const first = storyMatches[0];
    const matched = [
      ...new Set(
        storyMatches.map((entry) =>
          entry.file === first.file && entry.glob === first.glob
            ? ''
            : `${entry.file} matched by ${entry.glob}`,
        ),
      ),
    ].filter((entry) => entry !== '');
    fail(
      `the test chain glob ${JSON.stringify(first.glob)} (${first.source}${first.base === '' ? '' : `, base ${JSON.stringify(first.base)}`}) matches the showcase story file ${JSON.stringify(first.file)}: no chain glob may match a showcase story file, so npm test runs no showcase story${matched.length > 0 ? ` (also matched: ${matched.join('; ')})` : ''}`,
    );
  }
  if (
    panelInclude.length !== EXPECTED_PANEL_INCLUDE.length ||
    panelInclude.some((glob, index) => glob !== EXPECTED_PANEL_INCLUDE[index])
  ) {
    fail(
      `${PROJECT_REL}: the test target include list reads ${JSON.stringify(panelInclude)} where the measured panel include is ${JSON.stringify(EXPECTED_PANEL_INCLUDE)}`,
    );
  }
  if (
    panelExclude.length !== EXPECTED_PANEL_EXCLUDE.length ||
    panelExclude.some((glob, index) => glob !== EXPECTED_PANEL_EXCLUDE[index])
  ) {
    fail(
      `${PROJECT_REL}: the test target exclude list reads ${JSON.stringify(panelExclude)} where the measured panel exclude is ${JSON.stringify(EXPECTED_PANEL_EXCLUDE)}`,
    );
  }

  // Every story file read through the shared reader and scanned for a play function, an interaction
  // test or a Storybook import; the declaration scanned for the same tokens. A story file the
  // declaration names that is absent from the tree is refused naming the file.
  const storyScans = [];
  for (const row of rows) {
    const text = inputs.stories.get(row.story);
    if (typeof text !== 'string') {
      fail(
        `${DECL_REL}: the row ${JSON.stringify(row.surface)} names the showcase story file ${JSON.stringify(row.story)}, which does not exist in the tree, so no story file was read for it`,
      );
    }
    try {
      readStory(text);
    } catch (error) {
      fail(
        `${row.story}: the showcase story cannot be read - ${messageOf(error)}`,
      );
    }
    storyScans.push(scanShowcaseText('story file', row.story, text));
  }
  const declarationScan = scanShowcaseText(
    'declaration',
    DECL_REL,
    declaration,
  );

  return {
    stages: chain.stages,
    globs: chain.globs,
    storybookStages: Array.isArray(chain.storybookStages)
      ? chain.storybookStages
      : [],
    panelInclude,
    panelExclude,
    globsExamined: globEntries.map((entry) => ({
      glob: entry.glob,
      base: entry.base,
      source: entry.source,
    })),
    storyFiles,
    applications,
    storyMatches,
    rows,
    storyScans,
    declarationScan,
    scriptsScanned: scriptNames.length,
    configScanned,
  };
}

// ----------------------------------------------------------- the real inputs ----

/** @type {ReturnType<typeof realInputs> | null} */
let REAL = null;

/**
 * The committed texts this suite reads, read once and hashed at first read: package.json, the
 * panel project, the held-out corpus runner, the Storybook configuration pair, the one showcase
 * declaration and the six showcase story files it names.
 */
function realInputs() {
  if (REAL !== null) return REAL;
  const packageJson = readReal(PACKAGE_REL);
  const project = readReal(PROJECT_REL);
  const corpus = readReal(CORPUS_REL);
  const declaration = readReal(DECL_REL);
  const storybookMain = readReal(MAIN_REL);
  const storybookPreview = readReal(PREVIEW_REL);
  const rows = readShowcaseStoryRows(declaration);
  /** @type {Map<string, string | null>} */
  const stories = new Map();
  for (const row of rows) {
    stories.set(row.story, readRealOrNull(row.story));
  }
  REAL = {
    packageJson,
    project,
    corpus,
    declaration,
    storybookMain,
    storybookPreview,
    stories,
  };
  return REAL;
}

/**
 * One in-memory copy of the handable inputs: the stories map cloned so a mutant never moves the
 * real inputs, and the tree is never written.
 * @param {ReturnType<typeof realInputs>} inputs
 * @returns {ReturnType<typeof realInputs>}
 */
function cloneInputs(inputs) {
  return { ...inputs, stories: new Map(inputs.stories) };
}

// ------------------------------------------------------------- mutant helpers ----

/**
 * One JSON text mutated in memory by `mutate`, asserted to have moved.
 * @param {string} text
 * @param {(parsed: any) => void} mutate
 * @param {string} label
 * @returns {string}
 */
function mutateJson(text, mutate, label) {
  const parsed = JSON.parse(text);
  mutate(parsed);
  const mutated = `${JSON.stringify(parsed, null, 2)}\n`;
  assert.notEqual(
    mutated,
    text,
    `${label}: the mutation must move the JSON text`,
  );
  return mutated;
}

/**
 * The declaration text with one row's story path renamed, asserted to have moved.
 * @param {string} declaration
 * @param {string} from
 * @param {string} to
 * @returns {string}
 */
function renameStory(declaration, from, to) {
  const quoted = `'${from}'`;
  assert.ok(
    declaration.includes(quoted),
    `the declaration carries no story path ${JSON.stringify(from)} to rename`,
  );
  const mutated = declaration.replace(quoted, `'${to}'`);
  assert.notEqual(
    mutated,
    declaration,
    `renaming ${from} to ${to} must move the declaration text`,
  );
  return mutated;
}

/**
 * Run one check that must refuse, returning the refusal it threw.
 * @param {() => unknown} fn
 * @param {string} label
 * @returns {Error}
 */
function reddens(fn, label) {
  let error = null;
  try {
    fn();
  } catch (caught) {
    error = caught;
  }
  assert.ok(
    error !== null,
    `${label}: the check passed where a refusal is owed`,
  );
  return error instanceof Error ? error : new Error(String(error));
}

/**
 * Assert a refusal names each of the expected strings.
 * @param {string[]} names
 * @param {Error} failure
 * @param {string} label
 */
function assertNames(names, failure, label) {
  for (const name of names) {
    assert.ok(
      failure.message.includes(name),
      `${label}: the refusal must name ${JSON.stringify(name)}; it produced ${JSON.stringify(failure.message.slice(0, 400))}`,
    );
  }
}

// ------------------------------------------------------------------- the suite ----

test('the test chain enumerates its five stages and six globs, reads the panel test target include and exclude, and states the six showcase story files every glob was applied to', (t) => {
  const inputs = realInputs();
  const reading = verifyTestChain(inputs);
  assert.equal(
    reading.stages.length,
    EXPECTED_STAGES,
    `the test chain must carry ${String(EXPECTED_STAGES)} stage(s), read ${String(reading.stages.length)}`,
  );
  assert.deepEqual(
    reading.globs,
    EXPECTED_GLOBS,
    `the test chain must carry the measured six globs ${JSON.stringify(EXPECTED_GLOBS)}, read ${JSON.stringify(reading.globs)}`,
  );
  assert.deepEqual(
    reading.panelInclude,
    EXPECTED_PANEL_INCLUDE,
    `the panel test target include must read ${JSON.stringify(EXPECTED_PANEL_INCLUDE)}`,
  );
  assert.deepEqual(
    reading.panelExclude,
    EXPECTED_PANEL_EXCLUDE,
    `the panel test target exclude must read ${JSON.stringify(EXPECTED_PANEL_EXCLUDE)}`,
  );
  assert.equal(
    reading.storyFiles.length,
    EXPECTED_STORY_FILES,
    `the declaration must name ${String(EXPECTED_STORY_FILES)} showcase story files`,
  );
  assert.equal(
    reading.storyMatches.length,
    0,
    `no chain glob may match a showcase story file, read ${JSON.stringify(reading.storyMatches)}`,
  );
  for (const stage of reading.stages) t.diagnostic(`stage: ${stage}`);
  for (const entry of reading.globsExamined) {
    t.diagnostic(
      `glob: ${entry.glob} (base ${entry.base === '' ? '.' : entry.base}, ${entry.source})`,
    );
  }
  for (const file of reading.storyFiles) {
    t.diagnostic(`showcase story file applied: ${file}`);
  }
  t.diagnostic(
    `${String(reading.stages.length)} stage(s), ${String(reading.globsExamined.length)} glob(s) (${String(reading.globs.length)} chain globs, ${String(reading.panelInclude.length)} panel include, ${String(reading.panelExclude.length)} panel exclude) and ${String(reading.storyFiles.length)} showcase story file(s): ${String(reading.applications.length)} application(s), ${String(reading.storyMatches.length)} match(es)`,
  );
});

test('no chain glob matches a showcase story: every glob applied to every story path yields zero matches and the .stories.ts suffix is matched by none of them (E12)', (t) => {
  const inputs = realInputs();
  const reading = verifyTestChain(inputs);
  for (const file of reading.storyFiles) {
    assert.ok(
      file.endsWith('.stories.ts'),
      `${file} must carry the .stories.ts suffix no chain glob matches`,
    );
  }
  assert.equal(
    reading.applications.length,
    reading.storyFiles.length * reading.globsExamined.length,
    'every glob must be applied to every showcase story file',
  );
  for (const application of reading.applications) {
    assert.equal(
      application.matched,
      false,
      `${application.file} must not be matched by ${application.glob} (${application.source})`,
    );
  }
  const perGlob = reading.globsExamined.map((entry) => {
    const matched = reading.applications.filter(
      (application) =>
        application.glob === entry.glob &&
        application.source === entry.source &&
        application.matched,
    ).length;
    return `${entry.glob} @ ${entry.base === '' ? '.' : entry.base}: ${String(matched)} match(es) over ${String(reading.storyFiles.length)} file(s)`;
  });
  for (const line of perGlob) t.diagnostic(line);
  t.diagnostic(
    `0 chain glob matches over ${String(reading.storyFiles.length)} showcase story files: ${reading.storyFiles.join(', ')}`,
  );
});

test('no npm script or configuration names a Storybook runner or addon, and no test:stories script exists (E11, E13)', (t) => {
  const inputs = realInputs();
  const reading = verifyTestChain(inputs);
  assert.equal(
    reading.storybookStages.length,
    0,
    `the npm test chain must carry 0 Storybook stage(s), read ${JSON.stringify(reading.storybookStages)}`,
  );
  assert.ok(
    reading.scriptsScanned > 0,
    'the npm script scan must examine at least one script',
  );
  assert.deepEqual(
    reading.configScanned,
    [MAIN_REL, PREVIEW_REL],
    `the configuration scan must examine ${MAIN_REL} and ${PREVIEW_REL}`,
  );
  t.diagnostic(
    `${String(reading.scriptsScanned)} npm script(s) over ${String(reading.stages.length)} test chain stage(s) scanned: no test-storybook, storybook test, @storybook/addon-vitest, @storybook/test-runner or test:stories name; ${reading.configScanned.join(' and ')} carried no Storybook addon or runner token`,
  );
});

test('the six showcase story files and the declaration carry no play function, interaction test or Storybook import (SC3; AC4)', (t) => {
  const inputs = realInputs();
  const reading = verifyTestChain(inputs);
  assert.equal(
    reading.storyScans.length,
    EXPECTED_STORY_FILES,
    `the scan must examine ${String(EXPECTED_STORY_FILES)} showcase story files`,
  );
  for (const scan of reading.storyScans) {
    t.diagnostic(
      `${scan.file}: no play function, no interaction test, no @storybook/* import`,
    );
  }
  t.diagnostic(
    `${reading.declarationScan.file}: read as the declaration, no play function, no interaction test, no @storybook/* import`,
  );
});

test('a Storybook test stage wired into scripts.test reddens naming the stage it added (E11, E13)', (t) => {
  const inputs = realInputs();
  const cases = [
    {
      label: 'a test-storybook stage',
      mutate: (/** @type {any} */ pkg) => {
        pkg.scripts.test = `${pkg.scripts.test} && npx test-storybook`;
      },
      expect: ['npx test-storybook', 'test-storybook'],
    },
    {
      label: 'a storybook test stage',
      mutate: (/** @type {any} */ pkg) => {
        pkg.scripts.test = `${pkg.scripts.test} && npx storybook test`;
      },
      expect: ['npx storybook test', 'storybook test'],
    },
    {
      label: 'an @storybook/addon-vitest stage',
      mutate: (/** @type {any} */ pkg) => {
        pkg.scripts.test = `${pkg.scripts.test} && npx vitest run --project @storybook/addon-vitest`;
      },
      expect: [
        '@storybook/addon-vitest',
        'npx vitest run --project @storybook/addon-vitest',
      ],
    },
    {
      label: 'an @storybook/test-runner stage',
      mutate: (/** @type {any} */ pkg) => {
        pkg.scripts.test = `${pkg.scripts.test} && npx playwright test --config @storybook/test-runner`;
      },
      expect: [
        '@storybook/test-runner',
        'npx playwright test --config @storybook/test-runner',
      ],
    },
  ];
  for (const one of cases) {
    const packageJson = mutateJson(inputs.packageJson, one.mutate, one.label);
    const failure = reddens(
      () => verifyTestChain({ ...cloneInputs(inputs), packageJson }),
      one.label,
    );
    assertNames(one.expect, failure, one.label);
    t.diagnostic(`${one.label} mutant red: ${failure.message.slice(0, 260)}`);
  }
});

test('a test:stories script added to package.json reddens naming the script (E11, E13)', (t) => {
  const inputs = realInputs();
  const cases = [
    {
      label: 'a test:stories script',
      mutate: (/** @type {any} */ pkg) => {
        pkg.scripts['test:stories'] = 'npx vitest run --project storybook';
      },
      expect: ['test:stories'],
    },
    {
      label: 'a test:stories stage wired into scripts.test',
      mutate: (/** @type {any} */ pkg) => {
        pkg.scripts['test:stories'] = 'npx vitest run --project storybook';
        pkg.scripts.test = `${pkg.scripts.test} && npm run test:stories`;
      },
      expect: ['npm run test:stories', 'test:stories'],
    },
  ];
  for (const one of cases) {
    const packageJson = mutateJson(inputs.packageJson, one.mutate, one.label);
    const failure = reddens(
      () => verifyTestChain({ ...cloneInputs(inputs), packageJson }),
      one.label,
    );
    assertNames(one.expect, failure, one.label);
    t.diagnostic(`${one.label} mutant red: ${failure.message.slice(0, 260)}`);
  }
});

test('a runner wired into the panel test target reddens naming the target option, and a stories glob added to the panel include reddens naming the file and the glob (E11, E12)', (t) => {
  const inputs = realInputs();
  const targetCases = [
    {
      label: 'a runner option on the panel test target',
      mutate: (/** @type {any} */ project) => {
        project.targets.test.options.runner = 'npx test-storybook';
      },
      expect: ['targets.test.options.runner', 'test-storybook'],
    },
    {
      label: 'an @storybook/test-runner executor on the panel test target',
      mutate: (/** @type {any} */ project) => {
        project.targets.test.executor = '@storybook/test-runner';
      },
      expect: ['targets.test.executor', '@storybook/test-runner'],
    },
  ];
  for (const one of targetCases) {
    const project = mutateJson(inputs.project, one.mutate, one.label);
    const failure = reddens(
      () => verifyTestChain({ ...cloneInputs(inputs), project }),
      one.label,
    );
    assertNames(one.expect, failure, one.label);
    t.diagnostic(`${one.label} mutant red: ${failure.message.slice(0, 260)}`);
  }

  const storiesInclude = mutateJson(
    inputs.project,
    (/** @type {any} */ project) => {
      project.targets.test.options.include.push('**/*.stories.ts');
    },
    'a stories glob added to the panel include',
  );
  const storyFiles = [...inputs.stories.keys()].sort();
  const firstStory = storyFiles[0] ?? '';
  assert.notEqual(firstStory, '', 'a first showcase story file');
  const includeFailure = reddens(
    () => verifyTestChain({ ...cloneInputs(inputs), project: storiesInclude }),
    'a stories glob added to the panel include',
  );
  assertNames(
    ['**/*.stories.ts', firstStory],
    includeFailure,
    'a stories glob added to the panel include',
  );
  t.diagnostic(
    `a stories glob added to the panel include mutant red: ${includeFailure.message.slice(0, 260)}`,
  );
});

test('E12: a showcase story named *.spec.ts under the panel app and one under src each redden naming the file and the glob that matched it', (t) => {
  const inputs = realInputs();
  const rows = readShowcaseStoryRows(inputs.declaration);
  const first = rows[0];
  assert.ok(first !== undefined, 'a first showcase row');
  const storyText = inputs.stories.get(first.story);
  assert.ok(
    typeof storyText === 'string',
    `the showcase story ${first.story} must exist in the tree`,
  );
  const cases = [
    {
      label: 'a *.spec.ts story under the panel app',
      file: 'apps/angular-ai-devtools/src/showcase/n1-update-cause.spec.ts',
      glob: '**/*.spec.ts',
    },
    {
      label: 'a *.spec.ts story under src',
      file: 'src/panel/n1-update-cause.spec.ts',
      glob: 'src/**/*.spec.ts',
    },
  ];
  for (const one of cases) {
    const declaration = renameStory(inputs.declaration, first.story, one.file);
    const stories = new Map(inputs.stories);
    stories.delete(first.story);
    stories.set(one.file, storyText);
    const failure = reddens(
      () =>
        verifyTestChain({
          ...cloneInputs(inputs),
          declaration,
          stories,
        }),
      one.label,
    );
    assertNames([one.file, one.glob], failure, one.label);
    t.diagnostic(`${one.label} mutant red: ${failure.message.slice(0, 260)}`);
  }
});

test('E13: a chain whose stage list or glob list cannot be read, or that carries no readable test stage, is refused naming the missing text', (t) => {
  const inputs = realInputs();
  const cases = [
    {
      label: 'an empty package.json text',
      mutate: () => ({ packageJson: '' }),
      expect: [PACKAGE_REL, 'empty'],
    },
    {
      label: 'a comment-only package.json text',
      mutate: () => ({ packageJson: '// nothing but a comment\n' }),
      expect: [PACKAGE_REL, 'not one JSON document'],
    },
    {
      label: 'a package.json with no test script',
      mutate: () => ({
        packageJson: mutateJson(
          inputs.packageJson,
          (/** @type {any} */ pkg) => {
            delete pkg.scripts.test;
          },
          'a package.json with no test script',
        ),
      }),
      expect: [PACKAGE_REL, 'no test script', 'zero stages'],
    },
    {
      label: 'a test script carrying no stage',
      mutate: () => ({
        packageJson: mutateJson(
          inputs.packageJson,
          (/** @type {any} */ pkg) => {
            pkg.scripts.test = '';
          },
          'a test script carrying no stage',
        ),
      }),
      expect: [PACKAGE_REL, 'no stage'],
    },
    {
      label: 'a test script running an undeclared script',
      mutate: () => ({
        packageJson: mutateJson(
          inputs.packageJson,
          (/** @type {any} */ pkg) => {
            pkg.scripts.test = 'npm run missing-stage';
          },
          'a test script running an undeclared script',
        ),
      }),
      expect: [PACKAGE_REL, 'missing-stage', 'does not declare'],
    },
    {
      label: 'a chain carrying zero globs',
      mutate: () => ({
        packageJson: mutateJson(
          inputs.packageJson,
          (/** @type {any} */ pkg) => {
            pkg.scripts.test = 'node scripts/run-user-scope-tests.mjs';
          },
          'a chain carrying zero globs',
        ),
      }),
      expect: [PACKAGE_REL, '0 readable glob', 'run-user-scope-tests'],
    },
    {
      label: 'an empty panel project text',
      mutate: () => ({ project: '' }),
      expect: [PROJECT_REL, 'empty'],
    },
    {
      label: 'a panel project with no test target',
      mutate: () => ({
        project: mutateJson(
          inputs.project,
          (/** @type {any} */ project) => {
            delete project.targets.test;
          },
          'a panel project with no test target',
        ),
      }),
      expect: [PROJECT_REL, 'no test target'],
    },
    {
      label: 'a panel test target with no include and exclude lists',
      mutate: () => ({
        project: mutateJson(
          inputs.project,
          (/** @type {any} */ project) => {
            delete project.targets.test.options.include;
          },
          'a panel test target with no include and exclude lists',
        ),
      }),
      expect: [PROJECT_REL, 'include and exclude'],
    },
    {
      label: 'a panel test target with an empty include list',
      mutate: () => ({
        project: mutateJson(
          inputs.project,
          (/** @type {any} */ project) => {
            project.targets.test.options.include = [];
          },
          'a panel test target with an empty include list',
        ),
      }),
      expect: [PROJECT_REL, 'include list is empty'],
    },
    {
      label: 'an empty held-out corpus runner',
      mutate: () => ({ corpus: '' }),
      expect: [CORPUS_REL, 'empty'],
    },
    {
      label: 'a comment-only held-out corpus runner',
      mutate: () => ({ corpus: '// nothing but a comment\n' }),
      expect: [CORPUS_REL, 'empty or comment-only'],
    },
  ];
  for (const one of cases) {
    const failure = reddens(
      () => verifyTestChain({ ...cloneInputs(inputs), ...one.mutate() }),
      one.label,
    );
    assertNames(one.expect, failure, one.label);
    t.diagnostic(`${one.label}: ${failure.message.slice(0, 220)}`);
  }
});

test('a play function, an interaction test or a Storybook import added to a showcase story reddens naming the file and the token it added (SC3; AC4)', (t) => {
  const inputs = realInputs();
  const first = readShowcaseStoryRows(inputs.declaration)[0];
  assert.ok(first !== undefined, 'a first showcase row');
  const storyText = inputs.stories.get(first.story);
  assert.ok(
    typeof storyText === 'string',
    `the showcase story ${first.story} must exist in the tree`,
  );
  const cases = [
    {
      label: 'a play function',
      addition: `\nexport const Played = {\n  args: {},\n  play: async () => {},\n};\n`,
      expect: [first.story, 'play'],
    },
    {
      label: 'an interaction test',
      addition: `\nexport const Interacting = { args: {} };\nconst probe = within(canvasElement);\n`,
      expect: [first.story, 'within('],
    },
    {
      label: 'a Storybook import',
      addition: `\nimport { Meta } from '@storybook/angular';\n`,
      expect: [first.story, '@storybook/angular'],
    },
  ];
  for (const one of cases) {
    const stories = new Map(inputs.stories);
    stories.set(first.story, `${storyText}${one.addition}`);
    const failure = reddens(
      () => verifyTestChain({ ...cloneInputs(inputs), stories }),
      one.label,
    );
    assertNames(one.expect, failure, one.label);
    t.diagnostic(`${one.label} mutant red: ${failure.message.slice(0, 260)}`);
  }
});

test('a Storybook addon name added to the Storybook configuration reddens naming the file and the token (SC3; AC4)', (t) => {
  const inputs = realInputs();
  const mutated = inputs.storybookMain.replace(
    'export default {',
    "export default {\n  addons: ['@storybook/addon-vitest'],",
  );
  assert.notEqual(
    mutated,
    inputs.storybookMain,
    'adding a Storybook addon must move the Storybook configuration text',
  );
  const failure = reddens(
    () => verifyTestChain({ ...cloneInputs(inputs), storybookMain: mutated }),
    'a Storybook addon name added to the Storybook configuration',
  );
  assertNames(
    [MAIN_REL, '@storybook/addon-vitest'],
    failure,
    'a Storybook addon name added to the Storybook configuration',
  );
  t.diagnostic(
    `a Storybook addon name added to the Storybook configuration mutant red: ${failure.message.slice(0, 260)}`,
  );
});

test('E14: the configuration, manifests and stories are static committed text read synchronously with no addon-vitest stage, watcher or port, and no test title or assertion claims a live surface', (t) => {
  const ownText = readReal(SUITE_REL);
  const stripped = stripComments(ownText, SUITE_REL);
  const code = maskStringLiterals(ownText);
  const titles = [...ownText.matchAll(/^test\(\s*'((?:\\.|[^'\\])*)'/gm)].map(
    (match) => match[1] ?? '',
  );
  const calls = [...code.matchAll(/^test\s*\(/gm)].length;
  assert.ok(
    calls > 0,
    'the suite declares 0 test call(s), so the title scan would pass over nothing',
  );
  assert.equal(
    titles.length,
    calls,
    `the suite declares ${String(calls)} test call(s) and ${String(titles.length)} readable test title(s), so every title is scanned`,
  );
  for (const entry of E14_CLAIM_PATTERNS) {
    const match = entry.pattern.exec(stripped);
    if (match !== null) {
      fail(
        `the suite asserts ${entry.what} in ${JSON.stringify(match[0])}: no test title or assertion may claim a live surface`,
      );
    }
  }
  const imports = [
    ...stripped.matchAll(/^[ \t]*import\b[\s\S]*?\bfrom\s*(['"])([^'"]+)\1/gm),
  ].map((match) => match[2] ?? '');
  assert.ok(
    imports.length > 0,
    'the suite imports 0 module(s), so the import scan would pass over nothing',
  );
  for (const specifier of imports) {
    assert.ok(
      ALLOWED_IMPORTS.includes(specifier),
      `${SUITE_REL} imports ${JSON.stringify(specifier)}; the suite reads committed text synchronously through ${ALLOWED_IMPORTS.join(', ')} only`,
    );
  }
  for (const [token, parts] of LIVE_NEEDLES) {
    const needle = parts.join('');
    if (stripped.includes(needle)) {
      fail(
        `the suite carries the live-surface token ${JSON.stringify(token)} and no live Storybook surface may be started by it`,
      );
    }
  }
  for (const title of titles) {
    t.diagnostic(`title scanned: ${title}`);
  }
  t.diagnostic(
    `E14: ${String(titles.length)} test title(s), ${String(imports.length)} static read import(s) and ${String(LIVE_NEEDLES.length)} live-surface needle(s) scanned; the configuration, manifests and stories are static committed text read synchronously, with no live Storybook surface, watcher or port`,
  );
});

test('an empty or comment-only search space is refused by name, and every reader the suite imports refuses one too', (t) => {
  const inputs = realInputs();
  for (const [what, text] of [
    ['the empty text', ''],
    [
      'a comment-only text',
      '// nothing but a comment\n/* and a block comment */\n',
    ],
    ['a whitespace-only text', '   \n\t\n'],
  ]) {
    assert.throws(
      () => readStory(text),
      /empty or comment-only search space/,
      `${what} must be refused by name by readStory`,
    );
    assert.throws(
      () => readTestChain(text, inputs.project, inputs.corpus),
      /empty search space|not one JSON document/,
      `${what} must be refused by name by readTestChain`,
    );
    assert.throws(
      () => stripComments(text, 'the suite reader'),
      /empty or comment-only search space/,
      `${what} must be refused by name by the comment stripper`,
    );
  }
  assert.throws(
    () => stripComments('// only a comment\n', 'the suite reader'),
    /empty or comment-only search space/,
    'a comment-only comment stripper search space must be refused by name',
  );
  for (const [label, override] of [
    ['an empty declaration', { declaration: '' }],
    ['a comment-only declaration', { declaration: '// only a comment\n' }],
    ['an empty Storybook main configuration', { storybookMain: '' }],
    [
      'a comment-only Storybook main configuration',
      { storybookMain: '// only a comment\n' },
    ],
    ['an empty Storybook preview configuration', { storybookPreview: '' }],
    [
      'a comment-only Storybook preview configuration',
      { storybookPreview: '// only a comment\n' },
    ],
  ]) {
    const failure = reddens(
      () => verifyTestChain({ ...cloneInputs(inputs), ...override }),
      label,
    );
    assert.ok(
      failure.message.includes('empty'),
      `${label}: the refusal must name the emptiness; it produced ${JSON.stringify(failure.message.slice(0, 300))}`,
    );
  }
  const storyText = inputs.stories.get([...inputs.stories.keys()][0] ?? '');
  assert.ok(
    typeof storyText === 'string',
    'a first showcase story file must exist in the tree',
  );
  const firstRel = [...inputs.stories.keys()][0] ?? '';
  const stories = new Map(inputs.stories);
  stories.set(firstRel, '// only a comment\n');
  const storyFailure = reddens(
    () => verifyTestChain({ ...cloneInputs(inputs), stories }),
    'a comment-only showcase story file',
  );
  assert.ok(
    storyFailure.message.includes(firstRel) &&
      storyFailure.message.includes('empty or comment-only'),
    `a comment-only story file refusal must name ${firstRel} and the emptiness; it produced ${JSON.stringify(storyFailure.message.slice(0, 300))}`,
  );
  const readers = readReal(READERS_REL);
  assert.ok(
    readers.includes('export function readTestChain'),
    `${READERS_REL} must carry the pure readTestChain reader this suite imports`,
  );
  assert.ok(
    readers.includes('export function readStory'),
    `${READERS_REL} must carry the pure readStory reader this suite imports`,
  );
  t.diagnostic(
    'empty, comment-only and whitespace-only search spaces refused by name by the readers and the check',
  );
});

test('every real file this suite read is byte-identical by sha256 at the end', (t) => {
  assert.ok(
    READ_HASHES.size > 0,
    'the suite read no real file, so the read-only pin would pass over nothing',
  );
  /** @type {string[]} */
  const moved = [];
  for (const [rel, before] of READ_HASHES) {
    const after = sha256(readFileSync(abs(rel)));
    if (after !== before) moved.push(`${rel}: ${before} -> ${after}`);
  }
  t.diagnostic(
    `${String(READ_HASHES.size)} real file(s) read, each byte-identical by sha256 at the end`,
  );
  assert.deepEqual(
    moved,
    [],
    `the suite wrote to the tree: ${moved.join('; ')}`,
  );
});
