// extension/story-gap.js — the pure story-gap join over the panel's component record and M075's
// story index answer.
//
// One pure synchronous function `storyGap(storyIndexAnswer, componentRecord)` over exactly the two
// inputs it is handed answers one object with exactly five fields:
//
//   { state, uncovered, unknown, reason, observed }
//
// The story index answer is M075's answer shape: its `index` state carries `stories`, each row an
// object whose `id` is a string; its `storybook-absent` state carries reason
// `no-storybook-preview-global`; its `index-unreadable` state carries its own reason word. Anything
// else — no answer, a state outside that closed set, or an index whose rows do not each carry a
// string id — is no readable story index answer and answers `index-unreadable` with
// `reading-not-taken`.
//
// The component record is the shape `extension/component-search.js` reads: `{ components, source }`,
// where `components` is a list whose every entry carries a usable string `name` and `source` is
// readable exactly at `{ state: 'read' }` or unreadable with one of the closed reason words. An
// entry whose `name` is not a string or whose trimmed form is empty makes the whole record
// `unreadable-record` rather than being dropped.
//
// The join key is derived, never assumed: a story's derived component name is the leading segment of
// its `id` before the first `--` — the whole `id` where it carries no `--` — compared code-point for
// code-point with a component's `name`, with no trimming, case-folding, Unicode normalisation,
// substring matching or title matching. No title is read as a key.
//
// `state` is one of `gap`, `covered`, `storybook-absent`, `index-unreadable` or
// `record-unreadable`. `gap` and `covered` answer a readable pair, with `gap` when `uncovered` or
// `unknown` holds at least one row and `covered` when both are empty; `reason` is null exactly in
// those two states. The three absences answer `null` for both row lists and never an empty list or
// count.
//
// The join reads only the two inputs it is handed: no DOM, no page global, no URL, no clock, no
// network and no third record, and it writes nothing into either input. It is published on the
// global object of whatever world loaded it as `globalThis.angularAiStoryGap` and
// `globalThis.storyGap`.
(function () {
  'use strict';

  const GAP = 'gap';
  const COVERED = 'covered';
  const STORYBOOK_ABSENT = 'storybook-absent';
  const INDEX_UNREADABLE = 'index-unreadable';
  const RECORD_UNREADABLE = 'record-unreadable';

  const INDEX = 'index';
  const M075_STORYBOOK_ABSENT = 'storybook-absent';
  const M075_INDEX_UNREADABLE = 'index-unreadable';

  const NO_STORYBOOK_PREVIEW_GLOBAL = 'no-storybook-preview-global';
  const STORY_INDEX_UNREADABLE = 'story-index-unreadable';
  const READING_NOT_TAKEN = 'reading-not-taken';

  const READ = 'read';
  const UNREADABLE = 'unreadable';

  // The closed reason vocabulary of the component record's own shape, read from
  // `extension/component-search.js`: the first three are causes the page measured, the last two name
  // the record's unreadability. A cause outside this set answers `unreadable-source`.
  const COMPONENT_REASONS = Object.freeze([
    'agent-not-installed',
    'no-profiler',
    'enumerate-without-getter',
    'unreadable-source',
    'unreadable-record',
  ]);

  /** A plain object: what a story index answer and a component record each are. @param {any} value */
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
   * @param {any} componentRecord
   * @returns {{ storyIndexAnswer: any, componentRecord: any }}
   */
  function quote(storyIndexAnswer, componentRecord) {
    return {
      storyIndexAnswer: copy(storyIndexAnswer, 0, new Set()),
      componentRecord: copy(componentRecord, 0, new Set()),
    };
  }

  /**
   * One answer, written in one place so every branch carries exactly the five contract fields and no
   * sixth.
   * @param {string} state
   * @param {string[] | null} uncovered
   * @param {string[] | null} unknown
   * @param {string | null} reason
   * @param {any} observed
   * @returns {{ state: string, uncovered: string[] | null, unknown: string[] | null, reason: string | null, observed: any }}
   */
  function answer(state, uncovered, unknown, reason, observed) {
    return {
      state: state,
      uncovered: uncovered,
      unknown: unknown,
      reason: reason,
      observed: observed,
    };
  }

  /**
   * The rows a story index answer carries, or null when the value is no readable index list. Each
   * row is reduced to its own string `id`; every other field, `title` included, is ignored because
   * no title is ever a key.
   * @param {any} value
   * @returns {Array<{ id: string }> | null}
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
    /** @type {Array<{ id: string }>} */
    const rows = [];
    for (let i = 0; i < length; i += 1) {
      const entry = fieldOf(value, i);
      if (!isObject(entry)) return null;
      const id = fieldOf(entry, 'id');
      if (typeof id !== 'string') return null;
      rows.push({ id: id });
    }
    return rows;
  }

  /**
   * The story side of the join: its readable rows, or the named absence it carries. M075's two
   * absence states are answered first, and an answer outside its closed set is `reading-not-taken`.
   * @param {any} storyIndexAnswer
   * @returns {{ kind: 'readable', rows: Array<{ id: string }> } | { kind: 'absence', state: string, reason: string }}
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
   * The component record's own closed reason word, or null when its `source` is readable. A source
   * that is absent, unreadable without a closed cause, or carrying a cause outside the closed set
   * answers `unreadable-source`.
   * @param {any} source
   * @returns {string | null}
   */
  function sourceReasonOf(source) {
    if (!isObject(source)) return 'unreadable-source';
    const state = fieldOf(source, 'state');
    if (state === READ) return null;
    if (state === UNREADABLE) {
      const reason = fieldOf(source, 'reason');
      if (
        typeof reason === 'string' &&
        COMPONENT_REASONS.indexOf(reason) !== -1
      ) {
        return reason;
      }
    }
    return 'unreadable-source';
  }

  /**
   * The component side of the join: the usable names the record carries in its own order, or the
   * named absence it answers. An entry whose `name` is not a string or whose trimmed form is empty
   * makes the whole record `unreadable-record` rather than being dropped.
   * @param {any} componentRecord
   * @returns {{ kind: 'readable', names: string[] } | { kind: 'absence', reason: string }}
   */
  function readComponentRecord(componentRecord) {
    if (!isObject(componentRecord)) {
      return { kind: 'absence', reason: 'unreadable-record' };
    }
    const sourceReason = sourceReasonOf(fieldOf(componentRecord, 'source'));
    if (sourceReason !== null) {
      return { kind: 'absence', reason: sourceReason };
    }
    const components = fieldOf(componentRecord, 'components');
    if (!Array.isArray(components)) {
      return { kind: 'absence', reason: 'unreadable-record' };
    }
    let length;
    try {
      length = components.length;
    } catch (error) {
      return { kind: 'absence', reason: 'unreadable-record' };
    }
    if (typeof length !== 'number' || !Number.isInteger(length) || length < 0) {
      return { kind: 'absence', reason: 'unreadable-record' };
    }
    /** @type {string[]} */
    const names = [];
    for (let i = 0; i < length; i += 1) {
      const entry = fieldOf(components, i);
      if (!isObject(entry)) {
        return { kind: 'absence', reason: 'unreadable-record' };
      }
      const name = fieldOf(entry, 'name');
      if (typeof name !== 'string') {
        return { kind: 'absence', reason: 'unreadable-record' };
      }
      let trimmed;
      try {
        trimmed = name.trim();
      } catch (error) {
        return { kind: 'absence', reason: 'unreadable-record' };
      }
      if (trimmed.length === 0) {
        return { kind: 'absence', reason: 'unreadable-record' };
      }
      names.push(name);
    }
    return { kind: 'readable', names: names };
  }

  /**
   * A story's derived component name: the leading segment of its id before the first `--`, or the
   * whole id where it carries none. An id beginning with `--` derives the empty string.
   * @param {string} id
   * @returns {string}
   */
  function derivedComponentName(id) {
    const cut = id.indexOf('--');
    return cut === -1 ? id : id.slice(0, cut);
  }

  /**
   * The one comparison both sides share: code-point for code-point, with no trimming, case-folding,
   * Unicode normalisation or substring matching.
   * @param {string} left
   * @param {string} right
   * @returns {boolean}
   */
  function sameName(left, right) {
    return left === right;
  }

  /**
   * Whether a list of names carries this exact name.
   * @param {string[]} names
   * @param {string} name
   * @returns {boolean}
   */
  function includesName(names, name) {
    for (let i = 0; i < names.length; i += 1) {
      if (sameName(names[i], name)) return true;
    }
    return false;
  }

  /**
   * The join: the gap between the story index answer's derived component names and the component
   * record's own names, or the named absence of one of its inputs. The story index absence is
   * answered before the component record's when both are unreadable.
   * @param {any} storyIndexAnswer
   * @param {any} componentRecord
   * @returns {{ state: string, uncovered: string[] | null, unknown: string[] | null, reason: string | null, observed: any }}
   */
  function storyGap(storyIndexAnswer, componentRecord) {
    const observed = quote(storyIndexAnswer, componentRecord);
    const index = readStoryIndex(storyIndexAnswer);
    if (index.kind === 'absence') {
      return answer(index.state, null, null, index.reason, observed);
    }
    const record = readComponentRecord(componentRecord);
    if (record.kind === 'absence') {
      return answer(RECORD_UNREADABLE, null, null, record.reason, observed);
    }

    const names = record.names;
    const derived = index.rows.map((row) => derivedComponentName(row.id));

    // One row per distinct component name at its first occurrence in the record's own order: a
    // component is uncovered when no story's derived name equals it verbatim.
    /** @type {string[]} */
    const uncovered = [];
    /** @type {string[]} */
    const seenNames = [];
    for (let i = 0; i < names.length; i += 1) {
      const name = names[i];
      if (includesName(seenNames, name)) continue;
      seenNames.push(name);
      if (!includesName(derived, name)) uncovered.push(name);
    }

    // One row per index entry in the index's own order: a story is unknown when its derived
    // component name equals no component name the record carries. Duplicates stay separate rows.
    /** @type {string[]} */
    const unknown = [];
    for (let i = 0; i < index.rows.length; i += 1) {
      if (!includesName(names, derived[i])) unknown.push(index.rows[i].id);
    }

    const state = uncovered.length > 0 || unknown.length > 0 ? GAP : COVERED;
    return answer(state, uncovered, unknown, null, observed);
  }

  // The single publication: the one join on the global object of whichever world loaded this file,
  // under both contract names. Nothing else of this module's own reaches the global object.
  globalThis.angularAiStoryGap = storyGap;
  globalThis.storyGap = storyGap;
})();
