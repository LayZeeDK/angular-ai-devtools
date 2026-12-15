/**
 * M074 T002 — SC1: the proof run's assertion catalogue, exercised without a browser.
 *
 * `apps/angular-ai-devtools-extension-e2e/src/extension-assertions.ts` is pure — no Playwright import,
 * no page, no launch — so this suite imports it directly and pins the parts the proof run rests on:
 *
 *   the catalogue      `REQUIRED_ASSERTION_IDS` is the contract's eight ids, frozen, non-empty and
 *                      distinct, and every id names the evidence fields its assertion must measure.
 *   the checker        a complete synthetic report is accepted, and each incomplete, failed,
 *                      duplicated, evidence-less or unknown shape is refused with a message naming
 *                      the id — so dropping any one assertion from the real report reddens naming
 *                      the assertion it dropped.
 *   the refusals       the service-worker assertion refuses a URL that is not
 *                      `chrome-extension://<id>/background.js`, the manifest assertion refuses a
 *                      status or version that is not the declared one, the bundle assertion reddens
 *                      naming the URL it could not fetch (E1), the baseHref assertions redden on a
 *                      `file://` load naming the resolved URL and the base it came from (E3), and
 *                      the relay assertions redden naming the refusal when the request is pointed
 *                      at an extension page (E2).
 *   the proof spec     read from disk: it names every required id, calls the completeness checker,
 *                      launches through `openExtensionContext` and never through the raw launcher,
 *                      attaches DEVTOOLS_PANEL_LIMIT as an annotation, carries no pinned extension id
 *                      and no fixed sleep, and the catalogue carries no Playwright import.
 *
 * Nothing here opens a page, starts a browser or writes a file.
 */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import {
  assertAllAssertionsPresent,
  assertBaseHrefDocumentBase,
  assertBaseHrefResolvedMain,
  assertExtensionLoadManifest,
  assertExtensionLoadServiceWorker,
  assertPanelBundleEntryNamedAssets,
  assertRelayAngularDetectedReemitted,
  assertRelayNoRelayRefusal,
  assertRelayStateRequestOk,
  EXPECTED_MANIFEST_VERSION,
  EXPECTED_NG_VERSION,
  REQUIRED_ASSERTION_IDS,
  REQUIRED_EVIDENCE_FIELDS,
  WORKER_URL_PATTERN,
} from '../apps/angular-ai-devtools-extension-e2e/src/extension-assertions.ts';

const SELF_PATH = fileURLToPath(import.meta.url);
const ROOT = resolve(dirname(SELF_PATH), '..');
const PROJECT_REL = 'apps/angular-ai-devtools-extension-e2e';
const CATALOGUE_REL = `${PROJECT_REL}/src/extension-assertions.ts`;
const SPEC_REL = `${PROJECT_REL}/src/extension-proof.spec.ts`;

/** A synthetic extension id: this suite states what the run measures, and never the run's id (E4). */
const ID = 'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa';
const PANEL_BASE = `chrome-extension://${ID}/panel/`;

/** @param {string} rel @returns {string} */
function readProjectFile(rel) {
  return readFileSync(join(ROOT, ...rel.split('/')), 'utf8');
}

/**
 * The message a refusal throws, failing when the call returned instead.
 * @param {() => unknown} fn
 * @param {string} what
 * @returns {string}
 */
function refusalOf(fn, what) {
  /** @type {unknown} */
  let error = null;
  try {
    fn();
  } catch (caught) {
    error = caught;
  }
  assert.ok(
    error instanceof Error,
    `${what} returned without throwing, so the shape is not refused`,
  );
  return error.message;
}

/**
 * A complete, passing synthetic report of the eight required ids, built by running the eight
 * assertion functions over observations shaped the way the proof run observes them.
 * @returns {Array<Record<string, any>>}
 */
