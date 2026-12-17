// M080 T006 — prove SC5: the panel the showcase stories leave unchanged, and the panel surface
// contract.
//
// Everything here is a synchronous reading of committed text through the pure readers of
// `scripts/showcase-stories-readers.mjs` (`readPanelPins`, `readSurfaceSpec`, `readRecordedFacts`,
// `readStory` and `maskStringLiterals`) beside `readShowcaseInventory` of
// `scripts/ds-story-readers.mjs`, with `git ls-tree` and `git cat-file` reading the baseline the
// measurement record carries at its own `capture.head`. Nothing is built, nothing is installed, no
// browser, Storybook server or DevTools panel is started or driven, and no file is written: every
// mutant is applied to an in-memory copy so the tree is never touched.
//
// The baseline is `research/raw/m080-showcase-stories-inputs.json` — the measurement record T001
// published — held at its own `capture.head` for the hashed files and the extension reading, with
// the two declared panel moves applied to its panel counts: the record's 40 `PANEL_SURFACES`
// names, 10 written route literals, 40 `LOADERS` keys, 50 ordered paths, 204 digest rows and the
// copy record's 31 surfaces and 213 compared sentences, plus the M081 `defer-payload-cost` and the
// M082 `trigger-payoff` surfaces and loader keys, its 52 ordered paths and the declared M082 budget
// move, are what the working tree is held to. The prompt-capability files, the extension reading
// and the `spikes` fixture tree are hashed against the tree the record names as its `capture.head`.
//
// The states of the panel surface contract:
//
//   unchanged-surfaces (E18)   the counts read from `app.routes.ts`, `panel-demo.ts`,
//                              `extension/copy-digest.json`, `research/raw/m048-surface-copy.json`
//                              and `research/raw/m061-surface.json` equal the record and the M061
//                              counts block; a mutant adding a surface name, a written route
//                              literal, a loader key or a digest row reddens naming the count it
//                              moved.
//   unchanged-story-placement  every showcase story is a `.stories.ts` file under
//   (E19)                      `apps/angular-ai-devtools/src/showcase/`, never a `panel-*.ts` file
//                              in the copy-surface glob and named by no copy record or digest row;
//                              no panel entry (`main.ts`, `app.ts`, `app.html`, `app.routes.ts`)
//                              imports or names a story; each story imports only its one shipped
//                              component and never a Storybook package; `tsconfig.check.json`
//                              includes `src/**/*.ts` so `npm run check:panel` type-checks every
//                              story and `tsconfig.app.json` excludes specs and tests and not
//                              stories; a mutant naming a story `panel-*.ts`, importing a story
//                              from `main.ts` or `app.ts`, adding a Storybook import, excluding
//                              stories from the type-check or adding a `chrome.` member to a story
//                              reddens naming the file, import, entry or token.
//   unchanged-budget (E19)     `EXPECTED_INITIAL_BUDGET` stays `520kb`/`1mb`,
//                              `PRE_MILESTONE_INITIAL_KB` stays 535.44 kB and
//                              `MILESTONE_BUDGET_MOVE` stays the declared M082 move
//                              `{ milestone: 'M082', costKb: 75.99 }` at its 611.43 kB ceiling with
//                              its measured share and the measured total inside it; a mutant widening
//                              the budget or growing the measured total one byte past the ceiling
//                              reddens naming the byte, ceiling or budget it moved.
//   unchanged-extension (E20)  no `chrome.*` member, page global, page read, content script,
//                              manifest entry or message type appears in any showcase story or the
//                              showcase declaration; the six explainer surface sources, the M079
//                              prompt-capability files, M075-M079's extension reading (3
//                              content_scripts declarations, 10 manifest entries, 7 RELAYED_TYPES
//                              and 12 message types, derived from the extension texts and their
//                              baseline at `capture.head`) and the tracked `spikes/ng222-app` files
//                              hash to the baseline; every suite this milestone adds is declared in
//                              `SUITE_DIFF_REASONS` and every record it writes or re-derives
//                              (including the two records carrying `storyFiles: 5`) is declared in
//                              `scripts/recordings.json` with its own armed writer; a mutant adding
//                              a manifest entry, a content script, a RELAYED_TYPE or a message
//                              type, changing a surface source, a prompt-capability file, an
//                              extension runtime file or the fixture tree, hand-editing a record or
//                              adding a suite without its row reddens naming the token, file or
//                              record.
//   no-drive                   `apps/angular-ai-devtools-extension-e2e/src/devtools-limit.ts` is
//                              read and states the panel limit; no test title or assertion of a
//                              suite this milestone adds claims the DevTools panel was driven, a
//                              Storybook server or manager page started, a story rendered in a
//                              browser or a capture taken; a mutant title claiming a drive reddens
//                              naming the title.
//
// Every empty or comment-only search space is refused by name, the last test proves every real
// file this suite read byte-identical by sha256, and a determinism test holds two readings
// deep-equal while writing nothing into the inputs it is handed.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { readShowcaseInventory } from './ds-story-readers.mjs';
import {
  maskStringLiterals,
  readPanelPins,
  readRecordedFacts,
  readStory,
  readSurfaceSpec,
} from './showcase-stories-readers.mjs';

const ROOT = path.resolve(import.meta.dirname, '..');

const SELF_REL = 'scripts/showcase-panel-unchanged.test.mjs';
const RECORD_REL = 'research/raw/m080-showcase-stories-inputs.json';
const ROUTES_REL = 'apps/angular-ai-devtools/src/app/app.routes.ts';
const LOADERS_REL = 'apps/angular-ai-devtools/src/app/panel-demo.ts';
const BUDGET_REL = 'scripts/panel-bundle-budget.test.mjs';
const DIGEST_REL = 'extension/copy-digest.json';
const COPY_RECORD_REL = 'research/raw/m048-surface-copy.json';
const M061_REL = 'research/raw/m061-surface.json';
const SHOWCASE_DECL_REL =
  'apps/angular-ai-devtools/src/showcase/showcase-surfaces.ts';
const SHOWCASE_STORY_DIR = 'apps/angular-ai-devtools/src/showcase/';
const MAIN_REL = 'apps/angular-ai-devtools/src/main.ts';
const APP_REL = 'apps/angular-ai-devtools/src/app/app.ts';
const APP_HTML_REL = 'apps/angular-ai-devtools/src/app/app.html';
const PACKAGE_REL = 'package.json';
const PROJECT_REL = 'apps/angular-ai-devtools/project.json';
const GATE_REL = 'scripts/gate-integrity.test.mjs';
const RECORDINGS_REL = 'scripts/recordings.json';
const DEVTOOLS_LIMIT_REL =
  'apps/angular-ai-devtools-extension-e2e/src/devtools-limit.ts';
const MANIFEST_REL = 'extension/manifest.json';
const BACKGROUND_REL = 'extension/background.js';
const RELAY_REL = 'extension/relay.js';
const EXTENSION_DIR = 'extension';
const SPIKES_DIR = 'spikes/ng222-app';

/** The M079 prompt-capability files, which no showcase story may touch. */
const PROMPT_CAPABILITY_FILES = [
  'src/panel/prompt-capability.ts',
  'src/panel/prompt-capability-guide.ts',
  'apps/angular-ai-devtools/src/app/prompt-capability-guidance.component.ts',
];

/** The `panel-*.ts` copy-surface glob: a file under the panel app named `panel-*.ts`. */
const COPY_SURFACE_GLOB = /^apps\/angular-ai-devtools\/src\/app\/panel-.*\.ts$/;

/** A story file named as a panel surface would be: the name the glob above would charge. */
const PANEL_FILE_GLOB = /^panel-.*\.ts$/;

/**
 * Tokens that may not appear in the code of a showcase story or its declaration: a `chrome.*`
 * member, a page global or page read, and the message plumbing of the extension.
 */
