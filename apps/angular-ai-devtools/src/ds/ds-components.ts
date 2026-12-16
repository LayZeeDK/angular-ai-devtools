/**
 * The one declaration of the design-system inventory — M078 T002 (INTENT.md SC1, SC2, C1, E5).
 *
 * The panel harness declaration at `app/panel-harnesses.ts` is the pattern this file copies: one
 * constant, one row per shipped declaration, and every suite that names a claim reads it here
 * rather than spelling it itself. A second copy of the row list would let a suite pass on an
 * inventory this milestone does not ship.
 *
 * Five rows only, in the order the repository carries the five shipped declarations: the shell
 * component, the answer block, the toast outlet, the confirm dialog and the tooltip directive.
 * Each row names the exported class or directive, the selector its own decorator carries verbatim,
 * the shipped file's path from the repository root and the story file that row's stories live in.
 * A sixth row would be a component this milestone does not ship; nothing imports this file from
 * the panel entry, so the initial bundle does not move.
 */
export interface DsComponentRow {
  /** The exported class or directive name. */
  readonly component: string;
  /** The selector the shipped declaration carries verbatim. */
  readonly selector: string;
  /** The shipped declaration's file path from the repository root. */
  readonly source: string;
  /** Its `.stories.ts` story file's path from the repository root. */
  readonly story: string;
}

export const DS_COMPONENTS: readonly DsComponentRow[] = [
  {
    component: 'PanelShellComponent',
    selector: 'app-panel-shell',
    source: 'apps/angular-ai-devtools/src/app/panel-shell.component.ts',
    story: 'apps/angular-ai-devtools/src/ds/shell.stories.ts',
  },
  {
    component: 'AnswerBlockComponent',
    selector: 'app-answer',
    source: 'apps/angular-ai-devtools/src/app/answer-block.component.ts',
    story: 'apps/angular-ai-devtools/src/ds/answer-block.stories.ts',
  },
  {
    component: 'PanelToastOutletComponent',
    selector: 'app-panel-toast',
    source: 'apps/angular-ai-devtools/src/app/panel-toast.service.ts',
    story: 'apps/angular-ai-devtools/src/ds/toast.stories.ts',
  },
  {
    component: 'PanelConfirmDialogComponent',
    selector: 'app-panel-confirm-dialog',
    source:
      'apps/angular-ai-devtools/src/app/panel-confirm-dialog.component.ts',
    story: 'apps/angular-ai-devtools/src/ds/confirm-dialog.stories.ts',
  },
  {
    component: 'PanelTooltipDirective',
    selector: '[appPanelTooltip]',
    source: 'apps/angular-ai-devtools/src/app/panel-tooltip.ts',
    story: 'apps/angular-ai-devtools/src/ds/tooltip.stories.ts',
  },
] as const;
