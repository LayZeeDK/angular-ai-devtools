// storybook-index.js — the pure join behind M075: the story index one page's main frame carries,
// or the named absence of one. It reads nothing but the one reading it is handed and answers one
// object with exactly the six contract fields: `{ state, source, count, stories, reason, observed }`.
//
// Detection is the presence of the one documented global — `window.__STORYBOOK_PREVIEW__`,
// measured by name in `research/04-ecosystem.md:107-108` — and nothing else. This module sniffs no
// URL, fetches no index, reads no DOM, no clock, no network and no second global, and it writes
// nothing into the page: it has no reach beyond its one argument and the single publication at the
// end. `__STORYBOOK_STORY_STORE__` is a proxy over `window.__STORYBOOK_PREVIEW__.storyStore` and is
// never used as a detection key.
//
// The reading this join is handed is the raw observation one page read made, not a decision:
//
//   {
//     carried: boolean,     // whether the page's main frame carried window.__STORYBOOK_PREVIEW__
//     storyStore: any,      // the value the global's own storyStore carried, where it did: the
//                           // index is the store's own `index`
//     index: any            // the global's own index, where the reading hands it directly and
//                           // the store carries none
//   }
//
// The index is read from the value the global carried and from nowhere else: the store's own
// `index` where the store carries one, otherwise the reading's own `index` where it carries one,
// otherwise the global carries no readable index. Every index is a list of entries, each an object
// with its own string `id` and its own string `title`; an index carrying zero stories is a readable
// index of length 0, and an index that is not such a list (a string, an object keyed some other
// way, an entry with no string id or no string title) is no readable index.
//
// The answer, one object with exactly these six fields and no seventh:
//
//   state      one of `index`, `storybook-absent`, `index-unreadable`
//   source     the one documented global's own name in the `index` state, and null otherwise
//   count      the number of entries the index carries, read from the index's own length, and
//              null where no index was read
//   stories    the index's own entries in the index's own order, each reduced to the two fields a
//              row prints — its own `id` and its own `title`, copied as the index carried them —
//              and null where no index was read. A list is answered only in the `index` state, and
//              it is empty there only for an index carrying zero stories. Nothing is trimmed,
//              case-folded, Unicode-normalised, interpreted as markup, merged or deduplicated:
//              two entries sharing a title stay two rows because their ids differ.
//   reason     null exactly in the `index` state, and one of the closed reason words below
//              otherwise
//   observed   the reading the join was given, quoted and copied, and nothing added
//
// The reason words, closed set:
//
//   no-storybook-preview-global   the page whose main frame the reading came from carried no
//                                 window.__STORYBOOK_PREVIEW__
//   story-index-unreadable        the global was carried and carries no readable story index
//   reading-not-taken             the join was not given a reading at all
//
// The two absences are two different answers and neither is an empty list or count 0: a page whose
// main frame carried no global answers `storybook-absent` with `no-storybook-preview-global`, and a
// page whose global carries no readable index answers `index-unreadable` with
// `story-index-unreadable` and never the non-Storybook word. Neither absence carries a count, a
// story row, a remedy, a cause or a suggestion to install, configure or add anything: the reason
// word is the whole of what it says.
//
// The join is published on the global object of whatever world it runs in, as
// `globalThis.angularAiStorybookIndex` and, under the name the interface contract gives it,
// `globalThis.storybookIndex` — the same one function under both names, so the MAIN-world content
// script can load this file ahead of itself and call the join over the raw reading.
(function () {
  'use strict';

  // The one documented global's own name: the source every index answer names, and the only
  // detection key. Written once, so the source an answer states and the global the join is about
  // cannot drift apart.
  const SOURCE = 'window.__STORYBOOK_PREVIEW__';

  const INDEX = 'index';
  const STORYBOOK_ABSENT = 'storybook-absent';
  const INDEX_UNREADABLE = 'index-unreadable';

  const NO_STORYBOOK_PREVIEW_GLOBAL = 'no-storybook-preview-global';
  const STORY_INDEX_UNREADABLE = 'story-index-unreadable';
  const READING_NOT_TAKEN = 'reading-not-taken';

  /** A plain object: what a reading, a store and an index entry each are. @param {any} value */
  function isObject(value) {
    return value !== null && typeof value === 'object' && !Array.isArray(value);
  }

  /**
   * One field, read without letting a hostile getter throw into the reader: the reading comes from
   * the page's own runtime and crosses a world boundary, and this join throws on no input.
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
   * caller handed over. Plain data is copied whole — a value named twice is copied twice, the way
   * a quote reads — and a cycle or a hostile object is bounded rather than thrown over.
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
   * The rows an index carries, together with the index's own length, or null when the value is no
   * readable index. Every entry is read once: a row is the entry's own id and title, both strings,
   * copied as carried and never trimmed, folded, normalised, interpreted or completed.
   * @param {any} value
   * @returns {{ length: number, rows: Array<{ id: string, title: string }> } | null}
   */
  function rowsOfIndex(value) {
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
    return { length: length, rows: rows };
  }

  /**
   * The index the carried global's own value holds: the storyStore's own `index` where the store
   * carries one, otherwise the reading's own `index` where it carries one, otherwise undefined.
   * @param {any} reading
   * @returns {any}
   */
  function indexOf(reading) {
    const store = fieldOf(reading, 'storyStore');
    if (isObject(store)) {
      const stored = fieldOf(store, 'index');
      if (stored !== undefined) return stored;
    }
    const own = fieldOf(reading, 'index');
    if (own !== undefined) return own;
    return undefined;
  }

  /**
   * One answer, written in one place so every branch carries exactly the six contract fields and no
   * seventh.
   * @param {string} state
   * @param {string | null} source
   * @param {number | null} count
   * @param {Array<{ id: string, title: string }> | null} stories
   * @param {string | null} reason
   * @param {any} observed
   */
  function answer(state, source, count, stories, reason, observed) {
    return {
      state: state,
      source: source,
      count: count,
      stories: stories,
      reason: reason,
      observed: observed,
    };
  }

  /**
   * The join: one page reading's story index, or the named absence of one.
   * @param {any} reading
   * @returns {{ state: string, source: string | null, count: number | null, stories: Array<{ id: string, title: string }> | null, reason: string | null, observed: any }}
   */
  function storybookIndex(reading) {
    if (!isObject(reading)) {
      return answer(
        INDEX_UNREADABLE,
        null,
        null,
        null,
        READING_NOT_TAKEN,
        null,
      );
    }
    const observed = copy(reading, 0, new Set());
    const carried = fieldOf(reading, 'carried');
    if (typeof carried !== 'boolean') {
      return answer(
        INDEX_UNREADABLE,
        null,
        null,
        null,
        READING_NOT_TAKEN,
        observed,
      );
    }
    if (carried !== true) {
      return answer(
        STORYBOOK_ABSENT,
        null,
        null,
        null,
        NO_STORYBOOK_PREVIEW_GLOBAL,
        observed,
      );
    }
    const index = indexOf(reading);
    const read = rowsOfIndex(index);
    if (read === null) {
      return answer(
        INDEX_UNREADABLE,
        null,
        null,
        null,
        STORY_INDEX_UNREADABLE,
        observed,
      );
    }
    return answer(INDEX, SOURCE, read.length, read.rows, null, observed);
  }

  // The single publication: the join itself, on the global object of whichever world loaded this
  // file. Nothing else of this module's own reaches the global object.
  globalThis.angularAiStorybookIndex = storybookIndex;
  globalThis.storybookIndex = storybookIndex;
})();
