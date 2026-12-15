/**
 * M074 T003 — SC2: the DevTools-panel limit is stated once, and the whole Playwright project is
 * scanned so no second place claims it.
 *
 * The search space is every file of `apps/angular-ai-devtools-extension-e2e/` — config, metadata
 * and every source file, comments included — enumerated from disk on every run, skipping
 * `node_modules`, `.git` and the Playwright output directories. `chrome.devtools` and `devtools://`
 * are each required to occur exactly once, inside the initializer of the one declaration of
 * `DEVTOOLS_PANEL_LIMIT`, and zero times anywhere else in the project. The constant is excluded by
 * its identifier and never by a line number (E6), so moving it opens no hole; every offending
 * occurrence is reported with the constant identifier, its repository-relative file path and its
 * 1-based line and line text.
 *
 * An empty or missing search space is an error naming the directory, never a pass (E7): the rule
 * `scripts/held-out-corpus.mjs:15-17` states ("An empty corpus is an error, never a pass"). The
 * scanner prints the search space it examined as a reading and the suite asserts its count is
 * non-zero.
 *
 * The mutants are applied to in-memory maps of relative path to source and to throwaway copies
 * under the OS temp directory removed in `finally`; the tree is never mutated, and the last test
 * proves the real project's bytes are unchanged.
 */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const SELF_PATH = fileURLToPath(import.meta.url);
const ROOT = resolve(dirname(SELF_PATH), '..');
const PROJECT_REL = 'apps/angular-ai-devtools-extension-e2e';
const PROJECT_DIR = join(ROOT, ...PROJECT_REL.split('/'));

const CONSTANT_IDENTIFIER = 'DEVTOOLS_PANEL_LIMIT';
const CONSTANT_REL = `${PROJECT_REL}/src/devtools-limit.ts`;
const RESTRICTED_TOKENS = Object.freeze(['chrome.devtools', 'devtools://']);

/** Directories the enumeration skips: dependencies, git internals and Playwright's output. */
const SKIPPED_DIRECTORIES = new Set([
  'node_modules',
  '.git',
  'test-results',
  'playwright-report',
  'blob-report',
  '.playwright',
]);

/** The declaration keyword and identifier, located by name and never by line number (E6). */
const DECLARATION_PATTERN = /(?:^|[^\w$])const\s+DEVTOOLS_PANEL_LIMIT\b/g;

// ---------------------------------------------------------------- helpers ----

/** @param {string} text @returns {string} */
function toPosix(text) {
  return text.split(sep).join('/');
}

/** @param {string} text @param {number} index @returns {number} */
function lineOfIndex(text, index) {
  return text.slice(0, index).split('\n').length;
}

/**
 * Every file under one project directory, recursively, skipping the declared directories. Returns
 * project-relative posix paths in sorted order; throws when the directory is missing or empty (E7).
 *
 * @param {string} projectDir absolute path
 * @param {string} dirLabel the directory as the reading names it
 * @returns {Array<{ rel: string, abs: string }>}
 */
function enumerateProject(projectDir, dirLabel) {
  if (!existsSync(projectDir) || !statSync(projectDir).isDirectory()) {
    throw new Error(
      `search space ${dirLabel} is missing: ${projectDir} is not a directory, and a check over a missing search space is an error, never a pass (E7)`,
    );
  }
  /** @type {Array<{ rel: string, abs: string }>} */
  const found = [];
  /** @param {string} directory @returns {void} */
  const walk = (directory) => {
    const entries = readdirSync(directory, { withFileTypes: true }).sort(
      (left, right) =>
        left.name < right.name ? -1 : left.name > right.name ? 1 : 0,
    );
    for (const entry of entries) {
      const abs = join(directory, entry.name);
      if (entry.isDirectory()) {
        if (SKIPPED_DIRECTORIES.has(entry.name)) continue;
        walk(abs);
        continue;
      }
      if (entry.isFile()) {
        found.push({ rel: toPosix(relative(projectDir, abs)), abs });
      }
    }
  };
  walk(projectDir);
  if (found.length === 0) {
    throw new Error(
      `search space ${dirLabel} (${projectDir}) yielded 0 files, and a check over an empty search space is an error, never a pass (E7)`,
    );
  }
  return found.sort((left, right) =>
    left.rel < right.rel ? -1 : left.rel > right.rel ? 1 : 0,
  );
}

/**
 * The character span of the initializer that follows one `const DEVTOOLS_PANEL_LIMIT` declaration:
 * from the `=` to the terminating top-level `;`. Quote, template, comment and bracket state is
 * tracked, so a `;` inside a string cannot end the span early.
 *
 * @param {string} text
 * @param {number} afterIdentifier index just past the identifier
 * @returns {{ start: number, end: number } | null}
 */
