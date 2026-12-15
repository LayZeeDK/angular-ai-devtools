// M075 T005 — SC3: the mutants that prove each criterion's check bites, and the scanner that holds
// the detection to the one documented global.
//
// The detection boundary is measured, not asserted from prose. `research/04-ecosystem.md:107-108`
// names `window.__STORYBOOK_PREVIEW__` as the one documented global and records
// `__STORYBOOK_STORY_STORE__` as a proxy over `__STORYBOOK_PREVIEW__.storyStore`; the four files the
// detection and read path is made of are the join `extension/storybook-index.js`, the MAIN-world
// reader `extension/storybook-preview.js`, the isolated relay `extension/relay.js` and the
// background `extension/background.js`, and this suite scans exactly those four for every way the
// path could leave the one global: a URL-shaped signal, a network call, the second client global at
// any occurrence and any other Storybook global used as a detection key.
//
// What this suite pins, each with the defect it names:
//
//   E11  the detection key is the exact identifier `window.__STORYBOOK_PREVIEW__` and no second
//        global is named as a detection key in the join, the reader, the relay or the background —
//        `__STORYBOOK_CLIENT_API__` at any occurrence and `__STORYBOOK_STORY_STORE__` anywhere but
//        as the preview global's own property each redden naming the global and the file it was
//        found in. An empty or missing search space is an error naming the file, never a pass.
//   E12  the scan finds no `iframe.html`, `index.json`, `stories.json` or `/mcp` match and no
//        `fetch(`, `XMLHttpRequest` or `sendBeacon` anywhere in the four files, and a masked signal
//        added to a mutant copy reddens naming what it found and the file it found it in — proved
//        against the untouched files first, so a scan that passes for the wrong reason reddens here.
//   SC1  an in-memory copy of the join that fabricates the count — one more, a literal, or the count
//        of unique titles — reddens the landed join suite in a throwaway copy, naming the number it
//        reported against the index's own length (E2, N1).
//   SC2  an in-memory copy of the join that answers an empty list and count 0 where an absence
//        belongs reddens the landed join suite, naming the absence it replaced (E8, N3).
//   SC3  an in-memory copy of the reader that adds a URL check, an `index.json` fetch or a
//        `__STORYBOOK_STORY_STORE__` detection key reddens the scan and the landed reader suite,
//        naming `window.__STORYBOOK_PREVIEW__`, the global it bypassed (N2, N4).
//   E13  no declaration in `extension/manifest.json` carries `all_frames` or `match_about_blank`,
//        the pin at `extension/manifest.test.mjs:204-218` is read and unweakened, and a page whose
//        main frame carries no global is not detected from a child frame.
//   N4   the isolated relay reads no page JS property and forwards the new event by its name, and
//        the background holds `angular-ai:storybook-index` by name in its forwarded types.
//   AC5  every mutation is applied to an in-memory copy or to a throwaway copy under the OS temp
//        directory removed in `finally`; the tree is never mutated, and the last test proves every
//        real file's bytes unchanged and every throwaway copy gone.
//
// The mutants that already ship beside this suite are pointed at rather than duplicated: the join's
// own suite holds the count and absence mutants (AC3, AC4), the reader's suite holds the one-global
// scan (AC7), and the pane's suite holds the doctored fact. This suite proves the same mutations
// redden those suites and names the mutants it points at.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';
import { createContext, runInContext } from 'node:vm';

const SELF_PATH = fileURLToPath(import.meta.url);
const ROOT = join(dirname(SELF_PATH), '..');

/** The four files the detection and read path is made of, and no fifth. */
const JOIN_REL = 'extension/storybook-index.js';
const READER_REL = 'extension/storybook-preview.js';
const RELAY_REL = 'extension/relay.js';
const BACKGROUND_REL = 'extension/background.js';
const DETECTION_PATH = [JOIN_REL, READER_REL, RELAY_REL, BACKGROUND_REL];

/** The declaration the frame boundary is read from, and the suite that already pins it. */
const MANIFEST_REL = 'extension/manifest.json';
const MANIFEST_SUITE_REL = 'extension/manifest.test.mjs';

/** The suites this task points at rather than copies, and the record the join is held to. */
const JOIN_SUITE_REL = 'scripts/storybook-index.test.mjs';
const READER_SUITE_REL = 'scripts/storybook-reader.test.mjs';
const PANEL_SUITE_REL = 'apps/angular-ai-devtools/src/app/panel-demo.spec.ts';
const GATE_INTEGRITY_SUITE_REL = 'scripts/gate-integrity.test.mjs';
const RECORD_REL = 'research/raw/m075-storybook-preview.json';

/** The one documented global, as its own name and as the identifier it is read by. */
const ONE_GLOBAL = 'window.__STORYBOOK_PREVIEW__';
const ONE_GLOBAL_IDENTIFIER = '__STORYBOOK_PREVIEW__';
const STORY_STORE_GLOBAL = '__STORYBOOK_STORY_STORE__';
const CLIENT_API_GLOBAL = '__STORYBOOK_CLIENT_API__';
const EVENT_NAME = 'angular-ai:storybook-index';

/** The six shipped relayed types, beside the seventh the relay and the background carry. */
const SHIPPED_RELAYED_TYPES = [
  'angular-ai:record',
  'angular-ai:state',
  'angular-ai:di-graph',
  'angular-ai:error-capture',
  'angular-ai:picker-state',
  'angular-ai:picked',
];

/**
 * The URL-shaped signals the detection path may never name, built from their parts so this suite's
 * own source carries no such pattern either.
 */
const URL_SIGNALS = [
  ['iframe', '.html'].join(''),
  ['index', '.json'].join(''),
  ['stories', '.json'].join(''),
  ['/', 'mcp'].join(''),
];

/** The network calls the detection path may never name. */
const NETWORK_CALLS = [
  { name: 'fetch(', pattern: /\bfetch\s*\(/ },
  { name: 'XMLHttpRequest', pattern: /\bXMLHttpRequest\b/ },
  { name: 'sendBeacon', pattern: /\bsendBeacon\b/ },
];

/** A URL that looks like a Storybook preview, built from parts for the same reason as above. */
const STORYBOOK_LOOKING_URL = [
  ['http', '://'].join(''),
  '127.0.0.1:6006/',
  URL_SIGNALS[0],
  '?id=storybook-fixture--default',
].join('');

/** The six keys every announced answer carries and no seventh. */
const ANSWER_KEYS = [
  'count',
  'observed',
  'reason',
  'source',
  'state',
  'stories',
];

/** @param {string | Buffer} bytes @returns {string} */
function sha256(bytes) {
  return createHash('sha256').update(bytes).digest('hex');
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
    `${rel} does not exist, so the search space cannot be read around it: a missing file is an error naming the file, never a pass (E12)`,
  );
  const text = readFileSync(full, 'utf8');
  assert.notEqual(
    text.trim(),
    '',
    `${rel} is empty, so the search space is empty at ${rel}: an empty search space is an error naming the file, never a pass (E12)`,
  );
  return text;
}

const SELF_SOURCE = readFileSync(SELF_PATH, 'utf8');
const JOIN_SOURCE = committedText(JOIN_REL);
const READER_SOURCE = committedText(READER_REL);
const RELAY_SOURCE = committedText(RELAY_REL);
const BACKGROUND_SOURCE = committedText(BACKGROUND_REL);
const MANIFEST_TEXT = committedText(MANIFEST_REL);
const MANIFEST = JSON.parse(MANIFEST_TEXT);
const MANIFEST_SUITE_SOURCE = committedText(MANIFEST_SUITE_REL);
const JOIN_SUITE_SOURCE = committedText(JOIN_SUITE_REL);
const READER_SUITE_SOURCE = committedText(READER_SUITE_REL);
const PANEL_SUITE_SOURCE = committedText(PANEL_SUITE_REL);
const GATE_INTEGRITY_SOURCE = committedText(GATE_INTEGRITY_SUITE_REL);
const RECORD_TEXT = committedText(RECORD_REL);
const RECORD = JSON.parse(RECORD_TEXT);

/** Every real file this suite reads, hashed at load so the last test can prove none of them moved. */
const REAL_FILES = [
  JOIN_REL,
  READER_REL,
  RELAY_REL,
  BACKGROUND_REL,
  MANIFEST_REL,
  MANIFEST_SUITE_REL,
  JOIN_SUITE_REL,
  READER_SUITE_REL,
  PANEL_SUITE_REL,
  GATE_INTEGRITY_SUITE_REL,
  RECORD_REL,
];
const SHA_AT_LOAD = new Map(
  REAL_FILES.map((rel) => [
    rel,
    sha256(readFileSync(join(ROOT, ...rel.split('/')))),
  ]),
);

/** Every throwaway copy this suite made, so the last test can prove each one is gone. */
const THROWAWAY_ROOTS = [];

/**
 * The module text with its comments removed, so a token scan reads code and not prose: the three
 * files name `__STORYBOOK_STORY_STORE__` in their header comments and that is not a detection key.
 * @param {string} source
 * @returns {string}
 */
