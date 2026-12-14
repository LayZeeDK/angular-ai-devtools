/**
 * The confirm gate's source-level facts, and the pin's own mutant — SC1 / AC2 (M072 T002).
 *
 * `panel-confirm.service.spec.ts` drives both answers through the real CDK dialog, which is the only
 * way to see what the gate answers. Three things that spec cannot read cheaply are read here instead,
 * from the files themselves:
 *
 * 1. The dependency. `@angular/cdk` is the one package this milestone adds, at `~22.1.0`, in
 *    `package.json` and in `package-lock.json` — and the whole dependency set is pinned, so a second
 *    control library (`@angular/material`, a design system beside the panel's own) cannot enter
 *    quietly behind it. The lock's own root manifest is checked with the manifest, because the two
 *    disagreeing is how a range gets floated.
 * 2. The styling. The `build-extension` target's `styles` list carries the CDK's
 *    `overlay-prebuilt.css` ahead of the panel's token sheet, so a dialog rendered inside the panel is
 *    styled rather than transparent; the sheet is in the build and not imported by a component, which
 *    is what lets `apps/angular-ai-devtools/src/styles.css` — the sheet
 *    `research/raw/m069-token-baseline.json` records — stay byte-identical.
 * 3. The mount. `app.html` mounts `app-panel-shell` exactly once and `app.ts` imports it exactly
 *    once, so the gate is reached through the one component while no route is added: the panel gains
 *    its control on every route it already answers (`scripts/panel-routes.test.mjs` and
 *    `apps/angular-ai-devtools/src/app/app.spec.ts` are the suites that would see a route move).
 *
 * Then the mapping, and the mutant that proves the mapping pin bites. AC2 says `confirm(request)`
 * resolves `true` on the accept answer and `false` on the dismiss answer and carries no timer, no
 * default and no path that settles without an answer. A regex list of forbidden words would pass on a
 * service that answered one constant for both branches, so the pin reads the one `return` expression
 * the service carries and requires it to be the dialog's own close value compared against `true` —
 * which is also the positive test that turns the CDK's dismissal close value (`undefined`) into
 * `false`. Two mutants rewrite that expression to a constant, in memory, never on disk: each must
 * redden the same pin, by name, naming the branch it collapsed.
 *
 * Nothing is written here: every mutant is an in-memory copy of the source read from the tree, and the
 * last assertion of the mutant test re-reads the file to prove it.
 */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const SELF_PATH = fileURLToPath(import.meta.url);

/** The repository root, resolved from this file — never a host-absolute path. */
const REPO_ROOT = resolve(dirname(SELF_PATH), '..');

/** The one package this milestone adds, and the range it is pinned to. */
export const CDK_NAME = '@angular/cdk';
export const CDK_RANGE = '~22.1.0';

/** The control library this milestone must not add, and why it is named here: it is the second design
 * system the intent's C3 refuses, so it is refused by name rather than by hoping nobody adds it. */
export const REFUSED_LIBRARY = '@angular/material';

/** The dependencies the panel declares at this head: the workspace's Angular set, `rxjs` and `tslib`,
 * and `@angular/cdk` as the only addition. Pinned as a set, so a package that arrives without a
 * declared budget move reddens here. */
export const DECLARED_DEPENDENCIES = [
  '@angular/cdk',
  '@angular/common',
  '@angular/compiler',
  '@angular/core',
  '@angular/forms',
  '@angular/platform-browser',
  '@angular/router',
  'rxjs',
  'tslib',
];

/** The CDK's overlay stylesheet, and the panel's token sheet it must precede in the build's list. */
export const CDK_SHEET = 'node_modules/@angular/cdk/overlay-prebuilt.css';
export const TOKEN_SHEET = 'apps/angular-ai-devtools/src/styles.css';

/** The files the mount and the mapping are read from. */
export const PACKAGE_JSON = 'package.json';
export const PACKAGE_LOCK = 'package-lock.json';
export const PANEL_PROJECT = 'apps/angular-ai-devtools/project.json';
export const APP_HTML = 'apps/angular-ai-devtools/src/app/app.html';
export const APP_TS = 'apps/angular-ai-devtools/src/app/app.ts';
export const CONFIRM_SERVICE =
  'apps/angular-ai-devtools/src/app/panel-confirm.service.ts';