function initializerSpan(text, afterIdentifier) {
  let at = afterIdentifier;
  while (at < text.length && /\s/.test(text[at] ?? '')) at += 1;
  if (text[at] === ':') {
    while (at < text.length && text[at] !== '=' && text[at] !== ';') at += 1;
  }
  if (text[at] !== '=') return null;
  const start = at + 1;
  let index = start;
  let depth = 0;
  let mode = 'code';
  while (index < text.length) {
    const character = text[index];
    const next = text[index + 1];
    if (mode === 'code') {
      if (character === '/' && next === '/') {
        mode = 'line';
        index += 2;
        continue;
      }
      if (character === '/' && next === '*') {
        mode = 'block';
        index += 2;
        continue;
      }
      if (character === "'" || character === '"' || character === '`') {
        mode =
          character === "'"
            ? 'single'
            : character === '"'
              ? 'double'
              : 'template';
        index += 1;
        continue;
      }
      if (character === '(' || character === '[' || character === '{') {
        depth += 1;
        index += 1;
        continue;
      }
      if (character === ')' || character === ']' || character === '}') {
        depth -= 1;
        index += 1;
        continue;
      }
      if (character === ';' && depth === 0) return { start, end: index };
      index += 1;
      continue;
    }
    if (mode === 'line') {
      if (character === '\n') mode = 'code';
      index += 1;
      continue;
    }
    if (mode === 'block') {
      if (character === '*' && next === '/') {
        mode = 'code';
        index += 2;
        continue;
      }
      index += 1;
      continue;
    }
    if (character === '\\') {
      index += 2;
      continue;
    }
    const close = mode === 'single' ? "'" : mode === 'double' ? '"' : '`';
    if (character === close) mode = 'code';
    index += 1;
  }
  return { start, end: text.length };
}

/**
 * The pure scanner. It takes either the project directory on disk or an in-memory map of relative
 * path to source (used by the mutants), never both.
 *
 * @param {{
 *   projectDir?: string,
 *   dirLabel?: string,
 *   files?: Map<string, string> | Record<string, string>,
 * }} [options]
 * @returns {{
 *   projectDir: string,
 *   files: string[],
 *   fileCount: number,
 *   declarationCount: number,
 *   declarations: Array<{ file: string, line: number, spanStart: number, spanEnd: number }>,
 *   tokens: Record<string, { inside: number, outside: number, occurrences: Array<{ token: string, file: string, line: number, text: string, inside: boolean }> }>,
 *   offenders: Array<{ token: string, file: string, line: number, text: string, inside: boolean }>,
 *   refusals: string[],
 *   ok: boolean,
 * }}
 */
function scanProject(options = {}) {
  const dirLabel = options.dirLabel ?? PROJECT_REL;
  /** @type {Map<string, string>} */
  const sources = new Map();
  if (options.files !== undefined && options.files !== null) {
    const entries =
      options.files instanceof Map
        ? [...options.files.entries()]
        : Object.entries(options.files);
    for (const [path, text] of entries) {
      sources.set(toPosix(String(path)), String(text));
    }
    if (sources.size === 0) {
      throw new Error(
        `search space ${dirLabel} yielded 0 files, and a check over an empty search space is an error, never a pass (E7)`,
      );
    }
  } else {
    const projectDir = options.projectDir ?? PROJECT_DIR;
    for (const { rel, abs } of enumerateProject(projectDir, dirLabel)) {
      sources.set(`${dirLabel}/${rel}`, readFileSync(abs, 'utf8'));
    }
  }

  const paths = [...sources.keys()].sort();
  /** @type {Array<{ file: string, line: number, spanStart: number, spanEnd: number }>} */
  const declarations = [];
  for (const path of paths) {
    const text = sources.get(path) ?? '';
    DECLARATION_PATTERN.lastIndex = 0;
    let match;
    while ((match = DECLARATION_PATTERN.exec(text)) !== null) {
      const afterIdentifier = match.index + match[0].length;
      const span = initializerSpan(text, afterIdentifier);
      const declarationAt =
        match.index + (match[0].length - 'const DEVTOOLS_PANEL_LIMIT'.length);
      declarations.push({
        file: path,
        line: lineOfIndex(text, Math.max(0, declarationAt)),
        spanStart: span === null ? -1 : span.start,
        spanEnd: span === null ? -1 : span.end,
      });
    }
  }

  /** @type {Array<{ token: string, file: string, line: number, text: string, inside: boolean }>} */
  const allOccurrences = [];
  /** @type {Record<string, { inside: number, outside: number, occurrences: Array<{ token: string, file: string, line: number, text: string, inside: boolean }> }>} */
  const tokens = {};
  const singleDeclaration = declarations.length === 1 ? declarations[0] : null;

  for (const token of RESTRICTED_TOKENS) {
    /** @type {Array<{ token: string, file: string, line: number, text: string, inside: boolean }>} */
    const occurrences = [];
    for (const path of paths) {
      const text = sources.get(path) ?? '';
      const lines = text.split(/\r?\n/);
      let from = 0;
      let at;
      while ((at = text.indexOf(token, from)) !== -1) {
        const line = lineOfIndex(text, at);
        const inside =
          singleDeclaration !== null &&
          singleDeclaration.file === path &&
          singleDeclaration.spanStart >= 0 &&
          at >= singleDeclaration.spanStart &&
          at < singleDeclaration.spanEnd;
        occurrences.push({
          token,
          file: path,
          line,
          text: String(lines[line - 1] ?? '').trim(),
          inside,
        });
        from = at + token.length;
      }
    }
    const inside = occurrences.filter((entry) => entry.inside).length;
    const outside = occurrences.length - inside;
    tokens[token] = { inside, outside, occurrences };
    allOccurrences.push(...occurrences);
  }

  /** @type {string[]} */
  const refusals = [];
  if (declarations.length === 0) {
    refusals.push(
      `${CONSTANT_IDENTIFIER} is declared 0 times across ${dirLabel} (${paths.length} file(s)): exactly one declaration is required`,
    );
  } else if (declarations.length > 1) {
    refusals.push(
      `${CONSTANT_IDENTIFIER} is declared ${declarations.length} times across ${dirLabel} (${declarations
        .map((entry) => `${entry.file}:${entry.line}`)
        .join(', ')}): exactly one declaration is required`,
    );
  }

  /** @type {Array<{ token: string, file: string, line: number, text: string, inside: boolean }>} */
  const offenders = [];
  for (const token of RESTRICTED_TOKENS) {
    const bucket = tokens[token];
    for (const occurrence of bucket.occurrences) {
      if (!occurrence.inside) {
        offenders.push(occurrence);
        refusals.push(
          `${CONSTANT_IDENTIFIER}: ${token} occurs outside the constant at ${occurrence.file}:${occurrence.line}: "${occurrence.text}" — ${CONSTANT_IDENTIFIER} is the only place this project may write ${token}`,
        );
      }
    }
    if (bucket.inside !== 1) {
      for (const occurrence of bucket.occurrences.filter(
        (entry) => entry.inside,
      )) {
        offenders.push(occurrence);
        refusals.push(
          `${CONSTANT_IDENTIFIER} must carry ${token} exactly once inside its initializer, and ${occurrence.file}:${occurrence.line} is one of ${bucket.inside} occurrence(s): "${occurrence.text}"`,
        );
      }
      if (bucket.inside === 0) {
        refusals.push(
          `${CONSTANT_IDENTIFIER} carries ${token} 0 times inside its initializer: exactly one occurrence inside the constant is required`,
        );
      }
    }
  }

  return {
    projectDir: dirLabel,
    files: paths,
    fileCount: paths.length,
    declarationCount: declarations.length,
    declarations,
    tokens,
    offenders,
    refusals,
    ok: refusals.length === 0,
  };
}

