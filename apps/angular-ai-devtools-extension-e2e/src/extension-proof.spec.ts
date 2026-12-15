/**
 * M074 T002 — SC1: prove the loaded extension, the panel bundle, the base and the relay in one run.
 *
 * One headed persistent context over Playwright's bundled Chromium, launched through the guarded
 * helper T004 landed with the built extension loaded from `extension/`, and one report of eight
 * assertions from `./extension-assertions.ts`:
 *
 *   extension-load        the service worker registers at `chrome-extension://<id>/background.js`
 *                         with the id read from that URL (E4), and `manifest.json` fetched through
 *                         `chrome.runtime.getURL` answers 200 carrying the declared version.
 *   panel-bundle          every stylesheet, modulepreload and script the committed
 *                         `extension/panel/index.html` names is fetched from the extension origin and
 *                         answers 200 with a non-empty body (E1).
 *   baseHref              `document.baseURI` is `chrome-extension://<id>/panel/`, `main.js` resolves
 *                         through it and fetches 200, and the resolved URL stays inside the base (E3).
 *   relay                 the ordinary `127.0.0.1:0` tab's id comes from `chrome.tabs.query`, the
 *                         panel service's `{ type: 'angular-ai:state-request', tabId }` answers
 *                         `{ ok: true }`, the re-emitted `angular-detected` carries that tab id and
 *                         `20.0.0`, and the same request naming the relay-less panel tab answers its
 *                         named refusal (E2).
 *
 * Nothing is proved by a dev server for the extension, by a config read standing in for a fetch or by
 * a pinned extension id, and the observable the relay emits is polled with a deadline rather than
 * waited out with a fixed sleep (E5). The run drives no DevTools panel and no assertion claims one:
 * DEVTOOLS_PANEL_LIMIT is attached as a test annotation only.
 *
 * The report ends with `assertAllAssertionsPresent(report)`, so dropping any one assertion reddens
 * naming the id it dropped.
 */
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { createServer, type Server } from 'node:http';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium, test, type Page } from '@playwright/test';
import { DEVTOOLS_PANEL_LIMIT } from './devtools-limit.ts';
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
  EXPECTED_NG_VERSION,
  type AssertionId,
  type AssertionResult,
  type FetchedEntryAsset,
  type NamedEntryAsset,
} from './extension-assertions.ts';
import {
  closeExtensionRun,
  extensionWorkerId,
  openExtensionContext,
  waitForServiceWorker,
} from './extension-context.ts';
import { createThrowawayProfile } from './profile-guard.ts';

const ROOT = fileURLToPath(new URL('../../..', import.meta.url));
const EXTENSION_DIR = join(ROOT, 'extension');
const PANEL_HTML_PATH = join(ROOT, 'extension', 'panel', 'index.html');
const MANIFEST_PATH = join(ROOT, 'extension', 'manifest.json');
const ENTRY_REL = 'extension/panel/index.html';

/** Every wait in this run is a deadline on an observable, never a fixed sleep (E5). */
const DEADLINE_MS = 30_000;

type Launch = typeof chromium.launchPersistentContext;

interface ServedTab {
  server: Server;
  port: number;
  url: string;
}

/**
 * Record one assertion of the report under the id this spec names for it: the result must report
 * that id and must have passed, and anything else reddens naming the id.
 */
function record(
  report: AssertionResult[],
  expectedId: AssertionId,
  result: AssertionResult,
): void {
  assert.equal(
    result.id,
    expectedId,
    `the run reported the assertion ${JSON.stringify(result.id)} where this proof names ${JSON.stringify(expectedId)}`,
  );
  assert.ok(
    result.ok === true,
    `assertion ${result.id} reddened: ${result.failure ?? 'no failure message'}`,
  );
  report.push(result);
}

/**
 * Every stylesheet, modulepreload and script the committed panel entry names, in document order,
 * read from `extension/panel/index.html` as it stands in the tree.
 */
