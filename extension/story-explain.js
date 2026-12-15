// extension/story-explain.js — the pure story-explain join over M075's story index answer and one
// story id.
//
// One pure synchronous function `storyExplain(storyIndexAnswer, storyId)` over exactly the two
// inputs it is handed answers one object with exactly seven fields and no eighth:
//
//   { state, story, variants, variantCount, argsAbsence, reason, observed }
//
// The story index answer is M075's answer shape (`extension/storybook-index.js`): its `index` state
// carries `stories`, each row an object carrying its own string `id` and its own string `title` and
// nothing else; its `storybook-absent` state carries reason `no-storybook-preview-global`; its
// `index-unreadable` state carries reason `story-index-unreadable` or `reading-not-taken`. Anything
// else — no answer, a state outside that closed set, or an index whose rows do not each carry a
// string id and a string title — is no readable story index answer and answers `index-unreadable`
// with `reading-not-taken`.
//
// The derivation is stated, never assumed: a story's derived component name is the leading segment
// of its `id` before the first `--` — the whole `id` where it carries none — and its derived variant
// name is the remainder after that first `--`, or the named absence `no-variant-in-id` where the id
// carries none or that remainder is empty. Both are read from the entry's own `id` and from nowhere
// else: no title, substring, case-fold, selector, file path, `importPath` or DOM value is a key, and
// every value is the exact code points the index carries or the index's own text yields.
//
// `explained` answers the first index entry whose `id` equals the requested story id exactly, copies
// that entry's own `id` and `title` verbatim, derives the component and variant names, lists one
// `{ id, variant }` row per index entry whose derived component name equals this story's derived
// component name in the index's own order — this story's own entry included, two entries sharing an
// id or a title kept as separate rows — counts those rows, and names the absence of declared args
// with the closed word `no-declared-args`. No args row, no args count, no default, control or type
// is carried: the index declares none, and the answer claims nothing beyond that absence.
//
// The absences each keep their own word and no other: a readable index with no entry whose `id`
// equals the requested story id exactly answers `story-not-in-index` with reason
// `story-not-in-index`; M075's `storybook-absent` answers `storybook-absent` with
// `no-storybook-preview-global`; M075's `index-unreadable` answers `index-unreadable` with its own
// reason word, and any other unreadable or absent answer answers `index-unreadable` with
// `reading-not-taken`. Every absence carries `story: null`, `variants: null`, `variantCount: null`
// and `argsAbsence: null`, never an empty list, an empty object or a count 0.
//
// The join reads only the two inputs it is handed: no DOM, no page global, no URL, no clock, no
// network and no third record, and it writes nothing into either input. It is published on the
// global object of whatever world loaded it as `globalThis.angularAiStoryExplain` and
// `globalThis.storyExplain`.
(function () {
  'use strict';

  const EXPLAINED = 'explained';
  const STORY_NOT_IN_INDEX = 'story-not-in-index';
  const STORYBOOK_ABSENT = 'storybook-absent';
  const INDEX_UNREADABLE = 'index-unreadable';

  const INDEX = 'index';
  const M075_STORYBOOK_ABSENT = 'storybook-absent';
  const M075_INDEX_UNREADABLE = 'index-unreadable';

  const NO_STORYBOOK_PREVIEW_GLOBAL = 'no-storybook-preview-global';
  const STORY_INDEX_UNREADABLE = 'story-index-unreadable';
  const READING_NOT_TAKEN = 'reading-not-taken';

  const NO_VARIANT_IN_ID = 'no-variant-in-id';
  const NO_DECLARED_ARGS = 'no-declared-args';

  /** A plain object: what a story index answer and one of its rows each are. @param {any} value */
  function isObject(value) {
    return value !== null && typeof value === 'object' && !Array.isArray(value);
  }

  /**
   * One field, read without letting a hostile getter throw into the join: both inputs cross a world
   * boundary and this join throws on no input.
   * @param {any} source
   * @param {any} key
   * @returns {any}
   */
  function fieldOf(source, key) {
    if (source === null || typeof source !== 'object') return undefined;
    try {
      return source[key];
    } catch (error) {
      return undefined;
    }
  }

  /**
   * A copy of a value, so the observed quote answers in this realm and points into nothing the
   * caller handed over. Plain data is copied whole — a value named twice is copied twice, the way a
   * quote reads — and a cycle or a hostile object is bounded rather than thrown over.
   * @param {any} value
   * @param {number} depth
   * @param {Set<object>} ancestors the values on the path from the root to this one
   * @returns {any}
   */
  function copy(value, depth, ancestors) {
    if (value === null || typeof value !== 'object') return value;
    if (depth > 32) return null;
    if (ancestors.has(value)) return null;
    ancestors.add(value);
    try {
      if (Array.isArray(value)) {
        /** @type {any[]} */
        const list = [];
        const length = value.length;
        for (let i = 0; i < length; i += 1) {
          list.push(copy(fieldOf(value, i), depth + 1, ancestors));
        }
        ancestors.delete(value);
        return list;
      }
      /** @type {Record<string, any>} */
      const object = {};
      const keys = Object.keys(value);
      for (let i = 0; i < keys.length; i += 1) {
        const key = keys[i];
        object[key] = copy(fieldOf(value, key), depth + 1, ancestors);
      }
      ancestors.delete(value);
      return object;
    } catch (error) {
      ancestors.delete(value);
      return null;
    }
  }

  /**
   * The observed field: the two inputs the join was handed, quoted, and nothing added.
   * @param {any} storyIndexAnswer
   * @param {any} storyId
   * @returns {{ storyIndexAnswer: any, storyId: any }}
   */
  function quote(storyIndexAnswer, storyId) {
    return {
      storyIndexAnswer: copy(storyIndexAnswer, 0, new Set()),
      storyId: copy(storyId, 0, new Set()),
    };
  }

  /**
   * One answer, written in one place so every branch carries exactly the seven contract fields and
   * no eighth.
   * @param {string} state
   * @param {{ id: string, title: string, component: string, variant: string } | null} story
   * @param {Array<{ id: string, variant: string }> | null} variants
   * @param {number | null} variantCount
   * @param {string | null} argsAbsence
   * @param {string | null} reason
   * @param {any} observed
   * @returns {{ state: string, story: any, variants: any, variantCount: number | null, argsAbsence: string | null, reason: string | null, observed: any }}
   */
  function answer(
    state,
    story,
    variants,
    variantCount,
    argsAbsence,
    reason,
    observed,
  ) {
    return {
      state: state,
      story: story,
      variants: variants,
      variantCount: variantCount,
      argsAbsence: argsAbsence,
      reason: reason,
      observed: observed,
    };
  }

  /**
   * The rows a story index answer carries, or null when the value is no readable index list. Each
   * row is reduced to its own string `id` and its own string `title`, copied as the index carried
   * them; every other field an entry may carry is ignored, because no arg and no variant
   * declaration exists in the index and no other field is ever a key.
   * @param {any} value
   * @returns {Array<{ id: string, title: string }> | null}
   */
  function rowsOfStories(value) {
    if (!Array.isArray(value)) return null;
    let length;
    try {
      length = value.length;
    } catch (error) {
      return null;
    }
    if (typeof length !== 'number' || !Number.isInteger(length) || length < 0) {
      return null;
    }
    /** @type {Array<{ id: string, title: string }>} */
    const rows = [];
    for (let i = 0; i < length; i += 1) {
      const entry = fieldOf(value, i);
      if (!isObject(entry)) return null;
      const id = fieldOf(entry, 'id');
      const title = fieldOf(entry, 'title');
      if (typeof id !== 'string' || typeof title !== 'string') return null;
      rows.push({ id: id, title: title });
    }
    return rows;
  }

  /**
   * The story index side of the join: its readable rows, or the named absence it carries. M075's two
   * absence states are answered first, and an answer outside its closed set is `reading-not-taken`.
   * @param {any} storyIndexAnswer
   * @returns {{ kind: 'readable', rows: Array<{ id: string, title: string }> } | { kind: 'absence', state: string, reason: string }}
   */
  function readStoryIndex(storyIndexAnswer) {
    if (!isObject(storyIndexAnswer)) {
      return {
        kind: 'absence',
        state: INDEX_UNREADABLE,
        reason: READING_NOT_TAKEN,
      };
    }
    const state = fieldOf(storyIndexAnswer, 'state');
    if (state === M075_STORYBOOK_ABSENT) {
      return {
        kind: 'absence',
        state: STORYBOOK_ABSENT,
        reason: NO_STORYBOOK_PREVIEW_GLOBAL,
      };
    }
    if (state === M075_INDEX_UNREADABLE) {
      const reason = fieldOf(storyIndexAnswer, 'reason');
      const own =
        reason === STORY_INDEX_UNREADABLE || reason === READING_NOT_TAKEN
          ? reason
          : READING_NOT_TAKEN;
      return { kind: 'absence', state: INDEX_UNREADABLE, reason: own };
    }
    if (state !== INDEX) {
      return {
        kind: 'absence',
        state: INDEX_UNREADABLE,
        reason: READING_NOT_TAKEN,
      };
    }
    const rows = rowsOfStories(fieldOf(storyIndexAnswer, 'stories'));
    if (rows === null) {
      return {
        kind: 'absence',
        state: INDEX_UNREADABLE,
        reason: READING_NOT_TAKEN,
      };
    }
    return { kind: 'readable', rows: rows };
  }

  /**
   * A story's derived component name: the leading segment of its id before the first `--`, or the
   * whole id where it carries none. An id beginning with `--` derives the empty string, and nothing
   * is trimmed, case-folded or normalised.
   * @param {string} id
   * @returns {string}
   */
  function derivedComponentName(id) {
    const cut = id.indexOf('--');
    return cut === -1 ? id : id.slice(0, cut);
  }

  /**
   * A story's derived variant name: the remainder after the first `--`, or the named absence
   * `no-variant-in-id` where the id carries none or that remainder is empty. Nothing is trimmed,
   * case-folded or normalised.
   * @param {string} id
   * @returns {string}
   */
  function derivedVariantName(id) {
    const cut = id.indexOf('--');
    if (cut === -1) return NO_VARIANT_IN_ID;
    const remainder = id.slice(cut + 2);
    return remainder === '' ? NO_VARIANT_IN_ID : remainder;
  }

  /**
   * The join: one story index entry explained, with its derived names, its variant rows and their
   * count and the named absence of declared args, or the named absence of one of its inputs.
   * @param {any} storyIndexAnswer
   * @param {any} storyId
   * @returns {{ state: string, story: any, variants: any, variantCount: number | null, argsAbsence: string | null, reason: string | null, observed: any }}
   */
  function storyExplain(storyIndexAnswer, storyId) {
    const observed = quote(storyIndexAnswer, storyId);
    const index = readStoryIndex(storyIndexAnswer);
    if (index.kind === 'absence') {
      return answer(
        index.state,
        null,
        null,
        null,
        null,
        index.reason,
        observed,
      );
    }

    const rows = index.rows;

    // The match is the first entry in the index's own order whose own id equals the requested id
    // code-point for code-point, and only a string id can match: no title, substring or case-fold
    // is ever a key.
    let matched = -1;
    if (typeof storyId === 'string') {
      for (let i = 0; i < rows.length; i += 1) {
        if (rows[i].id === storyId) {
          matched = i;
          break;
        }
      }
    }
    if (matched === -1) {
      return answer(
        STORY_NOT_IN_INDEX,
        null,
        null,
        null,
        null,
        STORY_NOT_IN_INDEX,
        observed,
      );
    }

    const entry = rows[matched];
    const component = derivedComponentName(entry.id);

    // One row per index entry whose derived component name equals this story's derived component
    // name, in the index's own order, this story's own entry included. Two entries sharing an id or
    // a title stay separate rows.
    /** @type {Array<{ id: string, variant: string }>} */
    const variants = [];
    for (let i = 0; i < rows.length; i += 1) {
      if (derivedComponentName(rows[i].id) === component) {
        variants.push({
          id: rows[i].id,
          variant: derivedVariantName(rows[i].id),
        });
      }
    }

    return answer(
      EXPLAINED,
      {
        id: entry.id,
        title: entry.title,
        component: component,
        variant: derivedVariantName(entry.id),
      },
      variants,
      variants.length,
      NO_DECLARED_ARGS,
      null,
      observed,
    );
  }

  // The single publication: the one join on the global object of whichever world loaded this file,
  // under both contract names. Nothing else of this module's own reaches the global object.
  globalThis.angularAiStoryExplain = storyExplain;
  globalThis.storyExplain = storyExplain;
})();