export const CONFIRM_DIALOG =
  'apps/angular-ai-devtools/src/app/panel-confirm-dialog.component.ts';
export const PANEL_SHELL =
  'apps/angular-ai-devtools/src/app/panel-shell.component.ts';

/** The mapping the service must carry, verbatim but for whitespace: the dialog's own close value,
 * compared against the accept answer. `undefined` — what CDK's Escape and backdrop close with — is not
 * `true`, which is what makes a dismissal `false` without a second branch. */
export const MAPPING_EXPRESSION = 'result === true';

/** One file from the tree, as text. */
export function readText(relativePath) {
  return readFileSync(join(REPO_ROOT, relativePath), 'utf8');
}

/** One file from the tree, parsed as JSON. */
export function readJson(relativePath) {
  return JSON.parse(readText(relativePath).replace(/^\uFEFF/, ''));
}

/** How many times `needle` occurs in `haystack`. */
function occurrences(haystack, needle) {
  return haystack.split(needle).length - 1;
}

/**
 * Whether a locked version satisfies a `~major.minor.patch` range: a tilde on a full version allows
 * patch releases of that minor and nothing else (npm treats `~1.2.3` as `>=1.2.3 <1.3.0`).
 */
export function rangeAllows(version, range) {
  const match = /^~(\d+)\.(\d+)\.\d+$/.exec(range);
  if (match === null) return false;
  return new RegExp(`^${match[1]}\\.${match[2]}\\.\\d+`).test(version);
}

// ---------------------------------------------------------------------------
// 1. The dependency: one package, one range, in both manifests
// ---------------------------------------------------------------------------

/**
 * The dependency pin: `@angular/cdk` at `~22.1.0` is the only package this milestone adds, both
 * manifests state it, and no control library rides along. Callable with doctored manifests, so the
 * assertions redden by name when a manifest moves.
 */
export function assertOnlyCdkIsAdded(manifest, lock) {
  const dependencies = manifest.dependencies;
  assert.ok(
    dependencies !== null && typeof dependencies === 'object',
    'package.json must carry a dependencies block; the CDK is a runtime dependency of the panel, not a dev one',
  );
  assert.equal(
    dependencies[CDK_NAME],
    CDK_RANGE,
    `package.json must declare ${CDK_NAME} at ${CDK_RANGE}, the minor this workspace already pins; it declares ${JSON.stringify(dependencies[CDK_NAME])}`,
  );
  assert.equal(
    dependencies[REFUSED_LIBRARY],
    undefined,
    `package.json must not declare ${REFUSED_LIBRARY}: a control library is a second design system beside the panel's own, and this milestone's C3 admits the CDK and nothing else`,
  );
  assert.equal(
    manifest.devDependencies?.[REFUSED_LIBRARY],
    undefined,
    `package.json must not declare ${REFUSED_LIBRARY} in devDependencies either`,
  );
  assert.deepEqual(
    Object.keys(dependencies).sort(),
    [...DECLARED_DEPENDENCIES].sort(),
    `package.json's dependencies must be exactly the set this head declares, with ${CDK_NAME} as the only addition; it declares ${JSON.stringify(Object.keys(dependencies).sort())}`,
  );

  const root = lock.packages?.[''];
  assert.ok(
    root !== undefined,
    'package-lock.json must carry the root manifest under packages[""]',
  );
  assert.equal(
    root.dependencies?.[CDK_NAME],
    CDK_RANGE,
    `package-lock.json's root manifest must declare ${CDK_NAME} at ${CDK_RANGE}, the same range as package.json; a lock that floats the range is how a version arrives that no manifest names`,
  );
  assert.equal(
    root.dependencies?.[REFUSED_LIBRARY],
    undefined,
    `package-lock.json's root manifest must not declare ${REFUSED_LIBRARY}`,
  );

  const locked = lock.packages?.[`node_modules/${CDK_NAME}`];
  assert.ok(
    locked !== undefined,
    `package-lock.json must lock a node_modules/${CDK_NAME} entry; a manifest that names a package the lock does not resolve is an install nobody ran`,
  );
  assert.ok(
    rangeAllows(locked.version, CDK_RANGE),
    `the locked ${CDK_NAME} version ${JSON.stringify(locked.version)} is outside ${CDK_RANGE}: the addition is pinned to the minor this workspace already installs`,
  );
  assert.equal(
    lock.packages?.[`node_modules/${REFUSED_LIBRARY}`],
    undefined,
    `package-lock.json must lock no ${REFUSED_LIBRARY} entry; a transitive control library is still a second design system`,
  );
}

