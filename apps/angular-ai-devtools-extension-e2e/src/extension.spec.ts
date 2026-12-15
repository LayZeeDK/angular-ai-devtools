/**
 * M074 T001 — measure the built extension as a browser loads it, and publish the one probe record.
 *
 * The extension is built output over a committed entry, so the probe runs after
 * `npx nx run angular-ai-devtools:build-extension` and reads only what the loaded browser answers
 * over its own `chrome-extension://` origin. It launches a headed persistent context over Playwright's
 * bundled Chromium with the unpacked extension loaded, waits on observables with deadlines (the
 * service-worker event, the panel document, the relay's re-emitted message), and serves one plain
 * Node `http` page carrying `[ng-version="20.0.0"]` for the relay exchange.
 *
 * The extension id is derived from the checkout path, so it is read from the service worker's URL
 * and never written as a literal. The record normalizes the extension id, the two tab ids and the
 * local server port so the same bytes hold in any checkout.
 *
 * The record is written only by its armed run:
 *
 *   M074_CAPTURE=1 npx playwright test --config apps/angular-ai-devtools-extension-e2e/playwright.config.mts apps/angular-ai-devtools-extension-e2e/src/extension.spec.ts
 *
 * A second armed run moves no byte, and the default run reads the record, asserts the live
 * normalized observations equal it and writes nothing.
 */
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { createServer, type Server } from 'node:http';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium, test } from '@playwright/test';

const ROOT = fileURLToPath(new URL('../../..', import.meta.url));
const RECORD_REL = 'research/raw/m074-extension-probe.json';
const RECORD_PATH = join(ROOT, ...RECORD_REL.split('/'));
const RECORDINGS_REL = 'scripts/recordings.json';
const RECORDINGS_PATH = join(ROOT, ...RECORDINGS_REL.split('/'));
const SUITE_REL =
  'apps/angular-ai-devtools-extension-e2e/src/extension.spec.ts';
const EXTENSION_DIR = join(ROOT, 'extension');
const PANEL_HTML_PATH = join(ROOT, 'extension', 'panel', 'index.html');
const MANIFEST_PATH = join(ROOT, 'extension', 'manifest.json');

const SCHEMA = 'm074-extension-probe/v1';
const MILESTONE = 'M074';
const TASK = 'T001';
const ARM = 'M074_CAPTURE=1';
const CAPTURE_COMMAND =
  'M074_CAPTURE=1 npx playwright test --config apps/angular-ai-devtools-extension-e2e/playwright.config.mts apps/angular-ai-devtools-extension-e2e/src/extension.spec.ts';
const CHECK_COMMAND =
  'npx playwright test --config apps/angular-ai-devtools-extension-e2e/playwright.config.mts apps/angular-ai-devtools-extension-e2e/src/extension.spec.ts';
const QUESTION =
  'What does the built extension answer once a real browser loads it headed from extension/ — its service worker, manifest, panel base and entry-named bundle, and the relay exchange with an ordinary tab?';
const READING =
  'the record is read back by its unarmed run, which re-observes the loaded extension and asserts every normalized observation equals these bytes while writing nothing; its head is held to capture.head rather than HEAD: the record states the commit it was captured at, and a later checkout compares the observations against this record rather than against its own head';

const DEADLINE_MS = 30_000;
const EXPECTED_MANIFEST_VERSION = '0.3.0';
const EXPECTED_NG_VERSION = '20.0.0';
const EXPECTED_ENTRY_ASSET_COUNT = 10;
const ARMED = String(process.env.M074_CAPTURE ?? '').trim() === '1';

/** @param {string | Buffer} bytes */
function sha256(bytes: string | Buffer): string {
  return createHash('sha256').update(bytes).digest('hex');
}

/** @param {unknown} record */
function canonical(record: unknown): string {
  return `${JSON.stringify(record, null, 2)}\n`;
}

