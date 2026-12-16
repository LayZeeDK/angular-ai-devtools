// M079 T003 — the cited Prompt API capability guide data file and the proof of SC2, including
// held-out E6, E7, E8, E9 and E10.
//
// `src/panel/prompt-capability-guide.ts` is one cited data file. For every guidance state — every
// capability state of `src/panel/prompt-capability.ts` except `ready` — `PROMPT_CAPABILITY_GUIDE`
// states what is missing and carries non-empty rows in the guide's own order, each row carrying its
// browser label, its browser-local step text, the source address that states the step and the date
// that source was captured. `GUIDE_SOURCES` records the two captured sources with their address,
// observed status, capture date and the exact statements the rows rest on; nothing is written from
// memory. `ready` is the one state with zero rows and no guide entry.
//
// What this suite pins, each with the defect it names:
//
//   E6  every row carries its label, step, source and capture date, and the address and date
//       resolve to a `GUIDE_SOURCES` entry whose captured statements state every internal page,
//       flag name and download step the row prints; a dropped field, a URL with no capture or a
//       step no source states reddens naming the row and field.
//   E7  the remedy stays inside the browser-local capability: every row names the Prompt API or
//       the on-device model and a browser-local step, and no row or missing line names a page
//       edit, an application-code change, a package install, a schematic or a file to create.
//   E8  a guidance state with zero rows, a missing state key or a zero-row guide reddens naming
//       the state and the emptiness; `ready` is stated as the one zero-row state.
//   E9  no browser detection exists in the guide or the component, and a state's rows render in the
//       guide's own order each under its own label, never sorted, merged or deduplicated.
//   E10 internal pages, flag names and step text are pinned as exact code points, with no HTML
//       escaping, trimming, case folding or link rewriting.
//
// The shared pure readers of `scripts/capability-guidance-readers.mjs` are exercised on the
// committed texts: they read no file of their own, answer deep-equal on a second call, write
// nothing into their answers, mask comments and literals so a quotation is a citation, and refuse
// an empty or comment-only search space by name. Every named mutant is an in-memory copy and the
// last test proves every real file this suite read byte-identical by sha256.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { stripTypeScriptTypes } from 'node:module';
import { dirname, join } from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';
import {
  readGuide,
  readGuidanceRender,
} from './capability-guidance-readers.mjs';

const SELF_PATH = fileURLToPath(import.meta.url);
const ROOT = join(dirname(SELF_PATH), '..');

/** The files this suite reads and holds byte-identical at the end. */
const SELF_REL = 'scripts/prompt-capability-guide.test.mjs';
const GUIDE_REL = 'src/panel/prompt-capability-guide.ts';
const COMPONENT_REL =
  'apps/angular-ai-devtools/src/app/prompt-capability-guidance.component.ts';
const CAPABILITY_REL = 'src/panel/prompt-capability.ts';
const READERS_REL = 'scripts/capability-guidance-readers.mjs';
const RECORD_REL = 'research/raw/m079-capability-guidance-inputs.json';
const REAL_FILES = [
  SELF_REL,
  GUIDE_REL,
  COMPONENT_REL,
  CAPABILITY_REL,
  READERS_REL,
  RECORD_REL,
];

const CHROME_URL = 'https://developer.chrome.com/docs/ai/prompt-api';
const EDGE_URL =
  'https://learn.microsoft.com/en-us/microsoft-edge/web-platform/prompt-api';
const CAPTURED = '2026-12-16';

/** The closed seven capability states, in the order C3 lists them. */
const CAPABILITY_STATES = [
  'no-prompt-api',
  'prompt-api-unavailable',
  'model-downloadable',
  'model-downloading',
  'advertised-but-failing',
  'ready',
  'capability-unreported',
];

/** Every guidance state: the capability states except `ready`, in the same order. */
const EXPECTED_GUIDE_STATES = CAPABILITY_STATES.filter(
  (state) => state !== 'ready',
);

/** The two cited sources as captured, pinned independently of the guide file. */
const EXPECTED_SOURCES = [
  {
    url: CHROME_URL,
    status: 200,
    captured: CAPTURED,
    statements: [
      'states the same four answers for `LanguageModel.availability()`',
      'the model is downloaded separately the first time an origin uses the API',
    ],
  },
  {
    url: EDGE_URL,
    status: 200,
    captured: CAPTURED,
    statements: [
      'the four `LanguageModel.availability()` answers',
      'the enable steps (`edge://flags`, search `Prompt API`, select `Enabled`, restart Edge)',
      'the internal page `edge://on-device-internals` with the device performance class',
      'the `On-device AI` option under `Settings > Copilot and AI`',
      'that the model downloads on the first call',
    ],
  },
];

/** The guide as pinned independently of the file: every state, its missing line and its rows. */
const EXPECTED_GUIDE = {
  'no-prompt-api': {
    missing:
      'This browser exposes no Prompt API object (LanguageModel) to the panel.',
    rows: [
      {
        label: 'Edge',
        step: 'Open edge://flags, search Prompt API, select Enabled, then restart Edge.',
        source: EDGE_URL,
        captured: CAPTURED,
      },
      {
        label: 'Edge',
        step: 'Open edge://on-device-internals to check the device performance class for the Prompt API.',
        source: EDGE_URL,
        captured: CAPTURED,
      },
      {
        label: 'Edge',
        step: 'Turn on On-device AI under Settings > Copilot and AI for the Prompt API.',
        source: EDGE_URL,
        captured: CAPTURED,
      },
    ],
  },
  'prompt-api-unavailable': {
    missing: 'The Prompt API answered unavailable on this device.',
    rows: [
      {
        label: 'Edge',
        step: 'Open edge://on-device-internals to check the device performance class for the Prompt API.',
        source: EDGE_URL,
        captured: CAPTURED,
      },
      {
        label: 'Edge',
        step: 'Open edge://flags, search Prompt API, select Enabled, then restart Edge.',
        source: EDGE_URL,
        captured: CAPTURED,
      },
      {
        label: 'Edge',
        step: 'Turn on On-device AI under Settings > Copilot and AI for the Prompt API.',
        source: EDGE_URL,
        captured: CAPTURED,
      },
    ],
  },
  'model-downloadable': {
    missing: 'The on-device model for the Prompt API is not downloaded yet.',
    rows: [
      {
        label: 'Edge',
        step: 'The Prompt API model downloads on the first call.',
        source: EDGE_URL,
        captured: CAPTURED,
      },
      {
        label: 'Chrome',
        step: 'The Prompt API model is downloaded separately the first time an origin uses the API.',
        source: CHROME_URL,
        captured: CAPTURED,
      },
    ],
  },
  'model-downloading': {
    missing: 'The on-device model for the Prompt API is still downloading.',
    rows: [
      {
        label: 'Chrome',
        step: 'The Prompt API model is downloaded separately the first time an origin uses the API; keep the origin open until that first download finishes.',
        source: CHROME_URL,
        captured: CAPTURED,
      },
      {
        label: 'Edge',
        step: 'The Prompt API model downloads on the first call; wait for that first download to finish.',
        source: EDGE_URL,
        captured: CAPTURED,
      },
    ],
  },
  'advertised-but-failing': {
    missing: 'The Prompt API answered available but creating a session failed.',
    rows: [
      {
        label: 'Edge',
        step: 'Open edge://flags, search Prompt API, select Enabled, then restart Edge.',
        source: EDGE_URL,
        captured: CAPTURED,
      },
      {
        label: 'Edge',
        step: 'Open edge://on-device-internals to check the device performance class for the Prompt API.',
        source: EDGE_URL,
        captured: CAPTURED,
      },
      {
        label: 'Chrome',
        step: 'The Prompt API model is downloaded separately the first time an origin uses the API; retry after that download finishes.',
        source: CHROME_URL,
        captured: CAPTURED,
      },
    ],
  },
  'capability-unreported': {
    missing:
      'The Prompt API answered no availability word from the four availability answers.',
    rows: [
      {
        label: 'Edge',
        step: 'Open edge://flags, search Prompt API, select Enabled, then restart Edge and reload the panel.',
        source: EDGE_URL,
        captured: CAPTURED,
      },
      {
        label: 'Edge',
        step: 'Open edge://on-device-internals to check the device performance class for the Prompt API.',
        source: EDGE_URL,
        captured: CAPTURED,
      },
    ],
  },
};

