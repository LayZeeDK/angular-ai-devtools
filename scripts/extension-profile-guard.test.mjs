/**
 * M074 T004 — SC3: prove the Playwright project's profile guard before any browser launches.
 *
 * The suite imports the pure guard module and the guarded launch helper directly. It injects a fake
 * launch that counts its calls and asserts the count stays at zero for every refusal: a profile
 * resolving inside the shared instance root `.browsers/` or an instance state directory, a
 * `Default/Preferences` recording an `account_info` entry or a completed sync setup, and an
 * unreadable `Preferences`. It asserts the account rule is `accountState` imported from
 * `.commandcode/skills/control-ai-browsers/scripts/control.mjs`, not a second copy, that a missing
 * `Preferences` is accepted and the injected launch is called once, that two throwaway creations
 * are distinct while an existing explicit path is refused, and that removal leaves nothing new
 * under the ignored `tmp/` root. Temporary fixtures live under the repository's ignored `tmp/` or
 * the OS temp directory and are removed in `finally`; no tracked file is written.
 */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmdirSync,
  rmSync,
  statSync,
  symlinkSync,
  unlinkSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { accountState } from '../.commandcode/skills/control-ai-browsers/scripts/control.mjs';
import {
  closeExtensionRun,
  extensionWorkerId,
  openExtensionContext,
  waitForServiceWorker,
} from '../apps/angular-ai-devtools-extension-e2e/src/extension-context.ts';
import {
  createThrowawayProfile,
  guardProfile,
  removeThrowawayProfile,
} from '../apps/angular-ai-devtools-extension-e2e/src/profile-guard.ts';

const SELF_PATH = fileURLToPath(import.meta.url);
const ROOT = resolve(dirname(SELF_PATH), '..');
const PROJECT_REL = 'apps/angular-ai-devtools-extension-e2e';
const PROJECT_DIR = join(ROOT, ...PROJECT_REL.split('/'));
const GUARD_REL = `${PROJECT_REL}/src/profile-guard.ts`;
const CONTEXT_REL = `${PROJECT_REL}/src/extension-context.ts`;
const SPEC_REL = `${PROJECT_REL}/src/extension.spec.ts`;
const EXTENSION_DIR = join(ROOT, 'extension');
const THROWAWAY_ROOT = join(ROOT, 'tmp', 'extension-playwright');
const CONTROL_REL =
  '.commandcode/skills/control-ai-browsers/scripts/control.mjs';

const SKIPPED_DIRECTORIES = new Set([
  'node_modules',
  '.git',
  'test-results',
  'playwright-report',
  'blob-report',
  '.playwright',
]);

/** @param {string} text @returns {string} */
function sha256(text) {
  return createHash('sha256').update(text).digest('hex');
}

/** @param {string} rel @returns {string} */
function readProjectFile(rel) {
  return readFileSync(join(ROOT, ...rel.split('/')), 'utf8');
}

/**
 * A counting fake launch: records every call so a refusal can be held to zero and a clean profile
 * to one.
 * @returns {{ calls: Array<{ profileDir: string, options: any }>, launch: (profileDir: string, options: any) => any }}
 */
function countingLaunch() {
  /** @type {Array<{ profileDir: string, options: any }>} */
  const calls = [];
  return {
    calls,
    launch(profileDir, options) {
      calls.push({ profileDir, options });
      return { close: async () => undefined };
    },
  };
}

/**
 * The message of the refusal a call throws, failing when nothing was thrown.
 * @param {() => unknown} fn
 * @returns {string}
 */
function refusalOf(fn) {
  /** @type {unknown} */
  let error = null;
  try {
    fn();
  } catch (caught) {
    error = caught;
  }
  assert.ok(
    error instanceof Error,
    'expected a refusal, but the call returned without throwing',
  );
  return error.message;
}

/** @returns {string} */
function tempProfileDir() {
  return mkdtempSync(join(tmpdir(), 'm074-profile-guard-'));
}

/** @param {string} profileDir @param {string} content */
function writePreferences(profileDir, content) {
  mkdirSync(join(profileDir, 'Default'), { recursive: true });
  writeFileSync(join(profileDir, 'Default', 'Preferences'), content, 'utf8');
}

