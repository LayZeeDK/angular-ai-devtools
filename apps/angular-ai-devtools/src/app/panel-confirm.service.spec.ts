/**
 * The confirm gate, driven — SC1 (M072 T002).
 *
 * SC1 says the panel gains a control that asks before it acts, and that both answers are the
 * dialog's own: `confirm(request)` resolves `true` when the dialog is accepted and `false` when it is
 * dismissed. A dismissal is an answer, not a hang (INTENT's E2): Escape, the backdrop and the dialog's
 * close control all settle the gate `false`, and nothing is left pending behind them.
 *
 * So this spec drives the answers through the real CDK dialog rather than around it, and the two
 * tests are the two edges PLAN.md's held-out mapping names. Nothing here reads the service's source:
 * what the gate answers is the dialog's close value, and the only way to see that is to open the
 * dialog, answer it, and await the promise the caller was handed.
 *
 * The dismissal is dispatched where the browser puts it. CDK 22's overlay keyboard dispatcher
 * subscribes to `keydown` on `body` (`OverlayKeyboardDispatcher.add` → `renderer.listen('body',
 * 'keydown', …)`), and the browser's own keydown target inside the dialog is the container CDK focuses
 * — `.cdk-dialog-container`, which carries `tabindex="-1"` — so the event bubbles from there to `body`.
 * `DialogRef` then compares the legacy `keyCode` against Escape (`event.keyCode === ESCAPE`), which is
 * why this spec builds the event with `keyCode` 27 and asserts it carries that before dispatching:
 * an event dispatched on `document`, which never reaches a listener on its own descendant `body`, or an
 * event carrying `key` alone and no `keyCode`, leaves the gate waiting for an answer that cannot come,
 * and a test that waits for it fails as a timeout rather than as the hung dismissal it actually is.
 */
import { TestBed } from '@angular/core/testing';
import { OverlayContainer } from '@angular/cdk/overlay';
import { afterEach, describe, expect, it } from 'vitest';
import { PanelConfirmService } from './panel-confirm.service';
import type { PanelConfirmRequest } from './panel-confirm.service';

/** The request both answers are driven with: the four things the dialog renders, and nothing else. */
const REQUEST: PanelConfirmRequest = {
  title: 'Confirm action',
  body: 'Do you want to continue with this action?',
  acceptLabel: 'Accept',
  dismissLabel: 'Dismiss',
};

/** The legacy key code CDK's `DialogRef` compares the Escape it receives against. */
const ESCAPE_KEY_CODE = 27;

/** One turn of the event loop: the dialog's first render lands on the microtask/task after `open`. */
function tick(): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, 0));
}

/** The dialog containers in the document: one per open gate, and none once it has closed. */
function dialogContainers(): Element[] {
  return Array.from(document.querySelectorAll('.cdk-dialog-container'));
}

/** The open dialog's answer with this label, or a refusal naming the ones it does render. */
function answerButton(label: string): HTMLButtonElement {
  const buttons = Array.from(
    document.querySelectorAll<HTMLButtonElement>(
      '.panel-confirm-actions button',
    ),
  );
  const found = buttons.find((button) => button.textContent?.trim() === label);
  if (found === undefined) {
    throw new Error(
      `the open confirm dialog renders no "${label}" answer; it renders ${JSON.stringify(
        buttons.map((button) => button.textContent?.trim()),
      )}`,
    );
  }
  return found;
}

/**
 * The Escape the browser would deliver: `key` and `keyCode` both Escape, bubbling from the element the
 * dialog focused up to the `body` CDK listens on. The cast-free `Object.defineProperty` is deliberate —
 * `keyCode` is the legacy property CDK 22's `DialogRef` reads and the typed `KeyboardEventInit` no
 * longer declares — and the caller asserts the value it carries, so a spec that stopped building a
 * real Escape key would redden rather than wait.
 */
function escapeKeydown(): KeyboardEvent {
  const escape = new KeyboardEvent('keydown', {
    key: 'Escape',
    code: 'Escape',
    bubbles: true,
    cancelable: true,
  });
  Object.defineProperty(escape, 'keyCode', { value: ESCAPE_KEY_CODE });
  return escape;
}

describe('PanelConfirmService', () => {
  let overlayContainer: OverlayContainer;

  afterEach(() => {
    overlayContainer?.ngOnDestroy();
    document.body.querySelectorAll('.cdk-overlay-container').forEach((node) => {
      node.textContent = '';
    });
    TestBed.resetTestingModule();
  });

  it('resolves true when the dialog is accepted and false when it is dismissed', async () => {
    TestBed.configureTestingModule({});
    overlayContainer = TestBed.inject(OverlayContainer);
    const service = TestBed.inject(PanelConfirmService);

    // The true branch: the dialog is open, the accept answer is one of its two exits, and the promise
    // the caller holds resolves `true` from the close value the dialog reports.
    const accepted = service.confirm(REQUEST);
    await tick();
    expect(dialogContainers()).toHaveLength(1);
    answerButton('Accept').click();
    await expect(accepted).resolves.toBe(true);
    expect(dialogContainers()).toHaveLength(0);

    // The false branch, through the dialog's own close control rather than the keyboard: a dismissal is
    // an answer whichever exit produced it, and it settles `false` — no default and no second path.
    const dismissed = service.confirm(REQUEST);
    await tick();
    expect(dialogContainers()).toHaveLength(1);
    answerButton('Dismiss').click();
    await expect(dismissed).resolves.toBe(false);
    expect(dialogContainers()).toHaveLength(0);
  });

  it('dismissal arrives as an answer: Escape settles the gate false and nothing is left pending', async () => {
    TestBed.configureTestingModule({});
    overlayContainer = TestBed.inject(OverlayContainer);
    const service = TestBed.inject(PanelConfirmService);

    const dismissed = service.confirm(REQUEST);
    await tick();
    expect(dialogContainers()).toHaveLength(1);

    // The element the browser's keydown would carry, as CDK focuses it on open.
    const container = dialogContainers()[0];
    if (container === undefined) {
      throw new Error(
        'the confirm gate opened no dialog container to dispatch the dismissal at',
      );
    }
    const escape = escapeKeydown();
    expect(escape.key).toBe('Escape');
    expect(escape.keyCode).toBe(ESCAPE_KEY_CODE);
    container.dispatchEvent(escape);

    // This is E2's whole point: the promise settles, and it settles `false`. A dismissal that were a
    // hang would time this test out; nothing in it widens the timeout to hide that.
    await expect(dismissed).resolves.toBe(false);
    expect(dialogContainers()).toHaveLength(0);

    // And nothing is left pending behind the dismissal: the gate is not stuck shut, so the next caller
    // opens it and answers it as if the dismissed one had never been.
    const next = service.confirm(REQUEST);
    await tick();
    expect(dialogContainers()).toHaveLength(1);
    answerButton('Accept').click();
    await expect(next).resolves.toBe(true);
    expect(dialogContainers()).toHaveLength(0);
  });
});
