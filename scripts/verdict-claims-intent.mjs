/**
 * Which intent a milestone's verdict claims are held to.
 *
 * A milestone's `research/raw/mNNN-verdict-claims.json` rules that milestone's own success criteria, and
 * the suites that check it must read the criteria from that milestone's own intent. Two suites used to
 * decide this by hand and one of them was wrong: `scripts/performance-capture.test.mjs` held M040's claims
 * against `.project/intent/INTENT.md`, which stopped being M040's the moment M041 wrote its own, so the
 * project gate reddened on `SC1 must quote the INTENT criterion character for character` for a milestone
 * whose claims were correct. A constant cannot know which milestone it belongs to, so the decision lives
 * here once and every claims suite asks.
 *
 * Three rules, and no fallback between them:
 *
 *   1. An archived milestone resolves to its own archive: `.project/archive/<number>-<slug>/intent/INTENT.md`,
 *      the highest-numbered match, the way the overlay suite already selects it. An archive that carries no
 *      intent raises - it does not read the live file, because a finished milestone's claims compared to a
 *      later milestone's words is the same defect with the symptom removed.
 *   2. The live `.project/intent/INTENT.md` answers only for the milestone `.project/STATE.md` binds, so
 *      "the live intent" means "this milestone's intent" rather than "whoever is current".
 *   3. Everything else raises, naming the milestone and every path it tried.
 *
 * The milestone token may be written `M040`, `040` or `40`; a token that names no milestone is the same
 * refusal. The two answers every claims suite needs live here as well - where a milestone's claim list is
 * written (`claimsRecordPath`) and which suite its plan holds each edge by (`planEdgeMapping`) - so the
 * record's path and the edge table are read from the milestone the branch binds, once, rather than spelled
 * by each suite. There is one place to read and one place to fix.
 */
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { dirname, join, resolve } from 'node:path';

/** The bound branch STATE.md must name before the live intent can belong to a milestone. */
const BOUND_BRANCH = /^gsd-path\/M(\d{3})$/;

/**
 * @param {string} text
 * @returns {string}
 */
function stripBom(text) {
  return text.charCodeAt(0) === 0xfeff ? text.slice(1) : text;
}

/**
 * The milestone `.project/STATE.md` binds, as `M041`, or `null` when the file is absent or binds none. The
 * binding is the branch line, so `default_branch: main` and every other field are not consulted.
 *
 * @param {string} root
 * @returns {string | null}
 */
function boundMilestone(root) {
  const state = join(root, '.project', 'STATE.md');

  if (!existsSync(state)) {
    return null;
  }

  const text = stripBom(readFileSync(state, 'utf8'));
  const branch = /^branch:\s*(\S+)\s*$/m.exec(text)?.[1];
  const number =
    branch === undefined ? undefined : BOUND_BRANCH.exec(branch)?.[1];

  return number === undefined ? null : `M${number}`;
}

/**
 * The absolute path of the intent a milestone's verdict claims are held to.
 *
 * @param {string} root the repository root the milestone's artefacts live under
 * @param {string} milestone `M040`, `040` or `40` - any token naming one milestone
 * @returns {string} the absolute path of that milestone's own `INTENT.md`
 * @throws when the milestone has no intent of its own, so a caller can never silently compare one
 *   milestone's claims to another milestone's words
 */
export function intentPathForMilestone(root, milestone) {
  const at = resolve(String(root ?? ''));
  const token = String(milestone ?? '').trim();
  const digits = /^M?(\d+)$/i.exec(token)?.[1];
  const archives = join(at, '.project', 'archive');
  const live = join(at, '.project', 'intent', 'INTENT.md');

  if (digits === undefined) {
    throw new Error(
      `no intent belongs to ${JSON.stringify(token)}: a milestone token is M040, 040 or 40, so no path can belong to the one written. Tried the archive ${join(archives, '<number>-<slug>', 'intent', 'INTENT.md')} and the live intent ${live}`,
    );
  }

  const number = digits.padStart(3, '0');
  const named = `M${number}`;
  const slug = (
    existsSync(archives)
      ? readdirSync(archives)
          .filter((name) => name.startsWith(`${number}-`))
          .sort()
      : []
  ).pop();
  const archiveIntent = join(
    archives,
    slug ?? `${number}-<slug>`,
    'intent',
    'INTENT.md',
  );

  if (slug !== undefined) {
    if (existsSync(archiveIntent)) {
      return archiveIntent;
    }

    throw new Error(
      `no intent belongs to ${named}: ${named} is archived as ${slug} and that archive carries no intent, so this is refused rather than fallen back to ${live}. Tried ${archiveIntent}`,
    );
  }

  const bound = boundMilestone(at);

  if (bound !== named) {
    throw new Error(
      `no intent belongs to ${named}: ${named} is not archived (tried ${archiveIntent}) and the live intent ${live} belongs to ${bound ?? 'no milestone, because STATE.md binds none'}, not ${named}`,
    );
  }

  if (!existsSync(live)) {
    throw new Error(
      `no intent belongs to ${named}: ${named} is not archived (tried ${archiveIntent}) and the live intent ${live} it binds to is absent`,
    );
  }

  return live;
}

