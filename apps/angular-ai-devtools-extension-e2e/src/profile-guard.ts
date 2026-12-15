/**
 * M074 T004 — SC3: give each Playwright run its own throwaway profile under the ignored `tmp/` root,
 * and refuse a shared or account-bearing profile before any browser launches.
 *
 * The profile path is resolved (including any symlink along the way) before it is judged, so a
 * traversal or a link into `.browsers/` is refused rather than only a literal path prefix. The
 * account rule is `accountState` from `.commandcode/skills/control-ai-browsers/scripts/control.mjs`,
 * adopted rather than reimplemented (INTENT C4, N5): a missing `Default/Preferences` is clean, an
 * existing file that cannot be parsed is refused as unreadable, and a parsed file is judged by
 * `accountState` and refused when it records an account entry or a completed sync setup.
 *
 * This module is pure (no Playwright import), so a `node:test` can import and exercise it.
 */
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  realpathSync,
  rmdirSync,
  rmSync,
} from 'node:fs';
import {
  basename,
  dirname,
  isAbsolute,
  join,
  relative,
  resolve,
} from 'node:path';
import { accountState } from '../../../.commandcode/skills/control-ai-browsers/scripts/control.mjs';

/** The throwaway root under the repository's ignored `tmp/` (`.gitignore:17`). */
const THROWAWAY_SEGMENTS = ['tmp', 'extension-playwright'] as const;

/** The registry that states the shared instance root (`profilesRoot: ".browsers"`). */
const REGISTRY_SEGMENTS = [
  '.commandcode',
  'skills',
  'control-ai-browsers',
  'instances.json',
] as const;

/** Profiles made by this run: the tracked half of "removes only a directory the run created". */
const CREATED = new Set<string>();

export interface ThrowawayProfileOptions {
  repoRoot: string;
  explicitPath?: string;
}

export interface GuardProfileOptions {
  repoRoot: string;
}

export interface AccountReading {
  accounts: number;
  syncSetup: boolean;
  readable: boolean;
}

interface SharedRoot {
  path: string;
  kind: string;
  reason: string;
}

/** Windows paths are case-insensitive; folding keeps containment checks stable there. */
function fold(text: string): string {
  return process.platform === 'win32' ? text.toLowerCase() : text;
}

/** Resolve a handed path against the repository root when it is relative. */
function resolveAgainst(path: string, repoRoot: string): string {
  return isAbsolute(path) ? resolve(path) : resolve(repoRoot, path);
}

/**
 * The path a filesystem lookup resolves to: every existing ancestor through its real path, with the
 * not-yet-existing tail kept, so a symlink or junction into a shared directory is seen as its target.
 */
function canonicalPath(input: string): string {
  const absolute = resolve(input);
  const tail: string[] = [];
  let current = absolute;

  while (!existsSync(current)) {
    const parent = dirname(current);
    if (parent === current) break;
    tail.unshift(basename(current));
    current = parent;
  }

  try {
    return resolve(realpathSync.native(current), ...tail);
  } catch {
    return absolute;
  }
}

/** Whether `child` is `root` itself or lies under it. */
function isInside(root: string, child: string): boolean {
  const between = relative(fold(root), fold(child));

  return (
    between === '' ||
    (!/^\.\.(?:[\\/]|$)/.test(between) && !isAbsolute(between))
  );
}

/** Whether any path segment equals `segment`, compared as Windows compares them. */
function hasSegment(path: string, segment: string): boolean {
  const wanted = fold(segment);

  return fold(path)
    .split(/[\\/]+/)
    .some((part) => part === wanted);
}

/** Whether the path carries the consecutive `tmp/extension-playwright` throwaway segments. */
function hasThrowawaySegments(path: string): boolean {
  const parts = fold(path).split(/[\\/]+/);

  for (let index = 0; index < parts.length - 1; index += 1) {
    if (
      parts[index] === fold(THROWAWAY_SEGMENTS[0]) &&
      parts[index + 1] === fold(THROWAWAY_SEGMENTS[1])
    ) {
      return true;
    }
  }

  return false;
}

