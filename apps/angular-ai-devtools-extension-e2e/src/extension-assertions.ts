/**
 * M074 T002 — SC1: the pure assertion catalogue the proof run reports into.
 *
 * One assertion per fact the criterion names, each returning `{ id, ok, evidence, failure }` where
 * `evidence` carries the values that were measured in the run — a URL, a status, a byte count, a
 * version, a tab id — and never a type name recalled from memory. Nothing here launches a browser,
 * opens a page or imports Playwright: the proof spec observes the loaded extension and hands the
 * observations in, so `scripts/extension-playwright-assertions.test.mjs` can exercise every
 * assertion, every refusal and every drop-shape in `node:test` without a browser.
 *
 * The eight ids are the Interface contract's list, frozen and ordered, and `assertAllAssertionsPresent`
 * is the completeness checker the proof run ends with: a report that is missing an id, carries one
 * twice, carries a failed one or carries one whose named evidence fields are empty is refused with a
 * message naming the id — so dropping any one assertion reddens naming the assertion it dropped.
 *
 * No assertion here claims the DevTools panel is driven: the panel is loaded as an extension page at
 * its own `chrome-extension://` origin, and the run states the panel limit as an annotation only.
 */

/** The eight assertion ids SC1's facts are reported under, in the order the contract states them. */
export const REQUIRED_ASSERTION_IDS: readonly AssertionId[] = Object.freeze([
  'extension-load:service-worker',
  'extension-load:manifest',
  'panel-bundle:entry-named-assets',
  'baseHref:document-base',
  'baseHref:resolved-main',
  'relay:state-request-ok',
  'relay:angular-detected-reemitted',
  'relay:no-relay-refusal',
] as AssertionId[]);

export type AssertionId =
  | 'extension-load:service-worker'
  | 'extension-load:manifest'
  | 'panel-bundle:entry-named-assets'
  | 'baseHref:document-base'
  | 'baseHref:resolved-main'
  | 'relay:state-request-ok'
  | 'relay:angular-detected-reemitted'
  | 'relay:no-relay-refusal';

/**
 * The measured evidence field each id must carry: a passing result whose evidence is empty proves
 * nothing, so the completeness checker refuses it naming the id and the field.
 */
export const REQUIRED_EVIDENCE_FIELDS: Readonly<
  Record<AssertionId, readonly string[]>
> = Object.freeze({
  'extension-load:service-worker': Object.freeze([
    'serviceWorkerUrl',
    'extensionId',
  ]),
  'extension-load:manifest': Object.freeze([
    'manifestUrl',
    'status',
    'version',
    'declaredVersion',
  ]),
  'panel-bundle:entry-named-assets': Object.freeze([
    'entryName',
    'assetCount',
    'assets',
  ]),
  'baseHref:document-base': Object.freeze(['baseURI', 'expectedBase']),
  'baseHref:resolved-main': Object.freeze([
    'baseURI',
    'resolvedUrl',
    'status',
    'decodedBytes',
  ]),
  'relay:state-request-ok': Object.freeze(['tabId', 'ordinaryTabUrl', 'reply']),
  'relay:angular-detected-reemitted': Object.freeze([
    'tabId',
    'type',
    'version',
  ]),
  'relay:no-relay-refusal': Object.freeze(['tabId', 'panelTabUrl', 'reply']),
});

/** The version `extension/manifest.json` declares and the probe record measured. */
export const EXPECTED_MANIFEST_VERSION = '0.3.0';

/** The version the ordinary fixture page's `[ng-version]` carries and the relay latches. */
export const EXPECTED_NG_VERSION = '20.0.0';

/** The one shape a service worker URL has: the extension id is read from it and never pinned. */
export const WORKER_URL_PATTERN =
  /^chrome-extension:\/\/([a-p]{32})\/background\.js$/;

export interface AssertionResult {
  id: AssertionId;
  ok: boolean;
  evidence: Record<string, unknown>;
  failure: string | null;
}