/**
 * One line stating what the scan examined: the project directory, its file count, the declaration
 * and both tokens' inside/outside counts.
 *
 * @param {ReturnType<typeof scanProject>} result
 * @returns {string}
 */
function readingOf(result) {
  const declaration =
    result.declarations.length === 1
      ? `${result.declarations[0].file}:${result.declarations[0].line}`
      : `declared ${result.declarationCount} time(s)`;
  const counts = RESTRICTED_TOKENS.map(
    (token) =>
      `${token}: ${result.tokens[token].inside} inside / ${result.tokens[token].outside} outside`,
  ).join('; ');
  return `search space: ${result.projectDir}/ (${result.fileCount} file(s)); ${CONSTANT_IDENTIFIER} at ${declaration}; ${counts}`;
}

/** @param {string} text @returns {string} */
function sha256(text) {
  return createHash('sha256').update(text).digest('hex');
}

/**
 * Every file of the real project, keyed by repository-relative path, read into memory for the
 * in-memory mutants. The tree itself is only read.
 *
 * @returns {Map<string, string>}
 */
function projectSourcesInMemory() {
  const sources = new Map();
  for (const { rel, abs } of enumerateProject(PROJECT_DIR, PROJECT_REL)) {
    sources.set(`${PROJECT_REL}/${rel}`, readFileSync(abs, 'utf8'));
  }
  return sources;
}

/**
 * The real project's disk files re-enumerated and hashed, for the read-only pin.
 *
 * @returns {Map<string, string>}
 */
function projectHashes() {
  const hashes = new Map();
  for (const { rel, abs } of enumerateProject(PROJECT_DIR, PROJECT_REL)) {
    hashes.set(`${PROJECT_REL}/${rel}`, sha256(readFileSync(abs)));
  }
  return hashes;
}

/** @param {string} rel @returns {string} */
function sourceOf(sources, rel) {
  const text = sources.get(rel);
  assert.ok(typeof text === 'string', `the project carries ${rel}`);
  return text;
}

/** @param {string} file @returns {string} */
function lastLineOf(file) {
  const lines = file.trimEnd().split(/\r?\n/);
  return lines[lines.length - 1] ?? '';
}

/**
 * A throwaway copy of every real project file under the OS temp directory, removed by the caller
 * in `finally`.
 *
 * @returns {{ dir: string, cleanup: () => void }}
 */
