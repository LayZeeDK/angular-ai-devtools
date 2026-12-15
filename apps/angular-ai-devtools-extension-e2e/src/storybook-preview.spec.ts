/**
 * M075 T001/T006 — measure what a page carrying the Storybook global and the loaded extension show
 * at this head, observe the answer the reading path announces in the loaded browser, and publish
 * the one record every later task reads.
 *
 * No Storybook application, package or configuration exists in this repository, so the pages this
 * milestone measures are fixture pages this spec serves itself from a plain Node `http` server
 * bound to `127.0.0.1:0`. `/iframe.html?id=storybook-fixture--default` assigns
 * `window.__STORYBOOK_PREVIEW__` to an object whose `storyStore` carries the story index the
 * record stores verbatim; `/plain` carries no such global; `/iframe.html?id=example--default` is a
 * page served at a Storybook-looking URL that carries no global; and
 * `/iframe.html?id=storybook-fixture--unreadable` carries the global with no readable story index.
 * Nothing of `spikes/ng222-app` is read or written, and no page-side addon, decorator or export is
 * added.
 *
 * The run launches a headed persistent context over Playwright's bundled Chromium through
 * `openExtensionContext` from `./extension-context.ts` (the guarded helper that refuses a shared
 * profile before launch), takes the extension id from the service worker's URL and never from a
 * literal, and attaches `DEVTOOLS_PANEL_LIMIT` as its one annotation. Every wait is on an
 * observable under a deadline; the spec carries no fixed sleep.
 *
 * What is measured, in a loaded browser:
 *
 *   the world split     the same expression, `typeof globalThis.__STORYBOOK_PREVIEW__`, read
 *                       through `chrome.scripting.executeScript` in the `MAIN` world answers the
 *                       global and in the `ISOLATED` world answers `undefined`, on one tab — the
 *                       premise C2 states, measured rather than quoted from the manifest;
 *   the manifest        the loaded extension's own manifest, fetched through
 *                       `chrome.runtime.getURL`, with its three content-script declarations as
 *                       measured: the files, the world, and `all_frames` absent from every one;
 *   what is published   `chrome.tabs.query` names the fixture tabs, a `chrome.runtime.onMessage`
 *                       listener is registered before the fixture tabs load, the
 *                       `angular-ai:state-request` for the fixture tab answers `{ ok: true }` and
 *                       the re-emitted `angular-detected` arrives for that tab's id; and the
 *                       re-broadcast `angular-ai:storybook-index` answer arrives for each of the
 *                       four fixture pages with that page's own tab id — the index answer for the
 *                       page carrying the global, the named absence for the plain page and for
 *                       the `iframe.html?id=` page carrying no global, and the index-unreadable
 *                       reason for the page whose global carries no readable index.
 *
 * The record normalizes the extension id, the tab ids and the fixture port to placeholders, so its
 * bytes hold in any checkout. It is written only by its armed run:
 *
 *   M075_CAPTURE=1 npx playwright test apps/angular-ai-devtools-extension-e2e/src/storybook-preview.spec.ts --config apps/angular-ai-devtools-extension-e2e/playwright.config.mts
 *
 * A second armed run moves no byte, and the default run reads the record, asserts the live
 * normalized observations equal it and writes nothing.
 */
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { createServer, type Server } from 'node:http';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium, test } from '@playwright/test';
import { DEVTOOLS_PANEL_LIMIT } from './devtools-limit.ts';
import {
  closeExtensionRun,
  extensionWorkerId,
  openExtensionContext,
  waitForServiceWorker,
} from './extension-context.ts';
import { createThrowawayProfile } from './profile-guard.ts';

const ROOT = fileURLToPath(new URL('../../..', import.meta.url));
const RECORD_REL = 'research/raw/m075-storybook-preview.json';
const RECORD_PATH = join(ROOT, ...RECORD_REL.split('/'));
const RECORDINGS_REL = 'scripts/recordings.json';
const RECORDINGS_PATH = join(ROOT, ...RECORDINGS_REL.split('/'));
const SUITE_REL =
  'apps/angular-ai-devtools-extension-e2e/src/storybook-preview.spec.ts';
const EXTENSION_DIR = join(ROOT, 'extension');
const MANIFEST_PATH = join(ROOT, 'extension', 'manifest.json');

const SCHEMA = 'm075-storybook-preview/v1';
const MILESTONE = 'M075';
const TASK = 'T001';
const ARM = 'M075_CAPTURE=1';
const CAPTURE_COMMAND =
  'M075_CAPTURE=1 npx playwright test apps/angular-ai-devtools-extension-e2e/src/storybook-preview.spec.ts --config apps/angular-ai-devtools-extension-e2e/playwright.config.mts';
const CHECK_COMMAND =
  'npx playwright test apps/angular-ai-devtools-extension-e2e/src/storybook-preview.spec.ts --config apps/angular-ai-devtools-extension-e2e/playwright.config.mts';
const QUESTION =
  'What does a page carrying the Storybook global and the loaded extension show at this head — which world reads window.__STORYBOOK_PREVIEW__, which content scripts the manifest declares and in which world, what the extension publishes for that tab over chrome.runtime, and does any angular-ai:storybook-index message reach an extension page?';
const READING =
  'the record is read back by its unarmed run, which re-measures the same four fixture pages and the same loaded extension and asserts every normalized observation equals these bytes while writing nothing; its head is held to capture.head rather than HEAD: the record states the commit it was captured at, and a later checkout compares the observations against this record rather than against its own head';

const DEADLINE_MS = 30_000;
const EXPECTED_NG_VERSION = '20.0.0';
const EXPECTED_CONTENT_SCRIPT_COUNT = 3;
const EXPECTED_CONTENT_SCRIPT_WORLDS = ['ISOLATED', 'MAIN', 'ISOLATED'];
const EXPECTED_CONTENT_SCRIPT_RUN_AT = [
  'document_idle',
  'document_idle',
  'document_start',
];
const STORYBOOK_GLOBAL_NAME = 'window.__STORYBOOK_PREVIEW__';
const WORLD_EXPRESSION = 'typeof globalThis.__STORYBOOK_PREVIEW__';
const STORYBOOK_INDEX_MESSAGE = 'angular-ai:storybook-index';
const STORYBOOK_FIXTURE_PATH = '/iframe.html?id=storybook-fixture--default';
const PLAIN_PATH = '/plain';
const IFRAME_URL_ONLY_PATH = '/iframe.html?id=example--default';
const UNREADABLE_FIXTURE_PATH = '/iframe.html?id=storybook-fixture--unreadable';

/** The three join states, the two reason words the fixture pages answer, and the six answer keys. */
const STATE_INDEX = 'index';
const STATE_STORYBOOK_ABSENT = 'storybook-absent';
const STATE_INDEX_UNREADABLE = 'index-unreadable';
const REASON_NO_GLOBAL = 'no-storybook-preview-global';
const REASON_INDEX_UNREADABLE = 'story-index-unreadable';
const ANSWER_FIELDS = [
  'count',
  'observed',
  'reason',
  'source',
  'state',
  'stories',
];
const ARMED = String(process.env.M075_CAPTURE ?? '').trim() === '1';

/**
 * The story index the fixture page's main frame assigns to
 * `window.__STORYBOOK_PREVIEW__.storyStore.index`, in the one order it carries: three stories,
 * two entries sharing a title under different ids, and an entry whose title equals another
 * entry's id. The shared title carries non-ASCII and markup characters so a later read is held
 * to the exact code points the page carried.
 */
const STORY_INDEX: ReadonlyArray<{ id: string; title: string }> = Object.freeze(
  [
    {
      id: 'storybook-fixture--default',
      title: 'Storybook Fixture — café <b>bold</b>',
    },
    {
      id: 'storybook-fixture--labeled',
      title: 'Storybook Fixture — café <b>bold</b>',
    },
    {
      id: 'example--default',
      title: 'storybook-fixture--labeled',
    },
  ],
);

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