const FORBIDDEN_CODE_TOKENS = [
  { label: 'a chrome member', pattern: /\bchrome\s*[.[]/ },
  { label: 'a page global window', pattern: /\bwindow\s*\./ },
  { label: 'a page read document', pattern: /\bdocument\s*\./ },
  { label: 'a page global globalThis', pattern: /\bglobalThis\s*\./ },
  { label: 'a page global navigator', pattern: /\bnavigator\s*\./ },
  { label: 'a page storage localStorage', pattern: /\blocalStorage\b/ },
  { label: 'a page storage sessionStorage', pattern: /\bsessionStorage\b/ },
  { label: 'a message send', pattern: /\bsendMessage\b/ },
  { label: 'a message listener', pattern: /\bonMessage\b/ },
  { label: 'a Storybook page global', pattern: /\b__STORYBOOK\w*/ },
];

/**
 * Tokens that may not appear anywhere outside a comment in a showcase story or declaration: a
 * message type or a manifest entry.
 */
const FORBIDDEN_TEXT_TOKENS = [
  'angular-ai:',
  'host:capability',
  'host:pick',
  'content_scripts',
  'manifest_version',
  'host_permissions',
  'devtools_page',
  'web_accessible_resources',
];

/** Claim patterns no test title of a suite this milestone adds may carry. */
const FORBIDDEN_TITLE_CLAIMS = [
  /\bDevTools panel\b[^.]{0,40}\b(?:was|is|were|are)\s+driven\b/i,
  /\b(?:drove|drives?)\b[^.]{0,40}\bDevTools panel\b/i,
  /\b(?:drove|drives?)\b[^.]{0,40}\bpanel\b/i,
  /\bStorybook server\b[^.]{0,40}\b(?:was|is|were|are)\s+(?:started|launched)\b/i,
  /\bmanager page\b[^.]{0,40}\b(?:was|is|were|are)\s+(?:started|opened|launched)\b/i,
  /\bstory\b[^.]{0,30}\brendered\b[^.]{0,30}\bbrowser\b/i,
  /\b(?:was|is|were|are)\s+rendered\b[^.]{0,30}\bbrowser\b/i,
  /\bcapture\b[^.]{0,30}\b(?:was|is)\s+taken\b/i,
];

/** Drive-API tokens no suite this milestone adds may carry, assembled so the scan cannot match itself. */
const FORBIDDEN_DRIVE_TOKENS = [
  `from '@play${'wright'}/test'`,
  `from 'play${'wright'}'`,
  `chromium.launch${'('}`,
  `.newPage${'('}`,
  `.goto${'('}`,
];

/** File-writing tokens the suite itself must not carry: it writes no file. */
const FORBIDDEN_WRITE_TOKENS = [
  `writeFile${'Sync'}`,
  `appendFile${'Sync'}`,
  `mkdir${'Sync'}`,
  `rm${'Sync'}`,
  `rename${'Sync'}`,
  `unlink${'Sync'}`,
  `createWrite${'Stream'}`,
];

/** The limit clauses `apps/angular-ai-devtools-extension-e2e/src/devtools-limit.ts` states. */
const DEVTOOLS_LIMIT_CLAUSES = [
  'chrome.devtools is undefined outside DevTools',
  'a devtools:// target is not a page Playwright surfaces',
  'the DevTools panel cannot be driven',
];

/** The six panel count fields the measurement record and `readPanelPins` share. */
const COUNT_FIELDS = [
  'panelSurfaces',
  'writtenRouteLiterals',
  'loaderKeys',
  'orderedPaths',
  'digestRows',
  'copyRecordSurfaces',
  'copyRecordSentencesCompared',
];

/** The six M061 count keys the record and the record itself carry, beside the derived counts. */
const M061_COUNT_FIELDS = [
  'panelSurfaces',
  'loaderKeys',
  'orderedPaths',
  'digestRows',
  'copyRecordSurfaces',
  'copyRecordSentencesCompared',
];

/**
 * The panel moves this milestone landed after the measurement record's capture.head: M081's T005
 * added the one `defer-payload-cost` surface and its loader key, moved `orderedPaths` 50 -> 51 and
 * the M061 counts with it, and declared the M081 budget move `{ milestone: 'M081', costKb: 75.97 }`
 * at its 611.41 kB ceiling; M082's T005 added the one `trigger-payoff` surface and its loader key,
 * moved `orderedPaths` 51 -> 52 and the M061 counts with it, and declared the M082 budget move
 * `{ milestone: 'M082', costKb: 75.99 }` at its 611.43 kB ceiling. The record stays frozen at its
 * capture.head, so the baseline this suite holds the working tree to is that record's panelPins
 * with these declared moves applied.
 */
const PANEL_MOVES = [
  {
    addedSurface: 'defer-payload-cost',
    addedLoaderKey: 'defer-payload-cost',
    budget: {
      milestone: 'M081',
      costKb: 75.97,
      ceilingKb: 611.41,
    },
  },
  {
    addedSurface: 'trigger-payoff',
    addedLoaderKey: 'trigger-payoff',
    budget: {
      milestone: 'M082',
      costKb: 75.99,
      ceilingKb: 611.43,
    },
  },
];

/**
 * The record's panelPins with the declared moves applied, as a fresh object so neither the
 * record nor a caller's copy is moved.
 * @param {Record<string, any>} panelPins
 * @returns {Record<string, any>}
 */
function expectedPanelPins(panelPins) {
  const expected = JSON.parse(JSON.stringify(panelPins));
  expected.panelSurfaces = Number(panelPins.panelSurfaces) + PANEL_MOVES.length;
  expected.panelSurfaceNames = [
    ...(panelPins.panelSurfaceNames ?? []),
    ...PANEL_MOVES.map((move) => move.addedSurface),
  ];
  expected.loaderKeys = Number(panelPins.loaderKeys) + PANEL_MOVES.length;
  expected.loaderKeyNames = [
    ...(panelPins.loaderKeyNames ?? []),
    ...PANEL_MOVES.map((move) => move.addedLoaderKey),
  ];
  expected.orderedPaths = Number(panelPins.orderedPaths) + PANEL_MOVES.length;
  if (isObject(panelPins.m061Counts)) {
    expected.m061Counts = {
      ...panelPins.m061Counts,
      panelSurfaces:
        Number(panelPins.m061Counts.panelSurfaces) + PANEL_MOVES.length,
      loaderKeys: Number(panelPins.m061Counts.loaderKeys) + PANEL_MOVES.length,
      orderedPaths:
        Number(panelPins.m061Counts.orderedPaths) + PANEL_MOVES.length,
    };
  }
  if (isObject(panelPins.budget)) {
    expected.budget = {
      ...panelPins.budget,
      milestoneBudgetMove: {
        ...(panelPins.budget.milestoneBudgetMove ?? {}),
        ...PANEL_MOVES[PANEL_MOVES.length - 1].budget,
      },
    };
  }
  return expected;
}

/** Every real file this suite read, by repository-relative path, with the sha256 it carried then. */
const READ_HASHES = new Map();

// ------------------------------------------------------------------ helpers ----

/** @param {string | Buffer} bytes @returns {string} */
function sha256(bytes) {
  return createHash('sha256').update(bytes).digest('hex');
}

/** @param {string} message @returns {never} */
function fail(message) {
  throw new Error(message);
}

/** @param {unknown} error @returns {string} */
function messageOf(error) {
  return error instanceof Error ? error.message : String(error);
}

/** @param {unknown} value @returns {boolean} */
function isObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

/** @param {string} rel @returns {string} */
function pathOf(rel) {
  return path.join(ROOT, ...rel.split('/'));
}

/**
 * Remember one real file's bytes the first time it is read and refuse a second read that answers
 * a different hash, so a file that moved mid-run is named rather than read twice.
 * @param {string} rel
 * @param {Buffer} bytes
 * @returns {Buffer}
 */
function track(rel, bytes) {
  const digest = sha256(bytes);
  if (READ_HASHES.has(rel)) {
    assert.equal(
      READ_HASHES.get(rel),
      digest,
      `${rel} moved while this suite was reading it: sha256 ${String(READ_HASHES.get(rel))} at first read, ${digest} now`,
    );
  } else {
    READ_HASHES.set(rel, digest);
  }
  return bytes;
}

/** @param {string} rel @returns {Buffer} */
function readRealBytes(rel) {
  const full = pathOf(rel);
  if (!existsSync(full)) {
    fail(
      `${rel} is missing from this checkout, so the reading this suite makes cannot be taken`,
    );
  }
  return track(rel, readFileSync(full));
}

/** @param {string} rel @returns {string} */
function readReal(rel) {
  return readRealBytes(rel).toString('utf8');
}

/**
 * The suite's own comment stripper, so empty and comment-only search spaces are refused without
 * leaning on the readers under test to decide what is code. Strings stay readable.
 * @param {string} text
 * @returns {string}
 */
function stripComments(text) {
  let out = '';
  let index = 0;
  while (index < text.length) {
    const character = text[index];
    const next = text[index + 1];
    if (character === '/' && next === '/') {
      while (index < text.length && text[index] !== '\n') {
        out += ' ';
        index += 1;
      }
      continue;
    }
    if (character === '/' && next === '*') {
      out += '  ';
      index += 2;
      while (
        index < text.length &&
        !(text[index] === '*' && text[index + 1] === '/')
      ) {
        out += text[index] === '\n' ? '\n' : ' ';
        index += 1;
      }
      if (index < text.length) {
        out += '  ';
        index += 2;
      }
      continue;
    }
    if (character === "'" || character === '"' || character === '`') {
      const quote = character;
      out += character;
      index += 1;
      while (index < text.length) {
        const current = text[index];
        if (current === '\\') {
          out += current + (text[index + 1] ?? '');
          index += 2;
          continue;
        }
        out += current;
        index += 1;
        if (current === quote) break;
      }
      continue;
    }
    out += character;
    index += 1;
  }
  return out;
}

/**
 * One committed code text required to carry code: missing, empty or comment-only is refused by
 * name rather than read as an empty search space.
 * @param {unknown} value
 * @param {string} rel
 * @param {string} what
 * @returns {string}
 */
function requireCodeText(value, rel, what) {
  if (typeof value !== 'string') {
    fail(
      `${rel} is missing: ${what} cannot be read, and a missing search space is refused naming the missing path`,
    );
  }
  if (value.trim() === '') {
    fail(`${rel} is empty: ${what} carries nothing to read`);
  }
  if (stripComments(value).trim() === '') {
    fail(
      `${rel} is comment-only: ${what} carries no code, so a reading over it is refused rather than passed over nothing`,
    );
  }
  return value;
}

/**
 * One JSON text required to carry a document: missing, empty or comment-only is refused by name,
 * and an unparseable document names its path.
 * @param {unknown} value
 * @param {string} rel
 * @param {string} what
 * @returns {any}
 */
function requireJsonText(value, rel, what) {
  if (typeof value !== 'string') {
    fail(
      `${rel} is missing: ${what} cannot be read, and a missing search space is refused naming the missing path`,
    );
  }
  if (value.trim() === '') {
    fail(`${rel} is empty: ${what} carries nothing to read`);
  }
  if (stripComments(value).trim() === '') {
    fail(
      `${rel} is comment-only: ${what} carries no document, so a reading over it is refused rather than passed over nothing`,
    );
  }
  try {
    return JSON.parse(value);
  } catch (error) {
    fail(`${rel} is not JSON (${messageOf(error)})`);
  }
}

/**
 * One JSON-with-comments tsconfig text, comments stripped outside strings before parsing.
 * @param {unknown} value
 * @param {string} rel
 * @param {string} what
 * @returns {any}
 */
function requireJsoncText(value, rel, what) {
  if (typeof value !== 'string') {
    fail(
      `${rel} is missing: ${what} cannot be read, and a missing search space is refused naming the missing path`,
    );
  }
  if (value.trim() === '') {
    fail(`${rel} is empty: ${what} carries nothing to read`);
  }
  const stripped = stripComments(value).trim();
  if (stripped === '') {
    fail(
      `${rel} is comment-only: ${what} carries no configuration, so a reading over it is refused rather than passed over nothing`,
    );
  }
  try {
    return JSON.parse(stripped);
  } catch (error) {
    fail(`${rel} is not JSON (${messageOf(error)})`);
  }
}

/**
 * A glob as an anchored regular expression: `**` spans path segments and `*` stays inside one.
 * @param {string} glob
 * @returns {RegExp}
 */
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

/** @param {string[]} left @param {string[]} right @returns {{ added: string[], removed: string[] }} */
function diffLists(left, right) {
  return {
    added: left.filter((entry) => !right.includes(entry)),
    removed: right.filter((entry) => !left.includes(entry)),
  };
}

/** @param {unknown} value @returns {string} */
function asJson(value) {
  return JSON.stringify(value);
}

// --------------------------------------------------------- git baseline ----

/**
 * Read the blobs of one set of paths at one commit, through two read-only git calls: `ls-tree -r`
 * names the tracked objects and `cat-file --batch` hands their bytes back without writing a file.
 * @param {string} head
 * @param {string[]} specs
 * @param {(rel: string) => boolean} keep
 * @returns {Map<string, Buffer>}
 */
function readGitBlobs(head, specs, keep) {
  const listed = execFileSync(
    'git',
    ['ls-tree', '-r', '-z', head, '--', ...specs],
    {
      cwd: ROOT,
      maxBuffer: 256 * 1024 * 1024,
    },
  );
  /** @type {Array<{ path: string, oid: string }>} */
  const entries = [];
  for (const chunk of listed.toString('utf8').split('\0')) {
    if (chunk === '') continue;
    const tab = chunk.indexOf('\t');
    if (tab < 0) continue;
    const [mode, type, oid] = chunk.slice(0, tab).split(' ');
    const rel = chunk.slice(tab + 1);
    if (type !== 'blob' || !keep(rel)) continue;
    entries.push({ path: rel, oid: oid ?? '' });
  }
  if (entries.length === 0) {
    fail(
      `git ls-tree at ${head} matched 0 file(s) for ${JSON.stringify(specs)}, so the baseline tree read would pass over nothing`,
    );
  }
  const batch = execFileSync('git', ['cat-file', '--batch'], {
    cwd: ROOT,
    input: `${entries.map((entry) => entry.oid).join('\n')}\n`,
    maxBuffer: 512 * 1024 * 1024,
  });
  /** @type {Map<string, Buffer>} */
  const blobs = new Map();
  let offset = 0;
  for (const entry of entries) {
    const newline = batch.indexOf(0x0a, offset);
    if (newline < 0) {
      fail(
        `git cat-file --batch ended before ${entry.path} at ${head}, so the baseline blob cannot be read`,
      );
    }
    const header = batch.toString('utf8', offset, newline);
    const parts = header.split(' ');
    const size = Number(parts[2]);
    if (!Number.isFinite(size)) {
      fail(
        `git cat-file --batch answered ${JSON.stringify(header)} for ${entry.path}, so the baseline blob cannot be read`,
      );
    }
    const content = batch.subarray(newline + 1, newline + 1 + size);
    if (!blobs.has(entry.path)) blobs.set(entry.path, content);
    offset = newline + 1 + size + 1;
  }
  return blobs;
}

// ---------------------------------------------------------- extension reading ----

/**
 * The message types `extension/background.js` re-broadcasts, read from its `RELAYED_TYPES` set.
 * @param {string} backgroundText
 * @returns {string[]}
 */
function readRelayedTypes(backgroundText) {
  const open = backgroundText.indexOf('const RELAYED_TYPES = new Set([');
  if (open < 0) {
    fail(
      `${BACKGROUND_REL} declares no RELAYED_TYPES set, so the extension reading cannot be taken`,
    );
  }
  const close = backgroundText.indexOf(']);', open);
  if (close <= open) {
    fail(
      `${BACKGROUND_REL} closes no RELAYED_TYPES set, so the extension reading cannot be taken`,
    );
  }
  return [...backgroundText.slice(open, close).matchAll(/'([^']+)'/g)].map(
    (match) => match[1] ?? '',
  );
}

/**
 * The extension reading of one manifest, background and relay text: the manifest's entries, its
 * content_scripts declarations, the RELAYED_TYPES set and every message type the background and
 * relay quote.
 * @param {string} manifestText
 * @param {string} backgroundText
 * @param {string} relayText
 * @returns {{ manifestKeys: string[], contentScripts: any[], relayedTypes: string[], messageTypes: string[] }}
 */
