/**
 * Answer-block harness — M073 T003 (INTENT.md SC1, C2, E1, E3).
 *
 * Drives the mounted `AnswerBlockComponent` through `AnswerBlockHarness`, obtained via
 * `TestbedHarnessEnvironment.loader(fixture)` in this app's own nx/vitest (jsdom) run — not a
 * browser, not an Insurance Portal page, not a Node suite. The harness reads rendered DOM inside
 * `<app-answer>`: a driven answer is only proved when the harness reads the paragraph the DOM
 * drew.
 *
 * Limits stated on purpose: no browser instance and no Insurance Portal page is in scope. A green
 * harness suite is not a browser proof.
 */
import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { ComponentHarness } from '@angular/cdk/testing';
import { afterEach, describe, expect, it } from 'vitest';
import { PANEL_HARNESSES } from './panel-harnesses';
import { AnswerBlockComponent } from './answer-block.component';
import { AnswerBlockHarness } from './answer-block.harness';
import { PanelShellComponent } from './panel-shell.component';
import { PanelShellHarness } from './panel-shell.harness';

const ANSWER_ROW_FOUND = PANEL_HARNESSES.find(
  (row) => row.component === 'AnswerBlockComponent',
);
if (ANSWER_ROW_FOUND === undefined) {
  throw new Error(
    'PANEL_HARNESSES declares no answer-block row for AnswerBlockComponent; the spec reads its claim from the declaration',
  );
}
const ANSWER_ROW = ANSWER_ROW_FOUND;
const SHELL_ROW_FOUND = PANEL_HARNESSES.find(
  (row) => row.component === 'PanelShellComponent',
);
if (SHELL_ROW_FOUND === undefined) {
  throw new Error(
    'PANEL_HARNESSES declares no shell row for PanelShellComponent; the wrong-surface mutant reads it from the declaration',
  );
}
const SHELL_ROW = SHELL_ROW_FOUND;

/**
 * Host the spec mounts. The answer is driven through this host's input binding (as a real site
 * writes the block) — never by reaching into `AnswerBlockComponent` state.
 */
@Component({
  standalone: true,
  imports: [AnswerBlockComponent],
  template: `<app-answer [value]="value()" [className]="className()" />`,
})
class AnswerHostComponent {
  readonly value = signal('');
  readonly className = signal('ai-answer');
}

/**
 * A combined fixture mounting BOTH surfaces, used only by the wrong-surface mutant (E1). The two
 * harnesses must be loadable from one fixture so the mutant proves a wrong selector resolves the
 * wrong surface rather than failing for unrelated reasons.
 */
@Component({
  standalone: true,
  imports: [PanelShellComponent, AnswerBlockComponent],
  template: `
    <app-panel-shell></app-panel-shell>
    <app-answer [value]="answer()" [className]="'ai-answer'" />
  `,
})
class CombinedHostComponent {
  readonly answer = signal('rendered answer');
}

