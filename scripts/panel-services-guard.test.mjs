/**
 * The panel's two source-level guards — SC2 and SC3 (M072 T003).
 *
 * Two criteria cannot be read off a rendered test, and both of them are the kind that is worth
 * nothing on the day they stop being true:
 *
 * SC2 — *no surface calls `window.confirm`, `window.alert` or a page protocol message*. The
 * measurement (`research/raw/m072-ds-services-measurement.json`) found zero of them under `apps/`
 * and `extension/` outside specs, and that zero is evidence of nothing: it would read exactly the
 * same on the day the first one is added. INTENT's C1 says so, and E3 asks for a guard that can
 * redden instead. So the first half of this file walks every `.ts` and `.js` file in the panel's
 * application tree and in the extension tree, skips the shapes the builds already treat as tests,
 * and reports any page protocol call by **file and line**. Its exemption list is empty and is read
 * back from this file's own source, because N4 is explicit: an exemption is how a guard stops being
 * a guard. A mutant that adds one reddens here rather than quietly widening the scan.
 *
 * SC3 — *toast, tooltip and clipboard each have exactly one definition*. C2 measured that none of
 * the three existed before this milestone, so SC3 is not about unifying duplicates; it is about
 * preventing the first duplicate. The second half of this file reads the panel's application tree
 * for the shape each behaviour cannot be written without — a toast's signal state, a tooltip's
 * attribute selector, a clipboard's write, and the confirm gate's dialog — and requires exactly one
 * site for each, in the file this milestone names. When a definition is copied the message names
 * **both** sites, the original and the copy, each by file and line: a message that named only one
 * of the two would not tell a reader where to delete.
 *
 * Both halves take their mutation the way this repository's guards do. Every mutant is applied to
 * an in-memory copy of a file — nothing is written to the tree, and the last assertion of each
 * mutant test re-reads the file to prove it. Each mutant asserts first that it changed the text it
 * mutates, so a no-op cannot pass for a proof.
 *
 * What the scan skips, and why none of it is an exemption:
 *
 * - `*.spec.*`, `*.test.*`, `*.node.test.*`, `*.node.spec.*`: the shapes `tsconfig.app.json` and
 *   `tsconfig.check.json` exclude from the builds and the test targets run *as* tests. A page
 *   protocol call in a spec is a fixture, not a surface, and the measurement that SC2 rests on used
 *   the same exclusion.
 * - `extension/panel/`: the panel's own build output, git-ignored and emitted by
 *   `angular-ai-devtools:build-extension`. It is a bundle of the sources scanned here, not a source;
 *   scanning it would report names the minifier invented and would change with every build.
 *
 * Nothing else is skipped: every other `.ts`/`.js` file under the two trees is read.
 */
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join, relative, resolve, sep } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const SELF_PATH = fileURLToPath(import.meta.url);

/** The repository root, resolved from this file — never a host-absolute path. */
export const REPO_ROOT = resolve(dirname(SELF_PATH), '..');

/** The two trees a page protocol call may not appear in, in the order the criterion names them. */
export const SCANNED_TREES = ['apps', 'extension'];

/** The file extensions the scan reads. `.mjs`/`.cjs` are here because a module in either tree may
 * be one; both are held to the same rule as a `.js`. */
export const SCANNED_EXTENSIONS = ['.ts', '.js', '.mjs', '.cjs'];

/** The shapes the builds and targets treat as tests, and the one build output directory. */
export const SKIPPED_FILE_SHAPES = [
  /\.spec\.[mc]?[jt]s$/,
  /\.test\.[mc]?[jt]s$/,
  /\.node\.spec\.[mc]?[jt]s$/,
  /\.node\.test\.[mc]?[jt]s$/,
];

/** Build output under the scanned trees: emitted from these sources, never a source. */
export const SKIPPED_DIRECTORIES = ['extension/panel'];

/** Directories no scan walks: version control, installed packages and build caches. */
const NEVER_WALKED = new Set([
  'node_modules',
  'dist',
  '.git',
  '.nx',
  'coverage',
]);