function readExtensionReading(manifestText, backgroundText, relayText) {
  const manifest = requireJsonText(
    manifestText,
    MANIFEST_REL,
    'the extension manifest',
  );
  if (!isObject(manifest)) {
    fail(`${MANIFEST_REL} is not a manifest object`);
  }
  if (!Array.isArray(manifest.content_scripts)) {
    fail(`${MANIFEST_REL} carries no content_scripts list`);
  }
  const quotedTypes = new Set();
  for (const [rel, text] of [
    [BACKGROUND_REL, backgroundText],
    [RELAY_REL, relayText],
  ]) {
    const code = requireCodeText(text, rel, `the extension reading of ${rel}`);
    for (const match of code.matchAll(
      /['"]((?:angular-ai|host):[a-z-]+)['"]/g,
    )) {
      quotedTypes.add(match[1] ?? '');
    }
  }
  const background = requireCodeText(
    backgroundText,
    BACKGROUND_REL,
    'the extension reading of background.js',
  );
  return {
    manifestKeys: Object.keys(manifest).sort(),
    contentScripts: manifest.content_scripts,
    relayedTypes: readRelayedTypes(background),
    messageTypes: [...quotedTypes].sort(),
  };
}

/**
 * The baseline the measurement record carries: its own `capture.head`, the tracked files at that
 * head it is read against, and the extension reading derived from the extension texts at that
 * commit.
 * @param {any} record
 * @returns {{ head: string, hashes: Map<string, string>, extensionRuntimePaths: string[], spikesPaths: string[], extensionReading: { manifestKeys: string[], contentScripts: any[], relayedTypes: string[], messageTypes: string[] } }}
 */
function readBaseline(record) {
  const head = String(record?.capture?.head ?? '').trim();
  if (!/^[0-9a-f]{40}$/i.test(head)) {
    fail(
      `${RECORD_REL}: capture.head is not a full commit sha (${JSON.stringify(record?.capture?.head)}), so the baseline the measurement record carries cannot be located`,
    );
  }
  try {
    execFileSync('git', ['merge-base', '--is-ancestor', head, 'HEAD'], {
      cwd: ROOT,
    });
  } catch {
    fail(
      `${RECORD_REL}: capture.head ${head} is not an ancestor of HEAD, so the baseline tree it names is not reachable from this checkout`,
    );
  }
  if (!Array.isArray(record.surfaces) || record.surfaces.length === 0) {
    fail(
      `${RECORD_REL}: surfaces carries no row, so the six explainer surface baseline is refused rather than passed over nothing`,
    );
  }
  const surfaceSources = record.surfaces.map((row) => String(row.source ?? ''));
  for (const source of surfaceSources) {
    if (source === '') {
      fail(
        `${RECORD_REL}: a surface row carries no source path, so its baseline hash cannot be read`,
      );
    }
  }
  const explicit = new Set([
    ...surfaceSources,
    ...PROMPT_CAPABILITY_FILES,
    MANIFEST_REL,
  ]);
  const blobs = readGitBlobs(
    head,
    [...explicit, EXTENSION_DIR, SPIKES_DIR],
    (rel) =>
      explicit.has(rel) ||
      /^extension\/[^/]+\.js$/.test(rel) ||
      rel.startsWith(`${SPIKES_DIR}/`),
  );
  const extensionRuntimePaths = [...blobs.keys()]
    .filter((rel) => /^extension\/[^/]+\.js$/.test(rel) || rel === MANIFEST_REL)
    .sort();
  const spikesPaths = [...blobs.keys()]
    .filter((rel) => rel.startsWith(`${SPIKES_DIR}/`))
    .sort();
  if (spikesPaths.length === 0) {
    fail(
      `git ls-tree at ${head} tracks 0 file(s) under ${SPIKES_DIR}, so the fixture tree reading would pass over nothing`,
    );
  }
  const hashes = new Map();
  const paths = [
    ...surfaceSources,
    ...PROMPT_CAPABILITY_FILES,
    ...extensionRuntimePaths,
    ...spikesPaths,
  ];
  for (const rel of paths) {
    if (hashes.has(rel)) continue;
    const content = blobs.get(rel);
    if (content === undefined) {
      fail(
        `${rel} is not tracked at ${head}, the baseline the measurement record carries, so its hash cannot be read`,
      );
    }
    hashes.set(rel, sha256(content));
  }
  const manifestBlob = blobs.get(MANIFEST_REL);
  const backgroundBlob = blobs.get(BACKGROUND_REL);
  const relayBlob = blobs.get(RELAY_REL);
  if (
    manifestBlob === undefined ||
    backgroundBlob === undefined ||
    relayBlob === undefined
  ) {
    fail(
      `${RECORD_REL}: the baseline at ${head} carries no ${MANIFEST_REL}, ${BACKGROUND_REL} and ${RELAY_REL}, so the extension reading baseline cannot be taken`,
    );
  }
  return {
    head,
    hashes,
    extensionRuntimePaths,
    spikesPaths,
    extensionReading: readExtensionReading(
      manifestBlob.toString('utf8'),
      backgroundBlob.toString('utf8'),
      relayBlob.toString('utf8'),
    ),
  };
}

// ----------------------------------------------------------- SUITE_DIFF_REASONS ----

/**
 * The `SUITE_DIFF_REASONS` rows a gate-integrity text declares, keyed by suite path.
 * @param {string} gateText
 * @returns {Map<string, string>}
 */
function readSuiteDiffReasons(gateText) {
  const rows = new Map();
  const pattern =
    /^[ \t]*'([^']+(?:\.test\.m?[jt]s|\.spec\.ts))':\s*\r?\n\s*(['"])([\s\S]*?)\2,\s*$/gm;
  let match;
  while ((match = pattern.exec(gateText)) !== null) {
    rows.set(match[1] ?? '', match[3] ?? '');
  }
  return rows;
}

/** @param {string} text @returns {boolean} */
function headerNamesMilestone(text) {
  const header = text.split(/\r?\n/).slice(0, 10).join('\n');
  return /\bM080\b/.test(header);
}