function temporaryProjectCopy() {
  const dir = mkdtempSync(join(tmpdir(), 'm074-playwright-limit-'));
  for (const { rel, abs } of enumerateProject(PROJECT_DIR, PROJECT_REL)) {
    const target = join(dir, ...rel.split('/'));
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, readFileSync(abs));
  }
  return {
    dir,
    cleanup: () => {
      rmSync(dir, { recursive: true, force: true });
    },
  };
}

const HASHES_AT_LOAD = projectHashes();

// ------------------------------------------------------------------ tests ----

test('enumerates every file of the Playwright project from disk, reports a non-empty search space and prints it (E7)', (t) => {
  const result = scanProject();
  const reading = readingOf(result);
  console.log(reading);
  t.diagnostic(reading);
  assert.ok(
    result.fileCount > 0,
    `${PROJECT_REL} yielded 0 file(s), so the absent result would be a vacuous pass`,
  );
  assert.ok(
    reading.includes(PROJECT_REL),
    `the reading must name the project directory: ${reading}`,
  );
  assert.match(
    reading,
    new RegExp(`search space: ${PROJECT_REL}/ \\(\\d+ file\\(s\\)\\)`),
    `the reading must state the project directory and its file count: ${reading}`,
  );
  for (const expected of [
    `${PROJECT_REL}/playwright.config.mts`,
    `${PROJECT_REL}/project.json`,
    `${PROJECT_REL}/src/extension.spec.ts`,
    CONSTANT_REL,
  ]) {
    assert.ok(
      result.files.includes(expected),
      `the enumeration must include ${expected}: ${result.files.join(', ')}`,
    );
  }
});

test('states the limit once: DEVTOOLS_PANEL_LIMIT carries each restricted token exactly once and the project carries zero outside it', (t) => {
  const result = scanProject();
  const reading = readingOf(result);
  t.diagnostic(reading);
  assert.deepEqual(
    result.refusals,
    [],
    `the project must state the limit once:\n${reading}`,
  );
  assert.equal(result.ok, true);
  assert.equal(
    result.declarationCount,
    1,
    `${CONSTANT_IDENTIFIER} must be declared exactly once: ${JSON.stringify(result.declarations)}`,
  );
  assert.equal(result.declarations[0]?.file, CONSTANT_REL);
  for (const token of RESTRICTED_TOKENS) {
    assert.equal(
      result.tokens[token].inside,
      1,
      `${token} must occur exactly once inside ${CONSTANT_IDENTIFIER}: ${JSON.stringify(result.tokens[token].occurrences)}`,
    );
    assert.equal(
      result.tokens[token].outside,
      0,
      `${token} must occur zero times outside ${CONSTANT_IDENTIFIER}: ${JSON.stringify(result.tokens[token].occurrences)}`,
    );
  }
});

test('locates the constant by identifier: moving it in memory opens no hole (E6)', (t) => {
  const sources = projectSourcesInMemory();
  const original = sourceOf(sources, CONSTANT_REL);
  const originalLine = lineOfIndex(original, original.indexOf('export const '));
  const at = original.indexOf('export const ');
  assert.ok(at >= 0, `${CONSTANT_REL} carries an exported declaration`);
  const declaration = original.slice(at);

  // Move the declaration down within its own file: the identifier is still found and the scan
  // stays clean even though the line number moved.
  const shifted = new Map(sources);
  const pushedDown = `${'// a leading comment line\n'.repeat(5)}${original}`;
  shifted.set(CONSTANT_REL, pushedDown);
  const within = scanProject({ files: shifted });
  assert.deepEqual(
    within.refusals,
    [],
    'moving the constant down its own file must open no hole',
  );
  assert.equal(
    within.declarations[0]?.line,
    originalLine + 5,
    'the declaration must be reported at its new line',
  );
  for (const token of RESTRICTED_TOKENS) {
    assert.equal(within.tokens[token].inside, 1);
    assert.equal(within.tokens[token].outside, 0);
  }

  // Move the one declaration into a second file, leaving only its comment behind: the scan still
  // finds it by identifier and stays clean.
  const moved = new Map(sources);
  const headerEnd = original.indexOf('export const ');
  moved.set(CONSTANT_REL, original.slice(0, headerEnd));
  moved.set(`${PROJECT_REL}/src/devtools-limit-elsewhere.ts`, declaration);
  const result = scanProject({ files: moved });
  const reading = readingOf(result);
  t.diagnostic(reading);
  assert.deepEqual(
    result.refusals,
    [],
    `moving the constant must open no hole:\n${reading}`,
  );
  assert.equal(result.declarationCount, 1);
  assert.equal(
    result.declarations[0]?.file,
    `${PROJECT_REL}/src/devtools-limit-elsewhere.ts`,
    'the declaration is located by identifier, not by its path or line number',
  );
  for (const token of RESTRICTED_TOKENS) {
    assert.equal(result.tokens[token].inside, 1, reading);
    assert.equal(result.tokens[token].outside, 0, reading);
  }
});