function completeReport() {
  return [
    assertExtensionLoadServiceWorker({
      serviceWorkerUrl: `chrome-extension://${ID}/background.js`,
      extensionIdFromUrl: ID,
    }),
    assertExtensionLoadManifest(
      {
        manifestUrl: `chrome-extension://${ID}/manifest.json`,
        status: 200,
        version: EXPECTED_MANIFEST_VERSION,
      },
      {
        expectedUrl: `chrome-extension://${ID}/manifest.json`,
        declaredVersion: EXPECTED_MANIFEST_VERSION,
      },
    ),
    assertPanelBundleEntryNamedAssets({
      entryName: 'extension/panel/index.html',
      panelBase: PANEL_BASE,
      named: [
        { kind: 'stylesheet', name: 'styles.css' },
        { kind: 'modulepreload', name: 'chunk-a.js' },
        { kind: 'script', name: 'main.js' },
      ],
      fetched: [
        {
          kind: 'stylesheet',
          name: 'styles.css',
          url: `${PANEL_BASE}styles.css`,
          status: 200,
          decodedBytes: 7246,
          error: null,
        },
        {
          kind: 'modulepreload',
          name: 'chunk-a.js',
          url: `${PANEL_BASE}chunk-a.js`,
          status: 200,
          decodedBytes: 464,
          error: null,
        },
        {
          kind: 'script',
          name: 'main.js',
          url: `${PANEL_BASE}main.js`,
          status: 200,
          decodedBytes: 160694,
          error: null,
        },
      ],
    }),
    assertBaseHrefDocumentBase({
      baseURI: PANEL_BASE,
      expectedBase: PANEL_BASE,
    }),
    assertBaseHrefResolvedMain({
      baseURI: PANEL_BASE,
      resolvedUrl: `${PANEL_BASE}main.js`,
      expectedUrl: `${PANEL_BASE}main.js`,
      status: 200,
      decodedBytes: 160694,
      error: null,
    }),
    assertRelayStateRequestOk({
      tabId: 7,
      tabUrl: 'http://127.0.0.1:41234/',
      reply: { ok: true },
    }),
    assertRelayAngularDetectedReemitted({
      tabId: 7,
      message: {
        type: 'angular-detected',
        version: EXPECTED_NG_VERSION,
        tabId: 7,
      },
    }),
    assertRelayNoRelayRefusal({
      tabId: 3,
      tabUrl: `${PANEL_BASE}index.html`,
      reply: {
        ok: false,
        reason: 'angular-ai:state-request: no relay answered for tab 3',
      },
      angularDetectedMessages: 0,
    }),
  ];
}

/** A deep copy, so a mutant is planted on a copy and never on the report it came from. */
function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

// -------------------------------------------------------------- the catalogue ----

test('REQUIRED_ASSERTION_IDS is the contract’s eight ids, frozen, non-empty and distinct', () => {
  assert.deepEqual(
    [...REQUIRED_ASSERTION_IDS],
    [
      'extension-load:service-worker',
      'extension-load:manifest',
      'panel-bundle:entry-named-assets',
      'baseHref:document-base',
      'baseHref:resolved-main',
      'relay:state-request-ok',
      'relay:angular-detected-reemitted',
      'relay:no-relay-refusal',
    ],
    `the required assertion ids are the eight the Interface contract names, and the catalogue states ${JSON.stringify(REQUIRED_ASSERTION_IDS)}`,
  );
  assert.ok(REQUIRED_ASSERTION_IDS.length > 0, 'the id list is empty');
  assert.equal(
    new Set(REQUIRED_ASSERTION_IDS).size,
    REQUIRED_ASSERTION_IDS.length,
    `the id list carries a duplicate: ${JSON.stringify(REQUIRED_ASSERTION_IDS)}`,
  );
  assert.equal(
    Object.isFrozen(REQUIRED_ASSERTION_IDS),
    true,
    'REQUIRED_ASSERTION_IDS is not frozen, so a consumer could drop an id',
  );
  console.log(
    `assertion ids: ${String(REQUIRED_ASSERTION_IDS.length)} -> ${REQUIRED_ASSERTION_IDS.join(', ')}`,
  );
});

test('every required id names the evidence fields its assertion must measure', () => {
  assert.deepEqual(
    Object.keys(REQUIRED_EVIDENCE_FIELDS).sort(),
    [...REQUIRED_ASSERTION_IDS].sort(),
    'the evidence field map does not name exactly the required ids',
  );
  for (const id of REQUIRED_ASSERTION_IDS) {
    const fields = REQUIRED_EVIDENCE_FIELDS[id];
    assert.ok(
      Array.isArray(fields) && fields.length > 0,
      `the id ${id} names no evidence field, so a passing result for it would prove nothing`,
    );
    for (const field of fields) {
      assert.equal(
        typeof field,
        'string',
        `the id ${id} names the non-string evidence field ${JSON.stringify(field)}`,
      );
      assert.ok(
        field.trim() !== '',
        `the id ${id} names an empty evidence field`,
      );
    }
  }
});

test('a complete synthetic report passes every assertion and is accepted by assertAllAssertionsPresent', () => {
  const report = completeReport();
  assert.equal(report.length, REQUIRED_ASSERTION_IDS.length);
  for (const result of report) {
    assert.equal(
      result.ok,
      true,
      `the complete report’s ${result.id} did not pass: ${result.failure}`,
    );
    assert.equal(result.failure, null);
    assert.ok(
      REQUIRED_ASSERTION_IDS.includes(result.id),
      `the complete report carries the unknown id ${result.id}`,
    );
  }
  assert.deepEqual(
    report.map((result) => result.id).sort(),
    [...REQUIRED_ASSERTION_IDS].sort(),
    'the complete report does not carry every required id exactly once',
  );
  assert.doesNotThrow(
    () => assertAllAssertionsPresent(report),
    'a complete report of all eight ids was refused',
  );
  const reading = report
    .map(
      (result) => `${result.id} [${Object.keys(result.evidence).join(', ')}]`,
    )
    .join('; ');
  console.log(`complete report accepted: ${reading}`);
});