function stripComments(source) {
  // Comment stripping that reads string literals whole: the two slashes of an address are not the
  // start of a comment, and a signal that sat inside a quoted URL would otherwise be erased by the
  // scan that is supposed to find it.
  let kept = '';
  let index = 0;
  let quote = null;
  while (index < source.length) {
    const character = source[index];
    const following = source[index + 1];
    if (quote !== null) {
      kept += character;
      if (character === '\\') {
        kept += following === undefined ? '' : following;
        index += 2;
        continue;
      }
      if (character === quote) quote = null;
      index += 1;
      continue;
    }
    if (character === '/' && following === '*') {
      const end = source.indexOf('*/', index + 2);
      index = end === -1 ? source.length : end + 2;
      continue;
    }
    if (character === '/' && following === '/') {
      const end = source.indexOf('\n', index);
      index = end === -1 ? source.length : end;
      continue;
    }
    if (character === "'" || character === '"' || character === '`') {
      quote = character;
    }
    kept += character;
    index += 1;
  }
  return kept;
}

/** @param {any} value @returns {string} */
function label(value) {
  const written = JSON.stringify(value);
  return written === undefined ? String(value) : written;
}

// -------------------------------------------------------------- the one-global scanner ----

const STORYBOOK_GLOBAL = /__STORYBOOK_[A-Z0-9_]+/g;

/**
 * The scan E12 rests on: every way the detection or read path could leave the one documented
 * global, over the files it is handed and over those files only.
 *
 * It refuses by name rather than passing over nothing: no file at all, an entry with no path, a
 * file that was not read, an empty file and a file carrying no code once its comments are stripped
 * are each an error naming the file. `findings` names what was found and the file it was found in;
 * `reads` names the files that read the one global, and `allowedStore` the files that reach the
 * story store as that global's own property and nowhere else.
 *
 * @param {Array<{ path: string, source: unknown }>} entries
 * @returns {{ examined: string[], reads: string[], allowedStore: string[], findings: Array<{ path: string, kind: string, found: string }> }}
 */
function scanDetection(entries) {
  if (!Array.isArray(entries) || entries.length === 0) {
    throw new Error(
      'the detection scan was handed no file to examine: an empty search space is an error naming the file, never a pass (E12)',
    );
  }
  /** @type {Array<{ path: string, kind: string, found: string }>} */
  const findings = [];
  const examined = [];
  const reads = new Set();
  const allowedStore = new Set();
  for (const entry of entries) {
    const path = entry?.path;
    if (typeof path !== 'string' || path === '') {
      throw new Error(
        `the detection scan was handed an entry with no path: the search space cannot be named file by file, and an unnamed search space is an error naming the file, never a pass (E12)`,
      );
    }
    examined.push(path);
    if (typeof entry.source !== 'string') {
      throw new Error(
        `${path} was not read: the search space is missing ${path}, and a missing file is an error naming the file, never a pass (E12)`,
      );
    }
    if (entry.source.trim() === '') {
      throw new Error(
        `${path} is empty: the search space is empty at ${path}, and an empty search space is an error naming the file, never a pass (E12)`,
      );
    }
    const body = stripComments(entry.source);
    if (body.trim() === '') {
      throw new Error(
        `${path} carries no code once its comments are stripped: the search space is empty at ${path}, and an empty search space is an error naming the file, never a pass (E12)`,
      );
    }
    for (const signal of URL_SIGNALS) {
      if (body.includes(signal)) {
        findings.push({
          path: path,
          kind: 'the URL-shaped signal',
          found: signal,
        });
      }
    }
    for (const call of NETWORK_CALLS) {
      const match = call.pattern.exec(body);
      if (match !== null) {
        findings.push({
          path: path,
          kind: `the network call ${call.name}`,
          found: match[0],
        });
      }
    }
    STORYBOOK_GLOBAL.lastIndex = 0;
    let match = STORYBOOK_GLOBAL.exec(body);
    while (match !== null) {
      const name = match[0];
      const before = body.slice(0, match.index);
      if (name === ONE_GLOBAL_IDENTIFIER) {
        reads.add(path);
      } else if (name === CLIENT_API_GLOBAL) {
        findings.push({
          path: path,
          kind: 'the second Storybook client global',
          found: name,
        });
      } else if (
        name === STORY_STORE_GLOBAL &&
        before.endsWith(ONE_GLOBAL_IDENTIFIER + '.')
      ) {
        allowedStore.add(path);
      } else {
        findings.push({
          path: path,
          kind: 'a second Storybook global named as a detection key',
          found: name,
        });
      }
      match = STORYBOOK_GLOBAL.exec(body);
    }
  }
  return {
    examined: examined,
    reads: [...reads].sort(),
    allowedStore: [...allowedStore].sort(),
    findings: findings,
  };
}

/** One finding, written with what was found, the file it was found in and the global it bypassed. */
function findingMessage(finding) {
  return (
    `${finding.path} names ${finding.kind} ${JSON.stringify(finding.found)} — ` +
    `the detection path reads the one documented global ${ONE_GLOBAL} and nothing else: no URL, ` +
    'no index fetch and no second global is a detection key (E11, E12)'
  );
}

/**
 * The scan's pin: the four detection-path files were examined, the one global is read by the join
 * and the reader and no other file, and nothing was found. A finding reddens naming the file it was
 * found in, what it found there and the global the path reads instead.
 * @param {{ examined: string[], reads: string[], allowedStore: string[], findings: Array<{ path: string, kind: string, found: string }> }} report
 */
function pinDetectionClean(report) {
  assert.deepEqual(
    [...report.examined].sort(),
    [...DETECTION_PATH].sort(),
    `the scan examined ${JSON.stringify(report.examined)} where the detection path is the four files ${JSON.stringify(DETECTION_PATH)}: an empty or short search space is an error naming the file, never a pass (E12)`,
  );
  if (report.findings.length > 0) {
    assert.fail(report.findings.map(findingMessage).join('\n'));
  }
  assert.deepEqual(
    report.reads,
    [JOIN_REL, READER_REL].sort(),
    `the scan found ${ONE_GLOBAL} read in ${JSON.stringify(report.reads)} where the join and the reader are the files that read it: the detection key is the exact identifier ${ONE_GLOBAL} and no other global is named as one (E11)`,
  );
}

/** The search space this suite's scan examines, read from the tree as it stands. */
function detectionSearchSpace() {
  return DETECTION_PATH.map((path) => ({
    path: path,
    source: committedText(path),
  }));
}

/** One probe line appended to a copy of a file, so the text-level scan has something to find. */
function withProbe(source, probe) {
  return `${source}\nvar m075DetectionProbe = ${probe};\n`;
}

/**
 * A copy of `source` with one anchored substitution, refused unless the anchor appears exactly
 * once: a mutant whose anchor moved is restated rather than silently skipped.
 * @param {string} source
 * @param {string} what
 * @param {string} anchor
 * @param {string} replacement
 */
function mutate(source, what, anchor, replacement) {
  const occurrences = source.split(anchor).length - 1;
  assert.equal(
    occurrences,
    1,
    `the ${what} mutation anchor must appear once in the file it mutates; it appears ${String(occurrences)} time(s) — restate the mutant instead of deleting it`,
  );
  const mutated = source.replace(anchor, replacement);
  assert.notEqual(mutated, source, `the ${what} mutation must change the text`);
  return mutated;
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
    failure instanceof Error,
    `"${defect}" passed its pin, so the mutation is not caught and the pin proves nothing`,
  );
  return failure;
}

// ------------------------------------------------------------- the reader in a sandbox ----

/**
 * Boots the committed join and reader in one `node:vm` context with a stub window, a deterministic
 * timer queue and a stub CustomEvent, the way the MAIN world carries them. `location` and `frames`
 * are attached to the page window where a case measures what a URL or a child frame would say.
 */
function bootReader({
  readerSource = READER_SOURCE,
  joinSource = JOIN_SOURCE,
  preview,
  carried = true,
  locationHref = null,
  frames = null,
} = {}) {
  const events = [];
  const listeners = {};
  const timers = new Map();
  let nextTimerId = 1;
  let now = 0;

  const sandbox = {
    console: { log() {}, warn() {}, error() {} },
    addEventListener(type, handler) {
      (listeners[type] = listeners[type] || []).push(handler);
    },
    removeEventListener(type, handler) {
      listeners[type] = (listeners[type] || []).filter((cb) => cb !== handler);
    },
    dispatchEvent(event) {
      events.push(event);
      return true;
    },
    setTimeout(handler, delay) {
      const id = nextTimerId;
      nextTimerId += 1;
      timers.set(id, { id: id, at: now + delay, handler: handler });
      return id;
    },
    clearTimeout(id) {
      timers.delete(id);
    },
  };
  class SandboxCustomEvent {
    constructor(type, init) {
      this.type = type;
      this.detail = init && init.detail !== undefined ? init.detail : null;
    }
  }
  sandbox.CustomEvent = SandboxCustomEvent;
  sandbox.window = sandbox;
  sandbox.globalThis = sandbox;
  if (locationHref !== null) sandbox.location = { href: locationHref };
  if (frames !== null) sandbox.frames = frames;
  if (carried) sandbox.__STORYBOOK_PREVIEW__ = preview;

  const context = createContext(sandbox);
  runInContext(joinSource, context, { filename: JOIN_REL });
  runInContext(readerSource, context, { filename: READER_REL });

  /** The next timer due at or before `target`, in insertion order at equal times. */
  function nextDue(target) {
    let next = null;
    for (const timer of timers.values()) {
      if (timer.at > target) continue;
      if (
        next === null ||
        timer.at < next.at ||
        (timer.at === next.at && timer.id < next.id)
      ) {
        next = timer;
      }
    }
    return next;
  }

  /** Advances the deterministic clock, firing every timer due at or before the new instant. */
  function advance(by) {
    const target = now + by;
    let guard = 0;
    while (guard < 10000) {
      guard += 1;
      const next = nextDue(target);
      if (next === null) break;
      timers.delete(next.id);
      now = next.at;
      next.handler();
    }
    now = target;
  }

  return {
    sandbox: sandbox,
    events: events,
    advance: advance,
    pendingTimers: () => timers.size,
    answer: () =>
      events.length === 0
        ? undefined
        : JSON.parse(JSON.stringify(events[events.length - 1].detail)),
    eventTypes: () => events.map((event) => event.type),
  };
}

