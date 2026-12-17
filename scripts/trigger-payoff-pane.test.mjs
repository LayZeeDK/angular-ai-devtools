// M082 T005 — the SC4 proof over committed text: one lazy panel surface `trigger-payoff` renders
// exactly the answer the shipped join `extension/trigger-payoff.js` returns — the state word, one
// block row's own `id`, its configured `triggers` strings each as its own line, the before and after
// state words only where the join answered a move, the stated limit word where the answer carries
// one and the closed cannot-tell reason word otherwise — and nothing beside it (E14), the
// enumerating pins of the one landing move together (E13), the demo's sample fact is the join's own
// answer over the record this milestone writes (E13), every rendered value is the answer's own
// characters with no trimming, rounding, locale grouping, case folding or HTML interpretation
// (E14), and the whole reading is static committed text read synchronously with no browser, server,
// watcher, timer or port started (the dismissed edge E19).
//
// Everything below is read as committed text through the pure readers of
// `scripts/trigger-payoff-readers.mjs` (`maskStringLiterals`, `readPanelPins`, `readBudgetConstants`
// and `readGateReasons`), the join is evaluated from its committed text in bare `node:vm` contexts,
// and the pane is executed from the module this tree ships. Nothing is opened, started, installed or
// written, no DevTools panel or browser is driven, and every mutant is applied to an in-memory copy
// so the tree is never written; the last test proves every real file this suite read is
// byte-identical by sha256 at the end.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { describe, it } from 'node:test';
import { createContext, runInContext } from 'node:vm';

import {
  maskStringLiterals,
  readBudgetConstants,
  readGateReasons,
  readPanelPins,
} from './trigger-payoff-readers.mjs';

// ------------------------------------------------------------------ the suite ----

const SELF_PATH = fileURLToPath(import.meta.url);
const ROOT = join(dirname(SELF_PATH), '..');

const SUITE_REL = 'scripts/trigger-payoff-pane.test.mjs';
const MODULE_REL = 'extension/trigger-payoff.js';
const RECORD_REL = 'research/raw/m082-trigger-payoff-record.json';
const PANE_REL = 'apps/angular-ai-devtools/src/app/panel-trigger-payoff.ts';
const ROUTES_REL = 'apps/angular-ai-devtools/src/app/app.routes.ts';
const DEMO_REL = 'apps/angular-ai-devtools/src/app/panel-demo.ts';
const DIGEST_REL = 'extension/copy-digest.json';
const COPY_RECORD_REL = 'research/raw/m048-surface-copy.json';
const M061_REL = 'research/raw/m061-surface.json';
const BUDGET_REL = 'scripts/panel-bundle-budget.test.mjs';
const GATE_REL = 'scripts/gate-integrity.test.mjs';
const READERS_REL = 'scripts/trigger-payoff-readers.mjs';
const PREVIOUS_SUITE_REL = 'scripts/trigger-payoff-cannot-tell.test.mjs';

/** The surface's name: its route path, its `data.surface` and its `LOADERS` key. */
const SURFACE = 'trigger-payoff';

/** The counts this landing moves, each read from the tree rather than typed into a record. */
const PANEL_SURFACES_COUNT = 42;
const LOADER_KEYS_COUNT = 42;
const WRITTEN_ROUTES_COUNT = 10;
const ORDERED_PATHS_COUNT = 52;
const DIGEST_ROWS_COUNT = 204;
const COPY_RECORD_SURFACES_COUNT = 31;
const COPY_RECORD_SENTENCES_COUNT = 213;
const M061_SURFACE_ROWS_COUNT = 20;

const CONTRACT_STATES = ['answered', 'cannot-tell'];
const CONTRACT_OUTCOMES = ['moved', 'cannot-tell'];
const CONTRACT_REASONS = [
  'no-observed-move',
  'no-paired-observation',
  'zero-configured-triggers',
  'shared-or-unreadable-observation',
  'record-unreadable',
];
const CONTRACT_LIMIT = 'observation-window-pairing-no-recorded-fired-trigger';

const ANSWERED = 'answered';
const CANNOT_TELL = 'cannot-tell';
const MOVED = 'moved';

/** The four keys the pane renders, in the join's own order, above the `observed` quote it does not. */
const RENDERED_FIELDS = ['state', 'blocks', 'limit', 'reason'];

/** The nine labels the pane prints a line under, in its own table's order. */
const PANE_LABELS = [
  'state',
  'id',
  'triggers',
  'beforeState',
  'beforeIncrementalHydrationState',
  'afterState',
  'afterIncrementalHydrationState',
  'limit',
  'reason',
];

const ANSWER_KEYS = ['state', 'blocks', 'limit', 'reason', 'observed'];

/** The words no rendered pane may carry: a cause, a remedy, a hint or a remedy-shaped word. */
const CAUSE_REMEDY_TOKENS = [
  'cause',
  'because',
  'remedy',
  'remedies',
  'suggest',
  'suggests',
  'suggested',
  'suggestion',
  'schematic',
  'recommend',
  'recommended',
  'recommendation',
  'fix',
  'advice',
  'preload',
  'preloads',
  'retry',
  'should',
  'mitigate',
  'mitigation',
  'workaround',
  'therefore',
  'to avoid',
];

/**
 * The formatting a pane could apply to a value it was handed. Each is refused by name in the pane's
 * own committed code, and a mutant that writes one reddens naming the pane and the call.
 */
const PANE_FORMATTING = [
  ['.trim(', 'trims a value'],
  ['.trimStart(', 'trims a value'],
  ['.trimEnd(', 'trims a value'],
  ['toFixed(', 'rounds a value'],
  ['toPrecision(', 'rounds a value'],
  ['toLocaleString(', 'groups a value by locale'],
  ['toUpperCase(', 'case-folds a value'],
  ['toLowerCase(', 'case-folds a value'],
  ['localeCompare(', 'orders a value by locale'],
  ['encodeURI', 'escapes a value'],
  ['decodeURI', 'escapes a value'],
  ['escape(', 'escapes a value'],
  ['String.raw', 'interprets a value'],
  ['innerHTML', 'interprets a value as HTML'],
  ['textContent', 'interprets a value as HTML'],
  ['Math.round', 'rounds a value'],
  ['Math.floor', 'rounds a value'],
  ['Math.ceil', 'rounds a value'],
  ['Math.trunc', 'rounds a value'],
  ['parseInt(', 'parses a value'],
  ['parseFloat(', 'parses a value'],
];

/** What the pane must never read: a page, a record, a global, a clock, a URL or the network. */
const PANE_FORBIDDEN_READS = [
  ['document.', 'reads the document'],
  ['window.', 'reads the window'],
  ['globalThis.', 'reads the global object'],
  ['chrome.', 'reads the extension API'],
  ['performance.', 'reads the performance timeline'],
  ['navigator.', 'reads the navigator'],
  ['location.', 'reads the location'],
  ['localStorage.', 'reads storage'],
  ['sessionStorage.', 'reads storage'],
  ['fetch(', 'fetches over the network'],
  ['XMLHttpRequest', 'fetches over the network'],
  ['require(', 'requires a module'],
  ['process.', 'reads the process'],
  ['Date.', 'reads a clock'],
  ['Intl.', 'reads a locale'],
  ['setTimeout(', 'starts a timer'],
  ['setInterval(', 'starts a timer'],
  ['new URL', 'reads a URL'],
  ['URLSearchParams', 'reads a URL'],
  ['new Function', 'evaluates a string'],
  ['eval(', 'evaluates a string'],
  ['http://', 'opens a server or socket'],
  ['node:net', 'opens a socket'],
];

/** What this suite itself must never reach for: nothing is spawned, watched, served or driven. */
const SUITE_FORBIDDEN = [
  ['child_process', 'spawns a process'],
  ['execSync', 'spawns a process'],
  ['spawn(', 'spawns a process'],
  ['createServer', 'starts a server'],
  ['listen(', 'opens a port'],
  ['setTimeout(', 'starts a timer'],
  ['setInterval(', 'starts a timer'],
  ['watch(', 'starts a watcher'],
  ['fs.watch', 'starts a watcher'],
  ['playwright', 'drives a browser'],
  ['puppeteer', 'drives a browser'],
  ['chrome.', 'touches the extension API'],
  ['fetch(', 'fetches over the network'],
  ['writeFileSync', 'writes a file'],
  ['appendFileSync', 'writes a file'],
  ['rmSync', 'removes a file'],
];

/** The claim pairs no test title may spell, joined so this suite never writes the claim itself. */
const LIVE_CLAIM_NEEDLES = [
  ['a driven panel', ['the DevTools panel ', 'was driven']],
  ['an opened browser', ['a browser ', 'was opened']],
  ['a taken capture', ['a live ', 'capture was taken']],
];

/** The working-tree files this suite reads directly, hashed at first read and proved unchanged. */
const WORKING_FILES = new Map();

// ------------------------------------------------------------------- helpers ----

/** @param {string | Buffer} bytes @returns {string} */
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
 * A value read out of the vm realm as a plain host value, keeping every number it carries verbatim.
 * @param {any} value
 * @returns {any}
 */
function plain(value) {
  if (value === null || typeof value !== 'object') return value;
  if (Array.isArray(value)) {
    /** @type {any[]} */
    const list = [];
    const length = value.length;
    for (let index = 0; index < length; index += 1)
      list.push(plain(value[index]));
    return list;
  }
  /** @type {Record<string, any>} */
  const copy = {};
  for (const key of Object.keys(value)) copy[key] = plain(value[key]);
  return copy;
}

/** @param {string} rel @returns {Buffer} */
function readWorkingBytes(rel) {
  const bytes = readFileSync(join(ROOT, ...rel.split('/')));
  if (!WORKING_FILES.has(rel)) WORKING_FILES.set(rel, sha256(bytes));
  return bytes;
}

/** @param {string} rel @returns {string} */
function readWorking(rel) {
  return readWorkingBytes(rel).toString('utf8');
}

/**
 * Replace one anchor in a source text in memory, refusing an empty or ambiguous search space by
 * name so a mutation that matched nothing can never pass as a change.
 * @param {string} source
 * @param {string} anchor
 * @param {string} replacement
 * @param {string} label
 * @returns {string}
 */
function replaceOnce(source, anchor, replacement, label) {
  assert.ok(
    typeof anchor === 'string' && anchor.length > 0,
    `${label}: the search anchor is empty, and an empty search space is refused by name`,
  );
  const first = source.indexOf(anchor);
  assert.notEqual(
    first,
    -1,
    `${label}: the anchor ${JSON.stringify(anchor)} is not in the text, so the in-memory mutation matched nothing and is refused rather than passed over`,
  );
  assert.equal(
    source.indexOf(anchor, first + 1),
    -1,
    `${label}: the anchor ${JSON.stringify(anchor)} appears more than once, so the in-memory mutation is ambiguous and refused`,
  );
  return (
    source.slice(0, first) + replacement + source.slice(first + anchor.length)
  );
}

/**
 * Refuse an empty or blank search space by name, so a scan can never pass over nothing.
 * @param {unknown} text
 * @param {string} what
 * @returns {string}
 */