// ---------------------------------------------------------------- the checker ----

test('each required id dropped from the report is refused naming the id dropped', () => {
  const complete = completeReport();
  for (const dropped of REQUIRED_ASSERTION_IDS) {
    const mutant = clone(complete).filter((result) => result.id !== dropped);
    const message = refusalOf(
      () => assertAllAssertionsPresent(mutant),
      `the report with ${dropped} dropped`,
    );
    assert.ok(
      message.includes(`missing assertion ${dropped}`),
      `the refusal does not name the dropped assertion ${dropped}: ${message}`,
    );
    assert.equal(
      message.includes('missing assertion'),
      true,
      `the refusal does not state that an assertion is missing: ${message}`,
    );
  }
  console.log(
    `drop-each mutant: ${String(REQUIRED_ASSERTION_IDS.length)} reports, each naming the id it dropped`,
  );
});

test('each required id reported as failed is refused naming the id and the failure', () => {
  const complete = completeReport();
  for (const failed of REQUIRED_ASSERTION_IDS) {
    const mutant = clone(complete);
    const row = mutant.find((result) => result.id === failed);
    row.ok = false;
    row.failure = `planted failure for ${failed}`;
    const message = refusalOf(
      () => assertAllAssertionsPresent(mutant),
      `the report with ${failed} failed`,
    );
    assert.ok(
      message.includes(`failed assertion ${failed}`),
      `the refusal does not name the failed assertion ${failed}: ${message}`,
    );
    assert.ok(
      message.includes(`planted failure for ${failed}`),
      `the refusal does not carry the assertion’s own failure for ${failed}: ${message}`,
    );
  }
});

test('each required id reported twice is refused naming the id', () => {
  const complete = completeReport();
  for (const doubled of REQUIRED_ASSERTION_IDS) {
    const mutant = clone(complete);
    const row = mutant.find((result) => result.id === doubled);
    mutant.push(clone(row));
    const message = refusalOf(
      () => assertAllAssertionsPresent(mutant),
      `the report with ${doubled} reported twice`,
    );
    assert.ok(
      message.includes(`duplicated assertion ${doubled}`),
      `the refusal does not name the duplicated assertion ${doubled}: ${message}`,
    );
  }
});

test('each required id whose named evidence field is empty is refused naming the id and the field', () => {
  const complete = completeReport();
  for (const id of REQUIRED_ASSERTION_IDS) {
    for (const field of REQUIRED_EVIDENCE_FIELDS[id]) {
      const mutant = clone(complete);
      const row = mutant.find((result) => result.id === id);
      const emptied = field === 'assets' ? [] : '';
      row.evidence[field] = emptied;
      const message = refusalOf(
        () => assertAllAssertionsPresent(mutant),
        `the report with ${id}.${field} emptied`,
      );
      assert.ok(
        message.includes(`evidence-less assertion ${id}`),
        `the refusal does not name the evidence-less assertion ${id}: ${message}`,
      );
      assert.ok(
        message.includes(field),
        `the refusal does not name the emptied field ${field}: ${message}`,
      );
    }
  }
});

test('a report that is not a list, and an id the contract does not name, are both refused naming them', () => {
  const notAList = refusalOf(
    () => assertAllAssertionsPresent({ assertions: completeReport() }),
    'a report that is not a list',
  );
  assert.ok(
    notAList.includes('missing assertion') ||
      notAList.includes('instead of a list'),
    `a non-list report must be refused: ${notAList}`,
  );

  const mutant = clone(completeReport());
  mutant.push({
    id: 'relay:panel-driven',
    ok: true,
    evidence: { note: 'the panel is driven' },
    failure: null,
  });
  const unknown = refusalOf(
    () => assertAllAssertionsPresent(mutant),
    'a report carrying an id the contract does not name',
  );
  assert.ok(
    unknown.includes('relay:panel-driven'),
    `the refusal does not name the unknown id: ${unknown}`,
  );
  assert.ok(
    unknown.includes('not one of the 8 required ids'),
    `the refusal does not state how many ids the contract names: ${unknown}`,
  );
});

// -------------------------------------------------------------- the refusals ----