function entryAssetsOf(html: string): NamedEntryAsset[] {
  const assets: NamedEntryAsset[] = [];
  for (const match of html.matchAll(/<(?:link|script)\b[^>]*>/g)) {
    const tag = match[0];
    if (tag.startsWith('<link')) {
      const rel = /\brel="([^"]+)"/.exec(tag)?.[1];
      const href = /\bhref="([^"]+)"/.exec(tag)?.[1];
      if (
        href !== undefined &&
        (rel === 'stylesheet' || rel === 'modulepreload')
      ) {
        assets.push({ kind: rel, name: href });
      }
    } else {
      const src = /\bsrc="([^"]+)"/.exec(tag)?.[1];
      if (src !== undefined) assets.push({ kind: 'script', name: src });
    }
  }
  return assets;
}

/** The ordinary tab: a plain Node `http` server on a free `127.0.0.1` port carrying `[ng-version]`. */
async function serveOrdinaryTab(): Promise<ServedTab> {
  const server = createServer((_request, response) => {
    response.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
    response.end(
      `<!doctype html><html><body><div ng-version="${EXPECTED_NG_VERSION}">ordinary tab</div></body></html>`,
    );
  });
  await new Promise<void>((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', () => resolve());
  });
  const address = server.address();
  if (address === null || typeof address === 'string') {
    throw new Error(
      `the ordinary-tab server did not answer with a numeric port: ${String(address)}`,
    );
  }
  return {
    server,
    port: address.port,
    url: `http://127.0.0.1:${address.port}/`,
  };
}

async function closeServer(server: Server): Promise<void> {
  await new Promise<void>((resolve) => server.close(() => resolve()));
}

/** Fetch every asset the entry names from the panel page, one real request each (E1). */
async function fetchEntryAssets(
  panelPage: Page,
  panelBase: string,
  named: readonly NamedEntryAsset[],
  timeoutMs: number,
): Promise<FetchedEntryAsset[]> {
  return panelPage.evaluate(
    async ({
      panelBase,
      named,
      timeoutMs,
    }: {
      panelBase: string;
      named: NamedEntryAsset[];
      timeoutMs: number;
    }) => {
      const out: FetchedEntryAsset[] = [];
      for (const asset of named) {
        const url = new URL(asset.name, panelBase).href;
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), timeoutMs);
        try {
          const response = await fetch(url, {
            cache: 'no-store',
            signal: controller.signal,
          });
          const body = await response.arrayBuffer();
          out.push({
            kind: asset.kind,
            name: asset.name,
            url,
            status: response.status,
            decodedBytes: body.byteLength,
            error: null,
          });
        } catch (error) {
          out.push({
            kind: asset.kind,
            name: asset.name,
            url,
            status: 0,
            decodedBytes: 0,
            error: error instanceof Error ? error.message : String(error),
          });
        } finally {
          clearTimeout(timer);
        }
      }
      return out;
    },
    { panelBase, named: [...named], timeoutMs },
  );
}

/** Fetch one URL from the panel page, reporting a refusal as a status rather than as a throw. */
async function fetchFromPanelPage(
  panelPage: Page,
  url: string,
  timeoutMs: number,
): Promise<{
  url: string;
  status: number;
  decodedBytes: number;
  error: string | null;
}> {
  return panelPage.evaluate(
    async ({ url, timeoutMs }: { url: string; timeoutMs: number }) => {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), timeoutMs);
      try {
        const response = await fetch(url, {
          cache: 'no-store',
          signal: controller.signal,
        });
        const body = await response.arrayBuffer();
        return {
          url,
          status: response.status,
          decodedBytes: body.byteLength,
          error: null as string | null,
        };
      } catch (error) {
        return {
          url,
          status: 0,
          decodedBytes: 0,
          error: error instanceof Error ? error.message : String(error),
        };
      } finally {
        clearTimeout(timer);
      }
    },
    { url, timeoutMs },
  );
}

