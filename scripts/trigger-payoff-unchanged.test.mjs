// M082 T006 — prove SC5: the budget boundary (E15), the record discipline (E16), the vetoes (E17)
// and held-out armed-writer idempotence (E18), beside the no-live-claim rule (N12).
//
// Everything here is a synchronous reading of committed text through the pure readers of
// `scripts/trigger-payoff-readers.mjs` (`maskStringLiterals`, `readBudgetConstants`,
// `readGateReasons`, `readHeldOutPins`, `readManifestRows` and `readPackageSnapshot`), with
// `git ls-tree` and `git cat-file` reading the baseline the measurement record carries at its own
// `capture.head`. The baseline is `research/raw/m082-trigger-payoff-inputs.json` — the measurement
// record T001 published — and this suite spells no baseline hash itself: the budget baseline, the
// four pinned explainer hashes, the two fixture tree hashes, the dependency name sets, the manifest
// rows and the gate rows are read from that record, read at its `capture.head`, and compared with
// the working tree this head carries.
//
// The states of SC5:
//
//   budget-boundary (E15)  `EXPECTED_INITIAL_BUDGET` stays `520kb`/`1mb`, `PRE_MILESTONE_INITIAL_KB`
//                          stays 535.44 kB and `MILESTONE_BUDGET_MOVE` names M082 with its measured
//                          eager share stated in its reason beside the measured byte total and the
//                          eager file growth, at the derived ceiling `(baseline + costKb).toFixed(2)`;
//                          the ceiling holds the measured byte total while one byte over it fails,
//                          and a mutant raising the ceiling, editing the baseline or omitting the
//                          measured share reddens naming the byte or the value it moved.
//   record-discipline (E16) the recordings manifest carries a row with a writer suite and an armed
//                          `M0NN_CAPTURE=1` token for every record this milestone writes or re-derives,
//                          every such row's suite exists and reads its own arm, no baseline row from
//                          `capture.head` is dropped or changed, and every new suite this milestone
//                          adds that exists on disk carries a `SUITE_DIFF_REASONS` row appended after
//                          the last earlier block; a mutant adding a suite without its row, dropping
//                          a manifest row or hand-editing a record's capture block reddens naming the
//                          suite or record.
//   vetoes (E17)           no dependency, fixture edit, chrome mock, manifest entry, message type,
//                          content script, code generator or Tier 2 opt-in token is added; the four
//                          pinned explainer sources, the two fixture trees, the extension manifest
//                          and runtime files and the package dependency name sets hash to the
//                          baseline; the held-out pins still name those sources and still redden when
//                          an in-memory copy is doctored; `page-reads.ts` and `devtools-limit.ts`
//                          keep the no-page-request and no-panel-drive readings.
//   idempotence (E18)      re-running each armed writer the manifest declares for this milestone's
//                          records beside the copy-check surface records twice and then unarmed
//                          leaves every record byte-identical by sha256 with no write on the second
//                          armed run and none on the default run; a writer mutant applied to an
//                          in-memory copy of the writer's text that writes on the second armed run or
//                          on the default run reddens naming the record and the run.
//   no-live-claim (N12)    no test title, assertion or annotation of a suite this milestone adds
//                          makes a live-surface claim; a mutant title claiming one reddens naming the
//                          suite and the claim.
//
// No file is written by this suite itself: every mutant is applied to an in-memory copy, the
// armed-writer runs write nothing at this head (which the E18 test asserts by bytes and mtime),
// and the last test proves every real file it read byte-identical by sha256. Nothing is built, no
// browser, Storybook server or DevTools panel is started or driven, and no live capture is taken.
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import {
  maskStringLiterals,
  readBudgetConstants,
  readGateReasons,
  readHeldOutPins,
  readManifestRows,
  readPackageSnapshot,
} from './trigger-payoff-readers.mjs';

const ROOT = path.resolve(import.meta.dirname, '..');

const SELF_REL = 'scripts/trigger-payoff-unchanged.test.mjs';
const READERS_REL = 'scripts/trigger-payoff-readers.mjs';
const RECORD_REL = 'research/raw/m082-trigger-payoff-inputs.json';
const BUDGET_REL = 'scripts/panel-bundle-budget.test.mjs';
const GATE_REL = 'scripts/gate-integrity.test.mjs';
const PREVIOUS_SUITE_REL = 'scripts/trigger-payoff-pane.test.mjs';
const RECORDINGS_REL = 'scripts/recordings.json';
const PIN_SUITE_REL = 'tests/held-out/fixture-explainers-unchanged.test.mjs';
const DEVTOOLS_LIMIT_REL =
  'apps/angular-ai-devtools-extension-e2e/src/devtools-limit.ts';
const PAGE_READS_REL = 'apps/angular-ai-devtools/src/app/page-reads.ts';
const MANIFEST_REL = 'extension/manifest.json';
const BACKGROUND_REL = 'extension/background.js';
const RELAY_REL = 'extension/relay.js';
const EXTENSION_DIR = 'extension';
const JOIN_REL = 'extension/trigger-payoff.js';
const PANE_REL = 'apps/angular-ai-devtools/src/app/panel-trigger-payoff.ts';
const PACKAGE_REL = 'package.json';
const PACKAGE_LOCK_REL = 'package-lock.json';
const COPY_RECORD_REL = 'research/raw/m048-surface-copy.json';
const M061_REL = 'research/raw/m061-surface.json';
const CENSUS_RECORD_REL = 'research/raw/m082-verdict-claims.json';

/** The budget boundary this task proves, read from the constants and the baseline record. */
const EXPECTED_BUDGET = { maximumWarning: '520kb', maximumError: '1mb' };
const PRE_MILESTONE_INITIAL_KB = 535.44;
const BASELINE_MOVE = { milestone: 'M081', costKb: 75.97, ceilingKb: 611.41 };
const DECLARED_MILESTONE = 'M082';

/** The records this milestone writes or re-derives, each with the role it plays in the milestone. */
const MILESTONE_RECORDS = [
  { role: 'the baseline inputs record', recording: RECORD_REL },
  {
    role: 'the trigger-payoff record',
    recording: 'research/raw/m082-trigger-payoff-record.json',
  },
  { role: 'the re-derived surface record', recording: M061_REL },
  { role: 'the copy-check surface-copy record', recording: COPY_RECORD_REL },
  {
    role: 'the staled gate-shape record',
    recording: 'research/raw/m044-gate-shapes.json',
  },
  {
    role: 'the staled stability record',
    recording: 'research/raw/m056-gate-stability.json',
  },
  {
    role: 'the staled record-shape record M059',
    recording: 'research/raw/m059-record-shapes.json',
  },
  {
    role: 'the staled record-shape record M055',
    recording: 'research/raw/m055-record-shapes.json',
  },
  {
    role: 'the staled fixture record M076',
    recording: 'research/raw/m076-story-gap-inputs.json',
  },
  {
    role: 'the staled fixture record M077',
    recording: 'research/raw/m077-story-explain-inputs.json',
  },
  {
    role: 'the staled fixture record M078',
    recording: 'research/raw/m078-ds-story-inputs.json',
  },
];

/** The records the armed copy-check writer re-derives, which E18 re-runs beside the milestone's. */
const COPY_CHECK_SURFACE_RECORDS = [COPY_RECORD_REL, M061_REL];

/** The prefix the manifest rows this milestone writes carry. */
const MILESTONE_RECORD_PREFIX = 'research/raw/m082-';

/** The suites this milestone has landed before this task, each carrying a M082 header. */
const EARLIER_MILESTONE_SUITES = [
  'scripts/trigger-payoff-inputs.test.mjs',
  'scripts/trigger-payoff.test.mjs',
  'scripts/trigger-payoff-record-shape.test.mjs',
  'scripts/trigger-payoff-cannot-tell.test.mjs',
  'scripts/trigger-payoff-pane.test.mjs',
];

/** The page-read readings `page-reads.ts` must keep: no page-request transport in this build. */
const PAGE_READ_CLAUSES = [
  'no page-request transport exists in this build',
  'the panel has no channel that carries a request to the inspected page',
  'the page could not be asked and this is not an empty read',
  'UNAVAILABLE_PAGE_HOST',
  'host-unavailable',
];

/** The five page-read kinds the port declares, in declaration order. */
const PAGE_READ_KINDS = [
  'find_components',
  'inspect_component',
  'list_signals',
  'getDirectiveMetadata',
  'getComponent',
];

/** The limit clauses `devtools-limit.ts` states: the panel cannot be driven. */
const DEVTOOLS_LIMIT_CLAUSES = [
  'chrome.devtools is undefined outside DevTools',
  'a devtools:// target is not a page Playwright surfaces',
  'the DevTools panel cannot be driven',
];

/** The two live-redden cases the held-out pin suite keeps beside its PINS table. */
const HELD_OUT_LIVE_TITLES = [
  'pin is live: removing an explainer fails naming that file',
  'pin is live: altering one byte fails naming that file',
];

/** Assemble a token from parts so this suite never spells the scanned token itself. */
const tokenOf = (...parts) => parts.join('');
const CHROME_WORD = tokenOf('chr', 'ome');
const CONTENT_SCRIPTS = tokenOf('content', '_', 'scripts');

/** Code tokens no suite or product source this milestone adds may carry. */
const FORBIDDEN_CODE_TOKENS = [
  {
    label: 'a chrome member',
    pattern: new RegExp(`\\b${CHROME_WORD}\\s*[.[]`),
  },
  {
    label: 'a chrome mock',
    pattern: new RegExp(
      `\\b(?:globalThis|window|self)\\s*\\.\\s*${CHROME_WORD}\\b|\\b${CHROME_WORD}\\s*=`,
    ),
  },
  { label: 'a message send', pattern: /\bsendMessage\b/ },
  { label: 'a message listener', pattern: /\bonMessage\b/ },
  {
    label: 'a content script declaration',
    pattern: new RegExp(`\\b${CONTENT_SCRIPTS}\\b`),
  },
  {
    label: 'a code generator call',
    pattern: new RegExp(
      `\\bng\\s+generate\\b|@angular-devkit/${tokenOf('schem', 'atics')}|\\bschem${tokenOf('atics')}\\b`,
    ),
  },
  {
    label: 'a Tier 2 opt-in token',
    pattern: new RegExp(`\\bTier\\s*2\\b|\\btier2\\b`),
  },
];

/** Text tokens the milestone's product sources must not spell outside a comment. */
const FORBIDDEN_PRODUCT_TEXT_TOKENS = [
  {
    label: 'a manifest entry token',
    text: tokenOf('manifest', '_', 'version'),
  },
  { label: 'a content script token', text: CONTENT_SCRIPTS },
  {
    label: 'a manifest entry token',
    text: tokenOf('host', '_', 'permissions'),
  },
  {
    label: 'a manifest entry token',
    text: tokenOf('web_accessible', '_', 'resources'),
  },
  {
    label: 'a manifest entry token',
    text: tokenOf('devtools', '_', 'page'),
  },
  {
    label: 'a code generator token',
    text: tokenOf('ng ', 'generate'),
  },
  {
    label: 'a code generator token',
    text: tokenOf('@angular-devkit/', 'schematics'),
  },
  { label: 'a Tier 2 opt-in token', text: tokenOf('Tier ', '2') },
  { label: 'a Tier 2 opt-in token', text: tokenOf('tier ', '2') },
];