// ---------------------------------------------------------------------------
// 2. The styling: the overlay sheet in the build's list, ahead of the token sheet
// ---------------------------------------------------------------------------

/** One `styles` entry as a path string: the two forms `project.json` may carry. */
function stylePath(entry) {
  if (typeof entry === 'string') return entry;
  if (entry !== null && typeof entry === 'object') {
    return entry.input ?? entry.bundleName ?? '';
  }
  return '';
}

/**
 * The styling pin: the `build-extension` target carries the CDK overlay sheet in its `styles` list,
 * ahead of the token sheet, so the dialog the panel opens is styled by the build rather than by a
 * component-level import — and `styles.css`, the sheet the token baseline records, is untouched.
 */
export function assertOverlaySheetIsBuilt(project) {
  const target = project.targets?.['build-extension'];
  assert.ok(
    target !== undefined,
    'project.json must keep a build-extension target; the panel ships through it',
  );
  const styles = target.options?.styles;
  assert.ok(
    Array.isArray(styles),
    'build-extension must carry a styles list; that list is what carries an external sheet into the panel',
  );
  const paths = styles.map(stylePath);
  const sheet = paths.indexOf(CDK_SHEET);
  const token = paths.indexOf(TOKEN_SHEET);
  assert.ok(
    sheet > -1,
    `build-extension's styles must carry ${CDK_SHEET}; it carries ${JSON.stringify(paths)}, and a dialog whose overlay sheet is in neither the build nor the token sheet renders transparent`,
  );
  assert.ok(
    token > -1,
    `build-extension's styles must keep ${TOKEN_SHEET}; it carries ${JSON.stringify(paths)}`,
  );
  assert.ok(
    sheet < token,
    `${CDK_SHEET} must precede ${TOKEN_SHEET} in build-extension's styles, so the panel's tokens override the CDK's defaults rather than the reverse; the list is ${JSON.stringify(paths)}`,
  );
}

// ---------------------------------------------------------------------------
// 3. The mount: the shell is the one component the routes reach the gate through
// ---------------------------------------------------------------------------

/**
 * The mount pin: `app.html` renders `app-panel-shell` exactly once and `app.ts` imports it exactly
 * once and lists it in the component's `imports`, so the panel gains the confirm control on every
 * route it already answers without a route being added.
 */
export function assertShellIsTheOneMount(html, appSource) {
  assert.equal(
    occurrences(html, '<app-panel-shell'),
    1,
    `app.html must mount <app-panel-shell> exactly once; it mounts it ${occurrences(html, '<app-panel-shell')} time(s), and a second mount is a second gate beside the first`,
  );

  const imported = [
    ...appSource.matchAll(
      /import\s*\{[^}]*\bPanelShellComponent\b[^}]*\}\s*from\s*'\.\/panel-shell\.component'/g,
    ),
  ];
  assert.equal(
    imported.length,
    1,
    `app.ts must import PanelShellComponent exactly once from './panel-shell.component'; it imports it ${imported.length} time(s)`,
  );

  const componentImports = /imports\s*:\s*\[([^\]]*)\]/.exec(appSource);
  assert.ok(
    componentImports !== null,
    'app.ts must declare the standalone component imports it renders',
  );
  assert.match(
    componentImports[1],
    /\bPanelShellComponent\b/,
    `app.ts must list PanelShellComponent in its imports, or the mount in app.html renders nothing; its imports are ${JSON.stringify(componentImports[1].trim())}`,
  );
}