/** @param {string} directory */
function removeFixtureDir(directory) {
  rmSync(directory, {
    recursive: true,
    force: true,
    maxRetries: 5,
    retryDelay: 100,
  });
}

/**
 * @param {string} directory
 * @returns {Array<{ rel: string, abs: string }>}
 */
function enumerateProjectFiles(directory) {
  if (!existsSync(directory) || !statSync(directory).isDirectory()) {
    throw new Error(`search space ${directory} is missing`);
  }
  /** @type {Array<{ rel: string, abs: string }>} */
  const found = [];
  /** @param {string} at @returns {void} */
  const walk = (at) => {
    for (const entry of readdirSync(at, { withFileTypes: true }).sort(
      (left, right) =>
        left.name < right.name ? -1 : left.name > right.name ? 1 : 0,
    )) {
      const abs = join(at, entry.name);
      if (entry.isDirectory()) {
        if (SKIPPED_DIRECTORIES.has(entry.name)) continue;
        walk(abs);
        continue;
      }
      if (entry.isFile()) {
        found.push({
          rel: `${PROJECT_REL}/${relative(PROJECT_DIR, abs).split(sep).join('/')}`,
          abs,
        });
      }
    }
  };
  walk(directory);
  if (found.length === 0) {
    throw new Error(`search space ${directory} yielded 0 files`);
  }
  return found;
}

/**
 * Direct-call violations across the project's spec files: a spec must launch through
 * `openExtensionContext` and never call the raw persistent-context launcher itself.
 * @param {Map<string, string>} sources
 * @returns {string[]}
 */