/** Whether the path carries the shared `tmp/control-ai-browsers` state segments. */
function hasStateSegments(path: string): boolean {
  const parts = fold(path).split(/[\\/]+/);

  for (let index = 0; index < parts.length - 1; index += 1) {
    if (parts[index] === 'tmp' && parts[index + 1] === 'control-ai-browsers') {
      return true;
    }
  }

  return false;
}

/** The registry's `profilesRoot`, read from `instances.json` rather than written here. */
function profilesRootOf(repoRoot: string): string {
  const file = join(repoRoot, ...REGISTRY_SEGMENTS);
  let registry: unknown;

  try {
    registry = JSON.parse(readFileSync(file, 'utf8'));
  } catch (error) {
    throw new Error(
      `refused: the shared profile registry ${file} could not be read (${error instanceof Error ? error.message : String(error)}), so no profile can be judged against the shared instance root; create a fresh throwaway profile under ${join(repoRoot, ...THROWAWAY_SEGMENTS.slice(0, 1))} instead`,
    );
  }

  const profilesRoot = (registry as { profilesRoot?: unknown } | null)
    ?.profilesRoot;

  if (typeof profilesRoot !== 'string' || profilesRoot.trim() === '') {
    throw new Error(
      `refused: ${file} does not state a profilesRoot string, so the shared instance root is unknown; create a fresh throwaway profile under ${join(repoRoot, 'tmp')} instead`,
    );
  }

  return profilesRoot;
}

/** Every directory a profile must not resolve into, most specific first. */
function sharedRootsOf(repoRoot: string): SharedRoot[] {
  const root = resolve(repoRoot);
  const profilesRoot = profilesRootOf(root);
  const artifactRoot = resolve(root, '.commandcode', 'worktrees');

  return [
    {
      path: resolve(root, profilesRoot),
      kind: 'shared instance root',
      reason: `the shared instance root holds the shared browser profiles and their multi-GB models (instances.json profilesRoot ${JSON.stringify(profilesRoot)}, .gitignore:11)`,
    },
    {
      path: resolve(artifactRoot, profilesRoot),
      kind: 'shared instance root',
      reason: `the shared instance root under ${artifactRoot} holds the shared browser profiles (instances.json profilesRoot ${JSON.stringify(profilesRoot)})`,
    },
    {
      path: resolve(artifactRoot, 'tmp', 'control-ai-browsers'),
      kind: 'shared instance state directory',
      reason:
        'the shared instance state directory holds the shared browser state files and pins',
    },
    {
      path: resolve(root, 'tmp', 'control-ai-browsers'),
      kind: 'shared instance state directory',
      reason:
        'the instance state directory (tmp/control-ai-browsers) holds shared browser state',
    },
    {
      path: artifactRoot,
      kind: 'shared instance artifact root',
      reason: `the shared artifact layout ${artifactRoot} holds the shared instance profiles and state (.gitignore .commandcode/worktrees/)`,
    },
  ];
}

/**
 * Refuse a profile path that resolves inside the shared instance root `.browsers/` or an instance
 * state directory, naming the path handed, the shared root/state reason and the remedy.
 */