/** The fixture page: its main frame assigns the documented global to the index it carries. */
function storybookFixtureHtml(): string {
  const indexJson = JSON.stringify(STORY_INDEX).replace(/</g, '\\u003c');
  return (
    '<!doctype html><html><head><meta charset="utf-8">' +
    '<title>Storybook fixture</title></head><body>' +
    `<app-root ng-version="${EXPECTED_NG_VERSION}">storybook fixture</app-root>` +
    '<script>window.__STORYBOOK_PREVIEW__ = { storyStore: { index: ' +
    indexJson +
    ' } };</script></body></html>'
  );
}

/** The plain page: it carries no global and no `[ng-version]`, so neither reader nor relay bites. */
const PLAIN_HTML =
  '<!doctype html><html><head><meta charset="utf-8"><title>plain</title></head>' +
  '<body><p>plain page carrying no storybook global</p></body></html>';

/** The page served at an `iframe.html?id=` URL carrying no global: the boundary is the global. */
const IFRAME_URL_ONLY_HTML =
  '<!doctype html><html><head><meta charset="utf-8"><title>iframe url fixture</title></head>' +
  '<body><p>page served at an iframe.html?id= URL carrying no storybook global</p></body></html>';

/** The page whose global is carried with no readable story index. */
function unreadableFixtureHtml(): string {
  return (
    '<!doctype html><html><head><meta charset="utf-8">' +
    '<title>Storybook fixture without a readable index</title></head><body>' +
    '<p>page whose storybook preview global carries no readable index</p>' +
    '<script>window.__STORYBOOK_PREVIEW__ = { storyStore: {} };</script>' +
    '</body></html>'
  );
}

async function serveFixtures(): Promise<{
  server: Server;
  port: number;
  storybookUrl: string;
  plainUrl: string;
  iframeUrlOnlyUrl: string;
  unreadableUrl: string;
}> {
  const server = createServer((request, response) => {
    const url = new URL(request.url ?? '/', 'http://127.0.0.1');
    if (url.pathname === '/iframe.html') {
      const id = url.searchParams.get('id');
      if (id === 'storybook-fixture--default') {
        response.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
        response.end(storybookFixtureHtml());
        return;
      }
      if (id === 'example--default') {
        response.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
        response.end(IFRAME_URL_ONLY_HTML);
        return;
      }
      if (id === 'storybook-fixture--unreadable') {
        response.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
        response.end(unreadableFixtureHtml());
        return;
      }
      response.writeHead(404, {
        'content-type': 'text/plain; charset=utf-8',
      });
      response.end('no such story in this fixture');
      return;
    }
    if (url.pathname === PLAIN_PATH) {
      response.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
      response.end(PLAIN_HTML);
      return;
    }
    response.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' });
    response.end('not found');
  });
  await new Promise<void>((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', () => resolve());
  });
  const address = server.address();
  if (address === null || typeof address === 'string') {
    throw new Error(
      `the fixture server did not answer with a numeric port: ${String(address)}`,
    );
  }
  const base = `http://127.0.0.1:${address.port}`;
  return {
    server,
    port: address.port,
    storybookUrl: `${base}${STORYBOOK_FIXTURE_PATH}`,
    plainUrl: `${base}${PLAIN_PATH}`,
    iframeUrlOnlyUrl: `${base}${IFRAME_URL_ONLY_PATH}`,
    unreadableUrl: `${base}${UNREADABLE_FIXTURE_PATH}`,
  };
}

async function closeServer(server: Server): Promise<void> {
  await new Promise<void>((resolve) => server.close(() => resolve()));
}

/**
 * The same expression read through `chrome.scripting.executeScript` in one world on one tab: the
 * arrow function handed to `func` is the one expression both calls inject.
 */
async function readWorldType(
  panelPage: any,
  tabId: number,
  world: 'MAIN' | 'ISOLATED',
): Promise<string> {
  return panelPage.evaluate(
    async ({ tabId, world }: { tabId: number; world: string }) => {
      const chromeApi = (globalThis as any).chrome;
      const results = await chromeApi.scripting.executeScript({
        target: { tabId },
        world,
        func: () => typeof globalThis.__STORYBOOK_PREVIEW__,
      });
      const first = Array.isArray(results) ? results[0] : undefined;
      return typeof first?.result === 'string'
        ? first.result
        : `non-string:${JSON.stringify(first?.result)}`;
    },
    { tabId, world },
  );
}

/** The story index the fixture page's own main frame carries, read back verbatim. */
async function readStoryIndex(
  panelPage: any,
  tabId: number,
  timeoutMs: number,
): Promise<unknown> {
  const json = await panelPage.evaluate(
    async ({ tabId, timeoutMs }: { tabId: number; timeoutMs: number }) => {
      const chromeApi = (globalThis as any).chrome;
      let timer: ReturnType<typeof setTimeout> | undefined;
      const deadline = new Promise<never>((_resolve, reject) => {
        timer = setTimeout(
          () =>
            reject(
              new Error(
                `deadline after ${timeoutMs} ms reading the story index out of the fixture page's MAIN world`,
              ),
            ),
          timeoutMs,
        );
      });
      try {
        const results = await Promise.race([
          chromeApi.scripting.executeScript({
            target: { tabId },
            world: 'MAIN',
            func: () =>
              JSON.stringify(
                globalThis.__STORYBOOK_PREVIEW__?.storyStore?.index ?? null,
              ),
          }),
          deadline,
        ]);
        const first = Array.isArray(results) ? results[0] : undefined;
        return typeof first?.result === 'string' ? first.result : null;
      } finally {
        if (timer !== undefined) clearTimeout(timer);
      }
    },
    { tabId, timeoutMs },
  );
  assert.equal(
    typeof json,
    'string',
    `the fixture page's MAIN world answered ${JSON.stringify(json)} instead of the story index`,
  );
  return JSON.parse(String(json));
}

/** One runtime message the extension page's collector recorded, with the storybook answer fields. */
interface BridgeMessage {
  type: string | null;
  tabId: number | null;
  version: string | null;
  state: string | null;
  source: string | null;
  count: number | null;
  reason: string | null;
  stories: unknown;
  observed: unknown;
  keys: string[];
}

/**
 * Install the one collector the run reads every runtime message through, before any fixture tab
 * exists, so a message the extension publishes at a page load cannot be missed. Each recorded
 * message keeps the answer fields it carried beside the type and the sender's tab id.
 */
async function installCollector(panelPage: any): Promise<void> {
  await panelPage.evaluate(() => {
    const chromeApi = (globalThis as any).chrome;
    const state = { messages: [] as any[], waiters: [] as any[] };
    const recordOf = (value: any) => {
      if (value === undefined) return null;
      try {
        return JSON.parse(JSON.stringify(value));
      } catch (error) {
        return null;
      }
    };
    (globalThis as any).__m075Bridge = state;
    chromeApi.runtime.onMessage.addListener((message: any) => {
      const object =
        message !== null && typeof message === 'object' ? message : null;
      const entry = {
        type: typeof object?.type === 'string' ? object.type : null,
        tabId: typeof object?.tabId === 'number' ? object.tabId : null,
        version: typeof object?.version === 'string' ? object.version : null,
        state: typeof object?.state === 'string' ? object.state : null,
        source: typeof object?.source === 'string' ? object.source : null,
        count: typeof object?.count === 'number' ? object.count : null,
        reason: typeof object?.reason === 'string' ? object.reason : null,
        stories: Array.isArray(object?.stories)
          ? recordOf(object.stories)
          : null,
        observed: recordOf(object?.observed),
        keys: object === null ? [] : Object.keys(object).sort(),
      };
      state.messages.push(entry);
      for (const waiter of [...state.waiters]) {
        if (waiter.predicate(entry)) {
          state.waiters = state.waiters.filter(
            (other: unknown) => other !== waiter,
          );
          clearTimeout(waiter.timer);
          waiter.resolve(entry);
        }
      }
    });
  });
}

