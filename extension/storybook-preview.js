/*!
 * storybook-preview.js - Storybook story-index reader (MAIN world).
 *
 * Runs inside the inspected page's MAIN world, where the documented global
 * `window.__STORYBOOK_PREVIEW__` lives. T001 measured the same read as an object in the MAIN world
 * and undefined in the ISOLATED world, so this content script reads that one global through
 * `globalThis`, hands the raw reading to the join published by `storybook-index.js`, and announces
 * the join's answer as a window CustomEvent named `angular-ai:storybook-index` with the answer as
 * its detail.
 *
 * Detection is the presence of that one global and nothing else: no URL is read, no index is
 * requested, no DOM is read and no second global is used as a detection key. Nothing is written
 * into the page: no property is assigned, no page object is mutated and no page value is latched
 * across reads, so reading the same page twice answers equal values.
 *
 * A page may assign the global after this content script starts. Until the global appears the
 * reader observes the page window's load events and schedules a bounded re-read; a deadline bounds
 * the observation, and a page that never assigns the global answers the join's named absence at
 * the deadline rather than an empty list. No fixed sleep is taken.
 */
(function () {
  'use strict';

  var EVENT_NAME = 'angular-ai:storybook-index';
  var DEADLINE_MS = 1500;
  var RECHECK_MS = 50;
  var WINDOW_EVENTS = [
    'DOMContentLoaded',
    'load',
    'readystatechange',
    'pageshow',
  ];

  /** The page's window object, which is globalThis itself in the MAIN world. */
  function pageWindow() {
    return typeof window !== 'undefined' ? window : globalThis;
  }

  /** The join storybook-index.js publishes in this world, under either of its two names. */
  function joinOf() {
    var root = /** @type {any} */ (globalThis);
    if (typeof root.storybookIndex === 'function') return root.storybookIndex;
    if (typeof root.angularAiStorybookIndex === 'function') {
      return root.angularAiStorybookIndex;
    }
    return null;
  }

  /** One field read that a hostile getter cannot throw into the reader. */
  function fieldOf(source, key) {
    if (source === null || typeof source !== 'object') return undefined;
    try {
      return source[key];
    } catch (error) {
      return undefined;
    }
  }

  /**
   * The value the one documented global carries, read without letting a hostile getter throw into
   * the reader. `threw` records that the global was present but its read failed.
   */
  function readCarried() {
    var root = typeof globalThis !== 'undefined' ? globalThis : pageWindow();
    var value;
    var threw = false;
    try {
      value = root.__STORYBOOK_PREVIEW__;
    } catch (error) {
      threw = true;
    }
    if (!threw && typeof value === 'undefined') {
      var alternate = pageWindow();
      if (alternate !== root) {
        try {
          value = alternate.__STORYBOOK_PREVIEW__;
        } catch (error) {
          threw = true;
        }
      }
    }
    return { value: value, threw: threw };
  }

  /**
   * The raw reading the join is handed: whether the main frame carried
   * `window.__STORYBOOK_PREVIEW__` and, where it did, the value the global's own storyStore carried
   * and the global's own index where it carries one. Nothing here decides the answer or counts
   * anything.
   */
  function readReading() {
    var read = readCarried();
    var reading = { carried: false };
    if (read.threw) {
      reading.carried = true;
      return reading;
    }
    if (typeof read.value === 'undefined') return reading;
    reading.carried = true;
    if (
      read.value !== null &&
      typeof read.value === 'object' &&
      !Array.isArray(read.value)
    ) {
      var store = fieldOf(read.value, 'storyStore');
      if (typeof store !== 'undefined') reading.storyStore = store;
      var index = fieldOf(read.value, 'index');
      if (typeof index !== 'undefined') reading.index = index;
    }
    return reading;
  }

  /** One timer on the page window, falling back to the global object. */
  function setTimer(handler, delay) {
    var target = pageWindow();
    var scope =
      target && typeof target.setTimeout === 'function' ? target : globalThis;
    var set = /** @type {any} */ (scope).setTimeout;
    if (typeof set !== 'function') return null;
    return set.call(scope, handler, delay);
  }

  /** Cancels one timer scheduled above. */
  function clearTimer(handle) {
    if (handle === null || typeof handle === 'undefined') return;
    var target = pageWindow();
    var scope =
      target && typeof target.clearTimeout === 'function' ? target : globalThis;
    var clear = /** @type {any} */ (scope).clearTimeout;
    if (typeof clear === 'function') clear.call(scope, handle);
  }

  /** Hands the join the raw reading and announces its answer as the one window event. */
  function announce(reading) {
    var join = joinOf();
    if (join === null) return false;
    var answer = join(reading);
    var target = pageWindow();
    var Ctor =
      typeof CustomEvent === 'function'
        ? CustomEvent
        : target && typeof target.CustomEvent === 'function'
          ? target.CustomEvent
          : null;
    if (
      Ctor === null ||
      !target ||
      typeof target.dispatchEvent !== 'function'
    ) {
      return false;
    }
    target.dispatchEvent(new Ctor(EVENT_NAME, { detail: answer }));
    return true;
  }

  function start() {
    if (joinOf() === null) return;

    var finished = false;
    var deadlineTimer = null;
    var recheckTimer = null;
    var listeners = [];

    function stop() {
      if (deadlineTimer !== null) {
        clearTimer(deadlineTimer);
        deadlineTimer = null;
      }
      if (recheckTimer !== null) {
        clearTimer(recheckTimer);
        recheckTimer = null;
      }
      var target = pageWindow();
      if (target && typeof target.removeEventListener === 'function') {
        for (var i = 0; i < listeners.length; i += 1) {
          try {
            target.removeEventListener(listeners[i].type, listeners[i].handler);
          } catch (error) {
            // A window that refuses removal must not keep the answer from being announced.
          }
        }
      }
      listeners = [];
    }

    function finish(reading) {
      if (finished) return;
      if (!announce(reading)) return;
      finished = true;
      stop();
    }

    function check() {
      if (finished) return;
      var reading = readReading();
      if (reading.carried) {
        finish(reading);
        return;
      }
      scheduleRecheck();
    }

    function scheduleRecheck() {
      if (finished || recheckTimer !== null) return;
      recheckTimer = setTimer(function () {
        recheckTimer = null;
        check();
      }, RECHECK_MS);
    }

    var initial = readReading();
    if (initial.carried) {
      finish(initial);
      return;
    }

    var target = pageWindow();
    if (target && typeof target.addEventListener === 'function') {
      for (var i = 0; i < WINDOW_EVENTS.length; i += 1) {
        (function (type) {
          var handler = function () {
            check();
          };
          listeners.push({ type: type, handler: handler });
          target.addEventListener(type, handler);
        })(WINDOW_EVENTS[i]);
      }
    }

    deadlineTimer = setTimer(function () {
      deadlineTimer = null;
      if (finished) return;
      finish({ carried: false });
    }, DEADLINE_MS);

    scheduleRecheck();
  }

  start();
})();