/** The recorded fixture's story index, read from the record T001 wrote. */
function fixtureIndex() {
  const index = RECORD?.fixture?.storyIndex;
  assert.ok(
    Array.isArray(index),
    `${RECORD_REL} carries no fixture.storyIndex list, so the recorded fixture this suite reads is missing`,
  );
  return index;
}

/** A preview global whose own storyStore carries the index, the fixture page's measured shape. */
function previewOf(index) {
  return { storyStore: { index: index } };
}

/** The six-key pin: exactly the contract's six fields, no seventh. */
function pinAnswerShape(answer, what) {
  assert.ok(
    answer !== null && typeof answer === 'object' && !Array.isArray(answer),
    `${what}: the reader announced ${label(answer)} where one answer object belongs`,
  );
  assert.deepEqual(
    Object.keys(answer).sort(),
    ANSWER_KEYS,
    `${what}: the announced answer carries ${label(Object.keys(answer).sort())} where the join's six contract keys are ${label(ANSWER_KEYS)}`,
  );
}

/**
 * The index pin: a page whose main frame carries the one global answers the index answer, with the
 * global's own name, the index's own count and the index's own rows in the index's own order.
 */
function pinIndexAnswer(answer, index, what) {
  pinAnswerShape(answer, what);
  assert.equal(
    answer.state,
    'index',
    `${what}: a page whose main frame carries ${ONE_GLOBAL} answered state ${label(answer.state)} (reason ${label(answer.reason)}) where the index of ${String(index.length)} story(ies) belongs — the detection key is the exact identifier ${ONE_GLOBAL} and no second global is one (E11, E12)`,
  );
  assert.equal(
    answer.source,
    ONE_GLOBAL,
    `${what}: the index answer names the source ${label(ONE_GLOBAL)} and it names ${label(answer.source)} (E11)`,
  );
  assert.equal(
    answer.count,
    index.length,
    `${what}: the announced count is ${label(answer.count)} where the index's own length is ${String(index.length)} — the count is the index's own length, never a number the path writes (E2, N1)`,
  );
  assert.deepEqual(
    answer.stories,
    index.map((entry) => ({ id: entry.id, title: entry.title })),
    `${what}: the announced rows are the index's own rows in the index's own order, each with its own id and title as carried (E3, E5)`,
  );
  assert.equal(
    answer.reason,
    null,
    `${what}: the index answer names no reason and it names ${label(answer.reason)}`,
  );
}

/**
 * The absence pin: a page whose main frame carries no global answers the named absence — no source,
 * no count and never count 0, no story row and never an empty story list.
 */
function pinAbsentAnswer(answer, reasonWord, what) {
  pinAnswerShape(answer, what);
  const expectedState =
    reasonWord === 'no-storybook-preview-global'
      ? 'storybook-absent'
      : 'index-unreadable';
  assert.equal(
    answer.state,
    expectedState,
    `${what}: a page whose main frame carries no ${ONE_GLOBAL} answered state ${label(answer.state)} (count ${label(answer.count)}, stories ${label(answer.stories)}) where the named absence ${label(reasonWord)} belongs — detection is by ${ONE_GLOBAL} and no URL, no index fetch and no second global is the key (E8, E11, E12, N3)`,
  );
  assert.equal(
    answer.reason,
    reasonWord,
    `${what}: the announced reason is ${label(answer.reason)} where the absence ${label(reasonWord)} belongs — an empty story list or count 0 never stands in place of the named absence ${label(reasonWord)} (N3)`,
  );
  assert.equal(
    answer.source,
    null,
    `${what}: an absence names no source, and it names ${label(answer.source)}`,
  );
  assert.equal(
    answer.count,
    null,
    `${what}: an absence states no count and never count 0, and it states ${label(answer.count)} — the absence ${label(reasonWord)} is never replaced by count 0 (N3)`,
  );
  assert.equal(
    answer.stories,
    null,
    `${what}: an absence states no story row and never an empty story list, and it states ${label(answer.stories)} (N3)`,
  );
}

// ------------------------------------------------------------- the landed suites, re-run ----

/**
 * Runs one landed suite in a throwaway copy of the files it reads, under the OS temp directory and
 * removed in `finally`. `mutation` replaces one file's text in the copy, so the mutant is a real
 * run of a real suite over a mutated source and the tree itself is never written.
 *
 * @param {string} suite the landed suite, run with `node --test` from the throwaway root
 * @param {string[]} copies the files the suite reads, at the layout it reads them from
 * @param {{ rel: string, apply: (text: string) => string } | null} mutation
 * @returns {{ status: number | null, output: string, flat: string }}
 */
