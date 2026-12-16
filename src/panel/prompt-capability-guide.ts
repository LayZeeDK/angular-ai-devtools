/**
 * The panel's cited Prompt API capability guide — M079 T003 (INTENT SC2, C7).
 *
 * One cited data file: for every guidance state — each capability state of
 * `src/panel/prompt-capability.ts` except `ready` — `PROMPT_CAPABILITY_GUIDE` states what is
 * missing and lists the browser-local rows that enable the Prompt API or the on-device model.
 * Every row carries its browser label, its step text, the source address that states the step and
 * the date that source was captured. `GUIDE_SOURCES` records the two captured sources with their
 * address, the observed status, the capture date and the exact statements each row rests on; a
 * flag name, an internal page or a download step appears in a row only where its source's captured
 * statements state it.
 *
 * `ready` is the one capability state with no guidance: it carries zero rows and has no entry in
 * `PROMPT_CAPABILITY_GUIDE`. `GUIDE_STATES` lists every other state in the capability module's own
 * order. The file imports only the capability state type and renders nothing itself.
 */
import type { PromptCapabilityState } from './prompt-capability';

/** The capability states that carry guidance: every state but `ready`, in capability order. */
export type GuidanceState = Exclude<PromptCapabilityState, 'ready'>;

/** One guidance row: its browser label, step, cited source address and capture date. */
export type PromptCapabilityGuideRow = {
  readonly label: string;
  readonly step: string;
  readonly source: string;
  readonly captured: string;
};

/** One guidance state: what is missing and the non-empty rows in the guide's own order. */
export type PromptCapabilityGuideEntry = {
  readonly missing: string;
  readonly rows: readonly PromptCapabilityGuideRow[];
};

/** One cited source: its address, observed status, capture date and captured statements. */
export type PromptCapabilityGuideSource = {
  readonly url: string;
  readonly status: number;
  readonly captured: string;
  readonly statements: readonly string[];
};

/** Every guidance state, in the capability module's order, with `ready` omitted. */
export const GUIDE_STATES = [
  'no-prompt-api',
  'prompt-api-unavailable',
  'model-downloadable',
  'model-downloading',
  'advertised-but-failing',
  'capability-unreported',
] as const;

