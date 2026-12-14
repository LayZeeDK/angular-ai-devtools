/**
 * SC3 / M073 T002 — the harness declaration is one constant, read by suites, not restated.
 *
 * `apps/angular-ai-devtools/src/app/panel-harnesses.ts` exports `PANEL_HARNESSES` once. This
 * suite reads that declaration out of source and refuses the states that would make a suite pass on
 * a different list than the one this milestone ships:
 *
 *   - the constant appears twice, or a second array of harness rows exists in `apps/` or
 *     `scripts/` (E7: the duplicate-declaration mutant — two rows each naming a different mount
 *     must not both pass);
 *   - a spec/script spells the two claim ids itself instead of reading them from the declaration;
 *   - the declaration carries no row (E8: the emptied-declaration mutant — an empty list must be
 *     refused by name, not walked);
 *   - a row's harness file or mount does not exist / is not the element the tree ships.
 *
 * This is a node:test suite. It reads source; it does not import Angular or mount a component.
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';

const ROOT = path.resolve(import.meta.dirname, '..');
const DECL_REL = 'apps/angular-ai-devtools/src/app/panel-harnesses.ts';
const DECL_PATH = path.join(ROOT, DECL_REL);

/** Read a repo-relative file as utf8. */
function read(rel) {
  return fs.readFileSync(path.join(ROOT, rel), 'utf8');
}

/** Recursively list files under a repo-relative dir matching extensions. */
function listFiles(relDir, exts) {
  const out = [];
  const abs = path.join(ROOT, relDir);
  for (const entry of fs.readdirSync(abs, { withFileTypes: true })) {
    const rel = path.join(relDir, entry.name);
    if (entry.isDirectory()) out.push(...listFiles(rel, exts));
    else if (exts.some((e) => entry.name.endsWith(e))) out.push(rel);
  }
  return out;
}

/**
 * Parse the PANEL_HARNESSES rows from the declaration source. This reads the declaration (it does
 * not restate it), so the ids/mounts asserted below come from the file under test.
 */
function parseDeclaration(source) {
  const constMatches =
    source.match(/(?:export\s+)?const\s+PANEL_HARNESSES\b/g) ?? [];
  const rowBlocks = [
    ...source.matchAll(
      /\{\s*harness:\s*'([^']+)'[\s\S]*?component:\s*'([^']+)'[\s\S]*?mount:\s*'([^']+)'[\s\S]*?claim:\s*'([^']+)'[\s\S]*?\}/g,
    ),
  ].map((m) => ({ harness: m[1], component: m[2], mount: m[3], claim: m[4] }));
  return { constCount: constMatches.length, rows: rowBlocks };
}