export type AssetKind = 'stylesheet' | 'modulepreload' | 'script';

/** One asset the committed panel entry names, as the run parsed it out of the tree. */
export interface NamedEntryAsset {
  kind: AssetKind;
  name: string;
}

/** One named asset as the extension origin answered it. */
export interface FetchedEntryAsset extends NamedEntryAsset {
  url: string;
  status: number;
  decodedBytes: number;
  error?: string | null;
}

export interface ServiceWorkerObservation {
  serviceWorkerUrl: string;
  extensionIdFromUrl: string;
}

export interface ManifestObservation {
  manifestUrl: string;
  status: number;
  version: string | null;
}

export interface PanelBundleObservation {
  entryName: string;
  panelBase: string;
  named: readonly NamedEntryAsset[];
  fetched: readonly FetchedEntryAsset[];
}

export interface DocumentBaseObservation {
  baseURI: string;
  expectedBase: string;
}

export interface ResolvedMainObservation {
  baseURI: string;
  resolvedUrl: string;
  expectedUrl: string;
  status: number;
  decodedBytes: number;
  error?: string | null;
}

export interface StateRequestObservation {
  tabId: number;
  tabUrl: string;
  reply: unknown;
}

export interface AngularDetectedObservation {
  tabId: number;
  message: { type: string; version: string; tabId: number } | null;
}

export interface NoRelayObservation {
  tabId: number;
  tabUrl: string;
  reply: unknown;
  angularDetectedMessages: number;
}

// ------------------------------------------------------------------ helpers ----

function passed(
  id: AssertionId,
  evidence: Record<string, unknown>,
): AssertionResult {
  return { id, ok: true, evidence, failure: null };
}

function failed(
  id: AssertionId,
  evidence: Record<string, unknown>,
  failure: string,
): AssertionResult {
  return { id, ok: false, evidence, failure };
}

/** Whether a value is an object with keys and without array shape. */
function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

/** Whether an evidence value says something: not null, not an empty string, not an empty shape. */
export function hasEvidence(value: unknown): boolean {
  if (value === null || value === undefined) return false;
  if (typeof value === 'string') return value.trim() !== '';
  if (typeof value === 'number') return Number.isFinite(value);
  if (typeof value === 'boolean') return true;
  if (Array.isArray(value)) {
    return value.length > 0 && value.every((entry) => hasEvidence(entry));
  }
  if (isRecord(value)) {
    const keys = Object.keys(value);
    return keys.length > 0 && keys.every((key) => hasEvidence(value[key]));
  }
  return false;
}

/** The reply the background answers a state request with, as the evidence states it. */
function replyOf(reply: unknown): unknown {
  return reply === undefined ? null : reply;
}

// --------------------------------------------------------------- assertions ----

/**
 * `extension-load:service-worker` — the service worker URL is `chrome-extension://<id>/background.js`
 * and the id the run uses is the one read from that URL (E4), never a literal.
 */
export function assertExtensionLoadServiceWorker(
  observation: ServiceWorkerObservation,
): AssertionResult {
  const id = 'extension-load:service-worker';
  const evidence = {
    serviceWorkerUrl: observation.serviceWorkerUrl,
    extensionId: observation.extensionIdFromUrl,
  };
  const match = WORKER_URL_PATTERN.exec(observation.serviceWorkerUrl);

  if (match === null || match[1] === undefined) {
    return failed(
      id,
      evidence,
      `the service worker URL ${JSON.stringify(observation.serviceWorkerUrl)} does not match chrome-extension://<a-p id>/background.js, so no extension id can be read from it`,
    );
  }

  if (match[1] !== observation.extensionIdFromUrl) {
    return failed(
      id,
      evidence,
      `the extension id read from the service worker URL ${JSON.stringify(observation.serviceWorkerUrl)} is ${JSON.stringify(match[1])}, and the run hands ${JSON.stringify(observation.extensionIdFromUrl)}`,
    );
  }

  return passed(id, evidence);
}

