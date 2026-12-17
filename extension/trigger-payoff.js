// extension/trigger-payoff.js — the pure trigger-payoff join over the record M082 writes.
//
// One pure synchronous function `triggerPayoff(record)` over exactly the record it is handed
// answers one object with exactly five fields:
//
//   { state, blocks, limit, reason, observed }
//
// The record carries `observation` (the record's own observation object, naming the committed
// observation's `source`, `measuredAt` and `base`), `observations` (each with the pairing fields
// `observationId`, `blockId` and `side`, the side being `before` or `after`, beside the nine
// defer-record fields `type`, `state`, `incrementalHydrationState`, `hasErrorBlock`,
// `loadingBlock`, `placeholderBlock`, `triggers`, `hostNode` and `rootNodes`) and `blocks` (each
// with the pairing fields `blockId`, `beforeId` and `afterId`). Anything else — no record, a
// missing or malformed observation object, a list that is not a list, a row that is not the shape
// above — answers `record-unreadable` with no block row.
//
// A block answers a `moved` row only when the record is readable, its `blockId`, `beforeId` and
// `afterId` are strings, both referenced observations exist and no observation is referenced by
// another block or another side, the `before` observation carries `side: 'before'` and the `after`
// observation carries `side: 'after'`, each observation carries exactly the nine defer-record
// fields and names the block it belongs to, the `after` observation's `triggers` array carries at
// least one string, and the two observations' `state` or `incrementalHydrationState` differ. The
// `moved` row names the block's `id` verbatim, the configured trigger strings array verbatim in
// the record's own order, the before and after `state` and `incrementalHydrationState` values
// verbatim and no cause, remedy, schematic or fired trigger, and `reason: null`.
//
// Everything else answers a `cannot-tell` row carrying one closed reason word and no trigger
// string and no state value: `no-observed-move`, `no-paired-observation`,
// `zero-configured-triggers`, `shared-or-unreadable-observation` or `record-unreadable`. The
// answer's `state` is `answered` when the record is readable and at least one block row has
// outcome `moved`, else `cannot-tell`; its `limit` is
// `observation-window-pairing-no-recorded-fired-trigger` when `answered` and `null` otherwise; its
// `reason` is `null` when `answered`, else the first cannot-tell row's reason in the record's block
// order, or `no-paired-observation` for a record carrying zero blocks. Blocks keep the record's own
// order and are never re-sorted, one block's observations are never reported against a neighbour,
// and no row, value or word is trimmed, normalised, rounded, re-ordered, de-duplicated or
// re-formatted.
//
// The join reads only the record it is handed: no DOM, no page global, no extension API, no clock,
// no URL, no network and no second record, and it writes nothing into the record. The pairing is
// the record's own before and after observation pairing and never a fired-trigger claim the defer
// block record does not carry. It is published on the global object of whatever world loaded it as
// `globalThis.angularAiTriggerPayoff` and `globalThis.triggerPayoff`, beside the published field
// lists `DEFER_FIELDS`, `PAIRING_FIELDS`, `STATES`, `OUTCOMES`, `REASONS` and `LIMIT`.
(function () {
  'use strict';

  const ANSWERED = 'answered';
  const CANNOT_TELL = 'cannot-tell';
  const MOVED = 'moved';

  const NO_OBSERVED_MOVE = 'no-observed-move';
  const NO_PAIRED_OBSERVATION = 'no-paired-observation';
  const ZERO_CONFIGURED_TRIGGERS = 'zero-configured-triggers';
  const SHARED_OR_UNREADABLE_OBSERVATION = 'shared-or-unreadable-observation';
  const RECORD_UNREADABLE = 'record-unreadable';

  const LIMIT = 'observation-window-pairing-no-recorded-fired-trigger';

  const DEFER_FIELDS = Object.freeze([
    'type',
    'state',
    'incrementalHydrationState',
    'hasErrorBlock',
    'loadingBlock',
    'placeholderBlock',
    'triggers',
    'hostNode',
    'rootNodes',
  ]);
  const PAIRING_FIELDS = Object.freeze([
    'observation',
    'observations',
    'blocks',
    'blockId',
    'observationId',
    'beforeId',
    'afterId',
    'side',
  ]);
  const STATES = Object.freeze([ANSWERED, CANNOT_TELL]);
  const OUTCOMES = Object.freeze([MOVED, CANNOT_TELL]);
  const REASONS = Object.freeze([
    NO_OBSERVED_MOVE,
    NO_PAIRED_OBSERVATION,
    ZERO_CONFIGURED_TRIGGERS,
    SHARED_OR_UNREADABLE_OBSERVATION,
    RECORD_UNREADABLE,
  ]);

  /** A plain object: what a record and each of its rows are. @param {any} value @returns {boolean} */
  function isObject(value) {
    return value !== null && typeof value === 'object' && !Array.isArray(value);
  }

  /**
   * One field, read without letting a hostile getter throw into the join: the record crosses a
   * world boundary and this join throws on no input.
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
   * Whether a value carries its own field under this key, with a value other than undefined.
   * @param {any} source
   * @param {string} key
   * @returns {boolean}
   */
  function hasField(source, key) {
    if (source === null || typeof source !== 'object') return false;
    try {
      if (!Object.prototype.hasOwnProperty.call(source, key)) return false;
      return source[key] !== undefined;
    } catch (error) {
      return false;
    }
  }

  /**
   * A list's length, or -1 when the value is no list: an array carrying a usable non-negative
   * integer length.
   * @param {any} value
   * @returns {number}
   */
  function listLength(value) {
    if (!Array.isArray(value)) return -1;
    try {
      const length = value.length;
      return typeof length === 'number' &&
        Number.isInteger(length) &&
        length >= 0
        ? length
        : -1;
    } catch (error) {
      return -1;
    }
  }

  /**
   * A copy of a value, so the answer answers in this realm and points into nothing the caller
   * handed over. Plain data is copied whole and a cycle or a hostile object is bounded rather than
   * thrown over.
   * @param {any} value
   * @param {number} depth
   * @param {Set<object>} ancestors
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
   * The observed field: what the join was handed, quoted, and nothing added.
   * @param {any} record
   * @returns {Record<string, any>}
   */
  function observedOf(record) {
    let blockCount = 0;
    let observationCount = 0;
    let observation = null;
    if (isObject(record)) {
      const blockLength = listLength(fieldOf(record, 'blocks'));
      if (blockLength >= 0) blockCount = blockLength;
      const observationLength = listLength(fieldOf(record, 'observations'));
      if (observationLength >= 0) observationCount = observationLength;
      const spanValue = fieldOf(record, 'observation');
      if (isObject(spanValue)) observation = copy(spanValue, 0, new Set());
    }
    return {
      blockCount: blockCount,
      observationCount: observationCount,
      observation: observation,
    };
  }

  /**
   * The record's own observation object: the source it was read from and the two provenance
   * strings it carries, each verbatim.
   * @param {any} observation
   * @returns {boolean}
   */
  function readableObservationObject(observation) {
    if (!isObject(observation)) return false;
    if (typeof fieldOf(observation, 'source') !== 'string') return false;
    if (typeof fieldOf(observation, 'measuredAt') !== 'string') return false;
    if (typeof fieldOf(observation, 'base') !== 'string') return false;
    return true;
  }

  /**
   * One reading of a defer block: its pairing fields beside the nine defer-record fields verbatim.
   * @param {any} row
   * @returns {boolean}
   */
  function readableObservation(row) {
    if (!isObject(row)) return false;
    if (typeof fieldOf(row, 'observationId') !== 'string') return false;
    if (typeof fieldOf(row, 'blockId') !== 'string') return false;
    const side = fieldOf(row, 'side');
    if (side !== 'before' && side !== 'after') return false;
    for (let i = 0; i < DEFER_FIELDS.length; i += 1) {
      if (!hasField(row, DEFER_FIELDS[i])) return false;
    }
    if (typeof fieldOf(row, 'state') !== 'string') return false;
    if (typeof fieldOf(row, 'incrementalHydrationState') !== 'string')
      return false;
    const triggers = fieldOf(row, 'triggers');
    const triggerCount = listLength(triggers);
    if (triggerCount < 0) return false;
    for (let i = 0; i < triggerCount; i += 1) {
      if (typeof fieldOf(triggers, i) !== 'string') return false;
    }
    return true;
  }

  /**
   * One block row: the block its id names and the two observations the record pairs with it.
   * @param {any} block
   * @returns {boolean}
   */
  function readableBlock(block) {
    if (!isObject(block)) return false;
    if (typeof fieldOf(block, 'blockId') !== 'string') return false;
    if (typeof fieldOf(block, 'beforeId') !== 'string') return false;
    if (typeof fieldOf(block, 'afterId') !== 'string') return false;
    return true;
  }

  /** @param {any} record @returns {boolean} */
  function readableRecord(record) {
    if (!isObject(record)) return false;
    if (!readableObservationObject(fieldOf(record, 'observation')))
      return false;
    const observations = fieldOf(record, 'observations');
    const observationCount = listLength(observations);
    if (observationCount < 0) return false;
    for (let i = 0; i < observationCount; i += 1) {
      if (!readableObservation(fieldOf(observations, i))) return false;
    }
    const blocks = fieldOf(record, 'blocks');
    const blockCount = listLength(blocks);
    if (blockCount < 0) return false;
    for (let i = 0; i < blockCount; i += 1) {
      if (!readableBlock(fieldOf(blocks, i))) return false;
    }
    return true;
  }

  /**
   * The observation one id names, beside how many rows carry that id: two rows under one id are an
   * observation the pairing cannot tell apart.
   * @param {any} observations
   * @param {string} observationId
   * @returns {{ row: any, count: number }}
   */
  function observationById(observations, observationId) {
    let found = null;
    let count = 0;
    const total = listLength(observations);
    for (let i = 0; i < total; i += 1) {
      const row = fieldOf(observations, i);
      if (fieldOf(row, 'observationId') === observationId) {
        found = row;
        count += 1;
      }
    }
    return { row: found, count: count };
  }

  /**
   * How many of the record's own block sides name one observation: more than one is a shared
   * observation and never a per-block reading.
   * @param {any} blocks
   * @param {string} observationId
   * @returns {number}
   */
  function referencesTo(blocks, observationId) {
    let count = 0;
    const total = listLength(blocks);
    for (let i = 0; i < total; i += 1) {
      const block = fieldOf(blocks, i);
      if (fieldOf(block, 'beforeId') === observationId) count += 1;
      if (fieldOf(block, 'afterId') === observationId) count += 1;
    }
    return count;
  }

  /** @param {string} state @param {any[]} blocks @param {string | null} limit @param {string | null} reason @param {any} observed @returns {{ state: string, blocks: any[], limit: string | null, reason: string | null, observed: any }} */
  function answer(state, blocks, limit, reason, observed) {
    return {
      state: state,
      blocks: blocks,
      limit: limit,
      reason: reason,
      observed: observed,
    };
  }

  /** @param {string} id @param {any} triggers @param {string | null} beforeState @param {string | null} beforeIncrementalHydrationState @param {string | null} afterState @param {string | null} afterIncrementalHydrationState @param {string} outcome @param {string | null} reason @returns {Record<string, any>} */
  function row(
    id,
    triggers,
    beforeState,
    beforeIncrementalHydrationState,
    afterState,
    afterIncrementalHydrationState,
    outcome,
    reason,
  ) {
    return {
      id: id,
      triggers: triggers,
      beforeState: beforeState,
      beforeIncrementalHydrationState: beforeIncrementalHydrationState,
      afterState: afterState,
      afterIncrementalHydrationState: afterIncrementalHydrationState,
      outcome: outcome,
      reason: reason,
    };
  }

  /** @param {any} block @param {string} reason @returns {Record<string, any>} */
  function cannotRow(block, reason) {
    return row(
      fieldOf(block, 'blockId'),
      null,
      null,
      null,
      null,
      null,
      CANNOT_TELL,
      reason,
    );
  }

  /**
   * The moved row: the block's id, the configured trigger strings the after observation carries
   * verbatim and in the record's own order, and the two observations' own state words.
   * @param {any} block
   * @param {any} before
   * @param {any} after
   * @returns {Record<string, any>}
   */
  function movedRow(block, before, after) {
    return row(
      fieldOf(block, 'blockId'),
      copy(fieldOf(after, 'triggers'), 0, new Set()),
      fieldOf(before, 'state'),
      fieldOf(before, 'incrementalHydrationState'),
      fieldOf(after, 'state'),
      fieldOf(after, 'incrementalHydrationState'),
      MOVED,
      null,
    );
  }

  /**
   * One block's row over a readable record: the paired observations first, then their sharing,
   * their sides and the block they belong to, then the configured trigger strings and the recorded
   * state movement.
   * @param {any} block
   * @param {any} observations
   * @param {any} blocks
   * @returns {Record<string, any>}
   */
  function rowFor(block, observations, blocks) {
    const blockId = fieldOf(block, 'blockId');
    const beforeId = fieldOf(block, 'beforeId');
    const afterId = fieldOf(block, 'afterId');
    const beforeFound = observationById(observations, beforeId);
    const afterFound = observationById(observations, afterId);
    if (beforeFound.row === null || afterFound.row === null) {
      return cannotRow(block, NO_PAIRED_OBSERVATION);
    }
    if (beforeFound.count > 1 || afterFound.count > 1) {
      return cannotRow(block, SHARED_OR_UNREADABLE_OBSERVATION);
    }
    if (beforeId === afterId) {
      return cannotRow(block, SHARED_OR_UNREADABLE_OBSERVATION);
    }
    if (
      referencesTo(blocks, beforeId) > 1 ||
      referencesTo(blocks, afterId) > 1
    ) {
      return cannotRow(block, SHARED_OR_UNREADABLE_OBSERVATION);
    }
    const before = beforeFound.row;
    const after = afterFound.row;
    if (
      fieldOf(before, 'side') !== 'before' ||
      fieldOf(after, 'side') !== 'after'
    ) {
      return cannotRow(block, SHARED_OR_UNREADABLE_OBSERVATION);
    }
    if (
      fieldOf(before, 'blockId') !== blockId ||
      fieldOf(after, 'blockId') !== blockId
    ) {
      return cannotRow(block, SHARED_OR_UNREADABLE_OBSERVATION);
    }
    if (listLength(fieldOf(after, 'triggers')) < 1) {
      return cannotRow(block, ZERO_CONFIGURED_TRIGGERS);
    }
    const beforeState = fieldOf(before, 'state');
    const afterState = fieldOf(after, 'state');
    const beforeIh = fieldOf(before, 'incrementalHydrationState');
    const afterIh = fieldOf(after, 'incrementalHydrationState');
    if (beforeState === afterState && beforeIh === afterIh) {
      return cannotRow(block, NO_OBSERVED_MOVE);
    }
    return movedRow(block, before, after);
  }

  /**
   * The join: one row per block the record carries, in the record's own order, and the first
   * cannot-tell cause when no block answered a movement.
   * @param {any} record
   * @returns {{ state: string, blocks: any[], limit: string | null, reason: string | null, observed: any }}
   */
  function triggerPayoff(record) {
    const observed = observedOf(record);
    if (!readableRecord(record)) {
      return answer(CANNOT_TELL, [], null, RECORD_UNREADABLE, observed);
    }
    const blocks = fieldOf(record, 'blocks');
    const observations = fieldOf(record, 'observations');
    const blockCount = listLength(blocks);
    /** @type {any[]} */
    const rows = [];
    for (let i = 0; i < blockCount; i += 1) {
      rows.push(rowFor(fieldOf(blocks, i), observations, blocks));
    }
    let answered = false;
    for (let i = 0; i < rows.length; i += 1) {
      if (rows[i].outcome === MOVED) answered = true;
    }
    const state = answered ? ANSWERED : CANNOT_TELL;
    const limit = answered ? LIMIT : null;
    let reason = null;
    if (!answered) {
      reason = rows.length > 0 ? rows[0].reason : NO_PAIRED_OBSERVATION;
    }
    return answer(state, rows, limit, reason, observed);
  }

  // The single publication: the one join on the global object of whichever world loaded this file,
  // under both contract names, beside the published field lists and the stated limit.
  globalThis.angularAiTriggerPayoff = triggerPayoff;
  globalThis.triggerPayoff = triggerPayoff;
  globalThis.DEFER_FIELDS = DEFER_FIELDS;
  globalThis.PAIRING_FIELDS = PAIRING_FIELDS;
  globalThis.STATES = STATES;
  globalThis.OUTCOMES = OUTCOMES;
  globalThis.REASONS = REASONS;
  globalThis.LIMIT = LIMIT;
})();
