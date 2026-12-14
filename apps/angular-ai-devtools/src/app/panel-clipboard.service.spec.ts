/**
 * The clipboard, driven — SC3 (M072 T003), E4, AC6.
 *
 * AC6 and E4 name the empty case: `navigator.clipboard` is absent outside a secure context, and the
 * service must answer `cannot-tell` with its reason word — not `copied`, and not a rejection. That
 * is the first test here, and it drives a document that really has no `navigator.clipboard`: the
 * property is removed before the call and asserted absent, so a test that passed against a stubbed
 * API would not be the test E4 asks for.
 *
 * The other two hold the rest of AC3's reading. `copied` only after the write resolved — driven
 * with a write that has not resolved yet, so a service that answered early would redden, and
 * carrying the text the caller passed — and a rejected write reported as `cannot-tell` with
 * `write-rejected` rather than as a success it did not observe (N3).
 *
 * Nothing here reads the service's source: every assertion is an answer the caller received.
 */
import { TestBed } from '@angular/core/testing';
import { afterEach, describe, expect, it } from 'vitest';
import { PanelClipboardService } from './panel-clipboard.service';

/** The text both the accepting and the refusing cases hand to the one write. */
const TEXT = 'Panel shell controls are ready';

/** Install a clipboard whose one write this test controls, shadowing whatever the document has. */
function installClipboard(writeText: (text: string) => Promise<void>): {
  writes: string[];
} {
  const writes: string[] = [];
  Object.defineProperty(globalThis.navigator, 'clipboard', {
    value: {
      writeText: (text: string) => {
        writes.push(text);
        return writeText(text);
      },
    },
    configurable: true,
    writable: true,
  });
  return { writes };
}

/** Remove the clipboard entirely: the document E4 is about, where the API is simply not there. */
function removeClipboard(): void {
  Object.defineProperty(globalThis.navigator, 'clipboard', {
    value: undefined,
    configurable: true,
    writable: true,
  });
}

/** One turn of the event loop, so a promise chain has had its chance to settle. */
function tick(): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, 0));
}

describe('PanelClipboardService', () => {
  afterEach(() => {
    delete (globalThis.navigator as { clipboard?: unknown }).clipboard;
    TestBed.resetTestingModule();
  });

  it('answers cannot-tell with its reason when navigator.clipboard is absent, never copied and never a throw', async () => {
    removeClipboard();
    // The document under test, stated: this is the empty case, not a stub pretending to be one.
    expect(globalThis.navigator.clipboard).toBeUndefined();
    const service = TestBed.inject(PanelClipboardService);

    // Not a rejection: the unavailable case is an answer the caller can render.
    await expect(service.copy(TEXT)).resolves.toEqual({
      state: 'cannot-tell',
      reason: 'clipboard-unavailable',
    });

    // And not a success claim: the answer is not the word `copied`, and it is not `undefined`.
    const answer = await service.copy(TEXT);
    expect(answer.state).not.toBe('copied');
    expect(answer.state).toBe('cannot-tell');
    expect(answer).toHaveProperty('reason', 'clipboard-unavailable');
  });

  it('answers copied only after the write resolved', async () => {
    let releaseWrite: (() => void) | undefined;
    const pendingWrite = new Promise<void>((resolve) => {
      releaseWrite = resolve;
    });
    const clipboard = installClipboard(async () => {
      await pendingWrite;
    });
    const service = TestBed.inject(PanelClipboardService);

    const answer = service.copy(TEXT);
    let settled = false;
    void answer.then(() => {
      settled = true;
    });
    await tick();

    // The write has not resolved, so the service may not claim it did.
    expect(clipboard.writes).toEqual([TEXT]);
    expect(settled).toBe(false);

    releaseWrite?.();

    await expect(answer).resolves.toEqual({ state: 'copied' });
    expect(settled).toBe(true);
  });

  it('reports a rejected write as cannot-tell, never as a copy it did not observe', async () => {
    installClipboard(() =>
      Promise.reject(new Error('the document denied the write')),
    );
    const service = TestBed.inject(PanelClipboardService);

    // A rejection the panel cannot turn into a reading would be a throw the caller must catch;
    // a `copied` here would be the one lie this surface could tell (N3).
    await expect(service.copy(TEXT)).resolves.toEqual({
      state: 'cannot-tell',
      reason: 'write-rejected',
    });
  });
});