function requireSearchable(text, what) {
  assert.equal(
    typeof text,
    'string',
    `${what}: expected the text to scan as a string, got ${typeof text}`,
  );
  const code = maskStringLiterals(text);
  assert.ok(
    code.trim() !== '',
    `${what}: the scan examined no code — an empty or comment-only search space is refused rather than passed over`,
  );
  return text;
}

/**
 * Run a pin that must redden on a mutant and return the failure, naming every needle the refusal
 * must carry so a mutant can never pass silently or name the wrong thing.
 * @param {string} what
 * @param {() => void} run
 * @param {string[]} needles
 * @returns {Error}
 */
function reddens(what, run, needles) {
  let failure = null;
  try {
    run();
  } catch (error) {
    failure = error;
  }
  assert.ok(
    failure instanceof Error,
    `${what}: the mutant passed its pin, so the mutation is not caught`,
  );
  for (const needle of needles) {
    assert.ok(
      failure.message.includes(needle),
      `${what}: the refusal must name ${JSON.stringify(needle)}; it produced ${JSON.stringify(failure.message.slice(0, 1200))}`,
    );
  }
  return failure;
}

// ------------------------------------------------------- the committed texts ----

const MODULE_TEXT = readWorking(MODULE_REL);
const RECORD_TEXT = readWorking(RECORD_REL);
const PANE_TEXT = readWorking(PANE_REL);
const ROUTES_TEXT = readWorking(ROUTES_REL);
const DEMO_TEXT = readWorking(DEMO_REL);
const DIGEST_TEXT = readWorking(DIGEST_REL);
const COPY_RECORD_TEXT = readWorking(COPY_RECORD_REL);
const M061_TEXT = readWorking(M061_REL);
const BUDGET_TEXT = readWorking(BUDGET_REL);
const GATE_TEXT = readWorking(GATE_REL);
const READERS_TEXT = readWorking(READERS_REL);
const SUITE_TEXT = readWorking(SUITE_REL);

/** The pane module this tree ships, executed rather than scanned. */
const paneModule = await import(
  pathToFileURL(join(ROOT, ...PANE_REL.split('/'))).href
);

/** The committed record, parsed fresh each call so one test cannot move another's input. */
function recorded() {
  return JSON.parse(RECORD_TEXT);
}

// ------------------------------------------------------ the join in a vm ----

/**
 * The join and the lists it publishes, read from the module's committed text in a bare vm context
 * that holds no page global: the pane is held to the join's own answer, not to a copy of one.
 * @param {string} source
 * @returns {{ join: (record: any) => any, STATES: string[], OUTCOMES: string[], REASONS: string[], LIMIT: string, DEFER_FIELDS: string[], PAIRING_FIELDS: string[] }}
 */
function joinOf(source) {
  const context = createContext({});
  runInContext(source, context, { filename: MODULE_REL });
  assert.equal(
    typeof context.triggerPayoff,
    'function',
    `${MODULE_REL} publishes no triggerPayoff function`,
  );
  assert.equal(
    context.angularAiTriggerPayoff,
    context.triggerPayoff,
    `${MODULE_REL} publishes two different functions under its two names`,
  );
  for (const name of ['document', 'window', 'performance', 'chrome', 'ng']) {
    assert.equal(
      typeof context[name],
      'undefined',
      `the bare vm context this suite runs ${MODULE_REL} in must hold no ${name}, and it holds ${typeof context[name]}`,
    );
  }
  return {
    join: (record) => plain(context.triggerPayoff(record)),
    STATES: plain(context.STATES),
    OUTCOMES: plain(context.OUTCOMES),
    REASONS: plain(context.REASONS),
    LIMIT: plain(context.LIMIT),
    DEFER_FIELDS: plain(context.DEFER_FIELDS),
    PAIRING_FIELDS: plain(context.PAIRING_FIELDS),
  };
}

// ------------------------------------------------------- reading the texts ----

/**
 * The panel pins read from texts handed in: the counts, the names and the records beside them.
 * @param {{ routes?: string, loaders?: string, digest?: string, copyRecord?: string, m061?: string }} [over]
 * @returns {Record<string, any>}
 */
function panelPinsOf(over = {}) {
  return readPanelPins({
    routes: over.routes ?? ROUTES_TEXT,
    loaders: over.loaders ?? DEMO_TEXT,
    digest: over.digest ?? DIGEST_TEXT,
    copyRecord: over.copyRecord ?? COPY_RECORD_TEXT,
    m061: over.m061 ?? M061_TEXT,
  });
}

/**
 * The demo's sample fact for this surface, read out of the committed demo text: the object literal
 * the `FACTS['trigger-payoff']` statement assigns, evaluated in a bare vm context that holds no
 * page global. A fact the demo does not carry is refused naming the surface and the record it must
 * be derived from.
 * @param {string} demoText
 * @param {string} label
 * @returns {Record<string, any>}
 */
function sampleFactOf(demoText, label) {
  const marker = `FACTS['${SURFACE}'] = `;
  const count = demoText.split(marker).length - 1;
  assert.equal(
    count,
    1,
    `${label}: ${DEMO_REL} carries ${String(count)} FACTS['${SURFACE}'] statement(s), where the pane's sample fact is one statement and the join's own answer over ${RECORD_REL}`,
  );
  const start = demoText.indexOf(marker);
  const open = demoText.indexOf('{', start + marker.length);
  assert.ok(
    open > start,
    `${label}: the FACTS['${SURFACE}'] statement carries no object literal, where the sample fact is the join's own answer over ${RECORD_REL}`,
  );
  let depth = 0;
  let quote = null;
  let close = -1;
  for (let index = open; index < demoText.length; index += 1) {
    const ch = demoText[index];
    if (quote !== null) {
      if (ch === '\\') {
        index += 1;
        continue;
      }
      if (ch === quote) quote = null;
      continue;
    }
    if (ch === "'" || ch === '"') {
      quote = ch;
      continue;
    }
    if (ch === '{') depth += 1;
    if (ch === '}') {
      depth -= 1;
      if (depth === 0) {
        close = index;
        break;
      }
    }
  }
  assert.ok(
    close > open,
    `${label}: the FACTS['${SURFACE}'] literal is not closed, so the sample fact cannot be read`,
  );
  return plain(
    runInContext(`(${demoText.slice(open, close + 1)})`, createContext({}), {
      filename: DEMO_REL,
    }),
  );
}

// ------------------------------------------------------------- the pane scan ----

/** One source's code with its comments removed: doc comments are prose and render nothing. */
/** @param {string} source @returns {string} */
function paneCodeOf(source) {
  return source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/[^\n]*/g, '');
}

/**
 * What one literal the pane writes is: a `label` is a prefix a value is appended to — everything
 * after its `:` is an interpolation or nothing — a `word` is a single token, and a `sentence` is
 * anything with whitespace in it that is not a label. That last case is the one this pane must not
 * carry: a sentence the join did not produce is prose the copy digest has no row for.
 * @param {string} text
 * @returns {'label'|'word'|'sentence'}
 */
function kindOf(text) {
  const colon = text.indexOf(':');
  if (colon < 0) return /\s/.test(text) ? 'sentence' : 'word';
  const tail = text
    .slice(colon + 1)
    .replace(/\$\{[^}]*\}/g, '')
    .trim();
  return tail === '' ? 'label' : 'sentence';
}

/**
 * What one pane source writes: every string literal and template literal in its code, the
 * sentence-shaped ones among them, and the literal it holds out of a closed table. Comments are
 * stripped first, so a sentence in a comment renders nothing and a declaration quoted there is a
 * citation rather than a second copy.
 * @param {string} source
 * @returns {{ literals: string[], sentences: string[], templates: string[] }}
 */