function refuseSharedProfilePath(
  profileDir: string,
  { repoRoot }: GuardProfileOptions,
): void {
  const root = resolve(repoRoot);
  const resolved = resolveAgainst(profileDir, root);
  const canonical = canonicalPath(resolved);
  const profilesRoot = profilesRootOf(root);
  const profilesName = basename(profilesRoot.replace(/[\\/]+$/, ''));
  const remedy = `create a fresh throwaway profile under ${join(root, 'tmp')} instead`;

  for (const shared of sharedRootsOf(root)) {
    for (const candidate of [resolved, canonical]) {
      if (isInside(shared.path, candidate)) {
        throw new Error(
          `refused: profile path ${JSON.stringify(profileDir)} resolves to ${candidate}, inside ${shared.kind} ${shared.path} — ${shared.reason}. An instance profile must never be shared with a Playwright run; ${remedy}`,
        );
      }
    }
  }

  for (const candidate of [resolved, canonical]) {
    if (hasSegment(candidate, profilesName)) {
      throw new Error(
        `refused: profile path ${JSON.stringify(profileDir)} resolves to ${candidate}, inside the shared instance root ${profilesName} (instances.json profilesRoot ${JSON.stringify(profilesRoot)}, .gitignore:11) — the shared instance root holds the shared browser profiles and their multi-GB models. An instance profile must never be shared with a Playwright run; ${remedy}`,
      );
    }

    if (hasStateSegments(candidate)) {
      throw new Error(
        `refused: profile path ${JSON.stringify(profileDir)} resolves to ${candidate}, inside an instance state directory (tmp/control-ai-browsers) — the shared instance state directory holds the shared browser state files and pins. An instance profile must never be shared with a Playwright run; ${remedy}`,
      );
    }
  }
}

/**
 * Read `<profileDir>/Default/Preferences` the way `control.mjs`'s `profileAccount` does, but hold the
 * account rule to `accountState` imported from `control.mjs` rather than a second copy of it.
 */
function readAccount(profileDir: string): AccountReading {
  const file = join(profileDir, 'Default', 'Preferences');

  if (!existsSync(file)) {
    return { accounts: 0, syncSetup: false, readable: true };
  }

  try {
    const parsed: unknown = JSON.parse(readFileSync(file, 'utf8'));

    return { ...accountState(JSON.stringify(parsed)), readable: true };
  } catch {
    return { accounts: 0, syncSetup: false, readable: false };
  }
}

/**
 * Refuse a profile whose `Default/Preferences` records an account or a completed sync setup, or
 * exists but cannot be read or parsed. A missing `Preferences` is clean: a profile that never ran
 * has no account.
 */
function refuseAccountProfile(
  profileDir: string,
  { repoRoot }: GuardProfileOptions,
): void {
  const root = resolve(repoRoot);
  const resolved = resolveAgainst(profileDir, root);
  const preferences = join(resolved, 'Default', 'Preferences');
  const account = readAccount(resolved);
  const remedy = `Delete ${resolved} (stopped) and "up" again, and create a fresh throwaway profile under ${join(root, 'tmp')} instead`;

  if (!account.readable) {
    throw new Error(
      `refused: profile path ${JSON.stringify(profileDir)} (${resolved}) has a Default/Preferences (${preferences}) that exists but could not be read, so its account state is unknown; an instance profile must never hold an account, so this is refused rather than assumed clean. ${remedy}`,
    );
  }

  if (account.accounts > 0 || account.syncSetup) {
    throw new Error(
      `refused: profile path ${JSON.stringify(profileDir)} (${resolved}) holds a signed-in account (${account.accounts} account entr${account.accounts === 1 ? 'y' : 'ies'}, sync set up: ${account.syncSetup}); an instance profile must never hold one. ${remedy}`,
    );
  }
}

/**
 * Refuse a shared path first, then an account-bearing or unreadable Preferences.
 */
export function guardProfile(
  profileDir: string,
  { repoRoot }: GuardProfileOptions,
): void {
  if (typeof profileDir !== 'string' || profileDir.trim() === '') {
    throw new Error(
      'refused: guardProfile needs a profile directory path; create a fresh throwaway profile under tmp/ instead',
    );
  }

  if (typeof repoRoot !== 'string' || repoRoot.trim() === '') {
    throw new Error(
      'refused: guardProfile needs the repository root to resolve the shared instance root; create a fresh throwaway profile under tmp/ instead',
    );
  }

  refuseSharedProfilePath(profileDir, { repoRoot });
  refuseAccountProfile(profileDir, { repoRoot });
}