function specLaunchViolations(sources) {
  const specs = [...sources.keys()].filter((file) =>
    /\.(spec|test)\.(?:[cm]?[jt]s)$/.test(file),
  );
  if (specs.length === 0) {
    throw new Error(
      `the project carries 0 spec files under ${PROJECT_REL}; a scan over an empty search space is an error, never a pass`,
    );
  }
  /** @type {string[]} */
  const problems = [];
  const direct = /\blaunchPersistentContext\s*\(/g;
  for (const file of specs) {
    const text = sources.get(file) ?? '';
    for (const match of text.matchAll(direct)) {
      const line = text.slice(0, match.index ?? 0).split('\n').length;
      if (file !== CONTEXT_REL) {
        problems.push(
          `${file}:${String(line)} calls launchPersistentContext directly; every spec must launch through openExtensionContext instead`,
        );
      }
    }
    if (!/\bopenExtensionContext\s*\(/.test(text)) {
      problems.push(
        `${file} never calls openExtensionContext; every spec launches through the guarded helper`,
      );
    }
  }
  return problems;
}

/**
 * Reasons `profile-guard.ts` does not adopt `accountState` from `control.mjs` rather than copying
 * the account rule.
 * @param {string} source
 * @returns {string[]}
 */
function reuseProblems(source) {
  /** @type {string[]} */
  const problems = [];
  const importsAccountState =
    /import\s*\{[^}]*\baccountState\b[^}]*\}\s*from\s*['"][^'"]*\.commandcode\/skills\/control-ai-browsers\/scripts\/control\.mjs['"]/.test(
      source,
    );
  if (!importsAccountState) {
    problems.push(
      `profile-guard.ts does not import accountState from ${CONTROL_REL}`,
    );
  }
  if (/\b(?:function|const|let|var)\s+accountState\b/.test(source)) {
    problems.push('profile-guard.ts defines its own accountState');
  }
  if (/\baccount_info\b|\bhas_setup_completed\b/.test(source)) {
    problems.push(
      'profile-guard.ts names account_info or has_setup_completed instead of reading through accountState',
    );
  }
  if (!/\baccountState\s*\(/.test(source)) {
    problems.push('profile-guard.ts never calls accountState');
  }
  return problems;
}

// ---------------------------------------------------------------- refusals ----

test('a profile path inside .browsers/ is refused before launch, naming the path, the shared root and the remedy', () => {
  const profileDir = join(ROOT, '.browsers', 'chrome-stable-nano');
  const fake = countingLaunch();
  const message = refusalOf(() =>
    openExtensionContext({
      profileDir,
      extensionDir: EXTENSION_DIR,
      repoRoot: ROOT,
      launch: fake.launch,
    }),
  );

  assert.ok(
    message.includes(profileDir),
    `the refusal does not name the path handed: ${message}`,
  );
  assert.ok(
    message.includes('.browsers'),
    `the refusal does not name the shared root .browsers: ${message}`,
  );
  assert.ok(
    message.includes('shared instance root'),
    `the refusal does not state the shared-root reason: ${message}`,
  );
  assert.ok(
    message.includes('tmp'),
    `the refusal does not state the remedy under tmp/: ${message}`,
  );
  assert.equal(
    fake.calls.length,
    0,
    `the injected launch was called ${String(fake.calls.length)} time(s) for a refused profile`,
  );
});

test('a path handed through a parent traversal that resolves inside .browsers/ is refused, not only a literal prefix', () => {
  const profileDir = join(
    ROOT,
    'tmp',
    'extension-playwright',
    'x',
    '..',
    '..',
    '..',
    '.browsers',
    'chrome-stable-nano',
  );
  const fake = countingLaunch();
  const message = refusalOf(() =>
    openExtensionContext({
      profileDir,
      extensionDir: EXTENSION_DIR,
      repoRoot: ROOT,
      launch: fake.launch,
    }),
  );

  assert.ok(
    message.includes(profileDir),
    `the refusal does not name the path handed: ${message}`,
  );
  assert.ok(
    message.includes('.browsers'),
    `the refusal does not name the resolved .browsers root: ${message}`,
  );
  assert.ok(
    message.includes('resolves to'),
    `the refusal does not state the resolved path: ${message}`,
  );
  assert.ok(
    message.includes('shared instance root'),
    `the refusal does not state the shared-root reason: ${message}`,
  );
  assert.equal(
    fake.calls.length,
    0,
    'the launch was called for a traversed path',
  );
});

test('a profile path inside the shared instance state directory .commandcode/worktrees/tmp/control-ai-browsers is refused before launch', () => {
  const statePaths = [
    join(
      ROOT,
      '.commandcode',
      'worktrees',
      'tmp',
      'control-ai-browsers',
      'chrome-stable-nano',
    ),
    join(ROOT, 'tmp', 'control-ai-browsers', 'chrome-stable-nano'),
  ];

  for (const profileDir of statePaths) {
    const fake = countingLaunch();
    const message = refusalOf(() =>
      openExtensionContext({
        profileDir,
        extensionDir: EXTENSION_DIR,
        repoRoot: ROOT,
        launch: fake.launch,
      }),
    );

    assert.ok(
      message.includes(profileDir),
      `the refusal does not name the path handed: ${message}`,
    );
    assert.ok(
      message.includes('state directory'),
      `the refusal does not state the state-directory reason: ${message}`,
    );
    assert.ok(
      message.includes('tmp/control-ai-browsers') ||
        message.includes('control-ai-browsers'),
      `the refusal does not name the state directory: ${message}`,
    );
    assert.ok(
      message.includes('tmp'),
      `the refusal does not state the remedy under tmp/: ${message}`,
    );
    assert.equal(
      fake.calls.length,
      0,
      `the launch was called for state-directory profile ${profileDir}`,
    );
  }
});

test('a .browsers/ path outside this checkout is refused by its resolved segments, naming the shared root', () => {
  const profileDir = join(
    dirname(ROOT),
    'another-checkout',
    '.browsers',
    'chrome-stable-nano',
  );
  const message = refusalOf(() => guardProfile(profileDir, { repoRoot: ROOT }));

  assert.ok(
    message.includes(profileDir),
    `the refusal does not name the path handed: ${message}`,
  );
  assert.ok(
    message.includes('.browsers'),
    `the refusal does not name the shared root: ${message}`,
  );
  assert.ok(
    message.includes('tmp'),
    `the refusal does not state the remedy under tmp/: ${message}`,
  );
});

test('a profile whose Default/Preferences records an account_info entry is refused before launch, naming the path, account reading and remedy', () => {
  const profileDir = tempProfileDir();
  try {
    const prefs = JSON.stringify({
      account_info: [{ email: 'work@example.test' }],
    });
    writePreferences(profileDir, prefs);
    assert.equal(
      accountState(prefs).accounts,
      1,
      'the imported accountState does not read account_info the fixture records',
    );
    const fake = countingLaunch();
    const message = refusalOf(() =>
      openExtensionContext({
        profileDir,
        extensionDir: EXTENSION_DIR,
        repoRoot: ROOT,
        launch: fake.launch,
      }),
    );

    assert.ok(
      message.includes(profileDir),
      `the account refusal does not name the path: ${message}`,
    );
    assert.ok(
      message.includes('1 account entry'),
      `the account refusal does not state the account count: ${message}`,
    );
    assert.ok(
      message.includes('sync set up: false'),
      `the account refusal does not state the sync reading: ${message}`,
    );
    assert.ok(
      message.includes('signed-in account'),
      `the account refusal does not state the reason: ${message}`,
    );
    assert.ok(
      message.includes(`Delete ${profileDir} (stopped) and "up" again`),
      `the account refusal does not state the remedy: ${message}`,
    );
    assert.ok(
      message.includes('tmp'),
      `the account refusal does not name the throwaway remedy: ${message}`,
    );
    assert.equal(
      fake.calls.length,
      0,
      'the launch was called for an account-bearing profile',
    );
  } finally {
    removeFixtureDir(profileDir);
  }
});

test('a profile whose Default/Preferences records a completed sync setup is refused before launch', () => {
  const profileDir = tempProfileDir();
  try {
    const prefs = JSON.stringify({ sync: { has_setup_completed: true } });
    writePreferences(profileDir, prefs);
    assert.equal(
      accountState(prefs).syncSetup,
      true,
      'the imported accountState does not read sync.has_setup_completed the fixture records',
    );
    const fake = countingLaunch();
    const message = refusalOf(() =>
      openExtensionContext({
        profileDir,
        extensionDir: EXTENSION_DIR,
        repoRoot: ROOT,
        launch: fake.launch,
      }),
    );

    assert.ok(
      message.includes(profileDir),
      `the sync refusal does not name the path: ${message}`,
    );
    assert.ok(
      message.includes('sync set up: true'),
      `the sync refusal does not state the sync reading: ${message}`,
    );
    assert.ok(
      message.includes('0 account entries'),
      `the sync refusal does not state the account reading: ${message}`,
    );
    assert.ok(
      message.includes(`Delete ${profileDir} (stopped) and "up" again`),
      `the sync refusal does not state the remedy: ${message}`,
    );
    assert.equal(
      fake.calls.length,
      0,
      'the launch was called for a sync profile',
    );
  } finally {
    removeFixtureDir(profileDir);
  }
});

test('a profile whose Default/Preferences exists but cannot be parsed is refused as unreadable before launch', () => {
  const profileDir = tempProfileDir();
  try {
    writePreferences(profileDir, '{ this is not json');
    const fake = countingLaunch();
    const message = refusalOf(() =>
      openExtensionContext({
        profileDir,
        extensionDir: EXTENSION_DIR,
        repoRoot: ROOT,
        launch: fake.launch,
      }),
    );

    assert.ok(
      message.includes(profileDir),
      `the unreadable refusal does not name the path: ${message}`,
    );
    assert.ok(
      message.includes('could not be read'),
      `the unreadable refusal does not state the reason: ${message}`,
    );
    assert.ok(
      message.includes('account state is unknown'),
      `the unreadable refusal does not state the unknown state: ${message}`,
    );
    assert.ok(
      message.includes(`Delete ${profileDir} (stopped) and "up" again`),
      `the unreadable refusal does not state the remedy: ${message}`,
    );
    assert.equal(
      fake.calls.length,
      0,
      'the launch was called for an unreadable profile',
    );
  } finally {
    removeFixtureDir(profileDir);
  }
});

test('a missing Default/Preferences is accepted as clean and the injected launch is called once', () => {
  const profileDir = tempProfileDir();
  try {
    const fake = countingLaunch();
    const context = openExtensionContext({
      profileDir,
      extensionDir: EXTENSION_DIR,
      repoRoot: ROOT,
      launch: fake.launch,
    });

    assert.ok(context !== null, 'the clean launch returned no context');
    assert.equal(
      fake.calls.length,
      1,
      `the injected launch was called ${String(fake.calls.length)} time(s) instead of once`,
    );
    assert.equal(fake.calls[0]?.profileDir, profileDir);
    assert.deepEqual(fake.calls[0]?.options, {
      headless: false,
      args: [
        `--disable-extensions-except=${EXTENSION_DIR}`,
        `--load-extension=${EXTENSION_DIR}`,
      ],
    });
  } finally {
    removeFixtureDir(profileDir);
  }
});

// --------------------------------------------------------- account adoption ----

test('profile-guard.ts adopts accountState from control.mjs and carries no second copy of the account rule', () => {
  const source = readProjectFile(GUARD_REL);
  assert.deepEqual(
    reuseProblems(source),
    [],
    `profile-guard.ts does not reuse accountState: ${reuseProblems(source).join('; ')}`,
  );

  const mutant = source.replace(
    /import\s*\{[^}]*accountState[^}]*\}\s*from\s*'[^']*control\.mjs';/,
    'function accountState(text: string) { return { accounts: /account_info/.test(text) ? 1 : 0, syncSetup: /has_setup_completed/.test(text) }; }',
  );
  const problems = reuseProblems(mutant);
  assert.ok(
    problems.length > 0,
    'a copied accountState passed the reuse check, so the check is not biting',
  );
  assert.equal(
    readProjectFile(GUARD_REL),
    source,
    'the reuse check mutated the guard source on disk',
  );
});