test('the service worker assertion reads the id from the URL and refuses any other URL or a mismatched id (E4)', () => {
  const good = assertExtensionLoadServiceWorker({
    serviceWorkerUrl: `chrome-extension://${ID}/background.js`,
    extensionIdFromUrl: ID,
  });
  assert.equal(good.ok, true, good.failure);
  assert.equal(good.evidence.extensionId, ID);
  assert.equal(
    good.evidence.serviceWorkerUrl,
    `chrome-extension://${ID}/background.js`,
  );

  const panelUrl = `chrome-extension://${ID}/panel/index.html`;
  const wrongUrl = assertExtensionLoadServiceWorker({
    serviceWorkerUrl: panelUrl,
    extensionIdFromUrl: ID,
  });
  assert.equal(
    wrongUrl.ok,
    false,
    'a panel document URL passed as a worker URL',
  );
  assert.ok(
    wrongUrl.failure.includes(panelUrl),
    `the refusal does not name the URL: ${wrongUrl.failure}`,
  );
  assert.match(
    wrongUrl.failure,
    /chrome-extension:\/\/<a-p id>\/background\.js/,
    `the refusal does not state the pattern: ${wrongUrl.failure}`,
  );

  const mismatched = assertExtensionLoadServiceWorker({
    serviceWorkerUrl: `chrome-extension://${ID}/background.js`,
    extensionIdFromUrl: 'bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb',
  });
  assert.equal(mismatched.ok, false, 'a mismatched id passed');
  assert.match(
    mismatched.failure,
    /extension id read from the service worker URL/,
    `the refusal does not state that the id is read from the URL: ${mismatched.failure}`,
  );
});

test('the manifest assertion requires 200 and the declared version, naming the status or version it answered', () => {
  const expectation = {
    expectedUrl: `chrome-extension://${ID}/manifest.json`,
    declaredVersion: EXPECTED_MANIFEST_VERSION,
  };
  const good = assertExtensionLoadManifest(
    { manifestUrl: expectation.expectedUrl, status: 200, version: '0.3.0' },
    expectation,
  );
  assert.equal(good.ok, true, good.failure);
  assert.equal(good.evidence.status, 200);
  assert.equal(good.evidence.version, '0.3.0');
  assert.equal(good.evidence.declaredVersion, '0.3.0');

  const stale = assertExtensionLoadManifest(
    { manifestUrl: expectation.expectedUrl, status: 404, version: null },
    expectation,
  );
  assert.equal(stale.ok, false);
  assert.ok(
    stale.failure.includes('404'),
    `the refusal does not name the status it answered: ${stale.failure}`,
  );

  const versioned = assertExtensionLoadManifest(
    { manifestUrl: expectation.expectedUrl, status: 200, version: '0.2.0' },
    expectation,
  );
  assert.equal(versioned.ok, false);
  assert.ok(
    versioned.failure.includes('"0.2.0"') &&
      versioned.failure.includes('"0.3.0"'),
    `the refusal does not name both versions: ${versioned.failure}`,
  );

  const elsewhere = assertExtensionLoadManifest(
    {
      manifestUrl: 'file:///D:/repo/extension/manifest.json',
      status: 200,
      version: '0.3.0',
    },
    expectation,
  );
  assert.equal(elsewhere.ok, false);
  assert.ok(
    elsewhere.failure.includes('file:///D:/repo/extension/manifest.json'),
    `the refusal does not name the URL it answered from: ${elsewhere.failure}`,
  );
});