function runSuiteInCopy(suite, copies, mutation) {
  const root = mkdtempSync(join(tmpdir(), 'm075-storybook-mutants-'));
  THROWAWAY_ROOTS.push(root);
  try {
    for (const rel of copies) {
      const to = join(root, ...rel.split('/'));
      mkdirSync(dirname(to), { recursive: true });
      const text =
        mutation !== null && mutation.rel === rel
          ? mutation.apply(committedText(rel))
          : committedText(rel);
      writeFileSync(to, text, 'utf8');
    }
    const env = { ...process.env };
    for (const key of Object.keys(env)) {
      if (key.startsWith('NODE_TEST_')) delete env[key];
    }
    const result = spawnSync(
      process.execPath,
      ['--test', '--test-reporter=spec', suite],
      { cwd: root, env, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 },
    );
    assert.ok(
      result.error === undefined,
      `node --test could not run ${suite} in the throwaway copy: ${String(result.error)}`,
    );
    const output = `${result.stdout ?? ''}\n${result.stderr ?? ''}`;
    return {
      status: result.status,
      output: output,
      flat: output.replace(/\s+/g, ' '),
    };
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}

/** The three files the landed join suite reads. */
const JOIN_SUITE_COPIES = [JOIN_SUITE_REL, JOIN_REL, RECORD_REL];

/** The four files the landed reader suite reads. */
const READER_SUITE_COPIES = [
  READER_SUITE_REL,
  JOIN_REL,
  READER_REL,
  RECORD_REL,
];

/**
 * The count mutants the landed join suite's count pin must catch, each naming the number the
 * mutant reported against the index's own length (E2, N1).
 */
const COUNT_MUTANTS = [
  {
    name: 'a count of one more than the index carries',
    anchor:
      '    return answer(INDEX, SOURCE, read.length, read.rows, null, observed);',
    replacement:
      '    return answer(INDEX, SOURCE, read.length + 1, read.rows, null, observed);',
    reported: "the join reports count 4 where the index's own length is 3",
  },
  {
    name: 'a literal count',
    anchor:
      '    return answer(INDEX, SOURCE, read.length, read.rows, null, observed);',
    replacement:
      '    return answer(INDEX, SOURCE, 3, read.rows, null, observed);',
    reported: "the join reports count 3 where the index's own length is 2",
  },
  {
    name: 'the count of unique titles',
    anchor:
      '    return answer(INDEX, SOURCE, read.length, read.rows, null, observed);',
    replacement:
      '    return answer(INDEX, SOURCE, new Set(read.rows.map((row) => row.title)).size, read.rows, null, observed);',
    reported: "the join reports count 2 where the index's own length is 3",
  },
];

/** The two absences the landed join suite's absence pin holds, each named by its own word (E8, N3). */
const ABSENCE_MUTANTS = [
  {
    name: 'no-storybook-preview-global',
    anchor: `    if (carried !== true) {
      return answer(
        STORYBOOK_ABSENT,
        null,
        null,
        null,
        NO_STORYBOOK_PREVIEW_GLOBAL,
        observed,
      );
    }`,
    replacement: `    if (carried !== true) {
      return answer(INDEX, SOURCE, 0, [], null, observed);
    }`,
    reasonWord: 'no-storybook-preview-global',
  },
  {
    name: 'story-index-unreadable',
    anchor: `    if (read === null) {
      return answer(
        INDEX_UNREADABLE,
        null,
        null,
        null,
        STORY_INDEX_UNREADABLE,
        observed,
      );
    }`,
    replacement: `    if (read === null) {
      return answer(INDEX, SOURCE, 0, [], null, observed);
    }`,
    reasonWord: 'story-index-unreadable',
  },
];

// ---------------------------------------------------------------- the frame boundary ----

/**
 * The frame boundary's manifest pin: no declaration carries `all_frames` or `match_about_blank`, so
 * the reading is of the page's own main frame and never of a child preview iframe (AR-5, E13).
 * @param {any} manifest
 * @param {string} what
 */
function pinManifestFrames(manifest, what) {
  assert.ok(
    manifest !== null && typeof manifest === 'object',
    `${what}: the manifest is ${label(manifest)} where the extension's JSON declaration belongs`,
  );
  const declarations = manifest.content_scripts;
  assert.ok(
    Array.isArray(declarations) && declarations.length === 3,
    `${what}: the manifest declares ${label(declarations)} content-script declaration(s) where the shipped extension declares three: the frame boundary is read off every one of them (E13)`,
  );
  for (let index = 0; index < declarations.length; index += 1) {
    const declaration = declarations[index];
    assert.ok(
      !('all_frames' in declaration),
      `${what}: declaration ${String(index + 1)} (${label(declaration?.js)}) carries all_frames — AR-5: one frame, so ${ONE_GLOBAL} is read from the page's own main frame and never from a child preview iframe (E13)`,
    );
    assert.ok(
      !('match_about_blank' in declaration),
      `${what}: declaration ${String(index + 1)} (${label(declaration?.js)}) carries match_about_blank — the reading is of the page's own main frame and ${ONE_GLOBAL} is the only key (E13)`,
    );
  }
  assert.ok(
    !('all_frames' in manifest),
    `${what}: the manifest itself carries all_frames — AR-5: one frame, and ${ONE_GLOBAL} is read in the main frame only (E13)`,
  );
  assert.ok(
    !('match_about_blank' in manifest),
    `${what}: the manifest itself carries match_about_blank, and the frame boundary admits neither (E13)`,
  );
}

/** The line range the shipped manifest suite pins the frame boundary at. */
const MANIFEST_PIN_START = 204;
const MANIFEST_PIN_END = 218;

/**
 * The pin at `extension/manifest.test.mjs:204-218`, read and held unweakened: the test that sets
 * neither `all_frames` nor `match_about_blank` anywhere is there, it asserts both names against
 * every declaration and against the manifest itself, and no other copy of the pin is left in the
 * suite for a weakened one to hide behind (E13).
 * @param {string} source the manifest suite's text
 */
function pinManifestSuiteUnweakened(source) {
  const lines = source.split('\n');
  const pinText = lines
    .slice(MANIFEST_PIN_START - 1, MANIFEST_PIN_END)
    .join('\n');
  const pinned = [
    "it('sets neither all_frames nor match_about_blank anywhere'",
    "!('all_frames' in declaration),",
    "'no declaration may set all_frames (AR-5: one frame)',",
    "!('all_frames' in MANIFEST),",
    "'the manifest itself may not set all_frames',",
  ];
  for (const fragment of pinned) {
    assert.ok(
      pinText.includes(fragment),
      `${MANIFEST_SUITE_REL}:${String(MANIFEST_PIN_START)}-${String(MANIFEST_PIN_END)} no longer carries ${JSON.stringify(fragment)} — the pin that sets neither all_frames nor match_about_blank anywhere is weakened, and the frame boundary ${ONE_GLOBAL} is read behind (AR-5, E13)`,
    );
  }
  assert.equal(
    source.split("!('all_frames' in").length - 1,
    2,
    `${MANIFEST_SUITE_REL} asserts all_frames absent ${String(source.split("!('all_frames' in").length - 1)} time(s) where the pin asserts it against every declaration and against the manifest itself (2) — a weakened pin reads as clean (E13)`,
  );
  assert.equal(
    source.split("!('match_about_blank' in").length - 1,
    2,
    `${MANIFEST_SUITE_REL} asserts match_about_blank absent ${String(source.split("!('match_about_blank' in").length - 1)} time(s) where the pin asserts it against every declaration and against the manifest itself (2) (E13)`,
  );
  assert.equal(
    source.split('sets neither all_frames nor match_about_blank anywhere')
      .length - 1,
    1,
    `${MANIFEST_SUITE_REL} declares the all_frames pin ${String(source.split('sets neither all_frames nor match_about_blank anywhere').length - 1)} time(s) where it is one pin (E13)`,
  );
  return pinText;
}

// ---------------------------------------------------------------------- the relay and background ----

/**
 * The relay's pin: the isolated hop reads no page Storybook property and carries the new event by
 * its name, with the payload as received (N4).
 * @param {string} source
 * @param {string} what
 */
function pinRelayCarriesTheEvent(source, what) {
  const body = stripComments(source);
  assert.equal(
    body.includes('__STORYBOOK'),
    false,
    `${what}: the relay names a Storybook page property — the isolated hop reads no page JS property, so ${ONE_GLOBAL} and the store under it stay out of ${RELAY_REL} (N4)`,
  );
  assert.match(
    body,
    /addEventListener\(\s*'angular-ai:storybook-index'/,
    `${what}: ${RELAY_REL} registers no listener for the window event ${EVENT_NAME}, so the answer the MAIN world announces never crosses into the relay (N4)`,
  );
  assert.match(
    body,
    /type:\s*'angular-ai:storybook-index'/,
    `${what}: ${RELAY_REL} sends no runtime message of type ${EVENT_NAME}, so the new event is not added to the forwarded types by name (N4)`,
  );
  assert.match(
    body,
    /e\.detail/,
    `${what}: ${RELAY_REL} does not carry the event detail as received, so the payload is not forwarded verbatim (N4)`,
  );
}

/**
 * Boots the background service worker in a bare `node:vm` context with a stub `chrome`, registers
 * its one message listener, and returns what a message sent to it does.
 * @param {string} source
 */
function bootBackground(source) {
  const sent = [];
  const replies = [];
  let listener = null;
  const sandbox = {
    console: { log() {}, warn() {}, error() {} },
    chrome: {
      runtime: {
        onMessage: {
          addListener(handler) {
            listener = handler;
          },
        },
        sendMessage(message) {
          sent.push(JSON.parse(JSON.stringify(message)));
        },
      },
      tabs: { sendMessage() {} },
    },
  };
  const context = createContext(sandbox);
  runInContext(source, context, { filename: BACKGROUND_REL });
  assert.equal(
    typeof listener,
    'function',
    'the background registers one chrome.runtime.onMessage listener when it loads',
  );
  return {
    send(message, sender) {
      const answered = listener(message, sender, (reply) =>
        replies.push(reply),
      );
      return { answered: answered, replies: replies, sent: sent };
    },
    sent: sent,
  };
}

/**
 * The background's pin: `angular-ai:storybook-index` is held by name in the relayed-type table,
 * seventh of the seven, and a message of that type is re-broadcast with the sender's tab id.
 * @param {string} source
 * @param {string} what
 */
function pinBackgroundRelaysTheEvent(source, what) {
  const body = stripComments(source);
  const table = /const RELAYED_TYPES = new Set\(\[([\s\S]*?)\]\);/.exec(body);
  assert.ok(
    table !== null,
    `${what}: ${BACKGROUND_REL} declares no RELAYED_TYPES table, so no forwarded type is named there at all (N4)`,
  );
  const entries = (table[1].match(/'[^']+'/g) || []).map((entry) =>
    entry.slice(1, -1),
  );
  assert.equal(
    entries.length,
    SHIPPED_RELAYED_TYPES.length + 1,
    `${what}: ${BACKGROUND_REL} relayed-type table holds ${String(entries.length)} type(s) where the six shipped types and ${label(EVENT_NAME)} make seven: ${label(entries)} — the new event is added to the forwarded types by its name beside them (N4)`,
  );
  assert.deepEqual(
    [...entries].sort(),
    [...SHIPPED_RELAYED_TYPES, EVENT_NAME].sort(),
    `${what}: ${BACKGROUND_REL} relayed-type table holds ${label(entries)} where the six shipped types and ${label(EVENT_NAME)} by name are what it forwards (N4)`,
  );
  const worker = bootBackground(source);
  const result = worker.send(
    { type: EVENT_NAME, state: 'index', count: 3, stories: [] },
    { tab: { id: 42 } },
  );
  assert.equal(
    result.answered,
    true,
    `${what}: ${BACKGROUND_REL} did not answer the ${EVENT_NAME} message, so the type is not one it relays (N4)`,
  );
  assert.deepEqual(
    result.sent,
    [
      {
        type: EVENT_NAME,
        state: 'index',
        count: 3,
        stories: [],
        tabId: 42,
      },
    ],
    `${what}: ${BACKGROUND_REL} re-broadcast ${label(result.sent)} where the ${EVENT_NAME} answer is re-broadcast verbatim with the sender's tab id (N4)`,
  );
}

// =------------------------------------------------------------------------ the tests ----

describe('the one-global scanner over the four detection-path files (E11, E12)', () => {
  it('E11/E12: passes over the untouched join, reader, relay and background, naming the one global it reads', (t) => {
    const space = detectionSearchSpace();
    assert.deepEqual(
      space.map((entry) => entry.path),
      DETECTION_PATH,
      `the search space is the four files ${JSON.stringify(DETECTION_PATH)} and nothing else`,
    );
    const report = scanDetection(space);
    pinDetectionClean(report);
    assert.deepEqual(report.findings, []);
    assert.deepEqual(
      report.allowedStore,
      [],
      `no untouched file reaches the story store at all, and the scan found it in ${JSON.stringify(report.allowedStore)}`,
    );
    for (const entry of space) {
      t.diagnostic(
        `${entry.path}: ${String(stripComments(entry.source).length)} code characters, sha256 ${sha256(entry.source).slice(0, 12)}`,
      );
    }
    console.log(
      `detection scan: ${String(space.length)} files examined, ${ONE_GLOBAL} read in ${report.reads.join(' and ')}, 0 findings`,
    );
  });

  it('E12: refuses an empty or missing search space naming the file, never passing over nothing', (t) => {
    const clean = detectionSearchSpace();
    const missing = reddens(
      () =>
        scanDetection([
          ...clean,
          { path: 'extension/storybook-missing.js', source: undefined },
        ]),
      'a search space carrying a file that was not read',
    );
    assert.ok(
      missing.message.includes('extension/storybook-missing.js'),
      `the refusal must name the file it could not read; it produced ${label(missing.message.slice(0, 300))}`,
    );
    assert.match(
      missing.message,
      /missing file is an error naming the file, never a pass/,
      `the refusal must say a missing file is an error and not a pass (E12); it produced ${label(missing.message.slice(0, 300))}`,
    );

    const empty = reddens(
      () =>
        scanDetection([
          ...clean.map((entry) =>
            entry.path === RELAY_REL ? { path: entry.path, source: '' } : entry,
          ),
        ]),
      'a search space carrying an empty file',
    );
    assert.ok(
      empty.message.includes(RELAY_REL),
      `the refusal must name the empty file; it produced ${label(empty.message.slice(0, 300))}`,
    );
    assert.match(
      empty.message,
      /empty search space is an error naming the file, never a pass/,
      `the refusal must say an empty search space is an error (E12); it produced ${label(empty.message.slice(0, 300))}`,
    );

    const proseOnly = reddens(
      () =>
        scanDetection([
          ...clean.map((entry) =>
            entry.path === BACKGROUND_REL
              ? { path: entry.path, source: '// only a comment\n' }
              : entry,
          ),
        ]),
      'a search space carrying a file with no code',
    );
    assert.ok(
      proseOnly.message.includes(BACKGROUND_REL),
      `the refusal must name the file whose code is empty; it produced ${label(proseOnly.message.slice(0, 300))}`,
    );

    const nothing = reddens(() => scanDetection([]), 'an empty search space');
    assert.match(
      nothing.message,
      /empty search space is an error naming the file, never a pass/,
      `the refusal must say an empty search space is an error (E12); it produced ${label(nothing.message.slice(0, 300))}`,
    );

    const unnamed = reddens(
      () => scanDetection([{ source: 'var a = 1;' }]),
      'a search space entry with no path',
    );
    assert.match(
      unnamed.message,
      /no path/,
      `the refusal must say the entry has no path to name; it produced ${label(unnamed.message.slice(0, 300))}`,
    );
    t.diagnostic(`E12 empty search space red: ${empty.message.split('\n')[0]}`);
  });

  it('E12: a masked URL signal added to any of the four files reddens naming the signal and the file it was found in', (t) => {
    const clean = detectionSearchSpace();
    pinDetectionClean(scanDetection(clean));
    for (const signal of URL_SIGNALS) {
      for (const file of DETECTION_PATH) {
        const mutated = clean.map((entry) =>
          entry.path === file
            ? {
                path: entry.path,
                source: withProbe(entry.source, label(signal)),
              }
            : entry,
        );
        const failure = reddens(
          () => pinDetectionClean(scanDetection(mutated)),
          `the URL-shaped signal ${signal} added to ${file}`,
        );
        assert.ok(
          failure.message.includes(signal),
          `the refusal must name the signal ${label(signal)} it found; it produced ${label(failure.message.slice(0, 400))}`,
        );
        assert.ok(
          failure.message.includes(file),
          `the refusal must name the file ${file} it found the signal in; it produced ${label(failure.message.slice(0, 400))}`,
        );
        assert.ok(
          failure.message.includes(ONE_GLOBAL),
          `the refusal must name the one global ${ONE_GLOBAL} the path reads instead; it produced ${label(failure.message.slice(0, 400))}`,
        );
        if (file === READER_REL && signal === URL_SIGNALS[0]) {
          t.diagnostic(`E12 masked URL red: ${failure.message.split('\n')[0]}`);
        }
      }
    }
  });

  it('E12: a network call added to any of the four files reddens naming the call and the file it was found in', (t) => {
    const clean = detectionSearchSpace();
    pinDetectionClean(scanDetection(clean));
    const probes = [
      { name: 'fetch(', probe: 'fetch(m075DetectionProbe)' },
      { name: 'XMLHttpRequest', probe: 'new XMLHttpRequest()' },
      { name: 'sendBeacon', probe: 'sendBeacon(m075DetectionProbe)' },
    ];
    for (const { name, probe } of probes) {
      for (const file of DETECTION_PATH) {
        const mutated = clean.map((entry) =>
          entry.path === file
            ? { path: entry.path, source: withProbe(entry.source, probe) }
            : entry,
        );
        const failure = reddens(
          () => pinDetectionClean(scanDetection(mutated)),
          `the network call ${name} added to ${file}`,
        );
        assert.ok(
          failure.message.includes(name),
          `the refusal must name the network call ${name} it found; it produced ${label(failure.message.slice(0, 400))}`,
        );
        assert.ok(
          failure.message.includes(file),
          `the refusal must name the file ${file} it found the call in; it produced ${label(failure.message.slice(0, 400))}`,
        );
        assert.ok(
          failure.message.includes(ONE_GLOBAL),
          `the refusal must name the one global ${ONE_GLOBAL} the path reads instead; it produced ${label(failure.message.slice(0, 400))}`,
        );
      }
    }
  });

  it('E11: __STORYBOOK_CLIENT_API__ at any occurrence and a second Storybook global as a detection key redden naming the global and the file', (t) => {
    const clean = detectionSearchSpace();
    pinDetectionClean(scanDetection(clean));
    const probes = [
      { name: CLIENT_API_GLOBAL, probe: `window.${CLIENT_API_GLOBAL}` },
      { name: STORY_STORE_GLOBAL, probe: `window.${STORY_STORE_GLOBAL}` },
    ];
    for (const { name, probe } of probes) {
      for (const file of DETECTION_PATH) {
        const mutated = clean.map((entry) =>
          entry.path === file
            ? { path: entry.path, source: withProbe(entry.source, probe) }
            : entry,
        );
        const failure = reddens(
          () => pinDetectionClean(scanDetection(mutated)),
          `the second global ${name} named as a detection key in ${file}`,
        );
        assert.ok(
          failure.message.includes(name),
          `the refusal must name the global ${name} it found; it produced ${label(failure.message.slice(0, 400))}`,
        );
        assert.ok(
          failure.message.includes(file),
          `the refusal must name the file ${file} it found the global in; it produced ${label(failure.message.slice(0, 400))}`,
        );
        assert.ok(
          failure.message.includes(ONE_GLOBAL),
          `the refusal must name the exact identifier ${ONE_GLOBAL} the detection key is; it produced ${label(failure.message.slice(0, 400))}`,
        );
        if (file === READER_REL) {
          t.diagnostic(
            `E11 second-global red: ${failure.message.split('\n')[0]}`,
          );
        }
      }
    }
  });

  it('E11: the story store is allowed only as the preview global its own property, and nowhere else', () => {
    const clean = detectionSearchSpace();
    for (const file of DETECTION_PATH) {
      const mutated = clean.map((entry) =>
        entry.path === file
          ? {
              path: entry.path,
              source: withProbe(
                entry.source,
                `${ONE_GLOBAL}.${STORY_STORE_GLOBAL}`,
              ),
            }
          : entry,
      );
      const report = scanDetection(mutated);
      assert.deepEqual(
        report.findings,
        [],
        `${file}: the story store read as ${ONE_GLOBAL}'s own property is the documented proxy and no finding: ${report.findings.map(findingMessage).join('\n')}`,
      );
      assert.ok(
        report.allowedStore.includes(file),
        `${file}: the scan records the story store read as ${ONE_GLOBAL}'s own property as allowed, and it recorded ${label(report.allowedStore)}`,
      );
    }
  });
});

describe('SC3: the reader that bypasses the global (E12, N2, N4)', () => {
  it('E12: a page at a URL that looks like a Storybook preview and carrying no global is not detected', () => {
    const index = fixtureIndex();
    const bare = bootReader({
      carried: false,
      locationHref: STORYBOOK_LOOKING_URL,
    });
    bare.advance(5000);
    assert.deepEqual(bare.eventTypes(), [EVENT_NAME]);
    pinAbsentAnswer(
      bare.answer(),
      'no-storybook-preview-global',
      'the URL-looking page',
    );
    assert.ok(
      bare.answer().reason !== null &&
        bare.answer().count === null &&
        bare.answer().stories === null,
      `the URL-looking page answered ${label(bare.answer())} where the named absence belongs (E12)`,
    );

    const carried = bootReader({
      preview: previewOf(index),
      locationHref: STORYBOOK_LOOKING_URL,
    });
    pinIndexAnswer(carried.answer(), index, 'the fixture page with a URL too');
  });

  it('SC3/E12 mutant: a reader that adds a URL check reddens naming window.__STORYBOOK_PREVIEW__, the global it bypassed', (t) => {
    const index = fixtureIndex();
    const signal = URL_SIGNALS[0];
    const mutatedReader = mutate(
      READER_SOURCE,
      'the URL check',
      "    if (typeof read.value === 'undefined') return reading;",
      `    if (typeof read.value === 'undefined') {
      var page = pageWindow();
      var href = page && page.location ? String(page.location.href) : '';
      if (href.indexOf(${label(signal)}) !== -1) {
        reading.carried = true;
        reading.index = [];
        return reading;
      }
      return reading;
    }`,
    );

    // (a) The scan over a mutated copy names what it found, the file and the global it bypassed.
    const space = detectionSearchSpace().map((entry) =>
      entry.path === READER_REL
        ? { path: entry.path, source: mutatedReader }
        : entry,
    );
    const scanFailure = reddens(
      () => pinDetectionClean(scanDetection(space)),
      'the reader with a URL check',
    );
    assert.ok(scanFailure.message.includes(signal));
    assert.ok(scanFailure.message.includes(READER_REL));
    assert.ok(
      scanFailure.message.includes(ONE_GLOBAL),
      `the scan's refusal must name ${ONE_GLOBAL}, the global the mutant bypassed; it produced ${label(scanFailure.message.slice(0, 400))}`,
    );

    // (b) The mutant answers a page carrying no global from the URL alone, and the pin names the
    //     global it bypassed.
    const mutant = bootReader({
      readerSource: mutatedReader,
      carried: false,
      locationHref: STORYBOOK_LOOKING_URL,
    });
    mutant.advance(5000);
    assert.equal(
      mutant.answer().count,
      0,
      'the mutant answers count 0 from the URL alone — the bite',
    );
    assert.deepEqual(mutant.answer().stories, []);
    const behaviourFailure = reddens(
      () =>
        pinAbsentAnswer(
          mutant.answer(),
          'no-storybook-preview-global',
          'the URL-check mutant',
        ),
      'the URL-check mutant answering from the URL',
    );
    assert.ok(behaviourFailure.message.includes(ONE_GLOBAL));
    assert.match(behaviourFailure.message, /no-storybook-preview-global/);

    // (c) The untouchable reader on the same page answers the absence, so the mutant moved an answer
    //     the untouched reader got right.
    const untouched = bootReader({
      carried: false,
      locationHref: STORYBOOK_LOOKING_URL,
    });
    untouched.advance(5000);
    pinAbsentAnswer(
      untouched.answer(),
      'no-storybook-preview-global',
      'the untouched reader on the URL-looking page',
    );
    assert.notDeepEqual(mutant.answer(), untouched.answer());

    // (d) The landed reader suite reddens in a throwaway copy, naming the signal it found.
    const run = runSuiteInCopy(READER_SUITE_REL, READER_SUITE_COPIES, {
      rel: READER_REL,
      apply: () => mutatedReader,
    });
    assert.notEqual(
      run.status,
      0,
      `the landed reader suite passed over the URL-check mutant, so its scan proves nothing: ${run.flat.slice(-600)}`,
    );
    assert.ok(
      run.flat.includes('the reader names location read (location)'),
      `the landed reader suite must redden naming the read the URL check added; it produced ${label(run.flat.slice(-600))}`,
    );
    assert.ok(
      run.flat.includes('the detection path must never use'),
      `the landed reader suite must redden on its one-global scan, saying what the detection path may never use; it produced ${label(run.flat.slice(-600))}`,
    );
    t.diagnostic(
      `SC3 URL-check mutant red: ${scanFailure.message.split('\n')[0]}`,
    );
  });

  it('SC3/E12 mutant: a reader that fetches the index JSON reddens naming window.__STORYBOOK_PREVIEW__', (t) => {
    const index = fixtureIndex();
    const indexUrl = [
      ['http', '://'].join(''),
      '127.0.0.1:6006/',
      URL_SIGNALS[1],
    ].join('');
    const mutatedReader = mutate(
      READER_SOURCE,
      'the index fetch',
      '  function readReading() {\n    var read = readCarried();',
      `  function readReading() {
    var read = readCarried();
    if (typeof read.value === 'undefined') {
      try {
        fetch(${label(indexUrl)});
      } catch (error) {
        // no fetch in this realm
      }
    }`,
    );

    // (a) The scan names the network call, the URL signal, the file and the global it bypassed.
    const space = detectionSearchSpace().map((entry) =>
      entry.path === READER_REL
        ? { path: entry.path, source: mutatedReader }
        : entry,
    );
    const report = scanDetection(space);
    const found = report.findings.map((finding) => finding.found);
    assert.ok(
      found.includes('fetch('),
      `the scan found ${label(found)} where the mutant names fetch( — the bite`,
    );
    assert.ok(
      found.includes(URL_SIGNALS[1]),
      `the scan found ${label(found)} where the mutant names the index JSON — the bite`,
    );
    const scanFailure = reddens(
      () => pinDetectionClean(report),
      'the reader with an index fetch',
    );
    assert.ok(scanFailure.message.includes(READER_REL));
    assert.ok(
      scanFailure.message.includes(ONE_GLOBAL),
      `the scan's refusal must name ${ONE_GLOBAL}, the global the mutant bypassed; it produced ${label(scanFailure.message.slice(0, 400))}`,
    );

    // (b) The untouched reader still answers the fixture index, so the fetch changed nothing it should.
    const untouched = bootReader({ preview: previewOf(index) });
    pinIndexAnswer(untouched.answer(), index, 'the untouched reader');

    // (c) The landed reader suite reddens in a throwaway copy, naming what it found.
    const run = runSuiteInCopy(READER_SUITE_REL, READER_SUITE_COPIES, {
      rel: READER_REL,
      apply: () => mutatedReader,
    });
    assert.notEqual(
      run.status,
      0,
      `the landed reader suite passed over the index-fetch mutant: ${run.flat.slice(-600)}`,
    );
    assert.ok(
      run.flat.includes(
        'the reader names fetch (fetch(), which the detection path must never use',
      ),
      `the landed reader suite must redden naming the network call it found; it produced ${label(run.flat.slice(-600))}`,
    );
    t.diagnostic(
      `SC3 index-fetch mutant red: ${scanFailure.message.split('\n')[0]}`,
    );
  });

  it('SC3/E11 mutant: a reader that detects by __STORYBOOK_STORY_STORE__ reddens naming window.__STORYBOOK_PREVIEW__', (t) => {
    const index = fixtureIndex();
    const mutatedReader = mutate(
      READER_SOURCE,
      'second-global detection key',
      '      value = root.__STORYBOOK_PREVIEW__;',
      `      value = root.${STORY_STORE_GLOBAL};`,
    );

    // (a) The scan names the store global, the file and the global it bypassed.
    const space = detectionSearchSpace().map((entry) =>
      entry.path === READER_REL
        ? { path: entry.path, source: mutatedReader }
        : entry,
    );
    const scanFailure = reddens(
      () => pinDetectionClean(scanDetection(space)),
      'the reader detecting by the story store',
    );
    assert.ok(scanFailure.message.includes(STORY_STORE_GLOBAL));
    assert.ok(scanFailure.message.includes(READER_REL));
    assert.ok(
      scanFailure.message.includes(ONE_GLOBAL),
      `the scan's refusal must name ${ONE_GLOBAL}, the global the mutant bypassed; it produced ${label(scanFailure.message.slice(0, 400))}`,
    );

    // (b) A page that carries the one global answers the named absence under the mutant, and the
    //     index pin names the global the mutant bypassed.
    const mutant = bootReader({
      readerSource: mutatedReader,
      preview: previewOf(index),
    });
    mutant.advance(5000);
    assert.equal(
      mutant.answer().state,
      'storybook-absent',
      'the store-key mutant answers the absence on a page that carries the preview global — the bite',
    );
    const behaviourFailure = reddens(
      () => pinIndexAnswer(mutant.answer(), index, 'the store-key mutant'),
      'the store-key mutant on the fixture page',
    );
    assert.ok(behaviourFailure.message.includes(ONE_GLOBAL));
    assert.match(behaviourFailure.message, /no second global is one/);

    // (c) The untouched reader answers the index on the same page.
    const untouched = bootReader({ preview: previewOf(index) });
    pinIndexAnswer(untouched.answer(), index, 'the untouched reader');

    // (d) The landed reader suite reddens in a throwaway copy, naming the global it bypassed.
    const run = runSuiteInCopy(READER_SUITE_REL, READER_SUITE_COPIES, {
      rel: READER_REL,
      apply: () => mutatedReader,
    });
    assert.notEqual(
      run.status,
      0,
      `the landed reader suite passed over the store-key mutant: ${run.flat.slice(-600)}`,
    );
    assert.ok(
      run.flat.includes(
        `the reader reaches for a second Storybook global (${STORY_STORE_GLOBAL})`,
      ),
      `the landed reader suite must redden naming the second global it found; it produced ${label(run.flat.slice(-600))}`,
    );
    assert.ok(
      run.flat.includes(`detection is by ${ONE_GLOBAL} and nothing else (E11)`),
      `the landed reader suite's refusal must name ${ONE_GLOBAL} as the detection key; it produced ${label(run.flat.slice(-600))}`,
    );
    t.diagnostic(
      `SC3 second-global mutant red: ${scanFailure.message.split('\n')[0]}`,
    );
  });
});

describe('the frame boundary (E13)', () => {
  it('E13: no declaration in extension/manifest.json carries all_frames or match_about_blank, and a declaration that did would redden naming it', (t) => {
    pinManifestFrames(MANIFEST, 'the shipped manifest');
    const mutated = JSON.parse(MANIFEST_TEXT);
    mutated.content_scripts[1].all_frames = true;
    const failure = reddens(
      () => pinManifestFrames(mutated, 'the all_frames mutant'),
      'a declaration setting all_frames',
    );
    assert.ok(
      failure.message.includes('all_frames'),
      `the refusal must name all_frames; it produced ${label(failure.message.slice(0, 400))}`,
    );
    assert.ok(
      failure.message.includes('declaration 2'),
      `the refusal must name the declaration that carries it; it produced ${label(failure.message.slice(0, 400))}`,
    );
    t.diagnostic(
      `E13 all_frames mutant red: ${failure.message.split('\n')[0]}`,
    );
  });

  it('E13: the pin at extension/manifest.test.mjs:204-218 is read and unweakened, and a copy that dropped its all_frames assertion reddens naming the pin', (t) => {
    const pinText = pinManifestSuiteUnweakened(MANIFEST_SUITE_SOURCE);
    assert.ok(
      pinText.includes('AR-5: one frame'),
      `the pin at ${MANIFEST_SUITE_REL}:${String(MANIFEST_PIN_START)}-${String(MANIFEST_PIN_END)} names AR-5: one frame, and it reads ${label(pinText.slice(0, 200))}`,
    );
    const weakened = mutate(
      MANIFEST_SUITE_SOURCE,
      'weakened all_frames pin',
      `      assert.ok(
        !('all_frames' in declaration),
        'no declaration may set all_frames (AR-5: one frame)',
      );
`,
      '',
    );
    const failure = reddens(
      () => pinManifestSuiteUnweakened(weakened),
      'the manifest suite with its all_frames assertion dropped',
    );
    assert.ok(
      failure.message.includes('all_frames'),
      `the refusal must name all_frames; it produced ${label(failure.message.slice(0, 400))}`,
    );
    assert.ok(
      failure.message.includes(MANIFEST_SUITE_REL),
      `the refusal must name the suite the pin lives in; it produced ${label(failure.message.slice(0, 400))}`,
    );
    assert.ok(
      failure.message.includes(ONE_GLOBAL),
      `the refusal must name the global the pin holds the reading to; it produced ${label(failure.message.slice(0, 400))}`,
    );
    t.diagnostic(
      `E13 weakened-pin mutant red: ${failure.message.split('\n')[0]}`,
    );
  });

  it('E13: a page whose main frame carries no global is not detected from a child frame', (t) => {
    const index = fixtureIndex();
    const childFrame = { __STORYBOOK_PREVIEW__: previewOf(index) };
    const reader = bootReader({
      carried: false,
      frames: [childFrame, { __STORYBOOK_STORY_STORE__: { index: index } }],
    });
    reader.advance(5000);
    assert.deepEqual(reader.eventTypes(), [EVENT_NAME]);
    pinAbsentAnswer(
      reader.answer(),
      'no-storybook-preview-global',
      'a page whose child frame carries the global',
    );
    const body = stripComments(READER_SOURCE);
    for (const token of [
      'frames',
      'contentWindow',
      'parent',
      'top',
      'opener',
    ]) {
      assert.equal(
        new RegExp(`\\b${token}\\b`).test(body),
        false,
        `${READER_REL} names ${token}, which reaches into a child frame: the reading is of the page's own main frame and ${ONE_GLOBAL} there (AR-5, E13)`,
      );
    }
    t.diagnostic(
      `E13 child-frame: the child frame carried ${ONE_GLOBAL} and the reader answered reason ${label(reader.answer().reason)}`,
    );
  });
});

describe('the isolated relay and the background carry the new type by name (N4)', () => {
  it('N4: the isolated relay reads no page Storybook property and forwards the event by the name angular-ai:storybook-index', (t) => {
    pinRelayCarriesTheEvent(RELAY_SOURCE, 'the shipped relay');
    const mutated = `${RELAY_SOURCE}\nfunction readPageGlobal() { return window.__STORYBOOK_PREVIEW__; }\n`;
    const failure = reddens(
      () => pinRelayCarriesTheEvent(mutated, 'the page-reading relay mutant'),
      'a relay that reads the page global',
    );
    assert.ok(
      failure.message.includes(RELAY_REL),
      `the refusal must name the relay file; it produced ${label(failure.message.slice(0, 400))}`,
    );
    assert.ok(
      failure.message.includes(ONE_GLOBAL),
      `the refusal must name ${ONE_GLOBAL}, the page property the hop must not read; it produced ${label(failure.message.slice(0, 400))}`,
    );
    t.diagnostic(
      `N4 page-reading relay mutant red: ${failure.message.split('\n')[0]}`,
    );
  });

  it('N4: the background holds angular-ai:storybook-index by name in the relayed types, seventh of seven, and dropping it reddens naming the type', (t) => {
    pinBackgroundRelaysTheEvent(BACKGROUND_SOURCE, 'the shipped background');
    const mutated = mutate(
      BACKGROUND_SOURCE,
      'dropped relayed type',
      "  'angular-ai:storybook-index',\n",
      '',
    );
    const result = bootBackground(mutated).send(
      { type: EVENT_NAME, state: 'index', count: 3, stories: [] },
      { tab: { id: 42 } },
    );
    assert.deepEqual(
      result.sent,
      [],
      'the mutant never re-broadcasts the storybook answer — the bite',
    );
    const failure = reddens(
      () => pinBackgroundRelaysTheEvent(mutated, 'the dropped-type mutant'),
      'a background that dropped the relayed type',
    );
    assert.ok(
      failure.message.includes(EVENT_NAME),
      `the refusal must name the dropped type; it produced ${label(failure.message.slice(0, 400))}`,
    );
    assert.ok(
      failure.message.includes(BACKGROUND_REL),
      `the refusal must name the background file; it produced ${label(failure.message.slice(0, 400))}`,
    );
    t.diagnostic(
      `N4 dropped-type mutant red: ${failure.message.split('\n')[0]}`,
    );
  });
});

describe('SC1: the count fabricated against the index own length (E2, N1)', () => {
  it('SC1/E2: the landed join suite passes the untouched join first, so each count mutant reddens a pin that was green', () => {
    const clean = runSuiteInCopy(JOIN_SUITE_REL, JOIN_SUITE_COPIES, null);
    assert.equal(
      clean.status,
      0,
      `the landed join suite must pass the untouched join before any mutant is proved against it: ${clean.flat.slice(-800)}`,
    );
    assert.ok(
      clean.flat.includes("the index's own length is 3"),
      `the untouched run reads the index's own length, so the count pin is measured: ${label(clean.flat.slice(-400))}`,
    );
  });

  it('SC1/E2 mutant: a count of one more than the index carries reddens the landed join suite, naming 4 against the index own length 3', (t) => {
    const mutant = COUNT_MUTANTS[0];
    const run = runSuiteInCopy(JOIN_SUITE_REL, JOIN_SUITE_COPIES, {
      rel: JOIN_REL,
      apply: (text) =>
        mutate(text, mutant.name, mutant.anchor, mutant.replacement),
    });
    assert.notEqual(
      run.status,
      0,
      `the landed join suite passed over ${mutant.name}: ${run.flat.slice(-600)}`,
    );
    assert.ok(
      run.output.includes(mutant.reported),
      `the refusal must name the number the mutant reported against the index's own length (${JSON.stringify(mutant.reported)}); it produced ${label(run.flat.slice(-900))}`,
    );
    t.diagnostic(`SC1 count+1 mutant red: ${mutant.reported}`);
  });

  it('SC1/E2 mutant: a literal count reddens the landed join suite, naming 3 against the index own length 2', (t) => {
    const mutant = COUNT_MUTANTS[1];
    const run = runSuiteInCopy(JOIN_SUITE_REL, JOIN_SUITE_COPIES, {
      rel: JOIN_REL,
      apply: (text) =>
        mutate(text, mutant.name, mutant.anchor, mutant.replacement),
    });
    assert.notEqual(
      run.status,
      0,
      `the landed join suite passed over ${mutant.name}: ${run.flat.slice(-600)}`,
    );
    assert.ok(
      run.output.includes(mutant.reported),
      `the refusal must name the literal against the index's own length (${JSON.stringify(mutant.reported)}); it produced ${label(run.flat.slice(-900))}`,
    );
    t.diagnostic(`SC1 literal-count mutant red: ${mutant.reported}`);
  });

  it('SC1/E2 mutant: the count of unique titles reddens the landed join suite, naming 2 against the index own length 3', (t) => {
    const mutant = COUNT_MUTANTS[2];
    const run = runSuiteInCopy(JOIN_SUITE_REL, JOIN_SUITE_COPIES, {
      rel: JOIN_REL,
      apply: (text) =>
        mutate(text, mutant.name, mutant.anchor, mutant.replacement),
    });
    assert.notEqual(
      run.status,
      0,
      `the landed join suite passed over ${mutant.name}: ${run.flat.slice(-600)}`,
    );
    assert.ok(
      run.output.includes(mutant.reported),
      `the refusal must name the count of unique titles against the index's own length (${JSON.stringify(mutant.reported)}); it produced ${label(run.flat.slice(-900))}`,
    );
    t.diagnostic(`SC1 unique-title mutant red: ${mutant.reported}`);
  });
});

describe('SC2: an empty list or count 0 standing where the absence belongs (E8, N3)', () => {
  for (const mutant of ABSENCE_MUTANTS) {
    it(`SC2/N3 mutant: an empty list and count 0 standing where ${mutant.name} belongs reddens the landed join suite, naming the absence`, (t) => {
      const run = runSuiteInCopy(JOIN_SUITE_REL, JOIN_SUITE_COPIES, {
        rel: JOIN_REL,
        apply: (text) =>
          mutate(text, mutant.name, mutant.anchor, mutant.replacement),
      });
      assert.notEqual(
        run.status,
        0,
        `the landed join suite passed over the empty-list mutant for ${mutant.name}: ${run.flat.slice(-600)}`,
      );
      assert.ok(
        run.flat.includes(`the absence "${mutant.reasonWord}" belongs`),
        `the refusal must name the absence ${JSON.stringify(mutant.reasonWord)} the mutant replaced; it produced ${label(run.flat.slice(-900))}`,
      );
      assert.ok(
        run.flat.includes(
          'an empty story list or count 0 never stands in place',
        ),
        `the refusal must say an empty story list or count 0 never stands in place of the absence; it produced ${label(run.flat.slice(-900))}`,
      );
      t.diagnostic(
        `SC2 empty-list mutant red for ${mutant.reasonWord}: the refusal names the absence ${mutant.reasonWord} it replaced`,
      );
    });
  }
});

describe('the mutants that already ship beside this suite, pointed at (AC1, AC6)', () => {
  it('AC6: points at the count, absence and one-global mutants the landed suites already hold rather than duplicating them', () => {
    const named = [
      {
        suite: JOIN_SUITE_REL,
        source: JOIN_SUITE_SOURCE,
        declaration:
          'E2/AC3 mutant: a count of one more than the index carries reddens the count pin, naming 4 against the index own length 3',
      },
      {
        suite: JOIN_SUITE_REL,
        source: JOIN_SUITE_SOURCE,
        declaration:
          'AC4/N3 mutant: an empty list and count 0 standing where no-storybook-preview-global belongs reddens the absence pin, naming the absence',
      },
      {
        suite: READER_SUITE_REL,
        source: READER_SUITE_SOURCE,
        declaration:
          'contains no URL pattern, no network call and no second Storybook global as a detection key',
      },
    ];
    for (const { suite, source, declaration } of named) {
      assert.ok(
        source.includes(`'${declaration}'`),
        `${suite} no longer declares the ${label(declaration)} mutant this suite points at: each criterion keeps its mutant where it shipped, and this suite proves the same mutation reddens it`,
      );
    }
    assert.ok(
      PANEL_SUITE_SOURCE.includes('assertStoryIndexCount(') &&
        PANEL_SUITE_SOURCE.includes('count: 4'),
      `${PANEL_SUITE_REL} no longer holds the doctored fact that fabricates the count (count: 4) through assertStoryIndexCount: the pane's count pin is pointed at here, not copied`,
    );
    assert.ok(
      PANEL_SUITE_SOURCE.includes('the story-index answer reported count'),
      `${PANEL_SUITE_REL} no longer names the number it reported against the index's own length in the pane's count pin`,
    );
    assert.equal(
      SELF_SOURCE.includes(
        "it('SC1/E2 mutant: a count of one more than the index carries reddens the landed join suite",
      ),
      true,
      'this suite proves the count mutant by running the landed join suite in a throwaway copy rather than by restating its pin',
    );
  });

  it('AC6: holds the SUITE_DIFF_REASONS row for this suite in scripts/gate-integrity.test.mjs, and a copy without it reddens naming the suite', (t) => {
    const rowPattern =
      /Object\.assign\(SUITE_DIFF_REASONS,\s*\{\s*'scripts\/storybook-mutants\.test\.mjs':\s*\n\s*('[^']+'),?\s*\}\);/;
    const row = rowPattern.exec(GATE_INTEGRITY_SOURCE);
    assert.ok(
      row !== null,
      `${GATE_INTEGRITY_SUITE_REL} carries no SUITE_DIFF_REASONS row for this suite: a suite that differs from the measured head with no reason row reddens gate-integrity at every later landing (AC6)`,
    );
    const reason = row[1];
    assert.ok(
      reason.length > 200,
      `the SUITE_DIFF_REASONS row for this suite is a reading of the suite's own diff rather than a name admitted to the list, and it is ${String(reason.length)} characters long`,
    );
    for (const fragment of [
      'M075 T005',
      'window.__STORYBOOK_PREVIEW__',
      'mutant',
    ]) {
      assert.ok(
        reason.includes(fragment),
        `the SUITE_DIFF_REASONS row for this suite names ${label(fragment)}: it is a reading of what the suite is, what it reads and what it refuses`,
      );
    }
    const mutated = GATE_INTEGRITY_SOURCE.replace(row[0], '');
    assert.notEqual(mutated, GATE_INTEGRITY_SOURCE);
    const failure = reddens(() => {
      const found = rowPattern.exec(mutated);
      assert.ok(
        found !== null,
        `${GATE_INTEGRITY_SUITE_REL} carries no SUITE_DIFF_REASONS row for 'scripts/storybook-mutants.test.mjs', so the suite reddens gate-integrity with no reason read for it (AC6)`,
      );
    }, 'the gate-integrity copy without this suite row');
    assert.ok(failure.message.includes('scripts/storybook-mutants.test.mjs'));
    t.diagnostic(
      `AC6 missing-row mutant red: ${failure.message.split('\n')[0]}`,
    );
  });
});

describe('the committed bytes and the throwaway copies (AC5)', () => {
  it('AC5: every real file is byte-identical after the run and no throwaway copy is left behind', () => {
    for (const rel of REAL_FILES) {
      const now = sha256(readFileSync(join(ROOT, ...rel.split('/'))));
      assert.equal(
        now,
        SHA_AT_LOAD.get(rel),
        `${rel} changed across this run (${String(SHA_AT_LOAD.get(rel))} became ${now}): every mutation is applied to an in-memory copy or to a throwaway copy under the OS temp directory, and the tree is never mutated`,
      );
    }
    assert.ok(
      THROWAWAY_ROOTS.length > 0,
      'this suite ran no mutant in a throwaway copy, so the temp-directory removal below proves nothing',
    );
    for (const root of THROWAWAY_ROOTS) {
      assert.equal(
        existsSync(root),
        false,
        `the throwaway copy ${root} is still on disk: every copy is removed in finally`,
      );
    }
    assert.equal(
      THROWAWAY_ROOTS.every((root) => root.startsWith(tmpdir())),
      true,
      `every throwaway copy lives under the OS temp directory ${tmpdir()}, and one did not: ${label(THROWAWAY_ROOTS)}`,
    );
    const declarations = (SELF_SOURCE.match(/^\s*it\(/gm) || []).length;
    assert.ok(
      declarations > 0,
      'this suite declares its tests at the head of a line inside its describe blocks, so the declaration count is readable off its own source',
    );
    console.log(
      `storybook mutants: ${String(REAL_FILES.length)} real files byte-identical (${REAL_FILES.map((rel) => `${rel}:${String(SHA_AT_LOAD.get(rel)).slice(0, 12)}`).join(' ')}), ${String(THROWAWAY_ROOTS.length)} throwaway copies removed, declaration count ${String(declarations)}`,
    );
  });
});