test('a chrome.devtools call added to another file reddens naming DEVTOOLS_PANEL_LIMIT, the file and the line (E6)', (t) => {
  const sources = projectSourcesInMemory();
  const specRel = `${PROJECT_REL}/src/extension.spec.ts`;
  const spec = sourceOf(sources, specRel);
  const planted =
    '      chrome.devtools.panels.create("Angular AI", "", "panel/index.html");';
  const mutated = `${spec.trimEnd()}\n${planted}\n`;
  const line = lineOfIndex(mutated, mutated.indexOf(planted));
  const mutant = new Map(sources);
  mutant.set(specRel, mutated);
  const result = scanProject({ files: mutant });
  assert.equal(
    result.ok,
    false,
    'the planted chrome.devtools call must redden the scan',
  );
  const red = result.refusals.join('\n');
  console.log(red);
  t.diagnostic(red);
  assert.ok(
    red.includes(CONSTANT_IDENTIFIER),
    `the refusal must name the constant:\n${red}`,
  );
  assert.ok(
    red.includes(specRel),
    `the refusal must name the file ${specRel}:\n${red}`,
  );
  assert.ok(
    red.includes(`${specRel}:${line}`),
    `the refusal must name the 1-based line ${line}:\n${red}`,
  );
  assert.ok(
    red.includes(planted.trim()),
    `the refusal must carry the line text:\n${red}`,
  );
  assert.equal(result.tokens['chrome.devtools'].outside, 1);
});

test('a devtools:// navigation added in an evaluate body reddens naming the constant, the file and the line (E6)', (t) => {
  const sources = projectSourcesInMemory();
  const specRel = `${PROJECT_REL}/src/extension.spec.ts`;
  const spec = sourceOf(sources, specRel);
  const lines = spec.split('\n');
  const at = lines.findIndex((line) => line.includes('evaluate('));
  assert.ok(
    at >= 0,
    `${specRel} carries an evaluate body to plant the navigation in`,
  );
  const planted =
    "  await page.goto('devtools://devtools/bundled/panel.html');";
  lines.splice(at + 1, 0, planted);
  const mutated = lines.join('\n');
  const line = lineOfIndex(mutated, mutated.indexOf(planted));
  const mutant = new Map(sources);
  mutant.set(specRel, mutated);
  const result = scanProject({ files: mutant });
  assert.equal(
    result.ok,
    false,
    'the planted devtools:// navigation must redden the scan',
  );
  const red = result.refusals.join('\n');
  console.log(red);
  t.diagnostic(red);
  assert.ok(
    red.includes(CONSTANT_IDENTIFIER),
    `the refusal must name the constant:\n${red}`,
  );
  assert.ok(
    red.includes(specRel),
    `the refusal must name the file ${specRel}:\n${red}`,
  );
  assert.ok(
    red.includes(`${specRel}:${line}`),
    `the refusal must name the 1-based line ${line}:\n${red}`,
  );
  assert.equal(result.tokens['devtools://'].outside, 1);
});

test('a panel-claiming test title carrying devtools:// reddens naming the constant, the file and the line (E6)', (t) => {
  const sources = projectSourcesInMemory();
  const specRel = `${PROJECT_REL}/src/extension.spec.ts`;
  const spec = sourceOf(sources, specRel);
  const lines = spec.split('\n');
  const at = lines.findIndex((line) => line.includes("test('"));
  assert.ok(at >= 0, `${specRel} declares a test title to mutate`);
  lines[at] = lines[at].replace(
    "test('",
    "test('devtools:// panel is driven - ",
  );
  const mutated = lines.join('\n');
  const line = lineOfIndex(mutated, mutated.indexOf('devtools://'));
  const mutant = new Map(sources);
  mutant.set(specRel, mutated);
  const result = scanProject({ files: mutant });
  assert.equal(
    result.ok,
    false,
    'the panel-claiming test title must redden the scan',
  );
  const red = result.refusals.join('\n');
  console.log(red);
  t.diagnostic(red);
  assert.ok(
    red.includes(CONSTANT_IDENTIFIER),
    `the refusal must name the constant:\n${red}`,
  );
  assert.ok(
    red.includes(specRel),
    `the refusal must name the file ${specRel}:\n${red}`,
  );
  assert.ok(
    red.includes(`${specRel}:${line}`),
    `the refusal must name the 1-based line ${line}:\n${red}`,
  );
  assert.ok(
    red.includes('devtools:// panel is driven'),
    `the refusal must carry the offending title line:\n${red}`,
  );
});

test('a restricted token placed before the constant reddens naming the constant, the file and the line (E6)', (t) => {
  const sources = projectSourcesInMemory();
  const original = sourceOf(sources, CONSTANT_REL);
  const declLine = lineOfIndex(original, original.indexOf('export const '));
  const planted = '// panel claim: devtools:// is driven here';
  const mutant = new Map(sources);
  mutant.set(CONSTANT_REL, `${planted}\n${original}`);
  const result = scanProject({ files: mutant });
  assert.equal(
    result.ok,
    false,
    'a token before the constant must redden the scan',
  );
  const red = result.refusals.join('\n');
  console.log(red);
  t.diagnostic(red);
  assert.ok(
    red.includes(CONSTANT_IDENTIFIER),
    `the refusal must name the constant:\n${red}`,
  );
  assert.ok(
    red.includes(CONSTANT_REL),
    `the refusal must name the file:\n${red}`,
  );
  assert.ok(
    red.includes(`${CONSTANT_REL}:1`),
    `the refusal must name line 1, before the declaration at line ${declLine + 1}:\n${red}`,
  );
});