/** The cited guide rows for every guidance state; `ready` carries zero rows and no entry. */
export const PROMPT_CAPABILITY_GUIDE = {
  'no-prompt-api': {
    missing:
      'This browser exposes no Prompt API object (LanguageModel) to the panel.',
    rows: [
      {
        label: 'Edge',
        step: 'Open edge://flags, search Prompt API, select Enabled, then restart Edge.',
        source:
          'https://learn.microsoft.com/en-us/microsoft-edge/web-platform/prompt-api',
        captured: '2026-12-16',
      },
      {
        label: 'Edge',
        step: 'Open edge://on-device-internals to check the device performance class for the Prompt API.',
        source:
          'https://learn.microsoft.com/en-us/microsoft-edge/web-platform/prompt-api',
        captured: '2026-12-16',
      },
      {
        label: 'Edge',
        step: 'Turn on On-device AI under Settings > Copilot and AI for the Prompt API.',
        source:
          'https://learn.microsoft.com/en-us/microsoft-edge/web-platform/prompt-api',
        captured: '2026-12-16',
      },
    ],
  },
  'prompt-api-unavailable': {
    missing: 'The Prompt API answered unavailable on this device.',
    rows: [
      {
        label: 'Edge',
        step: 'Open edge://on-device-internals to check the device performance class for the Prompt API.',
        source:
          'https://learn.microsoft.com/en-us/microsoft-edge/web-platform/prompt-api',
        captured: '2026-12-16',
      },
      {
        label: 'Edge',
        step: 'Open edge://flags, search Prompt API, select Enabled, then restart Edge.',
        source:
          'https://learn.microsoft.com/en-us/microsoft-edge/web-platform/prompt-api',
        captured: '2026-12-16',
      },
      {
        label: 'Edge',
        step: 'Turn on On-device AI under Settings > Copilot and AI for the Prompt API.',
        source:
          'https://learn.microsoft.com/en-us/microsoft-edge/web-platform/prompt-api',
        captured: '2026-12-16',
      },
    ],
  },
  'model-downloadable': {
    missing: 'The on-device model for the Prompt API is not downloaded yet.',
    rows: [
      {
        label: 'Edge',
        step: 'The Prompt API model downloads on the first call.',
        source:
          'https://learn.microsoft.com/en-us/microsoft-edge/web-platform/prompt-api',
        captured: '2026-12-16',
      },
      {
        label: 'Chrome',
        step: 'The Prompt API model is downloaded separately the first time an origin uses the API.',
        source: 'https://developer.chrome.com/docs/ai/prompt-api',
        captured: '2026-12-16',
      },
    ],
  },
  'model-downloading': {
    missing: 'The on-device model for the Prompt API is still downloading.',
    rows: [
      {
        label: 'Chrome',
        step: 'The Prompt API model is downloaded separately the first time an origin uses the API; keep the origin open until that first download finishes.',
        source: 'https://developer.chrome.com/docs/ai/prompt-api',
        captured: '2026-12-16',
      },
      {
        label: 'Edge',
        step: 'The Prompt API model downloads on the first call; wait for that first download to finish.',
        source:
          'https://learn.microsoft.com/en-us/microsoft-edge/web-platform/prompt-api',
        captured: '2026-12-16',
      },
    ],
  },
  'advertised-but-failing': {
    missing: 'The Prompt API answered available but creating a session failed.',
    rows: [
      {
        label: 'Edge',
        step: 'Open edge://flags, search Prompt API, select Enabled, then restart Edge.',
        source:
          'https://learn.microsoft.com/en-us/microsoft-edge/web-platform/prompt-api',
        captured: '2026-12-16',
      },
      {
        label: 'Edge',
        step: 'Open edge://on-device-internals to check the device performance class for the Prompt API.',
        source:
          'https://learn.microsoft.com/en-us/microsoft-edge/web-platform/prompt-api',
        captured: '2026-12-16',
      },
      {
        label: 'Chrome',
        step: 'The Prompt API model is downloaded separately the first time an origin uses the API; retry after that download finishes.',
        source: 'https://developer.chrome.com/docs/ai/prompt-api',
        captured: '2026-12-16',
      },
    ],
  },
  'capability-unreported': {
    missing:
      'The Prompt API answered no availability word from the four availability answers.',
    rows: [
      {
        label: 'Edge',
        step: 'Open edge://flags, search Prompt API, select Enabled, then restart Edge and reload the panel.',
        source:
          'https://learn.microsoft.com/en-us/microsoft-edge/web-platform/prompt-api',
        captured: '2026-12-16',
      },
      {
        label: 'Edge',
        step: 'Open edge://on-device-internals to check the device performance class for the Prompt API.',
        source:
          'https://learn.microsoft.com/en-us/microsoft-edge/web-platform/prompt-api',
        captured: '2026-12-16',
      },
    ],
  },
} as const;

/** The two cited sources: each address, observed status, capture date and captured statements. */
export const GUIDE_SOURCES = [
  {
    url: 'https://developer.chrome.com/docs/ai/prompt-api',
    status: 200,
    captured: '2026-12-16',
    statements: [
      'states the same four answers for `LanguageModel.availability()`',
      'the model is downloaded separately the first time an origin uses the API',
    ],
  },
  {
    url: 'https://learn.microsoft.com/en-us/microsoft-edge/web-platform/prompt-api',
    status: 200,
    captured: '2026-12-16',
    statements: [
      'the four `LanguageModel.availability()` answers',
      'the enable steps (`edge://flags`, search `Prompt API`, select `Enabled`, restart Edge)',
      'the internal page `edge://on-device-internals` with the device performance class',
      'the `On-device AI` option under `Settings > Copilot and AI`',
      'that the model downloads on the first call',
    ],
  },
] as const;