// ----------------------------------------------------------- profile lifecycle ----

test('createThrowawayProfile makes two distinct fresh directories under the ignored tmp/ root (E10)', () => {
  /** @type {string[]} */
  const created = [];
  try {
    const first = createThrowawayProfile({ repoRoot: ROOT });
    created.push(first);
    const second = createThrowawayProfile({ repoRoot: ROOT });
    created.push(second);

    assert.notEqual(first, second, 'two runs shared one throwaway directory');
    for (const directory of created) {
      assert.ok(
        existsSync(directory),
        `the throwaway profile ${directory} was not created`,
      );
      assert.ok(
        directory.startsWith(`${THROWAWAY_ROOT}${sep}`),
        `the throwaway profile ${directory} is not under ${THROWAWAY_ROOT}`,
      );
    }
    const gitignore = readFileSync(join(ROOT, '.gitignore'), 'utf8');
    assert.ok(
      /^tmp\/$/m.test(gitignore),
      'the .gitignore no longer ignores the throwaway tmp/ root',
    );
  } finally {
    for (const directory of created) {
      if (existsSync(directory)) removeThrowawayProfile(directory);
    }
  }
});

test('removeThrowawayProfile removes the run profile and the empty throwaway root so nothing new remains under tmp/', () => {
  const tmpRoot = join(ROOT, 'tmp');
  const beforeEntries = existsSync(tmpRoot) ? readdirSync(tmpRoot).sort() : [];
  const beforeRoot = existsSync(THROWAWAY_ROOT);
  const profileDir = createThrowawayProfile({ repoRoot: ROOT });
  assert.ok(existsSync(profileDir), 'the throwaway profile was not created');

  removeThrowawayProfile(profileDir);

  assert.equal(
    existsSync(profileDir),
    false,
    `removeThrowawayProfile left ${profileDir} behind`,
  );
  if (!beforeRoot) {
    assert.equal(
      existsSync(THROWAWAY_ROOT),
      false,
      `the empty throwaway root ${THROWAWAY_ROOT} was left behind`,
    );
  }
  const afterEntries = existsSync(tmpRoot) ? readdirSync(tmpRoot).sort() : [];
  assert.deepEqual(
    afterEntries,
    beforeEntries,
    `the run left new entries under tmp/: ${afterEntries.join(', ')}`,
  );
});