/**
 * The intent that was most recently current: the live one while a milestone is bound, otherwise the
 * highest-numbered archive that carries one.
 *
 * This answers the question `intentPathForMilestone` deliberately refuses: "held to whoever is current,
 * would these claims redden?". Between milestones the live intent is absent - the ship moves it into the
 * archive - so a suite that needs a live intent to hold *another* milestone's claims against would
 * otherwise fail on a missing file rather than on the property it proves.
 *
 * @param {string} root
 * @returns {string} the live intent, or the newest archived intent
 * @throws when neither exists, so a caller never reads a path that was invented
 */
export function currentIntentPath(root) {
  const at = resolve(String(root ?? ''));
  const live = join(at, '.project', 'intent', 'INTENT.md');

  if (existsSync(live) && boundMilestone(at) !== null) {
    return live;
  }

  const archives = join(at, '.project', 'archive');
  const carrying = existsSync(archives)
    ? readdirSync(archives)
        .filter((name) =>
          existsSync(join(archives, name, 'intent', 'INTENT.md')),
        )
        .sort()
    : [];
  const newest = carrying.pop();

  if (newest === undefined) {
    throw new Error(
      `no current intent exists: the live intent ${live} is ${existsSync(live) ? 'not bound to a milestone' : 'absent'} and no archive under ${archives} carries an intent`,
    );
  }

  return join(archives, newest, 'intent', 'INTENT.md');
}

/**
 * Where a milestone's claim list is written, as a repository-relative path.
 *
 * A census used to spell the milestone it wrote into a constant of its own, so binding a later milestone
 * made the writer name one record and the readers another. The name is derived here from the milestone the
 * branch binds, so a writer and its readers cannot drift apart.
 *
 * @param {string} milestone `M070`, `070` or `70`
 * @returns {string} `research/raw/m070-verdict-claims.json` for M070
 * @throws when the token names no milestone
 */
export function claimsRecordPath(milestone) {
  const token = String(milestone ?? '').trim();
  const digits = /^M?(\d+)$/i.exec(token)?.[1];

  if (digits === undefined) {
    throw new Error(
      `no claim list belongs to ${JSON.stringify(token)}: a milestone token is M070, 070 or 70, so no record path can be derived from the one written`,
    );
  }

  return `research/raw/m${digits.padStart(3, '0')}-verdict-claims.json`;
}

/** The five column names the owner's ruling makes authoritative, in the order it names them. */
const EDGE_COLUMNS = ['Edge', 'Criterion', 'Category', 'Disposition', 'Detail'];

/** A plan's held-out row in its bullet form: `- E1 → T002 → \`scripts/x.test.mjs\``. */
const HELD_OUT_BULLET =
  /^\s*[-*]\s*(E\d+)\s*(?:→|->|—)\s*(T\d+)\s*(?:→|->|—)\s*`([^`]+)`\s*$/;

/** A suite-shaped path, which is the only kind of path a plan's held-out row may name. */
const SUITE_SHAPE = /\.(?:test|spec)\.(?:mjs|cjs|js|mts|ts)$/;

/**
 * One `##` section of a document, up to the next `##` heading.
 *
 * @param {string} source
 * @param {string} heading
 * @returns {string}
 * @throws when the document carries no such section
 */
function sectionOf(source, heading) {
  const at = source.indexOf(`\n${heading}`);

  if (at < 0) {
    throw new Error(
      `the document must carry a ${JSON.stringify(heading)} section, and it carries none`,
    );
  }

  const rest = source.slice(at + heading.length + 1);
  const end = rest.indexOf('\n## ');

  return end >= 0 ? rest.slice(0, end) : rest;
}