/** Every forbidden remedy (E7, N1), each naming the defect it detects. */
const FORBIDDEN_REMEDIES = [
  {
    what: 'a page edit',
    pattern:
      /\bpage[- ]edit\b|\bedit (?:the )?(?:inspected )?page\b|\bmodify (?:the )?(?:inspected )?page\b/i,
  },
  {
    what: 'an application-code change',
    pattern:
      /\b(?:app|application)[- ](?:code|source)\b|\b(?:change|edit|modify) (?:the )?(?:app|application)\b|\bsource code\b/i,
  },
  {
    what: 'a package install',
    pattern:
      /\b(?:npm|pnpm|yarn|bun)\s+(?:install|add)\b|\binstall (?:a |the )?[\w@/-]* ?(?:package|dependency)\b|\badd (?:a |the )?(?:package|dependency)\b|\bdependenc(?:y|ies)\b/i,
  },
  {
    what: 'a schematic',
    pattern: /\bschematic\b|\bng\s+(?:generate|g|add|new)\b/i,
  },
  {
    what: 'a file to create',
    pattern: /\bfile\b|\bcreate (?:a |the )?(?:module|component|service)\b/i,
  },
];

/** @param {Buffer | string} bytes @returns {string} */
function sha256(bytes) {
  return createHash('sha256').update(bytes).digest('hex');
}

/** @param {any} value @returns {string} */
function label(value) {
  if (value instanceof Error) return `Error(${JSON.stringify(value.message)})`;
  const written = JSON.stringify(value);
  return written === undefined ? String(value) : written;
}

/**
 * The committed text of one repository path, refused by name when it is missing or empty.
 * @param {string} rel
 * @returns {string}
 */
function committedText(rel) {
  const full = join(ROOT, ...rel.split('/'));
  assert.ok(
    existsSync(full),
    `${rel} does not exist, so the search space cannot be read around it: a missing file is an error naming the file, never a pass`,
  );
  const text = readFileSync(full, 'utf8');
  assert.notEqual(
    text.trim(),
    '',
    `${rel} is empty: an empty search space is an error naming the file, never a pass`,
  );
  return text;
}

const SELF_SOURCE = committedText(SELF_REL);
const GUIDE_SOURCE = committedText(GUIDE_REL);
const COMPONENT_SOURCE = committedText(COMPONENT_REL);
const CAPABILITY_SOURCE = committedText(CAPABILITY_REL);
const READERS_SOURCE = committedText(READERS_REL);
const RECORD_SOURCE = committedText(RECORD_REL);

/** Every real file this suite reads, hashed at load so the last test can prove none of them moved. */
const SHA_AT_LOAD = new Map(
  REAL_FILES.map((rel) => [
    rel,
    sha256(readFileSync(join(ROOT, ...rel.split('/')))),
  ]),
);

/** @param {string} source @returns {string} */
function dataUrl(source) {
  return `data:text/javascript;base64,${Buffer.from(String(source), 'utf8').toString('base64')}`;
}

/** @param {any} value @returns {any} */
function plain(value) {
  return JSON.parse(JSON.stringify(value));
}

/**
 * Evaluates a TypeScript module from its own text under node's type stripping and imports it
 * from its own data URL, so every mutant is loaded in memory and the tree is never written.
 * @param {string} source
 * @param {string} what
 */
async function loadStripped(source, what) {
  const stripped = stripTypeScriptTypes(source, { mode: 'strip' });
  try {
    return await import(dataUrl(stripped));
  } catch (error) {
    throw new Error(
      `${what}: the module could not be loaded — ${String(error)}`,
    );
  }
}

const CAPABILITY = await loadStripped(CAPABILITY_SOURCE, CAPABILITY_REL);
assert.deepEqual(
  [...CAPABILITY.PROMPT_CAPABILITY_STATES],
  CAPABILITY_STATES,
  `${CAPABILITY_REL} does not export the closed seven states in C3's order`,
);

/**
 * Loads the guide module from its own text under node's type stripping.
 * @param {string} [source]
 */
async function loadGuide(source = GUIDE_SOURCE) {
  const loaded = await loadStripped(source, GUIDE_REL);
  assert.ok(
    Array.isArray(loaded.GUIDE_STATES),
    `${GUIDE_REL} exports no GUIDE_STATES table under node's type stripping`,
  );
  assert.ok(
    loaded.PROMPT_CAPABILITY_GUIDE !== null &&
      typeof loaded.PROMPT_CAPABILITY_GUIDE === 'object',
    `${GUIDE_REL} exports no PROMPT_CAPABILITY_GUIDE object under node's type stripping`,
  );
  assert.ok(
    Array.isArray(loaded.GUIDE_SOURCES),
    `${GUIDE_REL} exports no GUIDE_SOURCES list under node's type stripping`,
  );
  return loaded;
}

const GUIDE_MODULE = await loadGuide();
const PARSED_GUIDE = readGuide(GUIDE_SOURCE);

/** One mutation on an in-memory copy, refused when its anchor moved or matched twice. */
function mutate(source, anchor, replacement, what) {
  const parts = source.split(anchor);
  assert.equal(
    parts.length,
    2,
    `${what}: the mutation anchor appears ${String(parts.length - 1)} time(s) in ${GUIDE_REL} where exactly one is expected — a mutant that moved nothing proves nothing`,
  );
  return parts.join(replacement);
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
    `"${defect}" passed its pin, so the mutation is not caught and the pin proves nothing`,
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
    `"${defect}" reddened, but its message named neither the row, string nor state it changed — missing ${label(missing)} from ${label(failure.message)}`,
  );
  return failure;
}

// ------------------------------------------------------------------ the text scan ----

/**
 * Two same-length readings of one handed text. `code` blanks comments and the whole of every
 * string and template literal, so a declaration or read can only be found in code and a quotation
 * inside a comment or literal is a citation rather than a read. `bare` blanks comments only.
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
 * The masked readings of one handed text, refusing an empty or comment-only search space by name.
 * @param {unknown} value
 * @param {string} name
 * @returns {{ code: string, bare: string }}
 */
function requireText(value, name) {
  if (typeof value !== 'string') {
    throw new TypeError(
      `${name}: expected the text to read as a string, got ${typeof value}`,
    );
  }
  const scanned = scanText(value);
  if (scanned.code.trim() === '') {
    throw new Error(
      `${name}: empty or comment-only search space - the reader refuses to pass over nothing`,
    );
  }
  return scanned;
}