/** @param {string} text @returns {string[]} */
function testTitlesOf(text) {
  const titles = [];
  for (const line of text.split(/\r?\n/)) {
    const match = /^[ \t]*(?:test|it)\(\s*(['"`])(.*?)\1/.exec(line);
    if (match !== null) titles.push(match[2] ?? '');
  }
  return titles;
}

/**
 * Find a forbidden code token in one showcase text.
 * @param {string} text
 * @param {string} rel
 * @returns {void}
 */
function assertNoForbiddenStoryTokens(text, rel) {
  const code = maskStringLiterals(text);
  for (const token of FORBIDDEN_CODE_TOKENS) {
    const match = token.pattern.exec(code);
    if (match !== null) {
      fail(
        `${rel} carries ${token.label} (${JSON.stringify(match[0])}) — no chrome.* member, page global or page read appears in any showcase story or declaration`,
      );
    }
  }
  const bare = stripComments(text);
  for (const token of FORBIDDEN_TEXT_TOKENS) {
    if (bare.includes(token)) {
      fail(
        `${rel} carries the token ${JSON.stringify(token)} — no content script, manifest entry or message type appears in any showcase story or declaration`,
      );
    }
  }
}

/**
 * Every import specifier one story text names, through comments stripped so only real imports
 * count.
 * @param {string} storyText
 * @returns {string[]}
 */
function importSpecifiersOf(storyText) {
  const bare = stripComments(storyText);
  const specs = [];
  for (const match of bare.matchAll(
    /\bfrom\s*(['"])([^'"\n]+)\1|import\s*\(\s*(['"])([^'"\n]+)\3\s*\)/g,
  )) {
    const spec = match[2] ?? match[4] ?? '';
    if (spec !== '') specs.push(spec);
  }
  return specs;
}

// -------------------------------------------------------- the panel contract ----

/**
 * Everything SC5 asserts over one set of committed texts and one baseline. The real run hands the
 * committed files; every mutant hands an in-memory copy with one text, hash, suite or record
 * changed, so the same check proves each rule bites.
 * @param {any} inputs
 * @param {ReturnType<typeof readBaseline>} baseline
 * @returns {any}
 */
function verifyPanelUnchanged(inputs, baseline) {
  const record = requireJsonText(
    inputs.recordText,
    RECORD_REL,
    'the measurement record',
  );
  if (!isObject(record)) {
    fail(`${RECORD_REL} is not one measurement document`);
  }
  const recordPins = record.panelPins;
  if (!isObject(recordPins)) {
    fail(
      `${RECORD_REL} carries no panelPins block, so the panel baseline is missing`,
    );
  }
  const pinned = expectedPanelPins(recordPins);
  if (!Array.isArray(record.surfaces) || record.surfaces.length === 0) {
    fail(
      `${RECORD_REL} carries no surfaces list, so the surface baseline is missing`,
    );
  }
  if (!isObject(record.capture) || typeof record.capture.head !== 'string') {
    fail(
      `${RECORD_REL} carries no capture.head, so the baseline it names is missing`,
    );
  }

  // ---------------------------------------------------------- the texts ----
  const routesText = requireCodeText(
    inputs.routesText,
    ROUTES_REL,
    'the panel route table',
  );
  const loadersText = requireCodeText(
    inputs.loadersText,
    LOADERS_REL,
    'the panel demo loader map',
  );
  const budgetText = requireCodeText(
    inputs.budgetText,
    BUDGET_REL,
    'the panel bundle budget pin',
  );
  const digestDoc = requireJsonText(
    inputs.digestText,
    DIGEST_REL,
    'the copy digest',
  );
  const copyRecordDoc = requireJsonText(
    inputs.copyRecordText,
    COPY_RECORD_REL,
    'the M048 copy record',
  );
  const m061Doc = requireJsonText(
    inputs.m061Text,
    M061_REL,
    'the M061 surface record',
  );
  const tsconfigCheckPath = String(pinned.tsconfigCheck?.path ?? '');
  const tsconfigAppPath = String(pinned.tsconfigApp?.path ?? '');
  if (tsconfigCheckPath === '' || tsconfigAppPath === '') {
    fail(
      `${RECORD_REL}: panelPins names no tsconfigCheck.path and tsconfigApp.path, so the type-check baseline is missing`,
    );
  }
  const tsconfigCheckText = requireJsoncText(
    inputs.tsconfigCheckText,
    tsconfigCheckPath,
    'the panel type-check configuration',
  );
  const tsconfigAppText = requireJsoncText(
    inputs.tsconfigAppText,
    tsconfigAppPath,
    'the panel app configuration',
  );
  const projectJsonText = requireJsonText(
    inputs.projectJsonText,
    PROJECT_REL,
    'the panel project configuration',
  );
  const packageJsonText = requireJsonText(
    inputs.packageJsonText,
    PACKAGE_REL,
    'the package manifest',
  );
  const specRel = String(record.recordedFacts?.source ?? '');
  if (specRel === '') {
    fail(
      `${RECORD_REL}: recordedFacts.source names no explainer answer suite, so the recorded facts baseline is missing`,
    );
  }
  const specText = requireCodeText(
    inputs.specText,
    specRel,
    'the explainer answer record suite',
  );
  const showcaseDeclarationText = requireCodeText(
    inputs.showcaseDeclarationText,
    SHOWCASE_DECL_REL,
    'the showcase inventory declaration',
  );
  const mainText = requireCodeText(
    inputs.mainText,
    MAIN_REL,
    'the panel entry main.ts',
  );
  const appText = requireCodeText(
    inputs.appText,
    APP_REL,
    'the panel entry app.ts',
  );
  const appHtmlText = requireCodeText(
    inputs.appHtmlText,
    APP_HTML_REL,
    'the panel entry app.html',
  );
  const gateText = requireCodeText(
    inputs.gateText,
    GATE_REL,
    'the gate-integrity suite',
  );
  const recordingsDoc = requireJsonText(
    inputs.recordingsText,
    RECORDINGS_REL,
    'the recordings manifest',
  );
  const devtoolsLimitText = requireCodeText(
    inputs.devtoolsLimitText,
    DEVTOOLS_LIMIT_REL,
    'the DevTools panel limit constant',
  );
  const manifestText = requireCodeText(
    inputs.manifestText,
    MANIFEST_REL,
    'the extension manifest',
  );
  const backgroundText = requireCodeText(
    inputs.backgroundText,
    BACKGROUND_REL,
    'the extension background worker',
  );
  const relayText = requireCodeText(
    inputs.relayText,
    RELAY_REL,
    'the extension relay',
  );

  // ------------------------------------------------ the panel counts (E18) ----
  let pins;
  try {
    pins = readPanelPins({
      routes: routesText,
      loaders: loadersText,
      budget: budgetText,
      digest: inputs.digestText,
      copyRecord: inputs.copyRecordText,
      m061: inputs.m061Text,
    });
  } catch (error) {
    fail(
      `the panel pins cannot be read from ${ROUTES_REL}, ${LOADERS_REL}, ${BUDGET_REL}, ${DIGEST_REL}, ${COPY_RECORD_REL} and ${M061_REL}: ${messageOf(error)}`,
    );
  }
  /** @param {string} label @param {number} actual @param {number} expected @param {string} source */
  const assertCount = (label, actual, expected, source) => {
    if (actual !== expected) {
      fail(
        `${source}: ${label} is ${String(actual)}, where the measurement record carries ${String(expected)} — the ${label} count moved ${String(expected)} -> ${String(actual)}`,
      );
    }
  };
  /** @param {string} label @param {string[]} actual @param {string[]} expected @param {string} source */
  const assertNames = (label, actual, expected, source) => {
    const { added, removed } = diffLists(actual, expected);
    if (added.length > 0 || removed.length > 0) {
      fail(
        `${source}: ${label} names ${String(actual.length)} entr(ies) where the measurement record carries ${String(expected.length)}${added.length > 0 ? `; added: ${added.map((entry) => JSON.stringify(entry)).join(', ')}` : ''}${removed.length > 0 ? `; dropped: ${removed.map((entry) => JSON.stringify(entry)).join(', ')}` : ''} — the ${label} count moved ${String(expected.length)} -> ${String(actual.length)}`,
      );
    }
  };
  assertNames(
    'panelSurfaceNames',
    pins.panelSurfaceNames,
    pinned.panelSurfaceNames ?? [],
    ROUTES_REL,
  );
  assertNames(
    'writtenRoutes',
    pins.writtenRoutes,
    pinned.writtenRoutes ?? [],
    ROUTES_REL,
  );
  assertNames(
    'loaderKeyNames',
    pins.loaderKeyNames,
    pinned.loaderKeyNames ?? [],
    LOADERS_REL,
  );
  for (const field of COUNT_FIELDS) {
    assertCount(field, pins[field], Number(pinned[field]), RECORD_REL);
  }
  if (!isObject(pinned.m061Counts)) {
    fail(
      `${RECORD_REL}: panelPins carries no m061Counts block, so the M061 baseline is missing`,
    );
  }
  for (const field of M061_COUNT_FIELDS) {
    const m061Baseline = Number(pinned.m061Counts[field]);
    assertCount(
      `m061Counts.${field}`,
      pins.m061Counts[field],
      m061Baseline,
      M061_REL,
    );
    assertCount(field, pins[field], m061Baseline, M061_REL);
  }

  // ---------------------------------------------------- the budget (E19) ----
  const budgetBaseline = pinned.budget;
  if (!isObject(budgetBaseline)) {
    fail(
      `${RECORD_REL}: panelPins carries no budget block, so the budget baseline is missing`,
    );
  }
  const budget = pins.budget;
  /** @param {string} label @param {unknown} actual @param {unknown} expected */
  const assertBudgetValue = (label, actual, expected) => {
    if (actual !== expected) {
      fail(
        `${BUDGET_REL}: ${label} is ${JSON.stringify(actual)}, where the measurement record carries ${JSON.stringify(expected)} — the budget moved ${JSON.stringify(expected)} -> ${JSON.stringify(actual)}`,
      );
    }
  };
  assertBudgetValue(
    'EXPECTED_INITIAL_BUDGET.maximumWarning',
    budget.expectedInitialBudget.maximumWarning,
    budgetBaseline.expectedInitialBudget?.maximumWarning,
  );
  assertBudgetValue(
    'EXPECTED_INITIAL_BUDGET.maximumError',
    budget.expectedInitialBudget.maximumError,
    budgetBaseline.expectedInitialBudget?.maximumError,
  );
  assertBudgetValue(
    'PRE_MILESTONE_INITIAL_KB',
    budget.preMilestoneInitialKb,
    budgetBaseline.preMilestoneInitialKb,
  );
  assertBudgetValue(
    'MILESTONE_BUDGET_MOVE.milestone',
    budget.milestoneBudgetMove.milestone,
    budgetBaseline.milestoneBudgetMove?.milestone,
  );
  assertBudgetValue(
    'MILESTONE_BUDGET_MOVE.costKb',
    budget.milestoneBudgetMove.costKb,
    budgetBaseline.milestoneBudgetMove?.costKb,
  );
  assertBudgetValue(
    'MILESTONE_BUDGET_MOVE.ceilingKb',
    budget.milestoneBudgetMove.ceilingKb,
    budgetBaseline.milestoneBudgetMove?.ceilingKb,
  );
  const moveDeclaration =
    /export\s+const\s+MILESTONE_BUDGET_MOVE\b[\s\S]*?\n\};/.exec(budgetText);
  if (moveDeclaration === null) {
    fail(
      `${BUDGET_REL}: MILESTONE_BUDGET_MOVE carries no closed object literal, so the declared share and its measurement cannot be read`,
    );
  }
  const measuredMatches = [
    ...moveDeclaration[0].matchAll(/at\s+([\d,]+)\s+B\s+\(([\d.]+)\s+kB\)/g),
  ];
  if (measuredMatches.length === 0) {
    fail(
      `${BUDGET_REL}: MILESTONE_BUDGET_MOVE states no measured initial total in bytes beside its kB reading, so the ceiling cannot be held to a byte`,
    );
  }
  const measuredMatch = measuredMatches[measuredMatches.length - 1];
  const measuredBytes = Number((measuredMatch[1] ?? '').replace(/,/g, ''));
  const measuredKb = Number(measuredMatch[2]);
  if (!Number.isFinite(measuredBytes) || !Number.isFinite(measuredKb)) {
    fail(
      `${BUDGET_REL}: the measured total ${JSON.stringify(measuredMatch[0])} is not numeric, so the ceiling cannot be held to a byte`,
    );
  }
  const ceilingBytes = Math.round(budget.milestoneBudgetMove.ceilingKb * 1000);
  if (measuredBytes > ceilingBytes) {
    fail(
      `${BUDGET_REL}: the measured initial total ${String(measuredBytes)} B is ${String(measuredBytes - ceilingBytes)} B past the declared ceiling ${String(budget.milestoneBudgetMove.ceilingKb)} kB (${String(ceilingBytes)} B) — no byte growth past the ceiling is allowed`,
    );
  }

  // ---------------------------------------------- the type-check scope (E19) ----
  /** @param {string} rel @param {any} actual @param {any[]} expected */
  const assertListEquals = (rel, actual, expected) => {
    if (asJson(actual) !== asJson(expected)) {
      fail(
        `${rel}: reads ${asJson(actual)}, where the measurement record carries ${asJson(expected)} — the declared scope moved`,
      );
    }
  };
  assertListEquals(
    tsconfigCheckPath,
    tsconfigCheckText.include,
    pinned.tsconfigCheck.include,
  );
  assertListEquals(
    tsconfigCheckPath,
    tsconfigCheckText.exclude,
    pinned.tsconfigCheck.exclude,
  );
  assertListEquals(
    tsconfigAppPath,
    tsconfigAppText.include,
    pinned.tsconfigApp.include,
  );
  assertListEquals(
    tsconfigAppPath,
    tsconfigAppText.exclude,
    pinned.tsconfigApp.exclude,
  );
  if (
    !Array.isArray(tsconfigCheckText.include) ||
    !tsconfigCheckText.include.includes('src/**/*.ts')
  ) {
    fail(
      `${tsconfigCheckPath}: include carries ${asJson(tsconfigCheckText.include)} and names no src/**/*.ts, so npm run check:panel would not type-check every showcase story`,
    );
  }
  for (const expectedExclude of ['src/**/*.spec.ts', 'src/**/*.test.ts']) {
    if (
      !Array.isArray(tsconfigAppText.exclude) ||
      !tsconfigAppText.exclude.includes(expectedExclude)
    ) {
      fail(
        `${tsconfigAppPath}: exclude carries ${asJson(tsconfigAppText.exclude)} and names no ${expectedExclude}, so the app configuration no longer excludes specs and tests and not stories`,
      );
    }
  }
  const scripts = isObject(packageJsonText.scripts)
    ? packageJsonText.scripts
    : {};
  const expectedCheckPanel = `tsc -p ${tsconfigCheckPath}`;
  if (scripts['check:panel'] !== expectedCheckPanel) {
    fail(
      `${PACKAGE_REL}: scripts["check:panel"] is ${JSON.stringify(scripts['check:panel'])}, where npm run check:panel is ${JSON.stringify(expectedCheckPanel)} so every showcase story under src is type-checked`,
    );
  }
  if (
    typeof scripts.check !== 'string' ||
    !scripts.check.includes('npm run check:panel')
  ) {
    fail(
      `${PACKAGE_REL}: scripts.check does not name npm run check:panel, so npm run check no longer type-checks every showcase story`,
    );
  }
  const projectTest = projectJsonText?.targets?.test?.options;
  if (!isObject(projectTest)) {
    fail(
      `${PROJECT_REL}: the panel test target declares no options, so the panel test scope cannot be read`,
    );
  }
  assertListEquals(
    PROJECT_REL,
    projectTest.include,
    pinned.panelTestTarget?.include,
  );
  assertListEquals(
    PROJECT_REL,
    projectTest.exclude,
    pinned.panelTestTarget?.exclude,
  );

  // ----------------------------------------- the stories' placement (E19) ----
  let showcaseRows;
  try {
    showcaseRows = readShowcaseInventory(showcaseDeclarationText).rows;
  } catch (error) {
    fail(`${SHOWCASE_DECL_REL}: ${messageOf(error)}`);
  }
  if (showcaseRows.length === 0) {
    fail(
      `${SHOWCASE_DECL_REL}: SHOWCASE_SURFACES declares zero rows, so the story placement check would pass over nothing`,
    );
  }
  const seenStories = new Set();
  for (const row of showcaseRows) {
    const story = String(row.story ?? '');
    const surface = String(row.surface ?? '');
    if (story === '') {
      fail(
        `${SHOWCASE_DECL_REL}: the surface ${JSON.stringify(surface)} names no story path, so its placement cannot be proved`,
      );
    }
    if (seenStories.has(story)) {
      fail(
        `${SHOWCASE_DECL_REL}: the story ${story} is named twice, so its placement is not one row`,
      );
    }
    seenStories.add(story);
    if (!story.endsWith('.stories.ts')) {
      fail(
        `${SHOWCASE_DECL_REL}: the showcase story ${story} (surface ${surface}) is not a .stories.ts file — every showcase story is a .stories.ts file`,
      );
    }
    if (
      PANEL_FILE_GLOB.test(path.posix.basename(story)) ||
      COPY_SURFACE_GLOB.test(story)
    ) {
      fail(
        `${SHOWCASE_DECL_REL}: the showcase story ${story} (surface ${surface}) is named as a panel-*.ts file in the copy-surface glob ${String(COPY_SURFACE_GLOB)} — a showcase story is never a panel-*.ts file and adds no copy-record row and no surface`,
      );
    }
    if (!story.startsWith(SHOWCASE_STORY_DIR)) {
      fail(
        `${SHOWCASE_DECL_REL}: the showcase story ${story} (surface ${surface}) sits outside ${SHOWCASE_STORY_DIR}, where the review-only showcase stories live`,
      );
    }
    const copyFiles = Array.isArray(copyRecordDoc.surfaces)
      ? copyRecordDoc.surfaces.map((entry) => String(entry?.file ?? ''))
      : [];
    if (copyFiles.includes(story)) {
      fail(
        `${COPY_RECORD_REL}: the copy record carries a surface row for the showcase story ${story} — a story named outside the panel-*.ts copy-surface glob adds no copy-record row`,
      );
    }
    const digestEntries = Array.isArray(digestDoc.entries)
      ? digestDoc.entries
      : [];
    if (digestEntries.some((entry) => String(entry?.file ?? '') === story)) {
      fail(
        `${DIGEST_REL}: the copy digest carries a row for the showcase story ${story} — a story adds no digest row`,
      );
    }
    const m061Files = Array.isArray(m061Doc.surfaces)
      ? m061Doc.surfaces.map((entry) => String(entry?.file ?? ''))
      : [];
    if (m061Files.includes(story)) {
      fail(
        `${M061_REL}: the M061 record carries a surface row for the showcase story ${story} — a story named outside the panel-*.ts copy-surface glob adds no surface`,
      );
    }
  }

  // ------------------------------------------- no panel entry names a story ----
  const storyTokens = [...seenStories].flatMap((story) => [
    story,
    path.posix.basename(story),
    path.posix.basename(story).replace(/\.ts$/, ''),
  ]);
  for (const [rel, text] of [
    [MAIN_REL, mainText],
    [APP_REL, appText],
    [APP_HTML_REL, appHtmlText],
    [ROUTES_REL, routesText],
  ]) {
    for (const token of [...storyTokens, '.stories']) {
      if (text.includes(token)) {
        fail(
          `${rel} names ${JSON.stringify(token)} — no panel entry imports or names a showcase story, so the initial bundle moves no byte`,
        );
      }
    }
  }
  if (!appHtmlText.includes('<app-panel-shell></app-panel-shell>')) {
    fail(
      `${APP_HTML_REL} no longer mounts <app-panel-shell></app-panel-shell>, so the panel entry the surface contract names has moved`,
    );
  }

  // ------------------------------------------ the stories' imports (E19) ----
  const storySummary = [];
  for (const row of showcaseRows) {
    const story = String(row.story);
    const surface = String(row.surface ?? '');
    const storyText = inputs.storyTexts?.get?.(story);
    if (typeof storyText !== 'string') {
      fail(
        `${story} is missing: the showcase story for the surface ${surface} cannot be read, and a missing search space is refused naming the missing path`,
      );
    }
    requireCodeText(storyText, story, 'the showcase story');
    let storySpec;
    try {
      storySpec = readStory(storyText);
    } catch (error) {
      fail(`${story}: ${messageOf(error)}`);
    }
    if (storySpec.storyPath !== story) {
      fail(
        `${story}: declares storyPath ${JSON.stringify(storySpec.storyPath)}, where its own row carries ${JSON.stringify(story)}`,
      );
    }
    if (storySpec.importName !== row.component) {
      fail(
        `${story}: imports the binding ${storySpec.importName} where its row is ${row.component} — a showcase story imports only its shipped component`,
      );
    }
    if (!storySpec.importSpecifier.startsWith('.')) {
      fail(
        `${story}: its relative import ${JSON.stringify(storySpec.importSpecifier)} is not relative, so it does not resolve to the row's shipped component`,
      );
    }
    const resolved = path.posix.normalize(
      path.posix.join(
        path.posix.dirname(story),
        storySpec.importSpecifier.endsWith('.ts')
          ? storySpec.importSpecifier
          : `${storySpec.importSpecifier}.ts`,
      ),
    );
    if (resolved !== row.source) {
      fail(
        `${story}: its import ${JSON.stringify(storySpec.importSpecifier)} resolves to ${resolved}, where the row's shipped component is ${row.source}`,
      );
    }
    for (const specifier of importSpecifiersOf(storyText)) {
      if (
        specifier === 'storybook' ||
        specifier.startsWith('@storybook/') ||
        specifier.startsWith('@storybook')
      ) {
        fail(
          `${story}: imports the Storybook package ${JSON.stringify(specifier)} — a showcase story imports only its shipped component and workspace modules and never a Storybook package`,
        );
      }
      if (!specifier.startsWith('.') && !specifier.startsWith('@angular/')) {
        fail(
          `${story}: imports ${JSON.stringify(specifier)}, which is not its shipped component or a workspace module`,
        );
      }
    }
    assertNoForbiddenStoryTokens(storyText, story);
    storySummary.push({
      surface,
      story,
      importSpecifier: storySpec.importSpecifier,
      importName: storySpec.importName,
      variants: storySpec.variants.length,
    });
  }
  assertNoForbiddenStoryTokens(showcaseDeclarationText, SHOWCASE_DECL_REL);

  // every story is type-checked: it matches an include glob and no exclude glob of both configs,
  // and the panel test target include charges no story.
  const assertStoryTypeChecked = (rel, config) => {
    const includes = Array.isArray(config?.include)
      ? config.include.map((pattern) => globToRegExp(String(pattern)))
      : [];
    const excludes = Array.isArray(config?.exclude)
      ? config.exclude.map((pattern) => globToRegExp(String(pattern)))
      : [];
    for (const story of seenStories) {
      const relative = story.replace(/^apps\/angular-ai-devtools\//, '');
      for (const pattern of excludes) {
        if (pattern.test(relative)) {
          fail(
            `${rel}: exclude pattern ${String(pattern)} matches the showcase story ${story}, so npm run check:panel would not type-check it`,
          );
        }
      }
      if (!includes.some((pattern) => pattern.test(relative))) {
        fail(
          `${rel}: include carries no pattern matching the showcase story ${story}, so the story is outside the type-check scope`,
        );
      }
    }
  };
  assertStoryTypeChecked(tsconfigCheckPath, tsconfigCheckText);
  assertStoryTypeChecked(tsconfigAppPath, tsconfigAppText);
  const panelIncludes = (projectTest.include ?? []).map((pattern) =>
    globToRegExp(String(pattern)),
  );
  for (const story of seenStories) {
    const relative = story.replace(/^apps\/angular-ai-devtools\//, '');
    for (const pattern of panelIncludes) {
      if (pattern.test(relative) || pattern.test(story)) {
        fail(
          `${PROJECT_REL}: the panel test target include pattern ${String(pattern)} matches the showcase story ${story}, so a showcase story would run in the panel test target`,
        );
      }
    }
  }

  // ----------------------------------------- the surface sources (E20) ----
  let surfaceRows;
  try {
    surfaceRows = readSurfaceSpec(specText, routesText).rows;
  } catch (error) {
    fail(`${specRel}: ${messageOf(error)}`);
  }
  const surfaceByName = new Map(
    surfaceRows.map((row) => [String(row.surface), row]),
  );
  const surfaceHashes = {};
  for (const expected of record.surfaces) {
    const surface = String(expected.surface ?? '');
    const source = String(expected.source ?? '');
    const derived = surfaceByName.get(surface);
    if (derived === undefined) {
      fail(
        `${specRel}: the explainer surface ${JSON.stringify(surface)} the measurement record carries can no longer be read from the recorded facts suite`,
      );
    }
    for (const [field, actual, baselineValue] of [
      ['selector', derived.selector, expected.selector],
      ['component', derived.component, expected.component],
      ['source', derived.file, expected.source],
      ['route', derived.route, expected.route],
      ['fact', derived.fact, expected.fact],
    ]) {
      if (actual !== baselineValue) {
        fail(
          `${source || surface}: the ${field} reads ${JSON.stringify(actual)}, where the measurement record carries ${JSON.stringify(baselineValue)} — the explainer surface moved`,
        );
      }
    }
    const current = inputs.currentHashes?.get?.(source);
    if (typeof current !== 'string') {
      fail(
        `${source} is missing from the hashed tree, so the surface source cannot be proved untouched`,
      );
    }
    const baselineHash = baseline.hashes.get(source);
    if (baselineHash === undefined) {
      fail(
        `${source} carries no baseline hash at ${baseline.head}, so its untouched reading would pass over nothing`,
      );
    }
    if (String(expected.sha256) !== baselineHash) {
      fail(
        `${RECORD_REL}: surfaces[${surface}].sha256 (${source}) is ${JSON.stringify(expected.sha256)}, where the baseline tree at ${baseline.head} carries ${baselineHash} — the measurement record was hand-edited or the baseline moved`,
      );
    }
    if (current !== baselineHash) {
      fail(
        `${source}: sha256 is ${current} where the baseline at ${baseline.head} carries ${baselineHash} — the surface source moved and this milestone changes no surface source`,
      );
    }
    surfaceHashes[surface] = current;
  }

  // the recorded facts name none of the six surfaces.
  let recordedFacts;
  try {
    recordedFacts = readRecordedFacts(specText, loadersText);
  } catch (error) {
    fail(`${specRel}: ${messageOf(error)}`);
  }
  const factsBaseline = record.recordedFacts?.facts;
  if (!isObject(factsBaseline) || !Array.isArray(factsBaseline.keys)) {
    fail(
      `${RECORD_REL}: recordedFacts.facts carries no keys list, so the FACTS baseline is missing`,
    );
  }
  if (asJson(recordedFacts.facts.keys) !== asJson(factsBaseline.keys)) {
    const { added, removed } = diffLists(
      recordedFacts.facts.keys,
      factsBaseline.keys,
    );
    fail(
      `${LOADERS_REL}: FACTS keys read ${recordedFacts.facts.count} entr(ies) where the measurement record carries ${String(factsBaseline.count)}${added.length > 0 ? `; added: ${asJson(added)}` : ''}${removed.length > 0 ? `; dropped: ${asJson(removed)}` : ''} — FACTS moved`,
    );
  }
  if (recordedFacts.facts.namedCount !== 0) {
    fail(
      `${LOADERS_REL}: FACTS names the explainer surface(s) ${asJson(recordedFacts.facts.namedSurfaces)}, where FACTS names none of the six — a showcase story is not a FACTS row`,
    );
  }

  // ------------------------------------ the prompt-capability files (E20) ----
  const promptHashes = {};
  for (const rel of PROMPT_CAPABILITY_FILES) {
    const current = inputs.currentHashes?.get?.(rel);
    if (typeof current !== 'string') {
      fail(
        `${rel} is missing from the hashed tree, so the M079 prompt-capability file cannot be proved untouched`,
      );
    }
    const baselineHash = baseline.hashes.get(rel);
    if (baselineHash === undefined) {
      fail(
        `${rel} carries no baseline hash at ${baseline.head}, so its untouched reading would pass over nothing`,
      );
    }
    if (current !== baselineHash) {
      fail(
        `${rel}: sha256 is ${current} where the baseline at ${baseline.head} carries ${baselineHash} — the prompt-capability file moved and this milestone changes no prompt-capability file`,
      );
    }
    promptHashes[rel] = current;
  }

  // ------------------------------------------ the extension reading (E20) ----
  let reading;
  try {
    reading = readExtensionReading(manifestText, backgroundText, relayText);
  } catch (error) {
    fail(`${MANIFEST_REL}: ${messageOf(error)}`);
  }
  const baseReading = baseline.extensionReading;
  {
    const { added, removed } = diffLists(
      reading.manifestKeys,
      baseReading.manifestKeys,
    );
    if (added.length > 0 || removed.length > 0) {
      fail(
        `${MANIFEST_REL}: carries ${String(reading.manifestKeys.length)} manifest entr(ies) where the baseline at ${baseline.head} carries ${String(baseReading.manifestKeys.length)}${added.length > 0 ? `; added: ${added.map((entry) => JSON.stringify(entry)).join(', ')}` : ''}${removed.length > 0 ? `; dropped: ${removed.map((entry) => JSON.stringify(entry)).join(', ')}` : ''} — this milestone adds no manifest entry (${added[0] ? JSON.stringify(added[0]) : 'manifest entry moved'})`,
      );
    }
    if (reading.contentScripts.length !== baseReading.contentScripts.length) {
      fail(
        `${MANIFEST_REL}: content_scripts declares ${String(reading.contentScripts.length)} declaration(s) where the baseline at ${baseline.head} carries ${String(baseReading.contentScripts.length)} — a content script declaration was added or dropped (content_scripts count ${String(baseReading.contentScripts.length)} -> ${String(reading.contentScripts.length)})`,
      );
    }
    if (asJson(reading.contentScripts) !== asJson(baseReading.contentScripts)) {
      fail(
        `${MANIFEST_REL}: content_scripts reads ${asJson(reading.contentScripts)}, where the baseline at ${baseline.head} carries ${asJson(baseReading.contentScripts)} — a content script was added or dropped`,
      );
    }
    const relayed = diffLists(reading.relayedTypes, baseReading.relayedTypes);
    if (relayed.added.length > 0 || relayed.removed.length > 0) {
      fail(
        `${BACKGROUND_REL}: RELAYED_TYPES carries ${String(reading.relayedTypes.length)} type(s) where the baseline at ${baseline.head} carries ${String(baseReading.relayedTypes.length)}${relayed.added.length > 0 ? `; added: ${relayed.added.map((entry) => JSON.stringify(entry)).join(', ')}` : ''}${relayed.removed.length > 0 ? `; dropped: ${relayed.removed.map((entry) => JSON.stringify(entry)).join(', ')}` : ''} — RELAYED_TYPES moved (${String(baseReading.relayedTypes.length)} -> ${String(reading.relayedTypes.length)})`,
      );
    }
    const messages = diffLists(reading.messageTypes, baseReading.messageTypes);
    if (messages.added.length > 0 || messages.removed.length > 0) {
      fail(
        `${BACKGROUND_REL} / ${RELAY_REL}: quote ${String(reading.messageTypes.length)} message type(s) where the baseline at ${baseline.head} carries ${String(baseReading.messageTypes.length)}${messages.added.length > 0 ? `; added: ${messages.added.map((entry) => JSON.stringify(entry)).join(', ')}` : ''}${messages.removed.length > 0 ? `; dropped: ${messages.removed.map((entry) => JSON.stringify(entry)).join(', ')}` : ''} — a message type was added or dropped (${String(baseReading.messageTypes.length)} -> ${String(reading.messageTypes.length)})`,
      );
    }
  }
  for (const rel of baseline.extensionRuntimePaths) {
    const current = inputs.currentHashes?.get?.(rel);
    if (typeof current !== 'string') {
      fail(
        `${rel} is missing from the hashed tree, so the extension runtime file cannot be proved untouched`,
      );
    }
    const baselineHash = baseline.hashes.get(rel);
    if (current !== baselineHash) {
      fail(
        `${rel}: sha256 is ${current} where the baseline at ${baseline.head} carries ${String(baselineHash)} — the extension runtime file moved and this milestone changes no extension file`,
      );
    }
  }

  // ------------------------------------------ the fixture tree (E20) ----
  for (const rel of baseline.spikesPaths) {
    const current = inputs.currentHashes?.get?.(rel);
    if (typeof current !== 'string') {
      fail(
        `${rel} is missing from the hashed tree, so the ${SPIKES_DIR} fixture tree cannot be proved untouched`,
      );
    }
    const baselineHash = baseline.hashes.get(rel);
    if (current !== baselineHash) {
      fail(
        `${rel}: sha256 is ${current} where the baseline at ${baseline.head} carries ${String(baselineHash)} — the ${SPIKES_DIR} fixture tree moved and this milestone modifies no fixture`,
      );
    }
  }

  // ----------------------------------------- the record discipline (E20) ----
  if (!(inputs.suiteTexts instanceof Map) || inputs.suiteTexts.size === 0) {
    fail(
      `${GATE_REL}: no suite text was read (0 suite text(s)), so the SUITE_DIFF_REASONS check would pass over nothing`,
    );
  }
  if (!Array.isArray(recordingsDoc) || recordingsDoc.length === 0) {
    fail(
      `${RECORDINGS_REL} carries no recording row, so the record discipline check would pass over nothing`,
    );
  }
  const ownRow = record.recordings?.row;
  const staleRecords = Array.isArray(record.recordings?.staleRecords)
    ? record.recordings.staleRecords
    : [];
  if (!isObject(ownRow) || staleRecords.length === 0) {
    fail(
      `${RECORD_REL}: recordings carries no own row and no staleRecords list, so the records this milestone writes or re-derives cannot be named`,
    );
  }
  const expectedRecords = [
    {
      recording: String(ownRow.recording ?? ''),
      arm: String(ownRow.arm ?? ''),
      suite: String(ownRow.suite ?? ''),
    },
    ...staleRecords.map((entry) => ({
      recording: String(entry.record ?? ''),
      arm: String(entry.arm ?? ''),
      suite: '',
    })),
  ];
  const storyFilesRecords = [];
  for (const expected of expectedRecords) {
    const row = recordingsDoc.find(
      (entry) => String(entry?.recording ?? '') === expected.recording,
    );
    if (row === undefined) {
      fail(
        `${RECORDINGS_REL} carries no manifest row for the record ${expected.recording} — every record this milestone writes or re-derives is declared in ${RECORDINGS_REL} with its own armed writer`,
      );
    }
    if (expected.arm !== '' && String(row.arm ?? '') !== expected.arm) {
      fail(
        `${RECORDINGS_REL}: the row for ${expected.recording} carries arm ${JSON.stringify(row.arm)}, where the measurement record carries ${JSON.stringify(expected.arm)} — the record's own armed writer moved`,
      );
    }
    if (expected.suite !== '' && String(row.suite ?? '') !== expected.suite) {
      fail(
        `${RECORDINGS_REL}: the row for ${expected.recording} carries suite ${JSON.stringify(row.suite)}, where the measurement record carries ${JSON.stringify(expected.suite)}`,
      );
    }
    const suite = String(row.suite ?? '');
    if (suite === '') {
      fail(
        `${RECORDINGS_REL}: the row for ${expected.recording} names no writer suite, so its own armed writer cannot be read`,
      );
    }
    const suiteText = inputs.suiteTexts?.get?.(suite);
    if (typeof suiteText !== 'string') {
      fail(
        `${RECORDINGS_REL}: the writer suite ${suite} of ${expected.recording} is missing from the tree, so the record has no armed writer`,
      );
    }
    const armName = String(row.arm ?? '').split('=')[0] ?? '';
    if (armName === '' || !suiteText.includes(armName)) {
      fail(
        `${suite} carries no ${armName || 'armed'} token, so the record ${expected.recording} has no armed writer of its own`,
      );
    }
    const recordText = inputs.recordTexts?.get?.(expected.recording);
    if (typeof recordText !== 'string') {
      fail(
        `${expected.recording} is missing from the tree, so the record this milestone writes or re-derives cannot be read`,
      );
    }
    let recordDoc;
    try {
      recordDoc = requireJsonText(
        recordText,
        expected.recording,
        'the declared record',
      );
    } catch (error) {
      fail(`${expected.recording}: ${messageOf(error)}`);
    }
    const command = String(recordDoc?.capture?.command ?? '');
    const armedBy = String(recordDoc?.capture?.armedBy ?? '');
    if (command === '') {
      fail(
        `${expected.recording}: capture.command is missing, so the record names no armed writer of its own`,
      );
    }
    const armedToken = /([A-Z][A-Za-z0-9]*_CAPTURE)=1/.exec(command)?.[1] ?? '';
    if (armedToken === '' || `${armedToken}=1` !== String(row.arm)) {
      fail(
        `${expected.recording}: capture.command names arm ${JSON.stringify(armedToken === '' ? '' : `${armedToken}=1`)}, where ${RECORDINGS_REL} declares ${JSON.stringify(row.arm)} — the record was hand-edited or its writer moved`,
      );
    }
    if (armedBy !== '' && armedBy !== String(row.arm)) {
      fail(
        `${expected.recording}: capture.armedBy is ${JSON.stringify(armedBy)}, where ${RECORDINGS_REL} declares ${JSON.stringify(row.arm)} — the record was hand-edited`,
      );
    }
    if (!command.includes(suite)) {
      fail(
        `${expected.recording}: capture.command names no ${suite}, so the record's own armed writer is not the suite ${RECORDINGS_REL} declares — the record was hand-edited`,
      );
    }
    if (
      isObject(recordDoc.measured) &&
      typeof recordDoc.measured.storyFiles === 'number'
    ) {
      storyFilesRecords.push({
        recording: expected.recording,
        storyFiles: recordDoc.measured.storyFiles,
      });
    }
  }
  if (storyFilesRecords.length === 0) {
    fail(
      `${RECORD_REL}: none of the records this milestone re-derives carries a storyFiles reading, so the story-fixture record check would pass over nothing`,
    );
  }

  // every suite this milestone adds carries its SUITE_DIFF_REASONS row.
  const reasonRows = readSuiteDiffReasons(gateText);
  const candidateSuites = [...inputs.suiteTexts.keys()]
    .filter((rel) => /^scripts\/.*\.test\.mjs$/.test(rel))
    .filter((rel) => headerNamesMilestone(inputs.suiteTexts.get(rel) ?? ''))
    .sort();
  if (candidateSuites.length === 0) {
    fail(
      `${GATE_REL}: 0 suite names M080 in its header, so the SUITE_DIFF_REASONS check would pass over nothing`,
    );
  }
  for (const suite of candidateSuites) {
    const reason = reasonRows.get(suite);
    if (typeof reason !== 'string' || reason.trim() === '') {
      fail(
        `${GATE_REL}: SUITE_DIFF_REASONS carries no row for ${suite}, a suite this milestone adds — every added suite declares its row`,
      );
    }
  }
  const milestoneSuites = candidateSuites.filter((suite) =>
    (reasonRows.get(suite) ?? '').includes('M080'),
  );
  if (milestoneSuites.length === 0) {
    fail(
      `${GATE_REL}: 0 suite row names M080, so the no-drive scan would pass over nothing`,
    );
  }

  // ----------------------------------------------- the no-drive reading (E20) ----
  for (const clause of DEVTOOLS_LIMIT_CLAUSES) {
    if (!devtoolsLimitText.includes(clause)) {
      fail(
        `${DEVTOOLS_LIMIT_REL} no longer states ${JSON.stringify(clause)}, so the DevTools panel limit is not the one named constant`,
      );
    }
  }
  const limitLines = devtoolsLimitText.split(/\r?\n/);
  const limitAt = limitLines.findIndex((line) =>
    line.startsWith('export const DEVTOOLS_PANEL_LIMIT'),
  );
  if (
    limitAt < 0 ||
    limitAt + 1 >= limitLines.length ||
    !DEVTOOLS_LIMIT_CLAUSES.every((clause) =>
      (limitLines[limitAt + 1] ?? '').includes(clause),
    )
  ) {
    fail(
      `${DEVTOOLS_LIMIT_REL}: the DevTools panel limit is not declared on the constant's own initializer, so the no-drive reading cannot be taken from it`,
    );
  }
  let titleCount = 0;
  for (const suite of milestoneSuites) {
    const suiteText = inputs.suiteTexts.get(suite) ?? '';
    for (const title of testTitlesOf(suiteText)) {
      titleCount += 1;
      for (const pattern of FORBIDDEN_TITLE_CLAIMS) {
        if (pattern.test(title)) {
          fail(
            `${suite} declares the test title ${JSON.stringify(title)}, which claims the DevTools panel was driven, a Storybook server or manager page started, a story rendered in a browser or a capture taken — no test title of a suite this milestone adds may claim a drive`,
          );
        }
      }
    }
    for (const token of FORBIDDEN_DRIVE_TOKENS) {
      if (suiteText.includes(token)) {
        fail(
          `${suite} carries ${JSON.stringify(token)}, so a suite this milestone adds drives a browser the DevTools panel cannot be`,
        );
      }
    }
  }
  if (titleCount === 0) {
    fail(
      `${GATE_REL}: the suites this milestone adds declare 0 test titles, so the no-drive title scan would pass over nothing`,
    );
  }

  return {
    counts: {
      panelSurfaces: pins.panelSurfaces,
      panelSurfaceNames: pins.panelSurfaceNames,
      writtenRouteLiterals: pins.writtenRouteLiterals,
      writtenRoutes: pins.writtenRoutes,
      loaderKeys: pins.loaderKeys,
      loaderKeyNames: pins.loaderKeyNames,
      orderedPaths: pins.orderedPaths,
      digestRows: pins.digestRows,
      copyRecordSurfaces: pins.copyRecordSurfaces,
      copyRecordSentencesCompared: pins.copyRecordSentencesCompared,
      m061Counts: pins.m061Counts,
    },
    budget: {
      expectedInitialBudget: budget.expectedInitialBudget,
      preMilestoneInitialKb: budget.preMilestoneInitialKb,
      milestoneBudgetMove: budget.milestoneBudgetMove,
      measuredBytes,
      measuredKb,
      ceilingBytes,
    },
    tsconfig: {
      checkPath: tsconfigCheckPath,
      checkInclude: tsconfigCheckText.include,
      checkExclude: tsconfigCheckText.exclude,
      appPath: tsconfigAppPath,
      appInclude: tsconfigAppText.include,
      appExclude: tsconfigAppText.exclude,
      checkPanel: scripts['check:panel'],
    },
    stories: storySummary,
    surfaceHashes,
    recordedFacts: {
      count: recordedFacts.facts.count,
      namedCount: recordedFacts.facts.namedCount,
    },
    promptHashes,
    extension: {
      contentScripts: reading.contentScripts.length,
      manifestEntries: reading.manifestKeys.length,
      relayedTypes: reading.relayedTypes.length,
      messageTypes: reading.messageTypes.length,
      runtimeFiles: baseline.extensionRuntimePaths.length,
    },
    spikesFiles: baseline.spikesPaths.length,
    records: {
      manifestRows: recordingsDoc.length,
      declaredRecords: expectedRecords.length,
      storyFilesRecords,
      milestoneSuites,
    },
    noDrive: {
      suites: milestoneSuites.length,
      titles: titleCount,
      devtoolsLimitLines: [
        `${String(limitAt + 1)}: ${(limitLines[limitAt] ?? '').trim()}`,
        `${String(limitAt + 2)}: ${(limitLines[limitAt + 1] ?? '').trim()}`,
      ],
    },
  };
}

// ------------------------------------------------------------ real inputs ----

/**
 * Every committed text, hash and suite the check reads from this tree, beside the baseline the
 * measurement record names. Read once and cached; nothing is written.
 * @returns {{ inputs: any, baseline: ReturnType<typeof readBaseline>, record: any }}
 */
let CACHED_STATE = null;
function realState() {
  if (CACHED_STATE !== null) return CACHED_STATE;
  const recordText = readReal(RECORD_REL);
  let record;
  try {
    record = JSON.parse(recordText);
  } catch (error) {
    fail(`${RECORD_REL} is not JSON (${messageOf(error)})`);
  }
  const baseline = readBaseline(record);
  const showcaseDeclarationText = readReal(SHOWCASE_DECL_REL);
  const rows = readShowcaseInventory(showcaseDeclarationText).rows;
  const storyTexts = new Map();
  for (const row of rows) storyTexts.set(row.story, readReal(row.story));
  const currentHashes = new Map();
  for (const rel of baseline.hashes.keys()) {
    currentHashes.set(rel, sha256(readRealBytes(rel)));
  }
  const suiteTexts = new Map();
  const scriptsDir = pathOf('scripts');
  for (const name of readdirSync(scriptsDir)
    .filter((entry) => entry.endsWith('.test.mjs'))
    .sort()) {
    const rel = `scripts/${name}`;
    if (!existsSync(pathOf(rel))) continue;
    suiteTexts.set(rel, readReal(rel));
  }
  if (!suiteTexts.has(SELF_REL)) {
    suiteTexts.set(SELF_REL, readReal(SELF_REL));
  }
  const recordTexts = new Map();
  const declaredRecords = [
    record.recordings.row.recording,
    ...record.recordings.staleRecords.map((entry) => entry.record),
  ];
  for (const rel of declaredRecords) recordTexts.set(rel, readReal(rel));
  const specRel = String(record.recordedFacts.source);
  const inputs = {
    recordText,
    routesText: readReal(ROUTES_REL),
    loadersText: readReal(LOADERS_REL),
    budgetText: readReal(BUDGET_REL),
    digestText: readReal(DIGEST_REL),
    copyRecordText: readReal(COPY_RECORD_REL),
    m061Text: readReal(M061_REL),
    tsconfigCheckText: readReal(record.panelPins.tsconfigCheck.path),
    tsconfigAppText: readReal(record.panelPins.tsconfigApp.path),
    projectJsonText: readReal(PROJECT_REL),
    packageJsonText: readReal(PACKAGE_REL),
    specText: readReal(specRel),
    showcaseDeclarationText,
    mainText: readReal(MAIN_REL),
    appText: readReal(APP_REL),
    appHtmlText: readReal(APP_HTML_REL),
    gateText: readReal(GATE_REL),
    recordingsText: readReal(RECORDINGS_REL),
    devtoolsLimitText: readReal(DEVTOOLS_LIMIT_REL),
    manifestText: readReal(MANIFEST_REL),
    backgroundText: readReal(BACKGROUND_REL),
    relayText: readReal(RELAY_REL),
    storyTexts,
    suiteTexts,
    recordTexts,
    currentHashes,
  };
  CACHED_STATE = { inputs, baseline, record };
  return CACHED_STATE;
}

/** @param {any} inputs @returns {any} */
function cloneInputs(inputs) {
  return {
    ...inputs,
    storyTexts: new Map(inputs.storyTexts),
    suiteTexts: new Map(inputs.suiteTexts),
    recordTexts: new Map(inputs.recordTexts),
    currentHashes: new Map(inputs.currentHashes),
  };
}

/** @param {any} inputs @returns {any} */
function verify(inputs) {
  return verifyPanelUnchanged(inputs, realState().baseline);
}

/**
 * Run one in-memory mutant and require it to redden, checking the message names what moved.
 * @param {(inputs: any) => void} mutate
 * @param {(message: string) => void} check
 * @param {string} label
 * @returns {void}
 */
function expectRed(mutate, check, label) {
  const state = realState();
  const copy = cloneInputs(state.inputs);
  mutate(copy);
  assert.throws(
    () => verify(copy),
    (error) => {
      check(messageOf(error));
      return true;
    },
    label,
  );
}

// ------------------------------------------------------------ the green runs ----

test('SC5/E18: the panel counts — PANEL_SURFACES, written routes, LOADERS keys, ordered paths, digest rows and the copy record — are unchanged', (t) => {
  const { inputs, record } = realState();
  const pinned = expectedPanelPins(record.panelPins);
  const details = verify(inputs);
  assert.equal(details.counts.panelSurfaces, pinned.panelSurfaces);
  assert.equal(
    details.counts.writtenRouteLiterals,
    pinned.writtenRouteLiterals,
  );
  assert.equal(details.counts.loaderKeys, pinned.loaderKeys);
  assert.equal(details.counts.orderedPaths, pinned.orderedPaths);
  assert.equal(details.counts.digestRows, pinned.digestRows);
  assert.equal(details.counts.copyRecordSurfaces, pinned.copyRecordSurfaces);
  assert.equal(
    details.counts.copyRecordSentencesCompared,
    pinned.copyRecordSentencesCompared,
  );
  assert.deepEqual(details.counts.m061Counts, pinned.m061Counts);
  t.diagnostic(
    `panel counts read from their own declarations: ${String(details.counts.panelSurfaces)} PANEL_SURFACES names, ${String(details.counts.writtenRouteLiterals)} written route literals, ${String(details.counts.loaderKeys)} LOADERS keys, ${String(details.counts.orderedPaths)} ordered paths, ${String(details.counts.digestRows)} digest rows, ${String(details.counts.copyRecordSurfaces)} copy-record surfaces and ${String(details.counts.copyRecordSentencesCompared)} compared sentences`,
  );
  t.diagnostic(`M061 counts block: ${asJson(details.counts.m061Counts)}`);
});

test('SC5/E19: every showcase story is a .stories.ts file outside the panel-*.ts glob and imported by no panel entry, and both tsconfig scopes type-check it', (t) => {
  const { inputs } = realState();
  const details = verify(inputs);
  assert.ok(
    details.stories.length > 0,
    'the showcase declaration names zero stories',
  );
  for (const story of details.stories) {
    assert.match(story.story, /\.stories\.ts$/);
    assert.ok(!PANEL_FILE_GLOB.test(path.posix.basename(story.story)));
  }
  assert.ok(
    details.tsconfig.checkInclude.includes('src/**/*.ts'),
    'tsconfig.check.json no longer includes src/**/*.ts',
  );
  t.diagnostic(
    `showcase stories (${String(details.stories.length)}): ${details.stories.map((entry) => `${entry.story} -> ${entry.importSpecifier} (${entry.importName}, ${String(entry.variants)} variants)`).join('; ')}`,
  );
  t.diagnostic(
    `${details.tsconfig.checkPath}: include ${asJson(details.tsconfig.checkInclude)}, exclude ${asJson(details.tsconfig.checkExclude)}; npm run check:panel is ${JSON.stringify(details.tsconfig.checkPanel)}`,
  );
  t.diagnostic(
    `${details.tsconfig.appPath}: include ${asJson(details.tsconfig.appInclude)}, exclude ${asJson(details.tsconfig.appExclude)}`,
  );
});

test('SC5/E19: the budget constants stay 520kb/1mb, 535.44 kB and the declared M082 move at its ceiling, with the measured total inside it', (t) => {
  const { inputs, record } = realState();
  const pinned = expectedPanelPins(record.panelPins);
  const details = verify(inputs);
  assert.deepEqual(
    details.budget.expectedInitialBudget,
    pinned.budget.expectedInitialBudget,
  );
  assert.equal(
    details.budget.preMilestoneInitialKb,
    pinned.budget.preMilestoneInitialKb,
  );
  assert.deepEqual(
    details.budget.milestoneBudgetMove,
    pinned.budget.milestoneBudgetMove,
  );
  assert.ok(
    details.budget.measuredBytes <= details.budget.ceilingBytes,
    `the measured total ${String(details.budget.measuredBytes)} B is past the ceiling ${String(details.budget.ceilingBytes)} B`,
  );
  t.diagnostic(
    `budget: EXPECTED_INITIAL_BUDGET ${asJson(details.budget.expectedInitialBudget)}, PRE_MILESTONE_INITIAL_KB ${String(details.budget.preMilestoneInitialKb)}, MILESTONE_BUDGET_MOVE ${asJson(details.budget.milestoneBudgetMove)}, measured ${String(details.budget.measuredBytes)} B (${String(details.budget.measuredKb)} kB), ceiling ${String(details.budget.ceilingBytes)} B`,
  );
});

test('SC5/E20: the surface sources, the prompt-capability files, the extension reading and the fixture tree hash to the baseline, and the record discipline holds', (t) => {
  const { inputs, baseline } = realState();
  const details = verify(inputs);
  assert.equal(Object.keys(details.surfaceHashes).length > 0, true);
  assert.equal(Object.keys(details.promptHashes).length > 0, true);
  assert.ok(details.extension.runtimeFiles > 0);
  assert.ok(details.spikesFiles > 0);
  assert.ok(details.records.manifestRows > 0);
  assert.ok(details.records.milestoneSuites.length > 0);
  t.diagnostic(
    `surface sources hashed to the measurement record at ${baseline.head}: ${asJson(details.surfaceHashes)}`,
  );
  t.diagnostic(
    `prompt-capability files hashed to ${baseline.head}: ${asJson(details.promptHashes)}`,
  );
  t.diagnostic(
    `extension reading: ${String(details.extension.contentScripts)} content_scripts declarations, ${String(details.extension.manifestEntries)} manifest entries, ${String(details.extension.relayedTypes)} RELAYED_TYPES and ${String(details.extension.messageTypes)} message types over ${String(details.extension.runtimeFiles)} extension runtime file(s), all hashed to ${baseline.head}`,
  );
  t.diagnostic(
    `fixture tree: ${String(details.spikesFiles)} tracked ${SPIKES_DIR} file(s) hashed to ${baseline.head}`,
  );
  t.diagnostic(
    `recorded facts: ${String(details.recordedFacts.count)} FACTS keys naming ${String(details.recordedFacts.namedCount)} of the six surfaces`,
  );
  t.diagnostic(
    `record discipline: ${String(details.records.manifestRows)} recordings manifest row(s), ${String(details.records.declaredRecords)} declared record(s), storyFiles readings on ${asJson(details.records.storyFilesRecords)}, ${String(details.records.milestoneSuites.length)} suite(s) this milestone adds with a SUITE_DIFF_REASONS row: ${details.records.milestoneSuites.join(', ')}`,
  );
});

test('SC5/E20: the DevTools panel limit is read and no suite title claims a panel drive, a Storybook server start, a browser render or a capture', (t) => {
  const { inputs } = realState();
  const details = verify(inputs);
  assert.ok(details.noDrive.suites > 0);
  assert.ok(details.noDrive.titles > 0);
  t.diagnostic(
    `no-drive reading: ${deviceLines(details.noDrive.devtoolsLimitLines)}`,
  );
  t.diagnostic(
    `no-drive scan: ${String(details.noDrive.titles)} test title(s) over ${String(details.noDrive.suites)} suite(s) this milestone adds claim no drive`,
  );
});

/** @param {string[]} lines @returns {string} */
function deviceLines(lines) {
  return lines.join(' | ');
}

test('SC5 determinism: two readings answer deep-equal and write nothing into the inputs they are handed', () => {
  const state = realState();
  const snapshot = (inputs) =>
    asJson({
      recordText: inputs.recordText,
      routesText: inputs.routesText,
      loadersText: inputs.loadersText,
      budgetText: inputs.budgetText,
      digestText: inputs.digestText,
      copyRecordText: inputs.copyRecordText,
      m061Text: inputs.m061Text,
      tsconfigCheckText: inputs.tsconfigCheckText,
      tsconfigAppText: inputs.tsconfigAppText,
      projectJsonText: inputs.projectJsonText,
      packageJsonText: inputs.packageJsonText,
      specText: inputs.specText,
      showcaseDeclarationText: inputs.showcaseDeclarationText,
      mainText: inputs.mainText,
      appText: inputs.appText,
      appHtmlText: inputs.appHtmlText,
      gateText: inputs.gateText,
      recordingsText: inputs.recordingsText,
      devtoolsLimitText: inputs.devtoolsLimitText,
      manifestText: inputs.manifestText,
      backgroundText: inputs.backgroundText,
      relayText: inputs.relayText,
      storyTexts: [...inputs.storyTexts.entries()],
      suiteTexts: [...inputs.suiteTexts.entries()],
      recordTexts: [...inputs.recordTexts.entries()],
      currentHashes: [...inputs.currentHashes.entries()],
    });
  const before = snapshot(state.inputs);
  const first = verifyPanelUnchanged(state.inputs, state.baseline);
  const second = verifyPanelUnchanged(state.inputs, state.baseline);
  assert.deepEqual(
    first,
    second,
    'two readings of the same inputs must answer deep-equal',
  );
  assert.equal(
    snapshot(state.inputs),
    before,
    'the check wrote into the inputs it was handed',
  );
});

// ------------------------------------------------------------------ mutants ----

test('SC5 mutants/E18: adding a surface, a written route literal, a loader key or a digest row each reddens naming the count it moved', () => {
  {
    const { inputs, record } = realState();
    const firstSurface = record.panelPins.panelSurfaceNames[0];
    const insertion = `  'showcase-extra-surface',\n`;
    expectRed(
      (copy) => {
        const at = copy.routesText.indexOf('const PANEL_SURFACES');
        const first = copy.routesText.indexOf(`'${firstSurface}'`, at);
        copy.routesText = `${copy.routesText.slice(0, first)}${insertion}${copy.routesText.slice(first)}`;
      },
      (message) => {
        assert.ok(message.includes(ROUTES_REL), message);
        assert.ok(message.includes('panelSurfaceNames'), message);
        assert.ok(message.includes('showcase-extra-surface'), message);
        assert.match(message, /count moved/);
      },
      'adding a surface name must redden naming the surface and the count it moved',
    );
  }
  {
    expectRed(
      (copy) => {
        copy.routesText += `\nconst addedRoute = { path: 'showcase-extra-route' };\n`;
      },
      (message) => {
        assert.ok(message.includes(ROUTES_REL), message);
        assert.ok(message.includes('writtenRoutes'), message);
        assert.ok(message.includes('showcase-extra-route'), message);
        assert.match(message, /count moved/);
      },
      'adding a written route literal must redden naming the count it moved',
    );
  }
  {
    const { record } = realState();
    const firstKey = record.panelPins.loaderKeyNames[0];
    const anchor = `${firstKey}: () => import(`;
    expectRed(
      (copy) => {
        const at = copy.loadersText.indexOf(anchor);
        assert.ok(at >= 0, `anchor not found in ${LOADERS_REL}`);
        const lineEnd = copy.loadersText.indexOf('\n', at);
        const entry = `\n  'showcase-extra-loader': () => import('./showcase-extra-loader') as never,`;
        copy.loadersText = `${copy.loadersText.slice(0, lineEnd)}${entry}${copy.loadersText.slice(lineEnd)}`;
      },
      (message) => {
        assert.ok(message.includes(LOADERS_REL), message);
        assert.ok(message.includes('loaderKeyNames'), message);
        assert.ok(message.includes('showcase-extra-loader'), message);
        assert.match(message, /count moved/);
      },
      'adding a loader key must redden naming the count it moved',
    );
  }
  {
    const digest = JSON.parse(readReal(DIGEST_REL));
    const firstSurface = digest.entries[0].surface;
    expectRed(
      (copy) => {
        const doc = JSON.parse(copy.digestText);
        doc.entries.push({
          surface: firstSurface,
          key: 'showcase-extra-row',
          text: 'one added digest row',
        });
        copy.digestText = JSON.stringify(doc);
      },
      (message) => {
        assert.ok(message.includes(RECORD_REL), message);
        assert.ok(message.includes('digestRows'), message);
        assert.match(message, /count moved/);
      },
      'adding a digest row must redden naming the count it moved',
    );
  }
});

test('SC5 mutants/E19: a panel-*.ts story name, a story imported by main.ts or app.ts, a Storybook import and a chrome member each redden naming the file, entry, import or token', () => {
  {
    const { inputs } = realState();
    const original = [...inputs.storyTexts.keys()][0];
    expectRed(
      (copy) => {
        const renamed = original.replace(
          /([^/]+)\.stories\.ts$/,
          'panel-$1.ts',
        );
        assert.ok(copy.showcaseDeclarationText.includes(original));
        copy.showcaseDeclarationText = copy.showcaseDeclarationText.replace(
          original,
          renamed,
        );
      },
      (message) => {
        assert.ok(message.includes(SHOWCASE_DECL_REL), message);
        assert.ok(message.includes('panel-'), message);
        assert.match(message, /\.stories\.ts|panel-\*\.ts/);
      },
      'naming a showcase story panel-*.ts must redden naming the file',
    );
  }
  for (const key of ['mainText', 'appText']) {
    const rel = key === 'mainText' ? MAIN_REL : APP_REL;
    expectRed(
      (copy) => {
        copy[key] += `\nimport './showcase/n1-update-cause.stories';\n`;
      },
      (message) => {
        assert.ok(message.includes(rel), message);
        assert.ok(message.includes('n1-update-cause.stories'), message);
      },
      `importing a showcase story from ${rel} must redden naming the entry and the import`,
    );
  }
  {
    const { inputs } = realState();
    const firstStory = [...inputs.storyTexts.keys()][0];
    expectRed(
      (copy) => {
        copy.storyTexts.set(
          firstStory,
          `${copy.storyTexts.get(firstStory)}\nimport { Meta } from '@storybook/angular';\n`,
        );
      },
      (message) => {
        assert.ok(message.includes(firstStory), message);
        assert.ok(message.includes('@storybook/angular'), message);
      },
      'adding a @storybook/angular import to a story must redden naming the file and the import',
    );
  }
  {
    const { inputs } = realState();
    const firstStory = [...inputs.storyTexts.keys()][0];
    expectRed(
      (copy) => {
        copy.storyTexts.set(
          firstStory,
          `${copy.storyTexts.get(firstStory)}\nconst panelPage = chrome.devtools;\n`,
        );
      },
      (message) => {
        assert.ok(message.includes(firstStory), message);
        assert.ok(message.includes('chrome'), message);
      },
      'adding a chrome member to a story must redden naming the file and the token',
    );
  }
  {
    const { record } = realState();
    const tsconfigPath = record.panelPins.tsconfigCheck.path;
    expectRed(
      (copy) => {
        const updated = JSON.parse(stripComments(copy.tsconfigCheckText));
        updated.exclude.push('src/**/*.stories.ts');
        copy.tsconfigCheckText = JSON.stringify(updated);
      },
      (message) => {
        assert.ok(message.includes(tsconfigPath), message);
        assert.match(message, /scope moved|showcase story|type-check/);
      },
      'excluding the showcase stories from the type-check must redden naming the tsconfig',
    );
  }
});

test('SC5 mutants/E19: widening the budget or growing the measured total one byte past the ceiling each reddens naming the byte, ceiling or budget it moved', () => {
  {
    const { inputs } = realState();
    const real = verify(inputs);
    const warning = String(real.budget.expectedInitialBudget.maximumWarning);
    const match = /^(\d+)kb$/i.exec(warning);
    assert.ok(match !== null, `maximumWarning ${warning} is not a kb reading`);
    const raised = `${String(Number(match[1]) + 1)}kb`;
    expectRed(
      (copy) => {
        copy.budgetText = copy.budgetText.replace(
          `maximumWarning: '${warning}'`,
          `maximumWarning: '${raised}'`,
        );
        assert.notEqual(copy.budgetText, inputs.budgetText);
      },
      (message) => {
        assert.ok(message.includes(BUDGET_REL), message);
        assert.ok(message.includes('maximumWarning'), message);
        assert.ok(
          message.includes(raised) && message.includes(warning),
          message,
        );
      },
      'widening maximumWarning must redden naming the budget it moved',
    );
  }
  {
    const { inputs } = realState();
    const real = verify(inputs);
    const measuredText = real.budget.measuredBytes.toLocaleString('en-US');
    const grownBytes = real.budget.ceilingBytes + 1;
    const grown = grownBytes.toLocaleString('en-US');
    const grownDigits = String(grownBytes);
    expectRed(
      (copy) => {
        const anchor = `${measuredText} B`;
        assert.ok(
          copy.budgetText.includes(anchor),
          `anchor ${anchor} not found`,
        );
        copy.budgetText = copy.budgetText.replace(anchor, `${grown} B`);
        assert.notEqual(copy.budgetText, inputs.budgetText);
      },
      (message) => {
        assert.ok(message.includes(BUDGET_REL), message);
        assert.ok(message.includes(grownDigits), message);
        assert.match(message, /ceiling/);
        assert.ok(
          message.includes(String(real.budget.milestoneBudgetMove.ceilingKb)),
        );
      },
      'growing the measured total one byte past the ceiling must redden naming the byte and the ceiling',
    );
  }
  {
    const { inputs } = realState();
    const real = verify(inputs);
    const move = real.budget.milestoneBudgetMove;
    const raisedCost = Number((move.costKb + 1).toFixed(2));
    expectRed(
      (copy) => {
        copy.budgetText = copy.budgetText.replace(
          `costKb: ${String(move.costKb)}`,
          `costKb: ${String(raisedCost)}`,
        );
        assert.notEqual(copy.budgetText, inputs.budgetText);
      },
      (message) => {
        assert.ok(message.includes(BUDGET_REL), message);
        assert.ok(message.includes('MILESTONE_BUDGET_MOVE'), message);
        assert.ok(
          message.includes(String(raisedCost)) &&
            message.includes(String(move.costKb)),
          message,
        );
      },
      'widening the declared move must redden naming the budget it moved',
    );
  }
});

test('SC5 mutants/E20: a manifest entry, a content script, a RELAYED_TYPE, a message type, a surface source, a prompt-capability file, an extension runtime file or a fixture file each reddens naming the token or file', () => {
  {
    expectRed(
      (copy) => {
        const manifest = JSON.parse(copy.manifestText);
        manifest.web_accessible_resources = [];
        copy.manifestText = JSON.stringify(manifest);
      },
      (message) => {
        assert.ok(message.includes(MANIFEST_REL), message);
        assert.ok(message.includes('web_accessible_resources'), message);
      },
      'adding a manifest entry must redden naming the entry and the manifest',
    );
  }
  {
    expectRed(
      (copy) => {
        const manifest = JSON.parse(copy.manifestText);
        manifest.content_scripts.push({
          matches: ['<all_urls>'],
          js: ['added-content-script.js'],
          run_at: 'document_idle',
        });
        copy.manifestText = JSON.stringify(manifest);
      },
      (message) => {
        assert.ok(message.includes(MANIFEST_REL), message);
        assert.ok(message.includes('content_scripts'), message);
        assert.match(message, /content_scripts count/);
      },
      'adding a content script must redden naming content_scripts and the count',
    );
  }
  {
    expectRed(
      (copy) => {
        const at = copy.backgroundText.indexOf(
          'const RELAYED_TYPES = new Set([',
        );
        const close = copy.backgroundText.indexOf(']);', at);
        assert.ok(at >= 0 && close > at);
        copy.backgroundText = `${copy.backgroundText.slice(0, close)}  'angular-ai:added-type',\n${copy.backgroundText.slice(close)}`;
      },
      (message) => {
        assert.ok(message.includes(BACKGROUND_REL), message);
        assert.ok(message.includes('RELAYED_TYPES'), message);
        assert.ok(message.includes('angular-ai:added-type'), message);
      },
      'adding a RELAYED_TYPE must redden naming RELAYED_TYPES and the type',
    );
  }
  {
    expectRed(
      (copy) => {
        copy.relayText += `\nconst addedMessageType = 'angular-ai:added-message';\n`;
      },
      (message) => {
        assert.ok(message.includes(RELAY_REL), message);
        assert.ok(message.includes('angular-ai:added-message'), message);
        assert.match(message, /message type/);
      },
      'adding a message type must redden naming the type',
    );
  }
  {
    const { record } = realState();
    const source = record.surfaces[0].source;
    expectRed(
      (copy) => {
        copy.currentHashes.set(source, sha256(`${source} tampered`));
      },
      (message) => {
        assert.ok(message.includes(source), message);
        assert.match(message, /surface source moved/);
      },
      'changing a surface source must redden naming the file',
    );
  }
  {
    const rel = PROMPT_CAPABILITY_FILES[0];
    expectRed(
      (copy) => {
        copy.currentHashes.set(rel, sha256(`${rel} tampered`));
      },
      (message) => {
        assert.ok(message.includes(rel), message);
        assert.match(message, /prompt-capability file moved/);
      },
      'changing a prompt-capability file must redden naming the file',
    );
  }
  {
    const rel = RELAY_REL;
    expectRed(
      (copy) => {
        copy.currentHashes.set(rel, sha256(`${rel} tampered`));
      },
      (message) => {
        assert.ok(message.includes(rel), message);
        assert.match(message, /extension runtime file moved/);
      },
      'changing an extension runtime file must redden naming the file',
    );
  }
  {
    const { baseline } = realState();
    const rel = baseline.spikesPaths[0];
    expectRed(
      (copy) => {
        copy.currentHashes.set(rel, sha256(`${rel} tampered`));
      },
      (message) => {
        assert.ok(message.includes(rel), message);
        assert.ok(message.includes(SPIKES_DIR), message);
        assert.match(message, /fixture tree moved/);
      },
      'modifying the fixture tree must redden naming the file',
    );
  }
  {
    const { record } = realState();
    const surface = record.surfaces[0];
    expectRed(
      (copy) => {
        const doc = JSON.parse(copy.recordText);
        doc.surfaces[0].sha256 = sha256('hand-edited-record');
        copy.recordText = JSON.stringify(doc);
      },
      (message) => {
        assert.ok(message.includes(RECORD_REL), message);
        assert.ok(message.includes(surface.source), message);
        assert.match(message, /hand-edited|baseline/);
      },
      'hand-editing the measurement record must redden naming the record and the surface',
    );
  }
});

test('SC5 mutants/E20: a suite without its SUITE_DIFF_REASONS row, a record with no manifest row and a hand-edited record each redden naming the suite or record', () => {
  {
    expectRed(
      (copy) => {
        copy.suiteTexts.set(
          'scripts/showcase-extra.test.mjs',
          '// M080 T099 — a suite this milestone adds without its row.\ntest("an added suite", () => {});\n',
        );
      },
      (message) => {
        assert.ok(message.includes(GATE_REL), message);
        assert.ok(message.includes('scripts/showcase-extra.test.mjs'), message);
        assert.match(message, /SUITE_DIFF_REASONS/);
      },
      'adding a suite without its SUITE_DIFF_REASONS row must redden naming the suite',
    );
  }
  {
    const { record } = realState();
    const dropped = record.recordings.staleRecords[0].record;
    expectRed(
      (copy) => {
        const rows = JSON.parse(copy.recordingsText).filter(
          (entry) => entry.recording !== dropped,
        );
        copy.recordingsText = JSON.stringify(rows);
      },
      (message) => {
        assert.ok(message.includes(RECORDINGS_REL), message);
        assert.ok(message.includes(dropped), message);
      },
      'a record with no manifest row must redden naming the record',
    );
  }
  {
    const { record } = realState();
    const edited = record.recordings.staleRecords.find(
      (entry) => entry.arm.startsWith('M076_') || entry.arm.startsWith('M078_'),
    );
    assert.ok(edited !== undefined);
    expectRed(
      (copy) => {
        const doc = JSON.parse(copy.recordTexts.get(edited.record));
        doc.capture.command = String(doc.capture.command).replace(
          /[A-Z][A-Za-z0-9]*_CAPTURE=1/g,
          'NO_CAPTURE=1',
        );
        if (typeof doc.capture.armedBy === 'string') {
          doc.capture.armedBy = 'NO_CAPTURE=1';
        }
        copy.recordTexts.set(edited.record, JSON.stringify(doc));
      },
      (message) => {
        assert.ok(message.includes(edited.record), message);
        assert.match(message, /hand-edited|armed writer|arm/);
      },
      'hand-editing a declared record must redden naming the record',
    );
  }
});

test('SC5 mutants/E20: a title claiming a panel drive or a capture reddens naming the title', () => {
  expectRed(
    (copy) => {
      const suite = 'scripts/showcase-storybook.test.mjs';
      const text = copy.suiteTexts.get(suite);
      assert.ok(typeof text === 'string');
      copy.suiteTexts.set(
        suite,
        `${text}\ntest('the DevTools panel was driven and a capture was taken', () => {});\n`,
      );
    },
    (message) => {
      assert.ok(
        message.includes('scripts/showcase-storybook.test.mjs'),
        message,
      );
      assert.ok(message.includes('the DevTools panel was driven'), message);
      assert.match(message, /no test title/);
    },
    'a title claiming a panel drive must redden naming the title and the suite',
  );
});

// ------------------------------------------------------------------ refusals ----

test('SC5 refusals: every empty or comment-only search space is refused by name', () => {
  const codeKeys = [
    ['routesText', ROUTES_REL],
    ['loadersText', LOADERS_REL],
    ['budgetText', BUDGET_REL],
    ['tsconfigCheckText', 'apps/angular-ai-devtools/tsconfig.check.json'],
    ['tsconfigAppText', 'apps/angular-ai-devtools/tsconfig.app.json'],
    ['projectJsonText', PROJECT_REL],
    ['packageJsonText', PACKAGE_REL],
    [
      'specText',
      'apps/angular-ai-devtools/src/app/explainer-answer-record.spec.ts',
    ],
    ['showcaseDeclarationText', SHOWCASE_DECL_REL],
    ['mainText', MAIN_REL],
    ['appText', APP_REL],
    ['appHtmlText', APP_HTML_REL],
    ['gateText', GATE_REL],
    ['devtoolsLimitText', DEVTOOLS_LIMIT_REL],
    ['manifestText', MANIFEST_REL],
    ['backgroundText', BACKGROUND_REL],
    ['relayText', RELAY_REL],
  ];
  for (const [key, rel] of codeKeys) {
    for (const [value, pattern] of [
      [null, /missing/],
      ['', /empty/],
      ['// only a comment\n', /comment-only/],
    ]) {
      expectRed(
        (copy) => {
          copy[key] = value;
        },
        (message) => {
          assert.ok(message.includes(rel), `must name ${rel}: ${message}`);
          assert.match(message, pattern);
        },
        `${rel} as ${JSON.stringify(value)} must be refused by name`,
      );
    }
  }
  const jsonKeys = [
    ['recordText', RECORD_REL],
    ['digestText', DIGEST_REL],
    ['copyRecordText', COPY_RECORD_REL],
    ['m061Text', M061_REL],
    ['recordingsText', RECORDINGS_REL],
  ];
  for (const [key, rel] of jsonKeys) {
    for (const [value, pattern] of [
      [null, /missing/],
      ['', /empty/],
      ['  \n', /empty/],
      ['// only a comment\n', /comment-only/],
      ['{ not json', /not JSON/],
    ]) {
      expectRed(
        (copy) => {
          copy[key] = value;
        },
        (message) => {
          assert.ok(message.includes(rel), `must name ${rel}: ${message}`);
          assert.match(message, pattern);
        },
        `${rel} as ${JSON.stringify(value)} must be refused by name`,
      );
    }
  }
  expectRed(
    (copy) => {
      copy.storyTexts = new Map();
    },
    (message) => {
      assert.match(message, /missing|showcase story/);
      assert.ok(message.includes('apps/angular-ai-devtools/src/showcase/'));
    },
    'an empty story text map must be refused by name',
  );
  expectRed(
    (copy) => {
      copy.suiteTexts = new Map();
    },
    (message) => {
      assert.ok(message.includes(GATE_REL), message);
      assert.match(message, /0 suite|no suite/);
    },
    'an empty suite text map must be refused by name',
  );
  expectRed(
    (copy) => {
      copy.currentHashes = new Map();
    },
    (message) => {
      assert.match(message, /missing from the hashed tree/);
    },
    'an empty hash map must be refused by name',
  );
});

// ---------------------------------------------------------------- the read pin ----

test('every real file this suite read is byte-identical by sha256 at the end', (t) => {
  assert.ok(
    READ_HASHES.size > 0,
    'the suite read no real file, so the read-only pin would pass over nothing',
  );
  const selfText = readReal(SELF_REL);
  for (const token of FORBIDDEN_WRITE_TOKENS) {
    assert.ok(
      !selfText.includes(token),
      `this suite carries ${JSON.stringify(token)}, so it may write a file where it writes none`,
    );
  }
  const moved = [];
  for (const [rel, before] of READ_HASHES) {
    const after = sha256(readFileSync(pathOf(rel)));
    if (after !== before) moved.push(`${rel}: ${before} -> ${after}`);
  }
  t.diagnostic(
    `read-only: ${String(READ_HASHES.size)} real file(s) read, each byte-identical by sha256 at the end`,
  );
  assert.deepEqual(
    moved,
    [],
    `this suite is read-only, and these real files moved during the run: ${moved.join('; ')}`,
  );
});
