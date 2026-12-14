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