/**
 * The page-protocol guard's exemption list — empty, and it is the whole point that it is empty
 * (N4). A file that legitimately needed a page protocol would mean the criterion is wrong and has
 * to be rewritten, not bypassed; `assertExemptionsAreEmpty` reads this declaration back out of this
 * file's own source and refuses any entry, which is what makes widening it a red rather than a
 * quiet edit.
 */
export const PAGE_PROTOCOL_EXEMPTIONS = [];

// ---------------------------------------------------------------------------
// Walking the two trees
// ---------------------------------------------------------------------------

/** One path as this file reports it: relative to the repository root, with forward slashes. */
export function reportPath(absolutePath) {
  return relative(REPO_ROOT, absolutePath).split(sep).join('/');
}

/** Whether a path is one of the shapes the builds treat as a test. */
export function isTestShape(path) {
  const normalised = path.split(sep).join('/');
  return SKIPPED_FILE_SHAPES.some((shape) => shape.test(normalised));
}

/**
 * Every source file the guard reads, as `{ file, text }` pairs in a stable order: the two trees in
 * the order `SCANNED_TREES` names them, each sorted by path. `file` is the repository-relative path
 * a message can hand to a reader.
 */
export function sourceFiles() {
  const found = [];
  for (const tree of SCANNED_TREES) {
    const walk = (directory) => {
      let entries;
      try {
        entries = readdirSync(directory, { withFileTypes: true });
      } catch {
        return;
      }
      for (const entry of entries.sort((left, right) =>
        left.name.localeCompare(right.name),
      )) {
        if (entry.name.startsWith('.')) continue;
        const path = join(directory, entry.name);
        const reported = reportPath(path);
        if (entry.isDirectory()) {
          if (NEVER_WALKED.has(entry.name)) continue;
          if (SKIPPED_DIRECTORIES.includes(reported)) continue;
          walk(path);
          continue;
        }
        if (!entry.isFile()) continue;
        if (
          !SCANNED_EXTENSIONS.some((extension) =>
            entry.name.endsWith(extension),
          )
        )
          continue;
        if (isTestShape(path)) continue;
        found.push({ file: reported, text: readFileSync(path, 'utf8') });
      }
    };
    walk(join(REPO_ROOT, tree));
  }
  return found;
}

/** The line a character offset sits on, 1-based, from the text it offsets into. */
export function lineOf(text, index) {
  let line = 1;
  for (let at = 0; at < index && at < text.length; at += 1) {
    if (text[at] === '\n') line += 1;
  }
  return line;
}

// ---------------------------------------------------------------------------
// SC2 — the page protocol call
// ---------------------------------------------------------------------------