/** Start recording every message the background re-emits to the panel page. */
async function recordReemittedMessages(panelPage: Page): Promise<void> {
  await panelPage.evaluate(() => {
    const chromeApi = (globalThis as any).chrome;
    const state: { messages: any[]; waiters: any[] } = {
      messages: [],
      waiters: [],
    };
    (globalThis as any).__m074Proof = state;
    chromeApi.runtime.onMessage.addListener((message: any) => {
      state.messages.push(message);
      for (const waiter of [...state.waiters]) {
        if (waiter.predicate(message)) {
          state.waiters = state.waiters.filter(
            (entry: any) => entry !== waiter,
          );
          clearTimeout(waiter.timer);
          waiter.resolve(message);
        }
      }
    });
  });
}

/**
 * Poll the recorded messages for the relay's `angular-detected` carrying `tabId`, with a deadline and
 * no fixed sleep, resolving with the message already seen or the one that arrives next (E5).
 */
async function waitForAngularDetected(
  panelPage: Page,
  tabId: number,
  timeoutMs: number,
): Promise<{ type: string; version: string; tabId: number }> {
  return panelPage.evaluate(
    ({ tabId, timeoutMs }: { tabId: number; timeoutMs: number }) =>
      new Promise<{ type: string; version: string; tabId: number }>(
        (resolve, reject) => {
          const state = (globalThis as any).__m074Proof;
          if (state === undefined) {
            reject(
              new Error(
                'the panel page records no re-emitted message, so the relay cannot be observed',
              ),
            );
            return;
          }
          const matches = (message: any) =>
            message !== null &&
            typeof message === 'object' &&
            message.type === 'angular-detected' &&
            message.tabId === tabId;
          const existing = state.messages.find(matches);
          if (existing !== undefined) {
            resolve({
              type: existing.type,
              version: existing.version,
              tabId: existing.tabId,
            });
            return;
          }
          const waiter: any = {
            predicate: matches,
            timer: undefined,
            resolve: (message: any) =>
              resolve({
                type: message.type,
                version: message.version,
                tabId: message.tabId,
              }),
          };
          waiter.timer = setTimeout(() => {
            state.waiters = state.waiters.filter(
              (entry: any) => entry !== waiter,
            );
            reject(
              new Error(
                `deadline after ${timeoutMs} ms waiting for the relay's angular-detected for tab ${tabId}`,
              ),
            );
          }, timeoutMs);
          state.waiters.push(waiter);
        },
      ),
    { tabId, timeoutMs },
  );
}

/**
 * Send the panel service's `{ type: 'angular-ai:state-request', tabId }` from the panel page and wait,
 * with a deadline, for its reply and for the `angular-detected` re-emitted after the request.
 */
async function requestState(
  panelPage: Page,
  tabId: number,
  timeoutMs: number,
): Promise<{
  reply: any;
  detected: { type: string; version: string; tabId: number } | null;
}> {
  return panelPage.evaluate(
    ({ tabId, timeoutMs }: { tabId: number; timeoutMs: number }) =>
      new Promise<{
        reply: any;
        detected: { type: string; version: string; tabId: number } | null;
      }>((resolve, reject) => {
        const chromeApi = (globalThis as any).chrome;
        const state = (globalThis as any).__m074Proof;
        let reply: any = null;
        let replySeen = false;
        let detected: { type: string; version: string; tabId: number } | null =
          null;
        let finished = false;
        let timer: ReturnType<typeof setTimeout> | undefined;

        const waiter: any = {
          predicate: (message: any) =>
            message !== null &&
            typeof message === 'object' &&
            message.type === 'angular-detected' &&
            message.tabId === tabId,
          resolve: (message: any) => {
            detected = {
              type: message.type,
              version: message.version,
              tabId: message.tabId,
            };
            maybeDone();
          },
          timer: undefined,
        };

        const cleanup = () => {
          if (timer !== undefined) clearTimeout(timer);
          state.waiters = state.waiters.filter(
            (entry: any) => entry !== waiter,
          );
        };

        const done = () => {
          if (finished) return;
          finished = true;
          cleanup();
          resolve({ reply, detected });
        };

        const maybeDone = () => {
          if (replySeen && (reply?.ok === false || detected !== null)) done();
        };

        timer = setTimeout(() => {
          if (finished) return;
          finished = true;
          cleanup();
          reject(
            new Error(
              `deadline after ${timeoutMs} ms waiting for the angular-ai:state-request reply and the re-emitted angular-detected for tab ${tabId}`,
            ),
          );
        }, timeoutMs);

        state.waiters.push(waiter);
        chromeApi.runtime.sendMessage(
          { type: 'angular-ai:state-request', tabId },
          (response: any) => {
            reply = response ?? null;
            replySeen = true;
            maybeDone();
          },
        );
      }),
    { tabId, timeoutMs },
  );
}