test('the bundle assertion reddens naming the URL it could not fetch and never on index.html being present (E1)', () => {
  const named = [
    { kind: 'stylesheet', name: 'styles.css' },
    { kind: 'script', name: 'main.js' },
    { kind: 'modulepreload', name: 'chunk-missing.js' },
  ];
  const fetched = [
    {
      kind: 'stylesheet',
      name: 'styles.css',
      url: `${PANEL_BASE}styles.css`,
      status: 200,
      decodedBytes: 7246,
      error: null,
    },
    {
      kind: 'script',
      name: 'main.js',
      url: `${PANEL_BASE}main.js`,
      status: 200,
      decodedBytes: 160694,
      error: null,
    },
    {
      kind: 'modulepreload',
      name: 'chunk-missing.js',
      url: `${PANEL_BASE}chunk-missing.js`,
      status: 404,
      decodedBytes: 0,
      error: null,
    },
  ];
  const base = {
    entryName: 'extension/panel/index.html',
    panelBase: PANEL_BASE,
    named,
    fetched,
  };

  const stale = assertPanelBundleEntryNamedAssets(base);
  assert.equal(stale.ok, false, 'a 404 asset passed the bundle assertion');
  assert.ok(
    stale.failure.includes(`${PANEL_BASE}chunk-missing.js`),
    `the refusal does not name the URL it could not fetch: ${stale.failure}`,
  );
  assert.ok(
    stale.failure.includes('404'),
    `the refusal does not name the status: ${stale.failure}`,
  );

  const unfetched = assertPanelBundleEntryNamedAssets({
    ...base,
    fetched: fetched.filter((asset) => asset.name !== 'chunk-missing.js'),
  });
  assert.equal(
    unfetched.ok,
    false,
    'a named asset that answered nothing passed',
  );
  assert.ok(
    unfetched.failure.includes(`${PANEL_BASE}chunk-missing.js`),
    `the refusal does not name the URL the origin never answered: ${unfetched.failure}`,
  );
  assert.match(
    unfetched.failure,
    /missing or stale/,
    `the refusal does not state what a missing asset means: ${unfetched.failure}`,
  );

  const emptyBody = assertPanelBundleEntryNamedAssets({
    ...base,
    named: named.slice(0, 2),
    fetched: [
      fetched[0],
      {
        kind: 'script',
        name: 'main.js',
        url: `${PANEL_BASE}main.js`,
        status: 200,
        decodedBytes: 0,
        error: null,
      },
    ],
  });
  assert.equal(emptyBody.ok, false, 'a 200 with an empty body passed');
  assert.ok(
    emptyBody.failure.includes(`${PANEL_BASE}main.js`) &&
      emptyBody.failure.includes('empty body'),
    `the refusal does not name the empty URL and its body: ${emptyBody.failure}`,
  );

  const refused = assertPanelBundleEntryNamedAssets({
    ...base,
    named: named.slice(0, 2),
    fetched: [
      fetched[0],
      {
        kind: 'script',
        name: 'main.js',
        url: `${PANEL_BASE}main.js`,
        status: 0,
        decodedBytes: 0,
        error: 'Failed to fetch',
      },
    ],
  });
  assert.equal(refused.ok, false, 'an unfetchable main.js passed');
  assert.ok(
    refused.failure.includes(`${PANEL_BASE}main.js`) &&
      refused.failure.includes('Failed to fetch'),
    `the refusal does not name the URL and the fetch error: ${refused.failure}`,
  );

  const vacuous = assertPanelBundleEntryNamedAssets({
    ...base,
    named: [],
    fetched: [],
  });
  assert.equal(vacuous.ok, false, 'an entry naming no asset passed vacuously');
  assert.match(
    vacuous.failure,
    /names 0 stylesheet/,
    `the refusal does not state the empty count: ${vacuous.failure}`,
  );
});

test('the baseHref assertions refuse a file:// load naming the resolved URL and the base it came from (E3)', () => {
  const fileBase = new URL(
    '/panel/',
    'file:///D:/repo/extension/panel/index.html',
  ).href;
  assert.equal(
    fileBase,
    'file:///D:/panel/',
    `a file:// load of the panel entry resolves its base to ${fileBase}`,
  );
  const fileResolved = new URL('main.js', fileBase).href;
  assert.equal(
    fileResolved,
    'file:///D:/panel/main.js',
    `main.js resolved from the file:// base is ${fileResolved}`,
  );

  const baseRefusal = assertBaseHrefDocumentBase({
    baseURI: fileBase,
    expectedBase: PANEL_BASE,
  });
  assert.equal(baseRefusal.ok, false, 'a file:// document.baseURI passed');
  assert.ok(
    baseRefusal.failure.includes(fileBase) &&
      baseRefusal.failure.includes(PANEL_BASE),
    `the refusal does not name the file:// base and the expected base: ${baseRefusal.failure}`,
  );

  const resolvedRefusal = assertBaseHrefResolvedMain({
    baseURI: fileBase,
    resolvedUrl: fileResolved,
    expectedUrl: `${PANEL_BASE}main.js`,
    status: 0,
    decodedBytes: 0,
    error: 'Failed to fetch',
  });
  assert.equal(resolvedRefusal.ok, false, 'a file:// resolved main.js passed');
  assert.ok(
    resolvedRefusal.failure.includes(fileResolved),
    `the refusal does not name the resolved URL: ${resolvedRefusal.failure}`,
  );
  assert.ok(
    resolvedRefusal.failure.includes(fileBase),
    `the refusal does not name the base it came from: ${resolvedRefusal.failure}`,
  );

  const outside = assertBaseHrefResolvedMain({
    baseURI: PANEL_BASE,
    resolvedUrl: `chrome-extension://${ID}/other/main.js`,
    expectedUrl: `${PANEL_BASE}main.js`,
    status: 200,
    decodedBytes: 160694,
    error: null,
  });
  assert.equal(outside.ok, false, 'a resolved URL outside the base passed');
  assert.ok(
    outside.failure.includes(`chrome-extension://${ID}/other/main.js`),
    `the refusal does not name the URL outside /panel/: ${outside.failure}`,
  );

  const unmeasured = assertBaseHrefResolvedMain({
    baseURI: PANEL_BASE,
    resolvedUrl: `${PANEL_BASE}main.js`,
    expectedUrl: `${PANEL_BASE}main.js`,
    status: 404,
    decodedBytes: 0,
    error: null,
  });
  assert.equal(unmeasured.ok, false, 'a resolved main.js answering 404 passed');
  assert.ok(
    unmeasured.failure.includes('404') &&
      unmeasured.failure.includes(`${PANEL_BASE}main.js`),
    `the refusal does not name the resolved URL and its status: ${unmeasured.failure}`,
  );
});