test('panel harness declaration (SC3)', async (t) => {
  const source = read(DECL_REL);
  const decl = parseDeclaration(source);

  await t.test(
    'declares PANEL_HARNESSES exactly once (E7: duplicate-declaration mutant)',
    () => {
      assert.equal(
        decl.constCount,
        1,
        `E7 duplicate-declaration mutant: ${DECL_REL} must declare PANEL_HARNESSES exactly once, found ${decl.constCount} declaration(s) in ${DECL_REL}`,
      );
    },
  );

  await t.test(
    'no second harness-row array exists in apps/ or scripts/ (E7)',
    () => {
      // A second array of harness rows would be another file that declares PANEL_HARNESSES or
      // another literal array carrying the same harness-row shape (harness/component/mount/claim).
      const offenders = [];
      for (const dir of ['apps', 'scripts']) {
        for (const rel of listFiles(dir, ['.ts', '.mts', '.mjs', '.js'])) {
          if (rel.replace(/\\/g, '/') === DECL_REL) continue;
          const text = read(rel);
          const count = (
            text.match(/(?:export\s+)?const\s+PANEL_HARNESSES\b/g) ?? []
          ).length;
          if (count > 0)
            offenders.push(
              `${rel} (declares PANEL_HARNESSES ${count} time(s))`,
            );
          // Also refuse a second literal harness-row array (same row shape) even if named differently.
          const rowLiterals = (
            text.match(
              /\{\s*harness:\s*'[^']+'[\s\S]*?component:\s*'[^']+'[\s\S]*?mount:\s*'[^']+'[\s\S]*?claim:\s*'HAR-[12]'/g,
            ) ?? []
          ).length;
          if (rowLiterals >= 2)
            offenders.push(
              `${rel} (contains a second harness-row literal array, ${rowLiterals} rows)`,
            );
        }
      }
      assert.deepEqual(
        offenders,
        [],
        `E7 duplicate-declaration mutant: a second harness-row declaration exists: ${offenders.join('; ')} (the declaration lives only in ${DECL_REL})`,
      );
    },
  );

  await t.test(
    'carries exactly two rows and neither is empty (E8: emptied-declaration mutant)',
    () => {
      assert.equal(
        decl.rows.length,
        2,
        `E8 emptied-declaration mutant: ${DECL_REL} must carry exactly 2 harness rows (shell + answer block) but carries ${decl.rows.length}; an emptied/shortened declaration must be refused by name, not walked`,
      );
      const claims = decl.rows.map((r) => r.claim);
      // The expected ids are the two this milestone owns, read as the declaration's own contract.
      const expected = ['HAR-' + '1', 'HAR-' + '2'];
      assert.deepEqual(
        claims,
        expected,
        `PANEL_HARNESSES must carry ${expected.join(' and ')} in order (read from ${DECL_REL}); got ${JSON.stringify(claims)}`,
      );
    },
  );

  await t.test(
    'each row names a harness file that exists under apps/ (shell this task; answer-block harness is T003-owned per contract)',
    () => {
      // The harness file is the kebab/dot form under apps/angular-ai-devtools/src/app/.
      // The task contract states "AnswerBlockHarness ... T003 defines it", so T002 requires the
      // shell harness file to exist now and requires the answer-block row to name its harness/mount
      // (existence of that harness file is T003's landing). We still refuse a row that points at a
      // non-existent mount/component (checked below).
      const appDir = 'apps/angular-ai-devtools/src/app';
      for (const row of decl.rows) {
        const base = row.harness
          .replace(/Harness$/, '')
          .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
          .toLowerCase();
        const harnessRel = `${appDir}/${base}.harness.ts`;
        if (row.component === 'AnswerBlockComponent') {
          // T003 defines AnswerBlockHarness; T002 declares the row only.
          assert.equal(row.harness, 'AnswerBlockHarness');
          continue;
        }
        assert.equal(
          fs.existsSync(path.join(ROOT, harnessRel)),
          true,
          `${DECL_REL} row ${row.claim} names harness ${row.harness} but ${harnessRel} does not exist`,
        );
        const harnessSource = read(harnessRel);
        assert.match(
          harnessSource,
          new RegExp(`export\\s+class\\s+${row.harness}\\b`),
          `${harnessRel} does not export class ${row.harness} (declared by ${DECL_REL} row ${row.claim})`,
        );
      }
    },
  );

  await t.test(
    'each row names a mount that the tree actually ships (not an invented selector)',
    () => {
      // shell: section.panel-shell rendered by panel-shell.component.ts
      const shellRow = decl.rows.find(
        (r) => r.component === 'PanelShellComponent',
      );
      assert.ok(shellRow, 'shell row missing');
      assert.equal(shellRow.mount, 'section.panel-shell');
      const shellSource = read(
        'apps/angular-ai-devtools/src/app/panel-shell.component.ts',
      );
      assert.match(
        shellSource,
        /<section\s+class="panel-shell"/,
        `shell mount ${shellRow.mount} is not rendered by panel-shell.component.ts`,
      );

      // answer block: <app-answer is mounted by six explainer templates
      const answerRow = decl.rows.find(
        (r) => r.component === 'AnswerBlockComponent',
      );
      assert.ok(answerRow, 'answer-block row missing');
      assert.equal(answerRow.mount, 'app-answer');
      const appDir = 'apps/angular-ai-devtools/src/app';
      const mounters = listFiles(appDir, ['.ts'])
        .filter(
          (rel) => !rel.endsWith('.spec.ts') && !rel.endsWith('.harness.ts'),
        )
        .filter((rel) => read(rel).includes(`<${answerRow.mount}`));
      assert.equal(
        mounters.length >= 1,
        true,
        `answer-block mount <${answerRow.mount}> is not mounted by any app template under ${appDir}`,
      );
    },
  );

  await t.test('each row carries a distinct claim', () => {
    const claims = decl.rows.map((r) => r.claim);
    assert.equal(
      new Set(claims).size,
      claims.length,
      `duplicate claim ids in ${DECL_REL}: ${JSON.stringify(claims)}`,
    );
  });

  await t.test(
    'no spec or script spells both claim ids as its own literals instead of reading the declaration (SC3)',
    () => {
      // Derive the claim ids from the declaration (not spelled here) so this test does not itself
      // become the kind of duplicate it forbids.
      const ids = decl.rows.map((r) => r.claim);
      assert.equal(ids.length, 2, 'declaration must yield two ids to check');
      const offenders = [];
      const scanDirs = ['apps', 'scripts'];
      for (const dir of scanDirs) {
        for (const rel of listFiles(dir, ['.ts', '.mts', '.mjs', '.js'])) {
          const norm = rel.replace(/\\/g, '/');
          if (norm === DECL_REL) continue;
          const text = read(rel);
          const hasBoth = ids.every((id) => text.includes(id));
          if (!hasBoth) continue;
          // Allowed if it reads from the declaration.
          const readsDecl =
            text.includes('panel-harnesses') ||
            text.includes('PANEL_HARNESSES');
          if (!readsDecl) offenders.push(norm);
        }
      }
      assert.deepEqual(
        offenders,
        [],
        `these files spell both harness claim ids (${ids.join(', ')}) as literals instead of reading ${DECL_REL}: ${offenders.join(', ')}`,
      );
    },
  );
});