/**
 * The data cells of every row of one pipe-delimited table, with its header included. A row of another
 * width is refused by name rather than skipped, so a table that grows a column is a failure here and not a
 * silently shorter list.
 *
 * @param {string} section
 * @param {number} columns
 * @param {string} what
 * @returns {string[][]}
 */
function tableRows(section, columns, what) {
  /** @type {string[][]} */
  const rows = [];

  for (const line of section.split(/\r?\n/)) {
    if (!/^\s*\|/.test(line)) continue;

    const cells = line.split('|').map((cell) => cell.trim());
    const data = cells.slice(1, -1);

    if (data.length === 0) continue;

    if (data.length !== columns) {
      throw new Error(
        `${what} carries ${String(data.length)} column(s); the grammar this reading holds is ${String(columns)}, so a row of another width is a different shape`,
      );
    }

    rows.push(data);
  }

  return rows;
}

/**
 * The edges a milestone's own intent declares, read from its five-column edge-coverage table with the
 * header checked as written, so a table headed differently is refused rather than read as the ruling's.
 *
 * @param {string} source the milestone's `INTENT.md`
 * @returns {Array<{ edge: string, criterion: string, category: string, disposition: string, detail: string }>}
 */
export function intentEdgeRows(source) {
  const cells = tableRows(
    sectionOf(source, '## Edge coverage'),
    5,
    "the intent's edge-coverage table",
  );

  if (JSON.stringify(cells[0]) !== JSON.stringify(EDGE_COLUMNS)) {
    throw new Error(
      `the intent's edge-coverage table must be headed exactly ${EDGE_COLUMNS.join(' | ')}, and it is headed ${JSON.stringify(cells[0])}`,
    );
  }

  /** @type {Array<{ edge: string, criterion: string, category: string, disposition: string, detail: string }>} */
  const rows = [];

  for (const data of cells) {
    if (!/^E\d+$/.test(data[0] ?? '')) continue;

    rows.push({
      edge: data[0] ?? '',
      criterion: data[1] ?? '',
      category: data[2] ?? '',
      disposition: data[3] ?? '',
      detail: data[4] ?? '',
    });
  }

  if (rows.length === 0) {
    throw new Error(
      'the intent must list its edge coverage as a five-column table, so a claim has an edge it is held by',
    );
  }

  return rows;
}

/**
 * The rows a plan's `## Held-out checks` writes, counted by shape rather than by the reader's own pattern:
 * a table data row naming an edge, or a bullet whose first token is an edge id. The count is deliberately
 * wider than the reader below, so a row the reader skips is caught by a count instead of by the section
 * reading as empty.
 *
 * @param {string} source the plan
 * @returns {number}
 */
function heldOutRowsWritten(source) {
  const section = sectionOf(source, '## Held-out checks');
  let count = 0;

  for (const line of section.split(/\r?\n/)) {
    if (/^\s*\|\s*E\d+\s*\|/.test(line) || /^\s*[-*]\s*E\d+\b/.test(line)) {
      count += 1;
    }
  }

  return count;
}

/**
 * The mapping a plan's `## Held-out checks` writes: one row per edge, naming the task that holds it and the
 * suite that carries it, in either form a plan in this repository writes - the three-column
 * `Edge | Task | Test` table and the bullet - so a plan's own table is read rather than guessed at.
 *
 * @param {string} source the plan
 * @returns {Map<string, { task: string, test: string }>}
 * @throws when the section writes more rows than this reader returns
 */
export function planHeldOutRows(source) {
  const section = sectionOf(source, '## Held-out checks');
  /** @type {Map<string, { task: string, test: string }>} */
  const held = new Map();

  for (const data of tableRows(
    section,
    3,
    "the plan's held-out-checks table",
  )) {
    const edge = data[0] ?? '';

    if (!/^E\d+$/.test(edge)) continue;

    held.set(edge, { task: data[1] ?? '', test: data[2] ?? '' });
  }

  for (const line of section.split(/\r?\n/)) {
    const row = HELD_OUT_BULLET.exec(line);

    if (row === null) continue;

    held.set(String(row[1]), { task: String(row[2]), test: String(row[3]) });
  }

  const written = heldOutRowsWritten(source);

  if (held.size !== written) {
    throw new Error(
      `the plan's ## Held-out checks writes ${String(written)} row(s) and the reader returned ${String(held.size)}: a row it does not read is an edge that falls back to the suite a task happened to add, not to the suite the plan assigned`,
    );
  }

  return held;
}