test('the relay assertions redden naming the refusal when the request is pointed at an extension page (E2)', () => {
  const panelTabId = 3;
  const refusal = {
    ok: false,
    reason: `angular-ai:state-request: no relay answered for tab ${panelTabId}`,
  };
  const pointed = assertRelayStateRequestOk({
    tabId: panelTabId,
    tabUrl: `${PANEL_BASE}index.html`,
    reply: refusal,
  });
  assert.equal(
    pointed.ok,
    false,
    'a state request pointed at the relay-less panel tab passed',
  );
  assert.ok(
    pointed.failure.includes(refusal.reason),
    `the refusal does not name the refusal the background answered: ${pointed.failure}`,
  );
  assert.ok(
    pointed.failure.includes(String(panelTabId)),
    `the refusal does not name the tab: ${pointed.failure}`,
  );

  const nothingReemitted = assertRelayAngularDetectedReemitted({
    tabId: panelTabId,
    message: null,
  });
  assert.equal(nothingReemitted.ok, false);
  assert.ok(
    nothingReemitted.failure.includes(`tab ${String(panelTabId)}`),
    `the refusal does not name the tab: ${nothingReemitted.failure}`,
  );
});

test('the ordinary-tab assertions require { ok: true } alone, version 20.0.0 and that tab’s id', () => {
  const ok = assertRelayStateRequestOk({
    tabId: 7,
    tabUrl: 'http://127.0.0.1:41234/',
    reply: { ok: true },
  });
  assert.equal(ok.ok, true, ok.failure);

  const widened = assertRelayStateRequestOk({
    tabId: 7,
    tabUrl: 'http://127.0.0.1:41234/',
    reply: { ok: true, state: {} },
  });
  assert.equal(widened.ok, false, 'a reply wider than { ok: true } passed');
  assert.ok(
    widened.failure.includes('state'),
    `the refusal does not name the extra field: ${widened.failure}`,
  );

  const good = assertRelayAngularDetectedReemitted({
    tabId: 7,
    message: { type: 'angular-detected', version: '20.0.0', tabId: 7 },
  });
  assert.equal(good.ok, true, good.failure);
  assert.equal(good.evidence.version, '20.0.0');
  assert.equal(good.evidence.messageTabId, 7);

  const wrongVersion = assertRelayAngularDetectedReemitted({
    tabId: 7,
    message: { type: 'angular-detected', version: '22.2.2', tabId: 7 },
  });
  assert.equal(wrongVersion.ok, false);
  assert.ok(
    wrongVersion.failure.includes('"22.2.2"') &&
      wrongVersion.failure.includes('"20.0.0"'),
    `the refusal does not name both versions: ${wrongVersion.failure}`,
  );

  const wrongTab = assertRelayAngularDetectedReemitted({
    tabId: 7,
    message: { type: 'angular-detected', version: '20.0.0', tabId: 9 },
  });
  assert.equal(wrongTab.ok, false);
  assert.ok(
    wrongTab.failure.includes('9') && wrongTab.failure.includes('7'),
    `the refusal does not name both tab ids: ${wrongTab.failure}`,
  );

  const wrongType = assertRelayAngularDetectedReemitted({
    tabId: 7,
    message: { type: 'angular-ai:state', version: '20.0.0', tabId: 7 },
  });
  assert.equal(wrongType.ok, false);
  assert.ok(
    wrongType.failure.includes('angular-ai:state'),
    `the refusal does not name the message type: ${wrongType.failure}`,
  );
});

