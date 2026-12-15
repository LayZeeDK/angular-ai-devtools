/**
 * M074 T004 — SC3: the guarded launch helper the Playwright project launches every spec through.
 *
 * `openExtensionContext` runs `guardProfile` before calling its injected `launch`, so a shared,
 * account-bearing or unreadable profile is refused before `chromium.launchPersistentContext` is
 * ever invoked, and the module itself carries no Playwright import: the spec injects
 * `chromium.launchPersistentContext` bound to `chromium`.
 */
import { guardProfile, removeThrowawayProfile } from './profile-guard.ts';

export interface LaunchOptions {
  headless: boolean;
  args: string[];
}

export type Launch<T> = (profileDir: string, options: LaunchOptions) => T;

export interface OpenExtensionContextOptions<T> {
  profileDir: string;
  extensionDir: string;
  repoRoot: string;
  launch: Launch<T>;
}

export interface ServiceWorkerLike {
  url(): string;
}

export interface ServiceWorkerContextLike<T extends ServiceWorkerLike> {
  serviceWorkers(): T[];
  waitForEvent(
    event: 'serviceworker',
    options: { timeout: number },
  ): Promise<T>;
}

export interface CloseableContext {
  close(): Promise<unknown> | unknown;
}

export interface CloseExtensionRunOptions {
  remove?: (profileDir: string) => void;
}

/**
 * Refuse a shared, account-bearing or unreadable profile before launching, then invoke the injected
 * launch function once with the unpacked extension loaded.
 */
export function openExtensionContext<T>({
  profileDir,
  extensionDir,
  repoRoot,
  launch,
}: OpenExtensionContextOptions<T>): T {
  if (typeof launch !== 'function') {
    throw new Error(
      'refused: openExtensionContext needs an injected launch function; no browser is launched without one',
    );
  }

  guardProfile(profileDir, { repoRoot });

  return launch(profileDir, {
    headless: false,
    args: [
      `--disable-extensions-except=${extensionDir}`,
      `--load-extension=${extensionDir}`,
    ],
  });
}

/**
 * Wait for the extension's service worker event with a deadline, returning one already registered
 * when the context carries it.
 */
export async function waitForServiceWorker<T extends ServiceWorkerLike>(
  context: ServiceWorkerContextLike<T>,
  timeoutMs: number,
): Promise<T> {
  if (!Number.isFinite(timeoutMs) || timeoutMs <= 0) {
    throw new Error(
      `refused: waitForServiceWorker needs a positive deadline in milliseconds, got ${String(timeoutMs)}`,
    );
  }

  const existing = context
    .serviceWorkers()
    .find((candidate) =>
      /^chrome-extension:\/\/[a-p]{32}\/background\.js$/.test(candidate.url()),
    );

  if (existing !== undefined) return existing;

  return context.waitForEvent('serviceworker', { timeout: timeoutMs });
}

/**
 * The id from `chrome-extension://<id>/background.js`, throwing naming the URL when it does not
 * match.
 */
export function extensionWorkerId(workerUrl: string): string {
  const match = /^chrome-extension:\/\/([a-p]{32})\/background\.js$/.exec(
    workerUrl,
  );

  if (match === null || match[1] === undefined) {
    throw new Error(
      `the service worker URL ${JSON.stringify(workerUrl)} does not match chrome-extension://<id>/background.js with an a-p id`,
    );
  }

  return match[1];
}

/**
 * Close the context and always remove the run's throwaway profile, even when closing throws.
 */
export async function closeExtensionRun(
  context: CloseableContext | null,
  profileDir: string,
  options: CloseExtensionRunOptions = {},
): Promise<void> {
  const remove = options.remove ?? removeThrowawayProfile;

  try {
    if (context !== null) await context.close();
  } finally {
    remove(profileDir);
  }
}