/**
 * Create a fresh unique directory under `<repoRoot>/tmp/extension-playwright/` (`mkdtemp`, so two
 * concurrent runs never share a directory), or accept an explicit path after the path and account
 * guards pass and after refusing a path that already exists.
 */
export function createThrowawayProfile({
  repoRoot,
  explicitPath,
}: ThrowawayProfileOptions): string {
  if (typeof repoRoot !== 'string' || repoRoot.trim() === '') {
    throw new Error(
      'refused: createThrowawayProfile needs the repository root to place its throwaway profile under tmp/',
    );
  }

  const root = resolve(repoRoot);

  if (explicitPath !== undefined) {
    const resolved = resolveAgainst(explicitPath, root);

    guardProfile(resolved, { repoRoot: root });

    if (existsSync(resolved)) {
      throw new Error(
        `refused: profile path ${JSON.stringify(explicitPath)} (resolved to ${resolved}) already exists, so a second run would reuse an earlier run's profile; pass no explicit path so a fresh throwaway profile is created under ${join(root, 'tmp')}`,
      );
    }

    CREATED.add(fold(canonicalPath(resolved)));
    return resolved;
  }

  const parent = join(root, ...THROWAWAY_SEGMENTS);
  mkdirSync(parent, { recursive: true });
  const created = mkdtempSync(join(parent, 'run-'));
  CREATED.add(fold(canonicalPath(created)));
  return resolve(created);
}

/** Remove the throwaway root when it is empty, leaving nothing new under `tmp/`. */
function removeEmptyThrowawayRoot(target: string): void {
  let current = dirname(target);

  while (current !== dirname(current)) {
    if (
      basename(current) === THROWAWAY_SEGMENTS[1] &&
      basename(dirname(current)) === THROWAWAY_SEGMENTS[0]
    ) {
      try {
        rmdirSync(current);
      } catch {
        // Not empty (another run holds its own profile there), already gone, or busy: leave it.
      }
      return;
    }
    if (!hasThrowawaySegments(current)) return;
    current = dirname(current);
  }
}

/**
 * Remove only a directory this run created (tracked) or one under the throwaway root, retrying a
 * transient Windows `EPERM`/`EBUSY` with a bounded backoff, and drop the throwaway root when empty.
 */
export function removeThrowawayProfile(profileDir: string): void {
  if (typeof profileDir !== 'string' || profileDir.trim() === '') {
    throw new Error(
      'refused: removeThrowawayProfile needs a profile directory path; the throwaway root is tmp/extension-playwright',
    );
  }

  const target = resolve(profileDir);
  const key = fold(canonicalPath(target));
  const throwaway =
    hasThrowawaySegments(target) || hasThrowawaySegments(canonicalPath(target));

  if (!CREATED.has(key) && !throwaway) {
    throw new Error(
      `refused: removeThrowawayProfile will not remove ${profileDir} — it is neither a profile this run created nor under the throwaway root tmp/extension-playwright; a shared or unrelated profile is never deleted by a run`,
    );
  }

  let lastError: unknown = null;
  for (let attempt = 0; attempt < 8; attempt += 1) {
    try {
      rmSync(target, {
        recursive: true,
        force: true,
        maxRetries: 5,
        retryDelay: 100,
      });
      lastError = null;
      break;
    } catch (error) {
      lastError = error;
      const code =
        error !== null && typeof error === 'object'
          ? (error as { code?: unknown }).code
          : undefined;
      if (code !== 'EPERM' && code !== 'EBUSY' && code !== 'ENOTEMPTY') {
        throw error;
      }
    }
  }

  if (lastError !== null) {
    throw lastError instanceof Error ? lastError : new Error(String(lastError));
  }

  CREATED.delete(key);
  removeEmptyThrowawayRoot(target);
}