/** The message-type literal an extension message carries, quoted. */
const MESSAGE_TYPE_PATTERN = /['"]((?:angular-ai|host):[a-z-]+)['"]/g;

/** Claim patterns no test title of a suite this milestone adds may match. */
const CLAIM_TITLE_PATTERNS = [
  {
    label: 'a driven DevTools panel',
    pattern: /\bDevTools panel\b[^.]{0,40}\b(?:was|is|were|are)\s+driven\b/i,
  },
  {
    label: 'a driven panel',
    pattern: /\b(?:drove|drives?|driven)\b[^.]{0,40}\bpanel\b/i,
  },
  {
    label: 'a served or built fixture',
    pattern: /\bfixture\b[^.]{0,40}\b(?:was|is|were|are)\s+(?:served|built)\b/i,
  },
  {
    label: 'a taken live capture',
    pattern: /\bcapture\b[^.]{0,40}\b(?:was|is|were|are)\s+taken\b/i,
  },
  {
    label: 'an opened browser',
    pattern: /\bbrowser\b[^.]{0,30}\b(?:was|is)\s+opened\b/i,
  },
];

/** The claim pairs no suite text may spell joined; assembled so this suite never writes them. */
const LIVE_CLAIM_NEEDLES = [
  ['a driven panel', ['the DevTools panel ', 'was driven']],
  ['an opened browser', ['a browser ', 'was opened']],
  ['a taken capture', ['a live ', 'capture was taken']],
  ['a served fixture', ['the fixture ', 'was served']],
  ['a built fixture', ['the fixture ', 'was built']],
];

/**
 * The cue that turns a claim pair into the prohibition which keeps it out. A suite that states
 * the rule — that no title claims one of these — states the rule and not the claim, and the pin
 * M082's earlier suites carry reads that way; a pair stated with no such cue before it in the same
 * sentence is the claim and reddens.
 */
const NEGATION_CUE =
  /\b(?:no|not|never|cannot|can't|nothing|none|nor|without|neither|forbids?|refuses?)\b/i;

/** Drive-API tokens no suite this milestone adds may carry, assembled so the scan cannot match itself. */
const FORBIDDEN_DRIVE_TOKENS = [
  tokenOf('from ', "'@play", 'wright/test"').replace('"', "'"),
  tokenOf('from ', "'play", "wright'"),
  tokenOf('chromium.launch', '('),
  tokenOf('.newPage', '('),
  tokenOf('.goto', '('),
];

/** File-writing tokens this suite itself must not carry: it writes no file. */
const FORBIDDEN_WRITE_TOKENS = [
  tokenOf('writeFile', 'Sync'),
  tokenOf('appendFile', 'Sync'),
  tokenOf('mkdir', 'Sync'),
  tokenOf('rm', 'Sync'),
  tokenOf('rename', 'Sync'),
  tokenOf('unlink', 'Sync'),
  tokenOf('createWrite', 'Stream'),
];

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

/** @param {unknown} value @returns {string} */
function asJson(value) {
  return JSON.stringify(value);
}

/** @param {string} value @returns {string} */
function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/** @param {string[]} left @param {string[]} right @returns {{ added: string[], removed: string[] }} */
function diffLists(left, right) {
  return {
    added: left.filter((entry) => !right.includes(entry)),
    removed: right.filter((entry) => !left.includes(entry)),
  };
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
 * One in-memory single replacement, refusing an empty anchor and an anchor that is not there.
 * @param {string} text
 * @param {string} search
 * @param {string} replacement
 * @param {string} label
 * @returns {string}
 */
function replaceOnce(text, search, replacement, label) {
  if (typeof search !== 'string' || search === '') {
    fail(
      `${label}: the search anchor is empty, so the mutation would change nothing`,
    );
  }
  const at = text.indexOf(search);
  if (at < 0) {
    fail(
      `${label}: the search anchor ${JSON.stringify(search.slice(0, 80))} was not found, so the mutation was not applied`,
    );
  }
  return `${text.slice(0, at)}${replacement}${text.slice(at + search.length)}`;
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

/** @param {string} text @returns {boolean} */
function headerNamesMilestone(text) {
  const header = text.split(/\r?\n/).slice(0, 10).join('\n');
  return /\bM082\b/.test(header);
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
 * A suite's text with its comment continuations unfolded into single lines, so a wrapped comment
 * sentence can be read as the one sentence it is.
 * @param {string} text
 * @returns {string}
 */
function unfoldComments(text) {
  return text
    .replace(/\r?\n[ \t]*(?:\*|\/\/)[ \t]?/g, ' ')
    .replace(/\r?\n/g, '\n');
}

/**
 * The claim pair a suite text states as a claim, or null when it states none — a pair that stands
 * behind a negation cue in its own sentence is the prohibition, not the claim.
 * @param {string} text
 * @returns {{ what: string, needle: string } | null}
 */
function claimIn(text) {
  const unfolded = unfoldComments(text);
  for (const [what, parts] of LIVE_CLAIM_NEEDLES) {
    const needle = parts.join('');
    let from = 0;
    for (;;) {
      const at = unfolded.indexOf(needle, from);
      if (at < 0) break;
      from = at + 1;
      const head = unfolded.slice(0, at);
      const sentenceStart = Math.max(
        head.lastIndexOf('\n'),
        head.lastIndexOf('. '),
        head.lastIndexOf('.'),
        head.lastIndexOf(': '),
        head.lastIndexOf('; '),
      );
      const before = unfolded.slice(sentenceStart + 1, at);
      if (NEGATION_CUE.test(before)) continue;
      return { what, needle };
    }
  }
  return null;
}

/**
 * The SUITE_DIFF_REASONS row for one suite must carry a non-empty reason after its key.
 * @param {string} gateText
 * @param {string} suite
 */
function assertGateReasonDeclared(gateText, suite) {
  const key = `'${suite}':`;
  const at = gateText.indexOf(key);
  if (at < 0) {
    fail(`${GATE_REL}: SUITE_DIFF_REASONS carries no row for ${suite}`);
  }
  const after = gateText.slice(at + key.length).replace(/^\s+/, '');
  if (!/^(['"`])(?!\1)\S/.test(after)) {
    fail(
      `${GATE_REL}: SUITE_DIFF_REASONS carries an empty reason for ${suite}, so the row states nothing about the suite it declares`,
    );
  }
}

/**
 * The budget ceiling rule: a measured byte total at or under the ceiling passes; one byte past it
 * fails naming the byte and the ceiling. Returned as the ceiling in bytes for the caller.
 * @param {number} measuredBytes
 * @param {number} ceilingKb
 * @param {string} label
 * @returns {number}
 */
function assertBudgetCeiling(measuredBytes, ceilingKb, label) {
  if (!Number.isFinite(measuredBytes)) {
    fail(
      `${BUDGET_REL}: ${label}: the measured byte total is not numeric (${JSON.stringify(measuredBytes)}), so the ceiling cannot be held to a byte`,
    );
  }
  const ceilingBytes = Math.round(ceilingKb * 1000);
  if (measuredBytes > ceilingBytes) {
    fail(
      `${BUDGET_REL}: ${label}: the measured byte total ${String(measuredBytes)} B is ${String(measuredBytes - ceilingBytes)} B past the ${String(ceilingKb)} kB ceiling (${String(ceilingBytes)} B) — no byte growth past the declared ceiling is allowed`,
    );
  }
  return ceilingBytes;
}

// --------------------------------------------------------- git baseline ----

/**
 * The blobs of one set of paths at one commit, read through two read-only git calls: `ls-tree -r`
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

/**
 * One path as one commit resolves it to a git object id: a file or a tree, named by its own bytes.
 * @param {string} head
 * @param {string} rel
 * @returns {string}
 */
function gitObjectAt(head, rel) {
  const key = `${head}:${rel}`;
  const run = spawnSync('git', ['rev-parse', key], {
    cwd: ROOT,
    encoding: 'utf8',
  });
  if (run.status !== 0) {
    fail(
      `git rev-parse ${key} exited ${String(run.status)}: ${String(run.stderr).trim()} — the baseline object cannot be read`,
    );
  }
  const id = run.stdout.trim();
  if (!/^[0-9a-f]{40}$/.test(id)) {
    fail(
      `git rev-parse ${key} answered ${JSON.stringify(id)}, which is not a full object id`,
    );
  }
  return id;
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
  if (!Array.isArray(manifest[CONTENT_SCRIPTS])) {
    fail(`${MANIFEST_REL} carries no content_scripts list`);
  }
  const quotedTypes = new Set();
  for (const [rel, text] of [
    [BACKGROUND_REL, backgroundText],
    [RELAY_REL, relayText],
  ]) {
    const code = requireCodeText(text, rel, `the extension reading of ${rel}`);
    for (const match of code.matchAll(MESSAGE_TYPE_PATTERN)) {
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
    contentScripts: manifest[CONTENT_SCRIPTS],
    relayedTypes: readRelayedTypes(background),
    messageTypes: [...quotedTypes].sort(),
  };
}

/**
 * The baseline the measurement record carries: its own `capture.head`, the tracked files at that
 * head it is read against, and the extension reading derived from the extension texts at that
 * commit.
 * @param {any} record
 * @returns {{ head: string, hashes: Map<string, string>, extensionRuntimePaths: string[], fixtureTrees: Array<{ path: string, treeHash: string, files: number }>, fixtureFiles: Map<string, string[]>, extensionReading: { manifestKeys: string[], contentScripts: any[], relayedTypes: string[], messageTypes: string[] } }}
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
  if (
    !Array.isArray(record.explainers?.sources) ||
    record.explainers.sources.length === 0
  ) {
    fail(
      `${RECORD_REL}: explainers.sources carries no row, so the pinned explainer baseline is refused rather than passed over nothing`,
    );
  }
  if (
    !Array.isArray(record.explainers?.fixtures) ||
    record.explainers.fixtures.length === 0
  ) {
    fail(
      `${RECORD_REL}: explainers.fixtures carries no row, so the fixture tree baseline is refused rather than passed over nothing`,
    );
  }
  const sourcePaths = record.explainers.sources.map((row) =>
    String(row?.file ?? ''),
  );
  for (const source of sourcePaths) {
    if (source === '') {
      fail(
        `${RECORD_REL}: an explainer source row carries no file path, so its baseline hash cannot be read`,
      );
    }
  }
  const fixturePaths = record.explainers.fixtures.map((row) =>
    String(row?.path ?? ''),
  );
  for (const fixture of fixturePaths) {
    if (fixture === '') {
      fail(
        `${RECORD_REL}: a fixture tree row carries no path, so its baseline tree hash cannot be read`,
      );
    }
  }
  const explicit = new Set([
    ...sourcePaths,
    MANIFEST_REL,
    PAGE_READS_REL,
    DEVTOOLS_LIMIT_REL,
    PIN_SUITE_REL,
  ]);
  const blobs = readGitBlobs(
    head,
    [...explicit, EXTENSION_DIR, ...fixturePaths],
    (rel) =>
      explicit.has(rel) ||
      /^extension\/[^/]+\.js$/.test(rel) ||
      fixturePaths.some((prefix) => rel.startsWith(`${prefix}/`)),
  );
  const extensionRuntimePaths = [...blobs.keys()]
    .filter((rel) => /^extension\/[^/]+\.js$/.test(rel) || rel === MANIFEST_REL)
    .sort();
  if (extensionRuntimePaths.length === 0) {
    fail(
      `git ls-tree at ${head} tracks 0 extension runtime file, so the extension veto would pass over nothing`,
    );
  }
  const fixtureFiles = new Map();
  const fixtureTrees = [];
  for (const fixture of fixturePaths) {
    const rels = [...blobs.keys()]
      .filter((rel) => rel.startsWith(`${fixture}/`))
      .sort();
    if (rels.length === 0) {
      fail(
        `git ls-tree at ${head} tracks 0 file(s) under ${fixture}, so the fixture tree reading would pass over nothing`,
      );
    }
    fixtureFiles.set(fixture, rels);
    const row = record.explainers.fixtures.find(
      (entry) => String(entry?.path ?? '') === fixture,
    );
    const treeAtHead = gitObjectAt(head, fixture);
    if (String(row?.treeHash ?? '') !== treeAtHead) {
      fail(
        `${RECORD_REL}: explainers.fixtures[${fixture}].treeHash is ${JSON.stringify(row?.treeHash)}, where the baseline tree at ${head} carries ${treeAtHead} — the measurement record was hand-edited or the baseline moved`,
      );
    }
    if (Number(row?.files) !== rels.length) {
      fail(
        `${RECORD_REL}: explainers.fixtures[${fixture}].files is ${JSON.stringify(row?.files)}, where the baseline tree at ${head} tracks ${String(rels.length)} file(s) — a fixture file was added or dropped`,
      );
    }
    fixtureTrees.push({
      path: fixture,
      treeHash: treeAtHead,
      files: rels.length,
    });
  }
  const hashes = new Map();
  const paths = [
    ...sourcePaths,
    PAGE_READS_REL,
    DEVTOOLS_LIMIT_REL,
    PIN_SUITE_REL,
    ...extensionRuntimePaths,
    ...[...fixtureFiles.values()].flat(),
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
    fixtureTrees,
    fixtureFiles,
    extensionReading: readExtensionReading(
      manifestBlob.toString('utf8'),
      backgroundBlob.toString('utf8'),
      relayBlob.toString('utf8'),
    ),
  };
}

// ---------------------------------------------------------- held-out pins ----

/**
 * The held-out pin check mirrored from `tests/held-out/fixture-explainers-unchanged.test.mjs`:
 * every pinned source must hash to the sha256 its PINS row names, and a doctored hash reddens
 * naming the file.
 * @param {{ rows: Array<{ file: string, pinnedSha256: string }> }} pins
 * @param {Map<string, string>} hashes
 */
function checkHeldOutPins(pins, hashes) {
  for (const row of pins.rows) {
    const actual = hashes.get(row.file);
    if (typeof actual !== 'string') {
      fail(`missing ${row.file}`);
    }
    if (actual !== row.pinnedSha256) {
      fail(`${row.file} changed: expected ${row.pinnedSha256}, got ${actual}`);
    }
  }
}

// -------------------------------------------------------- the SC5 contract ----

/**
 * Everything SC5 asserts over one set of committed texts and one baseline. The real run hands the
 * committed files; every mutant hands an in-memory copy with one text, hash, suite or record
 * changed, so the same check proves each rule bites.
 * @param {any} inputs
 * @param {ReturnType<typeof readBaseline>} baseline
 * @returns {any}
 */
function verifyUnchanged(inputs, baseline) {
  const recordDoc = requireJsonText(
    inputs.recordText,
    RECORD_REL,
    'the measurement record',
  );
  if (!isObject(recordDoc)) {
    fail(`${RECORD_REL} is not one measurement document`);
  }
  if (typeof recordDoc.capture?.head !== 'string') {
    fail(
      `${RECORD_REL} carries no capture.head, so the baseline it names is missing`,
    );
  }
  if (recordDoc.capture.head !== baseline.head) {
    fail(
      `${RECORD_REL}: capture.head reads ${JSON.stringify(recordDoc.capture.head)}, where the baseline resolved ${baseline.head} — the measurement record was hand-edited`,
    );
  }
  const budgetText = requireCodeText(
    inputs.budgetText,
    BUDGET_REL,
    'the panel bundle budget pin',
  );
  const gateText = requireCodeText(
    inputs.gateText,
    GATE_REL,
    'the gate-integrity suite',
  );
  const recordingsText = requireCodeText(
    inputs.recordingsText,
    RECORDINGS_REL,
    'the recordings manifest',
  );
  const pinSuiteText = requireCodeText(
    inputs.pinSuiteText,
    PIN_SUITE_REL,
    'the held-out pin suite',
  );
  const devtoolsLimitText = requireCodeText(
    inputs.devtoolsLimitText,
    DEVTOOLS_LIMIT_REL,
    'the DevTools panel limit constant',
  );
  const pageReadsText = requireCodeText(
    inputs.pageReadsText,
    PAGE_READS_REL,
    'the page-read port',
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
  const joinText = requireCodeText(
    inputs.joinText,
    JOIN_REL,
    'the trigger-payoff join',
  );
  const paneText = requireCodeText(
    inputs.paneText,
    PANE_REL,
    'the trigger-payoff pane',
  );
  requireJsonText(inputs.packageJsonText, PACKAGE_REL, 'the package manifest');
  requireJsonText(inputs.packageLockText, PACKAGE_LOCK_REL, 'the package lock');
  const packageJsonText = inputs.packageJsonText;
  const packageLockText = inputs.packageLockText;
  if (!(inputs.suiteTexts instanceof Map) || inputs.suiteTexts.size === 0) {
    fail(
      `${GATE_REL}: no suite text was read (0 suite text(s)), so the SUITE_DIFF_REASONS check would pass over nothing`,
    );
  }
  if (!(inputs.recordTexts instanceof Map) || inputs.recordTexts.size === 0) {
    fail(
      `${RECORDINGS_REL}: no record text was read (0 record text(s)), so the record discipline check would pass over nothing`,
    );
  }
  if (
    !(inputs.currentHashes instanceof Map) ||
    inputs.currentHashes.size === 0
  ) {
    fail(
      `${RECORD_REL}: no working-tree hash was read (0 hash(es)), so the veto comparison would pass over nothing`,
    );
  }
  if (
    !Array.isArray(inputs.extensionFiles) ||
    inputs.extensionFiles.length === 0
  ) {
    fail(
      `${EXTENSION_DIR}: zero extension runtime file was read, so the extension veto would pass over nothing`,
    );
  }
  if (!(inputs.headTrees instanceof Map) || inputs.headTrees.size === 0) {
    fail(
      `${RECORD_REL}: zero fixture tree was hashed at HEAD, so the fixture veto would pass over nothing`,
    );
  }

  // ------------------------------------------------------ E15 the budget ----
  let constants;
  try {
    constants = readBudgetConstants(budgetText);
  } catch (error) {
    fail(`${BUDGET_REL}: ${messageOf(error)}`);
  }
  if (asJson(constants.expectedInitialBudget) !== asJson(EXPECTED_BUDGET)) {
    fail(
      `${BUDGET_REL}: EXPECTED_INITIAL_BUDGET reads ${asJson(constants.expectedInitialBudget)}, where the initial budget stays ${asJson(EXPECTED_BUDGET)} — the budget was widened`,
    );
  }
  if (constants.preMilestoneInitialKb !== PRE_MILESTONE_INITIAL_KB) {
    fail(
      `${BUDGET_REL}: PRE_MILESTONE_INITIAL_KB reads ${String(constants.preMilestoneInitialKb)}, where the recorded pre-milestone baseline is ${String(PRE_MILESTONE_INITIAL_KB)} kB — the baseline was edited`,
    );
  }
  const baselineBudget = recordDoc?.budget;
  if (
    !isObject(baselineBudget) ||
    !isObject(baselineBudget.milestoneBudgetMove)
  ) {
    fail(
      `${RECORD_REL}: budget carries no milestoneBudgetMove block, so the ${BASELINE_MOVE.milestone} baseline the ceiling moves from cannot be read`,
    );
  }
  if (
    baselineBudget.milestoneBudgetMove.milestone !== BASELINE_MOVE.milestone ||
    baselineBudget.milestoneBudgetMove.costKb !== BASELINE_MOVE.costKb ||
    baselineBudget.milestoneBudgetMove.ceilingKb !== BASELINE_MOVE.ceilingKb
  ) {
    fail(
      `${RECORD_REL}: budget.milestoneBudgetMove reads ${asJson(baselineBudget.milestoneBudgetMove)}, where the baseline record carries ${asJson(BASELINE_MOVE)} — the measurement record was hand-edited`,
    );
  }
  const move = constants.milestoneBudgetMove;
  if (move.milestone !== DECLARED_MILESTONE) {
    fail(
      `${BUDGET_REL}: MILESTONE_BUDGET_MOVE.milestone reads ${JSON.stringify(move.milestone)}, where ${DECLARED_MILESTONE} is the milestone that declares this landing's cost`,
    );
  }
  if (!(move.costKb > 0)) {
    fail(
      `${BUDGET_REL}: MILESTONE_BUDGET_MOVE.costKb reads ${String(move.costKb)}, where a declared move costs something`,
    );
  }
  if (move.costKb < BASELINE_MOVE.costKb) {
    fail(
      `${BUDGET_REL}: MILESTONE_BUDGET_MOVE.costKb reads ${String(move.costKb)}, below the ${String(BASELINE_MOVE.costKb)} kB ${BASELINE_MOVE.milestone} declared — a cumulative move never shrinks the ceiling it inherited`,
    );
  }
  const ceilingKb = Number(
    (constants.preMilestoneInitialKb + move.costKb).toFixed(2),
  );
  if (ceilingKb !== constants.milestoneInitialKb) {
    fail(
      `${BUDGET_REL}: the computed ceiling (${String(constants.preMilestoneInitialKb)} + ${String(move.costKb)}).toFixed(2) reads ${String(ceilingKb)}, where MILESTONE_INITIAL_KB reads ${String(constants.milestoneInitialKb)} — the ceiling was set independently of its reason`,
    );
  }
  const moveStart = budgetText.indexOf('export const MILESTONE_BUDGET_MOVE');
  const moveEnd = budgetText.indexOf('export const MILESTONE_INITIAL_KB');
  if (moveStart < 0 || moveEnd <= moveStart) {
    fail(
      `${BUDGET_REL}: MILESTONE_BUDGET_MOVE carries no closed declaration before MILESTONE_INITIAL_KB, so its reason and measured byte evidence cannot be read`,
    );
  }
  const moveBlock = budgetText.slice(moveStart, moveEnd);
  const m082At = moveBlock.lastIndexOf(DECLARED_MILESTONE);
  if (m082At < 0) {
    fail(
      `${BUDGET_REL}: MILESTONE_BUDGET_MOVE names ${DECLARED_MILESTONE} nowhere in its reason, so its own measured share and byte evidence cannot be read`,
    );
  }
  const m082Block = moveBlock.slice(m082At);
  const shareMatch = new RegExp(
    `${DECLARED_MILESTONE}[^\\n]{0,80}?adds its share of (\\d+(?:\\.\\d+)?) kB`,
  ).exec(m082Block);
  if (shareMatch === null) {
    fail(
      `${BUDGET_REL}: MILESTONE_BUDGET_MOVE states no ${DECLARED_MILESTONE} measured eager share, where ${DECLARED_MILESTONE}'s share over the ${String(BASELINE_MOVE.costKb)} kB ${BASELINE_MOVE.milestone} declared is ${String(Number((move.costKb - BASELINE_MOVE.costKb).toFixed(2)))} kB`,
    );
  }
  const shareKb = Number(shareMatch[1]);
  const expectedShareKb = Number(
    (move.costKb - BASELINE_MOVE.costKb).toFixed(2),
  );
  if (shareKb !== expectedShareKb) {
    fail(
      `${BUDGET_REL}: MILESTONE_BUDGET_MOVE states ${DECLARED_MILESTONE}'s measured share as ${String(shareKb)} kB, where costKb ${String(move.costKb)} kB over the ${String(BASELINE_MOVE.costKb)} kB ${BASELINE_MOVE.milestone} declared is ${String(expectedShareKb)} kB — the reason and the declared cost disagree`,
    );
  }
  const measuredMatches = [
    ...m082Block.matchAll(/at\s+([\d,]+)\s+B\s+\(([\d.]+)\s+kB\)/g),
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
  if (measuredKb !== Number((measuredBytes / 1000).toFixed(2))) {
    fail(
      `${BUDGET_REL}: the measured total ${String(measuredBytes)} B does not state ${String(Number((measuredBytes / 1000).toFixed(2)))} kB, where it reads ${String(measuredKb)} kB`,
    );
  }
  if (!/eager/.test(m082Block)) {
    fail(
      `${BUDGET_REL}: MILESTONE_BUDGET_MOVE states no eager file evidence, where the declared share names the eager files that grew`,
    );
  }
  if (!/main\.js/.test(m082Block)) {
    fail(
      `${BUDGET_REL}: MILESTONE_BUDGET_MOVE names no eager file (main.js) that grew, where the share is evidence rather than an adjective`,
    );
  }
  const growthMatch =
    /main\.js[^\n]{0,40}?grew (\d+) B \(([\d,]+) B → ([\d,]+) B\)/.exec(
      m082Block,
    );
  if (growthMatch === null) {
    fail(
      `${BUDGET_REL}: MILESTONE_BUDGET_MOVE states no eager file growth (main.js grew N B (A B → B B)), where the share rests on what the build measured`,
    );
  }
  const grewBytes = Number(growthMatch[1]);
  const fromBytes = Number(growthMatch[2].replace(/,/g, ''));
  const toBytes = Number(growthMatch[3].replace(/,/g, ''));
  if (toBytes - fromBytes !== grewBytes) {
    fail(
      `${BUDGET_REL}: the measured eager growth ${String(grewBytes)} B is not ${String(fromBytes)} B → ${String(toBytes)} B = ${String(toBytes - fromBytes)} B`,
    );
  }
  const ceilingBytes = assertBudgetCeiling(
    measuredBytes,
    ceilingKb,
    'the declared ceiling',
  );
  const budget = {
    expectedInitialBudget: constants.expectedInitialBudget,
    preMilestoneInitialKb: constants.preMilestoneInitialKb,
    milestoneBudgetMove: constants.milestoneBudgetMove,
    baselineBudget: baselineBudget.milestoneBudgetMove,
    shareKb,
    measuredBytes,
    measuredKb,
    ceilingKb,
    ceilingBytes,
    slackBytes: ceilingBytes - measuredBytes,
    eagerGrowth: { file: 'main.js', grewBytes, fromBytes, toBytes },
  };

  // ------------------------------------------------- E16 record discipline ----
  let manifest;
  try {
    manifest = readManifestRows(recordingsText);
  } catch (error) {
    fail(`${RECORDINGS_REL}: ${messageOf(error)}`);
  }
  const rows = manifest.rows;
  if (rows.length === 0) {
    fail(
      `${RECORDINGS_REL} carries zero recording rows, so the record discipline check would pass over nothing`,
    );
  }
  const baselineRowsSource = recordDoc?.manifest?.recordings?.rows;
  if (!Array.isArray(baselineRowsSource) || baselineRowsSource.length === 0) {
    fail(
      `${RECORD_REL}: manifest.recordings.rows carries no baseline row, so the manifest rows from capture.head cannot be held`,
    );
  }
  const baselineRows = baselineRowsSource.map((row) => ({
    recording: String(row?.recording ?? ''),
    suite: String(row?.suite ?? ''),
    arm: String(row?.arm ?? ''),
  }));
  if (rows.length < baselineRows.length) {
    const dropped = baselineRows
      .filter((row) => !rows.some((entry) => entry.recording === row.recording))
      .map((row) => row.recording);
    fail(
      `${RECORDINGS_REL}: carries ${String(rows.length)} row(s), where the baseline at ${baseline.head} carries ${String(baselineRows.length)}${dropped.length > 0 ? `; dropped: ${dropped.map((entry) => JSON.stringify(entry)).join(', ')}` : ''} — no baseline manifest row from capture.head is dropped`,
    );
  }
  for (const [index, expectedRow] of baselineRows.entries()) {
    const actualRow = rows[index];
    if (actualRow === undefined) {
      fail(
        `${RECORDINGS_REL}: carries no row at ${String(index)}, where the baseline at ${baseline.head} carries ${JSON.stringify(expectedRow.recording)} — a baseline manifest row was dropped`,
      );
    }
    if (asJson(actualRow) !== asJson(expectedRow)) {
      const atOther = rows.findIndex(
        (entry) => entry.recording === expectedRow.recording,
      );
      if (atOther < 0) {
        fail(
          `${RECORDINGS_REL}: the baseline manifest row for ${expectedRow.recording} (row ${String(index)} at ${baseline.head}) was dropped — no baseline row from capture.head is dropped`,
        );
      }
      if (atOther !== index) {
        fail(
          `${RECORDINGS_REL}: the baseline manifest row for ${expectedRow.recording} moved from row ${String(index)} to row ${String(atOther)} — the baseline rows keep their own order`,
        );
      }
      fail(
        `${RECORDINGS_REL}: the manifest row for ${expectedRow.recording} reads ${asJson(actualRow)}, where the baseline at ${baseline.head} carries ${asJson(expectedRow)} — the baseline row was changed`,
      );
    }
  }
  const censusRow = rows.find((row) => row.recording === CENSUS_RECORD_REL);
  const required = [...MILESTONE_RECORDS];
  if (censusRow !== undefined) {
    required.push({
      role: 'the verdict-claims census record',
      recording: CENSUS_RECORD_REL,
    });
  }
  const recordEvidence = [];
  for (const requiredRecord of required) {
    const row = rows.find(
      (entry) => entry.recording === requiredRecord.recording,
    );
    if (row === undefined) {
      fail(
        `${RECORDINGS_REL} carries no manifest row for ${requiredRecord.role} ${requiredRecord.recording} — every record this milestone writes or re-derives is declared in ${RECORDINGS_REL} with its own armed writer`,
      );
    }
    if (!/^M\d{3}_CAPTURE=1$/.test(row.arm)) {
      fail(
        `${RECORDINGS_REL}: the row for ${requiredRecord.recording} carries arm ${JSON.stringify(row.arm)}, where every armed writer reads its own M0NN_CAPTURE=1 token`,
      );
    }
    if (row.suite === '') {
      fail(
        `${RECORDINGS_REL}: the row for ${requiredRecord.recording} names no writer suite, so its own armed writer cannot be read`,
      );
    }
    const suiteText = inputs.suiteTexts.get(row.suite);
    if (typeof suiteText !== 'string') {
      fail(
        `${RECORDINGS_REL}: the writer suite ${row.suite} of ${requiredRecord.recording} is missing from the tree, so the record has no armed writer`,
      );
    }
    const armName = row.arm.split('=')[0];
    if (!suiteText.includes(armName)) {
      fail(
        `${row.suite} carries no ${armName} token, so the record ${requiredRecord.recording} has no armed writer of its own`,
      );
    }
    const recordText = inputs.recordTexts.get(requiredRecord.recording);
    if (typeof recordText !== 'string') {
      fail(
        `${requiredRecord.recording} is missing from the tree, so the record this milestone writes or re-derives cannot be read`,
      );
    }
    const declared = requireJsonText(
      recordText,
      requiredRecord.recording,
      'the declared record',
    );
    const capture = isObject(declared) ? declared.capture : undefined;
    if (!isObject(capture)) {
      fail(
        `${requiredRecord.recording}: capture is missing, so the record names no armed writer of its own`,
      );
    }
    const command = String(capture.command ?? '');
    if (command === '') {
      fail(
        `${requiredRecord.recording}: capture.command is missing, so the record names no armed writer of its own`,
      );
    }
    if (!command.includes(armName)) {
      fail(
        `${requiredRecord.recording}: capture.command names no ${armName} arm (reads ${JSON.stringify(command)}), where ${RECORDINGS_REL} declares ${JSON.stringify(row.arm)} — the record was hand-edited or its writer moved`,
      );
    }
    if (!command.includes(row.suite)) {
      fail(
        `${requiredRecord.recording}: capture.command names no ${row.suite}, where ${RECORDINGS_REL} declares that writer suite — the record was hand-edited or its writer moved`,
      );
    }
    if (capture.armedBy !== undefined && capture.armedBy !== row.arm) {
      fail(
        `${requiredRecord.recording}: capture.armedBy reads ${JSON.stringify(capture.armedBy)}, where ${RECORDINGS_REL} declares ${JSON.stringify(row.arm)} — the record was hand-edited`,
      );
    }
    if (
      capture.records !== undefined &&
      capture.records !== requiredRecord.recording
    ) {
      fail(
        `${requiredRecord.recording}: capture.records reads ${JSON.stringify(capture.records)}, where the record path is ${JSON.stringify(requiredRecord.recording)} — the record was hand-edited`,
      );
    }
    if (
      typeof capture.check === 'string' &&
      !capture.check.includes(row.suite)
    ) {
      fail(
        `${requiredRecord.recording}: capture.check names no ${row.suite} (reads ${JSON.stringify(capture.check)}), where the row declares that writer suite — the record was hand-edited`,
      );
    }
    recordEvidence.push({
      role: requiredRecord.role,
      recording: requiredRecord.recording,
      suite: row.suite,
      arm: row.arm,
    });
  }
  for (const entry of rows.slice(baselineRows.length)) {
    if (entry.arm !== 'M082_CAPTURE=1') {
      fail(
        `${RECORDINGS_REL} adds ${JSON.stringify(entry.recording)} after capture.head with arm ${JSON.stringify(entry.arm)}, where every M082 row carries M082_CAPTURE=1`,
      );
    }
  }
  let gate;
  try {
    gate = readGateReasons(gateText);
  } catch (error) {
    fail(`${GATE_REL}: ${messageOf(error)}`);
  }
  const baselineGateRows = recordDoc?.manifest?.gateReasons?.rows;
  if (!Array.isArray(baselineGateRows) || baselineGateRows.length === 0) {
    fail(
      `${RECORD_REL}: manifest.gateReasons.rows carries no baseline row, so the gate rows from capture.head cannot be held`,
    );
  }
  for (const [index, expectedSuite] of baselineGateRows.entries()) {
    if (gate.rows[index] !== expectedSuite) {
      if (!gate.rows.includes(expectedSuite)) {
        fail(
          `${GATE_REL}: the baseline SUITE_DIFF_REASONS row for ${expectedSuite} (row ${String(index)} at ${baseline.head}) was dropped — a baseline gate row is never dropped`,
        );
      }
      fail(
        `${GATE_REL}: the SUITE_DIFF_REASONS row at ${String(index)} reads ${JSON.stringify(gate.rows[index])}, where the baseline at ${baseline.head} carries ${JSON.stringify(expectedSuite)} — a baseline gate row moved`,
      );
    }
  }
  const candidateSuites = [...inputs.suiteTexts.keys()]
    .filter((rel) => /^scripts\/.*\.test\.mjs$/.test(rel))
    .filter((rel) => headerNamesMilestone(inputs.suiteTexts.get(rel) ?? ''))
    .sort();
  if (candidateSuites.length === 0) {
    fail(
      `${GATE_REL}: 0 suite names M082 in its header, so the SUITE_DIFF_REASONS check would pass over nothing`,
    );
  }
  if (!candidateSuites.includes(SELF_REL)) {
    fail(
      `${GATE_REL}: the milestone suite list carries no ${SELF_REL}, so the own-row check would pass over nothing`,
    );
  }
  for (const suite of candidateSuites) {
    const index = gate.rows.indexOf(suite);
    if (index < 0) {
      fail(
        `${GATE_REL}: SUITE_DIFF_REASONS carries no row for ${suite}, a suite this milestone adds — every added suite declares its row`,
      );
    }
    if (index < gate.literalRows) {
      fail(
        `${GATE_REL}: the SUITE_DIFF_REASONS row for ${suite} stands at row ${String(index)} inside the literal declaration's ${String(gate.literalRows)} row(s), where an added suite's row is appended after the last earlier block`,
      );
    }
    assertGateReasonDeclared(gateText, suite);
  }
  const ownIndex = gate.rows.indexOf(SELF_REL);
  const previousIndex = gate.rows.indexOf(PREVIOUS_SUITE_REL);
  if (previousIndex < 0) {
    fail(
      `${GATE_REL}: SUITE_DIFF_REASONS carries no row for ${PREVIOUS_SUITE_REL}, so the appended-after check has no anchor`,
    );
  }
  if (ownIndex <= previousIndex) {
    fail(
      `${GATE_REL}: the SUITE_DIFF_REASONS row for ${SELF_REL} stands at ${String(ownIndex)}, where ${PREVIOUS_SUITE_REL} stands at ${String(previousIndex)} — the row is appended after it so no cited line above moves`,
    );
  }

  // ----------------------------------------------- E17 the pinned sources ----
  let pins;
  try {
    pins = readHeldOutPins(pinSuiteText);
  } catch (error) {
    fail(`${PIN_SUITE_REL}: ${messageOf(error)}`);
  }
  const recordedPins = recordDoc?.pins;
  if (
    !isObject(recordedPins) ||
    !Array.isArray(recordedPins.rows) ||
    recordedPins.rows.length === 0
  ) {
    fail(
      `${RECORD_REL}: pins carries no row, so the pinned explainer baseline is missing`,
    );
  }
  if (pins.rows.length !== 4) {
    fail(
      `${PIN_SUITE_REL}: PINS declares ${String(pins.rows.length)} row(s), where the four pinned explainer sources are pinned whole`,
    );
  }
  if (pins.rows.length !== recordedPins.rows.length) {
    fail(
      `${PIN_SUITE_REL}: PINS declares ${String(pins.rows.length)} row(s), where the baseline record carries ${String(recordedPins.rows.length)} — the pin table moved`,
    );
  }
  if (asJson(pins.table) !== asJson(recordedPins.table)) {
    fail(
      `${PIN_SUITE_REL}: the PINS table spans ${asJson(pins.table)}, where the baseline record carries ${asJson(recordedPins.table)} — the pin table moved`,
    );
  }
  if (pins.questionsLine !== recordedPins.questionsLine) {
    fail(
      `${PIN_SUITE_REL}: the questions-pinned note sits at line ${String(pins.questionsLine)}, where the baseline record carries ${String(recordedPins.questionsLine)} — the pin suite moved`,
    );
  }
  const pinSuiteHash = inputs.currentHashes.get(PIN_SUITE_REL);
  if (typeof pinSuiteHash !== 'string') {
    fail(
      `${PIN_SUITE_REL} is missing from the hashed tree, so the held-out pin suite cannot be proved untouched`,
    );
  }
  if (pinSuiteHash !== String(recordedPins.suiteSha256 ?? '')) {
    fail(
      `${PIN_SUITE_REL}: sha256 is ${pinSuiteHash}, where the baseline record pins ${JSON.stringify(recordedPins.suiteSha256)} — the held-out pin suite was edited`,
    );
  }
  const recordSources = Array.isArray(recordDoc.explainers?.sources)
    ? recordDoc.explainers.sources
    : [];
  if (recordSources.length !== pins.rows.length) {
    fail(
      `${RECORD_REL}: explainers.sources carries ${String(recordSources.length)} row(s), where the held-out PINS table names ${String(pins.rows.length)} pinned explainer sources`,
    );
  }
  const explainerHashes = {};
  for (const [index, row] of pins.rows.entries()) {
    const recorded = recordedPins.rows[index];
    if (
      !isObject(recorded) ||
      String(recorded.file ?? '') !== row.file ||
      String(recorded.pinnedSha256 ?? '') !== row.pinnedSha256 ||
      String(recorded.sha256 ?? '') !== row.pinnedSha256
    ) {
      fail(
        `${RECORD_REL}: pins.rows[${String(index)}] reads ${asJson(recorded)}, where the held-out PINS table pins ${asJson(row)} — the measurement record was hand-edited`,
      );
    }
    const recordedSource = recordSources[index];
    if (
      !isObject(recordedSource) ||
      String(recordedSource.file ?? '') !== row.file ||
      String(recordedSource.sha256 ?? '') !== row.pinnedSha256
    ) {
      fail(
        `${RECORD_REL}: explainers.sources[${String(index)}] reads ${asJson(recordedSource)}, where the held-out PINS table pins ${asJson(row)} — the measurement record was hand-edited`,
      );
    }
    const baselineHash = baseline.hashes.get(row.file);
    if (baselineHash === undefined) {
      fail(
        `${row.file} carries no baseline hash at ${baseline.head}, so its pinned reading would pass over nothing`,
      );
    }
    if (baselineHash !== row.pinnedSha256) {
      fail(
        `${row.file}: the baseline tree at ${baseline.head} carries sha256 ${baselineHash}, where the held-out PINS names ${row.pinnedSha256} — the pin and the baseline disagree`,
      );
    }
    const current = inputs.currentHashes.get(row.file);
    if (typeof current !== 'string') {
      fail(
        `${row.file} is missing from the hashed tree, so the pinned explainer source cannot be proved untouched`,
      );
    }
    if (current !== row.pinnedSha256) {
      fail(
        `${row.file}: sha256 is ${current}, where the held-out pin names ${row.pinnedSha256} — the pinned explainer source moved and its pin must keep reddening`,
      );
    }
    explainerHashes[row.file] = current;
  }
  for (const liveTitle of HELD_OUT_LIVE_TITLES) {
    if (!pinSuiteText.includes(liveTitle)) {
      fail(
        `${PIN_SUITE_REL} no longer declares ${JSON.stringify(liveTitle)}, so its pins may no longer redden when a source is doctored`,
      );
    }
  }
  checkHeldOutPins(pins, inputs.currentHashes);

  // -------------------------------------------------- E17 the fixture trees ----
  const fixtureSummary = {};
  for (const tree of baseline.fixtureTrees) {
    const headHash = inputs.headTrees.get(tree.path);
    if (typeof headHash !== 'string') {
      fail(
        `${tree.path} carries no tree hash at HEAD, so the fixture tree cannot be proved untouched`,
      );
    }
    if (headHash !== tree.treeHash) {
      fail(
        `${tree.path}: the tracked tree at HEAD hashes to ${headHash}, where the baseline at ${baseline.head} carries ${tree.treeHash} — the fixture tree was modified or extended`,
      );
    }
    const files = baseline.fixtureFiles.get(tree.path) ?? [];
    for (const rel of files) {
      const current = inputs.currentHashes.get(rel);
      if (typeof current !== 'string') {
        fail(
          `${rel} is missing from the hashed tree, so the ${tree.path} fixture tree cannot be proved untouched`,
        );
      }
      const baselineHash = baseline.hashes.get(rel);
      if (current !== baselineHash) {
        fail(
          `${rel}: sha256 is ${current} where the baseline at ${baseline.head} carries ${String(baselineHash)} — the ${tree.path} fixture tree moved and this milestone modifies no fixture`,
        );
      }
    }
    fixtureSummary[tree.path] = { treeHash: headHash, files: files.length };
  }

  // ------------------------------------------- E17 the extension reading ----
  const baselineRuntime = new Set(baseline.extensionRuntimePaths);
  const addedRuntime = inputs.extensionFiles.filter(
    (rel) => !baselineRuntime.has(rel),
  );
  if (asJson(addedRuntime) !== asJson([JOIN_REL])) {
    fail(
      `${EXTENSION_DIR}: carries the added runtime file(s) ${asJson(addedRuntime)}, where the only extension runtime file this milestone adds is ${JOIN_REL}, the pure trigger-payoff join — no content script, manifest entry or second runtime file is added`,
    );
  }
  for (const rel of baseline.extensionRuntimePaths) {
    const current = inputs.currentHashes.get(rel);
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

  // ----------------------------------------------- E17 the dependencies ----
  let snapshot;
  try {
    snapshot = readPackageSnapshot(packageJsonText, packageLockText);
  } catch (error) {
    fail(`${PACKAGE_REL}: ${messageOf(error)}`);
  }
  const recordedDeps = recordDoc?.dependencies;
  if (
    !isObject(recordedDeps) ||
    !Array.isArray(recordedDeps.dependencies) ||
    !Array.isArray(recordedDeps.devDependencies)
  ) {
    fail(
      `${RECORD_REL}: dependencies carries no dependency and devDependency name set, so the dependency veto cannot be read`,
    );
  }
  const assertNameSet = (label, actual, expected, rel) => {
    const { added, removed } = diffLists(actual, expected);
    if (added.length > 0 || removed.length > 0) {
      const first = added[0] ?? removed[0] ?? '';
      fail(
        `${rel}: ${label} carries ${String(actual.length)} name(s) where the baseline record carries ${String(expected.length)}${added.length > 0 ? `; added: ${added.map((entry) => JSON.stringify(entry)).join(', ')}` : ''}${removed.length > 0 ? `; removed: ${removed.map((entry) => JSON.stringify(entry)).join(', ')}` : ''} — this milestone installs no dependency (${JSON.stringify(first)})`,
      );
    }
  };
  assertNameSet(
    'dependencies',
    snapshot.dependencies,
    recordedDeps.dependencies,
    PACKAGE_REL,
  );
  assertNameSet(
    'devDependencies',
    snapshot.devDependencies,
    recordedDeps.devDependencies,
    PACKAGE_REL,
  );
  if (isObject(recordedDeps.lockRoot)) {
    assertNameSet(
      'lockRoot.dependencies',
      snapshot.lockRoot.dependencies,
      recordedDeps.lockRoot.dependencies,
      PACKAGE_LOCK_REL,
    );
    assertNameSet(
      'lockRoot.devDependencies',
      snapshot.lockRoot.devDependencies,
      recordedDeps.lockRoot.devDependencies,
      PACKAGE_LOCK_REL,
    );
    if (snapshot.lockRoot.name !== recordedDeps.lockRoot.name) {
      fail(
        `${PACKAGE_LOCK_REL}: the lock root entry names ${JSON.stringify(snapshot.lockRoot.name)}, where the baseline record carries ${JSON.stringify(recordedDeps.lockRoot.name)} — the lock root was edited`,
      );
    }
  }
  if (
    snapshot.match.dependencies !== true ||
    snapshot.match.devDependencies !== true
  ) {
    fail(
      `${PACKAGE_LOCK_REL}: the lock root dependency name sets do not match ${PACKAGE_REL} (dependencies ${String(snapshot.match.dependencies)}, devDependencies ${String(snapshot.match.devDependencies)}) — a dependency was installed in one manifest only`,
    );
  }

  // ----------------------------------------- E17 page-reads and the limit ----
  for (const clause of PAGE_READ_CLAUSES) {
    if (!pageReadsText.includes(clause)) {
      fail(
        `${PAGE_READS_REL} no longer states ${JSON.stringify(clause)}, so the no-page-request reading the port carries has moved`,
      );
    }
  }
  for (const kind of PAGE_READ_KINDS) {
    if (!pageReadsText.includes(kind)) {
      fail(
        `${PAGE_READS_REL} no longer names the page-read kind ${JSON.stringify(kind)}, so the port carries a different request list`,
      );
    }
  }
  const pageReadsHash = inputs.currentHashes.get(PAGE_READS_REL);
  if (typeof pageReadsHash !== 'string') {
    fail(
      `${PAGE_READS_REL} is missing from the hashed tree, so the no-page-request port cannot be proved untouched`,
    );
  }
  if (pageReadsHash !== baseline.hashes.get(PAGE_READS_REL)) {
    fail(
      `${PAGE_READS_REL}: sha256 is ${pageReadsHash} where the baseline at ${baseline.head} carries ${String(baseline.hashes.get(PAGE_READS_REL))} — the no-page-request port moved and this milestone adds no page-request transport`,
    );
  }
  const limitRecord = recordDoc?.diagnostics?.devtoolsLimit;
  if (!isObject(limitRecord)) {
    fail(
      `${RECORD_REL}: diagnostics.devtoolsLimit is missing, so the DevTools panel limit baseline cannot be read`,
    );
  }
  const limitLines = devtoolsLimitText.split(/\r?\n/);
  const limitStart = Number(limitRecord.linePair?.start);
  const limitEnd = Number(limitRecord.linePair?.end);
  const limitLineTexts = Array.isArray(limitRecord.lineTexts)
    ? limitRecord.lineTexts.map(String)
    : [];
  if (
    !Number.isInteger(limitStart) ||
    !Number.isInteger(limitEnd) ||
    limitEnd !== limitStart + 1 ||
    limitLineTexts.length !== 2
  ) {
    fail(
      `${RECORD_REL}: diagnostics.devtoolsLimit names no line pair and two line texts (reads ${asJson(limitRecord.linePair)} and ${asJson(limitRecord.lineTexts)})`,
    );
  }
  const actualLimitPair = [
    (limitLines[limitStart - 1] ?? '').trim(),
    (limitLines[limitEnd - 1] ?? '').trim(),
  ];
  if (asJson(actualLimitPair) !== asJson(limitLineTexts)) {
    fail(
      `${DEVTOOLS_LIMIT_REL}: lines ${String(limitStart)}-${String(limitEnd)} read ${asJson(actualLimitPair)}, where the baseline record carries ${asJson(limitLineTexts)} — the DevTools panel limit moved`,
    );
  }
  for (const clause of DEVTOOLS_LIMIT_CLAUSES) {
    if (!devtoolsLimitText.includes(clause)) {
      fail(
        `${DEVTOOLS_LIMIT_REL} no longer states ${JSON.stringify(clause)}, so the DevTools panel limit is not the one named constant`,
      );
    }
  }
  const limitHash = inputs.currentHashes.get(DEVTOOLS_LIMIT_REL);
  if (typeof limitHash !== 'string') {
    fail(
      `${DEVTOOLS_LIMIT_REL} is missing from the hashed tree, so the DevTools panel limit cannot be proved untouched`,
    );
  }
  if (limitHash !== String(limitRecord.sha256 ?? '')) {
    fail(
      `${DEVTOOLS_LIMIT_REL}: sha256 is ${limitHash}, where the baseline record carries ${JSON.stringify(limitRecord.sha256)} — the DevTools panel limit moved`,
    );
  }
  if (limitHash !== baseline.hashes.get(DEVTOOLS_LIMIT_REL)) {
    fail(
      `${DEVTOOLS_LIMIT_REL}: sha256 is ${limitHash} where the baseline at ${baseline.head} carries ${String(baseline.hashes.get(DEVTOOLS_LIMIT_REL))} — the DevTools panel limit moved`,
    );
  }

  // --------------------------------------- E17 forbidden added tokens (N10) ----
  const scanTargets = [
    [JOIN_REL, joinText],
    [PANE_REL, paneText],
    ...candidateSuites.map((suite) => [
      suite,
      inputs.suiteTexts.get(suite) ?? '',
    ]),
  ];
  let scannedTokens = 0;
  let maskedFiles = 0;
  for (const [rel, text] of scanTargets) {
    requireCodeText(
      text,
      rel,
      'the milestone source for the forbidden-token scan',
    );
    const masked = maskStringLiterals(text);
    if (masked.trim() === '') {
      fail(
        `${rel} masks to no code, so the forbidden-token scan would pass over nothing`,
      );
    }
    maskedFiles += 1;
    for (const token of FORBIDDEN_CODE_TOKENS) {
      const match = token.pattern.exec(masked);
      if (match !== null) {
        fail(
          `${rel} carries ${token.label} (${JSON.stringify(match[0])}) — no chrome member or mock, message send or listener, content script, code generator or Tier 2 opt-in token is added by this milestone`,
        );
      }
      scannedTokens += 1;
    }
  }
  let productTokens = 0;
  for (const [rel, text] of [
    [JOIN_REL, joinText],
    [PANE_REL, paneText],
  ]) {
    const bare = stripComments(text);
    if (bare.trim() === '') {
      fail(
        `${rel} carries no text outside comments, so the product token scan would pass over nothing`,
      );
    }
    for (const token of FORBIDDEN_PRODUCT_TEXT_TOKENS) {
      if (bare.includes(token.text)) {
        fail(
          `${rel} carries ${token.label} (${JSON.stringify(token.text)}) — no manifest entry, content script, code generator or Tier 2 opt-in token is added by this milestone`,
        );
      }
      productTokens += 1;
    }
    for (const match of bare.matchAll(MESSAGE_TYPE_PATTERN)) {
      fail(
        `${rel} quotes the message type ${JSON.stringify(match[1])} — this milestone adds no message type`,
      );
    }
    productTokens += 1;
  }

  // ------------------------------------------------------ N12 the claims ----
  let titlesScanned = 0;
  let needlesScanned = 0;
  for (const suite of candidateSuites) {
    const suiteText = inputs.suiteTexts.get(suite) ?? '';
    for (const title of testTitlesOf(suiteText)) {
      titlesScanned += 1;
      for (const claim of CLAIM_TITLE_PATTERNS) {
        const match = claim.pattern.exec(title);
        if (match !== null) {
          fail(
            `${suite} declares the test title ${JSON.stringify(title)}, which claims ${claim.label} (${JSON.stringify(match[0])}) — no test title, assertion or annotation of a suite this milestone adds claims the panel ran live, the fixture was exercised or a live capture happened`,
          );
        }
      }
    }
    for (const [what, parts] of LIVE_CLAIM_NEEDLES) {
      needlesScanned += 1;
      const needle = parts.join('');
      assert.equal(
        typeof needle,
        'string',
        `${suite}: the claim needle for ${what} is not a string`,
      );
    }
    const claim = claimIn(suiteText);
    if (claim !== null) {
      fail(
        `${suite} carries the claim ${JSON.stringify(claim.needle)} (${claim.what}) — no test title, assertion or annotation of a suite this milestone adds makes that claim`,
      );
    }
    for (const token of FORBIDDEN_DRIVE_TOKENS) {
      if (suiteText.includes(token)) {
        fail(
          `${suite} carries ${JSON.stringify(token)}, so a suite this milestone adds drives a browser the DevTools panel cannot be`,
        );
      }
    }
  }
  if (titlesScanned === 0) {
    fail(
      `${GATE_REL}: the suites this milestone adds declare 0 test titles, so the no-drive title scan would pass over nothing`,
    );
  }
  if (needlesScanned === 0) {
    fail(
      `${GATE_REL}: 0 claim needle was scanned, so the no-claim text scan would pass over nothing`,
    );
  }

  return {
    budget,
    records: {
      manifestRows: rows.length,
      baselineRows: baselineRows.length,
      appendedRows: rows.slice(baselineRows.length).map((row) => row.recording),
      requiredRecords: recordEvidence,
      censusRow: censusRow === undefined ? 'absent' : censusRow.suite,
      gateRows: gate.rowCount,
      gateLiteralRows: gate.literalRows,
      gateBaselineRows: baselineGateRows.length,
      milestoneSuites: candidateSuites,
      ownGateRow: ownIndex,
      previousGateRow: previousIndex,
    },
    vetoes: {
      explainerHashes,
      fixtureTrees: fixtureSummary,
      extensionRuntimeFiles: baseline.extensionRuntimePaths.length,
      addedRuntimeFiles: addedRuntime,
      manifestEntries: reading.manifestKeys.length,
      contentScripts: reading.contentScripts.length,
      relayedTypes: reading.relayedTypes.length,
      messageTypes: reading.messageTypes.length,
      dependencies: snapshot.dependencies.length,
      devDependencies: snapshot.devDependencies.length,
      pageReadsHash,
      devtoolsLimitHash: limitHash,
      pins: pins.rows.length,
    },
    tokens: {
      maskedFiles,
      scannedTokens,
      productTokens,
    },
    claims: {
      suites: candidateSuites.length,
      titles: titlesScanned,
      needles: needlesScanned,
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
  const currentHashes = new Map();
  for (const rel of baseline.hashes.keys()) {
    currentHashes.set(rel, sha256(readRealBytes(rel)));
  }
  const extensionFiles = readdirSync(pathOf(EXTENSION_DIR), {
    withFileTypes: true,
  })
    .filter(
      (entry) =>
        entry.isFile() &&
        (entry.name.endsWith('.js') || entry.name === 'manifest.json'),
    )
    .map((entry) => `${EXTENSION_DIR}/${entry.name}`)
    .sort();
  for (const rel of extensionFiles) {
    if (!currentHashes.has(rel)) {
      currentHashes.set(rel, sha256(readRealBytes(rel)));
    }
  }
  const headTrees = new Map();
  for (const tree of baseline.fixtureTrees) {
    headTrees.set(tree.path, gitObjectAt('HEAD', tree.path));
  }
  const suiteTexts = new Map();
  for (const name of readdirSync(pathOf('scripts'))
    .filter((entry) => entry.endsWith('.test.mjs'))
    .sort()) {
    const rel = `scripts/${name}`;
    suiteTexts.set(rel, readReal(rel));
  }
  if (!suiteTexts.has(SELF_REL)) {
    suiteTexts.set(SELF_REL, readReal(SELF_REL));
  }
  const recordingsText = readReal(RECORDINGS_REL);
  const manifest = readManifestRows(recordingsText);
  const recordPaths = new Set([
    ...MILESTONE_RECORDS.map((entry) => entry.recording),
    CENSUS_RECORD_REL,
    ...manifest.rows
      .map((row) => row.recording)
      .filter((recording) => recording.startsWith(MILESTONE_RECORD_PREFIX)),
  ]);
  const recordTexts = new Map();
  for (const rel of [...recordPaths].sort()) {
    if (existsSync(pathOf(rel))) {
      recordTexts.set(rel, readReal(rel));
    }
  }
  const inputs = {
    recordText,
    budgetText: readReal(BUDGET_REL),
    gateText: readReal(GATE_REL),
    recordingsText,
    pinSuiteText: readReal(PIN_SUITE_REL),
    devtoolsLimitText: readReal(DEVTOOLS_LIMIT_REL),
    pageReadsText: readReal(PAGE_READS_REL),
    manifestText: readReal(MANIFEST_REL),
    backgroundText: readReal(BACKGROUND_REL),
    relayText: readReal(RELAY_REL),
    joinText: readReal(JOIN_REL),
    paneText: readReal(PANE_REL),
    packageJsonText: readReal(PACKAGE_REL),
    packageLockText: readReal(PACKAGE_LOCK_REL),
    suiteTexts,
    recordTexts,
    currentHashes,
    extensionFiles,
    headTrees,
  };
  CACHED_STATE = { inputs, baseline, record };
  return CACHED_STATE;
}

/** @param {any} inputs @returns {any} */
function cloneInputs(inputs) {
  return {
    ...inputs,
    suiteTexts: new Map(inputs.suiteTexts),
    recordTexts: new Map(inputs.recordTexts),
    currentHashes: new Map(inputs.currentHashes),
    headTrees: new Map(inputs.headTrees),
    extensionFiles: [...inputs.extensionFiles],
  };
}

/** @param {any} inputs @returns {any} */
function verify(inputs) {
  return verifyUnchanged(inputs, realState().baseline);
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

// -------------------------------------------------------------- E18 writers ----

/**
 * The wallet of environment variables one suite run sees: every armed capture flag removed, then
 * the one arm this run exercises set to 1 for an armed run and no arm set for a default run. The
 * test runner's own context variable is removed with them: a nested `node --test` handed that
 * context skips every file it is given and still exits 0, so a writer run inside the runner would
 * report success having executed nothing. The writer runs as its own process here, not as a
 * nested test file.
 * @param {string | null} armName
 * @returns {Record<string, string | undefined>}
 */
function armEnv(armName) {
  const env = { ...process.env };
  for (const key of Object.keys(env)) {
    if (/^M\d{3}_CAPTURE$/.test(key)) delete env[key];
    if (key === 'NODE_TEST_CONTEXT') delete env[key];
  }
  if (armName !== null) env[armName] = '1';
  return env;
}

/**
 * The passing test count one writer run reported, refusing a run that reported none or that
 * failed a test: a nested `node --test` that skipped its files exits 0 with no count at all, so a
 * run that passed over nothing is named rather than counted as an idempotent pass.
 * @param {string} output
 * @param {string} recording
 * @param {string} suite
 * @param {string} run
 * @returns {number}
 */
function reportedPasses(output, recording, suite, run) {
  const passMatch = /(?:^|\n)\s*(?:ℹ|#) pass (\d+)/.exec(output);
  if (passMatch === null) {
    fail(
      `${recording}: the ${run} of ${suite} reported no passing test count, so it passed over nothing: ${output.slice(-600)}`,
    );
  }
  const passed = Number(passMatch[1]);
  if (!(passed > 0)) {
    fail(
      `${recording}: the ${run} of ${suite} reported ${String(passed)} passing test(s), so it passed over nothing: ${output.slice(-600)}`,
    );
  }
  const failMatch = /(?:^|\n)\s*(?:ℹ|#) fail (\d+)/.exec(output);
  if (failMatch !== null && Number(failMatch[1]) !== 0) {
    fail(
      `${recording}: the ${run} of ${suite} reported ${failMatch[1]} failing test(s): ${output.slice(-600)}`,
    );
  }
  return passed;
}

/**
 * The argv one unarmed check command names, parsed from the record's own `capture.check` so the
 * suite runs the writer's own check rather than a command this suite invented.
 * @param {string} check
 * @param {string} suite
 * @param {string} recording
 * @returns {string[]}
 */
function checkArgv(check, suite, recording) {
  const tokens = check
    .trim()
    .split(/\s+/)
    .filter((token) => token !== '');
  if (tokens[0] !== 'node') {
    fail(
      `${recording}: capture.check reads ${JSON.stringify(check)}, where the unarmed check runs node --test ${suite}`,
    );
  }
  if (!tokens.includes('--test')) {
    fail(
      `${recording}: capture.check reads ${JSON.stringify(check)}, where the unarmed check runs node --test ${suite}`,
    );
  }
  if (!tokens.includes(suite)) {
    fail(
      `${recording}: capture.check reads ${JSON.stringify(check)}, where the writer suite is ${suite}`,
    );
  }
  return tokens.slice(1);
}

/**
 * The idempotence rule E18 proves, over the three observed runs of one armed writer: the record is
 * byte-identical by sha256 after every run, the second armed run writes nothing and the default
 * run writes nothing.
 * @param {string} recording
 * @param {string} initialSha
 * @param {Array<{ run: string, kind: string, beforeSha: string, afterSha: string, wrote: boolean }>} runs
 * @returns {void}
 */
function assertWriterIdempotence(recording, initialSha, runs) {
  if (!Array.isArray(runs) || runs.length !== 3) {
    fail(
      `${recording}: expected the three runs (first armed, second armed, default) and read ${String(Array.isArray(runs) ? runs.length : 'no')} run(s)`,
    );
  }
  for (const run of runs) {
    assert.equal(
      run.beforeSha,
      initialSha,
      `${recording}: the ${run.run} started from sha256 ${run.beforeSha}, where the record was held at ${initialSha}`,
    );
    if (run.afterSha !== initialSha) {
      fail(
        `${recording}: the ${run.run} changed the record's bytes: sha256 ${initialSha} -> ${run.afterSha} — every run leaves the record byte-identical`,
      );
    }
  }
  const secondArmed = runs[1];
  if (secondArmed.wrote) {
    fail(
      `${recording}: the second armed run wrote, and nothing had moved (sha256 ${initialSha} before and after, mtime moved) — a second armed run changes no byte and writes nothing`,
    );
  }
  const defaultRun = runs[2];
  if (defaultRun.wrote) {
    fail(
      `${recording}: the default run wrote, and a default run is a read (sha256 ${initialSha} before and after, mtime moved) — the default run writes nothing`,
    );
  }
}

/**
 * The rows the manifest declares for this milestone's records and the copy-check surface records.
 * @param {Array<{ recording: string, suite: string, arm: string }>} rows
 * @returns {Array<{ recording: string, suite: string, arm: string }>}
 */
function e18Rows(rows) {
  return rows.filter(
    (row) =>
      row.recording.startsWith(MILESTONE_RECORD_PREFIX) ||
      COPY_CHECK_SURFACE_RECORDS.includes(row.recording),
  );
}

/**
 * Run one E18 row: the record's bytes held before, the armed command run twice and the unarmed
 * check once, asserting the record is byte-identical by sha256 after each run and written by
 * neither the second armed run nor the default run.
 * @param {{ recording: string, suite: string, arm: string }} row
 * @returns {{ recording: string, suite: string, arm: string, initialSha: string, bytes: number, runs: Array<{ run: string, kind: string, wrote: boolean, afterSha: string }> }}
 */
function runWriterRecord(row) {
  const recordPath = pathOf(row.recording);
  const recordText = readRealBytes(row.recording).toString('utf8');
  const declared = requireJsonText(
    recordText,
    row.recording,
    'the armed record',
  );
  const check = String(declared?.capture?.check ?? `node --test ${row.suite}`);
  const argv = checkArgv(check, row.suite, row.recording);
  const armName = row.arm.split('=')[0];
  const initialSha = sha256(readFileSync(recordPath));
  let priorSha = initialSha;
  let priorStat = statSync(recordPath);
  const runs = [];
  const plan = [
    ['first armed run', 'armed', armName],
    ['second armed run', 'armed', armName],
    ['default run', 'default', null],
  ];
  for (const [run, kind, envArm] of plan) {
    const result = spawnSync(process.execPath, argv, {
      cwd: ROOT,
      env: armEnv(envArm),
      encoding: 'utf8',
      maxBuffer: 64 * 1024 * 1024,
      timeout: 300000,
    });
    if (result.error !== undefined) {
      fail(
        `${row.recording}: the ${run} of ${row.suite} could not run: ${result.error.message}`,
      );
    }
    if (result.status !== 0) {
      const output = `${String(result.stdout ?? '')}\n${String(result.stderr ?? '')}`;
      fail(
        `${row.recording}: the ${run} of ${row.suite} exited ${String(result.status)}: ${output.slice(-600)}`,
      );
    }
    const passes = reportedPasses(
      `${String(result.stdout ?? '')}\n${String(result.stderr ?? '')}`,
      row.recording,
      row.suite,
      run,
    );
    const nowBytes = readFileSync(recordPath);
    const nowSha = sha256(nowBytes);
    const nowStat = statSync(recordPath);
    const wrote = nowSha !== priorSha || nowStat.mtimeMs !== priorStat.mtimeMs;
    runs.push({ run, kind, wrote, afterSha: nowSha, passes });
    if (nowSha !== initialSha) {
      fail(
        `${row.recording}: the ${run} changed the record's bytes: sha256 ${initialSha} -> ${nowSha} — every run leaves the record byte-identical`,
      );
    }
    priorSha = nowSha;
    priorStat = nowStat;
  }
  assertWriterIdempotence(
    row.recording,
    initialSha,
    runs.map((entry) => ({ ...entry, beforeSha: initialSha })),
  );
  return {
    recording: row.recording,
    suite: row.suite,
    arm: row.arm,
    initialSha,
    bytes: readFileSync(recordPath).length,
    runs,
  };
}

/**
 * The rules one armed writer's text carries, read from the text itself: it names its own arm, its
 * armed toggle reads the environment, and it writes only when a value moved.
 * @param {string} writerText
 * @param {string} armName
 * @param {string} suiteRel
 * @returns {{ suite: string, armName: string, declaresArm: boolean, armedLine: string | null, flagName: string | null, armedFromEnv: boolean, guard: string | null, writesOnlyOnMove: boolean }}
 */
function readWriterRules(writerText, armName, suiteRel) {
  const text = requireCodeText(writerText, suiteRel, 'the armed writer source');
  const declaresArm = text.includes(armName);
  const envVarMatch = new RegExp(
    `const\\s+(\\w+)\\s*=\\s*['"]${escapeRegExp(armName)}['"]`,
  ).exec(text);
  const envTokens = [armName];
  if (envVarMatch !== null && envVarMatch[1] !== undefined) {
    envTokens.push(envVarMatch[1]);
  }
  const armedLineText = text
    .split(/\r?\n/)
    .find(
      (line) =>
        /const\s+\w+\s*=\s*String\(\s*process\.env/.test(line) &&
        envTokens.some((token) => line.includes(token)),
    );
  const guard = ['if (moved.length === 0) {', 'if (candidate === text)'].find(
    (candidate) => text.includes(candidate),
  );
  const flagMatch =
    armedLineText === undefined
      ? null
      : /const\s+(\w+)\s*=/.exec(armedLineText.trim());
  return {
    suite: suiteRel,
    armName,
    declaresArm,
    armedLine: armedLineText === undefined ? null : armedLineText.trim(),
    flagName: flagMatch === null ? null : (flagMatch[1] ?? null),
    armedFromEnv: armedLineText !== undefined,
    guard: guard === undefined ? null : guard,
    writesOnlyOnMove: guard !== undefined,
  };
}

/**
 * The three runs a writer carrying these rules would produce over a record nothing moved in: the
 * armed flag reaches the environment for an armed run and not for the default run, and the guard
 * skips the write when nothing moved.
 * @param {ReturnType<typeof readWriterRules>} rules
 * @param {string} initialSha
 * @returns {Array<{ run: string, kind: string, beforeSha: string, afterSha: string, wrote: boolean }>}
 */
function simulateWriterRuns(rules, initialSha) {
  return [
    {
      run: 'first armed run',
      kind: 'armed',
      beforeSha: initialSha,
      afterSha: initialSha,
      wrote: false,
    },
    {
      run: 'second armed run',
      kind: 'armed',
      beforeSha: initialSha,
      afterSha: initialSha,
      wrote: !rules.writesOnlyOnMove,
    },
    {
      run: 'default run',
      kind: 'default',
      beforeSha: initialSha,
      afterSha: initialSha,
      wrote: !rules.armedFromEnv,
    },
  ];
}

// ------------------------------------------------------------ the green runs ----

test('E15 the budget boundary keeps EXPECTED_INITIAL_BUDGET 520kb/1mb, PRE_MILESTONE_INITIAL_KB 535.44 kB and MILESTONE_BUDGET_MOVE naming M082 with its measured share, byte total and eager evidence at the derived ceiling', (t) => {
  const { inputs } = realState();
  const details = verify(inputs);
  const budget = details.budget;
  assert.deepEqual(budget.expectedInitialBudget, EXPECTED_BUDGET);
  assert.equal(budget.preMilestoneInitialKb, PRE_MILESTONE_INITIAL_KB);
  assert.equal(budget.milestoneBudgetMove.milestone, 'M082');
  assert.equal(budget.baselineBudget.milestone, 'M081');
  assert.equal(budget.baselineBudget.costKb, 75.97);
  assert.ok(
    budget.milestoneBudgetMove.costKb >= budget.baselineBudget.costKb,
    'the cumulative move never shrinks the 75.97 kB M081 ceiling',
  );
  assert.equal(
    budget.shareKb,
    0.02,
    `M082's measured eager share reads ${String(budget.shareKb)} kB`,
  );
  assert.equal(budget.ceilingKb, 611.43);
  assert.equal(budget.ceilingBytes, 611430);
  assert.equal(budget.measuredBytes, 611424);
  assert.ok(
    budget.slackBytes >= 0 && budget.slackBytes === 6,
    `the ceiling holds the measured total with ${String(budget.slackBytes)} B of slack`,
  );
  assert.equal(budget.eagerGrowth.grewBytes, 18);
  assert.equal(budget.eagerGrowth.fromBytes, 162354);
  assert.equal(budget.eagerGrowth.toBytes, 162372);
  // The computed ceiling holds the measured total, and one byte over the ceiling fails.
  assert.equal(
    assertBudgetCeiling(
      budget.measuredBytes,
      budget.ceilingKb,
      'the real ceiling',
    ),
    budget.ceilingBytes,
    'the declared ceiling holds the measured byte total',
  );
  assert.throws(
    () =>
      assertBudgetCeiling(
        budget.ceilingBytes + 1,
        budget.ceilingKb,
        'one byte over the ceiling',
      ),
    (error) => {
      const message = messageOf(error);
      assert.ok(message.includes(String(budget.ceilingBytes + 1)), message);
      assert.ok(message.includes(String(budget.ceilingKb)), message);
      assert.match(message, /ceiling/);
      return true;
    },
    'one byte over the ceiling must fail naming the byte and the ceiling',
  );
  t.diagnostic(
    `E15 budget: EXPECTED_INITIAL_BUDGET ${asJson(budget.expectedInitialBudget)}, PRE_MILESTONE_INITIAL_KB ${String(budget.preMilestoneInitialKb)} kB, MILESTONE_BUDGET_MOVE ${asJson(budget.milestoneBudgetMove)} over the ${asJson(budget.baselineBudget)} ${budget.baselineBudget.milestone} move, M082's share ${String(budget.shareKb)} kB, measured ${String(budget.measuredBytes)} B (${String(budget.measuredKb)} kB), ceiling ${String(budget.ceilingKb)} kB (${String(budget.ceilingBytes)} B), slack ${String(budget.slackBytes)} B, eager main.js grew ${String(budget.eagerGrowth.grewBytes)} B (${String(budget.eagerGrowth.fromBytes)} B → ${String(budget.eagerGrowth.toBytes)} B)`,
  );
});

test('E15 mutants: raising the ceiling, editing the baseline or omitting the measured share each reddens naming the byte or the value it moved', () => {
  const { inputs } = realState();
  const real = verify(inputs);
  {
    const raised = Number(
      (real.budget.milestoneBudgetMove.costKb + 1).toFixed(2),
    );
    expectRed(
      (copy) => {
        copy.budgetText = replaceOnce(
          copy.budgetText,
          `costKb: ${String(real.budget.milestoneBudgetMove.costKb)},`,
          `costKb: ${String(raised)},`,
          'the raised-ceiling mutant',
        );
      },
      (message) => {
        assert.ok(message.includes(BUDGET_REL), message);
        assert.ok(message.includes('MILESTONE_BUDGET_MOVE'), message);
        assert.ok(message.includes(String(raised)), message);
        assert.ok(message.includes(String(real.budget.shareKb)), message);
      },
      'a raised ceiling must redden naming the declared cost and the share it moved',
    );
  }
  {
    expectRed(
      (copy) => {
        copy.budgetText = replaceOnce(
          copy.budgetText,
          'export const PRE_MILESTONE_INITIAL_KB = 535.44;',
          'export const PRE_MILESTONE_INITIAL_KB = 545.44;',
          'the edited-baseline mutant',
        );
      },
      (message) => {
        assert.ok(message.includes(BUDGET_REL), message);
        assert.ok(message.includes('PRE_MILESTONE_INITIAL_KB'), message);
        assert.ok(message.includes('545.44'), message);
        assert.ok(message.includes('535.44'), message);
      },
      'an edited baseline must redden naming both baseline values',
    );
  }
  {
    expectRed(
      (copy) => {
        copy.budgetText = replaceOnce(
          copy.budgetText,
          'M082 (2026-12-17) adds its share of 0.02 kB',
          'M082 (2026-12-17) adds its share',
          'the omitted-share mutant',
        );
      },
      (message) => {
        assert.ok(message.includes(BUDGET_REL), message);
        assert.ok(message.includes('M082'), message);
        assert.ok(message.includes('0.02'), message);
      },
      'omitting the measured share must redden naming the value it moved',
    );
  }
  {
    expectRed(
      (copy) => {
        copy.budgetText = replaceOnce(
          copy.budgetText,
          "  maximumWarning: '520kb',",
          "  maximumWarning: '600kb',",
          'the widened-warning mutant',
        );
      },
      (message) => {
        assert.ok(message.includes(BUDGET_REL), message);
        assert.ok(message.includes('EXPECTED_INITIAL_BUDGET'), message);
        assert.ok(message.includes('520kb'), message);
        assert.ok(message.includes('600kb'), message);
      },
      'widening the warning must redden naming the budget it moved',
    );
  }
});

test('E16 the recordings manifest declares every record this milestone writes or re-derives with its own armed writer and no baseline row from capture.head is dropped or changed', (t) => {
  const { inputs, baseline, record } = realState();
  const details = verify(inputs);
  const records = details.records;
  assert.equal(records.baselineRows, record.manifest.recordings.rows.length);
  assert.ok(records.manifestRows >= records.baselineRows + 2);
  assert.ok(
    records.appendedRows.includes(RECORD_REL),
    `the appended rows ${asJson(records.appendedRows)} name no ${RECORD_REL}`,
  );
  assert.ok(
    records.appendedRows.includes(
      'research/raw/m082-trigger-payoff-record.json',
    ),
    `the appended rows ${asJson(records.appendedRows)} name no research/raw/m082-trigger-payoff-record.json`,
  );
  const rows = readManifestRows(inputs.recordingsText).rows;
  const census = rows.find((row) => row.recording === CENSUS_RECORD_REL);
  assert.equal(
    records.censusRow,
    census === undefined ? 'absent' : census.suite,
    `the verdict-claims census row reads ${records.censusRow}, where the manifest carries ${census === undefined ? 'no row' : census.suite}`,
  );
  assert.equal(
    records.requiredRecords.length,
    MILESTONE_RECORDS.length + (census === undefined ? 0 : 1),
    `the required record list carries ${String(records.requiredRecords.length)} row(s)`,
  );
  for (const evidence of records.requiredRecords) {
    assert.match(evidence.arm, /^M\d{3}_CAPTURE=1$/);
    assert.ok(evidence.suite !== '');
  }
  t.diagnostic(
    `E16 manifest: ${String(records.manifestRows)} recordings row(s), the ${String(records.baselineRows)} baseline row(s) from ${baseline.head} unchanged in order, appended: ${asJson(records.appendedRows)}, the verdict-claims census row ${records.censusRow}`,
  );
  t.diagnostic(
    `E16 records: ${records.requiredRecords.map((entry) => `${entry.recording} -> ${entry.suite} (${entry.arm})`).join('; ')}`,
  );
});

test('E16 mutants: dropping a manifest row, changing a baseline row or hand-editing a record capture block each redden naming the record', () => {
  {
    const dropped = 'research/raw/m082-trigger-payoff-record.json';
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
    const row = 'research/raw/m044-gate-shapes.json';
    expectRed(
      (copy) => {
        const rows = JSON.parse(copy.recordingsText);
        const target = rows.find((entry) => entry.recording === row);
        assert.ok(
          target !== undefined,
          `row ${row} not found in ${RECORDINGS_REL}`,
        );
        target.arm = 'M099_CAPTURE=1';
        copy.recordingsText = JSON.stringify(rows);
      },
      (message) => {
        assert.ok(message.includes(RECORDINGS_REL), message);
        assert.ok(message.includes(row), message);
        assert.match(message, /dropped|changed|moved/);
      },
      'changing a baseline manifest row must redden naming the row',
    );
  }
  {
    const edited = RECORD_REL;
    expectRed(
      (copy) => {
        const doc = JSON.parse(copy.recordTexts.get(edited));
        doc.capture.command = String(doc.capture.command).replace(
          /M082_CAPTURE/g,
          'NO_CAPTURE',
        );
        doc.capture.armedBy = 'NO_CAPTURE=1';
        copy.recordTexts.set(edited, JSON.stringify(doc));
      },
      (message) => {
        assert.ok(message.includes(edited), message);
        assert.match(message, /hand-edited|armed writer|arm/);
      },
      'hand-editing a declared record capture block must redden naming the record',
    );
  }
});

test('E16 every suite this milestone adds carries its SUITE_DIFF_REASONS row appended after the last earlier block', (t) => {
  const { inputs } = realState();
  const details = verify(inputs);
  const records = details.records;
  assert.ok(records.milestoneSuites.includes(SELF_REL));
  for (const suite of EARLIER_MILESTONE_SUITES) {
    assert.ok(
      records.milestoneSuites.includes(suite),
      `the milestone suite list ${asJson(records.milestoneSuites)} names no ${suite}`,
    );
  }
  assert.ok(records.ownGateRow > records.previousGateRow);
  assert.ok(records.ownGateRow >= records.gateLiteralRows);
  assert.equal(records.gateBaselineRows, 155);
  t.diagnostic(
    `E16 gate: ${String(records.gateRows)} SUITE_DIFF_REASONS rows (${String(records.gateLiteralRows)} literal) with the ${String(records.gateBaselineRows)} baseline rows from the record unchanged; the milestone suites: ${records.milestoneSuites.join(', ')}; the ${SELF_REL} row stands at ${String(records.ownGateRow)} after ${PREVIOUS_SUITE_REL} at ${String(records.previousGateRow)}`,
  );
});

test('E16 mutants: adding a suite without its SUITE_DIFF_REASONS row reddens naming the suite', () => {
  expectRed(
    (copy) => {
      copy.suiteTexts.set(
        'scripts/m082-extra.test.mjs',
        '// M082 T099 — an added suite without its row.\ntest("an added suite", () => {});\n',
      );
    },
    (message) => {
      assert.ok(message.includes(GATE_REL), message);
      assert.ok(message.includes('scripts/m082-extra.test.mjs'), message);
      assert.match(message, /SUITE_DIFF_REASONS/);
    },
    'adding a suite without its SUITE_DIFF_REASONS row must redden naming the suite',
  );
});

test('E17 the pinned explainer sources, the fixture trees, the extension manifest and runtime files and the dependency sets hash to the baseline and the pins keep reddening', (t) => {
  const { inputs, baseline } = realState();
  const details = verify(inputs);
  const vetoes = details.vetoes;
  assert.equal(Object.keys(vetoes.explainerHashes).length, 4);
  assert.ok(vetoes.fixtureTrees['spikes/ng222-ssr']);
  assert.ok(vetoes.fixtureTrees['spikes/ng222-app']);
  assert.equal(vetoes.fixtureTrees['spikes/ng222-ssr'].files, 29);
  assert.equal(vetoes.fixtureTrees['spikes/ng222-app'].files, 53);
  assert.ok(vetoes.extensionRuntimeFiles > 0);
  assert.deepEqual(vetoes.addedRuntimeFiles, [JOIN_REL]);
  assert.equal(vetoes.dependencies, 9);
  assert.equal(vetoes.devDependencies, 23);
  assert.equal(vetoes.pins, 4);
  // The held-out pin check passes over the real hashes and reddens when an in-memory copy is
  // doctored, naming the file it changed.
  const pins = readHeldOutPins(inputs.pinSuiteText);
  checkHeldOutPins(pins, inputs.currentHashes);
  const doctored = new Map(inputs.currentHashes);
  const doctoredFile = pins.rows[0].file;
  doctored.set(doctoredFile, sha256(`${doctoredFile} doctored in memory`));
  assert.throws(
    () => checkHeldOutPins(pins, doctored),
    (error) => {
      const message = messageOf(error);
      assert.ok(message.includes(doctoredFile), message);
      assert.match(message, /changed/);
      return true;
    },
    'a doctored in-memory copy of a pinned explainer source must redden naming the file',
  );
  t.diagnostic(
    `E17 explainers: four pinned sources hashed to ${baseline.head}: ${asJson(vetoes.explainerHashes)}`,
  );
  t.diagnostic(
    `E17 fixtures: ${asJson(vetoes.fixtureTrees)} hashed to ${baseline.head}; extension runtime files ${String(vetoes.extensionRuntimeFiles)} with added ${asJson(vetoes.addedRuntimeFiles)}; dependencies ${String(vetoes.dependencies)} and devDependencies ${String(vetoes.devDependencies)} naming the baseline record's sets`,
  );
});

test('E17 mutants: changing a fixture, an explainer source, a dependency, an extension runtime file, the page-read port or the DevTools limit each reddens naming the file, token or dependency', () => {
  {
    const { baseline } = realState();
    const rel = baseline.fixtureFiles.get('spikes/ng222-ssr')[0];
    expectRed(
      (copy) => {
        copy.currentHashes.set(rel, sha256(`${rel} tampered`));
      },
      (message) => {
        assert.ok(message.includes(rel), message);
        assert.ok(message.includes('spikes/ng222-ssr'), message);
        assert.match(message, /fixture tree moved|fixture/);
      },
      'modifying a fixture file must redden naming the file',
    );
  }
  {
    const { inputs } = realState();
    const source = readHeldOutPins(inputs.pinSuiteText).rows[0].file;
    expectRed(
      (copy) => {
        copy.currentHashes.set(source, sha256(`${source} tampered`));
      },
      (message) => {
        assert.ok(message.includes(source), message);
        assert.match(message, /pinned explainer source moved|held-out pin/);
      },
      'editing a pinned explainer source must redden naming the file',
    );
  }
  {
    expectRed(
      (copy) => {
        const pkg = JSON.parse(copy.packageJsonText);
        pkg.dependencies['left-pad'] = '1.0.0';
        copy.packageJsonText = JSON.stringify(pkg);
      },
      (message) => {
        assert.ok(message.includes(PACKAGE_REL), message);
        assert.ok(message.includes('left-pad'), message);
        assert.match(message, /dependenc/);
      },
      'adding a dependency must redden naming the dependency',
    );
  }
  {
    expectRed(
      (copy) => {
        const pkg = JSON.parse(copy.packageJsonText);
        delete pkg.devDependencies.yaml;
        copy.packageJsonText = JSON.stringify(pkg);
      },
      (message) => {
        assert.ok(message.includes(PACKAGE_REL), message);
        assert.ok(message.includes('yaml'), message);
        assert.match(message, /devDependencies/);
      },
      'dropping a devDependency must redden naming the dependency',
    );
  }
  {
    expectRed(
      (copy) => {
        copy.currentHashes.set(RELAY_REL, sha256(`${RELAY_REL} tampered`));
      },
      (message) => {
        assert.ok(message.includes(RELAY_REL), message);
        assert.match(message, /extension runtime file moved/);
      },
      'changing an extension runtime file must redden naming the file',
    );
  }
  {
    const added = 'extension/added-runtime.js';
    expectRed(
      (copy) => {
        copy.extensionFiles = [...copy.extensionFiles, added].sort();
      },
      (message) => {
        assert.ok(message.includes(EXTENSION_DIR), message);
        assert.ok(message.includes(added), message);
      },
      'adding an extension runtime file must redden naming the file',
    );
  }
  {
    const { inputs } = realState();
    const tree = 'spikes/ng222-app';
    expectRed(
      (copy) => {
        copy.headTrees.set(tree, 'f'.repeat(40));
        assert.notEqual(
          copy.headTrees.get(tree),
          inputs.headTrees.get(tree),
          `the head tree mutant did not move ${tree}`,
        );
      },
      (message) => {
        assert.ok(message.includes(tree), message);
        assert.match(message, /fixture tree/);
      },
      'moving the tracked fixture tree must redden naming the tree',
    );
  }
  {
    expectRed(
      (copy) => {
        copy.currentHashes.set(
          PAGE_READS_REL,
          sha256(`${PAGE_READS_REL} tampered`),
        );
      },
      (message) => {
        assert.ok(message.includes(PAGE_READS_REL), message);
        assert.match(message, /no-page-request port moved|page-request/);
      },
      'changing the page-read port must redden naming the file',
    );
  }
  {
    expectRed(
      (copy) => {
        copy.pageReadsText = replaceOnce(
          copy.pageReadsText,
          'no page-request transport exists in this build',
          'a page-request transport exists in this build',
          'the page-read clause mutant',
        );
      },
      (message) => {
        assert.ok(message.includes(PAGE_READS_REL), message);
        assert.ok(
          message.includes('no page-request transport exists in this build'),
          message,
        );
      },
      'dropping the no-page-request reading must redden naming the file and the clause',
    );
  }
  {
    expectRed(
      (copy) => {
        copy.devtoolsLimitText = replaceOnce(
          copy.devtoolsLimitText,
          'the DevTools panel cannot be driven',
          'the DevTools panel can be driven',
          'the DevTools-limit clause mutant',
        );
      },
      (message) => {
        assert.ok(message.includes(DEVTOOLS_LIMIT_REL), message);
        assert.ok(
          message.includes('the DevTools panel cannot be driven'),
          message,
        );
      },
      'dropping the no-panel-drive reading must redden naming the file and the clause',
    );
  }
});

test('E17 the extension reading carries no added manifest entry, content script or message type', (t) => {
  const { inputs, baseline } = realState();
  const details = verify(inputs);
  const vetoes = details.vetoes;
  assert.ok(vetoes.manifestEntries > 0);
  assert.ok(vetoes.contentScripts > 0);
  assert.ok(vetoes.relayedTypes > 0);
  assert.ok(vetoes.messageTypes > 0);
  t.diagnostic(
    `E17 extension reading: ${String(vetoes.manifestEntries)} manifest entries, ${String(vetoes.contentScripts)} content_scripts declarations, ${String(vetoes.relayedTypes)} RELAYED_TYPES and ${String(vetoes.messageTypes)} message types, equal to the baseline at ${baseline.head}`,
  );
});

test('E17 mutants: adding a manifest entry, a content script, a RELAYED_TYPE or a message type each reddens naming the token or manifest', () => {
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
        assert.match(message, /manifest entr/);
      },
      'adding a manifest entry must redden naming the entry and the manifest',
    );
  }
  {
    expectRed(
      (copy) => {
        const manifest = JSON.parse(copy.manifestText);
        manifest[CONTENT_SCRIPTS].push({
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
        const addedType = tokenOf('angular-ai:', 'added-type');
        copy.backgroundText = `${copy.backgroundText.slice(0, close)}  '${addedType}',\n${copy.backgroundText.slice(close)}`;
      },
      (message) => {
        assert.ok(message.includes(BACKGROUND_REL), message);
        assert.ok(message.includes('RELAYED_TYPES'), message);
        assert.ok(
          message.includes(tokenOf('angular-ai:', 'added-type')),
          message,
        );
      },
      'adding a RELAYED_TYPE must redden naming RELAYED_TYPES and the type',
    );
  }
  {
    expectRed(
      (copy) => {
        const addedType = tokenOf('angular-ai:', 'added-message');
        copy.relayText += `\nconst addedMessageType = '${addedType}';\n`;
      },
      (message) => {
        assert.ok(message.includes(RELAY_REL), message);
        assert.ok(
          message.includes(tokenOf('angular-ai:', 'added-message')),
          message,
        );
        assert.match(message, /message type/);
      },
      'adding a message type must redden naming the type',
    );
  }
});

test('E17 no chrome member, content script, code generator or Tier 2 opt-in token is added to the milestone source', (t) => {
  const { inputs } = realState();
  const details = verify(inputs);
  assert.ok(details.tokens.maskedFiles > 0);
  assert.ok(details.tokens.scannedTokens > 0);
  assert.ok(details.tokens.productTokens > 0);
  t.diagnostic(
    `E17 forbidden tokens: ${String(details.tokens.maskedFiles)} milestone source(s) scanned through maskStringLiterals over ${String(details.tokens.scannedTokens)} code token(s), and the two product sources scanned over ${String(details.tokens.productTokens)} product token(s) and the quoted message-type pattern; none found`,
  );
});

test('E17 mutants: a chrome member, a chrome mock, a content script, a message type, a code generator and a Tier 2 opt-in token each redden naming the file and the token', () => {
  const chromeCode = tokenOf('const probe = chr', 'ome.devtools;');
  {
    expectRed(
      (copy) => {
        copy.joinText += `\n${chromeCode}\n`;
      },
      (message) => {
        assert.ok(message.includes(JOIN_REL), message);
        assert.match(message, /chrome member/);
      },
      'adding a chrome member to the join must redden naming the file and the token',
    );
  }
  {
    const mockCode = tokenOf('globalThis.chr', 'ome = { runtime: {} };');
    expectRed(
      (copy) => {
        copy.joinText += `\n${mockCode}\n`;
      },
      (message) => {
        assert.ok(message.includes(JOIN_REL), message);
        assert.match(message, /chrome mock/);
      },
      'adding a chrome mock to the join must redden naming the file and the token',
    );
  }
  {
    const sendCode = tokenOf('chrome.runtime.send', 'Message("x");');
    expectRed(
      (copy) => {
        copy.paneText += `\n${sendCode}\n`;
      },
      (message) => {
        assert.ok(message.includes(PANE_REL), message);
        assert.match(message, /chrome member|message send/);
      },
      'adding a message send to the pane must redden naming the file and the token',
    );
  }
  {
    const contentScript = tokenOf('const probe = "content', '_scripts";');
    expectRed(
      (copy) => {
        copy.paneText += `\n${contentScript}\n`;
      },
      (message) => {
        assert.ok(message.includes(PANE_REL), message);
        assert.ok(message.includes(CONTENT_SCRIPTS), message);
      },
      'adding a content script token to the pane must redden naming the file and the token',
    );
  }
  {
    const messageType = tokenOf(
      'const probe = "angular-ai:',
      'added-message";',
    );
    expectRed(
      (copy) => {
        copy.joinText += `\n${messageType}\n`;
      },
      (message) => {
        assert.ok(message.includes(JOIN_REL), message);
        assert.ok(
          message.includes(tokenOf('angular-ai:', 'added-message')),
          message,
        );
        assert.match(message, /message type/);
      },
      'adding a message type to the join must redden naming the file and the type',
    );
  }
  {
    const generator = tokenOf('const probe = "ng ', 'generate component";');
    expectRed(
      (copy) => {
        copy.paneText += `\n${generator}\n`;
      },
      (message) => {
        assert.ok(message.includes(PANE_REL), message);
        assert.ok(message.includes(tokenOf('ng ', 'generate')), message);
        assert.match(message, /code generator/);
      },
      'adding a code generator token to the pane must redden naming the file and the token',
    );
  }
  {
    const tierTwo = tokenOf('const probe = "Tier ', '2 opt-in";');
    expectRed(
      (copy) => {
        copy.paneText += `\n${tierTwo}\n`;
      },
      (message) => {
        assert.ok(message.includes(PANE_REL), message);
        assert.ok(message.includes(tokenOf('Tier ', '2')), message);
      },
      'adding a Tier 2 opt-in token to the pane must redden naming the file and the token',
    );
  }
});

test('E18 held-out: re-running each armed writer the manifest declares for this milestone beside the copy-check surface records twice and then unarmed leaves every record byte-identical by sha256 with no write on the second armed run and none on the default run', (t) => {
  const { inputs } = realState();
  verify(inputs);
  const rows = e18Rows(readManifestRows(inputs.recordingsText).rows);
  if (rows.length === 0) {
    fail(
      `${RECORDINGS_REL}: carries zero armed-writer row for this milestone's records and the copy-check surface records, and an empty enumeration is refused rather than passed over nothing`,
    );
  }
  assert.ok(
    rows.some((row) => row.recording === RECORD_REL),
    'the E18 enumeration names the baseline inputs record',
  );
  assert.ok(
    rows.some(
      (row) => row.recording === 'research/raw/m082-trigger-payoff-record.json',
    ),
    'the E18 enumeration names the trigger-payoff record',
  );
  for (const recording of COPY_CHECK_SURFACE_RECORDS) {
    assert.ok(
      rows.some((row) => row.recording === recording),
      `the E18 enumeration names the copy-check surface record ${recording}`,
    );
  }
  const results = rows.map((row) => runWriterRecord(row));
  for (const result of results) {
    assert.equal(result.runs.length, 3);
    for (const run of result.runs) {
      assert.equal(run.afterSha, result.initialSha);
      assert.ok(
        run.passes > 0,
        `the ${run.run} of ${result.suite} over ${result.recording} reported ${String(run.passes)} passing test(s), so the writer did not run`,
      );
    }
    assert.equal(result.runs[1].wrote, false);
    assert.equal(result.runs[2].wrote, false);
    t.diagnostic(
      `E18 ${result.recording}: ${String(result.bytes)} bytes, sha256 ${result.initialSha}, ${result.suite} ${result.arm} run three times reporting ${asJson(result.runs.map((run) => run.passes))} passing test(s), wrote ${asJson(result.runs.map((run) => run.wrote))}`,
    );
  }
});

test('E18 mutants: a writer that writes on the second armed run or on the default run reddens naming the record and the run', (t) => {
  const { inputs } = realState();
  const rows = e18Rows(readManifestRows(inputs.recordingsText).rows);
  if (rows.length === 0) {
    fail(
      `${RECORDINGS_REL}: carries zero armed-writer row, and the writer-mutant check is refused rather than passed over nothing`,
    );
  }
  let recognized = 0;
  for (const row of rows) {
    const suiteText = inputs.suiteTexts.get(row.suite) ?? readReal(row.suite);
    const armName = row.arm.split('=')[0];
    const rules = readWriterRules(suiteText, armName, row.suite);
    if (!rules.declaresArm) {
      fail(
        `${row.suite} names no ${armName} token, so the record ${row.recording} has no armed writer the rule can read`,
      );
    }
    if (!rules.armedFromEnv || rules.armedLine === null) {
      continue;
    }
    if (!rules.writesOnlyOnMove || rules.guard === null) {
      continue;
    }
    recognized += 1;
    const recordingSha = sha256(readRealBytes(row.recording));
    {
      const guardless = replaceOnce(
        suiteText,
        rules.guard,
        rules.guard.startsWith('if (candidate') ? 'if (false)' : 'if (false) {',
        `the second-armed-run writer mutant for ${row.suite}`,
      );
      const mutated = readWriterRules(guardless, armName, row.suite);
      assert.equal(
        mutated.writesOnlyOnMove,
        false,
        `${row.suite}: the second-armed-run writer mutant still carries its write-only-when-moved guard`,
      );
      assert.throws(
        () =>
          assertWriterIdempotence(
            row.recording,
            recordingSha,
            simulateWriterRuns(mutated, recordingSha),
          ),
        (error) => {
          const message = messageOf(error);
          assert.ok(message.includes(row.recording), message);
          assert.ok(message.includes('second armed run'), message);
          return true;
        },
        `a writer that writes on the second armed run must redden naming ${row.recording} and the run`,
      );
    }
    {
      const alwaysArmed = replaceOnce(
        suiteText,
        rules.armedLine,
        `const ${String(rules.flagName)} = true;`,
        `the default-run writer mutant for ${row.suite}`,
      );
      const mutated = readWriterRules(alwaysArmed, armName, row.suite);
      assert.equal(
        mutated.armedFromEnv,
        false,
        `${row.suite}: the default-run writer mutant still reads its arm from the environment`,
      );
      assert.throws(
        () =>
          assertWriterIdempotence(
            row.recording,
            recordingSha,
            simulateWriterRuns(mutated, recordingSha),
          ),
        (error) => {
          const message = messageOf(error);
          assert.ok(message.includes(row.recording), message);
          assert.ok(message.includes('default run'), message);
          return true;
        },
        `a writer that writes on the default run must redden naming ${row.recording} and the run`,
      );
    }
  }
  if (recognized === 0) {
    fail(
      `${RECORDINGS_REL}: no armed writer carried a readable environment-armed flag and write-only-when-moved guard, so the writer-mutant check would pass over nothing`,
    );
  }
  t.diagnostic(
    `E18 writer mutants: ${String(recognized)} of ${String(rows.length)} armed writer suite(s) read from their own text; a guard removed and an armed flag pinned true each redden naming the record, the second armed run and the default run`,
  );
});

test('N12 no test title, assertion or annotation of a suite this milestone adds claims the panel ran live, the fixture was exercised or a live capture happened', (t) => {
  const { inputs } = realState();
  const details = verify(inputs);
  assert.ok(details.claims.suites > 0);
  assert.ok(details.claims.titles > 0);
  assert.ok(details.claims.needles > 0);
  t.diagnostic(
    `N12 claims: ${String(details.claims.titles)} test title(s) over ${String(details.claims.suites)} suite(s) this milestone adds scanned over ${String(CLAIM_TITLE_PATTERNS.length)} claim pattern(s) and ${String(details.claims.needles)} joined claim needle(s); none claimed`,
  );
});

test('N12 mutants: a title or annotation claiming the panel was driven, the fixture served or a live capture taken reddens naming the suite and the claim', () => {
  const claimed = LIVE_CLAIM_NEEDLES.map(([, parts]) => parts.join('')).join(
    ' and ',
  );
  const suite = PREVIOUS_SUITE_REL;
  expectRed(
    (copy) => {
      const text = copy.suiteTexts.get(suite);
      assert.ok(typeof text === 'string');
      copy.suiteTexts.set(suite, `${text}\ntest('${claimed}', () => {});\n`);
    },
    (message) => {
      assert.ok(message.includes(suite), message);
      assert.ok(message.includes(claimed), message);
      assert.match(message, /claim/);
    },
    'a title claiming a live surface must redden naming the suite and the claim',
  );
  {
    const bare = LIVE_CLAIM_NEEDLES[1][1].join('');
    expectRed(
      (copy) => {
        const text = copy.suiteTexts.get(suite);
        assert.ok(typeof text === 'string');
        copy.suiteTexts.set(suite, `${text}\n// the run ended: ${bare}\n`);
      },
      (message) => {
        assert.ok(message.includes(suite), message);
        assert.ok(message.includes(bare), message);
        assert.match(message, /claim/);
      },
      'an annotation claiming a live surface must redden naming the suite and the claim',
    );
  }
  {
    const bare = LIVE_CLAIM_NEEDLES[2][1].join('');
    expectRed(
      (copy) => {
        const text = copy.suiteTexts.get(suite);
        assert.ok(typeof text === 'string');
        copy.suiteTexts.set(suite, `${text}\n// ${bare}\n`);
      },
      (message) => {
        assert.ok(message.includes(suite), message);
        assert.ok(message.includes(bare), message);
      },
      'an annotation claiming a live capture must redden naming the suite and the claim',
    );
  }
});

test('SC5 the suite reads through the pure readers of scripts/trigger-payoff-readers.mjs, which carry no file, clock, network or page global', (t) => {
  const moduleText = readReal(READERS_REL);
  for (const name of [
    'maskStringLiterals',
    'readBudgetConstants',
    'readGateReasons',
    'readHeldOutPins',
    'readManifestRows',
    'readPackageSnapshot',
  ]) {
    assert.equal(
      typeof {
        maskStringLiterals,
        readBudgetConstants,
        readGateReasons,
        readHeldOutPins,
        readManifestRows,
        readPackageSnapshot,
      }[name],
      'function',
      `this suite imports no ${name} function from ${READERS_REL}`,
    );
  }
  for (const [token, why] of [
    ["from 'node:fs'", 'imports a filesystem module'],
    ["from 'node:path'", 'resolves a path'],
    ["from 'node:child_process'", 'spawns a process'],
    ['require(', 'calls require'],
    ['process.', 'reads process state'],
    ['fetch(', 'reaches the network'],
    ['readFile', 'names a file read'],
    ['writeFile', 'names a file write'],
    ['globalThis', 'reads a page global'],
    ['document.', 'reads the DOM'],
    ['window.', 'reads the DOM'],
    ['navigator', 'reads the browser'],
    ['new Date', 'reads the clock'],
    ['Date.now', 'reads the clock'],
  ]) {
    assert.ok(
      !moduleText.includes(token),
      `${READERS_REL} ${why} (${token}), so it is not pure text reading`,
    );
  }
  t.diagnostic(
    `SC5 readers: ${READERS_REL} read at ${String(moduleText.length)} characters, the six readers this suite leans on are imported from it and it names no file, clock, network or page global`,
  );
});

test('SC5 determinism: two readings answer deep-equal and write nothing into the inputs they are handed', () => {
  const state = realState();
  const snapshot = (inputs) =>
    asJson({
      recordText: inputs.recordText,
      budgetText: inputs.budgetText,
      gateText: inputs.gateText,
      recordingsText: inputs.recordingsText,
      pinSuiteText: inputs.pinSuiteText,
      devtoolsLimitText: inputs.devtoolsLimitText,
      pageReadsText: inputs.pageReadsText,
      manifestText: inputs.manifestText,
      backgroundText: inputs.backgroundText,
      relayText: inputs.relayText,
      joinText: inputs.joinText,
      paneText: inputs.paneText,
      packageJsonText: inputs.packageJsonText,
      packageLockText: inputs.packageLockText,
      suiteTexts: [...inputs.suiteTexts.entries()],
      recordTexts: [...inputs.recordTexts.entries()],
      currentHashes: [...inputs.currentHashes.entries()],
      extensionFiles: inputs.extensionFiles,
      headTrees: [...inputs.headTrees.entries()],
    });
  const before = snapshot(state.inputs);
  const first = verifyUnchanged(state.inputs, state.baseline);
  const second = verifyUnchanged(state.inputs, state.baseline);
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

// ---------------------------------------------------------------- refusals ----

test('SC5 refusals: every empty or comment-only search space is refused by name', () => {
  const codeKeys = [
    ['budgetText', BUDGET_REL],
    ['gateText', GATE_REL],
    ['pinSuiteText', PIN_SUITE_REL],
    ['devtoolsLimitText', DEVTOOLS_LIMIT_REL],
    ['pageReadsText', PAGE_READS_REL],
    ['manifestText', MANIFEST_REL],
    ['backgroundText', BACKGROUND_REL],
    ['relayText', RELAY_REL],
    ['joinText', JOIN_REL],
    ['paneText', PANE_REL],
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
    ['recordingsText', RECORDINGS_REL],
    ['packageJsonText', PACKAGE_REL],
    ['packageLockText', PACKAGE_LOCK_REL],
  ];
  for (const [key, rel] of jsonKeys) {
    for (const [value, pattern] of [
      [null, /missing/],
      ['', /empty/],
      ['  \n', /empty/],
      ['// only a comment\n', /comment-only/],
      ['{ not json', /not JSON|not one JSON document/],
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
      copy.recordTexts = new Map();
    },
    (message) => {
      assert.ok(message.includes(RECORDINGS_REL), message);
      assert.match(message, /0 record|no record/);
    },
    'an empty record text map must be refused by name',
  );
  expectRed(
    (copy) => {
      copy.currentHashes = new Map();
    },
    (message) => {
      assert.ok(message.includes(RECORD_REL), message);
      assert.match(message, /0 hash|no working-tree hash/);
    },
    'an empty hash map must be refused by name',
  );
  expectRed(
    (copy) => {
      copy.extensionFiles = [];
    },
    (message) => {
      assert.ok(message.includes(EXTENSION_DIR), message);
      assert.match(message, /zero extension runtime file/);
    },
    'an empty extension file list must be refused by name',
  );
  expectRed(
    (copy) => {
      copy.headTrees = new Map();
    },
    (message) => {
      assert.ok(message.includes(RECORD_REL), message);
      assert.match(message, /zero fixture tree/);
    },
    'an empty fixture tree map must be refused by name',
  );
  assert.throws(
    () => replaceOnce('const a = 1;', '', 'x', 'the empty anchor mutant'),
    /the search anchor is empty/,
    'an empty mutation anchor must be refused by name',
  );
  assert.throws(
    () =>
      replaceOnce(
        'const a = 1;',
        'not there',
        'x',
        'the missing anchor mutant',
      ),
    /was not found/,
    'a missing mutation anchor must be refused by name',
  );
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
    () => readManifestRows(''),
    /empty/,
    'an empty manifest search space must be refused by name',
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
    `read-only seal: ${String(READ_HASHES.size)} real file(s) read, each byte-identical by sha256 at the end; the suite imports the pure readers of ${READERS_REL} and writes no file`,
  );
  assert.deepEqual(
    moved,
    [],
    `this suite is read-only, and these real files moved during the run: ${moved.join('; ')}`,
  );
});
