// M081 T005 — the SC4 proof over committed text: one lazy panel surface `defer-payload-cost`
// renders exactly the answer the shipped join `extension/defer-payload-cost.js` returns — the state
// word, each block's own facts, the paired entry's URL and `transferSize` only where the join
// answered a cost, the stated limit word where the answer carries one and the closed cannot-tell
// reason word otherwise — and nothing beside it (E15), the enumerating pins of the one landing move
// together (E16), the demo's sample fact is the join's own answer over the record this milestone
// writes (E17), every rendered value is the answer's own characters and digits with no trimming,
// rounding, locale grouping, case folding or HTML interpretation (E18), and the whole reading is
// static committed text read synchronously with no browser, server, watcher, timer or port started
// (the dismissed concurrency edge E23).
//
// Everything below is read as committed text through the pure readers of
// `scripts/defer-payload-readers.mjs` (`maskStringLiterals`, `readPanelPins`, `readBudgetConstants`
// and `readGateReasons`), the join is evaluated from its committed text in bare `node:vm` contexts,
// and the pane is executed from the module this tree ships. Nothing is opened, started, installed or
// written, no browser or panel is driven, and every mutant is applied to an in-memory copy so the
// tree is never written; the last test proves every real file this suite read is byte-identical by
// sha256 at the end.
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
} from './defer-payload-readers.mjs';

// ------------------------------------------------------------------ the suite ----

const SELF_PATH = fileURLToPath(import.meta.url);
const ROOT = join(dirname(SELF_PATH), '..');

const SUITE_REL = 'scripts/defer-payload-pane.test.mjs';
const MODULE_REL = 'extension/defer-payload-cost.js';
const RECORD_REL = 'research/raw/m081-defer-payload-record.json';
const PANE_REL = 'apps/angular-ai-devtools/src/app/panel-defer-payload-cost.ts';
const ROUTES_REL = 'apps/angular-ai-devtools/src/app/app.routes.ts';
const DEMO_REL = 'apps/angular-ai-devtools/src/app/panel-demo.ts';
const DIGEST_REL = 'extension/copy-digest.json';
const COPY_RECORD_REL = 'research/raw/m048-surface-copy.json';
const M061_REL = 'research/raw/m061-surface.json';
const BUDGET_REL = 'scripts/panel-bundle-budget.test.mjs';
const GATE_REL = 'scripts/gate-integrity.test.mjs';
const READERS_REL = 'scripts/defer-payload-readers.mjs';
const PREVIOUS_SUITE_REL = 'scripts/defer-payload-cannot-tell.test.mjs';

/** The surface's name: its route path, its `data.surface` and its `LOADERS` key. */
const SURFACE = 'defer-payload-cost';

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
const CONTRACT_REASONS = [
  'no-paired-entry',
  'block-not-loaded',
  'missing-or-non-numeric-size',
  'shared-entry-or-block',
  'record-unreadable',
];
const CONTRACT_LIMIT = 'observation-window-pairing-no-recorded-chunk-identity';

const ANSWERED = 'answered';
const CANNOT_TELL = 'cannot-tell';
const COST = 'cost';

/** The four keys the pane renders, in the join's own order, above the `observed` quote it does not. */
const RENDERED_FIELDS = ['state', 'blocks', 'limit', 'reason'];