test('createThrowawayProfile refuses an existing explicit path naming it, so a second run never reuses the first profile (E9)', () => {
  const first = createThrowawayProfile({ repoRoot: ROOT });
  try {
    const message = refusalOf(() =>
      createThrowawayProfile({ repoRoot: ROOT, explicitPath: first }),
    );
    assert.ok(
      message.includes(first),
      `the reuse refusal does not name the existing path: ${message}`,
    );
    assert.ok(
      message.includes('already exists'),
      `the reuse refusal does not state the reason: ${message}`,
    );
    assert.ok(
      message.includes('tmp'),
      `the reuse refusal does not state the remedy: ${message}`,
    );
  } finally {
    removeThrowawayProfile(first);
  }
});

test('createThrowawayProfile refuses an explicit shared path via the path guard (E8)', () => {
  const shared = join(ROOT, '.browsers', 'chrome-stable-nano');
  const message = refusalOf(() =>
    createThrowawayProfile({ repoRoot: ROOT, explicitPath: shared }),
  );

  assert.ok(
    message.includes('.browsers'),
    `the explicit shared-path refusal does not name .browsers: ${message}`,
  );
  assert.ok(
    message.includes('shared instance root'),
    `the explicit shared-path refusal does not state the shared root: ${message}`,
  );
  assert.ok(
    message.includes('tmp'),
    `the explicit shared-path refusal does not state the remedy: ${message}`,
  );
});