test('a restricted token placed after the constant reddens naming the constant, the file and the line (E6)', (t) => {
  const sources = projectSourcesInMemory();
  const original = sourceOf(sources, CONSTANT_REL);
  const planted = '// panel claim: chrome.devtools is driven here';
  const mutated = `${original.trimEnd()}\n${planted}\n`;
  const trailingLine = lineOfIndex(mutated, mutated.indexOf(planted));
  const mutant = new Map(sources);
  mutant.set(CONSTANT_REL, mutated);
  const result = scanProject({ files: mutant });
  assert.equal(
    result.ok,
    false,
    'a token after the constant must redden the scan',
  );
  const red = result.refusals.join('\n');
  console.log(red);
  t.diagnostic(red);
  assert.ok(
    red.includes(CONSTANT_IDENTIFIER),
    `the refusal must name the constant:\n${red}`,
  );
  assert.ok(
    red.includes(CONSTANT_REL),
    `the refusal must name the file:\n${red}`,
  );
  assert.ok(
    red.includes(`${CONSTANT_REL}:${trailingLine}`),
    `the refusal must name line ${trailingLine}, after the constant:\n${red}`,
  );
});

test('a clause added inside DEVTOOLS_PANEL_LIMIT that carries no restricted token is permitted', () => {
  const sources = projectSourcesInMemory();
  const original = sourceOf(sources, CONSTANT_REL);
  const closing = original.lastIndexOf("';");
  assert.ok(
    closing > 0,
    `${CONSTANT_REL} ends its initializer with a semicolon`,
  );
  const extended = `${original.slice(0, closing)} It is stated here and nowhere else.${original.slice(closing)}`;
  const mutant = new Map(sources);
  mutant.set(CONSTANT_REL, extended);
  const result = scanProject({ files: mutant });
  assert.deepEqual(
    result.refusals,
    [],
    'a clause added inside the constant that names no restricted token must be permitted',
  );
  assert.equal(result.ok, true);
  for (const token of RESTRICTED_TOKENS) {
    assert.equal(result.tokens[token].inside, 1);
    assert.equal(result.tokens[token].outside, 0);
  }
});

test('a second occurrence of a restricted token inside DEVTOOLS_PANEL_LIMIT is refused, naming the constant, the file and the line', (t) => {
  const sources = projectSourcesInMemory();
  const original = sourceOf(sources, CONSTANT_REL);
  const closing = original.lastIndexOf("';");
  assert.ok(
    closing > 0,
    `${CONSTANT_REL} ends its initializer with a semicolon`,
  );
  const extended = `${original.slice(0, closing)} Call chrome.devtools to open the panel.${original.slice(closing)}`;
  const mutant = new Map(sources);
  mutant.set(CONSTANT_REL, extended);
  const result = scanProject({ files: mutant });
  assert.equal(
    result.ok,
    false,
    'a second token inside the constant must be refused: exactly one occurrence inside the span',
  );
  const red = result.refusals.join('\n');
  console.log(red);
  t.diagnostic(red);
  assert.equal(result.tokens['chrome.devtools'].inside, 2);
  assert.ok(
    red.includes(CONSTANT_IDENTIFIER),
    `the refusal must name the constant:\n${red}`,
  );
  assert.ok(
    red.includes(CONSTANT_REL),
    `the refusal must name the file:\n${red}`,
  );
  const line = lineOfIndex(extended, extended.lastIndexOf('chrome.devtools'));
  assert.ok(
    red.includes(`${CONSTANT_REL}:${line}`),
    `the refusal must name the 1-based line ${line}:\n${red}`,
  );
});

test('a second declaration of DEVTOOLS_PANEL_LIMIT is refused naming both declarations', (t) => {
  const sources = projectSourcesInMemory();
  const secondRel = `${PROJECT_REL}/src/devtools-limit-copy.ts`;
  const mutant = new Map(sources);
  mutant.set(
    secondRel,
    'export const DEVTOOLS_PANEL_LIMIT = "stated twice";\n',
  );
  const result = scanProject({ files: mutant });
  assert.equal(result.ok, false, 'a second declaration must be refused');
  const red = result.refusals.join('\n');
  console.log(red);
  t.diagnostic(red);
  assert.equal(result.declarationCount, 2);
  assert.ok(
    red.includes(CONSTANT_IDENTIFIER),
    `the refusal must name the constant:\n${red}`,
  );
  assert.ok(
    red.includes(CONSTANT_REL),
    `the refusal must name the first file:\n${red}`,
  );
  assert.ok(
    red.includes(secondRel),
    `the refusal must name the second file:\n${red}`,
  );
  assert.match(
    red,
    /declared 2 times/,
    `the refusal must name the count:\n${red}`,
  );
});