/** The nine labels the pane prints a line under, in its own table's order. */
const PANE_LABELS = [
  'state',
  'id',
  'incrementalHydrationState',
  'triggers',
  'name',
  'transferSize',
  'field',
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
 * A value read out of the vm realm as a plain host value, keeping every number it carries verbatim
 * so a `372.5` or a `0` answered across the world boundary is judged as the number it is.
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
 * @returns {{ join: (record: any) => any, STATES: string[], REASONS: string[], LIMIT: string }}
 */
function joinOf(source) {
  const context = createContext({});
  runInContext(source, context, { filename: MODULE_REL });
  assert.equal(
    typeof context.deferPayloadCost,
    'function',
    `${MODULE_REL} publishes no deferPayloadCost function`,
  );
  assert.equal(
    context.angularAiDeferPayloadCost,
    context.deferPayloadCost,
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
    join: (record) => plain(context.deferPayloadCost(record)),
    STATES: plain(context.STATES),
    REASONS: plain(context.REASONS),
    LIMIT: plain(context.LIMIT),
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
 * the `FACTS['defer-payload-cost']` statement assigns, evaluated in a bare vm context that holds no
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
 * remedy or an unreturned line reddens by its own text.
 * @param {string} source
 * @param {string} label
 */
function assertPaneCopy(source, label) {
  const allowed = new Set([
    ...PANE_LABELS,
    ...CONTRACT_STATES,
    ...CONTRACT_REASONS,
    ...RENDERED_FIELDS,
    CONTRACT_LIMIT,
    COST,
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
      `${label}: ${PANE_REL} ${defect}, and its code carries ${JSON.stringify(token)}; every value it renders must be the answer's own characters and digits`,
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
    push('state', row.state);
    push('incrementalHydrationState', row.incrementalHydrationState);
    if (Array.isArray(row.triggers)) {
      for (const trigger of row.triggers) push('triggers', trigger);
    }
    if (row.outcome === COST) {
      push('name', row.name);
      if (typeof row.transferSize === 'number')
        push('transferSize', String(row.transferSize));
      push('field', row.field);
    }
    if (row.outcome === CANNOT_TELL) push('reason', row.reason);
  }
  push('limit', answer.limit);
  push('reason', answer.reason);
  return map;
}

/**
 * The lines the pane is specified to write for one answer, in order: the state word first, then one
 * block's own facts per row in the answer's own order — its `id`, its `state`, its
 * `incrementalHydrationState` and each of its `triggers` as its own line — the entry's `name`
 * verbatim, its `transferSize` value verbatim and the field word `transferSize` on a `cost` row
 * only, the closed reason word on a `cannot-tell` row only with no cost and no URL beside it, and
 * then the stated limit word and the answer's own reason where the answer carries one.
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
    if (written(row.state)) lines.push(`state: ${String(row.state)}`);
    if (written(row.incrementalHydrationState)) {
      lines.push(
        `incrementalHydrationState: ${String(row.incrementalHydrationState)}`,
      );
    }
    if (Array.isArray(row.triggers)) {
      for (const trigger of row.triggers) {
        if (written(trigger)) lines.push(`triggers: ${String(trigger)}`);
      }
    }
    if (row.outcome === COST) {
      if (written(row.name)) lines.push(`name: ${String(row.name)}`);
      if (typeof row.transferSize === 'number') {
        lines.push(`transferSize: ${String(row.transferSize)}`);
      }
      if (written(row.field)) lines.push(`field: ${String(row.field)}`);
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
 * the answer's own order, the entry's URL, size and field on a cost row only, the closed reason
 * word on a cannot-tell row only with no cost and no URL beside it, and the stated limit word where
 * the answer carries one.
 * @param {Record<string, any>} answer
 * @param {string} label
 */
function assertPaneRendering(answer, label) {
  const rendered = paneModule.deferPayloadCostPanel(answer);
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

  // A cannot-tell row carries its closed reason word and no cost and no URL beside it; a cost row
  // carries the entry's URL, its bytes and the field word and no reason line.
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
      for (const title of ['name', 'transferSize', 'field']) {
        assert.equal(
          titles.includes(title),
          false,
          `${label}: the cannot-tell row for ${JSON.stringify(row.id)} carries a ${title} line beside the reason word ${JSON.stringify(row.reason)}`,
        );
      }
    }
    if (row.outcome === COST) {
      assert.ok(
        section.includes(`name: ${String(row.name)}`),
        `${label}: the cost row for ${JSON.stringify(row.id)} does not render the entry's URL ${JSON.stringify(row.name)} verbatim`,
      );
      assert.ok(
        section.includes(`transferSize: ${String(row.transferSize)}`),
        `${label}: the cost row for ${JSON.stringify(row.id)} does not render the entry's transferSize ${JSON.stringify(row.transferSize)} verbatim`,
      );
      assert.ok(
        section.includes(`field: ${String(row.field)}`),
        `${label}: the cost row for ${JSON.stringify(row.id)} does not render the field word ${JSON.stringify(row.field)}`,
      );
      assert.equal(
        titles.includes('reason'),
        false,
        `${label}: the cost row for ${JSON.stringify(row.id)} carries a reason line beside a cost the join answered`,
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

// ------------------------------------------------------- E15: the pane renders ----

describe('E15 the pane renders exactly the join’s answer and nothing beside it', () => {
  it('E15 the pane enumerates the join’s two states, four rendered fields, nine labels and five closed reason words, and its state word is the join’s own', (t) => {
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
      `the pane prints under the labels ${JSON.stringify(Object.values(paneModule.LABELS))}, where every line it writes is one of ${JSON.stringify(PANE_LABELS)}`,
    );
    assert.deepEqual(
      [...paneModule.REASONS],
      CONTRACT_REASONS,
      `the pane enumerates the reason words ${JSON.stringify([...paneModule.REASONS])}, where the join publishes ${JSON.stringify(CONTRACT_REASONS)}`,
    );
    assert.deepEqual(
      join.REASONS,
      [...paneModule.REASONS],
      `the join publishes the reason words ${JSON.stringify(join.REASONS)} and the pane enumerates ${JSON.stringify([...paneModule.REASONS])}`,
    );
    assert.equal(
      paneModule.LIMIT,
      join.LIMIT,
      `the pane states ${JSON.stringify(paneModule.LIMIT)}, where the join states ${JSON.stringify(join.LIMIT)}`,
    );
    assert.equal(
      paneModule.ANSWERED,
      answer.state,
      `the pane’s answered word is ${JSON.stringify(paneModule.ANSWERED)}, where the join answered ${JSON.stringify(answer.state)}`,
    );
    assert.equal(
      paneModule.COST,
      COST,
      'the pane names the join’s cost outcome word',
    );
    t.diagnostic(
      `E15 contract: ${String(paneModule.STATES.length)} states, ${String(paneModule.FIELDS.length)} rendered fields, ${String(Object.values(paneModule.LABELS).length)} labels and ${String(paneModule.REASONS.length)} closed reason words, each the join’s own`,
    );
  });

  it('E15 every line the pane writes is one of its labels joined to a value the answer carries, and the cannot-tell reason word prints with no cost and no URL beside it', (t) => {
    const join = joinOf(MODULE_TEXT);
    const record = recorded();
    const answer = join.join(record);
    assert.equal(answer.state, ANSWERED, 'the committed record answers a cost');

    // The committed answer, through the pane.
    assertPaneRendering(answer, 'the committed answer');

    // Crafted answers: the join over a record whose paired entry measures zero bytes, over a record
    // whose pair list is empty, over a record whose observation span is gone, over an empty block
    // list and over an answer that is no answer at all.
    const zeroRecord = clone(record);
    for (const entry of zeroRecord.resources) {
      if (entry.entryId === 'labelled-sample-e0') entry.transferSize = 0;
    }
    const zeroAnswer = join.join(zeroRecord);
    assertPaneRendering(zeroAnswer, 'the measured-zero answer');
    assert.ok(
      zeroAnswer.blocks.some(
        (row) => row.outcome === COST && row.transferSize === 0,
      ),
      'the measured-zero record answers a cost row stating 0, and the pane is held to it',
    );
    assert.ok(
      paneModule
        .deferPayloadCostPanel(zeroAnswer)
        .lines.includes('transferSize: 0'),
      'the pane renders a measured 0 as the 0 the entry states, with no absence line beside it',
    );

    const noPairRecord = clone(record);
    noPairRecord.pairs = [];
    const noPairAnswer = join.join(noPairRecord);
    assert.equal(
      noPairAnswer.state,
      CANNOT_TELL,
      'a record with no pair answers cannot-tell',
    );
    const noPairPane = assertPaneRendering(
      noPairAnswer,
      'the no-paired-entry answer',
    );
    assert.ok(
      noPairPane.lines.includes('reason: no-paired-entry'),
      'the pane prints the closed reason word the join answered',
    );
    assert.equal(
      noPairPane.lines.some((line) => line.startsWith('limit: ')),
      false,
      'a cannot-tell answer carries no limit word, and the pane writes none',
    );

    const unreadableAnswer = join.join(undefined);
    assert.equal(
      unreadableAnswer.state,
      CANNOT_TELL,
      'no record at all answers cannot-tell',
    );
    const unreadablePane = assertPaneRendering(
      unreadableAnswer,
      'the record-unreadable answer',
    );
    assert.ok(
      unreadablePane.lines.includes('reason: record-unreadable'),
      'the pane prints the record-unreadable word the join answered',
    );

    // A crafted answer the join would never answer, with a value that carries the shape of a
    // no-cost row: the pane still prints only what the answer carries under its own labels.
    const emptyAnswer = {
      state: ANSWERED,
      blocks: [],
      limit: null,
      reason: null,
      observed: null,
    };
    assertPaneRendering(emptyAnswer, 'the empty-blocks answer');

    // A value that is no answer at all and a state word nobody wrote.
    assert.deepEqual(
      paneModule.deferPayloadCostPanel(undefined).lines,
      [`state: ${CANNOT_TELL}`],
      'a value that is no answer renders the cannot-tell state word and no line beside it',
    );
    assert.deepEqual(
      paneModule.deferPayloadCostPanel({ state: 'derived' }).lines,
      ['state: derived'],
      'a state word nobody wrote renders as the word it was given and nothing else',
    );

    // The pane writes nothing into the answer it renders, and renders the same answer twice alike.
    const before = JSON.stringify(answer);
    const once = paneModule.deferPayloadCostPanel(answer).text;
    const twice = paneModule.deferPayloadCostPanel(answer).text;
    assert.equal(
      once,
      twice,
      'the pane renders the same answer twice to the same bytes',
    );
    assert.equal(
      JSON.stringify(answer),
      before,
      'the pane wrote into the answer it was handed',
    );
    t.diagnostic(
      `E15 rendering: the committed answer, a measured zero, a no-paired-entry answer, a record-unreadable answer and an empty-blocks answer each rendered label-joined values only, with no cost beside a cannot-tell reason`,
    );
  });

  it('E15 a sentence, cause, remedy, schematic or unreturned line added to the pane reddens naming the pane and the line', (t) => {
    // Green first, on the real pane: its whole copy is a label table and it reads nothing.
    assertPaneCopy(PANE_TEXT, 'the committed pane');
    assertPaneNoFormatting(PANE_TEXT, 'the committed pane');
    assertPaneNoReads(PANE_TEXT, 'the committed pane');

    const mutants = [
      [
        'a sentence the join did not produce',
        "export const ANSWERED = 'answered';",
        "export const PANE_NOTE = 'the paired entry is the largest resource on the page';\nexport const ANSWERED = 'answered';",
        'the paired entry is the largest resource on the page',
      ],
      [
        'a cause written into the pane',
        "  const reason = writtenString(answer['reason']);",
        "  lines.push(line(LABELS.reason, 'because the block was never loaded'));\n  const reason = writtenString(answer['reason']);",
        'because the block was never loaded',
      ],
      [
        'a remedy written into the pane',
        "  if (row['outcome'] === COST) {",
        "  if (row['outcome'] === COST) {\n    lines.push(line(LABELS.name, 'preload this chunk to shrink the payload'));",
        'preload this chunk to shrink the payload',
      ],
      [
        'a schematic or a suggested file written into the pane',
        "export const LIMIT = 'observation-window-pairing-no-recorded-chunk-identity';",
        "export const SCHEMATIC_FILE = 'src/app/defer-chunk-map.ts';\nexport const LIMIT = 'observation-window-pairing-no-recorded-chunk-identity';",
        'src/app/defer-chunk-map.ts',
      ],
      [
        'a line the join did not produce, under a label the pane does not own',
        '  const lines: string[] = [line(LABELS.state, stateWord)];',
        "  const lines: string[] = [line(LABELS.state, stateWord)];\n  lines.push('hint: preload the paired chunk');",
        'hint: preload the paired chunk',
      ],
    ];
    for (const [defect, anchor, replacement, needle] of mutants) {
      const mutated = replaceOnce(PANE_TEXT, anchor, replacement, defect);
      assert.notEqual(
        mutated,
        PANE_TEXT,
        `${defect}: the mutant must change ${PANE_REL}`,
      );
      reddens(defect, () => assertPaneCopy(mutated, 'the mutant pane'), [
        PANE_REL,
        needle,
      ]);
    }

    // Mutant: a page read added to the pane, which would make the display module a reader.
    const withRead = replaceOnce(
      PANE_TEXT,
      '  const lines: string[] = [line(LABELS.state, stateWord)];',
      '  const lines: string[] = [line(LABELS.state, stateWord)];\n  globalThis.document.title = stateWord;',
      'a page read added to the pane',
    );
    reddens(
      'a page read added to the pane',
      () => assertPaneNoReads(withRead, 'the mutant pane'),
      [PANE_REL, 'reads the document'],
    );
    t.diagnostic(
      `E15 mutants: ${String(mutants.length)} copy mutants and one page-read mutant each reddened naming ${PANE_REL} and the line or token it wrote`,
    );
  });
});

// ------------------------------------------- E16: the enumerating pins moved ----

describe('E16 the enumerating pins moved together in one landing', () => {
  it('E16 PANEL_SURFACES carries 42 names, LOADERS 42 keys, 10 written routes and 52 ordered paths, and the M061 counts and copy record name the new pane', (t) => {
    const pins = panelPinsOf();
    assertPanelPins(pins, 'the committed tree');
    assertCensusRow(M061_TEXT, 'the committed census');

    // The surface sits in the list the factory is handed, beside the surface it follows, and the
    // loader key imports this pane's own module.
    const surfaces = pins.panelSurfaceNames;
    assert.equal(
      surfaces[surfaces.indexOf(SURFACE) - 1],
      'story-gap',
      `the ${SURFACE} surface stands at ${String(surfaces.indexOf(SURFACE))}, where it follows story-gap in the list the factory is handed`,
    );
    const loaderLine = `  '${SURFACE}': () => import('./panel-defer-payload-cost') as never,`;
    assert.equal(
      DEMO_TEXT.split(loaderLine).length - 1,
      1,
      `${DEMO_REL} carries exactly one ${SURFACE} LOADERS key, importing this module, and it carries ${String(DEMO_TEXT.split(loaderLine).length - 1)}`,
    );
    assert.equal(
      ROUTES_TEXT.split(`  '${SURFACE}',\n`).length - 1,
      1,
      `${ROUTES_REL} carries exactly one ${SURFACE} entry of PANEL_SURFACES, and it carries ${String(ROUTES_TEXT.split(`  '${SURFACE}',\n`).length - 1)}`,
    );
    assert.equal(
      ROUTES_TEXT.split("path: '").length - 1,
      WRITTEN_ROUTES_COUNT,
      `the route table writes ${String(ROUTES_TEXT.split("path: '").length - 1)} literal path route(s), where this head writes ${String(WRITTEN_ROUTES_COUNT)} and the ${SURFACE} surface is a PANEL_SURFACES entry`,
    );
    t.diagnostic(
      `E16 counts: ${String(pins.panelSurfaces)} surfaces, ${String(pins.loaderKeys)} loader keys, ${String(pins.writtenRouteLiterals)} written routes, ${String(pins.orderedPaths)} ordered paths, ${String(pins.digestRows)} digest rows, ${String(pins.copyRecord.surfaces)} copy-record surfaces and ${String(pins.copyRecord.sentencesCompared)} sentences, ${String(pins.m061.surfaceRows)} M061 surface rows`,
    );
  });

  it('E16 the M061 census carries one row for the deferred pane and the digest keeps 204 rows with 31 copy-record surfaces and 213 sentences', (t) => {
    const m061 = JSON.parse(M061_TEXT);
    const row = m061.surfaces.find(
      (/** @type {any} */ entry) => entry.id === SURFACE,
    );
    assert.ok(
      row !== undefined,
      `${M061_REL} carries no row for the ${SURFACE} surface`,
    );
    assert.equal(
      row.file,
      PANE_REL,
      `${M061_REL}'s ${SURFACE} row names ${JSON.stringify(row.file)}, where the row is the pane the armed walk read off disk`,
    );
    assert.match(
      String(row.statement),
      /armed copy-record generator/,
      `${M061_REL}'s ${SURFACE} row states it was written by the armed copy-record generator rather than by hand`,
    );
    assert.equal(
      m061.counts.panelSurfacesBefore + 1,
      m061.counts.panelSurfaces,
      `${M061_REL} counts.panelSurfacesBefore reads ${String(m061.counts.panelSurfacesBefore)} beside panelSurfaces ${String(m061.counts.panelSurfaces)}, where this surface adds exactly one entry`,
    );
    assert.equal(
      m061.counts.loaderKeysBefore + 1,
      m061.counts.loaderKeys,
      `${M061_REL} counts.loaderKeysBefore reads ${String(m061.counts.loaderKeysBefore)} beside loaderKeys ${String(m061.counts.loaderKeys)}, where this surface adds exactly one key`,
    );
    assert.equal(
      m061.counts.orderedPathsBefore + 1,
      m061.counts.orderedPaths,
      `${M061_REL} counts.orderedPathsBefore reads ${String(m061.counts.orderedPathsBefore)} beside orderedPaths ${String(m061.counts.orderedPaths)}, where this surface adds exactly one ordered path`,
    );
    assert.equal(
      m061.counts.digestRows,
      JSON.parse(DIGEST_TEXT).entries.length,
      `${M061_REL} counts.digestRows reads ${String(m061.counts.digestRows)}, where the shipped digest carries ${String(JSON.parse(DIGEST_TEXT).entries.length)} rows`,
    );
    const digest = JSON.parse(DIGEST_TEXT);
    assert.deepEqual(
      digest.entries.filter(
        (/** @type {any} */ entry) => entry.surface === SURFACE,
      ),
      [],
      `the copy digest holds a row rendered by the ${SURFACE} pane, where the pane declares no sentence`,
    );
    const copyRecord = JSON.parse(COPY_RECORD_TEXT);
    assert.equal(
      copyRecord.surfaces.some(
        (/** @type {any} */ entry) => entry.file === PANE_REL,
      ),
      false,
      `the copy record measures the ${SURFACE} pane as a sentence-declaring surface, where the pane declares no sentence and its row is the M061 census row`,
    );
    t.diagnostic(
      `E16 census: ${M061_REL} carries ${String(m061.surfaces.length)} surface rows including ${SURFACE} at ${PANE_REL}; the digest stays at ${String(digest.entries.length)} rows and the copy record at ${String(copyRecord.surfaces.length)} surfaces and ${String(copyRecord.counts.declaredSentences)} declared sentence(s)`,
    );
  });

  it('E16 a mutant omitting the route entry, loader key, ordered path, census count or copy row, or adding a second surface or digest row, reddens naming the item it changed', (t) => {
    // Mutant: the route entry omitted from the list the factory is handed.
    const withoutRoute = replaceOnce(
      ROUTES_TEXT,
      `  '${SURFACE}',\n`,
      '',
      'the omitted route entry mutant',
    );
    reddens(
      'a route entry omitted',
      () =>
        assertPanelPins(
          panelPinsOf({ routes: withoutRoute }),
          'the omitted-route mutant',
        ),
      ['PANEL_SURFACES', SURFACE, 'one only'],
    );

    // Mutant: a second surface entry, so one surface would answer at two places in the list.
    const twiceRoute = replaceOnce(
      ROUTES_TEXT,
      `  '${SURFACE}',\n`,
      `  '${SURFACE}',\n  '${SURFACE}',\n`,
      'the second surface mutant',
    );
    reddens(
      'a second surface entry added',
      () =>
        assertPanelPins(
          panelPinsOf({ routes: twiceRoute }),
          'the second-surface mutant',
        ),
      ['PANEL_SURFACES', SURFACE, 'one only'],
    );

    // Mutant: the loader key omitted from the map.
    const withoutLoader = replaceOnce(
      DEMO_TEXT,
      `  '${SURFACE}': () => import('./panel-defer-payload-cost') as never,\n`,
      '',
      'the omitted loader key mutant',
    );
    reddens(
      'a loader key omitted',
      () =>
        assertPanelPins(
          panelPinsOf({ loaders: withoutLoader }),
          'the omitted-loader mutant',
        ),
      ['LOADERS', SURFACE, 'one only'],
    );

    // Mutant: an ordered path omitted, so the table would answer at one path fewer.
    const withoutPath = replaceOnce(
      ROUTES_TEXT,
      "  { path: 'stale-view', component: StaleViewComponent },\n",
      '',
      'the omitted ordered path mutant',
    );
    reddens(
      'an ordered path omitted',
      () =>
        assertPanelPins(
          panelPinsOf({ routes: withoutPath }),
          'the omitted-path mutant',
        ),
      ['path literal', String(WRITTEN_ROUTES_COUNT), SURFACE],
    );

    // Mutant: an M061 count moved, so the census would say yesterday's number.
    const movedCounts = replaceOnce(
      M061_TEXT,
      `    "loaderKeys": ${String(LOADER_KEYS_COUNT)},\n`,
      `    "loaderKeys": ${String(LOADER_KEYS_COUNT - 1)},\n`,
      'the moved census count mutant',
    );
    reddens(
      'an M061 count moved',
      () =>
        assertPanelPins(
          panelPinsOf({ m061: movedCounts }),
          'the moved-count mutant',
        ),
      [M061_REL, 'counts.loaderKeys', SURFACE],
    );

    // Mutant: the pane's census row omitted, so no copy record would name the pane on disk.
    const m061 = JSON.parse(M061_TEXT);
    const withoutRow = JSON.stringify({
      ...m061,
      surfaces: m061.surfaces.filter(
        (/** @type {any} */ row) => row.file !== PANE_REL,
      ),
    });
    assert.notEqual(
      withoutRow,
      M061_TEXT,
      'the omitted-census-row mutant must change the record',
    );
    reddens(
      'the pane’s census row omitted',
      () => assertCensusRow(withoutRow, 'the omitted-row mutant'),
      [M061_REL, PANE_REL, SURFACE],
    );
    reddens(
      'the pane’s census row omitted, counted',
      () =>
        assertPanelPins(
          panelPinsOf({ m061: withoutRow }),
          'the omitted-row mutant',
        ),
      [M061_REL, SURFACE, String(M061_SURFACE_ROWS_COUNT)],
    );

    // Mutant: a second census row for the same file, so one surface would be measured twice.
    const paneRow = m061.surfaces.find(
      (/** @type {any} */ row) => row.file === PANE_REL,
    );
    assert.ok(paneRow, `${M061_REL} carries no surface row for ${PANE_REL}`);
    const doubledRow = JSON.stringify({
      ...m061,
      surfaces: [...m061.surfaces, paneRow],
    });
    assert.notEqual(
      doubledRow,
      M061_TEXT,
      'the second census row mutant must change the record',
    );
    reddens(
      'a second census row for the pane',
      () => assertCensusRow(doubledRow, 'the second-row mutant'),
      [M061_REL, PANE_REL, SURFACE],
    );

    // Mutant: a copy-record surface row omitted from the record the copy suite measures.
    const copyRecord = JSON.parse(COPY_RECORD_TEXT);
    const withoutCopyRow = JSON.stringify({
      ...copyRecord,
      surfaces: copyRecord.surfaces.slice(1),
    });
    assert.notEqual(
      withoutCopyRow,
      COPY_RECORD_TEXT,
      'the omitted copy-record row mutant must change the record',
    );
    reddens(
      'a copy-record row omitted',
      () =>
        assertPanelPins(
          panelPinsOf({ copyRecord: withoutCopyRow }),
          'the omitted-copy-row mutant',
        ),
      [COPY_RECORD_REL, 'copy record', String(COPY_RECORD_SURFACES_COUNT)],
    );

    // Mutant: a second digest row, so the digest would explain a sentence the pane does not write.
    const digest = JSON.parse(DIGEST_TEXT);
    const extraDigest = JSON.stringify({
      ...digest,
      entries: [
        ...digest.entries,
        { ...digest.entries[digest.entries.length - 1], surface: SURFACE },
      ],
    });
    assert.notEqual(
      extraDigest,
      DIGEST_TEXT,
      'the second digest row mutant must change the digest',
    );
    reddens(
      'a second digest row',
      () =>
        assertPanelPins(
          panelPinsOf({ digest: extraDigest }),
          'the second-digest-row mutant',
        ),
      ['copy digest', String(DIGEST_ROWS_COUNT), SURFACE],
    );

    // Mutant: an empty or comment-only search space is refused rather than passed over.
    assert.throws(
      () => readPanelPins({}),
      /\S/,
      'a pin handed no route table or loader map is refused rather than passed over',
    );
    t.diagnostic(
      'E16 mutants: an omitted route entry, a second surface entry, an omitted loader key, an omitted ordered path, a moved census count, an omitted census row, a second census row, an omitted copy-record row and a second digest row each reddened naming the item it changed',
    );
  });
});

// ------------------------------------------------- E17: the fact is the join's ----

describe('E17 the sample fact is the join’s own answer over the recorded record', () => {
  it('E17 the demo sample fact is the shipped join’s own answer over research/raw/m081-defer-payload-record.json, field for field', (t) => {
    const join = joinOf(MODULE_TEXT);
    const record = recorded();
    const expected = join.join(record);
    const fact = sampleFactOf(DEMO_TEXT, 'the committed demo');

    assert.equal(
      record.schema,
      'm081-defer-payload-record/v1',
      `the record the fact is derived from declares ${JSON.stringify(record.schema)}, where the schema is m081-defer-payload-record/v1`,
    );
    assert.equal(
      expected.state,
      ANSWERED,
      `the join over ${RECORD_REL} answers ${JSON.stringify(expected.state)}, where the record carries one paired cost row`,
    );
    assert.deepEqual(
      Object.keys(expected),
      ANSWER_KEYS,
      `the join answers the keys ${JSON.stringify(Object.keys(expected))}`,
    );
    assert.deepEqual(
      Object.keys(fact),
      Object.keys(expected),
      `the sample fact carries the keys ${JSON.stringify(Object.keys(fact))}, where the join's own answer carries ${JSON.stringify(Object.keys(expected))}`,
    );
    assert.deepEqual(
      fact,
      expected,
      `the sample fact in ${DEMO_REL} is not the join's own answer over ${RECORD_REL} field for field`,
    );
    assert.equal(
      fact.blocks.some((row) => row.outcome === COST && row.name !== null),
      true,
      `the sample fact carries the cost row for the labelled sample block with its URL, where the join answered ${JSON.stringify(fact.blocks.map((row) => row.outcome))}`,
    );
    assert.equal(
      fact.blocks.some(
        (row) =>
          row.outcome === CANNOT_TELL && row.reason === 'no-paired-entry',
      ),
      true,
      `the sample fact carries the cannot-tell row for the SSR block with no-paired-entry, where the join answered ${JSON.stringify(fact.blocks.map((row) => row.reason))}`,
    );
    assert.equal(
      fact.limit,
      CONTRACT_LIMIT,
      `the sample fact states the limit ${JSON.stringify(fact.limit)}, where the join states ${JSON.stringify(CONTRACT_LIMIT)}`,
    );
    assert.equal(
      fact.reason,
      null,
      `the sample fact carries reason ${JSON.stringify(fact.reason)}, where an answered answer carries none`,
    );
    t.diagnostic(
      `E17 fact: ${DEMO_REL}'s sample fact is the join's answer over ${RECORD_REL} — state ${String(fact.state)}, ${String(fact.blocks.length)} block rows, limit ${String(fact.limit)} and the observed quote ${JSON.stringify(fact.observed)}`,
    );
  });

  it('E17 a fact inlined from another answer reddens naming the record and the fact it changed', (t) => {
    const join = joinOf(MODULE_TEXT);
    const record = recorded();
    const expected = join.join(record);
    const fact = sampleFactOf(DEMO_TEXT, 'the committed demo');
    assert.deepEqual(
      fact,
      expected,
      'green first: the fact is the join’s answer',
    );

    /**
     * The pin one fact is held to, naming the record it must be derived from and the block or field
     * it changed rather than only as a diff of two objects.
     * @param {Record<string, any>} candidate
     * @param {string} label
     */
    const assertSameAnswer = (candidate, label) => {
      if (JSON.stringify(candidate) === JSON.stringify(expected)) return;
      if (candidate.state !== expected.state) {
        throw new Error(
          `${label}: the sample fact in ${DEMO_REL} reports state ${JSON.stringify(candidate.state)} where the join answered ${JSON.stringify(expected.state)} over ${RECORD_REL}`,
        );
      }
      for (const row of expected.blocks) {
        const recordedRow = (candidate.blocks ?? []).find(
          (/** @type {any} */ entry) => entry.id === row.id,
        );
        if (recordedRow === undefined) {
          throw new Error(
            `${label}: the sample fact in ${DEMO_REL} dropped the block ${JSON.stringify(row.id)} the join answered over ${RECORD_REL}`,
          );
        }
        for (const key of Object.keys(row)) {
          if (JSON.stringify(recordedRow[key]) !== JSON.stringify(row[key])) {
            throw new Error(
              `${label}: the sample fact in ${DEMO_REL} carries ${JSON.stringify(recordedRow[key])} for ${key} on ${JSON.stringify(row.id)} where the join answered ${JSON.stringify(row[key])} over ${RECORD_REL}`,
            );
          }
        }
      }
      throw new Error(
        `${label}: the sample fact in ${DEMO_REL} is not the join's own answer over ${RECORD_REL}`,
      );
    };
    assertSameAnswer(fact, 'the committed fact');

    // Mutant: a fact inlined from another answer — another entry's byte count on the cost row.
    const otherSize = clone(fact);
    for (const row of otherSize.blocks) {
      if (row.outcome === COST) row.transferSize = 300;
    }
    assert.notEqual(
      JSON.stringify(otherSize),
      JSON.stringify(fact),
      'the inlined fact mutant must change the fact',
    );
    reddens(
      'a fact inlined from another answer',
      () => assertSameAnswer(otherSize, 'the inlined fact'),
      [RECORD_REL, 'transferSize', 'labelled-sample-b0'],
    );

    // Mutant: the fact's cannot-tell row given a cost the join did not answer there.
    const inventedCost = clone(fact);
    for (const row of inventedCost.blocks) {
      if (row.outcome === CANNOT_TELL)
        row.name = 'http://localhost:4223/api/items';
    }
    reddens(
      'a cost inlined onto the cannot-tell row',
      () => assertSameAnswer(inventedCost, 'the invented-cost fact'),
      [RECORD_REL, 'name', 'ssr-fixture-b0'],
    );

    // Mutant: the fact dropped from the demo altogether.
    const withoutFact = DEMO_TEXT.replace(
      `FACTS['${SURFACE}'] = `,
      'const OTHER = ',
    );
    assert.notEqual(
      withoutFact,
      DEMO_TEXT,
      'the dropped-fact mutant must change the demo',
    );
    reddens(
      'the sample fact dropped from the demo',
      () => sampleFactOf(withoutFact, 'the dropped-fact demo'),
      [DEMO_REL, SURFACE, RECORD_REL],
    );

    // The pane declares no sentence, the digest keeps its rows and the copy record its counts.
    assertPaneCopy(PANE_TEXT, 'the committed pane');
    assert.equal(
      JSON.parse(DIGEST_TEXT).entries.length,
      DIGEST_ROWS_COUNT,
      `the copy digest carries ${String(JSON.parse(DIGEST_TEXT).entries.length)} rows, where the pane declares no sentence and the digest stays at ${String(DIGEST_ROWS_COUNT)} rows`,
    );
    t.diagnostic(
      `E17 mutants: an inlined transferSize and a cost inlined onto the cannot-tell row each reddened naming ${RECORD_REL} and the block and field they changed; the dropped fact reddened naming ${DEMO_REL}, ${SURFACE} and ${RECORD_REL}`,
    );
  });
});

// ------------------------------------------------------ E18: verbatim values ----

describe('E18 the pane renders every value verbatim', () => {
  it('E18 the pane renders the URL, the amount, the state word and the reason word verbatim with no trimming, rounding, locale grouping, case folding or HTML interpretation', (t) => {
    const join = joinOf(MODULE_TEXT);
    const record = recorded();
    const answer = join.join(record);

    // Green first: the committed answer renders its own URL and its own bytes verbatim.
    const lines = paneModule.deferPayloadCostPanel(answer).lines;
    const costRow = answer.blocks.find((row) => row.outcome === COST);
    assert.ok(
      costRow !== undefined,
      'the committed answer carries one cost row',
    );
    assert.ok(
      lines.includes(`name: ${costRow.name}`),
      `the pane renders the entry's URL ${JSON.stringify(costRow.name)} verbatim, and its lines are ${JSON.stringify(lines)}`,
    );
    assert.ok(
      lines.includes(`transferSize: ${String(costRow.transferSize)}`),
      `the pane renders the entry's transferSize ${String(costRow.transferSize)} verbatim`,
    );

    // A crafted answer whose values would read differently under any of the five formattings: a
    // fractional size, a URL carrying surrounding spaces, an upper-case scheme and an HTML fragment.
    const crafted = {
      state: ANSWERED,
      blocks: [
        {
          id: 'crafted-b0',
          state: 'complete',
          incrementalHydrationState: 'hydrated',
          triggers: ['hydrate on interaction'],
          outcome: COST,
          name: '  HTTP://LocalHost:4223/Api/Items?Title=<b>café</b>  ',
          transferSize: 372.5,
          field: 'transferSize',
          reason: null,
        },
        {
          id: 'crafted-b1',
          state: 'complete',
          incrementalHydrationState: 'hydrated',
          triggers: [],
          outcome: CANNOT_TELL,
          name: null,
          transferSize: null,
          field: null,
          reason: 'missing-or-non-numeric-size',
        },
      ],
      limit: CONTRACT_LIMIT,
      reason: null,
      observed: null,
    };
    const craftedLines = paneModule.deferPayloadCostPanel(crafted).lines;
    assert.ok(
      craftedLines.includes(
        'name:   HTTP://LocalHost:4223/Api/Items?Title=<b>café</b>  ',
      ),
      `the pane trims, case-folds or escapes the entry's URL, and its lines are ${JSON.stringify(craftedLines)}`,
    );
    assert.ok(
      craftedLines.includes('transferSize: 372.5'),
      `the pane rounds or groups the entry's transferSize, and its lines are ${JSON.stringify(craftedLines)}`,
    );
    assert.ok(
      craftedLines.includes('reason: missing-or-non-numeric-size'),
      'the pane renders the closed reason word verbatim',
    );
    assert.ok(
      craftedLines.includes(`limit: ${CONTRACT_LIMIT}`),
      'the pane renders the stated limit word verbatim',
    );
    // The crafted answer is still held to the one rendering rule: labels and carried values only.
    assertPaneRendering(crafted, 'the crafted verbatim answer');

    // The pane's own committed code names no formatting call at all, so no value can be reshaped.
    assertPaneNoFormatting(PANE_TEXT, 'the committed pane');
    t.diagnostic(
      `E18 verbatim: the entry URL, a 372.5 byte reading, a trimmed-looking URL with an HTML fragment and the reason word each rendered as the answer's own characters and digits`,
    );
  });

  it('E18 a mutant formatting, rounding, trimming, case-folding or HTML-escaping a value reddens naming the line and the value it changed', (t) => {
    const cases = [
      [
        'a trimmed value',
        '  return `${label}: ${value}`;',
        '  return `${label}: ${value.trim()}`;',
        'trim',
      ],
      [
        'a rounded value',
        "  if (typeof value === 'number') return String(value);",
        "  if (typeof value === 'number') return String(Math.round(value));",
        'Math.round',
      ],
      [
        'a locale-grouped value',
        "  if (typeof value === 'number') return String(value);",
        "  if (typeof value === 'number') return value.toLocaleString();",
        'toLocaleString',
      ],
      [
        'a case-folded value',
        "  if (typeof value === 'string') return value === '' ? null : value;",
        "  if (typeof value === 'string') return value === '' ? null : value.toLowerCase();",
        'toLowerCase',
      ],
    ];
    for (const [defect, anchor, replacement, needle] of cases) {
      const mutated = replaceOnce(PANE_TEXT, anchor, replacement, defect);
      assert.notEqual(
        mutated,
        PANE_TEXT,
        `${defect}: the mutant must change ${PANE_REL}`,
      );
      reddens(
        defect,
        () => assertPaneNoFormatting(mutated, 'the mutant pane'),
        [PANE_REL, needle],
      );
    }
    // Mutant: an escape applied to a value before it is printed. The scan names the escaping call.
    const escaped = replaceOnce(
      PANE_TEXT,
      '  return `${label}: ${value}`;',
      '  return `${label}: ${encodeURI(value)}`;',
      'an escaped value',
    );
    reddens(
      'an escaped value',
      () => assertPaneNoFormatting(escaped, 'the mutant pane'),
      [PANE_REL, 'encodeURI'],
    );
    t.diagnostic(
      'E18 mutants: a trimmed value, a rounded value, a locale-grouped value, a case-folded value and an escaped value each reddened naming the pane and the call that reshaped it',
    );
  });
});

// ------------------------------------------------------- E19: the budget move ----

describe('E19 the budget constants keep the ceiling the measurement plus its declared move', () => {
  it('E19 the budget constants keep EXPECTED_INITIAL_BUDGET at 520kb/1mb, PRE_MILESTONE_INITIAL_KB at 535.44 and MILESTONE_BUDGET_MOVE naming M082 with its measured share', (t) => {
    const constants = assertBudgetMove(BUDGET_TEXT, 'the committed budget');

    // The reason states a measured byte total, so a move carried without its measurement reddens.
    const move = BUDGET_TEXT.slice(
      BUDGET_TEXT.indexOf('export const MILESTONE_BUDGET_MOVE'),
      BUDGET_TEXT.indexOf('export const MILESTONE_INITIAL_KB'),
    );
    assert.match(
      move,
      /\d[\d,.]*\s*B/,
      `the declared move states no measured byte total, and a budget move is declared with its measurement rather than an adjective`,
    );
    assert.match(
      move,
      /M082/,
      'the declared move names M082, the milestone that buys the bytes it declares',
    );
    assert.match(
      move,
      /eager/,
      'the declared move states its eager file evidence, so the share names what the bytes are',
    );
    assert.match(
      move,
      /611,424 B/,
      'the declared move states its measured byte total 611,424 B, so the ceiling is a measurement plus its declared cost',
    );
    assert.match(
      move,
      /main\.js/,
      'the declared move names the eager file that grew, so the share is evidence rather than an adjective',
    );

    // Mutant: the ceiling raised without a measurement — a wider costKb than the declared share.
    const raised = replaceOnce(
      BUDGET_TEXT,
      `  costKb: ${String(constants.milestoneBudgetMove.costKb)},`,
      `  costKb: ${String(constants.milestoneBudgetMove.costKb + 1)},`,
      'the raised ceiling mutant',
    );
    reddens(
      'a ceiling raised by a whole kB',
      () => assertBudgetMove(raised, 'the raised-ceiling mutant'),
      ['MILESTONE_BUDGET_MOVE', 'M082'],
    );

    // Mutant: the warning ceiling widened, which is how a regression gets hidden.
    const widened = replaceOnce(
      BUDGET_TEXT,
      "  maximumWarning: '520kb',",
      "  maximumWarning: '600kb',",
      'the widened warning mutant',
    );
    reddens(
      'a widened warning ceiling',
      () => assertBudgetMove(widened, 'the widened-warning mutant'),
      ['EXPECTED_INITIAL_BUDGET', '520kb'],
    );

    // Mutant: the pre-milestone baseline edited to fit a later head.
    const editedBaseline = replaceOnce(
      BUDGET_TEXT,
      'export const PRE_MILESTONE_INITIAL_KB = 535.44;',
      'export const PRE_MILESTONE_INITIAL_KB = 545.44;',
      'the edited baseline mutant',
    );
    reddens(
      'an edited pre-milestone baseline',
      () => assertBudgetMove(editedBaseline, 'the edited-baseline mutant'),
      ['PRE_MILESTONE_INITIAL_KB', '535.44'],
    );

    // Mutant: the move still naming the milestone whose ceiling it inherited.
    const staleMilestone = replaceOnce(
      BUDGET_TEXT,
      "  milestone: 'M082',",
      "  milestone: 'M079',",
      'the stale milestone mutant',
    );
    reddens(
      'a stale milestone on the declared move',
      () => assertBudgetMove(staleMilestone, 'the stale-milestone mutant'),
      ['MILESTONE_BUDGET_MOVE', 'M082'],
    );

    // Mutant: a ceiling set independently of its reason — the derived constant pinned at a figure
    // rather than the baseline plus the declared cost.
    const independentCeiling = replaceOnce(
      BUDGET_TEXT,
      'Math.round((PRE_MILESTONE_INITIAL_KB + MILESTONE_BUDGET_MOVE.costKb) * 100) /\n  100;',
      '611.43;',
      'the independent ceiling mutant',
    );
    reddens(
      'a ceiling set independently of its reason',
      () =>
        assertBudgetMove(independentCeiling, 'the independent-ceiling mutant'),
      ['MILESTONE_INITIAL_KB', 'baseline plus the declared move'],
    );
    t.diagnostic(
      `E19 budget: EXPECTED_INITIAL_BUDGET 520kb/1mb, PRE_MILESTONE_INITIAL_KB 535.44 kB, MILESTONE_BUDGET_MOVE naming M082 at ${String(constants.milestoneBudgetMove.costKb)} kB and the derived ceiling ${String(constants.milestoneInitialKb)} kB`,
    );
  });
});

// -------------------------------------------------- E23: the static reading ----

describe('E23 the reading is static committed text with nothing started', () => {
  it('E23 the suite reads committed text synchronously and starts no browser, server, watcher, timer or port', (t) => {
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
    // The three texts the milestone pins stay static: the record and the pane are the committed ones.
    assert.equal(
      recorded().schema,
      'm081-defer-payload-record/v1',
      `${RECORD_REL} is the committed record this suite reads, and it declares its schema`,
    );
    assert.equal(
      JSON.parse(M061_TEXT).schema,
      'm061-surface/v1',
      `${M061_REL} is the committed surface census this suite reads, and it declares its schema`,
    );
    t.diagnostic(
      `E23 static: ${SUITE_REL} names no browser driver, server, watcher, timer port, process spawn or file write; the record, the join, the pane and the census are static committed text read synchronously`,
    );
  });
});

// ----------------------------------------- the gate row and the suite own text ----

describe('the gate row and the suite own text', () => {
  it('the gate suite carries this suite row appended after the previous suite row, and empty or comment-only gate search spaces are refused by name', (t) => {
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
      `gate row: ${GATE_REL} carries ${String(gate.rowCount)} SUITE_DIFF_REASONS rows (${String(gate.literalRows)} literal, ${String(gate.assignedRows)} assigned) with the ${SUITE_REL} row appended after ${PREVIOUS_SUITE_REL}`,
    );
  });

  it('no test title, assertion or annotation of this suite claims a live surface, and every title the suite declares is scanned', (t) => {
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
    for (const [what, parts] of LIVE_CLAIM_NEEDLES) {
      const needle = parts.join('');
      const claimed = titles.filter((title) => title.includes(needle));
      assert.deepEqual(
        claimed,
        [],
        `${SUITE_REL}: the test title(s) ${JSON.stringify(claimed)} claim ${what} (${JSON.stringify(needle)}), where this suite reads committed text only and every refusal here names a file or a value rather than a page`,
      );
    }
    assert.ok(
      maskStringLiterals(READERS_TEXT).trim() !== '',
      `${READERS_REL}: the readers this suite imports carry no code, so the import itself would rest on nothing`,
    );
    t.diagnostic(
      `own text: ${String(titles.length)} test title(s) scanned over ${String(LIVE_CLAIM_NEEDLES.length)} claim needle(s), none claimed; ${READERS_REL} read through maskStringLiterals`,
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