test('removeThrowawayProfile refuses a directory it neither created nor found under the throwaway root', () => {
  const outsider = tempProfileDir();
  try {
    const message = refusalOf(() => removeThrowawayProfile(outsider));

    assert.ok(
      message.includes(outsider),
      `the removal refusal does not name the path: ${message}`,
    );
    assert.ok(
      message.includes('neither'),
      `the removal refusal does not state why it refused: ${message}`,
    );
    assert.ok(
      existsSync(outsider),
      'removeThrowawayProfile deleted a directory it did not create',
    );
  } finally {
    removeFixtureDir(outsider);
  }
});

// --------------------------------------------------------- context helpers ----

test('extensionWorkerId reads the id from a background.js URL and refuses any other URL naming it', () => {
  const id = 'mgkfgkdgobahfcgkdlokpoehblpbkfok';
  assert.equal(extensionWorkerId(`chrome-extension://${id}/background.js`), id);

  const bad = 'chrome-extension://not-an-id/panel/index.html';
  const message = refusalOf(() => extensionWorkerId(bad));
  assert.ok(
    message.includes(bad),
    `the worker-id refusal does not name the URL: ${message}`,
  );
});

test('waitForServiceWorker returns an existing extension worker or waits with the deadline', async () => {
  const id = 'mgkfgkdgobahfcgkdlokpoehblpbkfok';
  const existingWorker = {
    url: () => `chrome-extension://${id}/background.js`,
  };
  let waited = 0;
  const returned = await waitForServiceWorker(
    {
      serviceWorkers: () => [existingWorker],
      waitForEvent: async () => {
        waited += 1;
        throw new Error(
          'waitForEvent must not be called for an existing worker',
        );
      },
    },
    1234,
  );
  assert.equal(returned, existingWorker);
  assert.equal(waited, 0, 'waitForEvent was called despite an existing worker');

  const waitedWorker = {
    url: () => `chrome-extension://${id}/background.js`,
  };
  /** @type {Array<{ event: string, options: { timeout: number } }>} */
  const waits = [];
  const second = await waitForServiceWorker(
    {
      serviceWorkers: () => [],
      waitForEvent: async (event, options) => {
        waits.push({ event, options });
        return waitedWorker;
      },
    },
    4321,
  );
  assert.equal(second, waitedWorker);
  assert.deepEqual(waits, [
    { event: 'serviceworker', options: { timeout: 4321 } },
  ]);

  await assert.rejects(
    () =>
      waitForServiceWorker(
        {
          serviceWorkers: () => [],
          waitForEvent: async () => waitedWorker,
        },
        0,
      ),
    /positive deadline/,
  );
});