/** @param {unknown} value */
function isObject(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function gitHead(): string {
  const sha = execFileSync('git', ['rev-parse', 'HEAD'], {
    cwd: ROOT,
    encoding: 'utf8',
  }).trim();
  assert.match(
    sha,
    /^[0-9a-f]{40}$/,
    `git rev-parse HEAD answered ${JSON.stringify(sha)} instead of one commit sha`,
  );
  return sha;
}

type AssetKind = 'stylesheet' | 'modulepreload' | 'script';

interface EntryAssetSpec {
  kind: AssetKind;
  name: string;
}

/** Every stylesheet, modulepreload and script the committed panel entry names, in document order. */
function entryAssetsOf(html: string): EntryAssetSpec[] {
  const assets: EntryAssetSpec[] = [];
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

function removeProfile(directory: string): void {
  let lastError: unknown = null;
  for (let attempt = 0; attempt < 10; attempt += 1) {
    try {
      rmSync(directory, {
        recursive: true,
        force: true,
        maxRetries: 5,
        retryDelay: 200,
      });
      return;
    } catch (error) {
      lastError = error;
      const code = (error as { code?: string }).code;
      if (code !== 'EPERM' && code !== 'EBUSY' && code !== 'ENOTEMPTY') {
        throw error;
      }
    }
  }
  throw lastError instanceof Error ? lastError : new Error(String(lastError));
}

async function serveOrdinaryTab(): Promise<{
  server: Server;
  port: number;
  url: string;
}> {
  const server = createServer((_request, response) => {
    response.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
    response.end(
      `<!doctype html><html><body><app-root ng-version="${EXPECTED_NG_VERSION}">ordinary tab</app-root></body></html>`,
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

async function waitForExtensionWorker(
  context: {
    serviceWorkers: () => Array<{ url: () => string }>;
    waitForEvent: (
      event: 'serviceworker',
      options: { timeout: number },
    ) => Promise<{ url: () => string }>;
  },
  timeoutMs: number,
): Promise<{ url: () => string }> {
  const existing = context
    .serviceWorkers()
    .find((candidate) =>
      /^chrome-extension:\/\/[a-p]{32}\/background\.js$/.test(candidate.url()),
    );
  if (existing !== undefined) return existing;
  return context.waitForEvent('serviceworker', { timeout: timeoutMs });
}

async function fetchEntryAssets(
  panelPage: {
    evaluate: <T>(fn: (arg: any) => T | Promise<T>, arg: any) => Promise<T>;
  },
  baseURI: string,
  assets: EntryAssetSpec[],
  timeoutMs: number,
): Promise<
  Array<{
    kind: AssetKind;
    name: string;
    url: string;
    status: number;
    decodedBytes: number;
  }>
> {
  return panelPage.evaluate(
    async ({
      baseURI,
      assets,
      timeoutMs,
    }: {
      baseURI: string;
      assets: EntryAssetSpec[];
      timeoutMs: number;
    }) => {
      const out: Array<{
        kind: AssetKind;
        name: string;
        url: string;
        status: number;
        decodedBytes: number;
      }> = [];
      for (const asset of assets) {
        const url = new URL(asset.name, baseURI).href;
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
          });
        } finally {
          clearTimeout(timer);
        }
      }
      return out;
    },
    { baseURI, assets, timeoutMs },
  );
}

async function waitForRelayLatch(
  panelPage: {
    evaluate: <T>(fn: (arg: any) => T | Promise<T>, arg: any) => Promise<T>;
  },
  timeoutMs: number,
): Promise<{ type: string; version: string; tabId: number }> {
  return panelPage.evaluate(
    ({
      timeoutMs,
      expectedVersion,
    }: {
      timeoutMs: number;
      expectedVersion: string;
    }) =>
      new Promise<{ type: string; version: string; tabId: number }>(
        (resolve, reject) => {
          const state = (globalThis as any).__m074Bridge;
          const matches = (message: any) =>
            message !== null &&
            typeof message === 'object' &&
            message.type === 'angular-detected' &&
            message.version === expectedVersion &&
            typeof message.tabId === 'number';
          const existing = state.messages.find(matches);
          if (existing !== undefined) {
            resolve(existing);
            return;
          }
          const waiter: {
            predicate: (message: any) => boolean;
            resolve: (message: any) => void;
            timer: ReturnType<typeof setTimeout> | undefined;
          } = { predicate: matches, resolve, timer: undefined };
          waiter.timer = setTimeout(() => {
            state.waiters = state.waiters.filter(
              (entry: unknown) => entry !== waiter,
            );
            reject(
              new Error(
                `deadline after ${timeoutMs} ms waiting for the relay's angular-detected observable`,
              ),
            );
          }, timeoutMs);
          state.waiters.push(waiter);
        },
      ),
    { timeoutMs, expectedVersion: EXPECTED_NG_VERSION },
  );
}

async function requestState(
  panelPage: {
    evaluate: <T>(fn: (arg: any) => T | Promise<T>, arg: any) => Promise<T>;
  },
  tabId: number,
  timeoutMs: number,
): Promise<{ reply: any; detected: any }> {
  return panelPage.evaluate(
    ({ tabId, timeoutMs }: { tabId: number; timeoutMs: number }) =>
      new Promise<{ reply: any; detected: any }>((resolve, reject) => {
        const chromeApi = (globalThis as any).chrome;
        let reply: any = null;
        let detected: any = null;
        let finished = false;
        let timer: ReturnType<typeof setTimeout>;
        const cleanup = () => {
          clearTimeout(timer);
          chromeApi.runtime.onMessage.removeListener(listener);
        };
        const done = () => {
          if (finished) return;
          finished = true;
          cleanup();
          resolve({ reply, detected });
        };
        const maybeDone = () => {
          if (reply !== null && (reply.ok !== true || detected !== null)) {
            done();
          }
        };
        const listener = (message: any) => {
          if (
            detected === null &&
            message !== null &&
            typeof message === 'object' &&
            message.type === 'angular-detected' &&
            message.tabId === tabId
          ) {
            detected = {
              type: message.type,
              version: message.version,
              tabId: message.tabId,
            };
            maybeDone();
          }
        };
        timer = setTimeout(() => {
          if (finished) return;
          finished = true;
          cleanup();
          reject(
            new Error(
              `deadline after ${timeoutMs} ms waiting for the angular-ai:state-request reply and re-emitted angular-detected for tab ${tabId}`,
            ),
          );
        }, timeoutMs);
        chromeApi.runtime.onMessage.addListener(listener);
        chromeApi.runtime.sendMessage(
          { type: 'angular-ai:state-request', tabId },
          (response: any) => {
            reply = response ?? null;
            maybeDone();
          },
        );
      }),
    { tabId, timeoutMs },
  );
}

function withExtensionPlaceholder(url: string, extensionId: string): string {
  return url
    .split(`chrome-extension://${extensionId}`)
    .join('chrome-extension://<id>');
}

async function observeLoadedExtension(): Promise<{
  observations: Record<string, any>;
}> {
  const tmpRoot = join(ROOT, 'tmp');
  mkdirSync(tmpRoot, { recursive: true });
  const profileDir = mkdtempSync(join(tmpRoot, 'm074-extension-probe-'));
  const served = await serveOrdinaryTab();
  let context: any = null;
  try {
    context = await chromium.launchPersistentContext(profileDir, {
      headless: false,
      timeout: DEADLINE_MS,
      args: [
        `--disable-extensions-except=${EXTENSION_DIR}`,
        `--load-extension=${EXTENSION_DIR}`,
      ],
    });
    const worker = await waitForExtensionWorker(context, DEADLINE_MS);
    const workerUrl = worker.url();
    const idMatch = /^chrome-extension:\/\/([a-p]{32})\/background\.js$/.exec(
      workerUrl,
    );
    assert.ok(
      idMatch !== null,
      `the service worker URL ${JSON.stringify(workerUrl)} does not match chrome-extension://<id>/background.js with an a-p id`,
    );
    const extensionId = String(idMatch[1]);

    const panelUrl = `chrome-extension://${extensionId}/panel/index.html`;
    const panelPage = await context.newPage();
    const panelResponse = await panelPage.goto(panelUrl, {
      waitUntil: 'load',
      timeout: DEADLINE_MS,
    });
    assert.equal(
      panelResponse?.status(),
      200,
      `the panel document ${panelUrl} answered ${String(panelResponse?.status())} instead of 200`,
    );

    const manifestFacts = await panelPage.evaluate(async () => {
      const chromeApi = (globalThis as any).chrome;
      if (
        chromeApi?.runtime === undefined ||
        typeof chromeApi.runtime.getURL !== 'function'
      ) {
        throw new Error('the panel page has no chrome.runtime.getURL');
      }
      const url = chromeApi.runtime.getURL('manifest.json');
      const response = await fetch(url);
      const body = await response.json();
      return {
        url,
        status: response.status,
        version: typeof body?.version === 'string' ? body.version : null,
      };
    });
    assert.equal(
      manifestFacts.url,
      `chrome-extension://${extensionId}/manifest.json`,
      `chrome.runtime.getURL('manifest.json') answered ${JSON.stringify(manifestFacts.url)}`,
    );
    assert.equal(
      manifestFacts.status,
      200,
      `manifest.json answered ${String(manifestFacts.status)} instead of 200`,
    );
    assert.equal(
      manifestFacts.version,
      EXPECTED_MANIFEST_VERSION,
      `manifest.json carries version ${JSON.stringify(manifestFacts.version)} instead of ${JSON.stringify(EXPECTED_MANIFEST_VERSION)}`,
    );
    const diskManifest = JSON.parse(readFileSync(MANIFEST_PATH, 'utf8'));
    assert.equal(
      manifestFacts.version,
      diskManifest.version,
      'the loaded manifest version is not the version extension/manifest.json declares',
    );

    const panelFacts = await panelPage.evaluate(() => ({
      baseURI: document.baseURI,
      resolvedMain: new URL('main.js', document.baseURI).href,
    }));
    assert.equal(
      panelFacts.baseURI,
      `chrome-extension://${extensionId}/panel/`,
      `document.baseURI is ${JSON.stringify(panelFacts.baseURI)} instead of the extension panel base`,
    );
    assert.equal(
      panelFacts.resolvedMain,
      `chrome-extension://${extensionId}/panel/main.js`,
      `main.js resolves to ${JSON.stringify(panelFacts.resolvedMain)} instead of chrome-extension://<id>/panel/main.js`,
    );

    const entryAssets = entryAssetsOf(readFileSync(PANEL_HTML_PATH, 'utf8'));
    assert.equal(
      entryAssets.length,
      EXPECTED_ENTRY_ASSET_COUNT,
      `extension/panel/index.html names ${String(entryAssets.length)} script(s) and stylesheet(s), not ${String(EXPECTED_ENTRY_ASSET_COUNT)}`,
    );
    assert.equal(
      entryAssets.filter((asset) => asset.kind === 'stylesheet').length,
      1,
      'extension/panel/index.html does not name exactly one stylesheet',
    );
    assert.equal(
      entryAssets.filter((asset) => asset.kind === 'modulepreload').length,
      8,
      'extension/panel/index.html does not name eight modulepreload scripts',
    );
    assert.equal(
      entryAssets.filter(
        (asset) => asset.kind === 'script' && asset.name === 'main.js',
      ).length,
      1,
      'extension/panel/index.html does not name main.js as one script',
    );

    const fetchedAssets = await fetchEntryAssets(
      panelPage,
      panelFacts.baseURI,
      entryAssets,
      DEADLINE_MS,
    );
    for (const asset of fetchedAssets) {
      assert.ok(
        asset.url.startsWith(`chrome-extension://${extensionId}/panel/`),
        `the entry asset ${asset.name} resolved to ${asset.url}, outside the extension's /panel/ path`,
      );
      assert.equal(
        asset.status,
        200,
        `${asset.url} answered ${String(asset.status)} instead of 200`,
      );
      assert.ok(asset.decodedBytes > 0, `${asset.url} answered an empty body`);
    }
    const mainAsset = fetchedAssets.find(
      (asset) => asset.kind === 'script' && asset.name === 'main.js',
    );
    const stylesAsset = fetchedAssets.find(
      (asset) => asset.kind === 'stylesheet' && asset.name === 'styles.css',
    );
    assert.ok(
      mainAsset !== undefined,
      'the entry-named main.js was not fetched',
    );
    assert.ok(
      stylesAsset !== undefined,
      'the entry-named styles.css was not fetched',
    );
    assert.equal(
      mainAsset.url,
      panelFacts.resolvedMain,
      'the fetched main.js URL is not the URL document.baseURI resolved',
    );

    await panelPage.evaluate(() => {
      const chromeApi = (globalThis as any).chrome;
      const state = { messages: [] as any[], waiters: [] as any[] };
      (globalThis as any).__m074Bridge = state;
      chromeApi.runtime.onMessage.addListener((message: any) => {
        state.messages.push(message);
        for (const waiter of [...state.waiters]) {
          if (waiter.predicate(message)) {
            state.waiters = state.waiters.filter(
              (entry: unknown) => entry !== waiter,
            );
            clearTimeout(waiter.timer);
            waiter.resolve(message);
          }
        }
      });
    });

    const ordinaryPage = await context.newPage();
    const ordinaryResponse = await ordinaryPage.goto(served.url, {
      waitUntil: 'load',
      timeout: DEADLINE_MS,
    });
    assert.equal(
      ordinaryResponse?.status(),
      200,
      `the ordinary-tab server answered ${String(ordinaryResponse?.status())} instead of 200`,
    );

    const latch = await waitForRelayLatch(panelPage, DEADLINE_MS);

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
          (tab: any) => typeof tab?.url === 'string' && tab.url === ordinaryUrl,
        );
        const current = await new Promise<any>((resolve) =>
          chromeApi.tabs.getCurrent((tab: any) => resolve(tab ?? null)),
        );
        const panel =
          current !== null && typeof current?.id === 'number'
            ? current
            : tabs.find(
                (tab: any) =>
                  typeof tab?.url === 'string' && tab.url === panelUrl,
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
      { ordinaryUrl: served.url, panelUrl },
    );
    assert.equal(
      typeof tabIds.ordinaryTabId,
      'number',
      `chrome.tabs.query({}) found no ordinary tab for ${served.url}`,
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
    assert.equal(
      latch.tabId,
      tabIds.ordinaryTabId,
      'the relay latched a tab id other than the ordinary tab chrome.tabs.query named',
    );

    const ordinaryExchange = await requestState(
      panelPage,
      tabIds.ordinaryTabId,
      DEADLINE_MS,
    );
    assert.deepEqual(
      ordinaryExchange.reply,
      { ok: true },
      `the ordinary tab's angular-ai:state-request answered ${JSON.stringify(ordinaryExchange.reply)} instead of { ok: true }`,
    );
    assert.ok(
      ordinaryExchange.detected !== null,
      'the ordinary tab request re-emitted no angular-detected message',
    );
    assert.equal(
      ordinaryExchange.detected.type,
      'angular-detected',
      'the re-emitted message is not angular-detected',
    );
    assert.equal(
      ordinaryExchange.detected.version,
      EXPECTED_NG_VERSION,
      `the re-emitted angular-detected carries version ${JSON.stringify(ordinaryExchange.detected.version)} instead of ${JSON.stringify(EXPECTED_NG_VERSION)}`,
    );
    assert.equal(
      ordinaryExchange.detected.tabId,
      tabIds.ordinaryTabId,
      'the re-emitted angular-detected does not carry the ordinary tab id',
    );

    const panelExchange = await requestState(
      panelPage,
      tabIds.panelTabId,
      DEADLINE_MS,
    );
    assert.equal(
      panelExchange.detected,
      null,
      'the panel tab, which carries no relay, re-emitted an angular-detected',
    );
    assert.equal(
      panelExchange.reply?.ok,
      false,
      `the panel tab's angular-ai:state-request answered ${JSON.stringify(panelExchange.reply)} instead of a refusal`,
    );
    assert.equal(
      panelExchange.reply?.reason,
      `angular-ai:state-request: no relay answered for tab ${tabIds.panelTabId}`,
      `the no-relay refusal is ${JSON.stringify(panelExchange.reply?.reason)}`,
    );

    const observations = {
      extension: {
        serviceWorkerUrl: withExtensionPlaceholder(workerUrl, extensionId),
        manifest: {
          url: withExtensionPlaceholder(manifestFacts.url, extensionId),
          status: manifestFacts.status,
          version: manifestFacts.version,
        },
      },
      panel: {
        url: 'chrome-extension://<id>/panel/index.html',
        status: panelResponse?.status() ?? null,
        baseURI: withExtensionPlaceholder(panelFacts.baseURI, extensionId),
        resolvedMain: withExtensionPlaceholder(
          panelFacts.resolvedMain,
          extensionId,
        ),
        main: {
          url: withExtensionPlaceholder(mainAsset.url, extensionId),
          status: mainAsset.status,
          decodedBytes: mainAsset.decodedBytes,
        },
        styles: {
          url: withExtensionPlaceholder(stylesAsset.url, extensionId),
          status: stylesAsset.status,
          decodedBytes: stylesAsset.decodedBytes,
        },
        entryNamedAssetCount: fetchedAssets.length,
        entryNamedAssets: fetchedAssets.map((asset) => ({
          kind: asset.kind,
          name: asset.name,
          url: withExtensionPlaceholder(asset.url, extensionId),
          status: asset.status,
          decodedBytes: asset.decodedBytes,
          nonEmpty: asset.decodedBytes > 0,
        })),
      },
      relay: {
        ordinaryTab: {
          url: 'http://127.0.0.1:<port>/',
          ngVersion: EXPECTED_NG_VERSION,
          request: { type: 'angular-ai:state-request', tabId: '<tabId>' },
          reply: { ok: ordinaryExchange.reply.ok },
          angularDetected: {
            type: ordinaryExchange.detected.type,
            version: ordinaryExchange.detected.version,
            tabId: '<tabId>',
          },
        },
        panelTab: {
          url: 'chrome-extension://<id>/panel/index.html',
          request: {
            type: 'angular-ai:state-request',
            tabId: '<panelTabId>',
          },
          reply: {
            ok: panelExchange.reply.ok,
            reason: String(panelExchange.reply.reason)
              .split(String(tabIds.panelTabId))
              .join('<panelTabId>'),
          },
        },
      },
    };

    const serialized = JSON.stringify(observations);
    assert.ok(
      !serialized.includes(extensionId),
      'the normalized observations still carry the raw extension id',
    );
    assert.ok(
      !serialized.includes(`127.0.0.1:${served.port}`),
      'the normalized observations still carry the raw local server port',
    );

    return { observations };
  } finally {
    if (context !== null) {
      await context.close().catch(() => undefined);
    }
    await closeServer(served.server);
    removeProfile(profileDir);
  }
}

function buildRecord(
  observations: Record<string, any>,
  head: string,
): Record<string, any> {
  assert.match(
    head,
    /^[0-9a-f]{40}$/,
    `capture.head is ${JSON.stringify(head)} instead of one full commit sha`,
  );
  return {
    schema: SCHEMA,
    milestone: MILESTONE,
    task: TASK,
    question: QUESTION,
    capture: {
      command: CAPTURE_COMMAND,
      check: CHECK_COMMAND,
      head,
      reading: READING,
    },
    ...observations,
  };
}

function assertRecordShape(record: any): void {
  assert.equal(
    record.schema,
    SCHEMA,
    `the record schema is ${JSON.stringify(record.schema)}`,
  );
  assert.equal(
    record.milestone,
    MILESTONE,
    `the record milestone is ${JSON.stringify(record.milestone)}`,
  );
  assert.equal(
    record.task,
    TASK,
    `the record task is ${JSON.stringify(record.task)}`,
  );
  assert.equal(
    record.capture?.command,
    CAPTURE_COMMAND,
    `capture.command is ${JSON.stringify(record.capture?.command)}`,
  );
  assert.equal(
    record.capture?.check,
    CHECK_COMMAND,
    `capture.check is ${JSON.stringify(record.capture?.check)}`,
  );
  assert.match(
    String(record.capture?.head),
    /^[0-9a-f]{40}$/,
    `capture.head is ${JSON.stringify(record.capture?.head)}`,
  );
  assert.match(
    String(record.capture?.reading),
    /held to capture\.head rather than HEAD/i,
    'capture.reading must state that the head is held to capture.head rather than HEAD',
  );
  assert.equal(
    record.extension?.serviceWorkerUrl,
    'chrome-extension://<id>/background.js',
    `extension.serviceWorkerUrl is ${JSON.stringify(record.extension?.serviceWorkerUrl)}`,
  );
  assert.equal(
    record.extension?.manifest?.status,
    200,
    'extension.manifest.status is not 200',
  );
  assert.equal(
    record.extension?.manifest?.version,
    EXPECTED_MANIFEST_VERSION,
    `extension.manifest.version is ${JSON.stringify(record.extension?.manifest?.version)}`,
  );
  assert.equal(
    record.panel?.baseURI,
    'chrome-extension://<id>/panel/',
    `panel.baseURI is ${JSON.stringify(record.panel?.baseURI)}`,
  );
  assert.equal(
    record.panel?.resolvedMain,
    'chrome-extension://<id>/panel/main.js',
    `panel.resolvedMain is ${JSON.stringify(record.panel?.resolvedMain)}`,
  );
  const assets = Array.isArray(record.panel?.entryNamedAssets)
    ? record.panel.entryNamedAssets
    : [];
  assert.equal(
    assets.length,
    EXPECTED_ENTRY_ASSET_COUNT,
    `panel.entryNamedAssets carries ${String(assets.length)} row(s) instead of ${String(EXPECTED_ENTRY_ASSET_COUNT)}`,
  );
  for (const asset of assets) {
    assert.equal(
      asset.status,
      200,
      `panel.entryNamedAssets ${String(asset.name)} status is ${String(asset.status)}`,
    );
    assert.equal(
      asset.nonEmpty,
      true,
      `panel.entryNamedAssets ${String(asset.name)} body is empty`,
    );
  }
  assert.deepEqual(
    record.relay?.ordinaryTab?.reply,
    { ok: true },
    `relay.ordinaryTab.reply is ${JSON.stringify(record.relay?.ordinaryTab?.reply)}`,
  );
  assert.equal(
    record.relay?.ordinaryTab?.angularDetected?.version,
    EXPECTED_NG_VERSION,
    `relay.ordinaryTab.angularDetected.version is ${JSON.stringify(record.relay?.ordinaryTab?.angularDetected?.version)}`,
  );
  assert.equal(
    record.relay?.ordinaryTab?.angularDetected?.tabId,
    '<tabId>',
    `relay.ordinaryTab.angularDetected.tabId is ${JSON.stringify(record.relay?.ordinaryTab?.angularDetected?.tabId)}`,
  );
  assert.equal(
    record.relay?.panelTab?.reply?.reason,
    'angular-ai:state-request: no relay answered for tab <panelTabId>',
    `relay.panelTab.reply.reason is ${JSON.stringify(record.relay?.panelTab?.reply?.reason)}`,
  );
}

function firstDifference(left: unknown, right: unknown, at: string): string {
  if (Array.isArray(left) || Array.isArray(right)) {
    if (!Array.isArray(left) || !Array.isArray(right)) {
      return `${at}: ${JSON.stringify(left)} -> ${JSON.stringify(right)}`;
    }
    if (left.length !== right.length) {
      return `${at}: ${String(left.length)} row(s) -> ${String(right.length)} row(s)`;
    }
    for (let index = 0; index < left.length; index += 1) {
      const found = firstDifference(
        left[index],
        right[index],
        `${at}[${String(index)}]`,
      );
      if (found !== '') return found;
    }
    return '';
  }
  if (isObject(left) || isObject(right)) {
    if (!isObject(left) || !isObject(right)) {
      return `${at}: ${JSON.stringify(left)} -> ${JSON.stringify(right)}`;
    }
    const keys = [
      ...new Set([...Object.keys(left), ...Object.keys(right)]),
    ].sort();
    for (const key of keys) {
      const found = firstDifference(
        left[key],
        right[key],
        at === '' ? key : `${at}.${key}`,
      );
      if (found !== '') return found;
    }
    return '';
  }
  if (Object.is(left, right)) return '';
  return `${at}: ${JSON.stringify(left)} -> ${JSON.stringify(right)}`;
}

function assertRecordMatches(recorded: unknown, live: unknown): void {
  const difference = firstDifference(recorded, live, '');
  if (difference !== '') {
    throw new Error(
      `${RECORD_REL} is not what this head observes: ${difference} — re-capture with ${CAPTURE_COMMAND}`,
    );
  }
}

type WriteText = (path: string, data: string, encoding: 'utf8') => void;

function writeWhenMoved(
  path: string,
  candidate: string,
  write: WriteText = writeFileSync,
): boolean {
  const before = existsSync(path) ? readFileSync(path, 'utf8') : null;
  if (before === candidate) return false;
  write(path, candidate, 'utf8');
  return true;
}

function writeArmedRecord(path: string, candidate: string): boolean {
  if (!ARMED) {
    throw new Error(`refused: ${RECORD_REL} is written only under ${ARM}`);
  }
  return writeWhenMoved(path, candidate);
}

test.setTimeout(120_000);

test('the loaded extension is measured and the published record matches every normalized observation', async () => {
  const { observations } = await observeLoadedExtension();
  const exists = existsSync(RECORD_PATH);
  if (ARMED) {
    const candidate = canonical(buildRecord(observations, gitHead()));
    assertRecordShape(JSON.parse(candidate));
    writeArmedRecord(RECORD_PATH, candidate);
    const written = readFileSync(RECORD_PATH, 'utf8');
    assert.equal(
      written,
      candidate,
      `${RECORD_REL} on disk is not the candidate the armed run derived`,
    );
    console.log(
      `armed run: ${RECORD_REL} is ${String(Buffer.byteLength(written, 'utf8'))} bytes, sha256 ${sha256(written)}`,
    );
  } else {
    assert.ok(
      exists,
      `${RECORD_REL} is missing - capture it with ${CAPTURE_COMMAND}`,
    );
    const before = readFileSync(RECORD_PATH);
    const record = JSON.parse(before.toString('utf8'));
    assertRecordShape(record);
    const live = buildRecord(observations, String(record.capture.head));
    assertRecordMatches(record, live);
    assert.ok(
      readFileSync(RECORD_PATH).equals(before),
      `${RECORD_REL} moved during an unarmed run, and the unarmed run is a read`,
    );
  }
  const text = readFileSync(RECORD_PATH, 'utf8');
  assert.ok(
    text.includes('chrome-extension://<id>/background.js'),
    'the record does not carry the normalized service worker URL',
  );
  assert.ok(
    text.includes('chrome-extension://<id>/panel/'),
    'the record does not carry the normalized panel base',
  );
  assert.ok(
    !/chrome-extension:\/\/[a-p]{32}\//.test(text),
    'the record still carries a raw extension id',
  );
  assert.ok(
    !/http:\/\/127\.0\.0\.1:\d+\//.test(text),
    'the record still carries a raw local server port',
  );
});

test('the record is canonical, carries its capture contract, and states its head as held', () => {
  const text = readFileSync(RECORD_PATH, 'utf8');
  const record = JSON.parse(text);
  assertRecordShape(record);
  assert.equal(
    text,
    canonical(record),
    `${RECORD_REL} is not the canonical serialisation of its own record`,
  );
  assert.match(
    String(record.capture.reading),
    /read back/,
    'capture.reading does not state that the record is read back',
  );
  assert.match(
    String(record.capture.reading),
    /held to capture\.head rather than HEAD/i,
    'capture.reading does not state that the head is held to capture.head rather than HEAD',
  );
});

test('the record is a row of scripts/recordings.json naming this suite and the M074 arm', () => {
  const rows = JSON.parse(readFileSync(RECORDINGS_PATH, 'utf8'));
  assert.ok(Array.isArray(rows), `${RECORDINGS_REL} is not an array`);
  const row = rows.find(
    (candidate: any) => candidate?.recording === RECORD_REL,
  );
  assert.ok(
    row !== undefined,
    `${RECORDINGS_REL} carries no row for ${RECORD_REL}`,
  );
  assert.equal(
    row.suite,
    SUITE_REL,
    `the ${RECORD_REL} row names suite ${JSON.stringify(row.suite)}`,
  );
  assert.equal(
    row.arm,
    ARM,
    `the ${RECORD_REL} row names arm ${JSON.stringify(row.arm)}`,
  );
});

test('a mutant record that moves one normalized observation reddens the pin, naming the field', () => {
  const record = JSON.parse(readFileSync(RECORD_PATH, 'utf8'));
  const live = JSON.parse(JSON.stringify(record));
  assertRecordMatches(record, live);
  const mutant = JSON.parse(JSON.stringify(record));
  mutant.panel.resolvedMain = 'chrome-extension://<id>/panel/other-main.js';
  let failure: Error | null = null;
  try {
    assertRecordMatches(mutant, live);
  } catch (error) {
    failure = error instanceof Error ? error : new Error(String(error));
  }
  assert.ok(
    failure !== null,
    'the mutant passed the pin, so the mutation is not caught',
  );
  assert.ok(
    failure.message.includes('panel.resolvedMain'),
    `the mutant reddened without naming panel.resolvedMain: ${failure.message}`,
  );
  assert.ok(
    failure.message.includes(CAPTURE_COMMAND),
    'the mutant failure does not name the re-capture command',
  );
  assertRecordMatches(record, live);
  console.log(`mutant panel.resolvedMain -> ${failure.message.split('\n')[0]}`);
});

test('the writer leaves a candidate equal to the record unwritten, and writes only when a value moved', () => {
  const current = readFileSync(RECORD_PATH, 'utf8');
  let calls = 0;
  const spy: WriteText = () => {
    calls += 1;
  };
  assert.equal(
    writeWhenMoved(RECORD_PATH, current, spy),
    false,
    'a candidate equal to the record was written',
  );
  assert.equal(
    calls,
    0,
    'the writer called write for a candidate that moved no byte',
  );
  assert.equal(
    writeWhenMoved(RECORD_PATH, `${current}\n`, spy),
    true,
    'a moved candidate was not written',
  );
  assert.equal(
    calls,
    1,
    'the writer did not call write once for a moved candidate',
  );
  assert.equal(
    readFileSync(RECORD_PATH, 'utf8'),
    current,
    'the writer test touched the record on disk',
  );
});