test('the no-relay assertion requires the refusal named for its own tab and nothing re-emitted', () => {
  const good = assertRelayNoRelayRefusal({
    tabId: 3,
    tabUrl: `${PANEL_BASE}index.html`,
    reply: {
      ok: false,
      reason: 'angular-ai:state-request: no relay answered for tab 3',
    },
    angularDetectedMessages: 0,
  });
  assert.equal(good.ok, true, good.failure);

  const answered = assertRelayNoRelayRefusal({
    tabId: 3,
    tabUrl: `${PANEL_BASE}index.html`,
    reply: { ok: true },
    angularDetectedMessages: 0,
  });
  assert.equal(
    answered.ok,
    false,
    'an { ok: true } answer passed as a refusal',
  );
  assert.match(
    answered.failure,
    /instead of a named refusal/,
    `the refusal does not state what was expected: ${answered.failure}`,
  );

  const otherTab = assertRelayNoRelayRefusal({
    tabId: 3,
    tabUrl: `${PANEL_BASE}index.html`,
    reply: {
      ok: false,
      reason: 'angular-ai:state-request: no relay answered for tab 9',
    },
    angularDetectedMessages: 0,
  });
  assert.equal(otherTab.ok, false, 'a refusal naming another tab passed');
  assert.ok(
    otherTab.failure.includes('no relay answered for tab 9') &&
      otherTab.failure.includes('no relay answered for tab 3'),
    `the refusal does not name both the answered and the expected reason: ${otherTab.failure}`,
  );

  const reemitted = assertRelayNoRelayRefusal({
    tabId: 3,
    tabUrl: `${PANEL_BASE}index.html`,
    reply: {
      ok: false,
      reason: 'angular-ai:state-request: no relay answered for tab 3',
    },
    angularDetectedMessages: 1,
  });
  assert.equal(
    reemitted.ok,
    false,
    'a relay-less tab re-emitting detection passed',
  );
  assert.match(
    reemitted.failure,
    /latches nothing/,
    `the refusal does not state that a page with no relay latches nothing: ${reemitted.failure}`,
  );

  const widened = assertRelayNoRelayRefusal({
    tabId: 3,
    tabUrl: `${PANEL_BASE}index.html`,
    reply: {
      ok: false,
      reason: 'angular-ai:state-request: no relay answered for tab 3',
      state: null,
    },
    angularDetectedMessages: 0,
  });
  assert.equal(widened.ok, false, 'a refusal wider than { ok, reason } passed');
});

test('the worker URL pattern is the one the extended context helper reads, and it is not a literal id', () => {
  assert.equal(
    WORKER_URL_PATTERN.source,
    /^chrome-extension:\/\/([a-p]{32})\/background\.js$/.source,
    `the worker URL pattern is ${WORKER_URL_PATTERN.source}`,
  );
  assert.equal(
    WORKER_URL_PATTERN.test(`chrome-extension://${ID}/background.js`),
    true,
  );
  assert.equal(
    WORKER_URL_PATTERN.test(`chrome-extension://${ID}/panel/index.html`),
    false,
  );
  assert.equal(
    WORKER_URL_PATTERN.test('chrome-extension://not-an-id/background.js'),
    false,
  );
});

// -------------------------------------------------------------- the proof spec ----