/**
 * `extension-load:manifest` — `manifest.json`, fetched through `chrome.runtime.getURL` from the panel
 * page, answers 200 and its `version` is the version `extension/manifest.json` declares.
 */
export function assertExtensionLoadManifest(
  observation: ManifestObservation,
  expectation: { expectedUrl: string; declaredVersion: string },
): AssertionResult {
  const id = 'extension-load:manifest';
  const evidence = {
    manifestUrl: observation.manifestUrl,
    status: observation.status,
    version: observation.version,
    declaredVersion: expectation.declaredVersion,
    expectedUrl: expectation.expectedUrl,
  };

  if (observation.manifestUrl !== expectation.expectedUrl) {
    return failed(
      id,
      evidence,
      `chrome.runtime.getURL('manifest.json') answered ${JSON.stringify(observation.manifestUrl)} instead of ${JSON.stringify(expectation.expectedUrl)}`,
    );
  }

  if (observation.status !== 200) {
    return failed(
      id,
      evidence,
      `the manifest fetch ${JSON.stringify(observation.manifestUrl)} answered ${String(observation.status)} instead of 200`,
    );
  }

  if (observation.version !== expectation.declaredVersion) {
    return failed(
      id,
      evidence,
      `the fetched manifest ${JSON.stringify(observation.manifestUrl)} carries version ${JSON.stringify(observation.version)} instead of the ${JSON.stringify(expectation.declaredVersion)} extension/manifest.json declares`,
    );
  }

  if (expectation.declaredVersion !== EXPECTED_MANIFEST_VERSION) {
    return failed(
      id,
      evidence,
      `extension/manifest.json declares version ${JSON.stringify(expectation.declaredVersion)} instead of ${JSON.stringify(EXPECTED_MANIFEST_VERSION)}`,
    );
  }

  return passed(id, evidence);
}

/**
 * `panel-bundle:entry-named-assets` — every script and stylesheet the committed
 * `extension/panel/index.html` names is fetched from the extension origin by the panel page, and each
 * answers 200 with a non-empty body. A missing or stale bundle reddens naming the URL it could not
 * fetch and never passes on `index.html` being present (E1).
 */
export function assertPanelBundleEntryNamedAssets(
  observation: PanelBundleObservation,
): AssertionResult {
  const id = 'panel-bundle:entry-named-assets';
  const evidence = {
    entryName: observation.entryName,
    panelBase: observation.panelBase,
    assetCount: observation.fetched.length,
    assets: observation.fetched.map((asset) => ({
      kind: asset.kind,
      name: asset.name,
      url: asset.url,
      status: asset.status,
      decodedBytes: asset.decodedBytes,
    })),
  };

  if (observation.named.length === 0) {
    return failed(
      id,
      evidence,
      `the committed entry ${observation.entryName} names 0 stylesheet(s), modulepreload(s) and script(s), and an entry that names none is an error rather than a pass`,
    );
  }

  for (const named of observation.named) {
    const answered = observation.fetched.find(
      (asset) => asset.kind === named.kind && asset.name === named.name,
    );

    if (answered === undefined) {
      const expected = new URL(named.name, observation.panelBase).href;
      return failed(
        id,
        evidence,
        `the committed entry ${observation.entryName} names ${named.kind} ${JSON.stringify(named.name)} and the extension origin answered no asset for ${expected} — the bundle is missing or stale`,
      );
    }
  }

  for (const asset of observation.fetched) {
    if (asset.url !== new URL(asset.name, observation.panelBase).href) {
      return failed(
        id,
        evidence,
        `the asset ${JSON.stringify(asset.name)} was fetched from ${asset.url}, and the panel base ${observation.panelBase} resolves it to ${new URL(asset.name, observation.panelBase).href}`,
      );
    }

    if (typeof asset.error === 'string' && asset.error !== '') {
      return failed(
        id,
        evidence,
        `the extension origin could not fetch ${asset.url} named by ${observation.entryName}: ${asset.error}`,
      );
    }

    if (asset.status !== 200) {
      return failed(
        id,
        evidence,
        `${asset.url} named by ${observation.entryName} answered ${String(asset.status)} instead of 200`,
      );
    }

    if (!(asset.decodedBytes > 0)) {
      return failed(
        id,
        evidence,
        `${asset.url} named by ${observation.entryName} answered 200 with an empty body (${String(asset.decodedBytes)} bytes)`,
      );
    }
  }

  return passed(id, evidence);
}

