// M079 T002 — the pure prompt-capability state module and the proof of SC1, including held-out E5.
//
// `src/panel/prompt-capability.ts` is one pure module that turns a handed-in capability
// observation `{ globalPresent, availability, createRejected }` into one word of the closed seven
// states C3 measured — `no-prompt-api`, `prompt-api-unavailable`, `model-downloadable`,
// `model-downloading`, `advertised-but-failing`, `ready` and `capability-unreported` — in that
// order, comparing the availability word as the exact code points the browser answered. It reads
// no DOM, no page global, no navigator, no URL, no clock, no network and no second record, writes
// nothing into its input and answers deep-equal on a second call.
//
// What this suite pins, each with the defect it names:
//
//   E1  one test per state: an absent or non-callable global answers `no-prompt-api`; `unavailable`
//       answers `prompt-api-unavailable`; `downloadable` `model-downloadable`; `downloading`
//       `model-downloading`; `available` with a rejected `create()` `advertised-but-failing`;
//       `available` alone `ready`; anything else `capability-unreported`.
//   E2  the empty and failing observations: an empty string, `unknown` or any other text, a thrown
//       availability answer, a missing, null or non-object observation and a `create()` rejecting
//       with an Error and with a string are each a named state and never `ready`.
//   E3  the exact-code-point comparison: `Available`, ` available`, `available ` and `AVAILABLE`
//       (and their neighbours) are `capability-unreported`, not `available`.
//   E4  precision: one word from the closed seven and no eighth; `ready` is answered for exactly
//       the one available-without-failure observation; the module names no generation, cause or
//       remedy and carries no literal outside the seven states and the four availability words.
//   E5  held-out idempotency: two calls over the same observation answer deep-equal state words,
//       the observation object is untouched (a frozen object is accepted and a write-throwing
//       guard is never touched), the committed text is scanned for DOM, page-global, navigator,
//       URL, clock, network and second-record reads with comments and string literals handled so
//       a quotation is not a read, and the module runs in a throw-on-touch host context proving
//       none of those reads is made.
//   AC3 the purity scan refuses an empty or comment-only search space by name and reddens naming
//       the token an in-memory mutant adds.
//   AC4 the mutants the intent names — a state mapped to another, an unreported or empty answer
//       treated as `ready`, a trimmed or folded availability word, an added global read, a
//       second-record read and a latched first answer — each redden by name against in-memory
//       copies, naming the observation and the state or token it moved.
//
// Every mutation is applied to an in-memory copy loaded from its own data URL, and the last test
// proves both real files byte-identical by sha256: the tree is read and never written.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { stripTypeScriptTypes } from 'node:module';
import { dirname, join } from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';
import { createContext, runInContext } from 'node:vm';

const SELF_PATH = fileURLToPath(import.meta.url);
const ROOT = join(dirname(SELF_PATH), '..');

/** The files this suite reads and holds byte-identical at the end. */
const SELF_REL = 'scripts/prompt-capability.test.mjs';
const MODULE_REL = 'src/panel/prompt-capability.ts';
const REAL_FILES = [SELF_REL, MODULE_REL];

/** The closed seven states, in the order C3 lists them. */
const STATES = [
  'no-prompt-api',
  'prompt-api-unavailable',
  'model-downloadable',
  'model-downloading',
  'advertised-but-failing',
  'ready',
  'capability-unreported',
];

/** The four availability words a browser may answer, in the guide's canonical order. */
const AVAILABILITY_WORDS = [
  'available',
  'downloadable',
  'downloading',
  'unavailable',
];

/** One observation that earns each of the closed seven states, in the same order. */
const STATE_OBSERVATIONS = [
  ['no-prompt-api', { globalPresent: false }],
  [
    'prompt-api-unavailable',
    { globalPresent: true, availability: 'unavailable' },
  ],
  ['model-downloadable', { globalPresent: true, availability: 'downloadable' }],
  ['model-downloading', { globalPresent: true, availability: 'downloading' }],
  [
    'advertised-but-failing',
    { globalPresent: true, availability: 'available', createRejected: true },
  ],
  ['ready', { globalPresent: true, availability: 'available' }],
  ['capability-unreported', { globalPresent: true, availability: 'unknown' }],
];

/** @param {Buffer | string} bytes @returns {string} */
function sha256(bytes) {
  return createHash('sha256').update(bytes).digest('hex');
}

/** @param {any} value @returns {string} */
function label(value) {
  if (value instanceof Error) return `Error(${JSON.stringify(value.message)})`;
  if (typeof value === 'symbol') return value.toString();
  if (typeof value === 'bigint') return `${String(value)}n`;
  if (typeof value === 'function') return 'function';
  const written = JSON.stringify(value);
  return written === undefined ? String(value) : written;
}

/** @param {any} observation @returns {string} */
function observationLabel(observation) {
  if (observation === undefined) return 'undefined';
  try {
    const written = JSON.stringify(observation, (_key, value) =>
      value instanceof Error
        ? `Error: ${value.message}`
        : typeof value === 'symbol'
          ? value.toString()
          : typeof value === 'bigint'
            ? `${String(value)}n`
            : value,
    );
    return written === undefined ? String(observation) : written;
  } catch {
    return String(observation);
  }
}

/**
 * The committed text of one repository path, refused by name when it is missing or empty: a
 * search space that lost a file is an error naming the file and never a pass over nothing.
 * @param {string} rel
 * @returns {string}
 */
function committedText(rel) {
  const full = join(ROOT, ...rel.split('/'));
  assert.ok(
    existsSync(full),
    `${rel} does not exist, so the search space cannot be read around it: a missing file is an error naming the file, never a pass (AC3)`,
  );
  const text = readFileSync(full, 'utf8');
  assert.notEqual(
    text.trim(),
    '',
    `${rel} is empty, so the search space is empty at ${rel}: an empty search space is an error naming the file, never a pass (AC3)`,
  );
  return text;
}

const SELF_SOURCE = committedText(SELF_REL);
const MODULE_SOURCE = committedText(MODULE_REL);

/** Every real file this suite reads, hashed at load so the last test can prove none of them moved. */
const SHA_AT_LOAD = new Map(
  REAL_FILES.map((rel) => [
    rel,
    sha256(readFileSync(join(ROOT, ...rel.split('/')))),
  ]),
);

/** @param {string | Buffer} source @returns {string} */
function dataUrl(source) {
  return `data:text/javascript;base64,${Buffer.from(String(source), 'utf8').toString('base64')}`;
}

/** A value from the vm context carries that context's own prototypes, so it is copied here. */
function plain(value) {
  if (value === undefined) return undefined;
  return JSON.parse(JSON.stringify(value));
}