test('the proof spec names every required id, calls the completeness checker and launches through the guarded helper', () => {
  const spec = readProjectFile(SPEC_REL);
  const catalogue = readProjectFile(CATALOGUE_REL);

  for (const id of REQUIRED_ASSERTION_IDS) {
    assert.ok(
      spec.includes(`'${id}'`),
      `the proof spec does not name the required assertion id ${id}`,
    );
  }
  assert.ok(
    spec.includes('assertAllAssertionsPresent(report)'),
    'the proof spec does not end with assertAllAssertionsPresent(report)',
  );
  assert.ok(
    spec.includes('openExtensionContext('),
    'the proof spec does not launch through openExtensionContext',
  );
  assert.equal(
    /launchPersistentContext\s*\(/.test(spec),
    false,
    'the proof spec calls the raw persistent-context launcher itself instead of the guarded helper',
  );
  assert.ok(
    spec.includes("from './extension-assertions.ts'"),
    'the proof spec does not read its assertions from the catalogue',
  );

  // The panel limit is stated once, in the one constant, and attached as an annotation only.
  assert.ok(
    /import\s*\{[^}]*\bDEVTOOLS_PANEL_LIMIT\b[^}]*\}\s*from\s*'\.\/devtools-limit\.ts'/.test(
      spec,
    ),
    'the proof spec does not import DEVTOOLS_PANEL_LIMIT from ./devtools-limit.ts',
  );
  assert.ok(
    /test\.info\(\)\.annotations\.push\(\s*\{[^}]*description:\s*DEVTOOLS_PANEL_LIMIT/.test(
      spec,
    ),
    'the proof spec does not attach DEVTOOLS_PANEL_LIMIT as a test annotation',
  );

  // No pinned extension id and no fixed sleep in either file (E4, E5).
  for (const [rel, source] of [
    [SPEC_REL, spec],
    [CATALOGUE_REL, catalogue],
  ]) {
    assert.equal(
      /[a-p]{32}/.test(source),
      false,
      `${rel} carries a 32-character extension id literal, and the id is read from the service worker URL`,
    );
    assert.equal(
      /waitForTimeout\s*\(/.test(source),
      false,
      `${rel} names waitForTimeout, a fixed sleep this run never uses`,
    );
  }

  assert.equal(
    /@playwright\/test/.test(catalogue),
    false,
    'the assertion catalogue imports Playwright, so it could not be exercised without a browser',
  );
  assert.ok(
    spec.includes('createThrowawayProfile({ repoRoot: ROOT })'),
    'the proof spec does not create its profile through the throwaway factory',
  );
  assert.ok(
    spec.includes('closeExtensionRun('),
    'the proof spec does not tear the run down through closeExtensionRun',
  );
  console.log(
    `proof spec: ${SPEC_REL} names ${String(REQUIRED_ASSERTION_IDS.length)} required ids and calls assertAllAssertionsPresent; catalogue ${CATALOGUE_REL} imports no Playwright`,
  );
});

test('the manifest version and the ng version the run asserts are the ones declared in the tree', () => {
  const manifest = JSON.parse(readProjectFile('extension/manifest.json'));
  assert.equal(
    manifest.version,
    EXPECTED_MANIFEST_VERSION,
    `extension/manifest.json declares version ${JSON.stringify(manifest.version)} and the run asserts ${JSON.stringify(EXPECTED_MANIFEST_VERSION)}`,
  );
  const probe = JSON.parse(
    readProjectFile('research/raw/m074-extension-probe.json'),
  );
  assert.equal(
    probe.extension.manifest.version,
    EXPECTED_MANIFEST_VERSION,
    'the probe record measured another manifest version than the run asserts',
  );
  assert.equal(
    probe.relay.ordinaryTab.angularDetected.version,
    EXPECTED_NG_VERSION,
    'the probe record measured another ng version than the run asserts',
  );
  assert.equal(
    probe.panel.entryNamedAssetCount,
    10,
    'the probe record measured another entry-named asset count',
  );
  console.log(
    `versions: manifest ${manifest.version}, ng ${EXPECTED_NG_VERSION}, entry-named assets ${String(probe.panel.entryNamedAssetCount)}`,
  );
});

// ------------------------------------------------ T005: the SC1 mutant, pinned ----

// The four SC1 mutants T002 already landed stay where they are and are not restated here:
//   - dropping each of the eight ids in turn   -> "each required id dropped from the report is refused naming the id dropped"
//   - each id reported as failed              -> "each required id reported as failed is refused naming the id and the failure"
//   - each id reported twice                  -> "each required id reported twice is refused naming the id"
//   - each id with an emptied evidence field  -> "each required id whose named evidence field is empty is refused naming the id and the field"
// This appends the one SC1 shape those four do not carry: the report that passes first, and an
// evidence field that is blank rather than empty (whitespace a run could report and still claim it
// measured something).

test('SC1 mutant: the report passes first and a blank (whitespace-only) named evidence field reddens naming the id and the field', () => {
  const report = completeReport();
  assert.doesNotThrow(
    () => assertAllAssertionsPresent(report),
    'the unmutated report of all eight ids was refused, so a mutant reddening below cannot be credited to the checker biting',
  );

  const blank = '   ';
  let firstRed = null;
  for (const id of REQUIRED_ASSERTION_IDS) {
    for (const field of REQUIRED_EVIDENCE_FIELDS[id]) {
      const mutant = clone(report);
      const row = mutant.find((result) => result.id === id);
      assert.ok(row !== undefined, `the report carries ${id}`);
      row.evidence[field] = blank;
      const message = refusalOf(
        () => assertAllAssertionsPresent(mutant),
        `the report with ${id}.${field} blanked to ${JSON.stringify(blank)}`,
      );
      firstRed = firstRed ?? message;
      assert.ok(
        message.includes(`evidence-less assertion ${id}`),
        `the blank-evidence mutant does not name the assertion ${id}: ${message}`,
      );
      assert.ok(
        message.includes(`the field ${field}`),
        `the blank-evidence mutant does not name the blanked field ${field}: ${message}`,
      );
      assert.ok(
        message.includes(JSON.stringify(blank)),
        `the blank-evidence mutant does not carry the blank value it refused: ${message}`,
      );
    }
  }

  assert.ok(
    typeof firstRed === 'string',
    'no blank-evidence mutant produced a refusal reading',
  );
  console.log(`blank-evidence refusal: ${firstRed}`);

  assert.doesNotThrow(
    () => assertAllAssertionsPresent(report),
    'the baseline report stopped passing after the mutants, so a mutant was planted on the report instead of on a copy',
  );
  console.log(
    `blank-evidence mutant: ${String(REQUIRED_ASSERTION_IDS.length)} ids, every named field blanked, each refused naming the id and the field; the baseline report passed before and after`,
  );
});