/** A page protocol call through the global: `window.confirm(`, `globalThis.alert(`, `self.prompt(`. */
const QUALIFIED_CALL =
  /\b(?:window|globalThis|self)\s*\.\s*(confirm|alert|prompt)\s*\(/g;

/**
 * A bare `confirm(`/`alert(`/`prompt(`, which resolves to the page's global when it is a call. The
 * lookbehind refuses a member call (`service.confirm(`, `this.confirm.confirm(`), which is a method
 * of the panel's own and the opposite of a page protocol.
 */
const BARE_CALL = /(?<![\w$.])(confirm|alert|prompt)\s*\(/g;

/**
 * Whether the `(` at `openIndex` opens a *declaration's* parameter list rather than a call's
 * argument list. Two shapes say so and nothing else does: a parameter that declares its type
 * (`confirm(request: PanelConfirmRequest)`, `prompt(input: string)`), and a return type annotation
 * after the closing paren (`confirm(): boolean`). An object literal argument — `confirm({ title })`
 * — begins with `{` and is a call; a member call is already excluded by the lookbehind.
 */
function isDeclarationParameters(text, openIndex) {
  let depth = 0;
  let close = -1;
  for (let at = openIndex; at < text.length; at += 1) {
    const character = text[at];
    if (character === '(') depth += 1;
    else if (character === ')') {
      depth -= 1;
      if (depth === 0) {
        close = at;
        break;
      }
    }
  }
  if (close === -1) return false;

  const parameters = text.slice(openIndex + 1, close);
  if (/^\s*(?:\.\.\.)?[A-Za-z_$][\w$]*\s*\??\s*:/.test(parameters)) return true;
  return /^\s*:\s*[A-Za-z_$]/.test(text.slice(close + 1));
}

/**
 * Every page protocol call in one file's text, by line. Both spellings are reported: the qualified
 * one and the bare one, deduplicated so a call is one entry.
 */
export function pageProtocolCalls(text) {
  const calls = [];
  const seen = new Set();

  for (const match of text.matchAll(QUALIFIED_CALL)) {
    const index = match.index ?? 0;
    seen.add(index);
    calls.push({
      index,
      line: lineOf(text, index),
      text: match[0].replace(/\s+/g, ' '),
    });
  }

  for (const match of text.matchAll(BARE_CALL)) {
    const index = match.index ?? 0;
    if (seen.has(index)) continue;
    const openIndex = index + match[0].length - 1;
    if (isDeclarationParameters(text, openIndex)) continue;
    calls.push({
      index,
      line: lineOf(text, index),
      text: match[0].replace(/\s+/g, ' '),
    });
  }

  return calls.sort((left, right) => left.index - right.index);
}

/** The page protocol calls in a set of files, minus the exemptions the guard declares (none). */
export function scanForPageProtocol(
  files,
  exemptions = PAGE_PROTOCOL_EXEMPTIONS,
) {
  const allowed = new Set(exemptions);
  const found = [];
  for (const { file, text } of files) {
    if (allowed.has(file)) continue;
    for (const call of pageProtocolCalls(text)) {
      found.push({ file, ...call });
    }
  }
  return found;
}

/**
 * SC2's assertion: the two trees carry no page protocol call at all. Every call is named by file and
 * line, because the remedy is a deletion and a message that does not say where to delete is not a
 * remedy.
 */
export function assertNoPageProtocolCalls(
  files,
  label = 'apps/ and extension/',
) {
  const found = scanForPageProtocol(files);
  const listed = found
    .map((call) => `${call.file}:${call.line} (${call.text})`)
    .join(', ');
  assert.equal(
    found.length,
    0,
    `${label} must carry no page protocol call, and carries ${found.length}: ${listed}. SC2 forbids a surface rendering a confirmation or a message with window.confirm, window.alert or a page protocol message: a page modal cannot be styled, cannot be measured and cannot be driven from the panel's own tests. Use PanelConfirmService.confirm(request) for an answer and PanelToastService.show(message) for a message. There is no exemption list to add this file to (N4).`,
  );
}

/** The declaration the exemption pin reads: the exported list, from `export` to its closing `];`. */
const EXEMPTIONS_DECLARATION =
  /^export const PAGE_PROTOCOL_EXEMPTIONS = \[([^\]]*)\];$/gm;

/**
 * The exemption pin: the list is empty, read back from the guard's own source. A guard whose
 * exemption list may grow is a guard that can be widened by the change that widens it, which N4
 * names as a prohibition rather than a style preference.
 */
export function assertExemptionsAreEmpty(
  source = readFileSync(SELF_PATH, 'utf8'),
  label = 'panel-services-guard',
) {
  const declarations = [...source.matchAll(EXEMPTIONS_DECLARATION)];
  assert.equal(
    declarations.length,
    1,
    `${label}: the exemption list must be declared exactly once in this file; it is declared ${declarations.length} time(s), so the pin cannot tell which list the scan reads`,
  );
  const entries = (declarations[0][1] ?? '').trim();
  assert.equal(
    entries,
    '',
    `${label}: the page-protocol exemption list must be empty and declares ${JSON.stringify(entries)}. An exemption is how a guard stops being a guard (N4): a file that legitimately needs a page protocol means SC2 is wrong and has to be rewritten, not bypassed here.`,
  );
}

// ---------------------------------------------------------------------------
// SC3 — the four behaviours, one definition each
// ---------------------------------------------------------------------------

/** The four behaviours SC3 names, each with the one file this milestone defines it in. */
export const DEFINITIONS = [
  {
    behaviour: 'toast',
    service: 'PanelToastService',
    file: 'apps/angular-ai-devtools/src/app/panel-toast.service.ts',
    what: 'the toast state, a signal named for the toast',
    shape:
      /(\w*[Tt]oast\w*)\s*=\s*(?:signal\s*<|signal\(|this\.[\w.]+\.asReadonly\()/g,
  },
  {
    behaviour: 'tooltip',
    service: 'PanelTooltipDirective',
    file: 'apps/angular-ai-devtools/src/app/panel-tooltip.ts',
    what: 'the tooltip attribute, a directive selector for an attribute that names a tooltip',
    shape:
      /@Directive\s*\(\s*\{[^}]*\bselector\s*:\s*'\[[^'\]]*[Tt]ooltip[^'\]]*\]'/g,
  },
  {
    behaviour: 'clipboard',
    service: 'PanelClipboardService',
    file: 'apps/angular-ai-devtools/src/app/panel-clipboard.service.ts',
    what: 'the clipboard write',
    shape: /\bwriteText\s*\(/g,
  },
  {
    behaviour: 'confirm',
    service: 'PanelConfirmService',
    file: 'apps/angular-ai-devtools/src/app/panel-confirm.service.ts',
    what: 'the confirm gate, the CDK dialog it opens',
    shape: /\.dialog\.open\s*</g,
  },
];
/** Every definition site in a set of files, by behaviour: one entry per shape match. */
export function definitionSites(files) {
  const sites = [];
  for (const { file, text } of files) {
    for (const definition of DEFINITIONS) {
      const pattern = new RegExp(
        definition.shape.source,
        definition.shape.flags,
      );
      for (const match of text.matchAll(pattern)) {
        sites.push({
          behaviour: definition.behaviour,
          service: definition.service,
          file,
          line: lineOf(text, match.index ?? 0),
          text: match[0].replace(/\s+/g, ' '),
        });
      }
    }
  }
  return sites;
}

/**
 * SC3's assertion: each of the four behaviours has exactly one definition site, and it is the file
 * this milestone names. When there are two, the message names both — the original and the copy,
 * each by file and line — because that is the message a reader can act on.
 */
export function assertOneDefinitionPerBehaviour(files) {
  const sites = definitionSites(files);
  for (const definition of DEFINITIONS) {
    const mine = sites.filter(
      (site) => site.behaviour === definition.behaviour,
    );
    const listed = mine
      .map((site) => `${site.file}:${site.line}`)
      .join(' and ');
    assert.equal(
      mine.length,
      1,
      `${definition.service} must have exactly one definition — ${definition.what} — and has ${mine.length}: ${listed}. A second definition of one behaviour beside the first is the failure SC3 exists to prevent (N2), and two definitions of one behaviour is one too many: delete one of them.`,
    );
    assert.equal(
      mine[0].file,
      definition.file,
      `${definition.service}'s one definition must be ${definition.file} (${definition.what}); the single site is ${mine[0].file}:${mine[0].line}, so the definition has moved out of the file this milestone names or the named file has lost it.`,
    );
  }
}

// ---------------------------------------------------------------------------
// AC2 — a native title attribute is not a tooltip
// ---------------------------------------------------------------------------

/**
 * The native tooltip attribute, in both spellings a component can set it with: a static
 * `title="…"` inside a tag, and the Angular binding `[title]` / `[attr.title]`. AC2 names it — "no
 * component sets a native title attribute as a tooltip" — because the browser draws that one
 * itself: unstyled by the panel's tokens, invisible to the panel's tests, and a second tooltip
 * attribute on a control that also carries `[appPanelTooltip]`. Each pattern captures the attribute
 * itself, so the site is reported on the line the title sits on rather than the line its tag opens.
 */
export const NATIVE_TITLE_ATTRIBUTE = [
  /<\w[^>]*?(\stitle\s*=\s*["'][^"']*["'])/g,
  /(\[\s*(?:attr\.)?title\s*\])/g,
];

/** Every native title attribute in a set of files, each by file and line. */
export function nativeTitleAttributes(files) {
  const found = [];
  for (const { file, text } of files) {
    for (const pattern of NATIVE_TITLE_ATTRIBUTE) {
      for (const match of text.matchAll(pattern)) {
        const attribute = match[1] ?? match[0];
        const index = (match.index ?? 0) + match[0].indexOf(attribute);
        found.push({
          file,
          line: lineOf(text, index),
          text: attribute.replace(/\s+/g, ' ').trim(),
        });
      }
    }
  }
  return found;
}

/** AC2's other half: no component in the panel sets a native title attribute as a tooltip. */
export function assertNoNativeTitleTooltip(files) {
  const found = nativeTitleAttributes(files);
  const listed = found
    .map((site) => `${site.file}:${site.line} (${site.text})`)
    .join(', ');
  assert.equal(
    found.length,
    0,
    `no component in the panel may set a native title attribute as a tooltip, and ${found.length} does: ${listed}. AC2 makes the directive in panel-tooltip.ts the only tooltip: a native title is drawn by the browser rather than by the panel, so it cannot be styled by the panel's tokens and cannot be driven by the panel's own tests. Use [appPanelTooltip] on the control instead.`,
  );
}

// ---------------------------------------------------------------------------
// The mutants — in memory, never on disk
// ---------------------------------------------------------------------------

/** One file's text from a file map, or a refusal naming the file the mutant needed. */
function textOf(files, file) {
  const found = files.find((entry) => entry.file === file);
  assert.ok(
    found !== undefined,
    `the mutant needs ${file} in the scanned set, and the set carries ${files.length} file(s) of which none is that one`,
  );
  return found.text;
}

/** The file map with `text` written over `file`, in memory. `text` equal to the old text is refused. */
function withText(files, file, text, label) {
  const original = textOf(files, file);
  assert.notEqual(
    text,
    original,
    `the ${label} mutant must change the text it mutates; a mutant that rewrote ${file} with the same bytes proves nothing`,
  );
  return files.map((entry) => (entry.file === file ? { file, text } : entry));
}

/** The file map with `line` inserted after the first line whose trimmed text is `anchor`. */
function withInsertedLine(files, file, anchor, line) {
  const original = textOf(files, file);
  const lines = original.split('\n');
  const index = lines.findIndex((candidate) => candidate.trim() === anchor);
  assert.ok(
    index >= 0,
    `the mutant's anchor ${JSON.stringify(anchor)} must occur in ${file}, so the mutant lands on a known line rather than at the end of the file`,
  );
  const mutated = [
    ...lines.slice(0, index + 1),
    line,
    ...lines.slice(index + 1),
  ].join('\n');
  return {
    files: withText(files, file, mutated, anchor),
    line: index + 2,
  };
}

/** The panel shell: the surface SC2 is about, and the file the page protocol mutants are added to. */
export const SHELL =
  'apps/angular-ai-devtools/src/app/panel-shell.component.ts';

/** The anchor line the page protocol mutants are inserted after. */
export const SHELL_ANCHOR = '})';

// ---------------------------------------------------------------------------
// The tests
// ---------------------------------------------------------------------------

test('the scan reads the two trees and skips only build output and test shapes', () => {
  const files = sourceFiles();
  assert.ok(
    files.length > 100,
    `the scan must read the panel and extension trees, and read ${files.length} file(s); a scan of almost nothing is a guard that cannot redden`,
  );

  // Each tree is represented, so a walk that silently missed one would redden here.
  for (const tree of SCANNED_TREES) {
    assert.ok(
      files.some((entry) => entry.file.startsWith(`${tree}/`)),
      `the scan must read ${tree}/, and read none of it: ${JSON.stringify(files.slice(0, 3).map((entry) => entry.file))}`,
    );
  }

  // The two exclusions, named: no spec/test shape and nothing under the build output.
  const leaked = files
    .map((entry) => entry.file)
    .filter(
      (file) =>
        isTestShape(file) ||
        SKIPPED_DIRECTORIES.some((directory) =>
          file.startsWith(`${directory}/`),
        ),
    );
  assert.deepEqual(
    leaked,
    [],
    `the scan must skip the test shapes and the panel build output, and read ${JSON.stringify(leaked)}`,
  );

  // And the sources this milestone added are inside the scan, not beside it.
  for (const definition of DEFINITIONS) {
    assert.ok(
      files.some((entry) => entry.file === definition.file),
      `the scan must read ${definition.file}, so the definition it holds is a site this guard sees`,
    );
  }

  console.log(
    `panel-services-guard: scanned ${files.length} source files under ${SCANNED_TREES.join('/ and ')}/, skipping test shapes and ${SKIPPED_DIRECTORIES.join(', ')}`,
  );
});

test('no surface calls window.confirm, window.alert or a page protocol message', () => {
  const files = sourceFiles();
  assertNoPageProtocolCalls(files);
  assertExemptionsAreEmpty();

  console.log(
    `panel-services-guard: zero page protocol calls in ${files.length} source files, and the exemption list is empty`,
  );
});

test('a page protocol call added to a source file reddens naming the file and the line', () => {
  const files = sourceFiles();

  // Green first, on the tree as it sits on disk.
  assertNoPageProtocolCalls(files);

  // The three spellings SC2 names, each on a line of its own, plus the bare call a surface would
  // reach for first: every one of them must be caught, and caught by line.
  const mutants = [
    "      window.confirm('the mutant asks the page');",
    "      window.alert('the mutant tells the page');",
    "      globalThis.prompt('the mutant asks the page for a value');",
    "      confirm('the mutant calls the global directly');",
  ];

  for (const mutant of mutants) {
    const applied = withInsertedLine(files, SHELL, SHELL_ANCHOR, mutant);
    const found = scanForPageProtocol(applied.files);
    assert.equal(
      found.length,
      1,
      `the mutant ${mutant.trim()} must be the one page protocol call the scan reports, and the scan reports ${found.length}: ${JSON.stringify(found.map((call) => `${call.file}:${call.line}`))}`,
    );
    assert.equal(
      found[0].file,
      SHELL,
      `the mutant's call must be reported in ${SHELL}, and is reported in ${found[0].file}`,
    );
    assert.equal(
      found[0].line,
      applied.line,
      `the mutant's call must be reported on the line it was written on (${applied.line}), and is reported on ${found[0].line}`,
    );

    // And the assertion, not only the scan: the reader's message names the file and the line.
    assert.throws(
      () => assertNoPageProtocolCalls(applied.files),
      (error) =>
        error instanceof assert.AssertionError &&
        String(error.message).includes(`${SHELL}:${applied.line}`) &&
        String(error.message).includes('window.confirm'),
      `a page protocol call added to ${SHELL} must redden the guard naming ${SHELL}:${applied.line} and the protocol it used; a guard that passed this one would pass the surface SC2 forbids`,
    );
  }

  // A member call is the panel's own method and never a page protocol: the lookbehind's proof.
  const ownCall = textOf(files, SHELL).includes('this.confirm.confirm(');
  assert.ok(
    ownCall,
    `${SHELL} must reach the gate through this.confirm.confirm(...), which is the member call the bare pattern must not report`,
  );
  assert.deepEqual(
    pageProtocolCalls(
      "    const answer = await this.confirm.confirm({ body: 'x' });",
    ),
    [],
    'a member call of the panel’s own service must not be read as a page protocol call',
  );
  assert.deepEqual(
    pageProtocolCalls(
      '  async confirm(request: PanelConfirmRequest): Promise<boolean> {',
    ),
    [],
    'a method declaration that declares its parameter type must not be read as a page protocol call',
  );

  // The mutants were applied to copies in memory: the file on disk is byte-identical.
  assert.equal(
    readFileSync(join(REPO_ROOT, SHELL), 'utf8'),
    textOf(files, SHELL),
    'the mutant test must never write to the tree; the shell on disk is unchanged',
  );

  console.log(
    `panel-services-guard: window.confirm, window.alert, globalThis.prompt and a bare confirm( each redden naming ${SHELL} and the mutant's own line`,
  );
});

test('an exemption added to the guard reddens, so the guard cannot be widened', () => {
  const source = readFileSync(SELF_PATH, 'utf8');

  // Green first, on this file as it sits on disk.
  assertExemptionsAreEmpty(source);

  const declaration = 'export const PAGE_PROTOCOL_EXEMPTIONS = [];';
  assert.ok(
    source.includes(declaration),
    `the guard must declare its exemption list as ${declaration}, so the mutant anchors on the declaration the scan reads`,
  );

  const widened = source.replace(
    declaration,
    `export const PAGE_PROTOCOL_EXEMPTIONS = ['${SHELL}'];`,
  );
  assert.notEqual(
    widened,
    source,
    'the exemption mutant must change the source it is applied to',
  );
  assert.throws(
    () => assertExemptionsAreEmpty(widened),
    (error) =>
      error instanceof assert.AssertionError &&
      String(error.message).includes('must be empty') &&
      String(error.message).includes(SHELL),
    `an exemption list carrying ${SHELL} must redden naming it; a guard that let its exemption list grow is the widening N4 prohibits`,
  );

  console.log(
    'panel-services-guard: an exemption in the guard’s own list reddens naming the file it exempted',
  );
});

test('each of the four behaviours has exactly one definition, in the file this milestone names', () => {
  const files = sourceFiles();
  assertOneDefinitionPerBehaviour(files);

  const sites = definitionSites(files);
  assert.equal(
    sites.length,
    DEFINITIONS.length,
    `the four behaviours must have exactly one site each, and the tree carries ${sites.length}: ${JSON.stringify(sites.map((site) => `${site.file}:${site.line}`))}`,
  );

  console.log(
    `panel-services-guard: ${DEFINITIONS.map((definition) => `${definition.service} once (${definition.file})`).join(', ')}`,
  );
});

test('a definition copied into a second file reddens naming both definitions, file and line', () => {
  const files = sourceFiles();

  // Green first, on the tree as it sits on disk.
  assertOneDefinitionPerBehaviour(files);

  for (const definition of DEFINITIONS) {
    const copy = definition.file.replace(/\.ts$/, '-second-definition.ts');
    assert.notEqual(
      copy,
      definition.file,
      `the copy of ${definition.file} must be a second file`,
    );
    const mutated = [
      ...files,
      { file: copy, text: textOf(files, definition.file) },
    ];

    const sites = definitionSites(mutated).filter(
      (site) => site.behaviour === definition.behaviour,
    );
    assert.equal(
      sites.length,
      2,
      `copying ${definition.file} into ${copy} must give ${definition.service} two definition sites, and gives ${sites.length}`,
    );

    // Both sites are named, and each by file and line: the original and the copy.
    assert.throws(
      () => assertOneDefinitionPerBehaviour(mutated),
      (error) => {
        const message = String(error?.message ?? '');
        return (
          error instanceof assert.AssertionError &&
          message.includes(definition.service) &&
          message.includes(`${definition.file}:${sites[0].line}`) &&
          message.includes(`${copy}:${sites[1].line}`)
        );
      },
      `copying ${definition.service}'s definition into ${copy} must redden naming ${definition.file}:${sites[0].line} and ${copy}:${sites[1].line}; a message that named only one of the two would not tell a reader where to delete`,
    );
  }

  console.log(
    `panel-services-guard: a copy of each of the four definitions reddens naming the original and the copy by file and line`,
  );
});

test('a definition duplicated inside its own file reddens naming the service that lost its single definition', () => {
  const files = sourceFiles();

  // The toast's own definition, duplicated in the file that already holds it: the shape a
  // merge or a careless paste produces, and the one a scan by file alone would miss.
  const toast = DEFINITIONS[0];
  const original = textOf(files, toast.file);
  const anchor = '  readonly toast = this.current.asReadonly();';
  assert.ok(
    original.includes(anchor),
    `the toast's state declaration ${JSON.stringify(anchor)} must occur in ${toast.file}, so the mutant duplicates a real definition rather than inventing one`,
  );
  const mutated = withText(
    files,
    toast.file,
    original.replace(anchor, `${anchor}\n${anchor}`),
    'same-file duplication',
  );

  const sites = definitionSites(mutated).filter(
    (site) => site.behaviour === toast.behaviour,
  );
  assert.equal(
    sites.length,
    2,
    `the duplication must give ${toast.service} two sites in one file, and gives ${sites.length}`,
  );

  assert.throws(
    () => assertOneDefinitionPerBehaviour(mutated),
    (error) => {
      const message = String(error?.message ?? '');
      return (
        error instanceof assert.AssertionError &&
        message.includes(toast.service) &&
        message.includes(`${toast.file}:${sites[0].line}`) &&
        message.includes(`${toast.file}:${sites[1].line}`)
      );
    },
    `${toast.service} duplicated inside ${toast.file} must redden naming the service and both of its lines; the message is what tells a reader the service lost its single definition`,
  );

  console.log(
    `panel-services-guard: ${toast.service} duplicated inside its own file reddens naming it and both lines`,
  );
});

test('a native title attribute used as a tooltip reddens, so the directive is the only tooltip', () => {
  const files = sourceFiles();

  // Green first, on the tree as it sits on disk: no component sets a native title.
  assertNoNativeTitleTooltip(files);

  const attribute = 'appPanelTooltip="Copy the panel summary to the clipboard"';
  const shell = textOf(files, SHELL);
  assert.ok(
    shell.includes(attribute),
    `${SHELL} must carry ${attribute}, so the mutant replaces a control's one tooltip with a native title rather than inventing a control`,
  );

  // The mutant a surface would plausibly write: the attribute the browser draws itself, in place of
  // the directive's own.
  const mutated = withText(
    files,
    SHELL,
    shell.replace(attribute, 'title="A native tooltip"'),
    'native-title',
  );
  const found = nativeTitleAttributes(mutated);
  assert.equal(
    found.length,
    1,
    `the mutant must be the one native title the guard reports, and the guard reports ${found.length}: ${JSON.stringify(found.map((site) => `${site.file}:${site.line}`))}`,
  );
  assert.equal(
    found[0].file,
    SHELL,
    `the native title must be reported in ${SHELL}, and is reported in ${found[0].file}`,
  );

  assert.throws(
    () => assertNoNativeTitleTooltip(mutated),
    (error) =>
      error instanceof assert.AssertionError &&
      String(error.message).includes(`${SHELL}:${found[0].line}`) &&
      String(error.message).includes('native title attribute'),
    `a title attribute in ${SHELL} must redden naming ${SHELL}:${found[0].line}; a guard that passed it would let the browser draw a tooltip the panel cannot style or drive`,
  );

  // The scan reads the binding spelling too, which is how a component sets a native title by code.
  const bindings = nativeTitleAttributes([
    {
      file: 'apps/angular-ai-devtools/src/app/synthetic.component.ts',
      text: '<button [title]="label()">Copy</button>\n<span [attr.title]="label()"></span>\n',
    },
  ]);
  assert.deepEqual(
    bindings.map((site) => site.line),
    [1, 2],
    'a [title] or [attr.title] binding must be read as a native title attribute, or a component could set one by code and pass this guard',
  );

  console.log(
    `panel-services-guard: a title attribute in ${SHELL} reddens naming the file and its line, and [title]/[attr.title] bindings are read too`,
  );

  // SC3 counts a directive declaration, not a data row that spells the selector as a string value:
  // the design-system inventory row names the selector and is not a second definition.
  const rowSites = definitionSites(files).filter(
    (site) =>
      site.behaviour === 'tooltip' &&
      site.file === 'apps/angular-ai-devtools/src/ds/ds-components.ts',
  );
  assert.equal(
    rowSites.length,
    0,
    `a selector spelled in a data row is not a directive definition, and it was counted ${rowSites.length} time(s): ${JSON.stringify(rowSites)}`,
  );
  const invented = [
    {
      file: 'apps/angular-ai-devtools/src/app/panel-tooltip-row.ts',
      text: "export const ROW = { selector: '[appPanelTooltip]' };\n",
    },
  ];
  assert.equal(
    definitionSites(invented).filter((site) => site.behaviour === 'tooltip')
      .length,
    0,
    'a selector property outside a @Directive decorator is not a directive definition',
  );
  const decorated = definitionSites([
    {
      file: 'apps/angular-ai-devtools/src/app/panel-tooltip-copy.ts',
      text: "@Directive({ selector: '[appPanelTooltip]' })\nexport class CopyDirective {}\n",
    },
  ]).filter((site) => site.behaviour === 'tooltip');
  assert.equal(
    decorated.length,
    1,
    `a @Directive decorator carrying the tooltip selector is one definition, and gives ${decorated.length}`,
  );
});