// ---------------------------------------------------------------------------
// 4. The mapping: both branches from the dialog's own close value, no timer, no default
// ---------------------------------------------------------------------------

/** The words that would settle the gate without an answer from the dialog. */
export const SETTLES_WITHOUT_AN_ANSWER = [
  'setTimeout',
  'setInterval',
  'Promise.race',
  'delay(',
  'timer(',
  'Date.now',
];

/** Every `return <expression>;` in a source file, whitespace collapsed, in order. */
export function returnedExpressions(source) {
  return [...source.matchAll(/return\s+([^;\n]+);/g)].map((match) =>
    match[1].replace(/\s+/g, ' ').trim(),
  );
}

/**
 * The branch a non-mapping expression collapses, by the answer it gives: the constant `true` answers a
 * dismissal with the accept answer, the constant `false` answers an accept with the dismissal, and
 * anything else — `result !== false`, `!!result`, a bare `result` — is a second mapping nobody declared.
 */
export function collapsedBranch(expression) {
  if (expression === 'true') return 'dismiss';
  if (expression === 'false') return 'accept';
  return 'both';
}

/**
 * The mapping pin. The service awaits the dialog's own close value, closes nothing itself, carries
 * nothing that settles an answer by itself, and returns that close value compared against `true` —
 * once, because a second `return` is a second answer. Callable with doctored source, which is how the
 * mutant proves it bites.
 */
export function assertConfirmMapping(source, label = CONFIRM_SERVICE) {
  assert.match(
    source,
    /await\s+firstValueFrom\(\s*ref\.closed\s*\)/,
    `${label} must await the dialog's own close (firstValueFrom(ref.closed)); without it the gate answers on a schedule of its own rather than on the answer the person gave`,
  );
  assert.equal(
    occurrences(source, '.close('),
    0,
    `${label} must not close the dialog it opened: an answer the service writes is a default, and the dismissal must arrive from the dialog's own close path`,
  );
  assert.equal(
    occurrences(source, 'disableClose'),
    0,
    `${label} must not disable the dialog's close: disableClose turns Escape into no answer at all, which is the hang E2 forbids`,
  );
  for (const settles of SETTLES_WITHOUT_AN_ANSWER) {
    assert.equal(
      occurrences(source, settles),
      0,
      `${label} carries ${settles}; a gate that settles without an answer is a constant with a delay, and the caller cannot tell a dismissal from a decision not taken`,
    );
  }

  const returned = returnedExpressions(source);
  assert.equal(
    returned.length,
    1,
    `${label} must carry exactly one mapping, from the dialog's close value to the caller's answer; it returns ${JSON.stringify(returned)}`,
  );
  const [expression] = returned;
  if (expression !== MAPPING_EXPRESSION) {
    const lost = collapsedBranch(expression);
    assert.fail(
      `${label} must answer both branches from the dialog's own close value, written \`return ${MAPPING_EXPRESSION};\`: the accept branch resolves true and the dismiss branch resolves false, and CDK closes a dismissed dialog with \`undefined\`, which is not \`true\`. It returns ${JSON.stringify(expression)} instead, which collapses the ${lost} branch — one answer for both branches is a constant, not a gate.`,
    );
  }
}

/**
 * The dialog's own two answers: the close control closes `false`, the accept answer closes `true`, and
 * the dialog handles no keyboard of its own — Escape is CDK's dismissal and arrives at the same close
 * value the other two exits produce.
 */
export function assertDialogAnswersBothWays(source, label = CONFIRM_DIALOG) {
  assert.equal(
    occurrences(source, '.close(true)'),
    1,
    `${label} must close the dialog with true on the accept answer; it closes with true ${occurrences(source, '.close(true)')} time(s)`,
  );
  assert.equal(
    occurrences(source, '.close(false)'),
    1,
    `${label} must close the dialog with false on the dismiss answer; it closes with false ${occurrences(source, '.close(false)')} time(s)`,
  );
  assert.equal(
    occurrences(source, 'keydown') + occurrences(source, 'addEventListener'),
    0,
    `${label} must handle no keyboard of its own: Escape is the CDK dialog's dismissal and reaches the same close value the backdrop and the close control do, so the dismissal is one answer and not three`,
  );
}