// ------------------------------------------------------------------ the module ----

/**
 * Evaluates the committed module from its own text under node's type stripping and imports it from
 * a data URL. A mutant is loaded from its own data URL, so the committed file is never written.
 * @param {string} [source]
 */
async function loadModule(source = MODULE_SOURCE) {
  const stripped = stripTypeScriptTypes(source, { mode: 'strip' });
  const loaded = await import(dataUrl(stripped));
  assert.equal(
    typeof loaded.readPromptCapability,
    'function',
    `${MODULE_REL} exports no readPromptCapability under node's type stripping`,
  );
  assert.ok(
    Array.isArray(loaded.PROMPT_CAPABILITY_STATES),
    `${MODULE_REL} exports no PROMPT_CAPABILITY_STATES table under node's type stripping`,
  );
  return loaded;
}

const MODULE = await loadModule();
const read = MODULE.readPromptCapability;

/** One mutation on an in-memory copy, refused when its anchor moved or matched twice. */
function mutate(source, anchor, replacement, what) {
  const parts = source.split(anchor);
  assert.equal(
    parts.length,
    2,
    `${what}: the mutation anchor appears ${String(parts.length - 1)} time(s) in ${MODULE_REL} where exactly one is expected — a mutant that moved nothing proves nothing (AC4)`,
  );
  return parts.join(replacement);
}

// ------------------------------------------------------------------ the pins ----

/** One state reading: the observation answered the state word the contract names for it. */
function pinState(readObservation, observation, expected, what) {
  const answered = readObservation(observation);
  assert.equal(
    answered,
    expected,
    `${what}: the observation ${observationLabel(observation)} answered ${label(answered)} where ${label(expected)} belongs (E1-E4, N11)`,
  );
  assert.ok(
    STATES.includes(answered),
    `${what}: the observation ${observationLabel(observation)} answered ${label(answered)}, which is not one of the closed seven ${label(STATES)} (E4)`,
  );
  return answered;
}

/** A pin that must redden: returns the failure it raises, and reddens when it raises none. */
function reddens(pin, defect) {
  let failure = null;
  try {
    pin();
  } catch (error) {
    failure = error;
  }
  assert.ok(
    failure !== null &&
      failure !== undefined &&
      typeof failure.message === 'string',
    `"${defect}" passed its pin, so the mutation is not caught and the pin proves nothing (AC4)`,
  );
  return failure;
}

/** A pin that must redden naming every needle in its message. */
function reddensNaming(pin, defect, needles) {
  const failure = reddens(pin, defect);
  const missing = needles.filter((needle) => !failure.message.includes(needle));
  assert.deepEqual(
    missing,
    [],
    `"${defect}" reddened, but its message named neither the observation nor what moved — missing ${label(missing)} from ${label(failure.message)}`,
  );
  return failure;
}

/** The independent expectation: the contract's own rules restated, never read from the module. */
function oracleRead(observation) {
  if (
    typeof observation !== 'object' ||
    observation === null ||
    Array.isArray(observation)
  ) {
    return 'capability-unreported';
  }
  const handed = /** @type {Record<string, any>} */ (observation);
  if (handed.globalPresent === false) return 'no-prompt-api';
  if (handed.globalPresent !== true) return 'capability-unreported';
  const answer = handed.availability;
  if (answer === 'unavailable') return 'prompt-api-unavailable';
  if (answer === 'downloadable') return 'model-downloadable';
  if (answer === 'downloading') return 'model-downloading';
  if (answer === 'available') {
    const rejected =
      handed.createRejected !== undefined &&
      handed.createRejected !== null &&
      handed.createRejected !== false;
    return rejected ? 'advertised-but-failing' : 'ready';
  }
  return 'capability-unreported';
}

// ------------------------------------------------------------------ the text scan ----

/**
 * Two same-length readings of one handed text. `code` blanks comments and the whole of every
 * string and template literal (newlines kept), so a declaration can only be found where it is
 * code and a quotation inside a comment or a string literal is a citation rather than a read.
 * `bare` blanks comments only, so the module's own literals stay readable at the offsets `code`
 * names.
 * @param {string} source
 * @returns {{ code: string, bare: string }}
 */
function scanText(source) {
  /** @type {string[]} */
  const code = [];
  /** @type {string[]} */
  const bare = [];
  /**
   * @param {string} ch
   * @param {boolean} keepCode
   * @param {boolean} keepBare
   */
  const push = (ch, keepCode, keepBare) => {
    const blank = ch === '\n' ? '\n' : ' ';
    code.push(keepCode ? ch : blank);
    bare.push(keepBare ? ch : blank);
  };
  let i = 0;
  const n = source.length;
  while (i < n) {
    const ch = source[i];
    const next = source[i + 1];
    if (ch === '/' && next === '/') {
      while (i < n && source[i] !== '\n') {
        push(source[i], false, false);
        i += 1;
      }
      continue;
    }
    if (ch === '/' && next === '*') {
      push('/', false, false);
      push('*', false, false);
      i += 2;
      while (i < n && !(source[i] === '*' && source[i + 1] === '/')) {
        push(source[i], false, false);
        i += 1;
      }
      if (i < n) {
        push('*', false, false);
        push('/', false, false);
        i += 2;
      }
      continue;
    }
    if (ch === "'" || ch === '"' || ch === '`') {
      const quote = ch;
      push(ch, false, true);
      i += 1;
      while (i < n) {
        const c = source[i];
        if (c === '\\') {
          push(c, false, true);
          if (i + 1 < n) {
            push(source[i + 1], false, true);
            i += 2;
          } else {
            i += 1;
          }
          continue;
        }
        if (c === quote) {
          push(c, false, true);
          i += 1;
          break;
        }
        push(c, false, true);
        i += 1;
      }
      continue;
    }
    push(ch, true, true);
    i += 1;
  }
  return { code: code.join(''), bare: bare.join('') };
}

/**
 * Every string or template literal in a text whose comments were already blanked.
 * @param {string} text
 * @returns {string[]}
 */
function stringLiteralsOf(text) {
  /** @type {string[]} */
  const literals = [];
  let index = 0;
  while (index < text.length) {
    const character = text[index];
    if (character !== "'" && character !== '"' && character !== '`') {
      index += 1;
      continue;
    }
    const quote = character;
    let value = '';
    index += 1;
    while (index < text.length) {
      const current = text[index];
      if (current === '\\') {
        value += text[index + 1] ?? '';
        index += 2;
        continue;
      }
      if (current === quote) {
        index += 1;
        break;
      }
      value += current;
      index += 1;
    }
    literals.push(value);
  }
  return literals;
}