/**
 * The rows of a plan's `## Intent coverage` table, `Criterion | Task | Acceptance`.
 *
 * @param {string} source the plan
 * @returns {Array<{ criterion: string, task: string, acceptance: string }>}
 */
function planCoverageRows(source) {
  /** @type {Array<{ criterion: string, task: string, acceptance: string }>} */
  const rows = [];

  for (const data of tableRows(
    sectionOf(source, '## Intent coverage'),
    3,
    "the plan's intent-coverage table",
  )) {
    if (!/^SC\d+$/.test(data[0] ?? '')) continue;

    rows.push({
      criterion: data[0] ?? '',
      task: data[1] ?? '',
      acceptance: data[2] ?? '',
    });
  }

  return rows;
}

/**
 * The suites one task file's `files:` list declares, in the order it declares them.
 *
 * @param {string} text
 * @returns {string[]}
 */
function declaredSuites(text) {
  const front = /^---\r?\n([\s\S]*?)\r?\n---/.exec(stripBom(text))?.[1] ?? '';
  const block =
    /^files:[ \t]*\r?\n((?:[ \t]*-[ \t]*\S.*\r?\n?)*)/m.exec(front)?.[1] ?? '';
  /** @type {string[]} */
  const suites = [];

  for (const match of block.matchAll(/^[ \t]*-[ \t]*(\S+)[ \t]*$/gm)) {
    const named = (match[1] ?? '').replace(/^['"]|['"]$/g, '');

    if (SUITE_SHAPE.test(named)) suites.push(named);
  }

  return suites;
}

/**
 * The task file one plan row names, in the directory the plan sits beside.
 *
 * @param {string} root
 * @param {string} planPath
 * @param {string} task `T003`
 * @returns {string | null}
 */
function taskFileAt(root, planPath, task) {
  const tasksDir = join(dirname(planPath), '..', 'tasks');

  if (!existsSync(tasksDir)) return null;

  const name = readdirSync(tasksDir)
    .filter(
      (entry) =>
        entry.endsWith('.md') &&
        (entry === `${task}.md` || entry.startsWith(`${task}-`)),
    )
    .sort()[0];

  return name === undefined ? null : join(tasksDir, name);
}

/**
 * The suite one task added: the first suite its `files:` list declares that its own `base` commit does not
 * carry, and its first declared suite where its base carries every one, which is a fallback stated rather
 * than hidden. This is the resolution the censuses M067, M068 and M069 apply, kept here so the milestone's
 * plan is read once rather than by each suite that needs it.
 *
 * @param {string} root
 * @param {string} text the task file
 * @param {(suite: string, base: string) => boolean} carries
 * @returns {string | null}
 */
function suiteAddedByTask(root, text, carries) {
  const suites = declaredSuites(text);

  if (suites.length === 0) return null;

  const base =
    /^base:\s*([0-9a-f]{7,64})\s*$/im.exec(stripBom(text))?.[1] ?? '';

  if (base !== '') {
    for (const suite of suites) {
      if (!carries(suite, base)) return suite;
    }
  }

  return suites[0] ?? null;
}

/**
 * Whether the commit a task's `base:` names carries one path.
 *
 * @param {string} root
 * @param {string} suite
 * @param {string} base
 * @returns {boolean}
 */
function baseCarries(root, suite, base) {
  const read = spawnSync('git', ['cat-file', '-e', `${base}:${suite}`], {
    cwd: root,
    encoding: 'utf8',
  });

  return !read.error && read.status === 0;
}

/**
 * The mapping a milestone's plan states from each edge its intent declares to the suite that holds it.
 *
 * The project rule is explicit about where this lives: the edge-to-test mapping is the plan's
 * `## Held-out checks` table, and an intent carries no `Test` column. Two shapes are read rather than one
 * because the plans in this repository write both:
 *
 *   1. A plan whose `## Held-out checks` writes rows states the whole mapping in that table - one row per
 *      edge, naming the task that holds it and the suite that carries it - and that is the mapping. An
 *      edge the table does not name is `unmapped`, because a partial table would silently fall back to a
 *      suite a task's file list happened to put first.
 *   2. A plan may hold nothing out and say so - M065's and M070's do. Then every edge is proved by the
 *      suite of the task that owns it, and the mapping is the plan's `## Intent coverage` rows for the
 *      edge's criterion, in order, and the first suite the owning task's `files:` list declares that the
 *      task's `base` commit does not carry. An edge whose criterion resolves to no such row is `unmapped`
 *      for the same reason: the alternative is a citation nobody assigned.
 *
 * In both shapes the result is one row per edge of the intent's own five-column table, so a caller's count
 * is the plan's reading rather than a literal it remembers, and an edge that goes missing is named.
 *
 * `planSource` lets a caller read a scratch copy of the plan - a mutant deletes a row from the table in
 * memory rather than on disk - so the derivation can be proven to bite without editing a committed
 * document.
 *
 * @param {string} root the repository root
 * @param {string} milestone `M070`, `070` or `70`
 * @param {{ planSource?: string }} [options]
 * @returns {{
 *   milestone: string,
 *   milestoneToken: string,
 *   intentPath: string,
 *   planPath: string,
 *   planSource: string,
 *   edges: Array<{ edge: string, criterion: string, category: string, disposition: string, detail: string }>,
 *   coverage: Array<{ criterion: string, task: string, acceptance: string }>,
 *   heldOut: Map<string, { task: string, test: string }>,
 *   rows: Array<{ edge: string, criterion: string, task: string, suite: string }>,
 *   resolved: Map<string, { task: string, suite: string, suites: string[] }>,
 *   unmapped: string[],
 *   extra: string[],
 * }}
 */
export function planEdgeMapping(root, milestone, options = {}) {
  const at = resolve(String(root ?? ''));
  const intentPath = intentPathForMilestone(at, milestone);
  const planPath = join(dirname(intentPath), '..', 'plan', 'PLAN.md');
  const intentSource = stripBom(readFileSync(intentPath, 'utf8'));
  const planSource =
    typeof options.planSource === 'string'
      ? options.planSource
      : stripBom(readFileSync(planPath, 'utf8'));
  const milestoneToken = `M${String(
    /^M?(\d+)$/i.exec(String(milestone ?? '').trim())?.[1] ?? '',
  ).padStart(3, '0')}`;
  const edges = intentEdgeRows(intentSource);
  const coverage = planCoverageRows(planSource);
  const heldOut = planHeldOutRows(planSource);
  const heldOutWritten = heldOut.size;
  /** @type {Array<{ edge: string, criterion: string, task: string, suite: string }>} */
  const rows = [];
  /** @type {string[]} */
  const unmapped = [];
  /** @type {Map<string, { task: string, suite: string }>} */
  const byCriterion = new Map();

  const resolveCriterion = (criterion) => {
    const cached = byCriterion.get(criterion);

    if (cached !== undefined) return cached;

    for (const row of coverage.filter((one) => one.criterion === criterion)) {
      const file = taskFileAt(at, planPath, row.task);

      if (file === null) continue;

      const suite = suiteAddedByTask(
        at,
        stripBom(readFileSync(file, 'utf8')),
        (named, base) => baseCarries(at, named, base),
      );

      if (suite !== null) {
        const resolved = { task: row.task, suite };
        byCriterion.set(criterion, resolved);
        return resolved;
      }
    }

    return null;
  };

  for (const edge of edges) {
    if (heldOutWritten > 0) {
      const row = heldOut.get(edge.edge);

      if (row === undefined || row.test === '') {
        unmapped.push(edge.edge);
        continue;
      }

      rows.push({
        edge: edge.edge,
        criterion: edge.criterion,
        task: row.task,
        suite: row.test,
      });
      continue;
    }

    const resolved = resolveCriterion(edge.criterion);

    if (resolved === null) {
      unmapped.push(edge.edge);
      continue;
    }

    rows.push({
      edge: edge.edge,
      criterion: edge.criterion,
      task: resolved.task,
      suite: resolved.suite,
    });
  }

  /** @type {Map<string, { task: string, suite: string, suites: string[] }>} */
  const resolved = new Map();

  for (const row of rows) {
    const known = resolved.get(row.criterion);

    if (known === undefined) {
      resolved.set(row.criterion, {
        task: row.task,
        suite: row.suite,
        suites: [row.suite],
      });
      continue;
    }

    if (!known.suites.includes(row.suite)) known.suites.push(row.suite);
  }

  const declared = new Set(edges.map((edge) => edge.edge));
  const extra = [...heldOut.keys()]
    .filter((edge) => !declared.has(edge))
    .sort();

  return {
    milestone: milestoneToken,
    intentPath,
    planPath,
    planSource,
    edges,
    coverage,
    heldOut,
    rows,
    resolved,
    unmapped,
    extra,
  };
}