// ---------------------------------------------------------------------------
// The tests
// ---------------------------------------------------------------------------

test('the CDK is the only package this milestone adds, at ~22.1.0, in package.json and package-lock.json', () => {
  assertOnlyCdkIsAdded(readJson(PACKAGE_JSON), readJson(PACKAGE_LOCK));
  console.log(
    `panel-confirm-gate: ${CDK_NAME} at ${CDK_RANGE} is the only added dependency, declared in package.json and locked in package-lock.json`,
  );
});

test('the CDK overlay sheet joins the panel build ahead of the token sheet', () => {
  assertOverlaySheetIsBuilt(readJson(PANEL_PROJECT));
  console.log(
    `panel-confirm-gate: ${CDK_SHEET} is the first entry of build-extension's styles, ahead of ${TOKEN_SHEET}`,
  );
});

test('the shell is the panel’s one mount, and the confirm control is reached through it', () => {
  assertShellIsTheOneMount(readText(APP_HTML), readText(APP_TS));
  // The shell is the component the routes reach the services through: it holds the confirm control
  // and calls the one entry point the interface contract names.
  const shell = readText(PANEL_SHELL);
  assert.match(
    shell,
    /selector:\s*'app-panel-shell'/,
    'panel-shell.component.ts must declare the app-panel-shell selector app.html mounts',
  );
  assert.match(
    shell,
    /await\s+this\.confirm\.confirm\(/,
    'panel-shell.component.ts must reach the gate through PanelConfirmService.confirm(request), the one entry point the interface contract names',
  );
  console.log(
    'panel-confirm-gate: app.html mounts <app-panel-shell> once, app.ts imports it once, and the shell awaits the gate',
  );
});

test('the service answers both branches from the dialog’s own close value, with no timer and no default', () => {
  const service = readText(CONFIRM_SERVICE);
  assertConfirmMapping(service);
  assertDialogAnswersBothWays(readText(CONFIRM_DIALOG));
  console.log(
    `panel-confirm-gate: ${CONFIRM_SERVICE} maps the dialog's close value with \`return ${MAPPING_EXPRESSION};\`, and the dialog closes true on accept and false on dismiss`,
  );
});

test('a mapping collapsed to one constant reddens naming the branch it collapsed', () => {
  const service = readText(CONFIRM_SERVICE);

  // Green first, on the mapping as it sits on disk.
  assertConfirmMapping(service);

  const anchor = `return ${MAPPING_EXPRESSION};`;
  assert.equal(
    occurrences(service, anchor),
    1,
    `the mutant's anchor \`${anchor}\` must occur exactly once in ${CONFIRM_SERVICE}, so a rewritten mapping reddens here instead of mutating nothing`,
  );

  for (const [constant, lost] of [
    ['true', 'dismiss'],
    ['false', 'accept'],
  ]) {
    const mutated = service.replace(anchor, `return ${constant};`);
    assert.notEqual(
      mutated,
      service,
      `the ${lost} mutant must change the source it is applied to`,
    );
    assert.equal(
      occurrences(mutated, '.close('),
      0,
      'the mutant keeps every other fact intact: only the mapping moves',
    );
    assert.throws(
      () =>
        assertConfirmMapping(
          mutated,
          `the mutated service (return ${constant};)`,
        ),
      (error) =>
        error instanceof assert.AssertionError &&
        String(error.message).includes(`collapses the ${lost} branch`),
      `a mapping that returns the constant ${constant} must redden the pin naming the ${lost} branch it collapsed; a pin that passed this one would pass a service that answers one constant for both branches`,
    );
  }

  // The mutants were applied to copies in memory: the file on disk is byte-identical.
  assert.equal(
    readText(CONFIRM_SERVICE),
    service,
    'the mutant test must never write to the tree; the mapping on disk is unchanged',
  );

  console.log(
    'panel-confirm-gate: a mapping collapsed to `return true;` reddens naming the dismiss branch and `return false;` naming the accept branch',
  );
});