/**
 * The tokens the pure module may never name in code: DOM access, a page global, the navigator, a
 * URL, a clock, a network call, a module dependency or a second record.
 */
const MODULE_PURITY_RULES = [
  {
    kind: 'DOM access',
    pattern:
      /\bdocument\b|\b(querySelector|querySelectorAll|getElementById|createElement|getElementsBy[A-Za-z]+|textContent|innerText|innerHTML|addEventListener|dispatchEvent)\b/,
  },
  {
    kind: 'page-global read',
    pattern:
      /\b(window|navigator|self|top|parent|frames|location|history|localStorage|sessionStorage|chrome)\b/,
  },
  {
    kind: 'host-object read',
    pattern:
      /\b(globalThis|global|process|console|require|eval)\b|\bnew\s+Function\b/,
  },
  { kind: 'module dependency', pattern: /\bimport\b/ },
  {
    kind: 'URL read',
    pattern: /https?:\/\/|\bURL\b|\bURLSearchParams\b|__STORYBOOK_[A-Z0-9_]+/,
  },
  {
    kind: 'clock read',
    pattern: /\b(Date|performance|setTimeout|setInterval|hrtime)\b/,
  },
  {
    kind: 'network call',
    pattern: /\bfetch\s*\(|\bXMLHttpRequest\b|\bsendBeacon\b|\bWebSocket\b/,
  },
  {
    kind: 'second-record read',
    pattern:
      /\b(readFile|readFileSync|writeFile|writeFileSync|openSync|existsSync)\b|research\/raw\/[A-Za-z0-9._/-]+|\b[A-Za-z0-9_-]+\.json\b/,
  },
];

/**
 * The purity scan: over the file texts it is handed and those texts only, every finding names the
 * file, the kind of token and the token found. An empty, missing or comment-only search space is
 * an error naming the file, never a pass over nothing.
 * @param {Array<{ path?: string, source?: unknown }>} entries
 * @param {Array<{ kind: string, pattern: RegExp }>} [rules]
 * @returns {{ examined: string[], findings: Array<{ path: string, kind: string, found: string }> }}
 */
function scanPurity(entries, rules = MODULE_PURITY_RULES) {
  if (!Array.isArray(entries) || entries.length === 0) {
    throw new Error(
      'the purity scan was handed no file to examine: an empty search space is refused by name, never a pass over nothing (AC3)',
    );
  }
  /** @type {Array<{ path: string, kind: string, found: string }>} */
  const findings = [];
  const examined = [];
  const seen = new Set();
  for (const entry of entries) {
    const path = entry?.path;
    if (typeof path !== 'string' || path === '') {
      throw new Error(
        'the purity scan was handed an entry with no path: a search space that cannot be named file by file is refused by name (AC3)',
      );
    }
    examined.push(path);
    if (typeof entry.source !== 'string') {
      throw new Error(
        `${path} was not read: the search space is missing ${path}, and a missing search space is refused by name (AC3)`,
      );
    }
    if (entry.source.trim() === '') {
      throw new Error(
        `${path} is empty: an empty search space is refused by name rather than passing over nothing (AC3)`,
      );
    }
    const scanned = scanText(entry.source);
    if (scanned.code.trim() === '') {
      throw new Error(
        `${path} carries no code once its comments are stripped: an empty or comment-only search space is refused by name rather than passing over nothing (AC3)`,
      );
    }
    for (const rule of rules) {
      const flags = rule.pattern.flags.includes('g')
        ? rule.pattern.flags
        : `${rule.pattern.flags}g`;
      const pattern = new RegExp(rule.pattern.source, flags);
      let match = pattern.exec(scanned.code);
      while (match !== null) {
        const key = `${path}|${rule.kind}|${match[0]}`;
        if (!seen.has(key)) {
          seen.add(key);
          findings.push({ path, kind: rule.kind, found: match[0] });
        }
        if (match[0] === '') pattern.lastIndex += 1;
        if (pattern.lastIndex > scanned.code.length) break;
        match = pattern.exec(scanned.code);
      }
    }
  }
  return { examined, findings };
}

/** One finding, written with what was found, the file it was found in and the scan's refusal. */
function purityFindingMessage(finding) {
  return (
    `${finding.path} names ${finding.kind} ${JSON.stringify(finding.found)} — ` +
    'the purity scan refuses the module any DOM access, page-global read, navigator, URL, clock, network call or second-record read (AC3, E5)'
  );
}

/** The scan's pin: the search space is exactly the expected files and nothing was found. */
function pinPurityClean(report, expectedPaths, what) {
  assert.deepEqual(
    [...report.examined].sort(),
    [...expectedPaths].sort(),
    `${what}: the scan examined ${JSON.stringify(report.examined)} where the search space is the file(s) ${JSON.stringify(expectedPaths)}: an empty or short search space is an error naming the file, never a pass (AC3)`,
  );
  if (report.findings.length > 0) {
    assert.fail(report.findings.map(purityFindingMessage).join('\n'));
  }
}

// ------------------------------------------------------------------ the throw-on-touch host ----

/** The host globals the module must never reach for. */
const HOST_GLOBALS = [
  'navigator',
  'window',
  'document',
  'self',
  'top',
  'parent',
  'frames',
  'location',
  'history',
  'localStorage',
  'sessionStorage',
  'chrome',
  'performance',
  'Date',
  'setTimeout',
  'setInterval',
  'fetch',
  'XMLHttpRequest',
  'sendBeacon',
  'WebSocket',
  'console',
  'process',
  'require',
  'URL',
  'URLSearchParams',
  'readFileSync',
  'readFile',
  'writeFileSync',
  'LanguageModel',
  '__STORYBOOK_PREVIEW__',
];

/** A global that throws when it is read, written, tested, called or constructed, naming itself. */
function tripwire(name) {
  const reached = () => {
    throw new Error('the module reached for ' + name);
  };
  return new Proxy(function tripwire() {}, {
    get: reached,
    set: reached,
    has: reached,
    apply: reached,
    construct: reached,
  });
}

/** An armed-traps context, for the assertions that prove each guard is live. */
function armedContext() {
  /** @type {Record<string, unknown>} */
  const sandbox = {};
  for (const name of HOST_GLOBALS) sandbox[name] = tripwire(name);
  return createContext(sandbox);
}

/**
 * The stripped module rewritten as a plain script: its two exports are wired to a script-level
 * `__exports` object so it can be evaluated inside a `node:vm` context whose host globals are
 * throw-on-touch traps.
 * @param {string} source
 * @returns {string}
 */
function moduleScript(source) {
  const stripped = stripTypeScriptTypes(source, { mode: 'strip' });
  const rewired = stripped
    .replace(/\bexport\s+const\s+/g, 'const ')
    .replace(/\bexport\s+function\s+/g, 'function ');
  return `${rewired}\nvar __exports = { PROMPT_CAPABILITY_STATES: PROMPT_CAPABILITY_STATES, readPromptCapability: readPromptCapability };\n`;
}

/**
 * Runs the module *inside* a context where every one of `HOST_GLOBALS` is a trap, and returns the
 * state word it produced for the observation handed in.
 * @param {string} source
 * @param {unknown} observation
 * @returns {string}
 */
function guardedRead(source, observation) {
  const sandbox = { __observation: observation };
  for (const name of HOST_GLOBALS) sandbox[name] = tripwire(name);
  const context = createContext(sandbox);
  runInContext(moduleScript(source), context);
  return plain(
    runInContext('__exports.readPromptCapability(__observation)', context),
  );
}

// ------------------------------------------------------------------ the interface ----

describe('the interface and the closed seven', () => {
  it('exports PROMPT_CAPABILITY_STATES as the closed seven in the order C3 lists them and one readPromptCapability(observation)', () => {
    assert.deepEqual(
      [...MODULE.PROMPT_CAPABILITY_STATES],
      STATES,
      `${MODULE_REL} exports PROMPT_CAPABILITY_STATES as ${label([...MODULE.PROMPT_CAPABILITY_STATES])} where the closed seven in C3's order are ${label(STATES)} (Q2, E4)`,
    );
    assert.equal(
      MODULE.PROMPT_CAPABILITY_STATES.length,
      7,
      'the closed set is the seven states and no eighth (E4)',
    );
    assert.equal(
      new Set(MODULE.PROMPT_CAPABILITY_STATES).size,
      7,
      'no state word is listed twice (E4)',
    );
    assert.equal(
      typeof read,
      'function',
      `${MODULE_REL} exports readPromptCapability`,
    );
    assert.equal(
      read.length,
      1,
      'readPromptCapability takes the one handed-in observation and nothing else (E5)',
    );
    const scanned = scanText(MODULE_SOURCE);
    assert.match(
      scanned.bare,
      /export\s+type\s+PromptCapabilityState\s*=/,
      `${MODULE_REL} declares the exported type PromptCapabilityState`,
    );
    const signature = /function\s+readPromptCapability\s*\(\s*(\w+)/.exec(
      scanned.code,
    );
    assert.ok(
      signature !== null,
      `${MODULE_REL} declares readPromptCapability as a named function in code`,
    );
    assert.equal(
      signature[1],
      'observation',
      `readPromptCapability takes the observation it is handed (${label(signature[1])})`,
    );
    assert.deepEqual(
      Object.keys(MODULE).sort(),
      ['PROMPT_CAPABILITY_STATES', 'readPromptCapability'],
      `${MODULE_REL} carries no runtime export beyond the closed state table and the one reader function`,
    );
  });

  it('E4: the module can answer only the closed seven words, reads only the four availability words, and names no generation, cause or remedy', () => {
    const { bare } = scanText(MODULE_SOURCE);
    const literals = stringLiteralsOf(bare);
    assert.ok(
      literals.length > 0,
      'the literal scan must find the module own string literals, or it reads nothing (E4)',
    );
    // The only other literal the reader may carry is the `typeof` tag it compares against, and the
    // reader answers from the closed seven rather than with it.
    const TYPEOF_TAGS = ['object'];
    const allowed = new Set([...STATES, ...AVAILABILITY_WORDS, ...TYPEOF_TAGS]);
    const outside = [...new Set(literals)]
      .filter((literal) => !allowed.has(literal))
      .sort();
    assert.deepEqual(
      outside,
      [],
      `${MODULE_REL} carries string literal(s) outside the closed seven states, the four availability words and the one typeof tag: ${label(outside)} — the module answers only the state it observed and never a guessed cause, a generation the API does not report or a remedy word (E4, N11)`,
    );
    for (const tag of TYPEOF_TAGS) {
      const uses = bare.split(`'${tag}'`).length - 1;
      assert.equal(
        uses,
        1,
        `${MODULE_REL} names the typeof tag ${label(tag)} ${String(uses)} time(s) where exactly one typeof guard is expected (E4)`,
      );
    }
    for (const word of STATES) {
      assert.ok(
        literals.includes(word),
        `the closed state word ${label(word)} is not one the module can answer with; its literals are ${label([...new Set(literals)].sort())} (E4)`,
      );
    }
    for (const word of AVAILABILITY_WORDS) {
      assert.ok(
        literals.includes(word),
        `the browser availability word ${label(word)} is not one the module compares against; its literals are ${label([...new Set(literals)].sort())} (E3, E4)`,
      );
    }
    assert.equal(
      literals.includes('older generation'),
      false,
      '`older generation` is not a state: the availability answer reports no generation (C3, E4)',
    );
  });

  it('E4: every observation answers one word of the closed seven and no eighth, and ready is earned by exactly the one available-without-failure observation', () => {
    const globalGrid = [true, false, undefined, null, 1, 'true'];
    const answerGrid = [
      'available',
      'downloadable',
      'downloading',
      'unavailable',
      '',
      'unknown',
      'Available',
      'available ',
      undefined,
      null,
      7,
      true,
    ];
    const failureGrid = [
      undefined,
      false,
      null,
      true,
      'create rejected',
      new Error('create rejected'),
    ];
    let checked = 0;
    for (const globalPresent of globalGrid) {
      for (const availability of answerGrid) {
        for (const createRejected of failureGrid) {
          const observation = { globalPresent, availability, createRejected };
          const answered = read(observation);
          assert.ok(
            STATES.includes(answered),
            `the observation ${observationLabel(observation)} answered ${label(answered)}, which is not one of the closed seven ${label(STATES)} (E4)`,
          );
          assert.equal(
            answered,
            oracleRead(observation),
            `the observation ${observationLabel(observation)} answered ${label(answered)} where the contract names ${label(oracleRead(observation))} (E1-E4)`,
          );
          const earnsReady =
            observation.globalPresent === true &&
            observation.availability === 'available' &&
            (createRejected === undefined ||
              createRejected === null ||
              createRejected === false);
          assert.equal(
            answered === 'ready',
            earnsReady,
            `the observation ${observationLabel(observation)} answered ${label(answered)}: ready is answered for exactly the one available-without-failure observation and never from an absent global or an unreported answer (E2, E4, N11)`,
          );
          checked += 1;
        }
      }
    }
    assert.ok(
      checked > 0,
      'the exhaustive grid must examine observations, or it proves nothing (E4)',
    );
  });
});

// ------------------------------------------------------------------ E1: one test per state ----

describe('E1: one test per state at its boundary', () => {
  it('E1: no-prompt-api — the panel-local Prompt API is absent or carries no callable availability and create', () => {
    for (const observation of [
      { globalPresent: false },
      { globalPresent: false, availability: 'available' },
      {
        globalPresent: false,
        availability: 'unavailable',
        createRejected: true,
      },
    ]) {
      pinState(
        read,
        observation,
        'no-prompt-api',
        'the no-prompt-api boundary',
      );
    }
  });

  it('E1: prompt-api-unavailable — availability() answered unavailable', () => {
    for (const observation of [
      { globalPresent: true, availability: 'unavailable' },
      {
        globalPresent: true,
        availability: 'unavailable',
        createRejected: true,
      },
      {
        globalPresent: true,
        availability: 'unavailable',
        createRejected: false,
      },
    ]) {
      pinState(
        read,
        observation,
        'prompt-api-unavailable',
        'the prompt-api-unavailable boundary',
      );
    }
  });

  it('E1: model-downloadable — availability() answered downloadable', () => {
    for (const observation of [
      { globalPresent: true, availability: 'downloadable' },
      {
        globalPresent: true,
        availability: 'downloadable',
        createRejected: true,
      },
    ]) {
      pinState(
        read,
        observation,
        'model-downloadable',
        'the model-downloadable boundary',
      );
    }
  });

  it('E1: model-downloading — availability() answered downloading', () => {
    for (const observation of [
      { globalPresent: true, availability: 'downloading' },
      {
        globalPresent: true,
        availability: 'downloading',
        createRejected: true,
      },
    ]) {
      pinState(
        read,
        observation,
        'model-downloading',
        'the model-downloading boundary',
      );
    }
  });

  it('E1: advertised-but-failing — availability() answered available and create() rejected', () => {
    for (const observation of [
      { globalPresent: true, availability: 'available', createRejected: true },
      {
        globalPresent: true,
        availability: 'available',
        createRejected: new Error('create rejected'),
      },
      {
        globalPresent: true,
        availability: 'available',
        createRejected: 'create rejected',
      },
    ]) {
      pinState(
        read,
        observation,
        'advertised-but-failing',
        'the advertised-but-failing boundary',
      );
    }
  });

  it('E1: ready — availability() answered available and no failure was observed', () => {
    for (const observation of [
      { globalPresent: true, availability: 'available' },
      { globalPresent: true, availability: 'available', createRejected: false },
      { globalPresent: true, availability: 'available', createRejected: null },
      {
        globalPresent: true,
        availability: 'available',
        createRejected: undefined,
      },
    ]) {
      pinState(read, observation, 'ready', 'the ready boundary');
    }
  });

  it('E1: capability-unreported — availability() answered a word outside the closed four or threw', () => {
    for (const observation of [
      { globalPresent: true, availability: 'unknown' },
      { globalPresent: true, availability: 'whenever' },
      { globalPresent: true, availability: 'error' },
      { globalPresent: true, availability: 'no LanguageModel' },
      { globalPresent: true, availability: new Error('availability threw') },
    ]) {
      pinState(
        read,
        observation,
        'capability-unreported',
        'the capability-unreported boundary',
      );
    }
  });
});

// ------------------------------------------------------------------ E2: the empty and failing ----

describe('E2: the empty and failing observations', () => {
  it('E2: an empty string, unknown and any other text answer capability-unreported and never ready', () => {
    for (const availability of [
      '',
      ' ',
      '   ',
      'unknown',
      'whenever',
      'error',
      'no LanguageModel',
      'ready',
      'prompt-api-unavailable',
      'unavailable-unavailable',
    ]) {
      const observation = { globalPresent: true, availability };
      const answered = pinState(
        read,
        observation,
        'capability-unreported',
        'the empty and unreported answers',
      );
      assert.notEqual(
        answered,
        'ready',
        `the observation ${observationLabel(observation)} answered ${label(answered)}: an empty or unreported answer is never ready (E2, N11)`,
      );
    }
  });

  it('E2: a thrown availability answer, a rejecting create() with an Error and with a string, and a missing or null observation are named states and never ready', () => {
    const table = [
      [
        'a thrown availability answer (no string handed in)',
        { globalPresent: true, availability: undefined },
        'capability-unreported',
      ],
      [
        'an availability answer that is an Error',
        { globalPresent: true, availability: new Error('availability threw') },
        'capability-unreported',
      ],
      [
        'an availability answer that is a number',
        { globalPresent: true, availability: 42 },
        'capability-unreported',
      ],
      ['a missing observation', undefined, 'capability-unreported'],
      ['a null observation', null, 'capability-unreported'],
      ['a non-object observation', 'available', 'capability-unreported'],
      ['an array observation', ['available'], 'capability-unreported'],
      [
        'an observation with no globalPresent',
        { availability: 'available' },
        'capability-unreported',
      ],
      [
        'a globalPresent that is the string true',
        { globalPresent: 'true', availability: 'available' },
        'capability-unreported',
      ],
      [
        'a globalPresent that is 1',
        { globalPresent: 1, availability: 'available' },
        'capability-unreported',
      ],
      [
        'a globalPresent that is null',
        { globalPresent: null, availability: 'available' },
        'capability-unreported',
      ],
      [
        'create() rejecting with an Error',
        {
          globalPresent: true,
          availability: 'available',
          createRejected: new Error('create rejected'),
        },
        'advertised-but-failing',
      ],
      [
        'create() rejecting with a string',
        {
          globalPresent: true,
          availability: 'available',
          createRejected: 'create rejected',
        },
        'advertised-but-failing',
      ],
    ];
    for (const [what, observation, expected] of table) {
      const answered = pinState(read, observation, expected, `E2 ${what}`);
      assert.notEqual(
        answered,
        'ready',
        `E2 ${what}: the observation ${observationLabel(observation)} answered ${label(answered)} and must never be ready (E2, N11)`,
      );
    }
  });
});

// ------------------------------------------------------------------ E3: exact code points ----

describe('E3: the availability word is compared as exact code points', () => {
  it('E3: Available, " available", "available " and AVAILABLE are capability-unreported, not available', () => {
    const nearMisses = [
      'Available',
      ' available',
      'available ',
      'AVAILABLE',
      'aVailable',
      'available\t',
      '\tavailable',
      'available\n',
      'available\u00a0',
      '\u00a0available',
      ' available ',
      'Downloadable',
      'Downloading',
      'DOWNLOADING',
      'Unavailable',
      ' unavailable',
      'unavailable ',
      'UNAVAILABLE',
      'avail\u0061ble\u0301',
    ];
    for (const availability of nearMisses) {
      const observation = { globalPresent: true, availability };
      pinState(
        read,
        observation,
        'capability-unreported',
        'the exact-code-point comparison',
      );
    }
  });

  it('E3: the four exact lower-case words are the only availability answers that map to a state', () => {
    const exact = [
      ['unavailable', 'prompt-api-unavailable'],
      ['downloadable', 'model-downloadable'],
      ['downloading', 'model-downloading'],
      ['available', 'ready'],
    ];
    for (const [availability, expected] of exact) {
      pinState(
        read,
        { globalPresent: true, availability },
        expected,
        'the exact availability word',
      );
    }
  });
});

// ------------------------------------------------------------------ AC3: the purity scan ----

describe('the purity scan over the committed text (AC3)', () => {
  it('AC3: the committed module text passes the purity scan with comments and string literals handled so a quotation is not a read', () => {
    const report = scanPurity([{ path: MODULE_REL, source: MODULE_SOURCE }]);
    pinPurityClean(report, [MODULE_REL], 'the committed module');
    assert.deepEqual(
      report.findings,
      [],
      `${MODULE_REL} names a forbidden token: ${label(report.findings)}`,
    );
  });

  it('AC3: a module with an added global, page-global, URL, clock, network or second-record token reddens naming the token it added', () => {
    const anchor =
      '  const handed = observation as PromptCapabilityObservation;';
    const additions = [
      [
        'a global read',
        'const probe = globalThis.LanguageModel;',
        ['globalThis'],
      ],
      ['a page-element read', 'const probe = document.body;', ['document']],
      ['a navigator read', 'const probe = navigator.userAgent;', ['navigator']],
      [
        'a URL read',
        "const probe = new URL('https://example.invalid');",
        ['URL'],
      ],
      ['a clock read', 'const probe = Date.now();', ['Date']],
      [
        'a network call',
        "const probe = fetch('https://example.invalid');",
        ['fetch'],
      ],
      [
        'a second-record read',
        "const probe = readFileSync('research/raw/m079-capability-guidance-inputs.json', 'utf8');",
        ['readFileSync'],
      ],
    ];
    for (const [what, statement, tokens] of additions) {
      const mutated = mutate(
        MODULE_SOURCE,
        anchor,
        `${anchor}\n  ${statement}`,
        what,
      );
      const failure = reddensNaming(
        () =>
          pinPurityClean(
            scanPurity([{ path: MODULE_REL, source: mutated }]),
            [MODULE_REL],
            what,
          ),
        what,
        tokens,
      );
      assert.ok(
        failure.message.includes(MODULE_REL),
        `${what}: the refusal must name the file it was found in, and it produced ${label(failure.message)}`,
      );
    }
  });

  it('AC3: a quotation inside a comment or a string literal is a citation and not a read', () => {
    const anchor =
      '  const handed = observation as PromptCapabilityObservation;';
    const quoted = mutate(
      MODULE_SOURCE,
      anchor,
      `  // document.body navigator.userAgent globalThis.fetch Date.now readFileSync\n${anchor}\n  const note = 'document navigator userAgent fetch( Date.now() readFileSync research/raw/x.json';`,
      'a quotation in a comment and a string literal',
    );
    const report = scanPurity([{ path: MODULE_REL, source: quoted }]);
    pinPurityClean(
      report,
      [MODULE_REL],
      'a quotation in a comment and a string literal',
    );
  });

  it('AC3: an empty, missing or comment-only search space is refused by name rather than passing over nothing', () => {
    for (const [what, source] of [
      ['an empty text', ''],
      ['a whitespace-only text', '   \n  '],
      [
        'a comment-only text',
        '// nothing here\n/* and nothing here either */\n',
      ],
    ]) {
      const failure = reddensNaming(
        () => scanPurity([{ path: MODULE_REL, source }]),
        what,
        [MODULE_REL],
      );
      assert.match(
        failure.message,
        /empty|comment-only/,
        `${what}: the refusal must name the emptiness, and it produced ${label(failure.message)}`,
      );
    }
    const noFiles = reddens(() => scanPurity([]), 'no file handed to the scan');
    assert.match(
      noFiles.message,
      /no file|empty search space/,
      `an empty search space must be refused by name: ${label(noFiles.message)}`,
    );
    const noPath = reddens(
      () => scanPurity([{ source: 'var a = 1;' }]),
      'an entry with no path',
    );
    assert.match(
      noPath.message,
      /no path/,
      `an entry without a path must be refused by name: ${label(noPath.message)}`,
    );
    const noSource = reddensNaming(
      () => scanPurity([{ path: MODULE_REL }]),
      'an entry with no source',
      [MODULE_REL],
    );
    assert.match(
      noSource.message,
      /was not read|missing/,
      `an entry with no source must be refused by name: ${label(noSource.message)}`,
    );
    const missingFile = reddensNaming(
      () => committedText('src/panel/no-such-prompt-capability.ts'),
      'a missing file',
      ['src/panel/no-such-prompt-capability.ts'],
    );
    assert.match(
      missingFile.message,
      /does not exist/,
      `a missing file must be refused by name: ${label(missingFile.message)}`,
    );
  });
});

// ------------------------------------------------------------------ E5: held-out idempotency ----

describe('E5: the held-out idempotency edge', () => {
  it('E5: readPromptCapability called twice over the same observation answers deep-equal state words, the observation object is untouched (a frozen object is accepted), and its committed text scanned for DOM, page-global, navigator, URL, clock, network and second-record reads is clean with a throw-on-touch host context proving none of those reads is made', () => {
    for (const [expected, observation] of STATE_OBSERVATIONS) {
      const first = read(observation);
      const second = read(observation);
      assert.equal(
        first,
        expected,
        `E5: the observation ${observationLabel(observation)} answered ${label(first)} where ${label(expected)} belongs`,
      );
      assert.deepEqual(
        second,
        first,
        `E5: two calls over the same observation ${observationLabel(observation)} answered ${label(second)} and ${label(first)} where deep-equal state words belong`,
      );
    }

    for (const [expected, observation] of STATE_OBSERVATIONS) {
      const frozen = Object.freeze({ ...observation });
      const before = JSON.stringify(frozen);
      const keysBefore = Object.keys(frozen);
      const first = read(frozen);
      const second = read(frozen);
      assert.equal(
        first,
        expected,
        `E5: the frozen observation ${observationLabel(frozen)} answered ${label(first)} where ${label(expected)} belongs`,
      );
      assert.deepEqual(
        second,
        first,
        `E5: two calls over the frozen observation answered ${label(second)} and ${label(first)} where deep-equal state words belong`,
      );
      assert.equal(
        JSON.stringify(frozen),
        before,
        `E5: ${MODULE_REL} moved the frozen observation ${observationLabel(observation)} it was handed`,
      );
      assert.deepEqual(
        Object.keys(frozen),
        keysBefore,
        `E5: ${MODULE_REL} added or removed a key on the frozen observation ${observationLabel(observation)}`,
      );
    }

    /** @type {string[]} */
    const writes = [];
    const guardedObservation = new Proxy(
      { globalPresent: true, availability: 'downloading' },
      {
        set(_target, property) {
          writes.push(`set ${String(property)}`);
          throw new Error(
            `the module wrote ${String(property)} into its observation`,
          );
        },
        defineProperty(_target, property) {
          writes.push(`defineProperty ${String(property)}`);
          throw new Error(
            `the module defined ${String(property)} on its observation`,
          );
        },
        deleteProperty(_target, property) {
          writes.push(`deleteProperty ${String(property)}`);
          throw new Error(
            `the module deleted ${String(property)} from its observation`,
          );
        },
      },
    );
    assert.equal(
      read(guardedObservation),
      'model-downloading',
      `E5: ${MODULE_REL} answered ${label(read(guardedObservation))} for a write-throwing observation where model-downloading belongs`,
    );
    assert.deepEqual(
      writes,
      [],
      `E5: ${MODULE_REL} wrote into the observation object it was handed: ${label(writes)}`,
    );

    for (const [expected, observation] of STATE_OBSERVATIONS) {
      const first = guardedRead(MODULE_SOURCE, observation);
      const second = guardedRead(MODULE_SOURCE, observation);
      const bare = read(observation);
      assert.equal(
        bare,
        expected,
        `E5: the bare realm answered ${label(bare)} for ${observationLabel(observation)} where ${label(expected)} belongs`,
      );
      assert.equal(
        first,
        bare,
        `E5: the throw-on-touch host context answered ${label(first)} for ${observationLabel(observation)} where the bare realm answered ${label(bare)}: nothing the traps hide was read`,
      );
      assert.deepEqual(
        second,
        first,
        `E5: two throw-on-touch host contexts answered ${observationLabel(observation)} identically: ${label(second)} and ${label(first)}`,
      );
    }
    for (const [expected, observation] of STATE_OBSERVATIONS) {
      assert.equal(
        guardedRead(MODULE_SOURCE, Object.freeze({ ...observation })),
        expected,
        `E5: the throw-on-touch host context accepted the frozen observation ${observationLabel(observation)} and answered ${label(expected)}`,
      );
    }

    const report = scanPurity([{ path: MODULE_REL, source: MODULE_SOURCE }]);
    pinPurityClean(report, [MODULE_REL], 'the committed module');
  });

  it('E5: the throw-on-touch host context refuses every host token and answers identically to the bare realm', () => {
    const armed = armedContext();
    for (const name of [
      'document',
      'window',
      'navigator',
      'fetch',
      'Date',
      'URL',
      'readFileSync',
      'LanguageModel',
      'chrome',
      'localStorage',
    ]) {
      assert.throws(
        () => runInContext(`${name}.toString()`, armed),
        new RegExp('reached for ' + name),
        `the ${name} trap must bite, or the guard is decoration (E5)`,
      );
    }
    const observations = [
      ...STATE_OBSERVATIONS,
      ['capability-unreported', { globalPresent: true, availability: '' }],
      [
        'capability-unreported',
        { globalPresent: true, availability: 'unknown' },
      ],
      ['capability-unreported', null],
      ['capability-unreported', undefined],
    ];
    for (const [expected, observation] of observations) {
      const trapped = guardedRead(MODULE_SOURCE, observation);
      const bare = oracleRead(observation);
      assert.equal(
        trapped,
        bare,
        `E5: the trapped context answered ${label(trapped)} for ${observationLabel(observation)} where the contract names ${label(bare)}`,
      );
      assert.equal(
        trapped,
        expected,
        `E5: the trapped context answered ${label(trapped)} for ${observationLabel(observation)} where ${label(expected)} belongs`,
      );
    }
  });
});

// ------------------------------------------------------------------ AC4: the named mutants ----

describe('AC4: the mutants the intent names redden naming what they moved', () => {
  it('a state mapped to another reddens naming the observation and both state words', async () => {
    const mapped = await loadModule(
      mutate(
        MODULE_SOURCE,
        "  if (answer === 'unavailable') {\n    return 'prompt-api-unavailable';\n  }",
        "  if (answer === 'unavailable') {\n    return 'model-downloadable';\n  }",
        'unavailable mapped to downloadable',
      ),
    );
    reddensNaming(
      () =>
        pinState(
          mapped.readPromptCapability,
          { globalPresent: true, availability: 'unavailable' },
          'prompt-api-unavailable',
          'the mapped-state mutant',
        ),
      'a state mapped to another',
      [
        '{"globalPresent":true,"availability":"unavailable"}',
        'prompt-api-unavailable',
        'model-downloadable',
      ],
    );
    assert.equal(
      mapped.readPromptCapability({
        globalPresent: true,
        availability: 'available',
      }),
      'ready',
      'the mapped-state mutant still answers an untouched observation as the untouched module does',
    );
    const dropped = await loadModule(
      mutate(
        MODULE_SOURCE,
        "  if (handed.globalPresent === false) {\n    return 'no-prompt-api';\n  }",
        "  if (handed.globalPresent === false) {\n    return 'capability-unreported';\n  }",
        'no-prompt-api mapped away',
      ),
    );
    reddensNaming(
      () =>
        pinState(
          dropped.readPromptCapability,
          { globalPresent: false },
          'no-prompt-api',
          'the global-absent mutant',
        ),
      'the absent global mapped to another state',
      ['{"globalPresent":false}', 'no-prompt-api', 'capability-unreported'],
    );
  });

  it('an unreported or empty answer treated as ready reddens naming the observation and the ready word', async () => {
    const unreported = await loadModule(
      mutate(
        MODULE_SOURCE,
        "  return 'capability-unreported';\n}",
        "  return 'ready';\n}",
        'unreported mapped to ready',
      ),
    );
    reddensNaming(
      () =>
        pinState(
          unreported.readPromptCapability,
          { globalPresent: true, availability: 'unknown' },
          'capability-unreported',
          'the unreported-as-ready mutant',
        ),
      'an unreported answer treated as ready',
      [
        '{"globalPresent":true,"availability":"unknown"}',
        'capability-unreported',
        'ready',
      ],
    );
    const empty = await loadModule(
      mutate(
        MODULE_SOURCE,
        '  const answer = handed.availability;',
        "  const answer = handed.availability;\n  if (answer === '') {\n    return 'ready';\n  }",
        'an empty answer mapped to ready',
      ),
    );
    reddensNaming(
      () =>
        pinState(
          empty.readPromptCapability,
          { globalPresent: true, availability: '' },
          'capability-unreported',
          'the empty-as-ready mutant',
        ),
      'an empty answer treated as ready',
      [
        '{"globalPresent":true,"availability":""}',
        'capability-unreported',
        'ready',
      ],
    );
  });

  it('a trimmed or case-folded availability word reddens naming the answer it accepted', async () => {
    const folded = await loadModule(
      mutate(
        MODULE_SOURCE,
        "  if (answer === 'available') {",
        "  if (typeof answer === 'string' && answer.toLowerCase() === 'available') {",
        'a case-folded availability word',
      ),
    );
    reddensNaming(
      () =>
        pinState(
          folded.readPromptCapability,
          { globalPresent: true, availability: 'Available' },
          'capability-unreported',
          'the case-fold mutant',
        ),
      'a case-folded availability word',
      [
        '{"globalPresent":true,"availability":"Available"}',
        'capability-unreported',
        'ready',
      ],
    );
    const trimmed = await loadModule(
      mutate(
        MODULE_SOURCE,
        "  if (answer === 'available') {",
        "  if (typeof answer === 'string' && answer.trim() === 'available') {",
        'a trimmed availability word',
      ),
    );
    reddensNaming(
      () =>
        pinState(
          trimmed.readPromptCapability,
          { globalPresent: true, availability: ' available' },
          'capability-unreported',
          'the trim mutant',
        ),
      'a trimmed availability word',
      [
        '{"globalPresent":true,"availability":" available"}',
        'capability-unreported',
        'ready',
      ],
    );
  });

  it('a module that reads a global, a page element, a browser object, an address, a clock, a network or a second record reddens naming the token it added', async () => {
    const anchor =
      '  const handed = observation as PromptCapabilityObservation;';
    const additions = [
      [
        'a global read',
        'const probe = globalThis.LanguageModel;',
        ['globalThis'],
      ],
      ['a page-element read', 'const probe = document.body;', ['document']],
      [
        'a browser-object read',
        'const probe = navigator.userAgent;',
        ['navigator'],
      ],
      [
        'an address read',
        "const probe = new URL('https://example.invalid');",
        ['URL'],
      ],
      ['a clock read', 'const probe = Date.now();', ['Date']],
      [
        'a network call',
        "const probe = fetch('https://example.invalid');",
        ['fetch'],
      ],
      [
        'a second-record read',
        "const probe = readFileSync('research/raw/m079-capability-guidance-inputs.json', 'utf8');",
        ['readFileSync'],
      ],
    ];
    for (const [what, statement, tokens] of additions) {
      const mutated = mutate(
        MODULE_SOURCE,
        anchor,
        `${anchor}\n  ${statement}`,
        what,
      );
      reddensNaming(
        () =>
          pinPurityClean(
            scanPurity([{ path: MODULE_REL, source: mutated }]),
            [MODULE_REL],
            what,
          ),
        what,
        tokens,
      );
    }
  });

  it('a module that reads a page global or a second record is refused by the throw-on-touch host context, naming what it reached for', () => {
    const anchor =
      '  const handed = observation as PromptCapabilityObservation;';
    const pageReader = mutate(
      MODULE_SOURCE,
      anchor,
      `${anchor}\n  const probe = document.body;`,
      'a page-element read in the armed context',
    );
    reddensNaming(
      () =>
        guardedRead(pageReader, {
          globalPresent: true,
          availability: 'available',
        }),
      'a page-element read in the armed context',
      ['reached for document'],
    );
    const recordReader = mutate(
      MODULE_SOURCE,
      anchor,
      `${anchor}\n  const probe = readFileSync('research/raw/m079-capability-guidance-inputs.json', 'utf8');`,
      'a second-record read in the armed context',
    );
    reddensNaming(
      () =>
        guardedRead(recordReader, {
          globalPresent: true,
          availability: 'available',
        }),
      'a second-record read in the armed context',
      ['reached for readFileSync'],
    );
    const networkReader = mutate(
      MODULE_SOURCE,
      anchor,
      `${anchor}\n  const probe = fetch('https://example.invalid');`,
      'a network call in the armed context',
    );
    reddensNaming(
      () =>
        guardedRead(networkReader, {
          globalPresent: true,
          availability: 'available',
        }),
      'a network call in the armed context',
      ['reached for fetch'],
    );
  });

  it('a mutant that keeps a first answer reddens naming the state it repeated', async () => {
    const rewired = mutate(
      MODULE_SOURCE,
      'export function readPromptCapability(',
      'let remembered: PromptCapabilityState | null = null;\nfunction decidePromptCapability(',
      'a latched first answer',
    );
    const latchedSource = `${rewired}\nexport function readPromptCapability(\n  observation?: unknown,\n): PromptCapabilityState {\n  if (remembered !== null) {\n    return remembered;\n  }\n  remembered = decidePromptCapability(observation);\n  return remembered;\n}\n`;
    const latched = await loadModule(latchedSource);
    assert.equal(
      latched.readPromptCapability({
        globalPresent: true,
        availability: 'downloadable',
      }),
      'model-downloadable',
      'the latched mutant answers its first observation as the untouched module does',
    );
    reddensNaming(
      () =>
        pinState(
          latched.readPromptCapability,
          { globalPresent: true, availability: 'available' },
          'ready',
          'the latched mutant',
        ),
      'a mutant that keeps a first answer',
      [
        '{"globalPresent":true,"availability":"available"}',
        'ready',
        'model-downloadable',
      ],
    );
  });
});

// ------------------------------------------------------------------ the tree is never written ----

describe('the committed files are read and never written', () => {
  it('every real file this suite read is byte-identical by sha256 at the end of the run', () => {
    for (const rel of REAL_FILES) {
      const full = join(ROOT, ...rel.split('/'));
      assert.equal(
        sha256(readFileSync(full)),
        SHA_AT_LOAD.get(rel),
        `${rel} moved during this run: every mutant is applied to an in-memory copy and the tree is never written (AC3, AC4)`,
      );
    }
    assert.equal(
      readFileSync(join(ROOT, ...MODULE_REL.split('/')), 'utf8'),
      MODULE_SOURCE,
      `${MODULE_REL} differs from the committed text this suite loaded`,
    );
    assert.ok(
      SELF_SOURCE.includes('E5:'),
      `${SELF_REL} must carry the named held-out E5 test`,
    );
  });
});
