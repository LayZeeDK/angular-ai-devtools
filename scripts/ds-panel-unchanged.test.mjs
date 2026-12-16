/**
 * The panel is unchanged — M078 T004 (INTENT.md SC5; E17, E18).
 *
 * This suite holds SC5 node-side over committed text. It reads the committed texts of
 * `apps/angular-ai-devtools/src/app/app.routes.ts`, `scripts/panel-bundle-budget.test.mjs`,
 * `apps/angular-ai-devtools/src/main.ts`, `apps/angular-ai-devtools/src/app/app.ts`,
 * `apps/angular-ai-devtools/src/app/app.html` and `research/raw/m078-ds-story-inputs.json`, and
 * hands the panel texts to the pure reader `readPanelPins` of `scripts/ds-story-readers.mjs`.
 * Nothing is built, no browser or Storybook server is started, the DevTools panel is not driven and
 * no file is written.
 *
 * The pins:
 *
 *   surfaces and routes   the `PANEL_SURFACES` names in order and the written `path: '` literals in
 *                         order, parsed from `app.routes.ts` through `readPanelPins`, are 40 surfaces
 *                         and 10 written routes; each count read is reported in the diagnostic, and a
 *                         mutant adding one name or one `path: '` literal reddens naming the count it
 *                         read against 40 or 10 (E17).
 *   budget                `EXPECTED_INITIAL_BUDGET` 520kb warning and 1mb error,
 *                         `PRE_MILESTONE_INITIAL_KB` 535.44 kB and `MILESTONE_BUDGET_MOVE` naming M077
 *                         with a 68.41 kB move to the 603.85 kB ceiling, read from the budget suite's
 *                         own constants through `readPanelPins`; each is reported in the diagnostic,
 *                         and a mutant moving `costKb`, moving the baseline or widening the budget
 *                         reddens naming the byte, the ceiling or the budget it moved.
 *   components            the five design-system declarations and the eight pin suites recorded in
 *                         `research/raw/m078-ds-story-inputs.json` still hash to the thirteen sha256
 *                         values the baseline recorded — the shell, answer block, confirm dialog,
 *                         toast outlet, tooltip directive, harness, token and copy/surface suites —
 *                         so what the panel renders and the suites that hold it are unchanged; a
 *                         mutant changing a rendered value in a declaration and a mutant editing one
 *                         assertion line of one pin suite each redden naming the file, its sha256 and
 *                         the baseline it no longer matches (E18).
 *   entry                 `main.ts`, `app.ts` and `app.html` name no `.stories` import or reference,
 *                         `app.html` mounts `<app-panel-shell></app-panel-shell>` exactly once and
 *                         `main.ts` boots `App` through `bootstrapApplication`; a mutant adding an
 *                         import of a story file to the panel entry reddens naming the file and the
 *                         import it added.
 *
 * Every pin is asserted green on the untouched tree before its mutants are planted, every mutant is
 * applied to an in-memory copy handed to the same readers (never to the tree), an empty or
 * comment-only search space is refused by name, every reader call leaves its input untouched and
 * answers deep-equal on a second call, and the last test proves every real file this suite read
 * byte-identical by sha256.
 */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, it } from 'node:test';
import { readPanelPins } from './ds-story-readers.mjs';

/** The repository root, resolved from this file — never a host-absolute path. */
const ROOT = path.resolve(import.meta.dirname, '..');

/** This suite, by the name the census owes its reason row under. */
const SELF_REL = 'scripts/ds-panel-unchanged.test.mjs';

/** The baseline record T001 published and the panel files this suite reads. */
const RECORD_REL = 'research/raw/m078-ds-story-inputs.json';
const ROUTES_REL = 'apps/angular-ai-devtools/src/app/app.routes.ts';
const BUDGET_REL = 'scripts/panel-bundle-budget.test.mjs';
const ENTRY_MAIN_REL = 'apps/angular-ai-devtools/src/main.ts';
const ENTRY_APP_REL = 'apps/angular-ai-devtools/src/app/app.ts';
const ENTRY_HTML_REL = 'apps/angular-ai-devtools/src/app/app.html';
const GATE_REL = 'scripts/gate-integrity.test.mjs';

/** The census that owes this suite its reason row, in the same task that adds it. */
const EXPECTED_PANEL_SURFACES = 40;
const EXPECTED_WRITTEN_ROUTES = 10;
const EXPECTED_INITIAL_BUDGET = {
  maximumWarning: '520kb',
  maximumError: '1mb',
};
const EXPECTED_PRE_MILESTONE_INITIAL_KB = 535.44;
const EXPECTED_BUDGET_MOVE_MILESTONE = 'M077';
const EXPECTED_BUDGET_MOVE_COST_KB = 68.41;
const EXPECTED_BUDGET_CEILING_KB = 603.85;
const EXPECTED_DECLARATIONS = 5;
const EXPECTED_PIN_SUITES = 8;
const EXPECTED_HASH_READINGS = EXPECTED_DECLARATIONS + EXPECTED_PIN_SUITES;

/** The shell `app.html` mounts, exactly once. */
const SHELL_MARKUP = '<app-panel-shell></app-panel-shell>';

/** A reference to a story file: `.stories` or `.stories.<ext>`. */
const STORY_REFERENCE = /\.stories(?:\.[A-Za-z0-9]+)?\b/g;

/** Every real file this suite read, by repository-relative path, with its sha256 at first read. */
const READ_HASHES = new Map();

// ------------------------------------------------------------------- helpers ----

/** @param {Buffer | string} bytes @returns {string} */
function sha256(bytes) {
  return createHash('sha256').update(bytes).digest('hex');
}

/** @param {string} rel @returns {string} */
function pathOf(rel) {
  return path.join(ROOT, ...rel.split('/'));
}