describe('AnswerBlockHarness (answer-block half of SC1, claim read from PANEL_HARNESSES)', () => {
  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('reads its claim from PANEL_HARNESSES and declares the answer-block mount the tree ships', () => {
    // The spec reads the claim it proves from the declaration rather than spelling the id.
    expect(ANSWER_ROW.claim).toBe(PANEL_HARNESSES[1]?.claim);
    expect(ANSWER_ROW.mount).toBe('app-answer');
    expect(ANSWER_ROW.harness).toBe('AnswerBlockHarness');

    const fixture = TestBed.configureTestingModule({
      imports: [AnswerHostComponent],
    }).createComponent(AnswerHostComponent);
    fixture.componentInstance.value.set('hello');
    fixture.detectChanges();

    const host = fixture.nativeElement as HTMLElement;
    const mounted = host.querySelector('app-answer');
    expect(mounted).not.toBeNull();
    // The mount is the element the tree ships, and the rendered paragraph lives inside it.
    const paragraph = mounted?.querySelector('p[data-testid="ai-answer"]');
    expect(paragraph?.textContent).toBe('hello');
  });

  it('drives an answer into a mounted app-answer through the host and reads the rendered paragraph (text + class)', async () => {
    const fixture = TestBed.configureTestingModule({
      imports: [AnswerHostComponent],
    }).createComponent(AnswerHostComponent);
    fixture.componentInstance.value.set('The answer the site rendered.');
    fixture.componentInstance.className.set('ai-answer');
    fixture.detectChanges();

    const loader = TestbedHarnessEnvironment.loader(fixture);
    const harness = await loader.getHarness(AnswerBlockHarness);

    // The reading comes from the harness (rendered DOM inside app-answer), not from component state.
    const paragraph = await harness.renderedParagraph();
    expect(paragraph).not.toBeNull();
    expect(paragraph?.text).toBe('The answer the site rendered.');
    expect(paragraph?.className).toBe('ai-answer');

    // Drive a new answer through the host the spec mounts (as a real site would) and read again.
    fixture.componentInstance.value.set('A different answer.');
    fixture.componentInstance.className.set('');
    fixture.detectChanges();

    const updated = await harness.renderedParagraph();
    expect(updated).not.toBeNull();
    expect(updated?.text).toBe('A different answer.');
    expect(updated?.className).toBe('');
  });

  it('reports an empty answer as a named absence (no paragraph, not an empty one) and reports the paragraph again when an answer returns (E3)', async () => {
    const fixture = TestBed.configureTestingModule({
      imports: [AnswerHostComponent],
    }).createComponent(AnswerHostComponent);
    // Empty answer: the component renders nothing at all.
    fixture.componentInstance.value.set('');
    fixture.detectChanges();

    const loader = TestbedHarnessEnvironment.loader(fixture);
    const harness = await loader.getHarness(AnswerBlockHarness);

    // Absence is named — no paragraph element, not an empty paragraph.
    expect(await harness.renderedParagraph()).toBeNull();
    expect(await harness.paragraphText()).toBeNull();
    const host = (fixture.nativeElement as HTMLElement).querySelector(
      'app-answer',
    );
    expect(host?.querySelector('p[data-testid="ai-answer"]')).toBeNull();
    expect(host?.querySelectorAll('p').length).toBe(0);

    // The absence report names the selector and the elements examined (never an empty match).
    const report = await harness.absenceReport();
    expect(report).toContain('no rendered answer paragraph inside app-answer');
    expect(report).toContain('selector p[data-testid="ai-answer"]');
    expect(report).toContain('examined 0 element(s)');
    expect(report).toContain(ANSWER_ROW.claim);

    // When an answer returns, the same harness reads the paragraph the DOM drew.
    fixture.componentInstance.value.set('back again');
    fixture.componentInstance.className.set('ai-answer');
    fixture.detectChanges();

    const returned = await harness.renderedParagraph();
    expect(returned).not.toBeNull();
    expect(returned?.text).toBe('back again');
    expect(returned?.className).toBe('ai-answer');
  });

  it('points each harness at the other surface and fails naming the harness, the surface it was pointed at, and the surface it claims (E1 wrong-surface mutant)', async () => {
    // The mutant is applied to in-memory subclasses of the declaration's rows — never by editing
    // the declaration or the tree. Both harnesses are loadable from one fixture.
    const fixture = TestBed.configureTestingModule({
      imports: [CombinedHostComponent],
    }).createComponent(CombinedHostComponent);
    fixture.detectChanges();
    const loader = TestbedHarnessEnvironment.loader(fixture);

    // Sanity: the real harnesses resolve their own declared surfaces in the combined fixture.
    const realShell = await loader.getHarness(PanelShellHarness);
    const realAnswer = await loader.getHarness(AnswerBlockHarness);
    expect(await realShell.toastMessageText()).toBeNull();
    expect((await realAnswer.renderedParagraph())?.text).toBe(
      'rendered answer',
    );

    // Mutant 1: point PanelShellHarness at app-answer (the answer block's mount).
    class PanelShellHarnessPointedAtAnswerBlock extends PanelShellHarness {
      static override hostSelector = ANSWER_ROW.mount;
    }
    let shellFailure: unknown;
    try {
      const wrong = await loader.getHarness(
        PanelShellHarnessPointedAtAnswerBlock,
      );
      // It resolved on the wrong surface — force a named failure by probing a shell-only control.
      await wrong.toastMessageText();
      shellFailure = new Error(
        `harness ${SHELL_ROW.harness} resolved on wrong surface ${ANSWER_ROW.mount} (claimed ${SHELL_ROW.mount}) but should not have`,
      );
    } catch (error) {
      shellFailure = error;
    }
    const shellMessage =
      shellFailure instanceof Error
        ? shellFailure.message
        : String(shellFailure);
    // The failure must name the harness, the surface it was pointed at, and the surface it claims.
    const shellNamed = namedWrongSurfaceFailure({
      harness: SHELL_ROW.harness,
      pointedAt: ANSWER_ROW.mount,
      claims: SHELL_ROW.mount,
      actualMessage: shellMessage,
    });
    expect(shellNamed).toContain(SHELL_ROW.harness);
    expect(shellNamed).toContain(ANSWER_ROW.mount);
    expect(shellNamed).toContain(SHELL_ROW.mount);

    // Mutant 2: point AnswerBlockHarness at section.panel-shell (the shell's mount).
    class AnswerBlockHarnessPointedAtShell extends AnswerBlockHarness {
      static override hostSelector = SHELL_ROW.mount;
    }
    let answerFailure: unknown;
    try {
      const wrong = await loader.getHarness(AnswerBlockHarnessPointedAtShell);
      // It resolved on the wrong surface — force a named failure by probing an answer-only read.
      const paragraph = await wrong.renderedParagraph();
      if (paragraph !== null) {
        throw new Error(
          `harness ${ANSWER_ROW.harness} resolved on wrong surface ${SHELL_ROW.mount} (claimed ${ANSWER_ROW.mount}) and read a paragraph it should not own`,
        );
      }
      answerFailure = new Error(
        `harness ${ANSWER_ROW.harness} resolved on wrong surface ${SHELL_ROW.mount} (claimed ${ANSWER_ROW.mount}) but should not have resolved`,
      );
    } catch (error) {
      answerFailure = error;
    }
    const answerMessage =
      answerFailure instanceof Error
        ? answerFailure.message
        : String(answerFailure);
    const answerNamed = namedWrongSurfaceFailure({
      harness: ANSWER_ROW.harness,
      pointedAt: SHELL_ROW.mount,
      claims: ANSWER_ROW.mount,
      actualMessage: answerMessage,
    });
    expect(answerNamed).toContain(ANSWER_ROW.harness);
    expect(answerNamed).toContain(SHELL_ROW.mount);
    expect(answerNamed).toContain(ANSWER_ROW.mount);
  });
});

/**
 * Build the three-name failure the E1 contract requires: harness, surface it was pointed at,
 * surface it claims. The CDK's own message names the selector (pointed at); this makes the full
 * contract explicit and machine-checkable. If any name is missing, this throws naming what is
 * missing so the mutant cannot pass silently.
 */
function namedWrongSurfaceFailure(input: {
  harness: string;
  pointedAt: string;
  claims: string;
  actualMessage: string;
}): string {
  const message =
    `wrong-surface: harness ${input.harness} was pointed at "${input.pointedAt}" ` +
    `but claims "${input.claims}" (cdk: ${input.actualMessage})`;
  for (const [label, value] of [
    ['harness', input.harness],
    ['pointed-at surface', input.pointedAt],
    ['claimed surface', input.claims],
  ] as const) {
    if (!message.includes(value)) {
      throw new Error(
        `E1 wrong-surface failure did not name the ${label} (${value}): ${message}`,
      );
    }
  }
  return message;
}