/** The tokens the guidance may never name in code: browser detection, DOM, address, clock reads. */
const BROWSER_DETECTION_RULES = [
  {
    kind: 'navigator read',
    pattern: /\bnavigator\b/,
  },
  {
    kind: 'user-agent read',
    pattern: /\buserAgent\b/,
  },
  {
    kind: 'CDK platform read',
    pattern: /\bPlatform\b|@angular\/cdk\/platform\b/,
  },
  {
    kind: 'DOM or host read',
    pattern:
      /\bdocument\b|\bwindow\b|\bglobalThis\b|\bquerySelector(?:All)?\b|\bgetElementById\b|\bgetElementsBy[A-Za-z]+\b/,
  },
  {
    kind: 'address read',
    pattern:
      /\bnew\s+URL\b|\bURLSearchParams\b|\bURL\b|\bfetch\s*\(|\bXMLHttpRequest\b/,
  },
  {
    kind: 'clock or host read',
    pattern: /\bDate\b|\bperformance\b|\bsetTimeout\b|\bprocess\b|\brequire\b/,
  },
];

/**
 * The browser-detection scan: comments and literals blanked, so a quotation is a citation; a
 * finding names the file, the kind and the token found.
 * @param {string} path
 * @param {unknown} source
 * @returns {{ examined: string, findings: Array<{ path: string, kind: string, found: string }> }}
 */
function scanBrowserDetection(path, source) {
  const { code } = requireText(source, `scanBrowserDetection(${path})`);
  const findings = [];
  for (const rule of BROWSER_DETECTION_RULES) {
    const flags = rule.pattern.flags.includes('g')
      ? rule.pattern.flags
      : `${rule.pattern.flags}g`;
    for (const match of code.matchAll(new RegExp(rule.pattern.source, flags))) {
      findings.push({ path, kind: rule.kind, found: match[0] });
    }
  }
  return { examined: path, findings };
}

/** A scan's pin: findings are written with the file, the kind and the token found. */
function assertScanClean(report, what) {
  assert.notEqual(report.examined, '', `${what}: the scan examined no file`);
  if (report.findings.length > 0) {
    assert.fail(
      report.findings
        .map(
          (finding) =>
            `${finding.path} names ${finding.kind} ${JSON.stringify(finding.found)} — ${what} carries no browser detection, no navigator or user-agent read and no CDK platform read (E9, C4)`,
        )
        .join('\n'),
    );
  }
}

// ------------------------------------------------------------------ the guide pin ----

/**
 * The full guide pin: sources, states, missing lines, non-empty rows, row fields, citations,
 * forbidden remedies, exact code points and the guide's own row order. Every failure names the
 * state, the row and the field or string it moved.
 * @param {{ guideStates: any, guide: any, sources: any }} parsed
 * @param {string} what
 */
function pinGuide(parsed, what) {
  const guide = parsed.guide;
  if (guide === null || typeof guide !== 'object' || Array.isArray(guide)) {
    throw new Error(`${what}: PROMPT_CAPABILITY_GUIDE is not an object`);
  }

  let totalRows = 0;
  for (const state of Object.keys(guide)) {
    const rows = guide[state]?.rows;
    if (Array.isArray(rows)) totalRows += rows.length;
  }
  if (totalRows === 0) {
    throw new Error(
      `${what}: the guide file carries zero rows — a zero-row guide is refused by name rather than passing over nothing (E8)`,
    );
  }

  assert.deepEqual(
    [...parsed.guideStates],
    EXPECTED_GUIDE_STATES,
    `${what}: GUIDE_STATES is ${label(parsed.guideStates)} where every capability state but ready in capability order is ${label(EXPECTED_GUIDE_STATES)} (E8, E9)`,
  );
  assert.equal(
    new Set(parsed.guideStates).size,
    parsed.guideStates.length,
    `${what}: GUIDE_STATES repeats a state word`,
  );
  assert.equal(
    parsed.guideStates.includes('ready'),
    false,
    `${what}: ready is the one state with zero rows and belongs to no guidance state (E8)`,
  );

  const keys = Object.keys(guide);
  assert.deepEqual(
    keys,
    EXPECTED_GUIDE_STATES,
    `${what}: PROMPT_CAPABILITY_GUIDE carries keys ${label(keys)} where the guidance states in order are ${label(EXPECTED_GUIDE_STATES)} — a missing state key or an extra state is refused naming the state (E8)`,
  );
  for (const state of EXPECTED_GUIDE_STATES) {
    assert.ok(
      Object.prototype.hasOwnProperty.call(guide, state),
      `${what}: state ${state} has no PROMPT_CAPABILITY_GUIDE entry — a state key with no entry is refused naming the state and its emptiness (E8)`,
    );
  }

  assert.ok(
    Array.isArray(parsed.sources) && parsed.sources.length > 0,
    `${what}: GUIDE_SOURCES carries no captured source (E6, C7)`,
  );
  assert.equal(
    parsed.sources.length,
    EXPECTED_SOURCES.length,
    `${what}: GUIDE_SOURCES carries ${String(parsed.sources.length)} source(s) where ${String(EXPECTED_SOURCES.length)} were captured (E6, C7)`,
  );
  for (let index = 0; index < EXPECTED_SOURCES.length; index += 1) {
    const want = EXPECTED_SOURCES[index];
    const got = parsed.sources[index];
    assert.ok(
      got !== null && typeof got === 'object',
      `${what}: GUIDE_SOURCES[${String(index)}] is not a source entry`,
    );
    assert.equal(
      got.url,
      want.url,
      `${what}: GUIDE_SOURCES[${String(index)}].url is ${label(got.url)} where the captured source is ${label(want.url)} (E6, C7)`,
    );
    assert.equal(
      got.status,
      want.status,
      `${what}: GUIDE_SOURCES ${want.url} status is ${label(got.status)} where the observed status is ${label(want.status)} (E6, C7)`,
    );
    assert.equal(
      got.captured,
      want.captured,
      `${what}: GUIDE_SOURCES ${want.url} captured is ${label(got.captured)} where the capture date is ${label(want.captured)} (E6, C7)`,
    );
    assert.deepEqual(
      Array.isArray(got.statements) ? [...got.statements] : got.statements,
      want.statements,
      `${what}: GUIDE_SOURCES ${want.url} statements are ${label(got.statements)} where the captured statements are ${label(want.statements)} — nothing is written from memory (E6, N2)`,
    );
  }

  const sourceByUrl = new Map(
    parsed.sources.map((source) => [source.url, source]),
  );

  for (const state of EXPECTED_GUIDE_STATES) {
    const entry = guide[state];
    if (entry === null || typeof entry !== 'object') {
      throw new Error(
        `${what}: state ${state} carries no guide entry — a state key with no entry is refused naming the state (E8)`,
      );
    }
    if (typeof entry.missing !== 'string' || entry.missing.trim() === '') {
      throw new Error(
        `${what}: state ${state} carries no missing line — every guidance state names what is missing (E8)`,
      );
    }
    if (!Array.isArray(entry.rows)) {
      throw new Error(
        `${what}: state ${state} carries no rows list — a guidance state with zero rows is refused naming the state and the emptiness (E8)`,
      );
    }
    if (entry.rows.length === 0) {
      throw new Error(
        `${what}: state ${state} carries zero rows — a guidance state with zero rows is refused naming the state and the emptiness rather than passing over nothing (E8)`,
      );
    }

    for (let index = 0; index < entry.rows.length; index += 1) {
      const row = entry.rows[index];
      const where = `state ${state} row ${String(index + 1)}`;
      if (row === null || typeof row !== 'object') {
        throw new Error(`${what}: ${where} is not a row object (E6)`);
      }
      for (const field of ['label', 'step', 'source', 'captured']) {
        const value = row[field];
        if (typeof value !== 'string' || value.trim() === '') {
          throw new Error(
            `${what}: ${where}${typeof row.label === 'string' ? ` (${row.label})` : ''} is missing its ${field} field — every row carries its label, step, source URL and capture date (E6)`,
          );
        }
      }
      if (/&lt;|&gt;|&amp;|&#\d+;/.test(row.step)) {
        throw new Error(
          `${what}: ${where} (${row.label}) carries an HTML entity in ${label(row.step)} — internal pages, flag names and step text keep their exact code points (E10)`,
        );
      }

      for (const remedy of FORBIDDEN_REMEDIES) {
        for (const [field, text] of [
          ['step', row.step],
          ['missing', entry.missing],
        ]) {
          const match = remedy.pattern.exec(text);
          if (match !== null) {
            throw new Error(
              `${what}: ${where} (${row.label}) names ${remedy.what} ${label(match[0])} in its ${field} ${label(text)} — the remedy stays inside the browser-local Prompt API (E7, N1)`,
            );
          }
        }
      }

      const source = sourceByUrl.get(row.source);
      if (source === undefined) {
        throw new Error(
          `${what}: ${where} (${row.label}) source ${label(row.source)} resolves to no GUIDE_SOURCES entry — a row without its URL or a URL with no capture is refused naming the row (E6)`,
        );
      }
      if (row.captured !== source.captured) {
        throw new Error(
          `${what}: ${where} (${row.label}) captured ${label(row.captured)} does not match the capture date ${label(source.captured)} of ${source.url} — a URL with no capture or a row without its date is refused naming the row (E6)`,
        );
      }

      if (!/Prompt API|on-device model|On-device AI/i.test(row.step)) {
        throw new Error(
          `${what}: ${where} (${row.label}) step ${label(row.step)} names neither the Prompt API nor the on-device model (E7)`,
        );
      }
      if (
        !/(?:chrome|edge):\/\/|download|\brestart\b|\breload\b|\bEnabled\b|\bOn-device AI\b/.test(
          row.step,
        )
      ) {
        throw new Error(
          `${what}: ${where} (${row.label}) step ${label(row.step)} names no browser-local step (E7)`,
        );
      }

      const requiredStepTokens = [
        {
          when: /edge:\/\/flags/,
          tokens: ['edge://flags', 'Prompt API', 'Enabled', 'restart Edge'],
        },
        {
          when: /edge:\/\/on-device-internals/,
          tokens: ['edge://on-device-internals', 'device performance class'],
        },
        {
          when: /On-device AI/,
          tokens: ['On-device AI', 'Settings > Copilot and AI'],
        },
      ];
      for (const rule of requiredStepTokens) {
        if (!rule.when.test(row.step)) continue;
        for (const token of rule.tokens) {
          if (!row.step.includes(token)) {
            throw new Error(
              `${what}: ${where} (${row.label}) lost ${label(token)} in ${label(row.step)} — internal pages, flag names and step text keep their exact code points (E10)`,
            );
          }
        }
      }

      const statementsJoined = source.statements.join(' ');
      const internalPages =
        row.step.match(/(?:chrome|edge):\/\/[A-Za-z0-9._/-]+/g) ?? [];
      for (const page of internalPages) {
        if (!statementsJoined.includes(page)) {
          throw new Error(
            `${what}: ${where} (${row.label}) prints internal page ${label(page)} that no captured statement of ${source.url} states — a step the capture does not hold is not written (E6, N2)`,
          );
        }
      }
      const flagMatch = /search ([^,]+), select ([^,]+)/.exec(row.step);
      if (flagMatch !== null) {
        for (const token of [flagMatch[1], flagMatch[2]]) {
          if (!row.step.includes(token)) {
            throw new Error(
              `${what}: ${where} (${row.label}) lost flag text ${label(token)} from ${label(row.step)} (E10)`,
            );
          }
          if (!statementsJoined.includes(token)) {
            throw new Error(
              `${what}: ${where} (${row.label}) prints flag name ${label(token)} that no captured statement of ${source.url} states — a step the capture does not hold is not written (E6, N2)`,
            );
          }
        }
      }
      if (/On-device AI/.test(row.step)) {
        for (const token of ['On-device AI', 'Settings > Copilot and AI']) {
          if (!row.step.includes(token)) {
            throw new Error(
              `${what}: ${where} (${row.label}) lost ${label(token)} in ${label(row.step)} (E10)`,
            );
          }
          if (!statementsJoined.includes(token)) {
            throw new Error(
              `${what}: ${where} (${row.label}) prints ${label(token)} that no captured statement of ${source.url} states (E6, N2)`,
            );
          }
        }
      }
      if (/download/i.test(row.step)) {
        if (!statementsJoined.includes('download')) {
          throw new Error(
            `${what}: ${where} (${row.label}) prints a download step that no captured statement of ${source.url} states (E6, N2)`,
          );
        }
      }

      const expectedEntry = EXPECTED_GUIDE[state];
      const expectedRow = expectedEntry.rows[index];
      if (expectedRow === undefined) {
        throw new Error(
          `${what}: ${where} (${row.label}) is a row the guide does not carry — rows render in the guide's own order without sorting, merging or deduplication (E9)`,
        );
      }
      for (const field of ['label', 'step', 'source', 'captured']) {
        if (row[field] !== expectedRow[field]) {
          throw new Error(
            `${what}: ${where} (${row.label}) rendered ${field} ${label(row[field])} where ${label(expectedRow[field])} belongs — the state's rows keep the guide's own order and exact code points (E9, E10)`,
          );
        }
      }
    }
    const expectedRows = EXPECTED_GUIDE[state].rows;
    if (entry.rows.length !== expectedRows.length) {
      throw new Error(
        `${what}: state ${state} carries ${String(entry.rows.length)} row(s) where ${String(expectedRows.length)} belong in the guide's own order — rows are never sorted, merged or deduplicated (E9)`,
      );
    }
    if (entry.missing !== EXPECTED_GUIDE[state].missing) {
      throw new Error(
        `${what}: state ${state} missing is ${label(entry.missing)} where ${label(EXPECTED_GUIDE[state].missing)} belongs (E10)`,
      );
    }
  }
}

/** Emits one state entry as guide text, for the structural mutants. */
function entryText(state, missing, rows) {
  const rowText = rows
    .map(
      (row) =>
        `      { label: ${JSON.stringify(row.label)}, step: ${JSON.stringify(row.step)}, source: ${JSON.stringify(row.source)}, captured: ${JSON.stringify(row.captured)} },`,
    )
    .join('\n');
  return `  '${state}': {\n    missing: ${JSON.stringify(missing)},\n    rows: [\n${rowText}\n    ],\n  },\n`;
}

/** Replaces one state's entry inside the guide text with `replacement`. */
function replaceStateEntry(source, state, following, replacement) {
  const marker = `  '${state}': {`;
  const start = source.indexOf(marker);
  if (start < 0) {
    throw new Error(`the state ${state} marker is absent from ${GUIDE_REL}`);
  }
  const end =
    following === null
      ? source.indexOf('\n} as const;', start)
      : source.indexOf(`  '${following}': {`, start);
  if (end < 0) {
    throw new Error(`the end of state ${state} is absent from ${GUIDE_REL}`);
  }
  return `${source.slice(0, start)}${replacement}${source.slice(end)}`;
}

/** One guidance state's parsed copy, mutated, read back through the pure reader. */
function guideTextWithEntry(state, following, missing, rows, what) {
  return readGuide(
    replaceStateEntry(
      GUIDE_SOURCE,
      state,
      following,
      entryText(state, missing, rows),
      what,
    ),
  );
}

// ------------------------------------------------------------------ the interface ----

describe('the cited guide data file', () => {
  it('exports GUIDE_STATES, PROMPT_CAPABILITY_GUIDE and GUIDE_SOURCES, executes under node type stripping and matches the parsed committed text', async () => {
    assert.deepEqual(
      [...GUIDE_MODULE.GUIDE_STATES],
      EXPECTED_GUIDE_STATES,
      `${GUIDE_REL} exports GUIDE_STATES as ${label([...GUIDE_MODULE.GUIDE_STATES])} where every capability state but ready in capability order is ${label(EXPECTED_GUIDE_STATES)}`,
    );
    assert.deepEqual(
      Object.keys(GUIDE_MODULE).sort(),
      ['GUIDE_SOURCES', 'GUIDE_STATES', 'PROMPT_CAPABILITY_GUIDE'],
      `${GUIDE_REL} carries no runtime export beyond GUIDE_STATES, PROMPT_CAPABILITY_GUIDE and GUIDE_SOURCES`,
    );
    assert.deepEqual(
      plain(GUIDE_MODULE.PROMPT_CAPABILITY_GUIDE),
      PARSED_GUIDE.guide,
      `${GUIDE_REL} executed under node type stripping differs from readGuide's parsed committed text`,
    );
    assert.deepEqual(
      plain(GUIDE_MODULE.GUIDE_SOURCES),
      PARSED_GUIDE.sources,
      `${GUIDE_REL} GUIDE_SOURCES executed under node type stripping differs from readGuide's parsed committed text`,
    );
    assert.deepEqual(
      [...GUIDE_MODULE.GUIDE_STATES],
      CAPABILITY_STATES.filter((state) => state !== 'ready'),
      `${GUIDE_REL} GUIDE_STATES is not every PROMPT_CAPABILITY_STATES word but ready`,
    );
    assert.equal(
      Object.prototype.hasOwnProperty.call(
        GUIDE_MODULE.PROMPT_CAPABILITY_GUIDE,
        'ready',
      ),
      false,
      `${GUIDE_REL}: ready carries zero rows and is the one state with no guide entry (E8)`,
    );
    assert.match(
      GUIDE_SOURCE,
      /`ready` is the one capability state with no guidance: it carries zero rows/i,
      `${GUIDE_REL} states ready as the one zero-row state (E8)`,
    );
  });

  it('imports only the pure capability module state type and reads no DOM, global, navigator, address, clock, network or second record', () => {
    const { code, bare } = requireText(GUIDE_SOURCE, GUIDE_REL);
    const imports = [...bare.matchAll(/^\s*import\s+[^;]+;/gm)].map((match) =>
      match[0].trim(),
    );
    assert.deepEqual(
      imports,
      ["import type { PromptCapabilityState } from './prompt-capability';"],
      `${GUIDE_REL} imports ${label(imports)} where only the pure capability module's PromptCapabilityState type is imported`,
    );
    assert.equal(
      /\bexport\s+const\s+PROMPT_CAPABILITY_STATES\b/.test(code),
      false,
      `${GUIDE_REL} redeclares PROMPT_CAPABILITY_STATES rather than reading the capability module's table`,
    );
    const report = scanBrowserDetection(GUIDE_REL, GUIDE_SOURCE);
    assertScanClean(report, 'the guide data file');
    assert.deepEqual(report.findings, []);
  });

  it('E6: every row carries label, step, source and capture date, and each resolves to a captured source whose statements state the printed internal page, flag name and download step', () => {
    pinGuide(PARSED_GUIDE, 'the committed guide');
    const record = JSON.parse(RECORD_SOURCE);
    for (const source of PARSED_GUIDE.sources) {
      const captured =
        source.url === CHROME_URL
          ? record.sources.rows.chrome
          : record.sources.rows.edge;
      assert.equal(
        source.url,
        captured.url,
        `${GUIDE_REL} source ${source.url} is not the URL captured in ${RECORD_REL}`,
      );
      assert.equal(
        source.status,
        captured.status,
        `${GUIDE_REL} source ${source.url} status ${String(source.status)} differs from the captured status ${String(captured.status)}`,
      );
      assert.equal(
        source.captured,
        captured.captured,
        `${GUIDE_REL} source ${source.url} captured ${source.captured} differs from the captured date ${captured.captured}`,
      );
      assert.deepEqual(
        [...source.statements],
        captured.statements,
        `${GUIDE_REL} source ${source.url} statements differ from the capture in ${RECORD_REL}`,
      );
    }
    for (const source of PARSED_GUIDE.sources) {
      assert.deepEqual(
        Object.keys(source).sort(),
        ['captured', 'statements', 'status', 'url'],
        `${GUIDE_REL} GUIDE_SOURCES entry ${source.url} carries keys ${label(Object.keys(source))} where url, status, captured and statements belong`,
      );
    }
  });

  it('E7: no row or missing line names a page edit, an application-code change, a package install, a schematic or a file to create, and every row names the Prompt API or the on-device model and a browser-local step', () => {
    pinGuide(PARSED_GUIDE, 'the committed guide');
    const all = [];
    for (const state of EXPECTED_GUIDE_STATES) {
      const entry = PARSED_GUIDE.guide[state];
      all.push(entry.missing);
      for (const row of entry.rows) {
        all.push(row.step);
        assert.match(
          row.step,
          /Prompt API|on-device model|On-device AI/i,
          `${GUIDE_REL} state ${state} row (${row.label}) names neither the Prompt API nor the on-device model`,
        );
      }
    }
    assert.ok(all.length > 0, 'the remedy scan must read the guide rows');
    for (const remedy of FORBIDDEN_REMEDIES) {
      for (const text of all) {
        assert.equal(
          remedy.pattern.exec(text),
          null,
          `${GUIDE_REL} names ${remedy.what} in ${label(text)} — the remedy stays inside the browser-local Prompt API (E7, N1)`,
        );
      }
    }
  });

  it('E8: ready is the one zero-row state and a state with zero rows, a missing state key or a zero-row guide reddens naming the state and the emptiness', () => {
    pinGuide(PARSED_GUIDE, 'the committed guide');
    assert.equal(
      EXPECTED_GUIDE_STATES.includes('ready'),
      false,
      'ready is not a guidance state',
    );
    assert.equal(
      Object.prototype.hasOwnProperty.call(PARSED_GUIDE.guide, 'ready'),
      false,
      'ready carries no guidance entry',
    );

    const emptiedRows = guideTextWithEntry(
      'no-prompt-api',
      'prompt-api-unavailable',
      EXPECTED_GUIDE['no-prompt-api'].missing,
      [],
      'an emptied state rows mutant',
    );
    reddensNaming(
      () => pinGuide(emptiedRows, 'an emptied state rows mutant'),
      'a guidance state with zero rows',
      ['no-prompt-api', 'zero rows', 'E8'],
    );

    const emptied = replaceStateEntry(
      GUIDE_SOURCE,
      'capability-unreported',
      null,
      '',
      'a missing state key mutant',
    );
    const missingKey = {
      ...readGuide(emptied),
      what: 'a missing state key mutant',
    };
    reddensNaming(
      () => pinGuide(missingKey, 'a missing state key mutant'),
      'a missing state key',
      ['capability-unreported', 'E8'],
    );

    const zeroRowGuide = readGuide(
      [
        "export const GUIDE_STATES = ['no-prompt-api'] as const;",
        'export const PROMPT_CAPABILITY_GUIDE = {',
        "  'no-prompt-api': { missing: 'The Prompt API is missing here.', rows: [] },",
        '};',
        'export const GUIDE_SOURCES = [',
        "  { url: 'https://example.test/empty', status: 200, captured: '2026-12-16', statements: ['nothing'] },",
        '];',
      ].join('\n'),
    );
    reddensNaming(
      () => pinGuide(zeroRowGuide, 'a zero-row guide'),
      'a zero-row guide file',
      ['zero rows', 'zero-row guide'],
    );

    const readyAsGuidance = mutate(
      GUIDE_SOURCE,
      "  'capability-unreported',\n] as const;",
      "  'capability-unreported',\n  'ready',\n] as const;",
      'a ready state key mutant',
    );
    reddensNaming(
      () => pinGuide(readGuide(readyAsGuidance), 'a ready state key mutant'),
      'ready counted as a guidance state',
      ['ready', 'E8'],
    );
  });

  it('E9: the guide rows stay in the guide own order each under their label, and no browser detection exists in the guide or the component', () => {
    pinGuide(PARSED_GUIDE, 'the committed guide');
    const states = Object.keys(PARSED_GUIDE.guide);
    const labels = states.flatMap((state) =>
      PARSED_GUIDE.guide[state].rows.map((row) => row.label),
    );
    assert.ok(labels.includes('Chrome'), 'the guide carries a Chrome row');
    assert.ok(labels.includes('Edge'), 'the guide carries an Edge row');
    for (const row of labels) {
      assert.ok(
        typeof row === 'string' && row.trim() !== '',
        'every row carries its browser label',
      );
    }
    const guideReport = scanBrowserDetection(GUIDE_REL, GUIDE_SOURCE);
    assertScanClean(guideReport, 'the guide data file');
    const componentReport = scanBrowserDetection(
      COMPONENT_REL,
      COMPONENT_SOURCE,
    );
    assertScanClean(componentReport, 'the guidance rendering component');
    assert.deepEqual(guideReport.findings, []);
    assert.deepEqual(componentReport.findings, []);
  });

  it('E10: internal pages, flag names and step text are exact code points with no HTML escaping, trimming, case folding or link rewriting', () => {
    pinGuide(PARSED_GUIDE, 'the committed guide');
    const joinedSteps = Object.values(PARSED_GUIDE.guide)
      .flatMap((entry) => entry.rows.map((row) => row.step))
      .join('\n');
    for (const token of [
      'edge://flags',
      'edge://on-device-internals',
      'Prompt API',
      'Enabled',
      'On-device AI',
      'Settings > Copilot and AI',
    ]) {
      assert.ok(
        joinedSteps.includes(token),
        `${GUIDE_REL} does not carry the exact code points of ${label(token)}`,
      );
    }
    assert.equal(
      joinedSteps.includes('chrome://flags'),
      false,
      `${GUIDE_REL} prints chrome://flags that no captured statement states (C7, E6)`,
    );
    assert.equal(
      /&lt;|&gt;|&amp;|&#\d+;/.test(joinedSteps),
      false,
      `${GUIDE_REL} HTML-escapes a guide step rather than keeping its exact code points (E10)`,
    );
    for (const state of EXPECTED_GUIDE_STATES) {
      for (const row of PARSED_GUIDE.guide[state].rows) {
        assert.equal(
          row.step,
          row.step.trim(),
          `${GUIDE_REL} state ${state} row (${row.label}) trims its step text`,
        );
        assert.equal(
          row.label,
          row.label.trim(),
          `${GUIDE_REL} state ${state} row label is trimmed`,
        );
      }
    }
  });

  it('reports the captured sources, guidance states, row counts, labels and code-point readings', (t) => {
    pinGuide(PARSED_GUIDE, 'the committed guide');
    for (const source of PARSED_GUIDE.sources) {
      t.diagnostic(
        `source ${source.url}: status ${String(source.status)}, captured ${source.captured}, ${String(source.statements.length)} statement(s)`,
      );
    }
    for (const state of EXPECTED_GUIDE_STATES) {
      const entry = PARSED_GUIDE.guide[state];
      t.diagnostic(
        `state ${state}: ${String(entry.rows.length)} row(s) — ${entry.rows
          .map((row) => row.label)
          .join(', ')}`,
      );
    }
    t.diagnostic(
      `total rows: ${String(
        EXPECTED_GUIDE_STATES.reduce(
          (sum, state) => sum + PARSED_GUIDE.guide[state].rows.length,
          0,
        ),
      )}; code points: edge://flags, edge://on-device-internals, Prompt API, Enabled, On-device AI, Settings > Copilot and AI`,
    );
  });
});

// ------------------------------------------------------------------ the readers ----

describe('the shared pure guide and render readers', () => {
  it('readGuide and readGuidanceRender read the committed texts, answer deep-equal on a second call and write nothing into their answers', () => {
    const first = readGuide(GUIDE_SOURCE);
    const second = readGuide(GUIDE_SOURCE);
    assert.deepEqual(first, second);
    first.guide['no-prompt-api'].rows[0].step = 'mutated';
    assert.notEqual(
      readGuide(GUIDE_SOURCE).guide['no-prompt-api'].rows[0].step,
      'mutated',
      'readGuide answered from a shared result a caller could move',
    );

    const render = readGuidanceRender(COMPONENT_SOURCE);
    assert.deepEqual(render, readGuidanceRender(COMPONENT_SOURCE));
    assert.equal(render.selector.value, 'app-prompt-capability-guidance');
    assert.equal(render.className.name, 'PromptCapabilityGuidanceComponent');
    assert.equal(render.input.name, 'state');
    assert.deepEqual(
      render.testIds.map((entry) => entry.id),
      [
        'capability-guidance',
        'capability-guidance-missing',
        'capability-guidance-row',
        'capability-guidance-label',
        'capability-guidance-step',
        'capability-guidance-source',
        'capability-guidance-captured',
      ],
      `${COMPONENT_REL} must render under the seven test ids in order`,
    );
    render.testIds[0].id = 'mutated';
    assert.equal(
      readGuidanceRender(COMPONENT_SOURCE).testIds[0].id,
      'capability-guidance',
      'readGuidanceRender answered from a shared result a caller could move',
    );
  });

  it('masks comments and literals so a quotation is a citation and refuses an empty or comment-only search space by name', () => {
    const quotedGuide = [
      "// export const GUIDE_STATES = ['fake'];",
      'const citation = "export const GUIDE_STATES = [\'fake\']; export const PROMPT_CAPABILITY_GUIDE = {}; export const GUIDE_SOURCES = [];";',
      GUIDE_SOURCE,
    ].join('\n');
    const realGuide = readGuide(GUIDE_SOURCE);
    const readQuotedGuide = readGuide(quotedGuide);
    assert.deepEqual(readQuotedGuide.guideStates, realGuide.guideStates);
    assert.deepEqual(readQuotedGuide.guide, realGuide.guide);
    assert.deepEqual(readQuotedGuide.sources, realGuide.sources);

    const quotedRender = [
      "// selector: 'fake-selector';",
      'const citation = "selector: \'fake-selector\'; export class Fake {}";',
      COMPONENT_SOURCE,
    ].join('\n');
    const realRender = readGuidanceRender(COMPONENT_SOURCE);
    const readQuotedRender = readGuidanceRender(quotedRender);
    assert.equal(readQuotedRender.selector.value, realRender.selector.value);
    assert.equal(readQuotedRender.className.name, realRender.className.name);
    assert.deepEqual(
      readQuotedRender.testIds.map((entry) => entry.id),
      realRender.testIds.map((entry) => entry.id),
    );

    for (const reader of [readGuide, readGuidanceRender]) {
      reddensNaming(() => reader(''), `${reader.name} on an empty text`, [
        'empty or comment-only',
        reader.name,
      ]);
      reddensNaming(
        () => reader('// nothing here\n/* and nothing here either */\n'),
        `${reader.name} on a comment-only text`,
        ['empty or comment-only', reader.name],
      );
    }
    reddensNaming(
      () =>
        readGuide(
          'const citation = "export const GUIDE_STATES = [\'fake\'];";\n',
        ),
      'a declaration quoted only inside a literal',
      ['no GUIDE_STATES declaration in code'],
    );
    reddensNaming(
      () =>
        readGuidanceRender(
          'const citation = "selector: \'fake-selector\';";\n',
        ),
      'a selector quoted only inside a literal',
      ['no selector declaration in code'],
    );
    reddensNaming(
      () =>
        readGuidanceRender(
          "@Component({ selector: 'app-x' })\nconst notAClass = 1;\n",
        ),
      'a component text with no exported class',
      ['no exported class'],
    );
  });

  it('the readers module reads no file of its own, writes nothing and exposes both pure readers', () => {
    assert.match(
      READERS_SOURCE,
      /export function readGuide\s*\(/,
      `${READERS_REL} exports readGuide`,
    );
    assert.match(
      READERS_SOURCE,
      /export function readGuidanceRender\s*\(/,
      `${READERS_REL} exports readGuidanceRender`,
    );
    for (const forbidden of [
      /\bfrom\s+['"]node:fs['"]/,
      /\bfrom\s+['"]fs['"]/,
      /\brequire\s*\(/,
      /\bprocess\./,
      /\bfetch\s*\(/,
      /\breadFile\w*\b/,
      /\bwriteFile\w*\b/,
    ]) {
      assert.equal(
        forbidden.test(READERS_SOURCE),
        false,
        `${READERS_REL} names ${String(forbidden)} so it is not pure text reading`,
      );
    }
  });
});

// ------------------------------------------------------------------ the named mutants ----

describe('the named mutants redden naming the row, string or state they changed', () => {
  it('a row naming a page edit, an application-code change, a package install, a schematic or a file to create reddens naming the string and row it added', () => {
    const mutants = [
      {
        what: 'a page edit',
        anchor:
          "        step: 'The Prompt API model is downloaded separately the first time an origin uses the API.',",
        replacement:
          "        step: 'Edit the inspected page to expose the Prompt API.',",
        needles: [
          'model-downloadable',
          'row 2',
          'page edit',
          'Edit the inspected page',
        ],
      },
      {
        what: 'an application-code change',
        anchor:
          "        step: 'The Prompt API model is downloaded separately the first time an origin uses the API; keep the origin open until that first download finishes.',",
        replacement:
          "        step: 'Change the application code to call the Prompt API.',",
        needles: [
          'model-downloading',
          'row 1',
          'application-code change',
          'Change the application code',
        ],
      },
      {
        what: 'a package install',
        anchor:
          "        step: 'The Prompt API model is downloaded separately the first time an origin uses the API; retry after that download finishes.',",
        replacement:
          "        step: 'Install the prompt-api package with npm install for the Prompt API.',",
        needles: [
          'advertised-but-failing',
          'row 3',
          'package install',
          'npm install',
        ],
      },
      {
        what: 'a file to create',
        anchor:
          "        step: 'The Prompt API model downloads on the first call; wait for that first download to finish.',",
        replacement:
          "        step: 'Create a file that calls the Prompt API.',",
        needles: [
          'model-downloading',
          'row 2',
          'file to create',
          'Create a file',
        ],
      },
      {
        what: 'a schematic',
        anchor:
          "        step: 'The Prompt API model downloads on the first call.',",
        replacement:
          "        step: 'Run the ng generate schematic for the Prompt API.',",
        needles: ['model-downloadable', 'row 1', 'schematic', 'ng generate'],
      },
    ];
    for (const mutant of mutants) {
      const parsed = readGuide(
        mutate(GUIDE_SOURCE, mutant.anchor, mutant.replacement, mutant.what),
      );
      reddensNaming(
        () => pinGuide(parsed, mutant.what),
        mutant.what,
        mutant.needles,
      );
    }
  });

  it('an invented internal page or flag name the capture does not state reddens naming the token and row', () => {
    const inventedPage = readGuide(
      mutate(
        GUIDE_SOURCE,
        "        step: 'The Prompt API model downloads on the first call; wait for that first download to finish.',",
        "        step: 'Open edge://prompt-internals to check the Prompt API.',",
        'an invented internal page',
      ),
    );
    reddensNaming(
      () => pinGuide(inventedPage, 'an invented internal page'),
      'an invented internal page',
      ['model-downloading', 'row 2', 'edge://prompt-internals', 'E6'],
    );

    const inventedFlag = readGuide(
      mutate(
        GUIDE_SOURCE,
        "        step: 'The Prompt API model downloads on the first call; wait for that first download to finish.',",
        "        step: 'Open edge://flags, search Prompt API Preview, select Enabled, then restart Edge for the Prompt API.',",
        'an invented flag name',
      ),
    );
    reddensNaming(
      () => pinGuide(inventedFlag, 'an invented flag name'),
      'an invented flag name',
      ['model-downloading', 'row 2', 'Prompt API Preview', 'E6'],
    );

    const inventedChromePage = readGuide(
      mutate(
        GUIDE_SOURCE,
        "        step: 'The Prompt API model is downloaded separately the first time an origin uses the API.',",
        "        step: 'Open chrome://flags for the Prompt API model.',",
        'an invented Chrome internal page',
      ),
    );
    reddensNaming(
      () => pinGuide(inventedChromePage, 'an invented Chrome internal page'),
      'an internal page no Chrome capture states',
      ['model-downloadable', 'row 2', 'chrome://flags', 'E6'],
    );
  });

  it('rows reordered, merged or deduplicated redden naming the state and the row it moved', () => {
    const downloadableRows = EXPECTED_GUIDE['model-downloadable'].rows;
    const reordered = guideTextWithEntry(
      'model-downloadable',
      'model-downloading',
      EXPECTED_GUIDE['model-downloadable'].missing,
      [downloadableRows[1], downloadableRows[0]],
      'a reordered rows mutant',
    );
    reddensNaming(
      () => pinGuide(reordered, 'a reordered rows mutant'),
      'rows reordered',
      ['model-downloadable', 'row 1', 'label', 'Edge', 'E9'],
    );

    const merged = guideTextWithEntry(
      'model-downloadable',
      'model-downloading',
      EXPECTED_GUIDE['model-downloadable'].missing,
      [
        {
          label: 'Edge',
          step: `${downloadableRows[0].step} ${downloadableRows[1].step}`,
          source: EDGE_URL,
          captured: CAPTURED,
        },
      ],
      'a merged rows mutant',
    );
    reddensNaming(
      () => pinGuide(merged, 'a merged rows mutant'),
      'rows merged',
      ['model-downloadable', 'row', 'E9'],
    );

    const deduplicated = guideTextWithEntry(
      'no-prompt-api',
      'prompt-api-unavailable',
      EXPECTED_GUIDE['no-prompt-api'].missing,
      [EXPECTED_GUIDE['no-prompt-api'].rows[0]],
      'a deduplicated rows mutant',
    );
    reddensNaming(
      () => pinGuide(deduplicated, 'a deduplicated rows mutant'),
      'rows deduplicated by label',
      ['no-prompt-api', 'row(s)', 'E9'],
    );
  });

  it('a dropped label, source URL or capture date reddens naming the row and the field it lacks', () => {
    const labelDropped = readGuide(
      mutate(
        GUIDE_SOURCE,
        "      {\n        label: 'Chrome',\n        step: 'The Prompt API model is downloaded separately the first time an origin uses the API.',",
        "      {\n        step: 'The Prompt API model is downloaded separately the first time an origin uses the API.',",
        'a dropped label',
      ),
    );
    reddensNaming(
      () => pinGuide(labelDropped, 'a dropped label'),
      'a dropped row label',
      ['model-downloadable', 'row 2', 'label', 'E6'],
    );

    const sourceDropped = readGuide(
      mutate(
        GUIDE_SOURCE,
        "        source: 'https://developer.chrome.com/docs/ai/prompt-api',\n        captured: '2026-12-16',\n      },\n    ],\n  },\n  'model-downloading': {",
        "        captured: '2026-12-16',\n      },\n    ],\n  },\n  'model-downloading': {",
        'a dropped source URL',
      ),
    );
    reddensNaming(
      () => pinGuide(sourceDropped, 'a dropped source URL'),
      'a dropped row source',
      ['model-downloadable', 'row 2', 'source', 'E6'],
    );

    const capturedDropped = readGuide(
      mutate(
        GUIDE_SOURCE,
        "        source: 'https://developer.chrome.com/docs/ai/prompt-api',\n        captured: '2026-12-16',\n      },\n    ],\n  },\n  'model-downloading': {",
        "        source: 'https://developer.chrome.com/docs/ai/prompt-api',\n      },\n    ],\n  },\n  'model-downloading': {",
        'a dropped capture date',
      ),
    );
    reddensNaming(
      () => pinGuide(capturedDropped, 'a dropped capture date'),
      'a dropped row capture date',
      ['model-downloadable', 'row 2', 'captured', 'E6'],
    );

    const unknownSource = readGuide(
      mutate(
        GUIDE_SOURCE,
        "        step: 'The Prompt API model is downloaded separately the first time an origin uses the API.',\n        source: 'https://developer.chrome.com/docs/ai/prompt-api',",
        "        step: 'The Prompt API model is downloaded separately the first time an origin uses the API.',\n        source: 'https://example.test/uncaptured',",
        'a row source with no capture',
      ),
    );
    reddensNaming(
      () => pinGuide(unknownSource, 'a row source with no capture'),
      'a row URL with no capture',
      [
        'model-downloadable',
        'row 2',
        'https://example.test/uncaptured',
        'no GUIDE_SOURCES entry',
      ],
    );

    const changedStatement = readGuide(
      mutate(
        GUIDE_SOURCE,
        "      'states the same four answers for `LanguageModel.availability()`',",
        "      'an invented statement the capture does not hold',",
        'a changed captured statement',
      ),
    );
    reddensNaming(
      () => pinGuide(changedStatement, 'a changed captured statement'),
      'a source statement written from memory',
      ['https://developer.chrome.com/docs/ai/prompt-api', 'statements', 'E6'],
    );
  });

  it('a trimmed, case-folded or HTML-interpreted word reddens naming the row and the string it moved', () => {
    const trimmed = readGuide(
      mutate(
        GUIDE_SOURCE,
        "        step: 'The Prompt API model is downloaded separately the first time an origin uses the API.',",
        "        step: ' The Prompt API model is downloaded separately the first time an origin uses the API. ',",
        'a trimmed step',
      ),
    );
    reddensNaming(() => pinGuide(trimmed, 'a trimmed step'), 'a trimmed word', [
      'model-downloadable',
      'row 2',
      'step',
      'E10',
    ]);

    const noPromptRows = EXPECTED_GUIDE['no-prompt-api'].rows;
    const folded = guideTextWithEntry(
      'no-prompt-api',
      'prompt-api-unavailable',
      EXPECTED_GUIDE['no-prompt-api'].missing,
      [
        {
          ...noPromptRows[0],
          step: noPromptRows[0].step.toLowerCase(),
        },
        noPromptRows[1],
        noPromptRows[2],
      ],
      'a case-folded step',
    );
    reddensNaming(
      () => pinGuide(folded, 'a case-folded step'),
      'a case-folded word',
      ['no-prompt-api', 'row 1', 'Prompt API', 'E10'],
    );

    const htmlEscaped = guideTextWithEntry(
      'no-prompt-api',
      'prompt-api-unavailable',
      EXPECTED_GUIDE['no-prompt-api'].missing,
      [
        noPromptRows[0],
        noPromptRows[1],
        {
          ...noPromptRows[2],
          step: noPromptRows[2].step.replace('>', '&gt;'),
        },
      ],
      'an HTML-escaped step',
    );
    reddensNaming(
      () => pinGuide(htmlEscaped, 'an HTML-escaped step'),
      'an HTML-interpreted word',
      ['no-prompt-api', 'row 3', 'HTML entity', 'E10'],
    );
  });

  it('a browser detection token added to the guide or the component reddens naming the file and the token, while a quotation in a comment or literal stays a citation', () => {
    const additions = [
      ['navigator read', 'const probe = navigator.userAgent;', ['navigator']],
      [
        'CDK platform read',
        "import { Platform } from '@angular/cdk/platform';",
        ['Platform'],
      ],
      ['DOM read', 'const probe = document.body;', ['document']],
      [
        'address read',
        "const probe = new URL('https://example.invalid');",
        ['URL'],
      ],
    ];
    for (const [what, line, needles] of additions) {
      const guideMutant = mutate(
        GUIDE_SOURCE,
        'export const GUIDE_STATES = [',
        `${line}\nexport const GUIDE_STATES = [`,
        `${what} in the guide`,
      );
      reddensNaming(
        () =>
          assertScanClean(scanBrowserDetection(GUIDE_REL, guideMutant), what),
        `${what} in the guide`,
        [GUIDE_REL, ...needles],
      );
      const componentMutant = mutate(
        COMPONENT_SOURCE,
        '@Component({',
        `${line}\n@Component({`,
        `${what} in the component`,
      );
      reddensNaming(
        () =>
          assertScanClean(
            scanBrowserDetection(COMPONENT_REL, componentMutant),
            what,
          ),
        `${what} in the component`,
        [COMPONENT_REL, ...needles],
      );
    }

    const quoted = [
      GUIDE_SOURCE,
      '// navigator.userAgent Platform document document.body',
      "const citation = 'navigator.userAgent Platform document new URL https://example.invalid';",
    ].join('\n');
    assert.deepEqual(
      scanBrowserDetection(GUIDE_REL, quoted).findings,
      [],
      'a quotation in a comment or literal is a citation rather than a browser-detection read',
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
        `${rel} moved during this run: every mutant is applied to an in-memory copy and the tree is never written`,
      );
    }
    assert.equal(
      readFileSync(join(ROOT, ...GUIDE_REL.split('/')), 'utf8'),
      GUIDE_SOURCE,
      `${GUIDE_REL} differs from the committed text this suite loaded`,
    );
    assert.equal(
      readFileSync(join(ROOT, ...COMPONENT_REL.split('/')), 'utf8'),
      COMPONENT_SOURCE,
      `${COMPONENT_REL} differs from the committed text this suite loaded`,
    );
    assert.ok(
      SELF_SOURCE.includes('E6:') &&
        SELF_SOURCE.includes('E7:') &&
        SELF_SOURCE.includes('E8:') &&
        SELF_SOURCE.includes('E9:') &&
        SELF_SOURCE.includes('E10:'),
      `${SELF_REL} must carry the named E6-E10 tests`,
    );
  });
});