test('a missing project directory is an error naming the directory, never a pass (E7)', () => {
  const parent = mkdtempSync(join(tmpdir(), 'm074-limit-missing-'));
  const missing = join(parent, 'apps', 'absent-playwright-project');
  try {
    let failure = null;
    try {
      scanProject({
        projectDir: missing,
        dirLabel: 'absent-playwright-project',
      });
    } catch (error) {
      failure = error instanceof Error ? error : new Error(String(error));
    }
    assert.ok(
      failure !== null,
      'a missing search space must throw, never return agreement',
    );
    assert.ok(
      failure.message.includes('absent-playwright-project'),
      `the error must name the directory: ${failure.message}`,
    );
    assert.match(
      failure.message,
      /never a pass/,
      `the error must state that an empty or missing search space is an error: ${failure.message}`,
    );
  } finally {
    rmSync(parent, { recursive: true, force: true });
  }
});

test('an empty project directory is an error naming the directory, never a pass (E7)', () => {
  const parent = mkdtempSync(join(tmpdir(), 'm074-limit-empty-'));
  const empty = join(parent, 'angular-ai-devtools-extension-e2e');
  mkdirSync(empty, { recursive: true });
  try {
    let failure = null;
    try {
      scanProject({ projectDir: empty, dirLabel: PROJECT_REL });
    } catch (error) {
      failure = error instanceof Error ? error : new Error(String(error));
    }
    assert.ok(
      failure !== null,
      'an empty search space must throw, never return agreement',
    );
    assert.ok(
      failure.message.includes(PROJECT_REL),
      `the error must name the project directory: ${failure.message}`,
    );
    assert.match(
      failure.message,
      /0 files/,
      `the error must state the zero file count: ${failure.message}`,
    );
  } finally {
    rmSync(parent, { recursive: true, force: true });
  }
});

test('a temporary disk copy of the project with a planted chrome.devtools call reddens naming the constant, the file and the line (E6)', (t) => {
  const { dir, cleanup } = temporaryProjectCopy();
  try {
    const specPath = join(dir, 'src', 'extension.spec.ts');
    const spec = readFileSync(specPath, 'utf8');
    const planted =
      'const panel = chrome.devtools.panels.create("x", "", "y");';
    const mutated = `${spec.trimEnd()}\n${planted}\n`;
    const plantedLine = lineOfIndex(mutated, mutated.indexOf(planted));
    writeFileSync(specPath, mutated);
    const result = scanProject({ projectDir: dir, dirLabel: PROJECT_REL });
    assert.equal(
      result.ok,
      false,
      'the disk copy with a planted token must redden',
    );
    const red = result.refusals.join('\n');
    console.log(red);
    t.diagnostic(red);
    const specRel = `${PROJECT_REL}/src/extension.spec.ts`;
    assert.ok(
      red.includes(CONSTANT_IDENTIFIER),
      `the refusal must name the constant:\n${red}`,
    );
    assert.ok(
      red.includes(specRel),
      `the refusal must name the repository-relative file:\n${red}`,
    );
    assert.ok(
      red.includes(`${specRel}:${plantedLine}`),
      `the refusal must name the 1-based line ${plantedLine}:\n${red}`,
    );
    assert.ok(
      red.includes(planted),
      `the refusal must carry the line text:\n${red}`,
    );
  } finally {
    cleanup();
  }
});

test('Playwright output directories and node_modules are skipped by the enumeration', () => {
  const { dir, cleanup } = temporaryProjectCopy();
  try {
    const reported = join(dir, 'playwright-report');
    mkdirSync(reported, { recursive: true });
    writeFileSync(join(reported, 'index.html'), 'chrome.devtools devtools://');
    const modules = join(dir, 'node_modules', 'pkg');
    mkdirSync(modules, { recursive: true });
    writeFileSync(join(modules, 'index.js'), 'chrome.devtools devtools://');
    const skipped = join(dir, 'test-results', 'last-run');
    mkdirSync(skipped, { recursive: true });
    writeFileSync(join(skipped, 'run.txt'), 'chrome.devtools devtools://');
    const result = scanProject({ projectDir: dir, dirLabel: PROJECT_REL });
    assert.deepEqual(
      result.refusals,
      [],
      'tokens inside skipped directory trees must not be counted',
    );
    assert.equal(result.ok, true);
    assert.ok(
      !result.files.some((entry) => entry.includes('playwright-report')),
      `the enumeration must skip playwright-report: ${result.files.join(', ')}`,
    );
    assert.ok(
      !result.files.some((entry) => entry.includes('node_modules')),
      `the enumeration must skip node_modules: ${result.files.join(', ')}`,
    );
    assert.ok(
      !result.files.some((entry) => entry.includes('test-results')),
      `the enumeration must skip test-results: ${result.files.join(', ')}`,
    );
  } finally {
    cleanup();
  }
});