/**
 * `baseHref:document-base` — `document.baseURI` of the panel page opened at
 * `chrome-extension://<id>/panel/index.html` is exactly `chrome-extension://<id>/panel/`.
 */
export function assertBaseHrefDocumentBase(
  observation: DocumentBaseObservation,
): AssertionResult {
  const id = 'baseHref:document-base';
  const evidence = {
    baseURI: observation.baseURI,
    expectedBase: observation.expectedBase,
  };

  if (observation.baseURI !== observation.expectedBase) {
    return failed(
      id,
      evidence,
      `document.baseURI is ${JSON.stringify(observation.baseURI)} and the panel document was opened at the base ${JSON.stringify(observation.expectedBase)} — the panel must be loaded at its chrome-extension:// origin and never through another scheme`,
    );
  }

  return passed(id, evidence);
}

/**
 * `baseHref:resolved-main` — `new URL('main.js', document.baseURI).href` is exactly
 * `chrome-extension://<id>/panel/main.js`, the resolved URL stays inside the base, and a fetch of
 * that URL from the panel page answers 200 with a non-empty body. Each failure message names the
 * resolved URL and the base it came from, so a `file://` load reddens naming
 * `file:///…/panel/main.js` and the `file://` base (E3).
 */
export function assertBaseHrefResolvedMain(
  observation: ResolvedMainObservation,
): AssertionResult {
  const id = 'baseHref:resolved-main';
  const evidence = {
    baseURI: observation.baseURI,
    resolvedUrl: observation.resolvedUrl,
    expectedUrl: observation.expectedUrl,
    status: observation.status,
    decodedBytes: observation.decodedBytes,
  };
  const fromBase = `resolved from the base ${observation.baseURI}`;

  if (
    observation.resolvedUrl !== new URL('main.js', observation.baseURI).href
  ) {
    return failed(
      id,
      evidence,
      `the run measured main.js at ${observation.resolvedUrl}, and the base ${observation.baseURI} resolves it to ${new URL('main.js', observation.baseURI).href}`,
    );
  }

  if (observation.resolvedUrl !== observation.expectedUrl) {
    return failed(
      id,
      evidence,
      `main.js resolves to ${observation.resolvedUrl} (${fromBase}) instead of ${observation.expectedUrl}`,
    );
  }

  if (!observation.resolvedUrl.startsWith(observation.baseURI)) {
    return failed(
      id,
      evidence,
      `main.js resolves to ${observation.resolvedUrl} (${fromBase}), which does not stay inside that base`,
    );
  }

  if (typeof observation.error === 'string' && observation.error !== '') {
    return failed(
      id,
      evidence,
      `the resolved main.js URL ${observation.resolvedUrl} (${fromBase}) could not be fetched: ${observation.error}`,
    );
  }

  if (observation.status !== 200) {
    return failed(
      id,
      evidence,
      `the resolved main.js URL ${observation.resolvedUrl} (${fromBase}) answered ${String(observation.status)} instead of 200`,
    );
  }

  if (!(observation.decodedBytes > 0)) {
    return failed(
      id,
      evidence,
      `the resolved main.js URL ${observation.resolvedUrl} (${fromBase}) answered 200 with an empty body (${String(observation.decodedBytes)} bytes)`,
    );
  }

  return passed(id, evidence);
}