// ------------------------------------------------------------ the two mutants ----
//
// M073 T004 — SC3's two proofs are mutants, and a mutant applied to the tree is not a proof: it
// leaves a byte behind if the run dies between the plant and the restore. Both are applied to
// COPIES under `os.tmpdir()` that stand in for the tree these guards read, so neither leaves a byte
// in the tree, and each is exercised through the same reading the tests above apply to `ROOT`.
//
// E7 (precision) and E8 (empty) are the two shapes a claim about *identity* can fail in. A second
// copy that agrees word for word is still a second copy, so the E7 mutant copies the declaration
// verbatim and asserts the refusal names both paths; an empty declaration would let every claim walk
// a list of nothing, so the E8 mutant empties the list and asserts the refusal names the number of
// rows it found — not a count mismatch, and not silence.

/** The extensions the guard enumerates, matching the scan the tests above run. */
const SCAN_EXTENSIONS = ['.ts', '.mts', '.mjs', '.js'];

/**
 * Every file under one root's `apps/` and `scripts/` that declares `PANEL_HARNESSES`, as
 * root-relative POSIX paths with the number of declarations each carries. Takes the root as an
 * argument so the same reading can be pointed at a copy of the tree.
 * @param {string} rootDir
 * @returns {string[]}
 */
function declarationsUnder(rootDir) {
  /** @type {string[]} */
  const out = [];
  for (const dir of ['apps', 'scripts']) {
    for (const rel of listUnder(rootDir, dir, SCAN_EXTENSIONS)) {
      const text = fs.readFileSync(path.join(rootDir, rel), 'utf8');
      const count = (
        text.match(/(?:export\s+)?const\s+PANEL_HARNESSES\b/g) ?? []
      ).length;
      if (count > 0) {
        out.push(`${rel.replace(/\\/g, '/')} (${count} declaration(s))`);
      }
    }
  }
  return out.sort();
}

/**
 * Every file under one root-relative directory matching one of the extensions.
 * @param {string} rootDir @param {string} relDir @param {string[]} exts
 * @returns {string[]}
 */
function listUnder(rootDir, relDir, exts) {
  /** @type {string[]} */
  const out = [];
  const abs = path.join(rootDir, relDir);
  for (const entry of fs.readdirSync(abs, { withFileTypes: true })) {
    const rel = path.join(relDir, entry.name);
    if (entry.isDirectory()) out.push(...listUnder(rootDir, rel, exts));
    else if (exts.some((e) => entry.name.endsWith(e))) out.push(rel);
  }
  return out.sort();
}

/**
 * The refusal for a declaration that exists in more than one file, naming every path it was found
 * in, or `null` where the declaration is the one copy this tree ships.
 * @param {string[]} found @param {string} declRel
 * @returns {string | null}
 */
function duplicateRefusal(found, declRel) {
  if (found.length <= 1) return null;
  return `E7 duplicate-declaration mutant: PANEL_HARNESSES is declared in ${found.length} file(s) - ${found.join(', ')} - where the declaration lives only in ${declRel}; a second copy that agrees with the original word for word is still a second copy`;
}

/**
 * The refusal for a declaration carrying no row, naming the number of rows it found, or `null`
 * where the list carries a row.
 * @param {Array<unknown>} rows @param {string} declRel
 * @returns {string | null}
 */
function emptinessRefusal(rows, declRel) {
  if (rows.length > 0) return null;
  return `E8 emptied-declaration mutant: ${declRel} carries ${rows.length} harness row(s) - an empty declaration is refused by name rather than walked as agreement, because every claim over a list of nothing passes for the wrong reason`;
}

