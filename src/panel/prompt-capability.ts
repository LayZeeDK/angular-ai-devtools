/**
 * The panel-local Prompt API capability as one closed state word — M079 T002 (INTENT SC1, C3).
 *
 * The module is handed one observation object `{ globalPresent, availability, createRejected }`
 * and answers one word from the closed seven, `PROMPT_CAPABILITY_STATES`, in the order C3 lists
 * them:
 *
 *   no-prompt-api          the panel-local Prompt API object is absent or carries no callable
 *                          availability and create (handed in as `globalPresent: false`)
 *   prompt-api-unavailable `availability()` answered `unavailable`
 *   model-downloadable     `availability()` answered `downloadable`
 *   model-downloading      `availability()` answered `downloading`
 *   advertised-but-failing `availability()` answered `available` and `create()` rejected
 *   ready                  `availability()` answered `available` and no failure was observed
 *   capability-unreported  any other, empty, non-string or missing answer, a throw, or a
 *                          missing, null or non-object observation; never `ready`
 *
 * The availability word is compared as the exact code points the browser answered: no trimming,
 * case folding, normalisation or coercion, so `Available`, ` available`, `available ` and
 * `AVAILABLE` are unreported answers and not `available`. `older generation` is not a state
 * because the availability answer reports no generation.
 *
 * The module reads only the observation it is handed: it reads no page element, no page-provided
 * object, no browser inspection, no address, no time source, no network call and no second record.
 * It writes nothing into its input and answers deep-equal on a second call over the same
 * observation. It has no runtime dependencies and no runtime exports beyond the closed state table
 * and the one reader function, and it loads under node's type stripping so a `node:test` suite can
 * execute it from its committed text.
 */

/** The closed seven capability states, in the order C3 lists them. */
export const PROMPT_CAPABILITY_STATES = [
  'no-prompt-api',
  'prompt-api-unavailable',
  'model-downloadable',
  'model-downloading',
  'advertised-but-failing',
  'ready',
  'capability-unreported',
] as const;

/** One state word of the closed seven `PROMPT_CAPABILITY_STATES`. */
export type PromptCapabilityState = (typeof PROMPT_CAPABILITY_STATES)[number];

/**
 * The capability observation the panel's own service hands in, read as handed and never modified:
 * `globalPresent` whether the panel-local Prompt API object is present with callable availability
 * and create, `availability` the exact word that `availability()` answered, and `createRejected`
 * whether `create()` rejected.
 */
type PromptCapabilityObservation = {
  readonly globalPresent?: unknown;
  readonly availability?: unknown;
  readonly createRejected?: unknown;
};

/**
 * Reads one handed-in capability observation into one word of the closed seven.
 *
 * @param observation the handed-in `{ globalPresent, availability, createRejected }`
 * @returns one word of the closed seven `PROMPT_CAPABILITY_STATES`
 */
export function readPromptCapability(
  observation?: unknown,
): PromptCapabilityState {
  if (
    typeof observation !== 'object' ||
    observation === null ||
    Array.isArray(observation)
  ) {
    return 'capability-unreported';
  }
  const handed = observation as PromptCapabilityObservation;
  if (handed.globalPresent === false) {
    return 'no-prompt-api';
  }
  if (handed.globalPresent !== true) {
    return 'capability-unreported';
  }
  const answer = handed.availability;
  if (answer === 'unavailable') {
    return 'prompt-api-unavailable';
  }
  if (answer === 'downloadable') {
    return 'model-downloadable';
  }
  if (answer === 'downloading') {
    return 'model-downloading';
  }
  if (answer === 'available') {
    const rejected =
      handed.createRejected !== undefined &&
      handed.createRejected !== null &&
      handed.createRejected !== false;
    return rejected ? 'advertised-but-failing' : 'ready';
  }
  return 'capability-unreported';
}
