/**
 * The panel's one clipboard writer — SC3 (M072 T003), E4, N3.
 *
 * There was no clipboard writer in this tree before this file: `extension/copy-to-agent.js:28-30`
 * states in the module itself that it is not one — no `document`, no `navigator.clipboard`, no
 * `execCommand` — and the measurement (`research/raw/m072-ds-services-measurement.json`,
 * `rendered.clipboard`) found no other. So this is the first definition, and what it prevents is a
 * second write appearing beside it.
 *
 * `navigator.clipboard` only. There is no `execCommand` fallback on purpose: a deprecated path that
 * succeeds differently is a second implementation of the same behaviour, and the milestone's
 * constraints name it out.
 *
 * The answer is the reading, and the reading has three cases rather than one:
 *
 *   copied        the write resolved. `copied` is returned only after `writeText` resolved, so the
 *                 panel never claims a write it did not observe.
 *   cannot-tell   `navigator.clipboard` is absent — which is the ordinary state of a document
 *                 outside a secure context — and the reason token `clipboard-unavailable` stands
 *                 beside it.
 *   cannot-tell   the API was present and the write rejected; the reason token is `write-rejected`.
 *
 * The unavailable case is an answer and not a throw (E4): a caller that had to catch an exception
 * would be reading a failure the panel could have stated, and a caller that fell back to a
 * "copied it!" message would be telling the one lie this surface could tell (N3).
 */
import { Injectable } from '@angular/core';

/** Why a copy could not be told: the API was absent, or the write it attempted was rejected. */
export type PanelClipboardAbsence = 'clipboard-unavailable' | 'write-rejected';

/**
 * What a copy answers. `copied` is the one observed success; `cannot-tell` carries the reason
 * beside it, so a caller renders a reading rather than a bare failure.
 */
export type PanelClipboardAnswer =
  | { readonly state: 'copied' }
  | { readonly state: 'cannot-tell'; readonly reason: PanelClipboardAbsence };

/**
 * The document's clipboard, or nothing at all. Typed as possibly absent because that is the whole
 * point of E4: `navigator.clipboard` is not there outside a secure context, and a service that
 * assumed it was would throw before it could answer.
 */
function documentClipboard(): Clipboard | null | undefined {
  return (globalThis.navigator as Navigator | undefined)?.clipboard;
}

@Injectable({ providedIn: 'root' })
export class PanelClipboardService {
  /**
   * The one clipboard write. It awaits the platform's own promise and reports what that promise
   * said, so `copied` is an observation and `cannot-tell` is the absence with its reason.
   *
   * @param text the text the surface wants on the clipboard
   */
  async copy(text: string): Promise<PanelClipboardAnswer> {
    const clipboard = documentClipboard();

    // The unavailable case is an answer: absent API, named reason, no throw and no fallback.
    if (clipboard === null || clipboard === undefined) {
      return { state: 'cannot-tell', reason: 'clipboard-unavailable' };
    }

    try {
      await clipboard.writeText(text);
    } catch {
      // A rejected write was not observed to succeed, so it is not a success claim either.
      return { state: 'cannot-tell', reason: 'write-rejected' };
    }

    // Only now: the write resolved, so the panel may say the text went to the clipboard.
    return { state: 'copied' };
  }
}