test('closeExtensionRun closes the context and removes the throwaway profile even when close throws', async () => {
  const first = createThrowawayProfile({ repoRoot: ROOT });
  await closeExtensionRun({ close: async () => undefined }, first);
  assert.equal(
    existsSync(first),
    false,
    'closeExtensionRun left the profile after a clean close',
  );

  const second = createThrowawayProfile({ repoRoot: ROOT });
  await assert.rejects(
    closeExtensionRun(
      {
        close: async () => {
          throw new Error('close failed');
        },
      },
      second,
    ),
    /close failed/,
  );
  assert.equal(
    existsSync(second),
    false,
    'closeExtensionRun left the profile after a throwing close',
  );
});

// --------------------------------------------------------- project contract ----

test('every spec launches through openExtensionContext and none calls launchPersistentContext directly', () => {
  const files = enumerateProjectFiles(PROJECT_DIR);
  const sources = new Map(
    files.map(({ rel, abs }) => [rel, readFileSync(abs, 'utf8')]),
  );
  assert.ok(
    sources.has(SPEC_REL),
    `the project search space does not carry ${SPEC_REL}`,
  );
  assert.deepEqual(
    specLaunchViolations(sources),
    [],
    `the project carries a direct launch: ${specLaunchViolations(sources).join('; ')}`,
  );

  const spec = sources.get(SPEC_REL) ?? '';
  const mutant = new Map(sources);
  mutant.set(
    SPEC_REL,
    spec.replace(
      'context = await openExtensionContext({',
      'chromium.launchPersistentContext(profileDir, {});\n    context = await openExtensionContext({',
    ),
  );
  const problems = specLaunchViolations(mutant);
  assert.equal(
    problems.length,
    1,
    `the direct-launch mutant produced ${String(problems.length)} problem(s) instead of one`,
  );
  assert.ok(
    problems[0].includes(SPEC_REL),
    `the direct-launch mutant was not named by file: ${problems[0]}`,
  );
  assert.equal(
    readFileSync(join(ROOT, ...SPEC_REL.split('/')), 'utf8'),
    spec,
    'the spec scanner mutated the spec on disk',
  );
});

