import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import { describe, it } from 'node:test';

import { fileURLToPath } from 'node:url';

const ROOT = join(fileURLToPath(import.meta.url), '..', '..');
const MANIFEST_PATH = join(ROOT, 'scripts', 'recordings.json');

function readJson(path) {
  return JSON.parse(readFileSync(path, 'utf8'));
}

function armEnv(arm) {
  return String(arm).split('=')[0];
}

function countOccurrences(text, needle) {
  if (needle === '') return 0;
  let count = 0;
  let index = 0;
  while ((index = text.indexOf(needle, index)) !== -1) {
    count += 1;
    index += needle.length;
  }
  return count;
}

function actualSuiteFromCommand(command) {
  const match = String(command).match(/(?:scripts|apps)\/[^\s"']+/);
  return match ? match[0] : '';
}

function actualArmFromCommand(command) {
  const match = String(command).match(/M\d{3}_CAPTURE=1/);
  return match ? match[0] : '';
}

function validateRow(row) {
  const recording = row.recording;
  const suite = row.suite;
  const arm = row.arm;
  const basenameRecord = basename(recording);
  const recordPath = join(ROOT, recording);

  // side 1: row exists (given)
  // side 2: suite path exists
  const suitePath = join(ROOT, suite);
  const suiteExists = existsSync(suitePath);

  let suiteSource = '';
  if (suiteExists) suiteSource = readFileSync(suitePath, 'utf8');

  // side 3: suite source mentions record file name
  const mentions = suiteExists
    ? countOccurrences(suiteSource, basenameRecord)
    : 0;
  // side 3b: suite source reads arm env
  const readsArm = suiteExists && suiteSource.includes(armEnv(arm));

  // side 4: record's own capture.command names suite and arm
  const record = readJson(recordPath);
  const command = String(record?.capture?.command ?? '');
  const commandSuite = actualSuiteFromCommand(command);
  const commandArm = actualArmFromCommand(command);
  const commandNamesSuite =
    command.includes(suite) || command.includes(basename(suite));
  const commandNamesArm =
    command.includes(arm) || command.includes(armEnv(arm));

  const all =
    suiteExists &&
    mentions > 0 &&
    readsArm &&
    commandNamesSuite &&
    commandNamesArm;

  if (!all) {
    const actualSuite = commandSuite || '(unknown)';
    const actualArm = commandArm || '(unknown)';
    throw new Error(
      `row ${recording}: named suite ${suite} never mentions ${basenameRecord} (${mentions} mentions); ` +
        `the row states arm ${arm} and the record's capture.command runs ${actualSuite} with ${actualArm}`,
    );
  }
  return true;
}

const EXCUSED_NON_JOINING = new Set(['m044-verdict-claims.json']);
const EXCUSE_REASON =
  'writer computes the record path from the bound milestone (CLAIMS_MILESTONE = boundMilestone() -> research/raw/${...}-verdict-claims.json), so the suite source never literally names m044-verdict-claims; not capture-backed by a literal path';

function derivedSuiteFromCommand(command) {
  if (String(command).includes('explainer-answer-record.spec.ts')) {
    return 'apps/angular-ai-devtools/src/app/explainer-answer-record.spec.ts';
  }
  const match = String(command).match(/(?:scripts|apps)\/[^\s"']+/);
  return match ? match[0] : '';
}

function reverseDerivedRecords() {
  const dir = join(ROOT, 'research', 'raw');
  const files = readdirSync(dir)
    .filter((f) => f.endsWith('.json'))
    .sort();
  const out = [];
  for (const f of files) {
    let record;
    try {
      record = readJson(join(dir, f));
    } catch {
      continue;
    }
    // find capture.command
    function findCommand(o) {
      if (!o || typeof o !== 'object') return null;
      if (
        o.capture &&
        typeof o.capture === 'object' &&
        typeof o.capture.command === 'string' &&
        /M\d{3}_CAPTURE=1/.test(o.capture.command)
      ) {
        return o.capture.command;
      }
      for (const v of Object.values(o)) {
        const r = findCommand(v);
        if (r) return r;
      }
      if (Array.isArray(o)) {
        for (const v of o) {
          const r = findCommand(v);
          if (r) return r;
        }
      }
      return null;
    }
    const command = findCommand(record);
    if (!command) continue;
    const armMatch = command.match(/M\d{3}_CAPTURE=1/);
    if (!armMatch) continue;
    const arm = armMatch[0];
    const milestoneMatch = /^m(\d{3})/.exec(f);
    if (!milestoneMatch) continue;
    const ownMilestone = 'M' + milestoneMatch[1];
    if (!arm.startsWith(ownMilestone)) continue; // own milestone only
    if (EXCUSED_NON_JOINING.has(f)) continue;
    const suite = derivedSuiteFromCommand(command);
    if (!suite) continue;
    const suitePath = join(ROOT, suite);
    if (!existsSync(suitePath)) continue;
    const suiteSource = readFileSync(suitePath, 'utf8');
    if (!suiteSource.includes(f)) continue;
    if (!suiteSource.includes(arm.split('=')[0])) continue;
    out.push({ recording: 'research/raw/' + f, suite, arm });
  }
  return out;
}
function validateManifest(manifest) {
  if (!Array.isArray(manifest) || manifest.length === 0) {
    throw new Error('manifest is empty');
  }
  for (const row of manifest) validateRow(row);
  // m068 present
  const m068 = manifest.find(
    (r) => r.recording === 'research/raw/m068-head-record.json',
  );
  if (!m068) throw new Error('m068-head-record row is missing');
  if (m068.suite !== 'scripts/head-record.test.mjs')
    throw new Error('m068 suite wrong');
  if (m068.arm !== 'M068_CAPTURE=1') throw new Error('m068 arm wrong');
  validateRow(m068);
  return true;
}

describe('recordings-manifest', () => {
  it('every row satisfies the four sides', () => {
    const manifest = readJson(MANIFEST_PATH);
    validateManifest(manifest);
  });

  it('refuses an empty manifest', () => {
    assert.throws(() => validateManifest([]), /empty/);
  });

  it('refuses a manifest with the m068 row dropped', () => {
    const manifest = readJson(MANIFEST_PATH);
    const without = manifest.filter(
      (r) => r.recording !== 'research/raw/m068-head-record.json',
    );
    assert.throws(() => validateManifest(without), /m068/);
  });

  it('mutant: m055 pointed at guard-record-shapes reddens naming row, record and zero mentions', () => {
    const manifest = readJson(MANIFEST_PATH);
    const mutated = manifest.map((r) =>
      r.recording === 'research/raw/m055-record-shapes.json'
        ? { ...r, suite: 'scripts/guard-record-shapes.test.mjs' }
        : r,
    );
    let failure = null;
    try {
      validateManifest(mutated);
    } catch (e) {
      failure = e;
    }
    assert.ok(failure instanceof Error, 'mutant must redden');
    assert.match(failure.message, /m055-record-shapes/);
    assert.match(failure.message, /guard-record-shapes/);
    assert.match(failure.message, /0 mentions/);
    // restore: original still passes
    validateManifest(manifest);
  });
});

function validateReverse(manifest) {
  const derived = reverseDerivedRecords();
  for (const d of derived) {
    const row = manifest.find((r) => r.recording === d.recording);
    assert.ok(row, 'missing row for ' + d.recording);
    assert.equal(row.suite, d.suite, 'suite mismatch for ' + d.recording);
    assert.equal(
      row.arm,
      d.arm,
      `arm mismatch for ${d.recording}: the row states ${row.arm} and the record's capture.command states ${d.arm}`,
    );
  }
  return true;
}

describe('recordings-manifest reverse', () => {
  it('every capture-backed record on disk has a row stating its derived suite and arm', () => {
    const manifest = readJson(MANIFEST_PATH);
    validateReverse(manifest);
  });

  it('mutant: the m076 verdict-claims row deleted in memory reddens naming the record it orphaned', () => {
    const manifest = readJson(MANIFEST_PATH);
    const without = manifest.filter(
      (r) => r.recording !== 'research/raw/m076-verdict-claims.json',
    );
    let failure = null;
    try {
      validateReverse(without);
    } catch (e) {
      failure = e;
    }
    assert.ok(failure instanceof Error, 'mutant must redden');
    assert.match(
      failure.message,
      /missing row for research\/raw\/m076-verdict-claims\.json/,
    );
    // restore: the committed manifest still passes with no row dropped
    validateReverse(manifest);
  });

  it('mutant: an arm disagreeing with its record capture reddens naming the arm', () => {
    const manifest = readJson(MANIFEST_PATH);
    const mutated = manifest.map((r) =>
      r.recording === 'research/raw/m076-verdict-claims.json'
        ? { ...r, arm: 'M075_CAPTURE=1' }
        : r,
    );
    let failure = null;
    try {
      validateManifest(mutated);
    } catch (e) {
      failure = e;
    }
    assert.ok(failure instanceof Error, 'mutant must redden');
    assert.match(failure.message, /research\/raw\/m076-verdict-claims\.json/);
    assert.match(failure.message, /M075_CAPTURE=1/);
    assert.match(failure.message, /M076_CAPTURE=1/);
    // restore: the committed manifest still passes
    validateManifest(manifest);
  });

  it('mutant: the m077 verdict-claims row deleted in memory reddens naming the record it orphaned', () => {
    const manifest = readJson(MANIFEST_PATH);
    const without = manifest.filter(
      (r) => r.recording !== 'research/raw/m077-verdict-claims.json',
    );
    let failure = null;
    try {
      validateReverse(without);
    } catch (e) {
      failure = e;
    }
    assert.ok(failure instanceof Error, 'mutant must redden');
    assert.match(
      failure.message,
      /missing row for research\/raw\/m077-verdict-claims\.json/,
    );
    // restore: the committed manifest still passes with no row dropped
    validateReverse(manifest);
  });

  it('mutant: the m077 verdict-claims row arm changed away from its record capture reddens naming the arm', () => {
    const manifest = readJson(MANIFEST_PATH);
    const mutated = manifest.map((r) =>
      r.recording === 'research/raw/m077-verdict-claims.json'
        ? { ...r, arm: 'M076_CAPTURE=1' }
        : r,
    );
    let failure = null;
    try {
      validateManifest(mutated);
    } catch (e) {
      failure = e;
    }
    assert.ok(failure instanceof Error, 'mutant must redden');
    assert.match(failure.message, /research\/raw\/m077-verdict-claims\.json/);
    assert.match(failure.message, /M076_CAPTURE=1/);
    assert.match(failure.message, /M077_CAPTURE=1/);
    // restore: the committed manifest still passes
    validateManifest(manifest);
  });

  it('mutant: the m078 verdict-claims row deleted in memory reddens naming the record it orphaned', () => {
    const manifest = readJson(MANIFEST_PATH);
    const without = manifest.filter(
      (r) => r.recording !== 'research/raw/m078-verdict-claims.json',
    );
    let failure = null;
    try {
      validateReverse(without);
    } catch (e) {
      failure = e;
    }
    assert.ok(failure instanceof Error, 'mutant must redden');
    assert.match(
      failure.message,
      /missing row for research\/raw\/m078-verdict-claims\.json/,
    );
    // restore: the committed manifest still passes with no row dropped
    validateReverse(manifest);
  });

  it('mutant: the m078 verdict-claims row re-armed away from its record capture reddens naming the arm it changed', () => {
    const manifest = readJson(MANIFEST_PATH);
    const mutated = manifest.map((r) =>
      r.recording === 'research/raw/m078-verdict-claims.json'
        ? { ...r, arm: 'M077_CAPTURE=1' }
        : r,
    );
    let failure = null;
    try {
      validateManifest(mutated);
    } catch (e) {
      failure = e;
    }
    assert.ok(failure instanceof Error, 'mutant must redden');
    assert.match(failure.message, /research\/raw\/m078-verdict-claims\.json/);
    assert.match(failure.message, /M077_CAPTURE=1/);
    assert.match(failure.message, /M078_CAPTURE=1/);
    // restore: the committed manifest still passes
    validateManifest(manifest);
  });

  it('mutant: the m079 verdict-claims row deleted in memory reddens naming the record it orphaned', () => {
    const manifest = readJson(MANIFEST_PATH);
    const without = manifest.filter(
      (r) => r.recording !== 'research/raw/m079-verdict-claims.json',
    );
    let failure = null;
    try {
      validateReverse(without);
    } catch (e) {
      failure = e;
    }
    assert.ok(failure instanceof Error, 'mutant must redden');
    assert.match(
      failure.message,
      /missing row for research\/raw\/m079-verdict-claims\.json/,
    );
    // restore: the committed manifest still passes with no row dropped
    validateReverse(manifest);
  });

  it('mutant: the m079 verdict-claims row re-armed away from its record capture reddens naming the arm it changed', () => {
    const manifest = readJson(MANIFEST_PATH);
    const mutated = manifest.map((r) =>
      r.recording === 'research/raw/m079-verdict-claims.json'
        ? { ...r, arm: 'M078_CAPTURE=1' }
        : r,
    );
    let failure = null;
    try {
      validateManifest(mutated);
    } catch (e) {
      failure = e;
    }
    assert.ok(failure instanceof Error, 'mutant must redden');
    assert.match(failure.message, /research\/raw\/m079-verdict-claims\.json/);
    assert.match(failure.message, /M078_CAPTURE=1/);
    assert.match(failure.message, /M079_CAPTURE=1/);
    // restore: the committed manifest still passes
    validateManifest(manifest);
  });

  it('mutant: the m080 verdict-claims row deleted in memory reddens naming the record it orphaned', () => {
    const manifest = readJson(MANIFEST_PATH);
    const without = manifest.filter(
      (r) => r.recording !== 'research/raw/m080-verdict-claims.json',
    );
    let failure = null;
    try {
      validateReverse(without);
    } catch (e) {
      failure = e;
    }
    assert.ok(failure instanceof Error, 'mutant must redden');
    assert.match(
      failure.message,
      /missing row for research\/raw\/m080-verdict-claims\.json/,
    );
    // restore: the committed manifest still passes with no row dropped
    validateReverse(manifest);
  });

  it('mutant: the m080 verdict-claims row re-armed away from its record capture reddens naming the arm it changed', () => {
    const manifest = readJson(MANIFEST_PATH);
    const mutated = manifest.map((r) =>
      r.recording === 'research/raw/m080-verdict-claims.json'
        ? { ...r, arm: 'M079_CAPTURE=1' }
        : r,
    );
    let failure = null;
    try {
      validateManifest(mutated);
    } catch (e) {
      failure = e;
    }
    assert.ok(failure instanceof Error, 'mutant must redden');
    assert.match(failure.message, /research\/raw\/m080-verdict-claims\.json/);
    assert.match(failure.message, /M079_CAPTURE=1/);
    assert.match(failure.message, /M080_CAPTURE=1/);
    // restore: the committed manifest still passes
    validateManifest(manifest);
  });

  it('mutant: the m081 verdict-claims row deleted in memory reddens naming the record it orphaned', () => {
    const manifest = readJson(MANIFEST_PATH);
    const without = manifest.filter(
      (r) => r.recording !== 'research/raw/m081-verdict-claims.json',
    );
    let failure = null;
    try {
      validateReverse(without);
    } catch (e) {
      failure = e;
    }
    assert.ok(failure instanceof Error, 'mutant must redden');
    assert.match(
      failure.message,
      /missing row for research\/raw\/m081-verdict-claims\.json/,
    );
    // restore: the committed manifest still passes with no row dropped
    validateReverse(manifest);
  });

  it('mutant: the m081 verdict-claims row re-armed away from its record capture reddens naming the arm it changed', () => {
    const manifest = readJson(MANIFEST_PATH);
    const mutated = manifest.map((r) =>
      r.recording === 'research/raw/m081-verdict-claims.json'
        ? { ...r, arm: 'M080_CAPTURE=1' }
        : r,
    );
    let failure = null;
    try {
      validateManifest(mutated);
    } catch (e) {
      failure = e;
    }
    assert.ok(failure instanceof Error, 'mutant must redden');
    assert.match(failure.message, /research\/raw\/m081-verdict-claims\.json/);
    assert.match(failure.message, /M080_CAPTURE=1/);
    assert.match(failure.message, /M081_CAPTURE=1/);
    // restore: the committed manifest still passes
    validateManifest(manifest);
  });

  it('mutant: the m082 verdict-claims row deleted in memory reddens naming the record it orphaned', () => {
    const manifest = readJson(MANIFEST_PATH);
    const without = manifest.filter(
      (r) => r.recording !== 'research/raw/m082-verdict-claims.json',
    );
    let failure = null;
    try {
      validateReverse(without);
    } catch (e) {
      failure = e;
    }
    assert.ok(failure instanceof Error, 'mutant must redden');
    assert.match(
      failure.message,
      /missing row for research\/raw\/m082-verdict-claims\.json/,
    );
    // restore: the committed manifest still passes with no row dropped
    validateReverse(manifest);
  });

  it('mutant: the m082 verdict-claims row re-armed away from its record capture reddens naming the arm it changed', () => {
    const manifest = readJson(MANIFEST_PATH);
    const mutated = manifest.map((r) =>
      r.recording === 'research/raw/m082-verdict-claims.json'
        ? { ...r, arm: 'M081_CAPTURE=1' }
        : r,
    );
    let failure = null;
    try {
      validateManifest(mutated);
    } catch (e) {
      failure = e;
    }
    assert.ok(failure instanceof Error, 'mutant must redden');
    assert.match(failure.message, /research\/raw\/m082-verdict-claims\.json/);
    assert.match(failure.message, /M081_CAPTURE=1/);
    assert.match(failure.message, /M082_CAPTURE=1/);
    // restore: the committed manifest still passes
    validateManifest(manifest);
  });
});