/** Send the same request and wait, with a deadline, for the reply alone. */
async function requestStateReply(
  panelPage: Page,
  tabId: number,
  timeoutMs: number,
): Promise<any> {
  return panelPage.evaluate(
    ({ tabId, timeoutMs }: { tabId: number; timeoutMs: number }) =>
      new Promise<any>((resolve, reject) => {
        const chromeApi = (globalThis as any).chrome;
        let finished = false;
        const timer = setTimeout(() => {
          if (finished) return;
          finished = true;
          reject(
            new Error(
              `deadline after ${timeoutMs} ms waiting for the angular-ai:state-request reply for tab ${tabId}`,
            ),
          );
        }, timeoutMs);
        chromeApi.runtime.sendMessage(
          { type: 'angular-ai:state-request', tabId },
          (response: any) => {
            if (finished) return;
            finished = true;
            clearTimeout(timer);
            resolve(response ?? null);
          },
        );
      }),
    { tabId, timeoutMs },
  );
}

test.setTimeout(120_000);

test('the built extension loads, its panel bundle resolves through document.baseURI, and the relay answers an ordinary tab and refuses a tab with no relay', async () => {
  test.info().annotations.push({
    type: 'DevTools panel limit',
    description: DEVTOOLS_PANEL_LIMIT,
  });

  const report: AssertionResult[] = [];
  const profileDir = createThrowawayProfile({ repoRoot: ROOT });
  let served: ServedTab | null = null;
  let context: Awaited<ReturnType<Launch>> | null = null;

  try {
    const tab = await serveOrdinaryTab();
    served = tab;

    context = await openExtensionContext({
      profileDir,
      extensionDir: EXTENSION_DIR,
      repoRoot: ROOT,
      launch: chromium.launchPersistentContext.bind(chromium) as Launch,
    });

    // ---- extension load: the service worker, and the id read from its own URL (E4) ----
    const worker = await waitForServiceWorker(context, DEADLINE_MS);
    const serviceWorkerUrl = worker.url();
    const extensionId = extensionWorkerId(serviceWorkerUrl);
    record(
      report,
      'extension-load:service-worker',
      assertExtensionLoadServiceWorker({
        serviceWorkerUrl,
        extensionIdFromUrl: extensionId,
      }),
    );

    const panelUrl = `chrome-extension://${extensionId}/panel/index.html`;
    const panelPage = await context.newPage();
    const panelResponse = await panelPage.goto(panelUrl, {
      waitUntil: 'load',
      timeout: DEADLINE_MS,
    });
    assert.equal(
      panelResponse?.status(),
      200,
      `the panel document ${panelUrl} answered ${String(panelResponse?.status())} instead of 200, so nothing below could be observed`,
    );

    // ---- extension load: manifest.json, fetched through chrome.runtime.getURL ----
    const declaredVersion = String(
      JSON.parse(readFileSync(MANIFEST_PATH, 'utf8')).version,
    );
    const manifest = await panelPage.evaluate(async () => {
      const chromeApi = (globalThis as any).chrome;
      if (
        chromeApi?.runtime === undefined ||
        typeof chromeApi.runtime.getURL !== 'function'
      ) {
        throw new Error('the panel page has no chrome.runtime.getURL');
      }
      const url = chromeApi.runtime.getURL('manifest.json');
      const response = await fetch(url, { cache: 'no-store' });
      const body = await response.json();
      return {
        manifestUrl: url,
        status: response.status,
        version: typeof body?.version === 'string' ? body.version : null,
      };
    });
    record(
      report,
      'extension-load:manifest',
      assertExtensionLoadManifest(manifest, {
        expectedUrl: `chrome-extension://${extensionId}/manifest.json`,
        declaredVersion,
      }),
    );

    // ---- baseHref: document.baseURI, and main.js resolved through it (E3) ----
    const panelFacts = await panelPage.evaluate(() => ({
      baseURI: document.baseURI,
      resolvedMain: new URL('main.js', document.baseURI).href,
    }));
    record(
      report,
      'baseHref:document-base',
      assertBaseHrefDocumentBase({
        baseURI: panelFacts.baseURI,
        expectedBase: `chrome-extension://${extensionId}/panel/`,
      }),
    );

    const mainFetch = await fetchFromPanelPage(
      panelPage,
      panelFacts.resolvedMain,
      DEADLINE_MS,
    );
    record(
      report,
      'baseHref:resolved-main',
      assertBaseHrefResolvedMain({
        baseURI: panelFacts.baseURI,
        resolvedUrl: panelFacts.resolvedMain,
        expectedUrl: `chrome-extension://${extensionId}/panel/main.js`,
        status: mainFetch.status,
        decodedBytes: mainFetch.decodedBytes,
        error: mainFetch.error,
      }),
    );

    // ---- panel bundle: every asset the committed entry names, fetched from the origin (E1) ----
    const named = entryAssetsOf(readFileSync(PANEL_HTML_PATH, 'utf8'));
    const fetched = await fetchEntryAssets(
      panelPage,
      panelFacts.baseURI,
      named,
      DEADLINE_MS,
    );
    record(
      report,
      'panel-bundle:entry-named-assets',
      assertPanelBundleEntryNamedAssets({
        entryName: ENTRY_REL,
        panelBase: panelFacts.baseURI,
        named,
        fetched,
      }),
    );

    // ---- relay: observe the re-emitted messages, then ask the ordinary tab ----
    await recordReemittedMessages(panelPage);

    const ordinaryPage = await context.newPage();
    const ordinaryResponse = await ordinaryPage.goto(tab.url, {
      waitUntil: 'load',
      timeout: DEADLINE_MS,
    });
    assert.equal(
      ordinaryResponse?.status(),
      200,
      `the ordinary-tab server answered ${String(ordinaryResponse?.status())} instead of 200, so the relay had no page to latch`,
    );

    const tabIds = await panelPage.evaluate(
      async ({
        ordinaryUrl,
        panelUrl,
      }: {
        ordinaryUrl: string;
        panelUrl: string;
      }) => {
        const chromeApi = (globalThis as any).chrome;
        const tabs = await new Promise<any[]>((resolve) =>
          chromeApi.tabs.query({}, (found: any[]) => resolve(found ?? [])),
        );
        const ordinary = tabs.find(
          (candidate: any) =>
            typeof candidate?.url === 'string' && candidate.url === ordinaryUrl,
        );
        const current = await new Promise<any>((resolve) =>
          chromeApi.tabs.getCurrent((found: any) => resolve(found ?? null)),
        );
        const panel =
          current !== null && typeof current?.id === 'number'
            ? current
            : tabs.find(
                (candidate: any) =>
                  typeof candidate?.url === 'string' &&
                  candidate.url === panelUrl,
              );
        return {
          ordinaryTabId:
            ordinary !== undefined && typeof ordinary.id === 'number'
              ? ordinary.id
              : null,
          panelTabId:
            panel !== undefined && typeof panel?.id === 'number'
              ? panel.id
              : null,
        };
      },
      { ordinaryUrl: tab.url, panelUrl },
    );
    assert.equal(
      typeof tabIds.ordinaryTabId,
      'number',
      `chrome.tabs.query({}) found no ordinary tab for ${tab.url}`,
    );
    assert.equal(
      typeof tabIds.panelTabId,
      'number',
      'chrome.tabs.getCurrent() named no tab id for the panel page',
    );
    assert.notEqual(
      tabIds.ordinaryTabId,
      tabIds.panelTabId,
      'the ordinary tab and the panel tab answered the same tab id',
    );

    // Poll the observable the relay emits at document_idle, with a deadline, before asking (E5).
    const latch = await waitForAngularDetected(
      panelPage,
      tabIds.ordinaryTabId,
      DEADLINE_MS,
    );
    assert.equal(
      latch.tabId,
      tabIds.ordinaryTabId,
      `the polled angular-detected carries tab id ${String(latch.tabId)} instead of the ordinary tab ${String(tabIds.ordinaryTabId)}`,
    );

    const ordinaryExchange = await requestState(
      panelPage,
      tabIds.ordinaryTabId,
      DEADLINE_MS,
    );
    record(
      report,
      'relay:state-request-ok',
      assertRelayStateRequestOk({
        tabId: tabIds.ordinaryTabId,
        tabUrl: tab.url,
        reply: ordinaryExchange.reply,
      }),
    );
    record(
      report,
      'relay:angular-detected-reemitted',
      assertRelayAngularDetectedReemitted({
        tabId: tabIds.ordinaryTabId,
        message: ordinaryExchange.detected,
      }),
    );

    // ---- relay: the same request naming the relay-less panel tab (E2) ----
    const panelReply = await requestStateReply(
      panelPage,
      tabIds.panelTabId,
      DEADLINE_MS,
    );
    const panelDetected = await panelPage.evaluate(
      ({ tabId }: { tabId: number }) => {
        const state = (globalThis as any).__m074Proof;
        return (state?.messages ?? []).filter(
          (message: any) =>
            message !== null &&
            typeof message === 'object' &&
            message.type === 'angular-detected' &&
            message.tabId === tabId,
        ).length;
      },
      { tabId: tabIds.panelTabId },
    );
    record(
      report,
      'relay:no-relay-refusal',
      assertRelayNoRelayRefusal({
        tabId: tabIds.panelTabId,
        tabUrl: panelUrl,
        reply: panelReply,
        angularDetectedMessages: panelDetected,
      }),
    );

    // ---- completeness: dropping any one assertion above reddens naming the id dropped ----
    assertAllAssertionsPresent(report);

    console.log(
      [
        `extension load: service worker ${serviceWorkerUrl} (id read from the URL), manifest ${manifest.manifestUrl} ${String(manifest.status)} version ${String(manifest.version)} (declared ${declaredVersion})`,
        `panel bundle: ${String(fetched.length)} entry-named asset(s) answered 200 with a non-empty body from the panel page`,
        `baseHref: document.baseURI ${panelFacts.baseURI}; main.js resolved to ${panelFacts.resolvedMain} and fetched ${String(mainFetch.status)} (${String(mainFetch.decodedBytes)} bytes)`,
        `relay: tab ${String(tabIds.ordinaryTabId)} answered ${JSON.stringify(ordinaryExchange.reply)}; re-emitted ${JSON.stringify(ordinaryExchange.detected)}; tab ${String(tabIds.panelTabId)} answered ${JSON.stringify(panelReply)}`,
        `report: ${String(report.length)} assertion(s), ${report.map((result) => result.id).join(', ')}`,
      ].join('\n'),
    );
  } finally {
    try {
      try {
        await closeExtensionRun(context, profileDir);
      } finally {
        assert.equal(
          existsSync(profileDir),
          false,
          `the run's throwaway profile ${profileDir} still exists after teardown`,
        );
      }
    } finally {
      if (served !== null) await closeServer(served.server);
    }
  }
});