test('the Playwright spec creates its profile throwaway and asserts in teardown that it is gone', () => {
  const spec = readProjectFile(SPEC_REL);

  assert.ok(
    /\bcreateThrowawayProfile\s*\(\s*\{\s*repoRoot:\s*ROOT\s*\}\s*\)/.test(
      spec,
    ),
    'the spec does not create its profile with createThrowawayProfile({ repoRoot: ROOT })',
  );
  assert.ok(
    /\bopenExtensionContext\s*\(/.test(spec),
    'the spec does not launch through openExtensionContext',
  );
  assert.ok(
    /\bcloseExtensionRun\s*\(/.test(spec),
    'the spec does not tear down through closeExtensionRun',
  );
  assert.ok(
    /existsSync\(profileDir\)/.test(spec),
    'the spec teardown does not assert its profile directory is gone',
  );
  assert.ok(
    !/\bmkdtempSync\s*\(/.test(spec),
    'the spec still creates its own profile with mkdtempSync',
  );
});

// ---------------------------------------------- T005: the SC3 mutant, pinned ----

// T004's suite already pins the SC3 mutants the task names, and they are not restated here — every
// one of them drives its refusal through the counting fake launch and holds the count at 0:
//   - E8, `.browsers/chrome-stable-nano`            -> "a profile path inside .browsers/ is refused before launch, naming the path, the shared root and the remedy"
//   - E8, a path traversing into `.browsers/`      -> "a path handed through a parent traversal that resolves inside .browsers/ is refused, not only a literal prefix"
//   - E8, the shared state directory               -> "a profile path inside the shared instance state directory .commandcode/worktrees/tmp/control-ai-browsers is refused before launch"
//   - E8, a `.browsers/` path in another checkout  -> "a .browsers/ path outside this checkout is refused by its resolved segments, naming the shared root"
//   - the account, sync and unreadable Preferences -> "a profile whose Default/Preferences records an account_info entry ...", "... a completed sync setup ...", "... cannot be parsed is refused as unreadable ..."
//   - E9, a profile left by an earlier run         -> "createThrowawayProfile refuses an existing explicit path naming it, so a second run never reuses the first profile (E9)"
//   - E9/E10, a fresh profile created and removed  -> "removeThrowawayProfile removes the run profile and the empty throwaway root so nothing new remains under tmp/"
//   - E10, two created profiles differing          -> "createThrowawayProfile makes two distinct fresh directories under the ignored tmp/ root (E10)"
// The shape none of those reaches is a profile handed through a link into the shared root: the path
// itself carries no `.browsers` segment, so only the resolved target shows it is the shared instance.

test('SC3 mutant (E8): a profile handed through a junction into the shared instance root is refused by its resolved target before launch', (t) => {
  const sharedRoot = join(ROOT, '.commandcode', 'worktrees', '.browsers');
  // The junction resolves only into a directory that exists, and whether this checkout carries the
  // ignored shared instance root is a layout fact rather than part of the refusal: create the
  // missing chain when it is absent and record every directory this run made (deepest first), so
  // cleanup removes exactly those and a pre-existing shared instance root is never touched.
  const created = [];
  try {
    if (!existsSync(sharedRoot)) {
      let missing = sharedRoot;
      while (!existsSync(missing)) {
        created.push(missing);
        const parent = dirname(missing);
        if (parent === missing) break;
        missing = parent;
      }
      mkdirSync(sharedRoot, { recursive: true });
    }
    const holder = mkdtempSync(join(tmpdir(), 'm074-profile-junction-'));
    const link = join(holder, 'shared-profile-link');
    try {
      symlinkSync(sharedRoot, link, 'junction');
      const profileDir = join(link, 'chrome-stable-nano');
      assert.ok(
        !profileDir.includes(`${sep}.browsers${sep}`),
        `the handed path ${profileDir} must not carry a .browsers segment itself, so only the resolved target can refuse it`,
      );

      const fake = countingLaunch();
      const message = refusalOf(() =>
        openExtensionContext({
          profileDir,
          extensionDir: EXTENSION_DIR,
          repoRoot: ROOT,
          launch: fake.launch,
        }),
      );

      assert.ok(
        message.includes(JSON.stringify(profileDir)),
        `the junction refusal does not name the path handed ${profileDir}: ${message}`,
      );
      assert.ok(
        message.includes('resolves to'),
        `the junction refusal does not state the path it resolved to: ${message}`,
      );
      console.log(message);
      t.diagnostic(message);
      assert.ok(
        message.toLowerCase().includes('shared instance root'.toLowerCase()),
        `the junction refusal does not state the shared-root reason: ${message}`,
      );
      assert.ok(
        message.toLowerCase().includes(sharedRoot.toLowerCase()),
        `the junction refusal does not name the shared root ${sharedRoot}: ${message}`,
      );
      assert.ok(
        message.includes('tmp'),
        `the junction refusal does not state the remedy under tmp/: ${message}`,
      );
      assert.equal(
        fake.calls.length,
        0,
        `the injected launch was called ${String(fake.calls.length)} time(s) for a profile linked into the shared root`,
      );
    } finally {
      let linkRemoved = false;
      try {
        unlinkSync(link);
        linkRemoved = true;
      } catch {
        try {
          rmdirSync(link);
          linkRemoved = true;
        } catch {
          linkRemoved = !existsSync(link);
        }
      }
      // Only an emptied holder is removed: the shared instance root the junction pointed at is never
      // touched, and it is pinned as still there below.
      if (linkRemoved) removeFixtureDir(holder);
    }

    assert.ok(
      existsSync(sharedRoot),
      `the junction removal deleted the shared instance root ${sharedRoot} it pointed at`,
    );
  } finally {
    // Remove exactly the directories this run created, deepest first; a recorded directory that is
    // already gone or cannot be emptied is tolerated by the removal, and the assertion below
    // requires every recorded directory to be gone on every path, including a thrown assertion.
    for (const directory of created) removeFixtureDir(directory);
    for (const directory of created) {
      assert.ok(
        !existsSync(directory),
        `the junction mutant created ${directory} and its cleanup left it behind`,
      );
    }
  }
});