// ------------------------------------------------ T005: the SC2 mutants, pinned ----

// T003's suite already pins the rest of SC2's mutants and they are not restated here:
//   - chrome.devtools.panels.create in a spec    -> "a chrome.devtools call added to another file reddens ..." and the disk copy below it
//   - a devtools:// navigation in a spec body    -> "a devtools:// navigation added in an evaluate body reddens ..."
//   - a test title carrying devtools://          -> "a panel-claiming test title carrying devtools:// reddens ..."
//   - moving the constant, a token before/after  -> "locates the constant by identifier ...", "a restricted token placed before/after the constant reddens ..."
//   - an empty and a missing search space (E7)   -> "an empty project directory is an error ...", "a missing project directory is an error ..."
// What is appended here is the two placements T003 did not plant: a fixture file and an
// `evaluate` body, both carrying the restricted token outside the one constant.

test('a chrome.devtools.panels.create call planted in a fixture file reddens naming DEVTOOLS_PANEL_LIMIT, the file and the line (E6)', (t) => {
  const sources = projectSourcesInMemory();
  const fixtureRel = `${PROJECT_REL}/src/extension-fixture.ts`;
  assert.equal(
    sources.has(fixtureRel),
    false,
    `the project already carries ${fixtureRel}, so the fixture mutant must be planted in that file rather than beside it`,
  );
  const planted =
    "export const panel = chrome.devtools.panels.create('Angular AI', '', 'panel/index.html');";
  const fixture = [
    '// a fixture file a future spec could add to the Playwright project',
    planted,
  ].join('\n');
  const line = lineOfIndex(fixture, fixture.indexOf(planted));
  assert.equal(
    line,
    2,
    `the planted call must sit on line 2 of the fixture, not line ${String(line)}`,
  );
  const mutant = new Map(sources);
  mutant.set(fixtureRel, `${fixture}\n`);
  const result = scanProject({ files: mutant });
  assert.equal(
    result.ok,
    false,
    'the chrome.devtools call in a fixture file must redden the scan',
  );
  const red = result.refusals.join('\n');
  console.log(red);
  t.diagnostic(red);
  assert.ok(
    red.includes(CONSTANT_IDENTIFIER),
    `the refusal must name the constant:\n${red}`,
  );
  assert.ok(
    red.includes(fixtureRel),
    `the refusal must name the fixture file ${fixtureRel}:\n${red}`,
  );
  assert.ok(
    red.includes(`${fixtureRel}:${String(line)}`),
    `the refusal must name the 1-based line ${String(line)} of the fixture:\n${red}`,
  );
  assert.ok(
    red.includes(planted),
    `the refusal must carry the planted line text:\n${red}`,
  );
  assert.equal(result.tokens['chrome.devtools'].outside, 1);
});

test('a chrome.devtools.panels.create call planted inside an evaluate body reddens naming the constant, the file and the line (E6)', (t) => {
  const sources = projectSourcesInMemory();
  const specRel = `${PROJECT_REL}/src/extension.spec.ts`;
  const spec = sourceOf(sources, specRel);
  const lines = spec.split('\n');
  const at = lines.findIndex((line) => line.includes('panelPage.evaluate('));
  assert.ok(
    at >= 0,
    `${specRel} carries a panelPage.evaluate body to plant the call in`,
  );
  const planted =
    "    chrome.devtools.panels.create('Angular AI', '', 'panel/index.html');";
  lines.splice(at + 1, 0, planted);
  const mutated = lines.join('\n');
  const line = lineOfIndex(mutated, mutated.indexOf(planted));
  const mutant = new Map(sources);
  mutant.set(specRel, mutated);
  const result = scanProject({ files: mutant });
  assert.equal(
    result.ok,
    false,
    'the chrome.devtools call inside an evaluate body must redden the scan',
  );
  const red = result.refusals.join('\n');
  console.log(red);
  t.diagnostic(red);
  assert.ok(
    red.includes(CONSTANT_IDENTIFIER),
    `the refusal must name the constant:\n${red}`,
  );
  assert.ok(
    red.includes(specRel),
    `the refusal must name the file ${specRel}:\n${red}`,
  );
  assert.ok(
    red.includes(`${specRel}:${String(line)}`),
    `the refusal must name the 1-based line ${String(line)} inside the evaluate body:\n${red}`,
  );
  assert.ok(
    red.includes(planted.trim()),
    `the refusal must carry the planted line text:\n${red}`,
  );
  assert.equal(result.tokens['chrome.devtools'].outside, 1);
});

test("the scan is a read: the real project's bytes hash the same before and after", (t) => {
  const after = projectHashes();
  assert.deepEqual(
    [...after.entries()].sort(),
    [...HASHES_AT_LOAD.entries()].sort(),
    `${PROJECT_REL} moved during the suite, so a mutant touched the tree`,
  );
  t.diagnostic(
    `${PROJECT_REL}: ${after.size} file(s) hashed before and after the run, unchanged`,
  );
});