function scanPane(source) {
  const code = paneCodeOf(requireSearchable(source, 'the pane source'));
  const literals = [...code.matchAll(/(['"])([^'"\n]*)\1/g)].map(
    (match) => match[2] ?? '',
  );
  const templates = [...code.matchAll(/`([^`\n]*)`/g)].map(
    (match) => match[1] ?? '',
  );
  const shaped = [...literals, ...templates].filter((text) => text !== '');
  return {
    literals,
    sentences: shaped.filter((text) => kindOf(text) === 'sentence'),
    templates,
  };
}

/**
 * The pin one pane source's copy is held to: its whole copy is a label table, so no literal it
 * writes is a sentence, and every literal it writes is one of its own tables' words or a word the
 * join publishes. A failure names the pane and the literal it found, so a sentence, a cause, a
 * remedy, a schematic or an unreturned line reddens by its own text.
 * @param {string} source
 * @param {string} label
 */
function assertPaneCopy(source, label) {
  const allowed = new Set([
    ...PANE_LABELS,
    ...CONTRACT_STATES,
    ...CONTRACT_OUTCOMES,
    ...CONTRACT_REASONS,
    ...RENDERED_FIELDS,
    CONTRACT_LIMIT,
    MOVED,
    'outcome',
    'string',
    'number',
    'object',
    '\\n',
    '',
  ]);
  const scan = scanPane(source);
  assert.deepEqual(
    scan.sentences,
    [],
    `${label}: ${PANE_REL} declares no sentence — its whole copy is a label table — and it writes ${JSON.stringify(scan.sentences)}; a sentence here is a string the copy digest has no row for`,
  );
  for (const literal of scan.literals) {
    assert.ok(
      allowed.has(literal),
      `${label}: ${PANE_REL} writes only its own label and state tokens and the values the answer carries; it writes ${JSON.stringify(literal)}, which is a line the join did not produce`,
    );
  }
  assert.deepEqual(
    scan.templates,
    ['${label}: ${value}'],
    `${label}: ${PANE_REL} writes only its one label/value line template; it writes ${JSON.stringify(scan.templates)}`,
  );
}

/**
 * The pin one pane source's formatting is held to: the pane formats no value it was handed. A
 * failure names the pane and the call it wrote, so a trimmed or rounded value reddens by name.
 * @param {string} source
 * @param {string} label
 */
function assertPaneNoFormatting(source, label) {
  const code = paneCodeOf(requireSearchable(source, 'the pane source'));
  for (const [token, defect] of PANE_FORMATTING) {
    assert.equal(
      code.includes(token),
      false,
      `${label}: ${PANE_REL} ${defect}, and its code carries ${JSON.stringify(token)}; every value it renders must be the answer's own characters`,
    );
  }
}

/**
 * The pin one pane source's reads are held to: the pane imports nothing at runtime and reads no
 * page, record, global, clock, URL or network.
 * @param {string} source
 * @param {string} label
 */
function assertPaneNoReads(source, label) {
  const code = paneCodeOf(requireSearchable(source, 'the pane source'));
  assert.equal(
    /^\s*import\s/m.test(code),
    false,
    `${label}: ${PANE_REL} imports something at runtime, where a display module imports nothing`,
  );
  for (const [token, defect] of PANE_FORBIDDEN_READS) {
    assert.equal(
      code.includes(token),
      false,
      `${label}: ${PANE_REL} ${defect}, and its code carries ${JSON.stringify(token)}`,
    );
  }
  assert.equal(
    code.includes('require('),
    false,
    `${label}: ${PANE_REL} requires a module at runtime`,
  );
}

// --------------------------------------------------------- the pane's answer ----

/**
 * The values the answer carries under each label the pane prints: every line the pane writes must
 * be one of these. A label whose value is not listed here has nowhere to come from.
 * @param {Record<string, any>} answer
 * @returns {Record<string, string[]>}
 */
function carriedValues(answer) {
  /** @type {Record<string, string[]>} */
  const map = {};
  for (const label of PANE_LABELS) map[label] = [];
  /** @param {string} label @param {unknown} value */
  const push = (label, value) => {
    if (typeof value === 'string' && value !== '') map[label].push(value);
  };
  push('state', answer.state);
  const rows = Array.isArray(answer.blocks) ? answer.blocks : [];
  for (const row of rows) {
    if (!isObject(row)) continue;
    push('id', row.id);
    if (Array.isArray(row.triggers)) {
      for (const trigger of row.triggers) push('triggers', trigger);
    }
    if (row.outcome === MOVED) {
      push('beforeState', row.beforeState);
      push(
        'beforeIncrementalHydrationState',
        row.beforeIncrementalHydrationState,
      );
      push('afterState', row.afterState);
      push(
        'afterIncrementalHydrationState',
        row.afterIncrementalHydrationState,
      );
    }
    if (row.outcome === CANNOT_TELL) push('reason', row.reason);
  }
  push('limit', answer.limit);
  push('reason', answer.reason);
  return map;
}

/**
 * The lines the pane is specified to write for one answer, in order: the state word first, then one
 * block's own facts per row in the answer's own order — its `id`, each configured trigger string as
 * its own line, on a `moved` row the before and after `state` and `incrementalHydrationState`
 * words, on a `cannot-tell` row the closed reason word and no trigger string and no state value —
 * and then the stated limit word and the answer's own reason where the answer carries one.
 * @param {Record<string, any>} answer
 * @returns {string[]}
 */
function expectedPaneLines(answer) {
  /** @param {unknown} value @returns {boolean} */
  const written = (value) => typeof value === 'string' && value !== '';
  /** @type {string[]} */
  const lines = [`state: ${String(answer.state)}`];
  const rows = Array.isArray(answer.blocks) ? answer.blocks : [];
  for (const row of rows) {
    if (!isObject(row)) continue;
    if (written(row.id)) lines.push(`id: ${String(row.id)}`);
    if (Array.isArray(row.triggers)) {
      for (const trigger of row.triggers) {
        if (written(trigger)) lines.push(`triggers: ${String(trigger)}`);
      }
    }
    if (row.outcome === MOVED) {
      if (written(row.beforeState)) {
        lines.push(`beforeState: ${String(row.beforeState)}`);
      }
      if (written(row.beforeIncrementalHydrationState)) {
        lines.push(
          `beforeIncrementalHydrationState: ${String(row.beforeIncrementalHydrationState)}`,
        );
      }
      if (written(row.afterState)) {
        lines.push(`afterState: ${String(row.afterState)}`);
      }
      if (written(row.afterIncrementalHydrationState)) {
        lines.push(
          `afterIncrementalHydrationState: ${String(row.afterIncrementalHydrationState)}`,
        );
      }
    }
    if (row.outcome === CANNOT_TELL && written(row.reason)) {
      lines.push(`reason: ${String(row.reason)}`);
    }
  }
  if (written(answer.limit)) lines.push(`limit: ${String(answer.limit)}`);
  if (written(answer.reason)) lines.push(`reason: ${String(answer.reason)}`);
  return lines;
}

/**
 * The pin every rendered pane is held to over one answer: the state word first, then every line a
 * label from the pane's own table joined to a value the answer carries, each block row's facts in
 * the answer's own order, the before and after state words on a moved row only, the closed reason
 * word on a cannot-tell row only with no trigger string and no state movement beside it, and the
 * stated limit word where the answer carries one.
 * @param {Record<string, any>} rendered
 * @param {Record<string, any>} answer
 * @param {string} label
 */
function assertRenderedLines(rendered, answer, label) {
  assert.ok(
    isObject(rendered),
    `${label}: ${PANE_REL} returned no surface object for the answer`,
  );
  assert.equal(
    rendered.state,
    answer.state,
    `${label}: the pane's state is ${JSON.stringify(rendered.state)}, where the join answered ${JSON.stringify(answer.state)}`,
  );
  assert.equal(
    rendered.kind,
    answer.state,
    `${label}: the pane's kind is ${JSON.stringify(rendered.kind)}, where its data-state is the join's state word ${JSON.stringify(answer.state)}`,
  );
  assert.equal(
    rendered.lines[0],
    `state: ${answer.state}`,
    `${label}: the pane's first line is ${JSON.stringify(rendered.lines[0])}, where the join's state word stands first`,
  );
  assert.equal(
    rendered.text,
    rendered.lines.join('\n'),
    `${label}: the pane's text is not its lines joined`,
  );
  assert.equal(
    rendered.message,
    rendered.lines[0],
    `${label}: the pane's message is not its first line`,
  );

  // Every line is a label from the pane's own table joined to a value the answer carries under it.
  const carried = carriedValues(answer);
  for (const line of rendered.lines) {
    const at = line.indexOf(': ');
    assert.ok(
      at > 0,
      `${label}: the pane wrote ${JSON.stringify(line)}, which is no label joined to a value and so a line the join did not produce`,
    );
    const title = line.slice(0, at);
    const value = line.slice(at + 2);
    assert.ok(
      PANE_LABELS.includes(title),
      `${label}: the pane wrote the line ${JSON.stringify(line)} under the label ${JSON.stringify(title)}, which is not one of its own ${JSON.stringify(PANE_LABELS)} — a line the join did not produce`,
    );
    assert.ok(
      carried[title].includes(value),
      `${label}: the pane wrote ${JSON.stringify(line)}, and the answer carries no ${JSON.stringify(value)} under ${JSON.stringify(title)} (it carries ${JSON.stringify(carried[title])})`,
    );
  }

  // The whole pane, in order: the specification this suite holds the renderer to.
  assert.deepEqual(
    rendered.lines,
    expectedPaneLines(answer),
    `${label}: the pane rendered ${JSON.stringify(rendered.lines)}, where the join's answer renders ${JSON.stringify(expectedPaneLines(answer))}`,
  );

  // A cannot-tell row carries its closed reason word and no trigger string and no state movement;
  // a moved row carries its triggers and before and after words and no reason line.
  const rows = Array.isArray(answer.blocks) ? answer.blocks : [];
  for (let index = 0; index < rows.length; index += 1) {
    const row = rows[index];
    if (!isObject(row)) continue;
    const from = rendered.lines.indexOf(`id: ${String(row.id)}`);
    assert.ok(
      from >= 0,
      `${label}: the pane renders no section for the block ${JSON.stringify(row.id)} the answer carries at row ${String(index)}`,
    );
    const nextIds = rendered.lines
      .map((line, at) => (at > from && line.startsWith('id: ') ? at : -1))
      .filter((at) => at > 0);
    const until = nextIds.length > 0 ? nextIds[0] : rendered.lines.length;
    const section = rendered.lines.slice(from, until);
    const titles = section.map((line) => line.slice(0, line.indexOf(': ')));
    if (row.outcome === CANNOT_TELL) {
      assert.ok(
        section.includes(`reason: ${String(row.reason)}`),
        `${label}: the cannot-tell row for ${JSON.stringify(row.id)} does not render the reason word ${JSON.stringify(row.reason)}, and its section is ${JSON.stringify(section)}`,
      );
      for (const title of [
        'triggers',
        'beforeState',
        'beforeIncrementalHydrationState',
        'afterState',
        'afterIncrementalHydrationState',
      ]) {
        assert.equal(
          titles.includes(title),
          false,
          `${label}: the cannot-tell row for ${JSON.stringify(row.id)} carries a ${title} line beside the reason word ${JSON.stringify(row.reason)}`,
        );
      }
    }
    if (row.outcome === MOVED) {
      for (const trigger of Array.isArray(row.triggers) ? row.triggers : []) {
        assert.ok(
          section.includes(`triggers: ${String(trigger)}`),
          `${label}: the moved row for ${JSON.stringify(row.id)} does not render the configured trigger ${JSON.stringify(trigger)} verbatim`,
        );
      }
      assert.ok(
        section.includes(`beforeState: ${String(row.beforeState)}`),
        `${label}: the moved row for ${JSON.stringify(row.id)} does not render the before state ${JSON.stringify(row.beforeState)} verbatim`,
      );
      assert.ok(
        section.includes(`afterState: ${String(row.afterState)}`),
        `${label}: the moved row for ${JSON.stringify(row.id)} does not render the after state ${JSON.stringify(row.afterState)} verbatim`,
      );
      assert.ok(
        section.includes(
          `beforeIncrementalHydrationState: ${String(row.beforeIncrementalHydrationState)}`,
        ),
        `${label}: the moved row for ${JSON.stringify(row.id)} does not render the before incrementalHydrationState ${JSON.stringify(row.beforeIncrementalHydrationState)} verbatim`,
      );
      assert.ok(
        section.includes(
          `afterIncrementalHydrationState: ${String(row.afterIncrementalHydrationState)}`,
        ),
        `${label}: the moved row for ${JSON.stringify(row.id)} does not render the after incrementalHydrationState ${JSON.stringify(row.afterIncrementalHydrationState)} verbatim`,
      );
      assert.equal(
        titles.includes('reason'),
        false,
        `${label}: the moved row for ${JSON.stringify(row.id)} carries a reason line beside a move the join answered`,
      );
    }
  }
  for (const word of CAUSE_REMEDY_TOKENS) {
    assert.equal(
      new RegExp(
        `\\b${word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`,
        'i',
      ).test(rendered.text),
      false,
      `${label}: the pane writes ${JSON.stringify(word)}, where a cause, a remedy or a suggestion is a word the join did not answer with`,
    );
  }
  return rendered;
}

/**
 * The pin the pane is held to over one answer, executed from the module this tree ships.
 * @param {Record<string, any>} answer
 * @param {string} label
 */
function assertPaneRendering(answer, label) {
  return assertRenderedLines(
    paneModule.triggerPayoffPanel(answer),
    answer,
    label,
  );
}

// --------------------------------------------------------- the structural pins ----

/**
 * The pin the moved counts are held to, naming every item a mutant could drop: the entry, the loader
 * key, the written route literals, the ordered path, the digest row, the copy record's own counts and
 * the M061 census counts beside its surface rows.
 * @param {Record<string, any>} pins
 * @param {string} label
 */
function assertPanelPins(pins, label) {
  assert.equal(
    pins.panelSurfaceNames.filter((name) => name === SURFACE).length,
    1,
    `${label}: PANEL_SURFACES names ${JSON.stringify(SURFACE)} ${String(pins.panelSurfaceNames.filter((name) => name === SURFACE).length)} time(s), where the ${SURFACE} route is one entry of PANEL_SURFACES and one only`,
  );
  assert.equal(
    pins.panelSurfaces,
    PANEL_SURFACES_COUNT,
    `${label}: PANEL_SURFACES carries ${String(pins.panelSurfaces)} name(s), where this head declares ${String(PANEL_SURFACES_COUNT)} including the ${SURFACE} entry`,
  );
  assert.equal(
    pins.loaderKeyNames.filter((name) => name === SURFACE).length,
    1,
    `${label}: LOADERS names ${JSON.stringify(SURFACE)} ${String(pins.loaderKeyNames.filter((name) => name === SURFACE).length)} time(s), where the ${SURFACE} key is one key of LOADERS and one only`,
  );
  assert.equal(
    pins.loaderKeys,
    LOADER_KEYS_COUNT,
    `${label}: LOADERS carries ${String(pins.loaderKeys)} key(s), where this head declares ${String(LOADER_KEYS_COUNT)} including the ${SURFACE} key`,
  );
  assert.equal(
    pins.writtenRouteLiterals,
    WRITTEN_ROUTES_COUNT,
    `${label}: the route table writes ${String(pins.writtenRouteLiterals)} path literal(s), where this head writes ${String(WRITTEN_ROUTES_COUNT)} and the ${SURFACE} surface is one entry of PANEL_SURFACES and not a written route`,
  );
  assert.equal(
    pins.orderedPaths,
    ORDERED_PATHS_COUNT,
    `${label}: the table's ordered paths are ${String(pins.orderedPaths)}, where the ${SURFACE} landing moves them to ${String(ORDERED_PATHS_COUNT)}`,
  );
  assert.equal(
    pins.digestRows,
    DIGEST_ROWS_COUNT,
    `${label}: the copy digest carries ${String(pins.digestRows)} row(s), where the ${SURFACE} pane declares no sentence and the digest stays at ${String(DIGEST_ROWS_COUNT)} rows`,
  );
  assert.equal(
    pins.copyRecord.surfaces,
    COPY_RECORD_SURFACES_COUNT,
    `${label}: the copy record ${COPY_RECORD_REL} measures ${String(pins.copyRecord.surfaces)} surface(s), where the ${SURFACE} pane declares no sentence and the copy record keeps ${String(COPY_RECORD_SURFACES_COUNT)} surfaces`,
  );
  assert.equal(
    pins.copyRecord.sentencesCompared,
    COPY_RECORD_SENTENCES_COUNT,
    `${label}: the copy record ${COPY_RECORD_REL} compares ${String(pins.copyRecord.sentencesCompared)} sentence(s), where the ${SURFACE} pane declares none and the copy record keeps ${String(COPY_RECORD_SENTENCES_COUNT)} sentences`,
  );
  const counts = pins.m061.counts;
  assert.equal(
    counts.panelSurfaces,
    PANEL_SURFACES_COUNT,
    `${label}: ${M061_REL} counts.panelSurfaces reads ${String(counts.panelSurfaces)}, where this head declares ${String(PANEL_SURFACES_COUNT)} PANEL_SURFACES names including ${SURFACE}`,
  );
  assert.equal(
    counts.loaderKeys,
    LOADER_KEYS_COUNT,
    `${label}: ${M061_REL} counts.loaderKeys reads ${String(counts.loaderKeys)}, where this head declares ${String(LOADER_KEYS_COUNT)} LOADERS keys including ${SURFACE}`,
  );
  assert.equal(
    counts.orderedPaths,
    ORDERED_PATHS_COUNT,
    `${label}: ${M061_REL} counts.orderedPaths reads ${String(counts.orderedPaths)}, where the ${SURFACE} landing moves it to ${String(ORDERED_PATHS_COUNT)}`,
  );
  assert.equal(
    counts.digestRows,
    DIGEST_ROWS_COUNT,
    `${label}: ${M061_REL} counts.digestRows reads ${String(counts.digestRows)}, where the digest stays at ${String(DIGEST_ROWS_COUNT)} rows`,
  );
  assert.equal(
    counts.copyRecordSurfaces,
    COPY_RECORD_SURFACES_COUNT,
    `${label}: ${M061_REL} counts.copyRecordSurfaces reads ${String(counts.copyRecordSurfaces)}, where the copy record keeps ${String(COPY_RECORD_SURFACES_COUNT)} surfaces`,
  );
  assert.equal(
    counts.copyRecordSentencesCompared,
    COPY_RECORD_SENTENCES_COUNT,
    `${label}: ${M061_REL} counts.copyRecordSentencesCompared reads ${String(counts.copyRecordSentencesCompared)}, where the copy record keeps ${String(COPY_RECORD_SENTENCES_COUNT)} sentences`,
  );
  assert.equal(
    pins.m061.surfaceRows,
    M061_SURFACE_ROWS_COUNT,
    `${label}: ${M061_REL} carries ${String(pins.m061.surfaceRows)} surface row(s), where this head derives ${String(M061_SURFACE_ROWS_COUNT)} including the ${SURFACE} pane's own row`,
  );
}

/**
 * The pin the census row is held to: the M061 record carries one row for the pane, named by the
 * surface's key, and no second row for the same file.
 * @param {string} m061Text
 * @param {string} label
 */
function assertCensusRow(m061Text, label) {
  const record = JSON.parse(m061Text);
  const rows = (record.surfaces ?? []).filter(
    (/** @type {any} */ row) => row.file === PANE_REL,
  );
  assert.equal(
    rows.length,
    1,
    `${label}: ${M061_REL} carries ${String(rows.length)} row(s) for ${PANE_REL}, where the armed walk derives one row for the ${SURFACE} pane`,
  );
  assert.equal(
    rows[0].id,
    SURFACE,
    `${label}: the ${M061_REL} row for ${PANE_REL} is named ${JSON.stringify(rows[0].id)}, where the walk reads the surface's own key ${JSON.stringify(SURFACE)}`,
  );
  const ids = (record.surfaces ?? []).map((/** @type {any} */ row) => row.id);
  assert.equal(
    ids.filter((/** @type {any} */ id) => id === SURFACE).length,
    1,
    `${label}: ${M061_REL} names the surface ${JSON.stringify(SURFACE)} ${String(ids.filter((/** @type {any} */ id) => id === SURFACE).length)} time(s) in its surfaces list, where a second surface row is a second copy`,
  );
}

/**
 * The pin the sample fact is held to: the fact is the join's own answer over the recorded record,
 * field for field and row for row, and a difference names the record and the fact field it changed.
 * @param {unknown} fact
 * @param {Record<string, any>} expected
 * @param {string} what
 */
function assertSampleFact(fact, expected, what) {
  assert.ok(
    isObject(fact),
    `${what} is not an answer object, where the join's own answer over ${RECORD_REL} is the sample fact`,
  );
  assert.equal(
    fact.state,
    expected.state,
    `${what}: the ${SURFACE} fact reports state ${JSON.stringify(fact.state)} where the join answered ${JSON.stringify(expected.state)} for ${RECORD_REL}`,
  );
  assert.equal(
    fact.limit,
    expected.limit,
    `${what}: the ${SURFACE} fact reports limit ${JSON.stringify(fact.limit)} where the join answered ${JSON.stringify(expected.limit)} for ${RECORD_REL}`,
  );
  assert.equal(
    fact.reason,
    expected.reason,
    `${what}: the ${SURFACE} fact reports reason ${JSON.stringify(fact.reason)} where the join answered ${JSON.stringify(expected.reason)} for ${RECORD_REL}`,
  );
  assert.ok(
    Array.isArray(fact.blocks),
    `${what}: the ${SURFACE} fact carries no blocks list`,
  );
  assert.equal(
    fact.blocks.length,
    expected.blocks.length,
    `${what}: the ${SURFACE} fact carries ${String(fact.blocks.length)} block row(s) where the join answered ${String(expected.blocks.length)} for ${RECORD_REL}`,
  );
  for (const row of expected.blocks) {
    const recordedRow = fact.blocks.find(
      (candidate) => candidate.id === row.id,
    );
    assert.ok(
      recordedRow !== undefined,
      `${what}: the ${SURFACE} fact dropped the block ${JSON.stringify(row.id)} the join answered for ${RECORD_REL}`,
    );
    for (const key of [
      'beforeState',
      'beforeIncrementalHydrationState',
      'afterState',
      'afterIncrementalHydrationState',
      'outcome',
      'reason',
    ]) {
      assert.equal(
        recordedRow[key],
        row[key],
        `${what}: the ${SURFACE} fact carries ${JSON.stringify(recordedRow[key])} for ${key} on ${JSON.stringify(row.id)} where the join answered ${JSON.stringify(row[key])} for ${RECORD_REL}`,
      );
    }
    assert.deepEqual(
      recordedRow.triggers,
      row.triggers,
      `${what}: the ${SURFACE} fact lists the triggers of ${JSON.stringify(row.id)} as ${JSON.stringify(recordedRow.triggers)} where the join answered ${JSON.stringify(row.triggers)} for ${RECORD_REL}`,
    );
  }
  assert.deepEqual(
    fact.observed,
    expected.observed,
    `${what}: the ${SURFACE} fact's observed quote is not the inputs the join was handed for ${RECORD_REL}`,
  );
}

/**
 * The pin the budget constants are held to: the warning and error ceilings never widen, the
 * pre-milestone baseline never moves, and the declared move names this milestone with a positive
 * cost that the derived ceiling is the baseline plus — the ceiling is the measurement plus its
 * declared cost and never a number someone chose.
 * @param {string} budgetText
 * @param {string} label
 * @returns {Record<string, any>}
 */
function assertBudgetMove(budgetText, label) {
  const constants = readBudgetConstants(budgetText);
  assert.deepEqual(
    constants.expectedInitialBudget,
    { maximumWarning: '520kb', maximumError: '1mb' },
    `${label}: EXPECTED_INITIAL_BUDGET reads ${JSON.stringify(constants.expectedInitialBudget)}, where the initial budget stays at a 520kb warning and a 1mb error ceiling`,
  );
  assert.equal(
    constants.preMilestoneInitialKb,
    535.44,
    `${label}: PRE_MILESTONE_INITIAL_KB reads ${String(constants.preMilestoneInitialKb)}, where the recorded pre-milestone initial total is 535.44 kB`,
  );
  assert.equal(
    constants.milestoneBudgetMove.milestone,
    'M082',
    `${label}: MILESTONE_BUDGET_MOVE names ${JSON.stringify(constants.milestoneBudgetMove.milestone)}, where M082 is the milestone that declares this landing's cost`,
  );
  assert.ok(
    constants.milestoneBudgetMove.costKb > 0,
    `${label}: MILESTONE_BUDGET_MOVE declares costKb ${String(constants.milestoneBudgetMove.costKb)}, where a budget move costs something`,
  );
  assert.equal(
    constants.milestoneBudgetMove.costKb,
    75.99,
    `${label}: MILESTONE_BUDGET_MOVE declares costKb ${String(constants.milestoneBudgetMove.costKb)}, where M082's measured eager share is 0.02 kB over the 75.97 kB M081 declared — a cumulative 75.99 kB`,
  );
  assert.equal(
    constants.milestoneInitialKb,
    611.43,
    `${label}: the derived ceiling reads ${String(constants.milestoneInitialKb)}, where the declared 75.99 kB over 535.44 kB is 611.43 kB`,
  );
  assert.equal(
    constants.milestoneInitialKb,
    Math.round((535.44 + constants.milestoneBudgetMove.costKb) * 100) / 100,
    `${label}: the ceiling ${String(constants.milestoneInitialKb)} is not the 535.44 kB baseline plus the declared ${String(constants.milestoneBudgetMove.costKb)} kB`,
  );
  assert.match(
    constants.declarations.MILESTONE_BUDGET_MOVE.lineText,
    /export const MILESTONE_BUDGET_MOVE = \{/,
    `${label}: the declared move cites ${JSON.stringify(constants.declarations.MILESTONE_BUDGET_MOVE.lineText)} at line ${String(constants.declarations.MILESTONE_BUDGET_MOVE.line)}, where ${BUDGET_REL} declares it`,
  );
  return constants;
}

/**
 * The gate row this suite must carry, appended after the previous suite's row rather than inside
 * the literal declaration, so no cited line above either row moves.
 * @param {string} gateText
 * @param {string} label
 */
function assertGateRow(gateText, label) {
  const gate = readGateReasons(gateText);
  assert.ok(
    gate.rows.includes(SUITE_REL),
    `${label}: ${GATE_REL} carries no SUITE_DIFF_REASONS row for ${SUITE_REL}; it carries ${JSON.stringify(gate.rows)}`,
  );
  const ownIndex = gate.rows.indexOf(SUITE_REL);
  const previousIndex = gate.rows.indexOf(PREVIOUS_SUITE_REL);
  assert.ok(
    previousIndex >= 0,
    `${label}: ${GATE_REL} carries no SUITE_DIFF_REASONS row for ${PREVIOUS_SUITE_REL}; it carries ${JSON.stringify(gate.rows)}`,
  );
  assert.ok(
    ownIndex > previousIndex,
    `${label}: ${GATE_REL}'s row for ${SUITE_REL} stands at ${String(ownIndex)}, where ${PREVIOUS_SUITE_REL} stands at ${String(previousIndex)}; the row must be appended after it so no cited line above moves`,
  );
  assert.ok(
    ownIndex >= gate.literalRows,
    `${label}: ${GATE_REL}'s row for ${SUITE_REL} stands at row ${String(ownIndex)} inside the literal declaration's ${String(gate.literalRows)} row(s), where the row is an Object.assign block appended after it`,
  );
}

/**
 * The pin no test title or assertion of this suite may break: no title claims the DevTools panel
 * was driven, a browser was opened or a live capture was taken.
 * @param {string[]} titles
 * @param {string} label
 */
function assertNoLiveClaims(titles, label) {
  for (const [what, parts] of LIVE_CLAIM_NEEDLES) {
    const needle = parts.join('');
    const claimed = titles.filter((title) => title.includes(needle));
    assert.deepEqual(
      claimed,
      [],
      `${label}: the test title(s) ${JSON.stringify(claimed)} claim ${what} (${JSON.stringify(needle)}), where this suite reads committed text only and every refusal here names a file or a value rather than a page`,
    );
  }
}

// ------------------------------------------------------- E14: the pane renders ----

describe('E14 the pane renders exactly the join’s answer and nothing beside it', () => {
  it('E14 the pane enumerates the join’s two states, four rendered fields, nine labels and five closed reason words, and its state word is the join’s own', (t) => {
    const join = joinOf(MODULE_TEXT);
    const record = recorded();
    const answer = join.join(record);

    assert.deepEqual(
      Object.keys(answer),
      ANSWER_KEYS,
      `the join answers the keys ${JSON.stringify(Object.keys(answer))}, where every answer carries exactly ${JSON.stringify(ANSWER_KEYS)}`,
    );
    assert.deepEqual(
      [...paneModule.STATES],
      CONTRACT_STATES,
      `the pane enumerates the states ${JSON.stringify([...paneModule.STATES])}, where the join answers ${JSON.stringify(CONTRACT_STATES)}`,
    );
    assert.deepEqual(
      join.STATES,
      [...paneModule.STATES],
      `the join publishes the states ${JSON.stringify(join.STATES)} and the pane enumerates ${JSON.stringify([...paneModule.STATES])}`,
    );
    assert.deepEqual(
      join.OUTCOMES,
      CONTRACT_OUTCOMES,
      `the join publishes the outcomes ${JSON.stringify(join.OUTCOMES)} where the contract closes them at ${JSON.stringify(CONTRACT_OUTCOMES)}`,
    );
    assert.deepEqual(
      [...paneModule.FIELDS],
      RENDERED_FIELDS,
      `the pane renders the fields ${JSON.stringify([...paneModule.FIELDS])}, where it answers for ${JSON.stringify(RENDERED_FIELDS)} and leaves the observed quote to the fact`,
    );
    assert.deepEqual(
      [...paneModule.FIELDS],
      Object.keys(answer).filter((key) => key !== 'observed'),
      'the pane renders every contract key above the observed quote, in the contract’s order, and never `observed`',
    );
    assert.deepEqual(
      Object.values(paneModule.LABELS),
      PANE_LABELS,
      `the pane renders under the labels ${JSON.stringify(Object.values(paneModule.LABELS))}, where the contract fixes ${JSON.stringify(PANE_LABELS)}`,
    );
    assert.deepEqual(
      [...paneModule.REASONS],
      CONTRACT_REASONS,
      `the pane enumerates the reason words ${JSON.stringify([...paneModule.REASONS])}, where the join's closed set is ${JSON.stringify(CONTRACT_REASONS)}`,
    );
    assert.deepEqual(
      join.REASONS,
      [...paneModule.REASONS],
      `the join publishes the reason words ${JSON.stringify(join.REASONS)} and the pane enumerates ${JSON.stringify([...paneModule.REASONS])}`,
    );
    assert.equal(
      paneModule.LIMIT,
      CONTRACT_LIMIT,
      `the pane states the limit ${JSON.stringify(paneModule.LIMIT)}, where the join's limit word is ${JSON.stringify(CONTRACT_LIMIT)}`,
    );
    assert.equal(
      join.LIMIT,
      paneModule.LIMIT,
      `the join publishes the limit ${JSON.stringify(join.LIMIT)} and the pane states ${JSON.stringify(paneModule.LIMIT)}`,
    );
    assert.deepEqual(
      join.DEFER_FIELDS,
      [
        'type',
        'state',
        'incrementalHydrationState',
        'hasErrorBlock',
        'loadingBlock',
        'placeholderBlock',
        'triggers',
        'hostNode',
        'rootNodes',
      ],
      `the join publishes the nine DEFER_FIELDS ${JSON.stringify(join.DEFER_FIELDS)} in their contract order`,
    );
    assert.deepEqual(
      join.PAIRING_FIELDS,
      [
        'observation',
        'observations',
        'blocks',
        'blockId',
        'observationId',
        'beforeId',
        'afterId',
        'side',
      ],
      `the join publishes the eight PAIRING_FIELDS ${JSON.stringify(join.PAIRING_FIELDS)} in their contract order`,
    );

    // The committed record answers one moved row over the committed observations, field for field.
    assert.equal(
      answer.state,
      ANSWERED,
      `the join over ${RECORD_REL} answers ${JSON.stringify(answer.state)}, where the committed before/after pair moved`,
    );
    assert.equal(
      answer.blocks.length,
      1,
      `the join over ${RECORD_REL} answers ${String(answer.blocks.length)} block row(s), where the record carries one block`,
    );
    assert.deepEqual(
      Object.keys(answer.blocks[0]),
      [
        'id',
        'triggers',
        'beforeState',
        'beforeIncrementalHydrationState',
        'afterState',
        'afterIncrementalHydrationState',
        'outcome',
        'reason',
      ],
      'one block row carries exactly the contract fields, in the contract order and no ninth',
    );
    assert.equal(
      answer.blocks[0].outcome,
      MOVED,
      `the committed block row answers ${JSON.stringify(answer.blocks[0].outcome)}, where the committed observations moved`,
    );
    assert.deepEqual(
      answer.blocks[0].triggers,
      ['hydrate on interaction', 'on idle'],
      'the moved row carries the configured trigger strings verbatim and in the record own order',
    );
    assert.equal(
      answer.limit,
      CONTRACT_LIMIT,
      `an answered answer carries the limit ${JSON.stringify(answer.limit)}, where the join states ${JSON.stringify(CONTRACT_LIMIT)}`,
    );
    assert.equal(answer.reason, null, 'an answered answer carries reason null');
    assert.deepEqual(
      Object.keys(answer.observed),
      ['blockCount', 'observationCount', 'observation'],
      'observed quotes the inputs the join was handed and adds nothing',
    );
    t.diagnostic(
      `E14 vocabulary: ${CONTRACT_STATES.length} states, ${RENDERED_FIELDS.length} rendered fields, ${PANE_LABELS.length} labels and ${CONTRACT_REASONS.length} closed reason words; the committed record answers ${answer.state} with ${String(answer.blocks.length)} moved row`,
    );
  });

  it('E14 every line it writes is its own label joined to a value the answer carries, moved values render verbatim and a cannot-tell row prints its reason with no trigger string and no state movement', (t) => {
    const join = joinOf(MODULE_TEXT);
    const record = recorded();
    const answer = join.join(record);

    // Crafted answers from the shipped join over in-memory copies of the record: the equal-state
    // boundary, zero triggers, a shared observation and an unreadable record.
    const equal = clone(record);
    equal.observations[1].state = equal.observations[0].state;
    equal.observations[1].incrementalHydrationState =
      equal.observations[0].incrementalHydrationState;
    const noMove = join.join(equal);
    const zero = clone(record);
    zero.observations[1].triggers = [];
    const zeroTriggers = join.join(zero);
    const shared = clone(record);
    shared.blocks[0].afterId = shared.blocks[0].beforeId;
    const sharedAnswer = join.join(shared);
    const unreadable = join.join({});

    assert.deepEqual(
      [noMove.state, zeroTriggers.state, sharedAnswer.state, unreadable.state],
      [CANNOT_TELL, CANNOT_TELL, CANNOT_TELL, CANNOT_TELL],
      'each crafted record answers cannot-tell, where no block row answered a move',
    );
    assert.equal(
      noMove.reason,
      'no-observed-move',
      `the equal-state crafted record answers ${JSON.stringify(noMove.reason)}`,
    );
    assert.equal(
      zeroTriggers.reason,
      'zero-configured-triggers',
      `the zero-trigger crafted record answers ${JSON.stringify(zeroTriggers.reason)}`,
    );
    assert.equal(
      sharedAnswer.reason,
      'shared-or-unreadable-observation',
      `the shared-observation crafted record answers ${JSON.stringify(sharedAnswer.reason)}`,
    );
    assert.equal(
      unreadable.reason,
      'record-unreadable',
      `the unreadable record answers ${JSON.stringify(unreadable.reason)}`,
    );

    // A crafted cannot-tell answer with its own closed reason word, and a crafted moved answer
    // carrying a value with surrounding spaces and a decimal-looking string: both are rendered
    // verbatim and never trimmed, rounded or folded.
    const cannotAnswer = {
      state: CANNOT_TELL,
      blocks: [
        {
          id: 'ssr-fixture-b0',
          triggers: null,
          beforeState: null,
          beforeIncrementalHydrationState: null,
          afterState: null,
          afterIncrementalHydrationState: null,
          outcome: CANNOT_TELL,
          reason: 'no-paired-observation',
        },
      ],
      limit: null,
      reason: 'no-paired-observation',
      observed: { blockCount: 1, observationCount: 0, observation: null },
    };
    const craftedMove = {
      state: ANSWERED,
      blocks: [
        {
          id: 'ssr-fixture-b0',
          triggers: ['  hydrate on interaction  ', '<b>on idle</b>'],
          beforeState: '1.40',
          beforeIncrementalHydrationState: 'dehydrated',
          afterState: '1.400',
          afterIncrementalHydrationState: 'hydrated',
          outcome: MOVED,
          reason: null,
        },
      ],
      limit: CONTRACT_LIMIT,
      reason: null,
      observed: { blockCount: 1, observationCount: 2, observation: null },
    };

    const answers = [
      ['the committed answer', answer],
      ['the equal-state cannot-tell answer', noMove],
      ['the zero-trigger cannot-tell answer', zeroTriggers],
      ['the shared-observation cannot-tell answer', sharedAnswer],
      ['the unreadable cannot-tell answer', unreadable],
      ['a crafted cannot-tell answer', cannotAnswer],
      ['a crafted moved answer', craftedMove],
    ];
    for (const [what, renderedAnswer] of answers) {
      const rendered = assertPaneRendering(
        renderedAnswer,
        `the ${PANE_REL} over ${what}`,
      );
      if (renderedAnswer.state === CANNOT_TELL) {
        assert.equal(
          rendered.lines.includes(
            `reason: ${String(renderedAnswer.blocks[0]?.reason ?? renderedAnswer.reason)}`,
          ),
          true,
          `${what}: the closed reason word is rendered`,
        );
        for (const line of rendered.lines) {
          assert.equal(
            line.startsWith('triggers: '),
            false,
            `${what}: a cannot-tell rendering writes no trigger string, and it wrote ${JSON.stringify(line)}`,
          );
        }
      }
    }

    // The moved values render verbatim: the committed trigger strings and states, and the crafted
    // spaced and markup-looking strings, are the answer's own characters.
    const movedLines = paneModule.triggerPayoffPanel(answer).lines;
    assert.deepEqual(movedLines, [
      'state: answered',
      'id: ssr-fixture-b0',
      'triggers: hydrate on interaction',
      'triggers: on idle',
      'beforeState: initial',
      'beforeIncrementalHydrationState: dehydrated',
      'afterState: complete',
      'afterIncrementalHydrationState: hydrated',
      'limit: observation-window-pairing-no-recorded-fired-trigger',
    ]);
    const craftedLines = paneModule.triggerPayoffPanel(craftedMove).lines;
    assert.ok(
      craftedLines.includes('triggers:   hydrate on interaction  '),
      'a configured trigger string with surrounding spaces renders verbatim and is never trimmed',
    );
    assert.ok(
      craftedLines.includes('triggers: <b>on idle</b>'),
      'a configured trigger string carrying markup renders as its own text and is never escaped or interpreted',
    );
    assert.ok(
      craftedLines.includes('beforeState: 1.40') &&
        craftedLines.includes('afterState: 1.400'),
      'a state word that looks numeric renders verbatim and is never rounded or regrouped',
    );

    // A cannot-tell reason word prints with no trigger string and no state movement beside it.
    const cannotLines = paneModule.triggerPayoffPanel(cannotAnswer).lines;
    assert.deepEqual(cannotLines, [
      'state: cannot-tell',
      'id: ssr-fixture-b0',
      'reason: no-paired-observation',
      'reason: no-paired-observation',
    ]);
    for (const word of [
      'triggers',
      'beforeState',
      'beforeIncrementalHydrationState',
      'afterState',
      'afterIncrementalHydrationState',
      'limit',
    ]) {
      assert.equal(
        cannotLines.some((line) => line.startsWith(`${word}: `)),
        false,
        `a cannot-tell rendering carries no ${word} line beside the reason word`,
      );
    }

    // A value that is no answer at all and a state word nobody wrote.
    assert.deepEqual(
      paneModule.triggerPayoffPanel(undefined).lines,
      ['state: cannot-tell'],
      'a value that is no answer renders only the cannot-tell state word',
    );
    assert.deepEqual(
      paneModule.triggerPayoffPanel({ state: 'derived' }).lines,
      ['state: derived'],
      'a state word nobody wrote renders as itself and nothing else',
    );

    // A sixth field the answer does not carry renders no line, the answer is unchanged, and a
    // second render answers the same bytes.
    const smuggled = {
      ...clone(answer),
      cause: 'the observation was stale',
      remedy: 'reload the page',
    };
    const baseline = paneModule.triggerPayoffPanel(answer);
    const smuggledPane = paneModule.triggerPayoffPanel(smuggled);
    assert.deepEqual(
      smuggledPane.lines,
      baseline.lines,
      'a cause or remedy field on the answer adds no line to the pane',
    );
    assert.equal(
      smuggledPane.text.includes('the observation was stale') ||
        smuggledPane.text.includes('reload the page'),
      false,
      'the pane prints no value the four rendered fields do not carry',
    );
    const before = JSON.stringify(answer);
    assert.equal(
      paneModule.triggerPayoffPanel(answer).text,
      paneModule.triggerPayoffPanel(answer).text,
      'the same answer twice renders the same bytes',
    );
    assert.equal(
      JSON.stringify(answer),
      before,
      'the pane writes nothing into the answer it renders',
    );

    // Copy pin: the pane's whole copy is a label table, so its code writes no sentence-shaped
    // literal and no literal the join did not produce.
    assertPaneCopy(PANE_TEXT, `the committed ${PANE_REL}`);
    assertPaneNoFormatting(PANE_TEXT, `the committed ${PANE_REL}`);
    assertPaneNoReads(PANE_TEXT, `the committed ${PANE_REL}`);
    t.diagnostic(
      `E14 rendering: ${answers.length} answer(s) rendered with every line a label joined to a carried value; the pane declares no sentence, no formatting and no page read`,
    );
  });

  it('E14 a sentence, a cause, a remedy, a schematic or an unreturned line added to the pane reddens naming the pane and the line, and a trimmed, rounded or reshaped value reddens naming the pane and the call', (t) => {
    const join = joinOf(MODULE_TEXT);
    const answer = join.join(recorded());

    // AC1: a sentence, a cause, a remedy, a schematic or a suggestion the join did not produce. The
    // pane would render prose the copy digest cannot explain, which is the defect the surface is
    // written against.
    const mutants = [
      [
        'a sentence the join did not produce',
        'the trigger fired when the user clicked the button',
      ],
      ['a cause the join did not answer', 'cause: the observation was stale'],
      [
        'a remedy the join did not answer',
        'remedy: reload the page to replay the trigger',
      ],
      ['a schematic the join did not answer', 'src/app/app.config.ts'],
      [
        'a suggestion the join did not answer',
        'suggest: try another observation window',
      ],
    ];
    for (const [defect, literal] of mutants) {
      const mutated = replaceOnce(
        PANE_TEXT,
        'export const ANSWERED = ',
        `export const PANE_NOTE = '${literal}';\nexport const ANSWERED = `,
        defect,
      );
      assert.notEqual(
        mutated,
        PANE_TEXT,
        `${defect}: the mutant must change ${PANE_REL}`,
      );
      const failure = reddens(
        defect,
        () => assertPaneCopy(mutated, `the ${defect} mutant`),
        [PANE_REL, literal],
      );
      assert.ok(
        failure.message.includes('declares no sentence') ||
          failure.message.includes(
            'writes only its own label and state tokens',
          ) ||
          failure.message.includes(
            'writes only its one label/value line template',
          ),
        `${defect}: the refusal must name the pane copy pin it broke: ${failure.message.slice(0, 400)}`,
      );
    }

    // A line the join did not produce: the pane's own rendered lines with one extra line no answer
    // carries reddens naming the line and the value it changed.
    const rendered = paneModule.triggerPayoffPanel(answer);
    const extraLine = 'remedy: reload the page to replay the trigger';
    const withExtra = {
      ...rendered,
      lines: [...rendered.lines, extraLine],
      text: [...rendered.lines, extraLine].join('\n'),
    };
    reddens(
      'a pane line the join did not produce',
      () =>
        assertRenderedLines(
          withExtra,
          answer,
          `the ${PANE_REL} with one unreturned line`,
        ),
      [PANE_REL, extraLine],
    );
    const unknownValue = 'state: invented-by-the-pane';
    const withUnknown = {
      ...rendered,
      lines: [...rendered.lines, unknownValue],
      text: [...rendered.lines, unknownValue].join('\n'),
    };
    reddens(
      'a value the answer did not carry',
      () =>
        assertRenderedLines(
          withUnknown,
          answer,
          `the ${PANE_REL} with one value the answer did not carry`,
        ),
      [PANE_REL, unknownValue],
    );

    // AC2: a trimmed or rounded value. The pane's formatting pin refuses the call by name, and a
    // runtime probe shows the pane's own renderer leaves the value's characters alone.
    const trimMutation = replaceOnce(
      PANE_TEXT,
      "return typeof value === 'string' && value !== '' ? value : null;",
      "return typeof value === 'string' && value !== '' ? value.trim() : null;",
      'the trimmed-value mutant',
    );
    reddens(
      'a trimmed value',
      () => assertPaneNoFormatting(trimMutation, `the trimmed-value mutant`),
      [PANE_REL, '.trim(', 'trims a value'],
    );
    const roundMutation = replaceOnce(
      PANE_TEXT,
      "return typeof value === 'string' && value !== '' ? value : null;",
      "return typeof value === 'string' && value !== '' ? String(Math.round(Number(value))) : null;",
      'the rounded-value mutant',
    );
    reddens(
      'a rounded value',
      () => assertPaneNoFormatting(roundMutation, `the rounded-value mutant`),
      [PANE_REL, 'Math.round', 'rounds a value'],
    );
    const growMutation = replaceOnce(
      PANE_TEXT,
      "return typeof value === 'string' && value !== '' ? value : null;",
      "return typeof value === 'string' && value !== '' ? value.toUpperCase() : null;",
      'the case-folded-value mutant',
    );
    reddens(
      'a case-folded value',
      () =>
        assertPaneNoFormatting(growMutation, `the case-folded-value mutant`),
      [PANE_REL, 'toUpperCase(', 'case-folds a value'],
    );
    const readMutation = replaceOnce(
      PANE_TEXT,
      "return typeof value === 'string' && value !== '' ? value : null;",
      "return typeof value === 'string' && value !== '' ? value + String(document.title) : null;",
      'the page-read mutant',
    );
    reddens(
      'a page read added to the pane',
      () => assertPaneNoReads(readMutation, `the page-read mutant`),
      [PANE_REL, 'document.', 'reads the document'],
    );

    // The committed value's own characters are what the renderer prints: a runtime control on the
    // crafted spaced trigger string is not trimmed.
    const crafted = {
      state: ANSWERED,
      blocks: [
        {
          id: 'ssr-fixture-b0',
          triggers: ['  hydrate on interaction  '],
          beforeState: '1.40',
          beforeIncrementalHydrationState: 'dehydrated',
          afterState: '1.400',
          afterIncrementalHydrationState: 'hydrated',
          outcome: MOVED,
          reason: null,
        },
      ],
      limit: CONTRACT_LIMIT,
      reason: null,
      observed: {},
    };
    const craftedPane = paneModule.triggerPayoffPanel(crafted);
    assert.ok(
      craftedPane.lines.includes('triggers:   hydrate on interaction  '),
      'the renderer prints the trigger string with its own surrounding spaces',
    );
    assert.ok(
      craftedPane.lines.includes('beforeState: 1.40') &&
        craftedPane.lines.includes('afterState: 1.400'),
      'the renderer prints the state strings without rounding them',
    );
    t.diagnostic(
      `E14 mutants: ${String(mutants.length)} copy mutants, 2 unreturned-line mutants, 3 formatting mutants and 1 page-read mutant each reddened naming ${PANE_REL} and the line, value or call they changed`,
    );
  });
});

// ------------------------------------------------------- E13: the pins move ----

describe('E13 the enumerating pins moved together in one landing', () => {
  it('E13 PANEL_SURFACES carries 42 names, LOADERS 42 keys, the route table 10 written path literals and 52 ordered paths, the digest 204 rows, the copy record 31 surfaces and 213 sentences, and M061 42/42/52 with 20 surface rows', (t) => {
    const pins = panelPinsOf();
    assertPanelPins(pins, `the committed panel pins`);
    assertCensusRow(M061_TEXT, `the committed surface census`);
    t.diagnostic(
      `E13 pins: ${String(pins.panelSurfaces)} PANEL_SURFACES names, ${String(pins.writtenRouteLiterals)} written path literals, ${String(pins.loaderKeys)} LOADERS keys, ${String(pins.orderedPaths)} ordered paths, ${String(pins.digestRows)} digest rows, copy record ${String(pins.copyRecord.surfaces)} surfaces / ${String(pins.copyRecord.sentencesCompared)} sentences, M061 ${String(pins.m061.counts.panelSurfaces)}/${String(pins.m061.counts.loaderKeys)}/${String(pins.m061.counts.orderedPaths)} with ${String(pins.m061.surfaceRows)} surface rows`,
    );

    // Mutant: the route entry omitted from PANEL_SURFACES. The pin must redden naming the surface
    // and the list it left.
    const withoutRoute = replaceOnce(
      ROUTES_TEXT,
      "  'trigger-payoff',\n",
      '',
      'the omitted-route-entry mutant',
    );
    reddens(
      'a route entry omitted from PANEL_SURFACES',
      () =>
        assertPanelPins(
          panelPinsOf({ routes: withoutRoute }),
          'the omitted-route-entry mutant',
        ),
      [SURFACE, 'PANEL_SURFACES'],
    );

    // Mutant: a second route entry for the same surface.
    const doubledRoute = replaceOnce(
      ROUTES_TEXT,
      "  'trigger-payoff',\n",
      "  'trigger-payoff',\n  'trigger-payoff',\n",
      'the doubled-route-entry mutant',
    );
    reddens(
      'a second surface entry in PANEL_SURFACES',
      () =>
        assertPanelPins(
          panelPinsOf({ routes: doubledRoute }),
          'the doubled-route-entry mutant',
        ),
      [SURFACE, 'PANEL_SURFACES', '2 time(s)'],
    );

    // Mutant: the loader key omitted from LOADERS.
    const withoutLoader = replaceOnce(
      DEMO_TEXT,
      "  'trigger-payoff': () => import('./panel-trigger-payoff') as never,\n",
      '',
      'the omitted-loader-key mutant',
    );
    reddens(
      'a loader key omitted from LOADERS',
      () =>
        assertPanelPins(
          panelPinsOf({ loaders: withoutLoader }),
          'the omitted-loader-key mutant',
        ),
      [SURFACE, 'LOADERS'],
    );

    // Mutant: a second loader key for the same surface.
    const doubledLoader = replaceOnce(
      DEMO_TEXT,
      "  'trigger-payoff': () => import('./panel-trigger-payoff') as never,\n",
      "  'trigger-payoff': () => import('./panel-trigger-payoff') as never,\n  'trigger-payoff': () => import('./panel-trigger-payoff') as never,\n",
      'the doubled-loader-key mutant',
    );
    reddens(
      'a second loader key in LOADERS',
      () =>
        assertPanelPins(
          panelPinsOf({ loaders: doubledLoader }),
          'the doubled-loader-key mutant',
        ),
      [SURFACE, 'LOADERS', '2 time(s)'],
    );

    // Mutant: an extra written route literal, so the table no longer writes ten paths.
    const extraWritten = replaceOnce(
      ROUTES_TEXT,
      'export const appRoutes: Route[] = [\n',
      "export const appRoutes: Route[] = [\n  { path: 'trigger-payoff-extra', component: N1UpdateCauseComponent },\n",
      'the extra-written-route mutant',
    );
    reddens(
      'an added written route literal',
      () =>
        assertPanelPins(
          panelPinsOf({ routes: extraWritten }),
          'the extra-written-route mutant',
        ),
      ['11', '10', 'path literal'],
    );

    // Mutant: one ordered path omitted from the count this pin reads.
    reddens(
      'an omitted ordered path',
      () =>
        assertPanelPins(
          { ...clone(pins), orderedPaths: ORDERED_PATHS_COUNT - 1 },
          'the omitted-ordered-path mutant',
        ),
      [
        'ordered paths',
        String(ORDERED_PATHS_COUNT - 1),
        String(ORDERED_PATHS_COUNT),
      ],
    );

    // Mutant: one M061 count moved.
    const m061CountMutant = JSON.parse(M061_TEXT);
    m061CountMutant.counts.panelSurfaces = PANEL_SURFACES_COUNT - 1;
    reddens(
      'an M061 count moved',
      () =>
        assertPanelPins(
          panelPinsOf({ m061: JSON.stringify(m061CountMutant) }),
          'the moved-M061-count mutant',
        ),
      [M061_REL, 'counts.panelSurfaces', String(PANEL_SURFACES_COUNT - 1)],
    );

    // Mutant: the M061 surfaces row for the pane omitted.
    const m061RowMutant = JSON.parse(M061_TEXT);
    m061RowMutant.surfaces = m061RowMutant.surfaces.filter(
      (/** @type {any} */ row) => row.file !== PANE_REL,
    );
    reddens(
      'the M061 surfaces row for the pane omitted',
      () =>
        assertCensusRow(
          JSON.stringify(m061RowMutant),
          'the omitted-census-row mutant',
        ),
      [M061_REL, PANE_REL, '0 row(s)'],
    );
    reddens(
      'the M061 surfaces row count moved',
      () =>
        assertPanelPins(
          panelPinsOf({ m061: JSON.stringify(m061RowMutant) }),
          'the omitted-census-row mutant',
        ),
      [M061_REL, String(M061_SURFACE_ROWS_COUNT - 1)],
    );

    // Mutant: a second M061 surface row for the same pane.
    const m061DoubleRow = JSON.parse(M061_TEXT);
    const panelRow = m061DoubleRow.surfaces.find(
      (/** @type {any} */ row) => row.file === PANE_REL,
    );
    m061DoubleRow.surfaces.push(clone(panelRow));
    reddens(
      'a second M061 surfaces row for the pane',
      () =>
        assertCensusRow(
          JSON.stringify(m061DoubleRow),
          'the doubled-census-row mutant',
        ),
      [M061_REL, PANE_REL, '2 row(s)'],
    );

    // Mutant: one copy-record surface row omitted.
    const copyRecordMutant = JSON.parse(COPY_RECORD_TEXT);
    copyRecordMutant.surfaces = copyRecordMutant.surfaces.slice(1);
    reddens(
      'a copy-record surface row omitted',
      () =>
        assertPanelPins(
          panelPinsOf({ copyRecord: JSON.stringify(copyRecordMutant) }),
          'the omitted-copy-record-row mutant',
        ),
      [
        COPY_RECORD_REL,
        String(COPY_RECORD_SURFACES_COUNT - 1),
        String(COPY_RECORD_SURFACES_COUNT),
      ],
    );

    // Mutant: a second digest row added.
    const digestMutant = JSON.parse(DIGEST_TEXT);
    digestMutant.entries.push({
      surface: SURFACE,
      key: 'mutant',
      text: 'a row the join did not answer',
    });
    reddens(
      'a second digest row added',
      () =>
        assertPanelPins(
          panelPinsOf({ digest: JSON.stringify(digestMutant) }),
          'the doubled-digest-row mutant',
        ),
      [String(DIGEST_ROWS_COUNT + 1), String(DIGEST_ROWS_COUNT), 'digest'],
    );
  });

  it('E13 the sample fact is the shipped join’s own answer over the recorded record, field for field, and a fact inlined from another answer reddens naming the record and the fact it changed', (t) => {
    const join = joinOf(MODULE_TEXT);
    const record = recorded();
    const expected = join.join(record);
    const fact = sampleFactOf(DEMO_TEXT, `the ${SURFACE} fact`);

    // Green first: the fact the demo carries is the join's answer, field for field.
    assert.deepEqual(
      fact,
      expected,
      `the ${SURFACE} fact is the join's own answer over ${RECORD_REL}, key for key`,
    );
    assertSampleFact(fact, expected, `the ${SURFACE} fact`);
    assert.equal(
      fact.state,
      ANSWERED,
      `the fact answers ${JSON.stringify(fact.state)}, where the committed pair moved`,
    );
    assert.equal(
      fact.limit,
      CONTRACT_LIMIT,
      `the fact carries the limit ${CONTRACT_LIMIT}`,
    );
    assert.equal(fact.reason, null, 'the fact carries reason null');
    assert.deepEqual(
      fact.blocks.map((row) => row.id),
      ['ssr-fixture-b0'],
      'the fact carries the one moved row for the SSR-fixture block',
    );
    assert.deepEqual(
      fact.blocks[0].triggers,
      ['hydrate on interaction', 'on idle'],
      'the fact carries the configured trigger strings verbatim in the record own order',
    );
    assert.equal(fact.blocks[0].outcome, MOVED, 'the fact row answers moved');

    // Mutant: a fact inlined from another answer — the moved row carrying another state. The pin
    // must redden naming both the record and the fact it changed.
    const inlined = clone(expected);
    inlined.blocks[0].afterState = 'hydrated';
    assert.notEqual(
      JSON.stringify(inlined),
      JSON.stringify(expected),
      'the inlined fact differs',
    );
    const failure = reddens(
      'a fact inlined from another answer',
      () => assertSampleFact(inlined, expected, `the ${SURFACE} fact`),
      [SURFACE, RECORD_REL, 'ssr-fixture-b0', 'afterState'],
    );
    assert.ok(
      failure.message.includes('hydrated'),
      `the fact mutant must name the value it changed: ${failure.message.slice(0, 300)}`,
    );

    // Mutant: the fact omitted from the demo. The reader must refuse naming the surface and the
    // record it is derived from.
    const withoutFact = DEMO_TEXT.replace(
      /FACTS\['trigger-payoff'\] = \{[\s\S]*?\n\};\n?$/,
      '',
    );
    assert.notEqual(
      withoutFact,
      DEMO_TEXT,
      'the omitted-fact mutant must change panel-demo.ts',
    );
    reddens(
      'the sample fact omitted from panel-demo.ts',
      () => sampleFactOf(withoutFact, `the omitted-fact mutant`),
      [SURFACE, RECORD_REL, 'FACTS'],
    );
    t.diagnostic(
      `E13 fact: the ${SURFACE} fact is the join's own answer over ${RECORD_REL} field for field; the inlined-fact, omitted-fact and changed-value mutants each reddened naming the record and the fact`,
    );
  });

  it('E13 the budget keeps 520kb/1mb and 535.44 kB, declares the M082 75.99 kB move to the 611.43 kB ceiling and measured 611,424 B inside it', (t) => {
    const constants = assertBudgetMove(BUDGET_TEXT, `the committed budget`);
    const reason = BUDGET_TEXT.slice(
      BUDGET_TEXT.indexOf('export const MILESTONE_BUDGET_MOVE = {'),
    );
    assert.match(
      reason,
      /M082 \(2026-12-17\) adds its share of 0\.02 kB/,
      `the M082 move states its measured share of 0.02 kB`,
    );
    assert.match(
      reason,
      /611,424 B \(611\.42 kB\)/,
      `the M082 move states its measured byte total 611,424 B and its printed 611.42 kB`,
    );
    assert.match(
      reason,
      /`extension\/panel\/main\.js` grew 18 B \(162,354 B → 162,372 B\)/,
      `the M082 move states its eager file evidence: main.js grew 18 B to 162,372 B`,
    );
    assert.match(
      reason,
      /chunk-NYPT0f17\.js 329,577 B/,
      `the M082 move states its eager file evidence: chunk-NYPT0f17.js 329,577 B`,
    );

    // Mutant: the move names a stale milestone.
    const staleMilestone = replaceOnce(
      BUDGET_TEXT,
      "  milestone: 'M082',",
      "  milestone: 'M081',",
      'the stale-milestone mutant',
    );
    reddens(
      'a stale milestone in MILESTONE_BUDGET_MOVE',
      () => assertBudgetMove(staleMilestone, 'the stale-milestone mutant'),
      ['M081', 'M082'],
    );

    // Mutant: the declared cost moved without its measurement.
    const movedCost = replaceOnce(
      BUDGET_TEXT,
      '  costKb: 75.99,',
      '  costKb: 76.99,',
      'the raised-cost mutant',
    );
    reddens(
      'a raised declared cost',
      () => assertBudgetMove(movedCost, 'the raised-cost mutant'),
      ['76.99', '75.99'],
    );

    // Mutant: the pre-milestone baseline moved.
    const movedBaseline = replaceOnce(
      BUDGET_TEXT,
      'export const PRE_MILESTONE_INITIAL_KB = 535.44;',
      'export const PRE_MILESTONE_INITIAL_KB = 535.45;',
      'the moved-baseline mutant',
    );
    reddens(
      'a moved pre-milestone baseline',
      () => assertBudgetMove(movedBaseline, 'the moved-baseline mutant'),
      ['535.45', '535.44'],
    );

    // Mutant: the warning ceiling widened.
    const widenedBudget = replaceOnce(
      BUDGET_TEXT,
      "  maximumWarning: '520kb',",
      "  maximumWarning: '600kb',",
      'the widened-warning mutant',
    );
    reddens(
      'a widened initial budget warning',
      () => assertBudgetMove(widenedBudget, 'the widened-warning mutant'),
      ['600kb', '520kb'],
    );
    t.diagnostic(
      `E13 budget: EXPECTED_INITIAL_BUDGET ${JSON.stringify(constants.expectedInitialBudget)}, PRE_MILESTONE_INITIAL_KB ${String(constants.preMilestoneInitialKb)} kB, M082 declares ${String(constants.milestoneBudgetMove.costKb)} kB to the ${String(constants.milestoneInitialKb)} kB ceiling; four budget mutants reddened naming the value they moved`,
    );
  });
});

// -------------------------------------------------- E19: the static reading ----

describe('E19 the reading is static committed text with nothing started', () => {
  it('E19 the suite reads committed text synchronously and starts no browser, server, watcher, timer or port', (t) => {
    const code = maskStringLiterals(
      requireSearchable(SUITE_TEXT, 'the suite source'),
    );
    assert.ok(
      code.trim() !== '',
      `${SUITE_REL}: the scan examined no code, and an empty search space is refused rather than passed over`,
    );
    for (const [token, defect] of SUITE_FORBIDDEN) {
      assert.equal(
        code.includes(token),
        false,
        `${SUITE_REL} ${defect}, and its code carries ${JSON.stringify(token)}; this suite reads committed text only`,
      );
    }
    // The suite reads its files with the synchronous reader and evaluates the join in a bare vm
    // context: no await over a timer, no port, no watcher and no browser driver is named.
    assert.ok(
      code.includes('readFileSync'),
      `${SUITE_REL}: the suite names no synchronous file read, where every text it reads is read synchronously`,
    );
    assert.ok(
      code.includes('runInContext'),
      `${SUITE_REL}: the suite names no vm context, where the join is evaluated from its committed text in a bare context`,
    );
    // The three texts the milestone pins stay static: the record, the pane and the census are the
    // committed ones.
    assert.equal(
      recorded().schema,
      'm082-trigger-payoff-record/v1',
      `${RECORD_REL} is the committed record this suite reads, and it declares its schema`,
    );
    assert.equal(
      JSON.parse(M061_TEXT).schema,
      'm061-surface/v1',
      `${M061_REL} is the committed surface census this suite reads, and it declares its schema`,
    );
    assert.equal(
      JSON.parse(DIGEST_TEXT).entries.length,
      DIGEST_ROWS_COUNT,
      `${DIGEST_REL} is the committed digest this suite reads, and its rows are the ${String(DIGEST_ROWS_COUNT)} this head carries`,
    );
    t.diagnostic(
      `E19 static: ${SUITE_REL} names no browser driver, server, watcher, timer port, process spawn or file write; the record, the join, the pane and the census are static committed text read synchronously`,
    );
  });

  it('E19 the gate suite carries this suite row appended after the previous suite row, and empty or comment-only gate search spaces are refused by name', (t) => {
    assertGateRow(GATE_TEXT, `the gate row for ${SUITE_REL}`);
    assert.throws(
      () => readGateReasons(''),
      /empty or comment-only search space/,
      'an empty gate search space must be refused by name',
    );
    assert.throws(
      () => readGateReasons('// only a comment\n'),
      /empty or comment-only search space/,
      'a comment-only gate search space must be refused by name',
    );
    assert.throws(
      () => requireSearchable('', 'an empty answer text'),
      /empty or comment-only search space/,
      'an empty answer search space must be refused by name',
    );
    assert.throws(
      () => replaceOnce(MODULE_TEXT, '', 'x', 'the empty anchor mutant'),
      /the search anchor is empty/,
      'an empty mutation anchor must be refused by name',
    );
    const ownIndex = GATE_TEXT.indexOf(`'${SUITE_REL}':`);
    assert.ok(
      ownIndex > 0,
      `${GATE_REL} carries no SUITE_DIFF_REASONS row for ${SUITE_REL}`,
    );
    const blockStart = GATE_TEXT.lastIndexOf(
      'Object.assign(SUITE_DIFF_REASONS, {',
      ownIndex,
    );
    assert.ok(
      blockStart > 0,
      `${GATE_REL} carries no appended Object.assign(SUITE_DIFF_REASONS, ...) block holding ${SUITE_REL}`,
    );
    const removed = GATE_TEXT.slice(0, blockStart);
    reddens(
      'a gate suite without this suite SUITE_DIFF_REASONS row',
      () => assertGateRow(removed, `the gate row for ${SUITE_REL}`),
      [SUITE_REL, GATE_REL],
    );
    const gate = readGateReasons(GATE_TEXT);
    t.diagnostic(
      `E19 gate row: ${GATE_REL} carries ${String(gate.rowCount)} SUITE_DIFF_REASONS rows (${String(gate.literalRows)} literal, ${String(gate.assignedRows)} assigned) with the ${SUITE_REL} row appended after ${PREVIOUS_SUITE_REL}`,
    );
  });

  it('E19 no test title, assertion or annotation of this suite claims a live surface or live capture, and every title the suite declares is scanned', (t) => {
    const code = maskStringLiterals(SUITE_TEXT);
    const titles = [
      ...SUITE_TEXT.matchAll(/^[ \t]*it\(\s*'((?:\\'|[^'])*)'/gm),
    ].map((match) => match[1] ?? '');
    const calls = [...code.matchAll(/^[ \t]*it\s*\(/gm)].length;
    assert.ok(
      calls > 0,
      `${SUITE_REL}: the suite declares zero it(...) calls, so the title scan would pass over nothing and an empty search space is refused rather than passed over`,
    );
    assert.equal(
      titles.length,
      calls,
      `${SUITE_REL}: the suite declares ${String(calls)} it(...) call(s) and ${String(titles.length)} readable title(s), so every title is scanned`,
    );
    assertNoLiveClaims(titles, SUITE_REL);
    // Mutant: a title claiming the panel was driven, the browser opened or the capture taken. Each
    // must redden naming this suite and the claim it made.
    for (const [what, parts] of LIVE_CLAIM_NEEDLES) {
      const claimedTitle = `E19 ${parts.join('')}`;
      reddens(
        `a title claiming ${what}`,
        () => assertNoLiveClaims([...titles, claimedTitle], SUITE_REL),
        [SUITE_REL, parts.join('')],
      );
    }
    assert.ok(
      maskStringLiterals(READERS_TEXT).trim() !== '',
      `${READERS_REL}: the readers this suite imports carry no code, so the import itself would rest on nothing`,
    );
    t.diagnostic(
      `E19 own text: ${String(titles.length)} test title(s) scanned over ${String(LIVE_CLAIM_NEEDLES.length)} claim needle(s), none claimed; ${READERS_REL} read through maskStringLiterals`,
    );
  });
});

// -------------------------------------------------- the read-only seal ----

describe('the read-only seal', () => {
  it('every real file this suite read is byte-identical by sha256 at the end', (t) => {
    assert.ok(
      WORKING_FILES.size > 0,
      'the suite read zero real files, and an empty seal is refused rather than passed over',
    );
    for (const [rel, atLoad] of WORKING_FILES) {
      const now = sha256(readFileSync(join(ROOT, ...rel.split('/'))));
      assert.equal(
        now,
        atLoad,
        `${rel} changed during this run (was ${atLoad}, now ${now}), so the suite is not read-only`,
      );
    }
    const described = [...WORKING_FILES.entries()]
      .map(([rel, digest]) => `${rel} sha256 ${digest.slice(0, 12)}`)
      .join(', ');
    t.diagnostic(
      `seal: ${String(WORKING_FILES.size)} file(s) byte-identical — ${described}`,
    );
  });
});