/** Wait on the collector under a deadline for one message matching the type and tab id. */
async function waitForBridgeMessage(
  panelPage: any,
  wanted: { type: string; tabId: number },
  timeoutMs: number,
): Promise<BridgeMessage> {
  return panelPage.evaluate(
    ({
      type,
      tabId,
      timeoutMs,
    }: {
      type: string;
      tabId: number;
      timeoutMs: number;
    }) =>
      new Promise<any>((resolve, reject) => {
        const state = (globalThis as any).__m075Bridge;
        const matches = (entry: any) =>
          entry.type === type && entry.tabId === tabId;
        const existing = state.messages.find(matches);
        if (existing !== undefined) {
          resolve(existing);
          return;
        }
        const waiter: {
          predicate: (entry: any) => boolean;
          resolve: (entry: any) => void;
          timer: ReturnType<typeof setTimeout> | undefined;
        } = { predicate: matches, resolve, timer: undefined };
        waiter.timer = setTimeout(() => {
          state.waiters = state.waiters.filter(
            (entry: unknown) => entry !== waiter,
          );
          reject(
            new Error(
              `deadline after ${timeoutMs} ms waiting for the ${type} message for tab ${tabId}`,
            ),
          );
        }, timeoutMs);
        state.waiters.push(waiter);
      }),
    { ...wanted, timeoutMs },
  );
}

/**
 * Send the one `angular-ai:state-request` for a tab and collect the background's answer and the
 * re-emitted `angular-detected`, under a deadline.
 */