/**
 * `relay:state-request-ok` — `{ type: 'angular-ai:state-request', tabId }` sent from the panel
 * extension page for the ordinary tab `chrome.tabs.query` named answers `{ ok: true }`. A request
 * pointed at a tab with no relay reddens naming the refusal the background answered.
 */
export function assertRelayStateRequestOk(
  observation: StateRequestObservation,
): AssertionResult {
  const id = 'relay:state-request-ok';
  const evidence = {
    tabId: observation.tabId,
    ordinaryTabUrl: observation.tabUrl,
    reply: replyOf(observation.reply),
  };
  const reply = observation.reply;

  if (!isRecord(reply) || reply.ok !== true) {
    return failed(
      id,
      evidence,
      `the angular-ai:state-request for tab ${String(observation.tabId)} (${observation.tabUrl}) answered ${JSON.stringify(replyOf(reply))} instead of { ok: true }`,
    );
  }

  const keys = Object.keys(reply).sort();
  if (keys.length !== 1 || keys[0] !== 'ok') {
    return failed(
      id,
      evidence,
      `the angular-ai:state-request for tab ${String(observation.tabId)} (${observation.tabUrl}) answered ${JSON.stringify(reply)} carrying ${JSON.stringify(keys)} instead of { ok: true }`,
    );
  }

  return passed(id, evidence);
}

/**
 * `relay:angular-detected-reemitted` — the background re-emits `angular-detected` carrying the
 * ordinary tab id and the version the relay read from that page's `[ng-version]`.
 */
export function assertRelayAngularDetectedReemitted(
  observation: AngularDetectedObservation,
): AssertionResult {
  const id = 'relay:angular-detected-reemitted';
  const message = observation.message;
  const evidence = {
    tabId: observation.tabId,
    type: message === null ? null : message.type,
    version: message === null ? null : message.version,
    messageTabId: message === null ? null : message.tabId,
  };

  if (message === null) {
    return failed(
      id,
      evidence,
      `no angular-detected carrying tab ${String(observation.tabId)} was re-emitted to the panel page`,
    );
  }

  if (message.type !== 'angular-detected') {
    return failed(
      id,
      evidence,
      `the message re-emitted for tab ${String(observation.tabId)} is ${JSON.stringify(message.type)} instead of angular-detected`,
    );
  }

  if (message.version !== EXPECTED_NG_VERSION) {
    return failed(
      id,
      evidence,
      `the re-emitted angular-detected for tab ${String(observation.tabId)} carries version ${JSON.stringify(message.version)} instead of ${JSON.stringify(EXPECTED_NG_VERSION)} read from the page's [ng-version]`,
    );
  }

  if (message.tabId !== observation.tabId) {
    return failed(
      id,
      evidence,
      `the re-emitted angular-detected carries tab id ${JSON.stringify(message.tabId)} instead of the ordinary tab ${String(observation.tabId)}`,
    );
  }

  return passed(id, evidence);
}

/**
 * `relay:no-relay-refusal` — the same request naming a tab with no relay (the panel's own
 * extension-page tab) answers `{ ok: false, reason: 'angular-ai:state-request: no relay answered for
 * tab <id>' }` and nothing is re-emitted for that tab (E2).
 */
