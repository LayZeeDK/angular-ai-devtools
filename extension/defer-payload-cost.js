// extension/defer-payload-cost.js — the pure defer-payload-cost join over the record M081 writes.
//
// One pure synchronous function `deferPayloadCost(record)` over exactly the record it is handed
// answers one object with exactly five fields:
//
//   { state, blocks, limit, reason, observed }
//
// The record carries an observation span under `observation` (`window.startTime` and
// `window.endTime` non-negative finite numbers with `endTime >= startTime`), `blocks` (each with
// `blockId` and the nine defer-record fields `type`, `state`, `incrementalHydrationState`,
// `hasErrorBlock`, `loadingBlock`, `placeholderBlock`, `triggers`, `hostNode` and `rootNodes`),
// `resources` (each with `entryId`, `completed` and the six resource-entry fields `name`,
// `initiatorType`, `startTime`, `duration`, `transferSize` and `responseStatus`) and `pairs` (each
// with string `blockId` and `entryId`). Anything else — no record, a missing or malformed
// observation span, a list that is not a list, a row that is not the shape above — answers
// `record-unreadable` with no block row.
//
// A block answers a `cost` row only when its `state` is `complete`, its `incrementalHydrationState`
// is `hydrated`, it is named by exactly one pair, that pair's entry is the record's own, the entry
// is `completed === true` and its `startTime` lies inside the observation span, the entry is paired
// with no other block, and the entry's `transferSize` is a non-negative finite number. The `cost`
// row names the block's `state`, `incrementalHydrationState` and `triggers` verbatim, the entry's
// `name` verbatim, the entry's `transferSize` value verbatim and `field: 'transferSize'`; a
// `transferSize` of `0` the entry states is answered as the `0` it states and never as an absence.
//
// Everything else answers a `cannot-tell` row carrying one closed reason word and no name, cost or
// field: `no-paired-entry`, `block-not-loaded`, `missing-or-non-numeric-size`,
// `shared-entry-or-block` or `record-unreadable`. The answer's `state` is `answered` when the
// record is readable and at least one block row has outcome `cost`, else `cannot-tell`; its `limit`
// is `observation-window-pairing-no-recorded-chunk-identity` when `answered` and `null` otherwise;
// its `reason` is `null` when `answered`, else the first cannot-tell row's reason in the record's
// block order, or `no-paired-entry` for a record carrying zero blocks. Blocks and their paired
// entries keep the record's own order and are never re-sorted, one block's entry is never reported
// against a neighbour, and no row, value or field is trimmed, normalised, rounded or re-formatted.
//
// The join reads only the record it is handed: no DOM, no page global, no extension API, no clock,
// no URL, no network and no second record, and it writes nothing into the record. It is published
// on the global object of whatever world loaded it as `globalThis.angularAiDeferPayloadCost` and
// `globalThis.deferPayloadCost`, beside the published field lists `DEFER_FIELDS`, `RESOURCE_FIELDS`,
// `PAIRING_FIELDS`, `STATES`, `REASONS` and `LIMIT`.
(function () {
  'use strict';

  const ANSWERED = 'answered';
  const CANNOT_TELL = 'cannot-tell';
  const COST = 'cost';

  const NO_PAIRED_ENTRY = 'no-paired-entry';
  const BLOCK_NOT_LOADED = 'block-not-loaded';
  const MISSING_OR_NON_NUMERIC_SIZE = 'missing-or-non-numeric-size';
  const SHARED_ENTRY_OR_BLOCK = 'shared-entry-or-block';
  const RECORD_UNREADABLE = 'record-unreadable';

  const LIMIT = 'observation-window-pairing-no-recorded-chunk-identity';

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
  const RESOURCE_FIELDS = Object.freeze([
    'name',
    'initiatorType',
    'startTime',
    'duration',
    'transferSize',
    'responseStatus',
  ]);
  const PAIRING_FIELDS = Object.freeze([
    'observation',
    'pairs',
    'blockId',
    'entryId',
    'completed',
  ]);
  const STATES = Object.freeze([ANSWERED, CANNOT_TELL]);
  const REASONS = Object.freeze([
    NO_PAIRED_ENTRY,
    BLOCK_NOT_LOADED,
    MISSING_OR_NON_NUMERIC_SIZE,
    SHARED_ENTRY_OR_BLOCK,
    RECORD_UNREADABLE,
  ]);

  // The key the record's observation span object sits under; read through the bracket form so the
  // join's own code names no page-global identifier.
  const OBSERVATION_SPAN = 'window';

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

  /** @param {any} value @returns {boolean} */
  function isNonNegativeFiniteNumber(value) {
    return typeof value === 'number' && Number.isFinite(value) && value >= 0;
  }

  /**
   * A copy of a value, so the observed quote answers in this realm and points into nothing the
   * caller handed over. Plain data is copied whole and a cycle or a hostile object is bounded
   * rather than thrown over.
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
    let resourceCount = 0;
    let span = null;
    if (isObject(record)) {
      const blockLength = listLength(fieldOf(record, 'blocks'));
      if (blockLength >= 0) blockCount = blockLength;
      const resourceLength = listLength(fieldOf(record, 'resources'));
      if (resourceLength >= 0) resourceCount = resourceLength;
      const observation = fieldOf(record, 'observation');
      if (isObject(observation)) {
        const spanValue = fieldOf(observation, OBSERVATION_SPAN);
        if (isObject(spanValue)) span = copy(spanValue, 0, new Set());
      }
    }
    /** @type {Record<string, any>} */
    const observed = {
      blockCount: blockCount,
      resourceCount: resourceCount,
    };
    observed[OBSERVATION_SPAN] = span;
    return observed;
  }

  /**
   * One block row: its own defer-record facts verbatim and whether it is readable.
   * @param {any} block
   * @returns {boolean}
   */
  function readableBlock(block) {
    if (!isObject(block)) return false;
    if (typeof fieldOf(block, 'blockId') !== 'string') return false;
    for (let i = 0; i < DEFER_FIELDS.length; i += 1) {
      if (!hasField(block, DEFER_FIELDS[i])) return false;
    }
    if (typeof fieldOf(block, 'state') !== 'string') return false;
    if (typeof fieldOf(block, 'incrementalHydrationState') !== 'string')
      return false;
    const triggers = fieldOf(block, 'triggers');
    const triggerCount = listLength(triggers);
    if (triggerCount < 0) return false;
    for (let i = 0; i < triggerCount; i += 1) {
      if (typeof fieldOf(triggers, i) !== 'string') return false;
    }
    return true;
  }

  /**
   * One resource row. `transferSize` is judged at the cost gate rather than here so an absent,
   * null, NaN, string, negative or infinite size answers `missing-or-non-numeric-size` and never
   * zero bytes.
   * @param {any} entry
   * @returns {boolean}
   */
  function readableResource(entry) {
    if (!isObject(entry)) return false;
    if (typeof fieldOf(entry, 'entryId') !== 'string') return false;
    if (typeof fieldOf(entry, 'completed') !== 'boolean') return false;
    if (typeof fieldOf(entry, 'name') !== 'string') return false;
    if (typeof fieldOf(entry, 'initiatorType') !== 'string') return false;
    if (typeof fieldOf(entry, 'startTime') !== 'number') return false;
    if (typeof fieldOf(entry, 'duration') !== 'number') return false;
    if (typeof fieldOf(entry, 'responseStatus') !== 'number') return false;
    return true;
  }

  /** @param {any} pair @returns {boolean} */
  function readablePair(pair) {
    return (
      isObject(pair) &&
      typeof fieldOf(pair, 'blockId') === 'string' &&
      typeof fieldOf(pair, 'entryId') === 'string'
    );
  }

  /** @param {any} record @returns {boolean} */
  function readableRecord(record) {
    if (!isObject(record)) return false;
    const observation = fieldOf(record, 'observation');
    if (!isObject(observation)) return false;
    const span = fieldOf(observation, OBSERVATION_SPAN);
    if (!isObject(span)) return false;
    const spanStart = fieldOf(span, 'startTime');
    const spanEnd = fieldOf(span, 'endTime');
    if (!isNonNegativeFiniteNumber(spanStart)) return false;
    if (!isNonNegativeFiniteNumber(spanEnd)) return false;
    if (spanEnd < spanStart) return false;
    const blocks = fieldOf(record, 'blocks');
    const blockCount = listLength(blocks);
    if (blockCount < 0) return false;
    for (let i = 0; i < blockCount; i += 1) {
      if (!readableBlock(fieldOf(blocks, i))) return false;
    }
    const resources = fieldOf(record, 'resources');
    const resourceCount = listLength(resources);
    if (resourceCount < 0) return false;
    for (let i = 0; i < resourceCount; i += 1) {
      if (!readableResource(fieldOf(resources, i))) return false;
    }
    const pairs = fieldOf(record, 'pairs');
    const pairCount = listLength(pairs);
    if (pairCount < 0) return false;
    for (let i = 0; i < pairCount; i += 1) {
      if (!readablePair(fieldOf(pairs, i))) return false;
    }
    return true;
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

  /** @param {string} id @param {string} state @param {string} incrementalHydrationState @param {any} triggers @param {string} outcome @param {string | null} name @param {number | null} transferSize @param {string | null} field @param {string | null} reason @returns {Record<string, any>} */
  function row(
    id,
    state,
    incrementalHydrationState,
    triggers,
    outcome,
    name,
    transferSize,
    field,
    reason,
  ) {
    return {
      id: id,
      state: state,
      incrementalHydrationState: incrementalHydrationState,
      triggers: triggers,
      outcome: outcome,
      name: name,
      transferSize: transferSize,
      field: field,
      reason: reason,
    };
  }

  /** @param {any} block @param {string} reason @returns {Record<string, any>} */
  function cannotRow(block, reason) {
    return row(
      fieldOf(block, 'blockId'),
      fieldOf(block, 'state'),
      fieldOf(block, 'incrementalHydrationState'),
      copy(fieldOf(block, 'triggers'), 0, new Set()),
      CANNOT_TELL,
      null,
      null,
      null,
      reason,
    );
  }

  /** @param {any} block @param {string} name @param {number} transferSize @returns {Record<string, any>} */
  function costRow(block, name, transferSize) {
    return row(
      fieldOf(block, 'blockId'),
      fieldOf(block, 'state'),
      fieldOf(block, 'incrementalHydrationState'),
      copy(fieldOf(block, 'triggers'), 0, new Set()),
      COST,
      name,
      transferSize,
      'transferSize',
      null,
    );
  }

  /** @param {any} pairs @param {string} blockId @returns {any[]} */
  function pairsForBlock(pairs, blockId) {
    /** @type {any[]} */
    const found = [];
    const count = listLength(pairs);
    for (let i = 0; i < count; i += 1) {
      const pair = fieldOf(pairs, i);
      if (fieldOf(pair, 'blockId') === blockId) found.push(pair);
    }
    return found;
  }

  /** @param {any} resources @param {string} entryId @returns {any} */
  function entryById(resources, entryId) {
    const count = listLength(resources);
    for (let i = 0; i < count; i += 1) {
      const entry = fieldOf(resources, i);
      if (fieldOf(entry, 'entryId') === entryId) return entry;
    }
    return undefined;
  }

  /** @param {any} pairs @param {string} entryId @param {string} blockId @returns {boolean} */
  function entryPairedWithAnotherBlock(pairs, entryId, blockId) {
    const count = listLength(pairs);
    for (let i = 0; i < count; i += 1) {
      const pair = fieldOf(pairs, i);
      if (
        fieldOf(pair, 'entryId') === entryId &&
        fieldOf(pair, 'blockId') !== blockId
      ) {
        return true;
      }
    }
    return false;
  }

  /**
   * One block's row over a readable record: the loaded-and-paired gate first, then the one pair,
   * its completed and in-span entry, the entry's exclusive block, and the entry's transferSize.
   * @param {any} block
   * @param {any} resources
   * @param {any} pairs
   * @param {number} spanStart
   * @param {number} spanEnd
   * @returns {Record<string, any>}
   */
  function rowFor(block, resources, pairs, spanStart, spanEnd) {
    const stateValue = fieldOf(block, 'state');
    const ihState = fieldOf(block, 'incrementalHydrationState');
    if (stateValue !== 'complete' || ihState !== 'hydrated') {
      return cannotRow(block, BLOCK_NOT_LOADED);
    }
    const blockId = fieldOf(block, 'blockId');
    const blockPairs = pairsForBlock(pairs, blockId);
    if (blockPairs.length === 0) {
      return cannotRow(block, NO_PAIRED_ENTRY);
    }
    if (blockPairs.length > 1) {
      return cannotRow(block, SHARED_ENTRY_OR_BLOCK);
    }
    const pair = blockPairs[0];
    const entryId = fieldOf(pair, 'entryId');
    const entry = entryById(resources, entryId);
    if (entry === undefined) {
      return cannotRow(block, NO_PAIRED_ENTRY);
    }
    if (fieldOf(entry, 'completed') !== true) {
      return cannotRow(block, NO_PAIRED_ENTRY);
    }
    const startTime = fieldOf(entry, 'startTime');
    if (
      typeof startTime !== 'number' ||
      !(startTime >= spanStart && startTime <= spanEnd)
    ) {
      return cannotRow(block, NO_PAIRED_ENTRY);
    }
    if (entryPairedWithAnotherBlock(pairs, entryId, blockId)) {
      return cannotRow(block, SHARED_ENTRY_OR_BLOCK);
    }
    const transferSize = fieldOf(entry, 'transferSize');
    if (!isNonNegativeFiniteNumber(transferSize)) {
      return cannotRow(block, MISSING_OR_NON_NUMERIC_SIZE);
    }
    const name = fieldOf(entry, 'name');
    return costRow(block, name, transferSize);
  }

  /**
   * The join: one row per block the record carries, in the record's own order, and the first
   * cannot-tell cause when no block answered a cost.
   * @param {any} record
   * @returns {{ state: string, blocks: any[], limit: string | null, reason: string | null, observed: any }}
   */
  function deferPayloadCost(record) {
    const observed = observedOf(record);
    if (!readableRecord(record)) {
      return answer(CANNOT_TELL, [], null, RECORD_UNREADABLE, observed);
    }
    const blocks = fieldOf(record, 'blocks');
    const resources = fieldOf(record, 'resources');
    const pairs = fieldOf(record, 'pairs');
    const observation = fieldOf(record, 'observation');
    const span = fieldOf(observation, OBSERVATION_SPAN);
    const spanStart = fieldOf(span, 'startTime');
    const spanEnd = fieldOf(span, 'endTime');
    const blockCount = listLength(blocks);
    /** @type {any[]} */
    const rows = [];
    for (let i = 0; i < blockCount; i += 1) {
      rows.push(
        rowFor(fieldOf(blocks, i), resources, pairs, spanStart, spanEnd),
      );
    }
    let answered = false;
    for (let i = 0; i < rows.length; i += 1) {
      if (rows[i].outcome === COST) answered = true;
    }
    const state = answered ? ANSWERED : CANNOT_TELL;
    const limit = answered ? LIMIT : null;
    let reason = null;
    if (!answered) {
      reason = rows.length > 0 ? rows[0].reason : NO_PAIRED_ENTRY;
    }
    return answer(state, rows, limit, reason, observed);
  }

  // The single publication: the one join on the global object of whichever world loaded this file,
  // under both contract names, beside the published field lists and the stated limit.
  globalThis.angularAiDeferPayloadCost = deferPayloadCost;
  globalThis.deferPayloadCost = deferPayloadCost;
  globalThis.DEFER_FIELDS = DEFER_FIELDS;
  globalThis.RESOURCE_FIELDS = RESOURCE_FIELDS;
  globalThis.PAIRING_FIELDS = PAIRING_FIELDS;
  globalThis.STATES = STATES;
  globalThis.REASONS = REASONS;
  globalThis.LIMIT = LIMIT;
})();