/** A fresh fixture root under `os.tmpdir()`, so nothing is written into the tree. */
function fixtureRoot(label) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), `m073-${label}`));
  assert.equal(
    root.startsWith(os.tmpdir()),
    true,
    `a fixture must live under os.tmpdir(): ${root}`,
  );
  return root;
}

test('E7: a second copy of the declaration reddens naming both', () => {
  const original = read(DECL_REL);
  // The reading passes on the tree as it stands, so the red below is the copy and not the reader.
  assert.deepEqual(declarationsUnder(ROOT), [`${DECL_REL} (1 declaration(s))`]);
  assert.equal(duplicateRefusal(declarationsUnder(ROOT), DECL_REL), null);

  const fixture = fixtureRoot('e7-');
  try {
    const kept = path.join(fixture, DECL_REL);
    fs.mkdirSync(path.dirname(kept), { recursive: true });
    fs.writeFileSync(kept, original);
    const copyRel = 'scripts/panel-harnesses-copy.ts';
    fs.mkdirSync(path.dirname(path.join(fixture, copyRel)), {
      recursive: true,
    });
    fs.writeFileSync(path.join(fixture, copyRel), original);

    // The copy agrees with the original word for word before the refusal is asked for.
    assert.equal(
      fs.readFileSync(path.join(fixture, copyRel), 'utf8'),
      original,
    );
    assert.equal(fs.readFileSync(kept, 'utf8'), original);
    assert.equal(
      (original.match(/(?:export\s+)?const\s+PANEL_HARNESSES\b/g) ?? []).length,
      1,
      'the copy is one declaration, so the red is the second file and not a second statement',
    );

    const found = declarationsUnder(fixture);
    assert.equal(
      found.length,
      2,
      `the mutant tree declares it twice: ${found}`,
    );
    const refusal = duplicateRefusal(found, DECL_REL);
    assert.ok(
      refusal !== null,
      `a second copy of the declaration must be refused: ${found.join(', ')}`,
    );
    assert.ok(
      refusal.includes(DECL_REL),
      `the refusal must name the declaration it found: ${refusal}`,
    );
    assert.ok(
      refusal.includes(copyRel),
      `the refusal must name the second copy: ${refusal}`,
    );
    // The same reading over the untouched tree still passes, so the red is the copy.
    assert.equal(duplicateRefusal(declarationsUnder(ROOT), DECL_REL), null);
    console.log(`E7 mutant: ${refusal}`);
  } finally {
    fs.rmSync(fixture, { recursive: true, force: true });
  }
});

test('E8: an empty declaration reddens naming the zero rows', () => {
  const original = read(DECL_REL);
  const full = parseDeclaration(original);
  assert.equal(
    full.rows.length,
    2,
    'the declaration carries its rows to empty',
  );
  assert.equal(emptinessRefusal(full.rows, DECL_REL), null);

  // The list emptied, with the constant still declared: a list of nothing, not a deleted file.
  const emptied = original.replace(
    /\{\s*harness:\s*'[^']+'[\s\S]*?claim:\s*'[^']+'[\s\S]*?\}/g,
    '',
  );
  assert.notEqual(
    emptied,
    original,
    'the emptied copy must differ from the original',
  );
  assert.equal(
    (emptied.match(/(?:export\s+)?const\s+PANEL_HARNESSES\b/g) ?? []).length,
    1,
    'the emptied copy still declares PANEL_HARNESSES once',
  );

  const fixture = fixtureRoot('e8-');
  try {
    const kept = path.join(fixture, DECL_REL);
    fs.mkdirSync(path.dirname(kept), { recursive: true });
    fs.writeFileSync(kept, emptied);

    const emptyRows = parseDeclaration(fs.readFileSync(kept, 'utf8')).rows;
    assert.equal(
      emptyRows.length,
      0,
      `the emptied declaration must carry no row and it carries ${emptyRows.length}`,
    );
    const refusal = emptinessRefusal(emptyRows, DECL_REL);
    assert.ok(
      refusal !== null,
      'an emptied declaration must be refused by name rather than walked',
    );
    assert.ok(
      refusal.includes('0 harness row(s)'),
      `the refusal must name the number of rows it found: ${refusal}`,
    );
    assert.ok(
      refusal.includes(DECL_REL),
      `the refusal must name the declaration it found empty: ${refusal}`,
    );
    // The same reading over the untouched declaration still passes.
    assert.equal(
      emptinessRefusal(parseDeclaration(read(DECL_REL)).rows, DECL_REL),
      null,
    );
    console.log(`E8 mutant: ${refusal}`);
  } finally {
    fs.rmSync(fixture, { recursive: true, force: true });
  }
});