async function requestState(
  panelPage: any,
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
              `deadline after ${timeoutMs} ms waiting for the angular-ai:state-request reply and the re-emitted angular-detected for tab ${tabId}`,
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

/** The number of messages of one type the collector recorded for one tab. */
async function countBridgeMessages(
  panelPage: any,
  wanted: { type: string; tabId: number },
): Promise<number> {
  return panelPage.evaluate(
    ({ type, tabId }: { type: string; tabId: number }) => {
      const state = (globalThis as any).__m075Bridge;
      return state.messages.filter(
        (entry: any) => entry.type === type && entry.tabId === tabId,
      ).length;
    },
    wanted,
  );
}

/** The re-broadcast message carries the type, the source tab's own id and the six answer keys. */
function assertAnswerEnvelope(
  message: BridgeMessage,
  tabId: number,
  what: string,
): void {
  assert.equal(
    message.type,
    STORYBOOK_INDEX_MESSAGE,
    `${what}: the extension page received the message type ${JSON.stringify(message.type)} instead of ${JSON.stringify(STORYBOOK_INDEX_MESSAGE)}`,
  );
  assert.equal(
    message.tabId,
    tabId,
    `${what}: the re-broadcast ${STORYBOOK_INDEX_MESSAGE} message carries tab id ${JSON.stringify(message.tabId)} instead of the page's own tab id ${String(tabId)}`,
  );
  const answerKeys = message.keys.filter(
    (key) => key !== 'type' && key !== 'tabId',
  );
  assert.deepEqual(
    answerKeys,
    ANSWER_FIELDS,
    `${what}: the re-broadcast message carries the keys ${JSON.stringify(answerKeys)} beside type and tabId instead of the contract's six ${JSON.stringify(ANSWER_FIELDS)}`,
  );
}

/** SC1: the fixture page carrying the global answers the index in the index's own order. */
function assertIndexAnswerMessage(
  message: BridgeMessage,
  index: ReadonlyArray<{ id: string; title: string }>,
  tabId: number,
  what: string,
): void {
  assertAnswerEnvelope(message, tabId, what);
  assert.equal(
    message.state,
    STATE_INDEX,
    `${what}: the answer's state is ${JSON.stringify(message.state)} instead of ${JSON.stringify(STATE_INDEX)}`,
  );
  assert.equal(
    message.source,
    STORYBOOK_GLOBAL_NAME,
    `${what}: the answer names the source ${JSON.stringify(message.source)} instead of ${JSON.stringify(STORYBOOK_GLOBAL_NAME)}`,
  );
  assert.equal(
    message.count,
    index.length,
    `${what}: the answer reports count ${JSON.stringify(message.count)} where the index carries ${String(index.length)} stories`,
  );
  assert.equal(
    message.reason,
    null,
    `${what}: the index answer names the reason ${JSON.stringify(message.reason)} instead of null`,
  );
  const expected = index.map((entry) => ({
    id: entry.id,
    title: entry.title,
  }));
  assert.deepEqual(
    message.stories,
    expected,
    `${what}: the answer carries the rows ${JSON.stringify(message.stories)} instead of the index's own ${JSON.stringify(expected)} in the index's own order`,
  );
  assert.deepEqual(
    message.observed,
    { carried: true, storyStore: { index: expected } },
    `${what}: the answer's observed reading is ${JSON.stringify(message.observed)} instead of the reading the join was given`,
  );
}

/** SC2: a page carrying no global answers one named reason word, no row and no count. */
function assertAbsentAnswerMessage(
  message: BridgeMessage,
  reasonWord: string,
  tabId: number,
  what: string,
): void {
  assertAnswerEnvelope(message, tabId, what);
  assert.equal(
    message.state,
    STATE_STORYBOOK_ABSENT,
    `${what}: the answer's state is ${JSON.stringify(message.state)} instead of ${JSON.stringify(STATE_STORYBOOK_ABSENT)}`,
  );
  assert.equal(
    message.reason,
    reasonWord,
    `${what}: the answer names the reason ${JSON.stringify(message.reason)} instead of ${JSON.stringify(reasonWord)}`,
  );
  assert.equal(
    message.source,
    null,
    `${what}: an absence names the source ${JSON.stringify(message.source)} instead of null`,
  );
  assert.equal(
    message.count,
    null,
    `${what}: an absence reports count ${JSON.stringify(message.count)} instead of null and never count 0`,
  );
  assert.equal(
    message.stories,
    null,
    `${what}: an absence carries the story rows ${JSON.stringify(message.stories)} instead of null and never an empty story list`,
  );
  assert.deepEqual(
    message.observed,
    { carried: false },
    `${what}: the answer's observed reading is ${JSON.stringify(message.observed)} instead of { carried: false }`,
  );
}

/** SC2: a carried global with no readable index answers its own named reason word. */
function assertUnreadableAnswerMessage(
  message: BridgeMessage,
  tabId: number,
  what: string,
): void {
  assertAnswerEnvelope(message, tabId, what);
  assert.equal(
    message.state,
    STATE_INDEX_UNREADABLE,
    `${what}: the answer's state is ${JSON.stringify(message.state)} instead of ${JSON.stringify(STATE_INDEX_UNREADABLE)}`,
  );
  assert.equal(
    message.reason,
    REASON_INDEX_UNREADABLE,
    `${what}: the answer names the reason ${JSON.stringify(message.reason)} instead of ${JSON.stringify(REASON_INDEX_UNREADABLE)}`,
  );
  assert.notEqual(
    message.reason,
    REASON_NO_GLOBAL,
    `${what}: a carried global with no readable index is never answered as the non-Storybook absence`,
  );
  assert.equal(
    message.source,
    null,
    `${what}: an absence names the source ${JSON.stringify(message.source)} instead of null`,
  );
  assert.equal(
    message.count,
    null,
    `${what}: an absence reports count ${JSON.stringify(message.count)} instead of null and never count 0`,
  );
  assert.equal(
    message.stories,
    null,
    `${what}: an absence carries the story rows ${JSON.stringify(message.stories)} instead of null and never an empty story list`,
  );
  assert.deepEqual(
    message.observed,
    { carried: true, storyStore: {} },
    `${what}: the answer's observed reading is ${JSON.stringify(message.observed)} instead of the carried global with no readable index`,
  );
}

function withExtensionPlaceholder(url: string, extensionId: string): string {
  return url
    .split(`chrome-extension://${extensionId}`)
    .join('chrome-extension://<id>');
}

async function observeLoadedBrowser(): Promise<{
  observations: Record<string, any>;
}> {
  const profileDir = createThrowawayProfile({ repoRoot: ROOT });
  let served: Awaited<ReturnType<typeof serveFixtures>> | null = null;
  let context: any = null;
  try {
    const fixtures = await serveFixtures();
    served = fixtures;
    context = await openExtensionContext({
      profileDir,
      extensionDir: EXTENSION_DIR,
      repoRoot: ROOT,
      launch: chromium.launchPersistentContext.bind(chromium),
    });
    const worker = await waitForServiceWorker(context, DEADLINE_MS);
    const workerUrl = worker.url();
    const extensionId = extensionWorkerId(workerUrl);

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
      const declared = Array.isArray(body?.content_scripts)
        ? body.content_scripts
        : [];
      return {
        url,
        status: response.status,
        version: typeof body?.version === 'string' ? body.version : null,
        contentScripts: declared.map((entry: any) => ({
          js: Array.isArray(entry?.js) ? entry.js.map(String) : [],
          matches: Array.isArray(entry?.matches)
            ? entry.matches.map(String)
            : [],
          worldDeclared: typeof entry?.world === 'string',
          world: typeof entry?.world === 'string' ? entry.world : 'ISOLATED',
          runAt: typeof entry?.run_at === 'string' ? entry.run_at : null,
          allFramesPresent: Object.prototype.hasOwnProperty.call(
            entry ?? {},
            'all_frames',
          ),
          allFrames: entry?.all_frames === true,
        })),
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
    const diskManifest = JSON.parse(readFileSync(MANIFEST_PATH, 'utf8'));
    assert.equal(
      manifestFacts.version,
      diskManifest.version,
      `the loaded manifest version ${JSON.stringify(manifestFacts.version)} is not the version extension/manifest.json declares (${JSON.stringify(diskManifest.version)})`,
    );
    assert.equal(
      manifestFacts.contentScripts.length,
      EXPECTED_CONTENT_SCRIPT_COUNT,
      `the loaded manifest declares ${String(manifestFacts.contentScripts.length)} content-script declaration(s), not ${String(EXPECTED_CONTENT_SCRIPT_COUNT)}`,
    );
    assert.deepEqual(
      manifestFacts.contentScripts.map((entry: any) => entry.js),
      diskManifest.content_scripts.map((entry: any) => entry.js),
      'the loaded content-script files are not the files extension/manifest.json declares',
    );
    assert.deepEqual(
      manifestFacts.contentScripts.map((entry: any) => entry.world),
      EXPECTED_CONTENT_SCRIPT_WORLDS,
      'the three content-script declarations do not name the worlds this record states',
    );
    assert.deepEqual(
      manifestFacts.contentScripts.map((entry: any) => entry.runAt),
      EXPECTED_CONTENT_SCRIPT_RUN_AT,
      'the three content-script declarations do not run at the times this record states',
    );
    for (const [index, entry] of manifestFacts.contentScripts.entries()) {
      assert.equal(
        entry.allFramesPresent,
        false,
        `content-script declaration ${String(index)} carries all_frames, and every declaration is measured without it`,
      );
      assert.equal(
        entry.allFrames,
        false,
        `content-script declaration ${String(index)} declares all_frames: true`,
      );
    }

    await installCollector(panelPage);

    const storybookPage = await context.newPage();
    const storybookResponse = await storybookPage.goto(fixtures.storybookUrl, {
      waitUntil: 'load',
      timeout: DEADLINE_MS,
    });
    assert.equal(
      storybookResponse?.status(),
      200,
      `the storybook fixture ${fixtures.storybookUrl} answered ${String(storybookResponse?.status())} instead of 200`,
    );

    const plainPage = await context.newPage();
    const plainResponse = await plainPage.goto(fixtures.plainUrl, {
      waitUntil: 'load',
      timeout: DEADLINE_MS,
    });
    assert.equal(
      plainResponse?.status(),
      200,
      `the plain fixture ${fixtures.plainUrl} answered ${String(plainResponse?.status())} instead of 200`,
    );

    const iframeUrlOnlyPage = await context.newPage();
    const iframeUrlOnlyResponse = await iframeUrlOnlyPage.goto(
      fixtures.iframeUrlOnlyUrl,
      { waitUntil: 'load', timeout: DEADLINE_MS },
    );
    assert.equal(
      iframeUrlOnlyResponse?.status(),
      200,
      `the iframe.html?id= fixture carrying no global ${fixtures.iframeUrlOnlyUrl} answered ${String(iframeUrlOnlyResponse?.status())} instead of 200`,
    );

    const unreadablePage = await context.newPage();
    const unreadableResponse = await unreadablePage.goto(
      fixtures.unreadableUrl,
      { waitUntil: 'load', timeout: DEADLINE_MS },
    );
    assert.equal(
      unreadableResponse?.status(),
      200,
      `the fixture page whose global carries no readable index ${fixtures.unreadableUrl} answered ${String(unreadableResponse?.status())} instead of 200`,
    );

    const tabIds = await panelPage.evaluate(
      async ({
        storybookUrl,
        plainUrl,
        iframeUrlOnlyUrl,
        unreadableUrl,
      }: {
        storybookUrl: string;
        plainUrl: string;
        iframeUrlOnlyUrl: string;
        unreadableUrl: string;
      }) => {
        const chromeApi = (globalThis as any).chrome;
        const tabs = await new Promise<any[]>((resolve) =>
          chromeApi.tabs.query({}, (found: any[]) => resolve(found ?? [])),
        );
        const byUrl = (url: string) =>
          tabs.find(
            (tab: any) => typeof tab?.url === 'string' && tab.url === url,
          );
        const idOf = (url: string) => {
          const tab = byUrl(url);
          return tab !== undefined && typeof tab?.id === 'number'
            ? tab.id
            : null;
        };
        return {
          storybookTabId: idOf(storybookUrl),
          plainTabId: idOf(plainUrl),
          iframeUrlOnlyTabId: idOf(iframeUrlOnlyUrl),
          unreadableTabId: idOf(unreadableUrl),
        };
      },
      {
        storybookUrl: fixtures.storybookUrl,
        plainUrl: fixtures.plainUrl,
        iframeUrlOnlyUrl: fixtures.iframeUrlOnlyUrl,
        unreadableUrl: fixtures.unreadableUrl,
      },
    );
    for (const [what, id, url] of [
      ['fixture', tabIds.storybookTabId, fixtures.storybookUrl],
      ['plain', tabIds.plainTabId, fixtures.plainUrl],
      ['iframe.html?id=', tabIds.iframeUrlOnlyTabId, fixtures.iframeUrlOnlyUrl],
      ['unreadable', tabIds.unreadableTabId, fixtures.unreadableUrl],
    ] as const) {
      assert.equal(
        typeof id,
        'number',
        `chrome.tabs.query({}) found no ${what} tab for ${url}`,
      );
    }
    assert.equal(
      new Set([
        tabIds.storybookTabId,
        tabIds.plainTabId,
        tabIds.iframeUrlOnlyTabId,
        tabIds.unreadableTabId,
      ]).size,
      4,
      'the four fixture pages did not answer four distinct tab ids',
    );

    const mainStorybook = await readWorldType(
      panelPage,
      tabIds.storybookTabId,
      'MAIN',
    );
    const isolatedStorybook = await readWorldType(
      panelPage,
      tabIds.storybookTabId,
      'ISOLATED',
    );
    const mainPlain = await readWorldType(panelPage, tabIds.plainTabId, 'MAIN');
    const isolatedPlain = await readWorldType(
      panelPage,
      tabIds.plainTabId,
      'ISOLATED',
    );
    assert.equal(
      mainStorybook,
      'object',
      `the fixture page's ${WORLD_EXPRESSION} answered ${JSON.stringify(mainStorybook)} in the MAIN world instead of "object"`,
    );
    assert.equal(
      isolatedStorybook,
      'undefined',
      `the fixture page's ${WORLD_EXPRESSION} answered ${JSON.stringify(isolatedStorybook)} in the ISOLATED world instead of "undefined"`,
    );
    assert.equal(
      mainPlain,
      'undefined',
      `the plain page's ${WORLD_EXPRESSION} answered ${JSON.stringify(mainPlain)} in the MAIN world, so it carries the global too`,
    );
    assert.equal(
      isolatedPlain,
      'undefined',
      `the plain page's ${WORLD_EXPRESSION} answered ${JSON.stringify(isolatedPlain)} in the ISOLATED world instead of "undefined"`,
    );

    const storyIndex = await readStoryIndex(
      panelPage,
      tabIds.storybookTabId,
      DEADLINE_MS,
    );
    assert.deepEqual(
      storyIndex,
      STORY_INDEX,
      `the fixture page's story index is ${JSON.stringify(storyIndex)} and the page served ${JSON.stringify(STORY_INDEX)}`,
    );

    const relayLive = await waitForBridgeMessage(
      panelPage,
      { type: 'angular-detected', tabId: tabIds.storybookTabId },
      DEADLINE_MS,
    );
    assert.equal(
      relayLive.version,
      EXPECTED_NG_VERSION,
      `the fixture page's live angular-detected carries version ${JSON.stringify(relayLive.version)} instead of ${JSON.stringify(EXPECTED_NG_VERSION)}`,
    );

    const exchange = await requestState(
      panelPage,
      tabIds.storybookTabId,
      DEADLINE_MS,
    );
    assert.equal(
      exchange.reply?.ok,
      true,
      `the fixture tab's angular-ai:state-request answered ${JSON.stringify(exchange.reply)} instead of { ok: true }`,
    );
    assert.ok(
      exchange.detected !== null,
      'the fixture tab request re-emitted no angular-detected message',
    );
    assert.equal(
      exchange.detected.type,
      'angular-detected',
      'the re-emitted message is not angular-detected',
    );
    assert.equal(
      exchange.detected.version,
      EXPECTED_NG_VERSION,
      `the re-emitted angular-detected carries version ${JSON.stringify(exchange.detected.version)} instead of ${JSON.stringify(EXPECTED_NG_VERSION)}`,
    );
    assert.equal(
      exchange.detected.tabId,
      tabIds.storybookTabId,
      'the re-emitted angular-detected does not carry the fixture tab id',
    );

    const indexMessage = await waitForBridgeMessage(
      panelPage,
      { type: STORYBOOK_INDEX_MESSAGE, tabId: tabIds.storybookTabId },
      DEADLINE_MS,
    );
    assertIndexAnswerMessage(
      indexMessage,
      STORY_INDEX,
      tabIds.storybookTabId,
      'the fixture page carrying window.__STORYBOOK_PREVIEW__',
    );

    const plainMessage = await waitForBridgeMessage(
      panelPage,
      { type: STORYBOOK_INDEX_MESSAGE, tabId: tabIds.plainTabId },
      DEADLINE_MS,
    );
    assertAbsentAnswerMessage(
      plainMessage,
      REASON_NO_GLOBAL,
      tabIds.plainTabId,
      'the plain fixture page carrying no global',
    );

    const iframeUrlOnlyMessage = await waitForBridgeMessage(
      panelPage,
      { type: STORYBOOK_INDEX_MESSAGE, tabId: tabIds.iframeUrlOnlyTabId },
      DEADLINE_MS,
    );
    assertAbsentAnswerMessage(
      iframeUrlOnlyMessage,
      REASON_NO_GLOBAL,
      tabIds.iframeUrlOnlyTabId,
      'the fixture page served at /iframe.html?id=example--default carrying no global',
    );

    const unreadableMessage = await waitForBridgeMessage(
      panelPage,
      { type: STORYBOOK_INDEX_MESSAGE, tabId: tabIds.unreadableTabId },
      DEADLINE_MS,
    );
    assertUnreadableAnswerMessage(
      unreadableMessage,
      tabIds.unreadableTabId,
      'the fixture page whose global carries no readable index',
    );

    for (const [what, tabId] of [
      ['fixture', tabIds.storybookTabId],
      ['plain', tabIds.plainTabId],
      ['iframe.html?id=', tabIds.iframeUrlOnlyTabId],
      ['unreadable', tabIds.unreadableTabId],
    ] as const) {
      const counted = await countBridgeMessages(panelPage, {
        type: STORYBOOK_INDEX_MESSAGE,
        tabId,
      });
      assert.ok(
        counted >= 1,
        `the ${what} tab answered ${String(counted)} ${STORYBOOK_INDEX_MESSAGE} message(s), so no counted answer arrived for it`,
      );
    }

    const answerOf = (message: BridgeMessage) => ({
      state: message.state,
      source: message.source,
      count: message.count,
      stories: message.stories,
      reason: message.reason,
      observed: message.observed,
    });

    const observations = {
      fixture: {
        global: STORYBOOK_GLOBAL_NAME,
        pages: {
          storybook: {
            url: 'http://127.0.0.1:<port>/iframe.html?id=storybook-fixture--default',
            status: storybookResponse?.status() ?? null,
          },
          plain: {
            url: 'http://127.0.0.1:<port>/plain',
            status: plainResponse?.status() ?? null,
          },
          iframeUrlOnly: {
            url: 'http://127.0.0.1:<port>/iframe.html?id=example--default',
            status: iframeUrlOnlyResponse?.status() ?? null,
          },
          unreadable: {
            url: 'http://127.0.0.1:<port>/iframe.html?id=storybook-fixture--unreadable',
            status: unreadableResponse?.status() ?? null,
          },
        },
        storyIndex,
      },
      worldSplit: {
        expression: WORLD_EXPRESSION,
        api: 'chrome.scripting.executeScript',
        storybook: {
          tab: 'http://127.0.0.1:<port>/iframe.html?id=storybook-fixture--default',
          sameTab: true,
          main: { world: 'MAIN', answered: mainStorybook },
          isolated: { world: 'ISOLATED', answered: isolatedStorybook },
        },
        plain: {
          tab: 'http://127.0.0.1:<port>/plain',
          sameTab: true,
          main: { world: 'MAIN', answered: mainPlain },
          isolated: { world: 'ISOLATED', answered: isolatedPlain },
        },
      },
      manifest: {
        url: withExtensionPlaceholder(manifestFacts.url, extensionId),
        status: manifestFacts.status,
        version: manifestFacts.version,
        contentScripts: {
          count: manifestFacts.contentScripts.length,
          allFramesAbsent: manifestFacts.contentScripts.every(
            (entry: any) => entry.allFramesPresent === false,
          ),
          declarations: manifestFacts.contentScripts.map((entry: any) => ({
            js: entry.js,
            matches: entry.matches,
            world: entry.world,
            worldDeclared: entry.worldDeclared,
            runAt: entry.runAt,
            allFrames: entry.allFrames,
            allFramesPresent: entry.allFramesPresent,
          })),
        },
      },
      published: {
        tab: {
          url: 'http://127.0.0.1:<port>/iframe.html?id=storybook-fixture--default',
          tabId: '<tabId>',
        },
        relayDetected: {
          type: relayLive.type,
          version: relayLive.version,
          tabId: '<tabId>',
        },
        request: { type: 'angular-ai:state-request', tabId: '<tabId>' },
        reply: { ok: exchange.reply?.ok === true },
        angularDetected: {
          type: exchange.detected.type,
          version: exchange.detected.version,
          tabId: '<tabId>',
        },
        storybookIndex: {
          messageType: STORYBOOK_INDEX_MESSAGE,
          fixture: {
            page: 'http://127.0.0.1:<port>/iframe.html?id=storybook-fixture--default',
            tabId: '<tabId>',
            answer: answerOf(indexMessage),
          },
          plain: {
            page: 'http://127.0.0.1:<port>/plain',
            tabId: '<tabId>',
            answer: answerOf(plainMessage),
          },
          iframeUrlOnly: {
            page: 'http://127.0.0.1:<port>/iframe.html?id=example--default',
            tabId: '<tabId>',
            answer: answerOf(iframeUrlOnlyMessage),
          },
          unreadable: {
            page: 'http://127.0.0.1:<port>/iframe.html?id=storybook-fixture--unreadable',
            tabId: '<tabId>',
            answer: answerOf(unreadableMessage),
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
      !serialized.includes(`127.0.0.1:${fixtures.port}`),
      'the normalized observations still carry the raw fixture port',
    );
    assert.ok(
      !serialized.includes(String(tabIds.storybookTabId)),
      'the normalized observations still carry the raw fixture tab id',
    );
    for (const [what, tabId] of [
      ['fixture', tabIds.storybookTabId],
      ['plain', tabIds.plainTabId],
      ['iframe.html?id=', tabIds.iframeUrlOnlyTabId],
      ['unreadable', tabIds.unreadableTabId],
    ] as const) {
      assert.ok(
        !new RegExp(`"tabId":"${String(tabId)}"`).test(serialized),
        `the normalized observations still carry the raw ${what} tab id`,
      );
    }

    return { observations };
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
      if (served !== null) {
        await closeServer(served.server);
      }
    }
  }
}

function describeReadings(observations: Record<string, any>): string {
  const storybook = observations.worldSplit?.storybook ?? {};
  const plain = observations.worldSplit?.plain ?? {};
  const scripts = observations.manifest?.contentScripts ?? {};
  const published = observations.published ?? {};
  const answers = published.storybookIndex ?? {};
  const indexAnswer = answers.fixture?.answer ?? {};
  const plainAnswer = answers.plain?.answer ?? {};
  const iframeAnswer = answers.iframeUrlOnly?.answer ?? {};
  const unreadableAnswer = answers.unreadable?.answer ?? {};
  return (
    `the fixture page's main frame answers ${String(storybook.main?.answered)} in the MAIN world and ` +
    `${String(storybook.isolated?.answered)} in the ISOLATED world for ${String(observations.worldSplit?.expression)} on one tab, ` +
    `while the plain page answers ${String(plain.main?.answered)} in the MAIN world; the fixture page carries ` +
    `${String(Array.isArray(observations.fixture?.storyIndex) ? observations.fixture.storyIndex.length : 'no')} stories in the index the record holds verbatim; ` +
    `the manifest declares ${String(scripts.count)} content-script declaration(s) with all_frames absent from each (${String(scripts.allFramesAbsent)}); ` +
    `the extension answers the ${String(published.request?.type)} for the fixture tab with { ok: ${String(published.reply?.ok)} } and re-emits ` +
    `${String(published.angularDetected?.type)} ${String(published.angularDetected?.version)}; the re-broadcast ${String(answers.messageType)} answer ` +
    `for the fixture tab is state ${String(indexAnswer.state)} naming the source ${String(indexAnswer.source)} with count ${String(indexAnswer.count)} ` +
    `and the index's own rows in its own order, the plain page answers state ${String(plainAnswer.state)} with reason ${String(plainAnswer.reason)} and no count or story row, ` +
    `the page served at an iframe.html?id= URL without the global answers state ${String(iframeAnswer.state)} with reason ${String(iframeAnswer.reason)}, ` +
    `and the page whose global carries no readable index answers state ${String(unreadableAnswer.state)} with reason ${String(unreadableAnswer.reason)}`
  );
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
    summary: describeReadings(observations),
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
    record.fixture?.global,
    STORYBOOK_GLOBAL_NAME,
    `fixture.global is ${JSON.stringify(record.fixture?.global)}`,
  );
  assert.equal(
    record.fixture?.pages?.storybook?.url,
    'http://127.0.0.1:<port>/iframe.html?id=storybook-fixture--default',
    `fixture.pages.storybook.url is ${JSON.stringify(record.fixture?.pages?.storybook?.url)}`,
  );
  assert.equal(
    record.fixture?.pages?.plain?.url,
    'http://127.0.0.1:<port>/plain',
    `fixture.pages.plain.url is ${JSON.stringify(record.fixture?.pages?.plain?.url)}`,
  );
  assert.equal(
    record.fixture?.pages?.iframeUrlOnly?.url,
    'http://127.0.0.1:<port>/iframe.html?id=example--default',
    `fixture.pages.iframeUrlOnly.url is ${JSON.stringify(record.fixture?.pages?.iframeUrlOnly?.url)}`,
  );
  assert.equal(
    record.fixture?.pages?.unreadable?.url,
    'http://127.0.0.1:<port>/iframe.html?id=storybook-fixture--unreadable',
    `fixture.pages.unreadable.url is ${JSON.stringify(record.fixture?.pages?.unreadable?.url)}`,
  );
  for (const page of [
    'storybook',
    'plain',
    'iframeUrlOnly',
    'unreadable',
  ] as const) {
    assert.equal(
      record.fixture?.pages?.[page]?.status,
      200,
      `fixture.pages.${page}.status is ${JSON.stringify(record.fixture?.pages?.[page]?.status)}`,
    );
  }
  const index = Array.isArray(record.fixture?.storyIndex)
    ? record.fixture.storyIndex
    : [];
  assert.equal(
    index.length,
    3,
    `fixture.storyIndex carries ${String(index.length)} row(s) instead of 3`,
  );
  for (const row of index) {
    assert.deepEqual(
      Object.keys(row).sort(),
      ['id', 'title'],
      `the story index row ${JSON.stringify(row)} carries another key set than id and title`,
    );
  }
  assert.equal(
    record.worldSplit?.expression,
    WORLD_EXPRESSION,
    `worldSplit.expression is ${JSON.stringify(record.worldSplit?.expression)}`,
  );
  for (const [page, expectedMain, expectedIsolated] of [
    ['storybook', 'object', 'undefined'],
    ['plain', 'undefined', 'undefined'],
  ] as const) {
    const block = record.worldSplit?.[page];
    assert.equal(
      block?.sameTab,
      true,
      `worldSplit.${page}.sameTab is ${JSON.stringify(block?.sameTab)}`,
    );
    assert.equal(
      block?.main?.world,
      'MAIN',
      `worldSplit.${page}.main.world is ${JSON.stringify(block?.main?.world)}`,
    );
    assert.equal(
      block?.isolated?.world,
      'ISOLATED',
      `worldSplit.${page}.isolated.world is ${JSON.stringify(block?.isolated?.world)}`,
    );
    assert.equal(
      block?.main?.answered,
      expectedMain,
      `worldSplit.${page}.main.answered is ${JSON.stringify(block?.main?.answered)} instead of ${JSON.stringify(expectedMain)}`,
    );
    assert.equal(
      block?.isolated?.answered,
      expectedIsolated,
      `worldSplit.${page}.isolated.answered is ${JSON.stringify(block?.isolated?.answered)} instead of ${JSON.stringify(expectedIsolated)}`,
    );
  }
  assert.equal(
    record.manifest?.url,
    'chrome-extension://<id>/manifest.json',
    `manifest.url is ${JSON.stringify(record.manifest?.url)}`,
  );
  assert.equal(
    record.manifest?.status,
    200,
    `manifest.status is ${JSON.stringify(record.manifest?.status)}`,
  );
  assert.equal(
    record.manifest?.contentScripts?.count,
    EXPECTED_CONTENT_SCRIPT_COUNT,
    `manifest.contentScripts.count is ${JSON.stringify(record.manifest?.contentScripts?.count)}`,
  );
  assert.equal(
    record.manifest?.contentScripts?.allFramesAbsent,
    true,
    `manifest.contentScripts.allFramesAbsent is ${JSON.stringify(record.manifest?.contentScripts?.allFramesAbsent)}`,
  );
  const declarations = Array.isArray(
    record.manifest?.contentScripts?.declarations,
  )
    ? record.manifest.contentScripts.declarations
    : [];
  assert.equal(
    declarations.length,
    EXPECTED_CONTENT_SCRIPT_COUNT,
    `manifest.contentScripts.declarations carries ${String(declarations.length)} row(s) instead of ${String(EXPECTED_CONTENT_SCRIPT_COUNT)}`,
  );
  assert.deepEqual(
    declarations.map((entry: any) => entry.world),
    EXPECTED_CONTENT_SCRIPT_WORLDS,
    'the recorded content-script worlds are not the ones this record states',
  );
  for (const entry of declarations) {
    assert.equal(
      entry.allFramesPresent,
      false,
      `the recorded declaration ${JSON.stringify(entry.js)} carries all_frames`,
    );
    assert.equal(
      entry.allFrames,
      false,
      `the recorded declaration ${JSON.stringify(entry.js)} declares all_frames: true`,
    );
    assert.ok(
      Array.isArray(entry.js) && entry.js.length > 0,
      `the recorded declaration ${JSON.stringify(entry)} names no file`,
    );
  }
  assert.deepEqual(
    record.published?.reply,
    { ok: true },
    `published.reply is ${JSON.stringify(record.published?.reply)}`,
  );
  assert.equal(
    record.published?.angularDetected?.type,
    'angular-detected',
    `published.angularDetected.type is ${JSON.stringify(record.published?.angularDetected?.type)}`,
  );
  assert.equal(
    record.published?.angularDetected?.version,
    EXPECTED_NG_VERSION,
    `published.angularDetected.version is ${JSON.stringify(record.published?.angularDetected?.version)}`,
  );
  assert.equal(
    record.published?.angularDetected?.tabId,
    '<tabId>',
    `published.angularDetected.tabId is ${JSON.stringify(record.published?.angularDetected?.tabId)}`,
  );
  assert.equal(
    record.published?.storybookIndex?.messageType,
    STORYBOOK_INDEX_MESSAGE,
    `published.storybookIndex.messageType is ${JSON.stringify(record.published?.storybookIndex?.messageType)}`,
  );
  const storybookIndexBlock = record.published?.storybookIndex ?? {};
  const expectedAnswers = [
    {
      key: 'fixture',
      page: 'http://127.0.0.1:<port>/iframe.html?id=storybook-fixture--default',
      state: STATE_INDEX,
      source: STORYBOOK_GLOBAL_NAME,
      count: index.length,
      reason: null,
      observed: { carried: true, storyStore: { index } },
    },
    {
      key: 'plain',
      page: 'http://127.0.0.1:<port>/plain',
      state: STATE_STORYBOOK_ABSENT,
      source: null,
      count: null,
      reason: REASON_NO_GLOBAL,
      observed: { carried: false },
    },
    {
      key: 'iframeUrlOnly',
      page: 'http://127.0.0.1:<port>/iframe.html?id=example--default',
      state: STATE_STORYBOOK_ABSENT,
      source: null,
      count: null,
      reason: REASON_NO_GLOBAL,
      observed: { carried: false },
    },
    {
      key: 'unreadable',
      page: 'http://127.0.0.1:<port>/iframe.html?id=storybook-fixture--unreadable',
      state: STATE_INDEX_UNREADABLE,
      source: null,
      count: null,
      reason: REASON_INDEX_UNREADABLE,
      observed: { carried: true, storyStore: {} },
    },
  ];
  for (const expected of expectedAnswers) {
    const block = storybookIndexBlock[expected.key];
    assert.ok(
      isObject(block),
      `published.storybookIndex.${expected.key} is ${JSON.stringify(block)} instead of the observed answer it names`,
    );
    assert.equal(
      block.page,
      expected.page,
      `published.storybookIndex.${expected.key}.page is ${JSON.stringify(block.page)}`,
    );
    assert.equal(
      block.tabId,
      '<tabId>',
      `published.storybookIndex.${expected.key}.tabId is ${JSON.stringify(block.tabId)}`,
    );
    const answer = block.answer;
    assert.ok(
      isObject(answer),
      `published.storybookIndex.${expected.key}.answer is ${JSON.stringify(answer)} instead of the six-field answer`,
    );
    assert.deepEqual(
      Object.keys(answer).sort(),
      ANSWER_FIELDS,
      `published.storybookIndex.${expected.key}.answer carries the keys ${JSON.stringify(Object.keys(answer).sort())} instead of the contract's six ${JSON.stringify(ANSWER_FIELDS)}`,
    );
    assert.equal(
      answer.state,
      expected.state,
      `published.storybookIndex.${expected.key}.answer.state is ${JSON.stringify(answer.state)} instead of ${JSON.stringify(expected.state)}`,
    );
    assert.equal(
      answer.source,
      expected.source,
      `published.storybookIndex.${expected.key}.answer.source is ${JSON.stringify(answer.source)} instead of ${JSON.stringify(expected.source)}`,
    );
    assert.equal(
      answer.count,
      expected.count,
      `published.storybookIndex.${expected.key}.answer.count is ${JSON.stringify(answer.count)} instead of ${JSON.stringify(expected.count)}`,
    );
    assert.equal(
      answer.reason,
      expected.reason,
      `published.storybookIndex.${expected.key}.answer.reason is ${JSON.stringify(answer.reason)} instead of ${JSON.stringify(expected.reason)}`,
    );
    assert.deepEqual(
      answer.observed,
      expected.observed,
      `published.storybookIndex.${expected.key}.answer.observed is ${JSON.stringify(answer.observed)} instead of the reading the join was given`,
    );
    if (expected.key === 'fixture') {
      assert.deepEqual(
        answer.stories,
        index.map((entry: any) => ({ id: entry.id, title: entry.title })),
        `published.storybookIndex.fixture.answer.stories is ${JSON.stringify(answer.stories)} instead of the fixture page's story index verbatim`,
      );
    } else {
      assert.equal(
        answer.stories,
        null,
        `published.storybookIndex.${expected.key}.answer.stories is ${JSON.stringify(answer.stories)} instead of null and never an empty story list`,
      );
    }
  }
  assert.deepEqual(
    Object.keys(storybookIndexBlock)
      .filter((key) => key !== 'messageType')
      .sort(),
    ['fixture', 'iframeUrlOnly', 'plain', 'unreadable'],
    `published.storybookIndex carries the state blocks ${JSON.stringify(Object.keys(storybookIndexBlock))} beside its message type`,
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

test.setTimeout(180_000);

test('the storybook fixture page and the loaded extension are measured and the published record matches every normalized observation', async () => {
  test.info().annotations.push({
    type: 'panel-limit',
    description: DEVTOOLS_PANEL_LIMIT,
  });
  const { observations } = await observeLoadedBrowser();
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
    text.includes('chrome-extension://<id>/manifest.json'),
    'the record does not carry the normalized manifest URL',
  );
  assert.ok(
    text.includes(
      'http://127.0.0.1:<port>/iframe.html?id=storybook-fixture--default',
    ),
    'the record does not carry the normalized fixture URL',
  );
  assert.ok(
    !/chrome-extension:\/\/[a-p]{32}\//.test(text),
    'the record still carries a raw extension id',
  );
  assert.ok(
    !/http:\/\/127\.0\.0\.1:\d+\//.test(text),
    'the record still carries a raw fixture port',
  );
});

test('the record is canonical, carries its capture contract, and holds the fixture page’s story index verbatim', () => {
  const text = readFileSync(RECORD_PATH, 'utf8');
  const record = JSON.parse(text);
  assertRecordShape(record);
  assert.equal(
    text,
    canonical(record),
    `${RECORD_REL} is not the canonical serialisation of its own record`,
  );
  const index = record.fixture.storyIndex;
  const sharedTitle = index[0].title;
  assert.equal(
    index[1].title,
    sharedTitle,
    'the two entries that share a title no longer carry the same title',
  );
  assert.notEqual(
    index[0].id,
    index[1].id,
    'the two entries that share a title no longer carry different ids',
  );
  assert.equal(
    index[2].title,
    index[1].id,
    `the entry whose title equals another entry's id carries ${JSON.stringify(index[2].title)} against ${JSON.stringify(index[1].id)}`,
  );
  assert.equal(
    index[2].id,
    'example--default',
    `the third story id is ${JSON.stringify(index[2].id)} instead of example--default`,
  );
  assert.match(
    sharedTitle,
    /[^\u0000-\u007f]/,
    `the shared title ${JSON.stringify(sharedTitle)} carries no non-ASCII code point`,
  );
  assert.match(
    sharedTitle,
    /<\/?[a-z][^>]*>/i,
    `the shared title ${JSON.stringify(sharedTitle)} carries no markup characters`,
  );
  console.log(
    `story index: ${String(index.length)} stories in the recorded order -> ${index
      .map((row: any) => `${row.id} (${row.title})`)
      .join('; ')}`,
  );
});

test('the record is a row of scripts/recordings.json naming this suite and the M075 arm', () => {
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
  console.log(`${RECORDINGS_REL}: ${JSON.stringify(row)}`);
});

test('a mutant record that moves one normalized observation reddens the pin, naming the field', () => {
  const record = JSON.parse(readFileSync(RECORD_PATH, 'utf8'));
  const live = JSON.parse(JSON.stringify(record));
  assertRecordMatches(record, live);
  const mutant = JSON.parse(JSON.stringify(record));
  mutant.worldSplit.storybook.isolated.answered = 'object';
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
    failure.message.includes('worldSplit.storybook.isolated.answered'),
    `the mutant reddened without naming worldSplit.storybook.isolated.answered: ${failure.message}`,
  );
  assert.ok(
    failure.message.includes(CAPTURE_COMMAND),
    'the mutant failure does not name the re-capture command',
  );
  assertRecordMatches(record, live);
  console.log(
    `mutant worldSplit.storybook.isolated.answered -> ${failure.message.split('\n')[0]}`,
  );
});

test('the re-derived record names the observed answer for each of the four states, each with its own evidence', () => {
  const record = JSON.parse(readFileSync(RECORD_PATH, 'utf8'));
  assertRecordShape(record);
  const states = record.published.storybookIndex;
  const index = record.fixture.storyIndex;

  const fixture = states.fixture.answer;
  assert.equal(
    fixture.state,
    STATE_INDEX,
    `the fixture page's recorded answer is state ${JSON.stringify(fixture.state)} instead of the index answer`,
  );
  assert.equal(
    fixture.source,
    STORYBOOK_GLOBAL_NAME,
    `the fixture page's recorded answer names the source ${JSON.stringify(fixture.source)} instead of the documented global`,
  );
  assert.equal(
    fixture.count,
    index.length,
    `the fixture page's recorded answer reports count ${JSON.stringify(fixture.count)} where the recorded index carries ${String(index.length)} stories`,
  );
  assert.deepEqual(
    fixture.stories,
    index,
    `the fixture page's recorded answer carries the rows ${JSON.stringify(fixture.stories)} instead of the recorded index verbatim`,
  );
  assert.equal(
    fixture.reason,
    null,
    `the fixture page's recorded index answer names the reason ${JSON.stringify(fixture.reason)} instead of null`,
  );

  const plain = states.plain.answer;
  assert.equal(
    plain.state,
    STATE_STORYBOOK_ABSENT,
    `the plain page's recorded answer is state ${JSON.stringify(plain.state)} instead of the non-Storybook absence`,
  );
  assert.equal(
    plain.reason,
    REASON_NO_GLOBAL,
    `the plain page's recorded answer names the reason ${JSON.stringify(plain.reason)} instead of ${JSON.stringify(REASON_NO_GLOBAL)}`,
  );
  assert.equal(
    plain.count,
    null,
    `the plain page's recorded answer reports count ${JSON.stringify(plain.count)} instead of null`,
  );
  assert.equal(
    plain.stories,
    null,
    `the plain page's recorded answer carries the story rows ${JSON.stringify(plain.stories)} instead of null and never an empty story list`,
  );

  const iframeUrlOnly = states.iframeUrlOnly.answer;
  assert.equal(
    iframeUrlOnly.state,
    STATE_STORYBOOK_ABSENT,
    `the iframe.html?id= page's recorded answer is state ${JSON.stringify(iframeUrlOnly.state)} instead of the non-Storybook absence`,
  );
  assert.equal(
    iframeUrlOnly.reason,
    REASON_NO_GLOBAL,
    `the iframe.html?id= page's recorded answer names the reason ${JSON.stringify(iframeUrlOnly.reason)} instead of ${JSON.stringify(REASON_NO_GLOBAL)}`,
  );
  assert.equal(
    iframeUrlOnly.stories,
    null,
    `the iframe.html?id= page's recorded answer carries the story rows ${JSON.stringify(iframeUrlOnly.stories)} instead of null and never an empty story list`,
  );
  assert.equal(
    iframeUrlOnly.count,
    null,
    `the iframe.html?id= page's recorded answer reports count ${JSON.stringify(iframeUrlOnly.count)} instead of null`,
  );

  const unreadable = states.unreadable.answer;
  assert.equal(
    unreadable.state,
    STATE_INDEX_UNREADABLE,
    `the unreadable global page's recorded answer is state ${JSON.stringify(unreadable.state)} instead of the index-unreadable absence`,
  );
  assert.equal(
    unreadable.reason,
    REASON_INDEX_UNREADABLE,
    `the unreadable global page's recorded answer names the reason ${JSON.stringify(unreadable.reason)} instead of ${JSON.stringify(REASON_INDEX_UNREADABLE)}`,
  );
  assert.equal(
    unreadable.count,
    null,
    `the unreadable global page's recorded answer reports count ${JSON.stringify(unreadable.count)} instead of null`,
  );
  assert.equal(
    unreadable.stories,
    null,
    `the unreadable global page's recorded answer carries the story rows ${JSON.stringify(unreadable.stories)} instead of null and never an empty story list`,
  );
  console.log(
    `recorded answers: fixture ${String(fixture.state)} (${String(fixture.source)}, count ${String(fixture.count)}); plain ${String(plain.reason)}; iframe.html?id= ${String(iframeUrlOnly.reason)}; unreadable ${String(unreadable.reason)}`,
  );
});

test('a mutant record that moves one observation in each state answer reddens the pin, naming the field it moved', () => {
  const record = JSON.parse(readFileSync(RECORD_PATH, 'utf8'));
  const live = JSON.parse(JSON.stringify(record));
  assertRecordMatches(record, live);
  const mutants: Array<[string, (mutant: any) => void]> = [
    [
      'published.storybookIndex.fixture.answer.count',
      (mutant: any) => {
        mutant.published.storybookIndex.fixture.answer.count = 4;
      },
    ],
    [
      'published.storybookIndex.plain.answer.reason',
      (mutant: any) => {
        mutant.published.storybookIndex.plain.answer.reason =
          REASON_INDEX_UNREADABLE;
      },
    ],
    [
      'published.storybookIndex.iframeUrlOnly.answer.state',
      (mutant: any) => {
        mutant.published.storybookIndex.iframeUrlOnly.answer.state =
          STATE_INDEX;
      },
    ],
    [
      'published.storybookIndex.unreadable.answer.reason',
      (mutant: any) => {
        mutant.published.storybookIndex.unreadable.answer.reason =
          REASON_NO_GLOBAL;
      },
    ],
  ];
  let firstRed = '';
  for (const [field, mutate] of mutants) {
    const mutant = JSON.parse(JSON.stringify(record));
    mutate(mutant);
    let failure: Error | null = null;
    try {
      assertRecordMatches(mutant, live);
    } catch (error) {
      failure = error instanceof Error ? error : new Error(String(error));
    }
    assert.ok(
      failure !== null,
      `the mutant moving ${field} passed the pin, so the mutation is not caught`,
    );
    assert.ok(
      failure.message.includes(field),
      `the mutant moving ${field} reddened without naming it: ${failure.message}`,
    );
    assert.ok(
      failure.message.includes(CAPTURE_COMMAND),
      `the mutant moving ${field} does not name the re-capture command: ${failure.message}`,
    );
    firstRed = firstRed === '' ? failure.message.split('\n')[0] : firstRed;
  }
  assertRecordMatches(record, live);
  console.log(`state answer mutant red: ${firstRed}`);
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