export function assertRelayNoRelayRefusal(
  observation: NoRelayObservation,
): AssertionResult {
  const id = 'relay:no-relay-refusal';
  const evidence = {
    tabId: observation.tabId,
    panelTabUrl: observation.tabUrl,
    reply: replyOf(observation.reply),
    angularDetectedMessages: observation.angularDetectedMessages,
  };
  const reply = observation.reply;
  const expectedReason = `angular-ai:state-request: no relay answered for tab ${String(observation.tabId)}`;

  if (!isRecord(reply) || reply.ok !== false) {
    return failed(
      id,
      evidence,
      `the angular-ai:state-request for the relay-less tab ${String(observation.tabId)} (${observation.tabUrl}) answered ${JSON.stringify(replyOf(reply))} instead of a named refusal`,
    );
  }

  if (reply.reason !== expectedReason) {
    return failed(
      id,
      evidence,
      `the refusal for tab ${String(observation.tabId)} states ${JSON.stringify(replyOf(reply.reason))} instead of ${JSON.stringify(expectedReason)}`,
    );
  }

  const keys = Object.keys(reply).sort();
  if (keys.join(',') !== 'ok,reason') {
    return failed(
      id,
      evidence,
      `the refusal for tab ${String(observation.tabId)} carries ${JSON.stringify(keys)} instead of exactly { ok: false, reason }`,
    );
  }

  if (observation.angularDetectedMessages !== 0) {
    return failed(
      id,
      evidence,
      `the relay-less tab ${String(observation.tabId)} re-emitted ${String(observation.angularDetectedMessages)} angular-detected message(s), and a page with no relay latches nothing`,
    );
  }

  return passed(id, evidence);
}

// ------------------------------------------------------------- the checker ----

/**
 * Require every id of the contract to appear exactly once, passing, with each of its named evidence
 * fields non-empty, and throw one message naming each missing, duplicated, failed or evidence-less
 * id. Dropping any one assertion from a report reddens here naming the id dropped.
 */
export function assertAllAssertionsPresent(
  results: readonly AssertionResult[],
): void {
  if (!Array.isArray(results)) {
    throw new Error(
      `the proof run reported ${JSON.stringify(results)} instead of a list of assertion results, so no required assertion (${REQUIRED_ASSERTION_IDS.join(', ')}) can be read from it`,
    );
  }

  /** @type {Map<string, AssertionResult[]>} */
  const byId = new Map();
  for (const result of results) {
    const id = isRecord(result) ? String(result.id) : String(result);
    const bucket = byId.get(id);
    if (bucket === undefined) byId.set(id, [result]);
    else bucket.push(result);
  }

  /** @type {string[]} */
  const problems = [];

  for (const id of byId.keys()) {
    if (!(REQUIRED_ASSERTION_IDS as readonly string[]).includes(id)) {
      problems.push(
        `the report carries the assertion id ${JSON.stringify(id)}, which is not one of the ${String(REQUIRED_ASSERTION_IDS.length)} required ids (${REQUIRED_ASSERTION_IDS.join(', ')})`,
      );
    }
  }

  for (const id of REQUIRED_ASSERTION_IDS) {
    const found = byId.get(id) ?? [];

    if (found.length === 0) {
      problems.push(
        `missing assertion ${id}: the report carries ${String(results.length)} result(s) and none of them is ${id}`,
      );
      continue;
    }

    if (found.length > 1) {
      problems.push(
        `duplicated assertion ${id}: the report carries ${String(found.length)} results for ${id}, and every required id appears exactly once`,
      );
    }

    const result = found[0];

    if (!isRecord(result)) {
      problems.push(
        `defect: assertion ${id} was reported as ${JSON.stringify(result)} rather than { id, ok, evidence }`,
      );
      continue;
    }

    if (result.ok !== true) {
      problems.push(
        `failed assertion ${id}: ${typeof result.failure === 'string' && result.failure !== '' ? result.failure : 'the assertion reported no failure message'}`,
      );
    }

    const evidence = isRecord(result.evidence) ? result.evidence : {};

    for (const field of REQUIRED_EVIDENCE_FIELDS[id]) {
      const value = evidence[field];
      if (!hasEvidence(value)) {
        problems.push(
          `evidence-less assertion ${id}: the field ${field} is ${JSON.stringify(value === undefined ? null : value)}, and a passing assertion must carry the values it measured`,
        );
      }
    }
  }

  if (problems.length > 0) {
    throw new Error(
      `${String(problems.length)} problem(s) in the proof run's assertion report of ${String(results.length)} result(s): ${problems.join('; ')}`,
    );
  }
}