/**
 * Remember one real file's hash the first time it is read and refuse a second read that answers a
 * different hash, so a file that moved mid-run is named rather than read twice.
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
function readBytes(rel) {
  const full = pathOf(rel);
  assert.ok(
    existsSync(full),
    `${rel} is missing from this checkout, so the panel pin it carries cannot be read`,
  );
  return track(rel, readFileSync(full));
}

/** @param {string} rel @returns {string} */
function readText(rel) {
  return readBytes(rel).toString('utf8');
}

/**
 * One text with every TypeScript `//` and block comment blanked to spaces (newlines kept), so a
 * comment answers as prose rather than as code and indices stay where the file carries them.
 * @param {string} text
 * @returns {string}
 */
function blankTsComments(text) {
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
 * One HTML text with every `<!-- ... -->` comment blanked to spaces (newlines kept).
 * @param {string} text
 * @returns {string}
 */
function blankHtmlComments(text) {
  return text.replace(/<!--[\s\S]*?-->/g, (comment) =>
    comment.replace(/[^\n]/g, ' '),
  );
}

/**
 * A search space that must carry code: an empty or comment-only text is refused by name rather
 * than passed over nothing.
 * @param {unknown} text
 * @param {string} rel
 * @param {'ts' | 'html'} [kind]
 * @returns {string}
 */
function requireCode(text, rel, kind = 'ts') {
  if (typeof text !== 'string') {
    throw new TypeError(
      `${rel} must be handed as text (read ${typeof text}), not as a value no reading can walk`,
    );
  }
  const code =
    kind === 'html' ? blankHtmlComments(text) : blankTsComments(text);
  if (text.trim() === '') {
    throw new Error(
      `${rel} is empty: the search space is empty, so a reading over it is refused rather than passed over nothing`,
    );
  }
  if (code.trim() === '') {
    throw new Error(
      `${rel} is comment-only: the search space carries no code, so a reading over it is refused rather than passed over nothing`,
    );
  }
  return code;
}

/** @param {string} text @param {number} index @returns {number} */
function lineOf(text, index) {
  return text.slice(0, index).split('\n').length;
}

/**
 * One source line, trimmed, as the file carries it on the 1-indexed line the offset sits on.
 * @param {string} text
 * @param {number} index
 * @returns {string}
 */
function sourceLineAt(text, index) {
  return (text.split('\n')[lineOf(text, index) - 1] ?? '').trim();
}

/**
 * Every reference to a story file the code of one entry file carries, each naming the file, the
 * line and the line's own text so a mutant import is named as it was added.
 * @param {string} rel
 * @param {string} text
 * @param {'ts' | 'html'} [kind]
 * @returns {Array<{ file: string, line: number, token: string, text: string }>}
 */
function storyReferences(rel, text, kind = 'ts') {
  const code = requireCode(text, rel, kind);
  /** @type {Array<{ file: string, line: number, token: string, text: string }>} */
  const found = [];
  for (const match of code.matchAll(STORY_REFERENCE)) {
    const at = match.index ?? 0;
    found.push({
      file: rel,
      line: lineOf(code, at),
      token: match[0],
      text: sourceLineAt(code, at),
    });
  }
  return found;
}

/** @param {Array<{ file: string, line: number, token: string, text: string }>} refs @returns {string} */
function describeReferences(refs) {
  return refs
    .map(
      (ref) =>
        `${ref.file}:${String(ref.line)} carries ${JSON.stringify(ref.text)} (${ref.token})`,
    )
    .join('; ');
}

/**
 * The panel pins, asserted against the values SC5 holds: 40 surfaces, 10 written routes, the 520kb
 * warning and 1mb error, the 535.44 kB baseline and the M077 68.41 kB move to the 603.85 kB ceiling.
 * Every failure names the value it read and the value it was held to.
 * @param {ReturnType<typeof readPanelPins>} pins
 * @param {string} source
 * @returns {void}
 */
function assertPanelPins(pins, source) {
  const surfaces = pins.panelSurfaces;
  const routes = pins.writtenRoutes;
  assert.equal(
    surfaces.length,
    EXPECTED_PANEL_SURFACES,
    `${source}: the route table declares ${String(surfaces.length)} PANEL_SURFACES name(s), where the panel surfaces number ${String(EXPECTED_PANEL_SURFACES)} — the count read against 40`,
  );
  assert.equal(
    new Set(surfaces).size,
    surfaces.length,
    `${source}: PANEL_SURFACES carries ${String(surfaces.length)} name(s) but only ${String(new Set(surfaces).size)} are distinct, so a repeated name stands in the list`,
  );
  for (const [index, name] of surfaces.entries()) {
    assert.ok(
      typeof name === 'string' && name.trim() !== '',
      `${source}: PANEL_SURFACES[${String(index)}] is ${JSON.stringify(name)}, not a surface name`,
    );
  }
  assert.equal(
    routes.length,
    EXPECTED_WRITTEN_ROUTES,
    `${source}: the route table writes ${String(routes.length)} path: ' literal(s), where the panel writes ${String(EXPECTED_WRITTEN_ROUTES)} routes — the count read against 10`,
  );
  assert.equal(
    new Set(routes).size,
    routes.length,
    `${source}: the route table writes ${String(routes.length)} path: ' literal(s) but only ${String(new Set(routes).size)} are distinct, so a repeated path stands in the table`,
  );
  for (const [index, route] of routes.entries()) {
    assert.equal(
      typeof route,
      'string',
      `${source}: written route ${String(index)} is ${JSON.stringify(route)}, not a path literal`,
    );
  }

  const budget = pins.budget;
  assert.equal(
    budget.maximumWarning,
    EXPECTED_INITIAL_BUDGET.maximumWarning,
    `${source}: EXPECTED_INITIAL_BUDGET maximumWarning budget reads ${JSON.stringify(budget.maximumWarning)} from ${BUDGET_REL}, where the panel budget is ${JSON.stringify(EXPECTED_INITIAL_BUDGET.maximumWarning)} — the budget warning moved or was widened`,
  );
  assert.equal(
    budget.maximumError,
    EXPECTED_INITIAL_BUDGET.maximumError,
    `${source}: EXPECTED_INITIAL_BUDGET maximumError budget reads ${JSON.stringify(budget.maximumError)} from ${BUDGET_REL}, where the panel budget is ${JSON.stringify(EXPECTED_INITIAL_BUDGET.maximumError)} — the budget error ceiling moved or was widened`,
  );
  const costKb = budget.milestoneBudgetMove.costKb;
  const ceilingKb = budget.milestoneBudgetMove.ceilingKb;
  const baseline = budget.preMilestoneInitialKb;
  assert.equal(
    baseline,
    EXPECTED_PRE_MILESTONE_INITIAL_KB,
    `${source}: PRE_MILESTONE_INITIAL_KB reads ${String(baseline)} kB (${String(Math.round(Number(baseline) * 1000))} B) with ceiling ${String(ceilingKb)} kB, where the recorded baseline is ${String(EXPECTED_PRE_MILESTONE_INITIAL_KB)} kB (${String(Math.round(EXPECTED_PRE_MILESTONE_INITIAL_KB * 1000))} B) — the baseline byte moved`,
  );
  assert.equal(
    budget.milestoneBudgetMove.milestone,
    EXPECTED_BUDGET_MOVE_MILESTONE,
    `${source}: MILESTONE_BUDGET_MOVE names ${JSON.stringify(budget.milestoneBudgetMove.milestone)}, where the declared move is ${JSON.stringify(EXPECTED_BUDGET_MOVE_MILESTONE)}`,
  );
  assert.equal(
    costKb,
    EXPECTED_BUDGET_MOVE_COST_KB,
    `${source}: MILESTONE_BUDGET_MOVE costKb reads ${String(costKb)} kB (${String(Math.round(Number(costKb) * 1000))} B) with ceiling ${String(ceilingKb)} kB, where the ${EXPECTED_BUDGET_MOVE_MILESTONE} declared move is ${String(EXPECTED_BUDGET_MOVE_COST_KB)} kB (${String(Math.round(EXPECTED_BUDGET_MOVE_COST_KB * 1000))} B) to the ${String(EXPECTED_BUDGET_CEILING_KB)} kB ceiling — the budget move byte changed`,
  );
  assert.equal(
    ceilingKb,
    EXPECTED_BUDGET_CEILING_KB,
    `${source}: the declared budget ceiling reads ${String(ceilingKb)} kB (${String(Math.round(Number(ceilingKb) * 1000))} B), where ${String(EXPECTED_PRE_MILESTONE_INITIAL_KB)} kB + ${String(EXPECTED_BUDGET_MOVE_COST_KB)} kB is ${String(EXPECTED_BUDGET_CEILING_KB)} kB (${String(Math.round(EXPECTED_BUDGET_CEILING_KB * 1000))} B) — the ceiling byte moved`,
  );
  assert.equal(
    ceilingKb,
    Math.round((Number(baseline) + Number(costKb)) * 100) / 100,
    `${source}: the budget ceiling ${String(ceilingKb)} kB is not the baseline ${String(baseline)} kB plus the declared move ${String(costKb)} kB`,
  );
}

/**
 * The panel entry pins: no story import or reference in main.ts, app.ts or app.html, the shell
 * mounted once in app.html, and the boot of app.ts through bootstrapApplication in main.ts. An
 * import of a story file reddens naming the file and the import line it added.
 * @param {ReturnType<typeof readPanelPins>} pins
 * @param {{ main: string, app: string, html: string }} texts
 * @param {string} source
 * @returns {{ shellMounts: number }}
 */
function assertEntryPins(pins, texts, source) {
  const references = [
    ...storyReferences(ENTRY_MAIN_REL, texts.main, 'ts'),
    ...storyReferences(ENTRY_APP_REL, texts.app, 'ts'),
    ...storyReferences(ENTRY_HTML_REL, texts.html, 'html'),
  ];
  assert.equal(
    pins.entryImportsStory,
    false,
    `${source}: readPanelPins answered entryImportsStory true — the panel entry imports a story file${
      references.length > 0 ? `: ${describeReferences(references)}` : ''
    }`,
  );
  assert.equal(
    references.length,
    0,
    `${source}: the panel entry names a story file: ${describeReferences(references)}`,
  );

  const htmlCode = requireCode(texts.html, ENTRY_HTML_REL, 'html');
  const shellMounts = htmlCode.split(SHELL_MARKUP).length - 1;
  assert.equal(
    shellMounts,
    1,
    `${source}: ${ENTRY_HTML_REL} mounts ${SHELL_MARKUP} ${String(shellMounts)} time(s), where the panel shell is mounted exactly once`,
  );

  const mainCode = requireCode(texts.main, ENTRY_MAIN_REL, 'ts');
  const appCode = requireCode(texts.app, ENTRY_APP_REL, 'ts');
  assert.match(
    mainCode,
    /import\s*\{[^}]*\bApp\b[^}]*\}\s*from\s*['"]\.\/app\/app['"]/,
    `${source}: ${ENTRY_MAIN_REL} no longer imports App from ./app/app, so the panel entry does not boot app.ts`,
  );
  assert.match(
    mainCode,
    /\bbootstrapApplication\s*\(\s*App\b/,
    `${source}: ${ENTRY_MAIN_REL} no longer carries bootstrapApplication(App, appConfig), so the panel entry does not boot through bootstrapApplication`,
  );
  assert.match(
    appCode,
    /\bexport\s+class\s+App\b/,
    `${source}: ${ENTRY_APP_REL} declares no exported App class for ${ENTRY_MAIN_REL} to boot`,
  );
  assert.match(
    appCode,
    /\bPanelShellComponent\b/,
    `${source}: ${ENTRY_APP_REL} no longer mounts PanelShellComponent beside the router outlet`,
  );
  assert.match(
    appCode,
    /templateUrl:\s*['"]\.\/app\.html['"]/,
    `${source}: ${ENTRY_APP_REL} no longer renders ./app.html, where the panel shell is mounted`,
  );
  return { shellMounts };
}

/**
 * The committed baseline record, read back from disk. An empty record is refused by name rather
 * than parsed as though it carried the baseline.
 * @returns {Record<string, any>}
 */
function loadRecord() {
  const text = readText(RECORD_REL);
  assert.notEqual(
    text.trim(),
    '',
    `${RECORD_REL} is empty: the baseline record carries nothing to hold the panel to`,
  );
  let record;
  try {
    record = JSON.parse(text);
  } catch (error) {
    assert.fail(
      `${RECORD_REL} is not JSON (${error instanceof Error ? error.message : String(error)})`,
    );
  }
  assert.ok(
    record !== null && typeof record === 'object' && !Array.isArray(record),
    `${RECORD_REL} is not a record object`,
  );
  return record;
}

/**
 * The record's measured panel pins, held to the same tree reading the suite derives: the 40
 * surfaces, 10 written routes and four budget constants. A disagreement names the record field, the
 * value it recorded and the value this head derives.
 * @param {Record<string, any>} record
 * @param {{ panelSurfaces: string[], writtenRoutes: string[], budget: any }} pins
 * @returns {void}
 */
function assertRecordMatchesPins(record, pins) {
  const measured = record.measured;
  assert.ok(
    measured !== null &&
      typeof measured === 'object' &&
      !Array.isArray(measured),
    `${RECORD_REL} carries no measured block`,
  );
  assert.equal(
    measured.panelSurfaces,
    pins.panelSurfaces.length,
    `${RECORD_REL} measured.panelSurfaces recorded ${String(measured.panelSurfaces)}, where ${ROUTES_REL} declares ${String(pins.panelSurfaces.length)} PANEL_SURFACES name(s)`,
  );
  assert.equal(
    measured.panelSurfaces,
    EXPECTED_PANEL_SURFACES,
    `${RECORD_REL} measured.panelSurfaces recorded ${String(measured.panelSurfaces)}, where the panel surfaces number ${String(EXPECTED_PANEL_SURFACES)}`,
  );
  assert.equal(
    measured.writtenRouteLiterals,
    pins.writtenRoutes.length,
    `${RECORD_REL} measured.writtenRouteLiterals recorded ${String(measured.writtenRouteLiterals)}, where ${ROUTES_REL} writes ${String(pins.writtenRoutes.length)} path: ' literal(s)`,
  );
  assert.equal(
    measured.writtenRouteLiterals,
    EXPECTED_WRITTEN_ROUTES,
    `${RECORD_REL} measured.writtenRouteLiterals recorded ${String(measured.writtenRouteLiterals)}, where the panel writes ${String(EXPECTED_WRITTEN_ROUTES)} routes`,
  );
  const bundle = measured.bundle;
  assert.ok(
    bundle !== null && typeof bundle === 'object' && !Array.isArray(bundle),
    `${RECORD_REL} carries no measured.bundle block`,
  );
  assert.deepEqual(
    bundle.expectedInitialBudget,
    {
      maximumWarning: pins.budget.maximumWarning,
      maximumError: pins.budget.maximumError,
    },
    `${RECORD_REL} measured.bundle.expectedInitialBudget recorded ${JSON.stringify(bundle.expectedInitialBudget)}, where ${BUDGET_REL} declares ${JSON.stringify({ maximumWarning: pins.budget.maximumWarning, maximumError: pins.budget.maximumError })}`,
  );
  assert.equal(
    bundle.preMilestoneInitialKb,
    pins.budget.preMilestoneInitialKb,
    `${RECORD_REL} measured.bundle.preMilestoneInitialKb recorded ${String(bundle.preMilestoneInitialKb)} kB, where ${BUDGET_REL} declares ${String(pins.budget.preMilestoneInitialKb)} kB`,
  );
  assert.deepEqual(
    bundle.milestoneBudgetMove,
    pins.budget.milestoneBudgetMove,
    `${RECORD_REL} measured.bundle.milestoneBudgetMove recorded ${JSON.stringify(bundle.milestoneBudgetMove)}, where ${BUDGET_REL} derives ${JSON.stringify(pins.budget.milestoneBudgetMove)}`,
  );
}

/**
 * The thirteen baseline entries — the five design-system declarations and the eight pin suites —
 * with the sha256 the record recorded for each, refused by name when the record is short of them.
 * @param {Record<string, any>} record
 * @returns {Array<{ rel: string, sha256: string, kind: string }>}
 */
function baselineEntries(record) {
  assert.ok(
    Array.isArray(record.declarations),
    `${RECORD_REL} carries no declarations list`,
  );
  assert.equal(
    record.declarations.length,
    EXPECTED_DECLARATIONS,
    `${RECORD_REL} carries ${String(record.declarations.length)} declaration row(s), where the design system is ${String(EXPECTED_DECLARATIONS)} declarations`,
  );
  assert.ok(
    Array.isArray(record.pinSuites),
    `${RECORD_REL} carries no pinSuites list`,
  );
  assert.equal(
    record.pinSuites.length,
    EXPECTED_PIN_SUITES,
    `${RECORD_REL} carries ${String(record.pinSuites.length)} pin-suite row(s), where ${String(EXPECTED_PIN_SUITES)} suites pin the design system`,
  );
  const entries = [];
  for (const [index, row] of record.declarations.entries()) {
    assert.equal(
      typeof row?.source,
      'string',
      `${RECORD_REL} declarations[${String(index)}].source is ${JSON.stringify(row?.source)}, not a path`,
    );
    assert.match(
      String(row?.sha256),
      /^[0-9a-f]{64}$/,
      `${RECORD_REL} declarations[${String(index)}].sha256 is ${JSON.stringify(row?.sha256)}, not a sha256`,
    );
    entries.push({
      rel: row.source,
      sha256: row.sha256,
      kind: `design-system declaration ${String(row?.class ?? row?.selector ?? row.source)}`,
    });
  }
  for (const [index, row] of record.pinSuites.entries()) {
    assert.equal(
      typeof row?.path,
      'string',
      `${RECORD_REL} pinSuites[${String(index)}].path is ${JSON.stringify(row?.path)}, not a path`,
    );
    assert.match(
      String(row?.sha256),
      /^[0-9a-f]{64}$/,
      `${RECORD_REL} pinSuites[${String(index)}].sha256 is ${JSON.stringify(row?.sha256)}, not a sha256`,
    );
    entries.push({
      rel: row.path,
      sha256: row.sha256,
      kind: `pin suite ${String(row.path)}`,
    });
  }
  assert.equal(
    entries.length,
    EXPECTED_HASH_READINGS,
    `the baseline names ${String(entries.length)} file(s), where ${String(EXPECTED_HASH_READINGS)} sha256 readings are expected`,
  );
  assert.equal(
    new Set(entries.map((entry) => entry.rel)).size,
    entries.length,
    `the baseline names ${String(entries.length)} row(s) over ${String(new Set(entries.map((entry) => entry.rel)).size)} distinct file(s)`,
  );
  return entries;
}

/**
 * Every baseline file's current bytes hashed against the sha256 the record recorded. A file whose
 * hash moved reddens naming the file, its current sha256 and the recorded baseline.
 * @param {Array<{ rel: string, sha256: string, kind: string }>} entries
 * @param {Map<string, Buffer>} [overrides] in-memory copies the mutants hand in place of the tree
 * @returns {Array<{ rel: string, current: string, recorded: string }>}
 */
function baselineReadings(entries, overrides = new Map()) {
  /** @type {Array<{ rel: string, current: string, recorded: string }>} */
  const readings = [];
  /** @type {string[]} */
  const failures = [];
  for (const entry of entries) {
    const bytes = overrides.has(entry.rel)
      ? overrides.get(entry.rel)
      : readBytes(entry.rel);
    const current = sha256(/** @type {Buffer} */ (bytes));
    readings.push({ rel: entry.rel, current, recorded: entry.sha256 });
    if (current !== entry.sha256) {
      failures.push(
        `${entry.rel} (${entry.kind}) now hashes to sha256 ${current}, and the baseline ${RECORD_REL} recorded ${entry.sha256} — the file no longer matches the baseline it was recorded at`,
      );
    }
  }
  if (failures.length > 0) assert.fail(failures.join('; '));
  return readings;
}

/**
 * One anchored edit asserted unique, so a stale anchor fails loudly instead of mutating nothing.
 * @param {string} text
 * @param {string} anchor
 * @param {string} replacement
 * @param {string} what
 * @returns {string}
 */
function mutateText(text, anchor, replacement, what) {
  const occurrences = text.split(anchor).length - 1;
  assert.equal(
    occurrences,
    1,
    `${what}: the mutant's anchor ${JSON.stringify(anchor)} sits ${String(occurrences)} time(s) and the mutation expects exactly 1; the anchor is stale`,
  );
  const mutated = text.replace(anchor, () => replacement);
  assert.notEqual(mutated, text, `${what}: the mutant changed nothing`);
  return mutated;
}

/**
 * A pin that must redden on a mutant: runs the check and returns the failure it raised, refusing a
 * mutant the pin let pass.
 * @param {() => void} check
 * @param {string} what
 * @returns {Error}
 */
function reddens(check, what) {
  /** @type {unknown} */
  let failure = null;
  try {
    check();
  } catch (error) {
    failure = error;
  }
  assert.ok(
    failure instanceof Error,
    `"${what}" passed its pin, so the mutant was not caught`,
  );
  return failure;
}

// -------------------------------------------------------------------- tests ----

describe('the panel pins green on the untouched tree', () => {
  it('SC5/AC1: the route table reads 40 surfaces and 10 written routes, the budget moves nowhere and the entry boots the shell', (t) => {
    const routesText = readText(ROUTES_REL);
    const budgetText = readText(BUDGET_REL);
    const mainText = readText(ENTRY_MAIN_REL);
    const appText = readText(ENTRY_APP_REL);
    const htmlText = readText(ENTRY_HTML_REL);
    requireCode(routesText, ROUTES_REL, 'ts');
    requireCode(budgetText, BUDGET_REL, 'ts');
    requireCode(mainText, ENTRY_MAIN_REL, 'ts');
    requireCode(appText, ENTRY_APP_REL, 'ts');
    requireCode(htmlText, ENTRY_HTML_REL, 'html');

    const pins = readPanelPins(routesText, budgetText, mainText, htmlText);
    assertPanelPins(pins, 'the untouched tree');
    const entry = assertEntryPins(
      pins,
      { main: mainText, app: appText, html: htmlText },
      'the untouched tree',
    );

    const record = loadRecord();
    assertRecordMatchesPins(record, pins);

    t.diagnostic(
      `panel pins: ${String(pins.panelSurfaces.length)} PANEL_SURFACES names read from ${ROUTES_REL} (first ${JSON.stringify(pins.panelSurfaces[0] ?? '')}, last ${JSON.stringify(pins.panelSurfaces.at(-1) ?? '')}); ${String(pins.writtenRoutes.length)} written path: ' literals read (${JSON.stringify(pins.writtenRoutes)}); budget ${JSON.stringify(pins.budget.maximumWarning)} warning / ${JSON.stringify(pins.budget.maximumError)} error, PRE_MILESTONE_INITIAL_KB ${String(pins.budget.preMilestoneInitialKb)} kB, ${String(pins.budget.milestoneBudgetMove.milestone)} costKb ${String(pins.budget.milestoneBudgetMove.costKb)} kB, ceiling ${String(pins.budget.milestoneBudgetMove.ceilingKb)} kB; entry ${ENTRY_HTML_REL} mounts ${SHELL_MARKUP} ${String(entry.shellMounts)} time(s), entryImportsStory ${String(pins.entryImportsStory)}`,
    );
  });

  it('AC3/E18: the five declarations and eight pin suites hash to the thirteen sha256 values the baseline recorded', (t) => {
    const record = loadRecord();
    const entries = baselineEntries(record);
    const readings = baselineReadings(entries);
    for (const reading of readings) {
      t.diagnostic(
        `sha256 ${reading.rel} = ${reading.current} (baseline ${reading.recorded})`,
      );
    }
    t.diagnostic(
      `baseline hashes: ${String(readings.length)} of ${String(EXPECTED_HASH_READINGS)} sha256 readings match the baseline ${RECORD_REL}`,
    );
  });

  it('AC5: the readers answer deep-equal on a second call, move no input, and an empty or comment-only search space is refused by name', (t) => {
    const routesText = readText(ROUTES_REL);
    const budgetText = readText(BUDGET_REL);
    const mainText = readText(ENTRY_MAIN_REL);
    const htmlText = readText(ENTRY_HTML_REL);
    const before = [routesText, budgetText, mainText, htmlText].map((text) =>
      sha256(text),
    );
    const first = readPanelPins(routesText, budgetText, mainText, htmlText);
    const second = readPanelPins(routesText, budgetText, mainText, htmlText);
    assert.deepEqual(
      second,
      first,
      'readPanelPins answered two different values for the same text on a second call',
    );
    assert.notEqual(
      first,
      second,
      'readPanelPins answered the same object twice, so its answer is state kept between calls',
    );
    assert.notEqual(
      first.panelSurfaces,
      second.panelSurfaces,
      'readPanelPins answered the same array twice, so its answer is state kept between calls',
    );
    const after = [routesText, budgetText, mainText, htmlText].map((text) =>
      sha256(text),
    );
    assert.deepEqual(
      after,
      before,
      'a reader call moved the text handed to it, so the reading is not pure',
    );

    for (const [rel, kind] of /** @type {Array<[string, 'ts' | 'html']>} */ ([
      [ROUTES_REL, 'ts'],
      [BUDGET_REL, 'ts'],
      [ENTRY_MAIN_REL, 'ts'],
      [ENTRY_HTML_REL, 'html'],
    ])) {
      assert.throws(
        () => requireCode('', rel, kind),
        (error) => {
          assert.ok(error instanceof Error);
          assert.ok(
            error.message.includes(rel) && error.message.includes('empty'),
            `an empty search space must be refused naming ${rel} and the emptiness; it read ${JSON.stringify(error.message)}`,
          );
          return true;
        },
        `an empty ${rel} search space must be refused by name`,
      );
      const commentOnly =
        kind === 'html' ? '<!-- only a comment -->\n' : '// only a comment\n';
      assert.throws(
        () => requireCode(commentOnly, rel, kind),
        (error) => {
          assert.ok(error instanceof Error);
          assert.ok(
            error.message.includes(rel) &&
              error.message.includes('comment-only'),
            `a comment-only search space must be refused naming ${rel} and the comment-only space; it read ${JSON.stringify(error.message)}`,
          );
          return true;
        },
        `a comment-only ${rel} search space must be refused by name`,
      );
    }
    t.diagnostic(
      'reader purity: readPanelPins answered deep-equal twice without moving an input, and empty and comment-only search spaces are refused by name for the routes, budget, main and entry html texts',
    );
  });
});

describe('the SC5 mutants redden', () => {
  it('AC2/E17: a mutant adding one surface name to PANEL_SURFACES reddens naming the count it read against 40', (t) => {
    const routesText = readText(ROUTES_REL);
    const budgetText = readText(BUDGET_REL);
    const mainText = readText(ENTRY_MAIN_REL);
    const htmlText = readText(ENTRY_HTML_REL);
    const untouched = readPanelPins(routesText, budgetText, mainText, htmlText);
    assertPanelPins(untouched, 'the untouched tree');

    const mutatedRoutes = mutateText(
      routesText,
      'const PANEL_SURFACES = [\n',
      "const PANEL_SURFACES = [\n  'story-variants',\n",
      'adding one surface name',
    );
    const mutated = readPanelPins(
      mutatedRoutes,
      budgetText,
      mainText,
      htmlText,
    );
    assert.equal(
      mutated.panelSurfaces.length,
      untouched.panelSurfaces.length + 1,
      `the mutant must add exactly one surface name; the reader answered ${String(mutated.panelSurfaces.length)}`,
    );
    const failure = reddens(
      () => assertPanelPins(mutated, 'the one-extra-surface mutant'),
      'a PANEL_SURFACES name added',
    );
    assert.ok(
      failure.message.includes('41') && failure.message.includes('40'),
      `the refusal must name the count it read against 40; it read ${JSON.stringify(failure.message)}`,
    );
    assert.ok(
      failure.message.includes('PANEL_SURFACES'),
      `the refusal must name PANEL_SURFACES; it read ${JSON.stringify(failure.message)}`,
    );
    t.diagnostic(`surface mutant red: ${failure.message}`);
  });

  it('AC2/E17: a mutant adding one written path: literal reddens naming the count it read against 10', (t) => {
    const routesText = readText(ROUTES_REL);
    const budgetText = readText(BUDGET_REL);
    const mainText = readText(ENTRY_MAIN_REL);
    const htmlText = readText(ENTRY_HTML_REL);
    const untouched = readPanelPins(routesText, budgetText, mainText, htmlText);
    assertPanelPins(untouched, 'the untouched tree');

    const mutatedRoutes = mutateText(
      routesText,
      'export const appRoutes: Route[] = [\n',
      "export const appRoutes: Route[] = [\n  { path: 'story-variants', loadComponent: loadPanelDemo },\n",
      'adding one written route literal',
    );
    const mutated = readPanelPins(
      mutatedRoutes,
      budgetText,
      mainText,
      htmlText,
    );
    assert.equal(
      mutated.writtenRoutes.length,
      untouched.writtenRoutes.length + 1,
      `the mutant must add exactly one written route literal; the reader answered ${String(mutated.writtenRoutes.length)}`,
    );
    const failure = reddens(
      () => assertPanelPins(mutated, 'the one-extra-route mutant'),
      'a written path: literal added',
    );
    assert.ok(
      failure.message.includes('11') && failure.message.includes('10'),
      `the refusal must name the count it read against 10; it read ${JSON.stringify(failure.message)}`,
    );
    assert.ok(
      failure.message.includes("path: '"),
      `the refusal must name the written path: literals; it read ${JSON.stringify(failure.message)}`,
    );
    t.diagnostic(`written-route mutant red: ${failure.message}`);
  });

  it('AC2: a mutant moving costKb, moving the baseline or widening the budget reddens naming the byte, the ceiling or the budget it moved', (t) => {
    const routesText = readText(ROUTES_REL);
    const budgetText = readText(BUDGET_REL);
    const mainText = readText(ENTRY_MAIN_REL);
    const htmlText = readText(ENTRY_HTML_REL);
    const untouched = readPanelPins(routesText, budgetText, mainText, htmlText);
    assertPanelPins(untouched, 'the untouched tree');

    /** @type {Array<{ what: string, anchor: string, replacement: string, expect: string[], label: string }>} */
    const cases = [
      {
        what: 'moving costKb by 0.01 kB',
        anchor: 'costKb: 68.41,',
        replacement: 'costKb: 68.42,',
        expect: ['68.42', '68.41', '603.86', '603.85', 'B', 'costKb'],
        label: 'costKb',
      },
      {
        what: 'moving the baseline by 0.01 kB',
        anchor: 'export const PRE_MILESTONE_INITIAL_KB = 535.44;',
        replacement: 'export const PRE_MILESTONE_INITIAL_KB = 535.45;',
        expect: ['535.45', '535.44', '603.86', 'B', 'PRE_MILESTONE_INITIAL_KB'],
        label: 'baseline',
      },
      {
        what: 'widening maximumWarning to 600kb',
        anchor: "maximumWarning: '520kb',",
        replacement: "maximumWarning: '600kb',",
        expect: ['600kb', '520kb', 'budget', 'maximumWarning'],
        label: 'maximumWarning',
      },
      {
        what: 'widening maximumError to 2mb',
        anchor: "maximumError: '1mb',",
        replacement: "maximumError: '2mb',",
        expect: ['2mb', '1mb', 'budget', 'maximumError'],
        label: 'maximumError',
      },
    ];
    for (const one of cases) {
      const mutatedBudget = mutateText(
        budgetText,
        one.anchor,
        one.replacement,
        one.what,
      );
      const mutated = readPanelPins(
        routesText,
        mutatedBudget,
        mainText,
        htmlText,
      );
      assert.notDeepEqual(
        mutated.budget,
        untouched.budget,
        `${one.what} must move the budget reading; the reader answered the untouched reading`,
      );
      const failure = reddens(
        () => assertPanelPins(mutated, `the ${one.label} mutant`),
        one.what,
      );
      for (const needle of one.expect) {
        assert.ok(
          failure.message.includes(needle),
          `the refusal for ${one.what} must name ${JSON.stringify(needle)}; it read ${JSON.stringify(failure.message)}`,
        );
      }
      t.diagnostic(`${one.label} mutant red: ${failure.message}`);
    }
  });

  it('AC3/E18: a mutant changing a rendered value in one declaration and a mutant editing one assertion line of one pin suite each redden naming the file, its sha256 and the baseline', (t) => {
    const record = loadRecord();
    const entries = baselineEntries(record);
    baselineReadings(entries);

    const declarationRel =
      'apps/angular-ai-devtools/src/app/panel-shell.component.ts';
    const declarationText = readText(declarationRel);
    const mutatedDeclaration = mutateText(
      declarationText,
      "const PANEL_SUMMARY = 'Panel shell controls are ready';",
      "const PANEL_SUMMARY = 'Panel shell controls are stale';",
      'changing a rendered value in the shell declaration',
    );
    const declarationCurrent = sha256(mutatedDeclaration);
    const declarationRecorded = entries.find(
      (entry) => entry.rel === declarationRel,
    )?.sha256;
    assert.ok(
      typeof declarationRecorded === 'string',
      `${RECORD_REL} carries no baseline sha256 for ${declarationRel}`,
    );
    const declarationFailure = reddens(
      () =>
        baselineReadings(
          entries,
          new Map([[declarationRel, Buffer.from(mutatedDeclaration, 'utf8')]]),
        ),
      'a rendered value changed in one design-system declaration',
    );
    for (const needle of [
      declarationRel,
      declarationCurrent,
      declarationRecorded,
    ]) {
      assert.ok(
        declarationFailure.message.includes(needle),
        `the declaration mutant refusal must name ${JSON.stringify(needle)}; it read ${JSON.stringify(declarationFailure.message)}`,
      );
    }
    t.diagnostic(
      `declaration rendered-value mutant red: ${declarationFailure.message}`,
    );

    const pinSuiteRel =
      'apps/angular-ai-devtools/src/app/panel-shell.component.spec.ts';
    const pinSuiteText = readText(pinSuiteRel);
    const mutatedPinSuite = mutateText(
      pinSuiteText,
      "expect(buttons).toContain('Confirm action');",
      "expect(buttons).toContain('Mutant action');",
      'editing one assertion line of the shell pin suite',
    );
    const pinSuiteCurrent = sha256(mutatedPinSuite);
    const pinSuiteRecorded = entries.find(
      (entry) => entry.rel === pinSuiteRel,
    )?.sha256;
    assert.ok(
      typeof pinSuiteRecorded === 'string',
      `${RECORD_REL} carries no baseline sha256 for ${pinSuiteRel}`,
    );
    const pinSuiteFailure = reddens(
      () =>
        baselineReadings(
          entries,
          new Map([[pinSuiteRel, Buffer.from(mutatedPinSuite, 'utf8')]]),
        ),
      'an assertion line edited in one pin suite',
    );
    for (const needle of [pinSuiteRel, pinSuiteCurrent, pinSuiteRecorded]) {
      assert.ok(
        pinSuiteFailure.message.includes(needle),
        `the pin-suite mutant refusal must name ${JSON.stringify(needle)}; it read ${JSON.stringify(pinSuiteFailure.message)}`,
      );
    }
    t.diagnostic(
      `pin-suite assertion-line mutant red: ${pinSuiteFailure.message}`,
    );
  });

  it('AC4: a mutant adding an import of a story file to the panel entry reddens naming the file and the import it added', (t) => {
    const routesText = readText(ROUTES_REL);
    const budgetText = readText(BUDGET_REL);
    const mainText = readText(ENTRY_MAIN_REL);
    const appText = readText(ENTRY_APP_REL);
    const htmlText = readText(ENTRY_HTML_REL);
    const untouchedPins = readPanelPins(
      routesText,
      budgetText,
      mainText,
      htmlText,
    );
    assertEntryPins(
      untouchedPins,
      { main: mainText, app: appText, html: htmlText },
      'the untouched tree',
    );

    const storyImport = "import { Default } from './sample.stories';\n";
    const mutatedMain = mutateText(
      mainText,
      "import { bootstrapApplication } from '@angular/platform-browser';\n",
      `${storyImport}import { bootstrapApplication } from '@angular/platform-browser';\n`,
      'adding a story import to main.ts',
    );
    const mainPins = readPanelPins(
      routesText,
      budgetText,
      mutatedMain,
      htmlText,
    );
    assert.equal(
      mainPins.entryImportsStory,
      true,
      'the story import added to main.ts must be read as entryImportsStory true by readPanelPins',
    );
    const mainFailure = reddens(
      () =>
        assertEntryPins(
          mainPins,
          { main: mutatedMain, app: appText, html: htmlText },
          'the main.ts story-import mutant',
        ),
      'a story import added to main.ts',
    );
    for (const needle of [
      ENTRY_MAIN_REL,
      './sample.stories',
      'import { Default } from',
    ]) {
      assert.ok(
        mainFailure.message.includes(needle),
        `the main.ts mutant refusal must name ${JSON.stringify(needle)}; it read ${JSON.stringify(mainFailure.message)}`,
      );
    }
    t.diagnostic(`main-entry story-import mutant red: ${mainFailure.message}`);

    const appStoryImport = "import { Default } from './panel-shell.stories';\n";
    const mutatedApp = mutateText(
      appText,
      "import { Component } from '@angular/core';\n",
      `${appStoryImport}import { Component } from '@angular/core';\n`,
      'adding a story import to app.ts',
    );
    const appPins = readPanelPins(routesText, budgetText, mainText, htmlText);
    const appFailure = reddens(
      () =>
        assertEntryPins(
          appPins,
          { main: mainText, app: mutatedApp, html: htmlText },
          'the app.ts story-import mutant',
        ),
      'a story import added to app.ts',
    );
    for (const needle of [
      ENTRY_APP_REL,
      './panel-shell.stories',
      'import { Default } from',
    ]) {
      assert.ok(
        appFailure.message.includes(needle),
        `the app.ts mutant refusal must name ${JSON.stringify(needle)}; it read ${JSON.stringify(appFailure.message)}`,
      );
    }
    t.diagnostic(`app-entry story-import mutant red: ${appFailure.message}`);
  });
});

describe('the census and the read-only proof', () => {
  it('AC6: the census carries a SUITE_DIFF_REASONS row for this suite', (t) => {
    const gate = readText(GATE_REL);
    assert.ok(
      gate.includes(`'${SELF_REL}':`),
      `${GATE_REL} carries no SUITE_DIFF_REASONS row for ${SELF_REL}: a suite this task adds owes the census its reason in the same task`,
    );
    assert.equal(
      gate.split(`'${SELF_REL}':`).length - 1,
      1,
      `${GATE_REL} carries more than one SUITE_DIFF_REASONS row for ${SELF_REL}`,
    );
    const position = gate.indexOf(`'${SELF_REL}':`);
    assert.ok(
      position >= 0,
      `${GATE_REL} carries the ${SELF_REL} row at offset ${String(position)}`,
    );
    const blockStart = gate.lastIndexOf(
      'Object.assign(SUITE_DIFF_REASONS, {',
      position,
    );
    assert.ok(
      blockStart >= 0 && blockStart < position,
      `${GATE_REL} carries the ${SELF_REL} row at offset ${String(position)}, outside any Object.assign(SUITE_DIFF_REASONS, {...}) block`,
    );
    t.diagnostic(
      `${GATE_REL}: SUITE_DIFF_REASONS carries '${SELF_REL}': in the census block at offset ${String(blockStart)}`,
    );
  });

  it('AC5: every real file this suite read is byte-identical by sha256 at the end', (t) => {
    const paths = [...READ_HASHES.keys()].sort();
    assert.ok(
      paths.length > 0,
      'this suite read no real file, so the read-only proof asserts nothing',
    );
    for (const rel of paths) {
      const bytes = readFileSync(pathOf(rel));
      const now = sha256(bytes);
      const before = READ_HASHES.get(rel);
      assert.equal(
        now,
        before,
        `${rel} changed during this suite: sha256 ${String(before)} at first read, ${now} at the end`,
      );
    }
    t.diagnostic(
      `read-only: ${String(paths.length)} real file(s) read (${paths.join(', ')}), each byte-identical by sha256 at the end`,
    );
  });
});
