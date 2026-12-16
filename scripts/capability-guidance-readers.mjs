// M079 T001 — the one pure text-reading module every later capability-guidance suite imports.
//
// Every reader here is synchronous, takes only the texts it is handed, reads no file of its own
// and writes nothing into its inputs. It answers deep-equal on a second call over the same texts,
// and it refuses an empty or comment-only search space by name rather than passing over nothing.
//
// Declarations are located in a masked copy of the text in which comments and the contents of
// string, template and regular-expression literals are blanked to spaces while every offset is
// preserved. A later suite that quotes a declaration inside a string literal or a comment is then
// a citation rather than a second copy: the declaration is found once, in code, and its values are
// read back from the comment-stripped text at the offset the code scan named.
//
// The six readers the milestone shares:
//
//   readCapabilityService(serviceText, specText)   the globalThis.LanguageModel read, the status
//                                                  and availability signals, the no LanguageModel
//                                                  answer, the 'unknown' empty answer, the four
//                                                  browser availability words and the session path
//   readSurfaceWiring(files)                       the seven surfaces' prompt call sites and
//                                                  their absent-capability behaviour, with file
//                                                  and line
//   readGuide(text)                                GUIDE_STATES, PROMPT_CAPABILITY_GUIDE and
//                                                  GUIDE_SOURCES parsed as static literals
//   readGuidanceRender(text)                       the guidance component's selector, class name,
//                                                  state input and rendered test ids
//   readPanelCounts(texts)                         the panel counts: PANEL_SURFACES names, written
//                                                  route literals, LOADERS keys, ordered paths, the
//                                                  digest rows, the copy record's surfaces and
//                                                  sentences and the m061 counts block
//   readBudgetPins(text)                           EXPECTED_INITIAL_BUDGET,
//                                                  PRE_MILESTONE_INITIAL_KB, MILESTONE_BUDGET_MOVE
//                                                  and the computed ceiling

/** The seven surfaces that can call the panel Prompt API, in the order the record carries them. */
export const SURFACE_FILES = Object.freeze([
  Object.freeze({
    id: 'error-explainer',
    component: 'apps/angular-ai-devtools/src/app/error-explainer.component.ts',
    service: null,
  }),
  Object.freeze({
    id: 'n3-di-doctor',
    component: 'apps/angular-ai-devtools/src/app/n3-di-doctor.component.ts',
    service: null,
  }),
  Object.freeze({
    id: 'n1-update-cause',
    component: 'apps/angular-ai-devtools/src/app/n1-update-cause.component.ts',
    service: null,
  }),
  Object.freeze({
    id: 'n2-signal-provenance',
    component:
      'apps/angular-ai-devtools/src/app/n2-signal-provenance.component.ts',
    service: null,
  }),
  Object.freeze({
    id: 'interop',
    component: 'apps/angular-ai-devtools/src/app/interop.component.ts',
    service: 'apps/angular-ai-devtools/src/app/interop.service.ts',
  }),
  Object.freeze({
    id: 'stale-view',
    component: 'apps/angular-ai-devtools/src/app/stale-view.component.ts',
    service: 'apps/angular-ai-devtools/src/app/stale-view.service.ts',
  }),
  Object.freeze({
    id: 'story-explain',
    component: 'apps/angular-ai-devtools/src/app/story-explain.component.ts',
    service: null,
  }),
]);

/** The four availability words a browser may answer, in the guide's canonical order. */
export const AVAILABILITY_WORDS = Object.freeze([
  'available',
  'downloadable',
  'downloading',
  'unavailable',
]);

// ------------------------------------------------------------------ scanning ----

/**
 * A token that may introduce a regular-expression literal rather than a division.
 * @param {string} token
 * @returns {boolean}
 */
function regexCanFollow(token) {
  if (token === '') return true;
  if ('=(,[:!&|?{};+-*%<>~^'.includes(token)) return true;
  return [
    'await',
    'case',
    'delete',
    'do',
    'else',
    'in',
    'instanceof',
    'new',
    'of',
    'return',
    'throw',
    'typeof',
    'void',
    'yield',
  ].includes(token);
}

/**
 * Two same-length readings of one text. `code` blanks comments and the whole of every string,
 * template and regular-expression literal (newlines kept), so a declaration can only be found where
 * it is code. `bare` blanks comments only, so quoted values stay readable at the offsets `code`
 * named.
 * @param {string} source
 * @returns {{ code: string, bare: string }}
 */
function scan(source) {
  /** @type {string[]} */
  const code = [];
  /** @type {string[]} */
  const bare = [];
  /** @param {string} ch @param {boolean} keepCode @param {boolean} keepBare */
  const push = (ch, keepCode, keepBare) => {
    const blank = ch === '\n' ? '\n' : ' ';
    code.push(keepCode ? ch : blank);
    bare.push(keepBare ? ch : blank);
  };
  let i = 0;
  let lastToken = '';
  let word = '';
  const n = source.length;
  /** @param {string} ch */
  const track = (ch) => {
    if (/[A-Za-z0-9_$]/.test(ch)) {
      word += ch;
    } else {
      if (word !== '') {
        lastToken = word;
        word = '';
      }
      if (!/\s/.test(ch)) lastToken = ch;
    }
  };
  while (i < n) {
    const ch = source[i];
    const next = source[i + 1];
    if (ch === '/' && next === '/') {
      while (i < n && source[i] !== '\n') {
        push(source[i], false, false);
        i += 1;
      }
      continue;
    }
    if (ch === '/' && next === '*') {
      push('/', false, false);
      push('*', false, false);
      i += 2;
      while (i < n && !(source[i] === '*' && source[i + 1] === '/')) {
        push(source[i], false, false);
        i += 1;
      }
      if (i < n) {
        push('*', false, false);
        push('/', false, false);
        i += 2;
      }
      continue;
    }
    if (ch === "'" || ch === '"') {
      const quote = ch;
      push(ch, false, true);
      i += 1;
      while (i < n) {
        const c = source[i];
        if (c === '\\') {
          push(c, false, true);
          if (i + 1 < n) {
            push(source[i + 1], false, true);
            i += 2;
          } else {
            i += 1;
          }
          continue;
        }
        if (c === quote) {
          push(c, false, true);
          i += 1;
          break;
        }
        if (c === '\n') {
          push(c, true, true);
          i += 1;
          break;
        }
        push(c, false, true);
        i += 1;
      }
      lastToken = quote;
      word = '';
      continue;
    }
    if (ch === '`') {
      push(ch, false, true);
      i += 1;
      let depth = 0;
      while (i < n) {
        const c = source[i];
        if (c === '\\') {
          push(c, false, true);
          if (i + 1 < n) {
            push(source[i + 1], false, true);
            i += 2;
          } else {
            i += 1;
          }
          continue;
        }
        if (c === '`' && depth === 0) {
          push(c, false, true);
          i += 1;
          break;
        }
        if (c === '$' && source[i + 1] === '{') {
          push(c, false, true);
          push('{', false, true);
          i += 2;
          depth += 1;
          continue;
        }
        if (depth > 0) {
          if (c === '{') depth += 1;
          else if (c === '}') depth -= 1;
        }
        push(c, false, true);
        i += 1;
      }
      lastToken = '`';
      word = '';
      continue;
    }
    if (ch === '/' && regexCanFollow(lastToken)) {
      let j = i + 1;
      let inClass = false;
      let closed = false;
      while (j < n) {
        const c = source[j];
        if (c === '\\') {
          j += 2;
          continue;
        }
        if (c === '\n') break;
        if (c === '[') inClass = true;
        else if (c === ']') inClass = false;
        else if (c === '/' && !inClass) {
          closed = true;
          break;
        }
        j += 1;
      }
      if (closed) {
        while (i <= j) {
          push(source[i], false, true);
          i += 1;
        }
        while (i < n && /[A-Za-z]/.test(source[i])) {
          push(source[i], false, true);
          i += 1;
        }
        lastToken = '/';
        word = '';
        continue;
      }
    }
    push(ch, true, true);
    track(ch);
    i += 1;
  }
  return { code: code.join(''), bare: bare.join('') };
}

/**
 * The masked readings of one handed text, refusing an empty or comment-only search space by name.
 * @param {unknown} value
 * @param {string} name
 * @returns {{ code: string, bare: string }}
 */
function requireSource(value, name) {
  if (typeof value !== 'string') {
    throw new TypeError(
      `${name}: expected the text to read as a string, got ${typeof value}`,
    );
  }
  const scanned = scan(value);
  if (scanned.code.trim() === '') {
    throw new Error(
      `${name}: empty or comment-only search space - the reader refuses to pass over nothing`,
    );
  }
  return scanned;
}

/**
 * The JSON text a reader is handed, refusing an empty one by name.
 * @param {unknown} value
 * @param {string} name
 * @returns {any}
 */
function requireJson(value, name) {
  if (typeof value !== 'string') {
    throw new TypeError(
      `${name}: expected the JSON text as a string, got ${typeof value}`,
    );
  }
  if (value.trim() === '') {
    throw new Error(`${name}: empty search space - nothing to parse`);
  }
  try {
    return JSON.parse(value);
  } catch (error) {
    throw new Error(`${name}: not one JSON document - ${String(error)}`);
  }
}

/** @param {string} text @param {number} index @returns {number} */
function lineNumberAt(text, index) {
  let line = 1;
  const limit = Math.min(index, text.length);
  for (let i = 0; i < limit; i += 1) {
    if (text[i] === '\n') line += 1;
  }
  return line;
}

/** @param {string} text @param {number} index @returns {string} */
function lineTextAt(text, index) {
  const lines = text.split('\n');
  return (lines[lineNumberAt(text, index) - 1] ?? '').trim();
}

/**
 * One cited line: 1-indexed and the trimmed line text, the convention this milestone's records
 * share.
 * @param {string} text
 * @param {number} index
 * @returns {{ line: number, lineText: string }}
 */
function cite(text, index) {
  return {
    line: lineNumberAt(text, index),
    lineText: lineTextAt(text, index),
  };
}

/**
 * The one declaration matching a pattern in code, naming the search space when none or more than
 * one is found. A quotation in a comment or string literal is blanked in `code`, so it cannot be
 * the declaration.
 * @param {string} code
 * @param {RegExp} pattern
 * @param {string} declaration
 * @param {string} name
 * @returns {{ index: number, text: string }}
 */
function findDeclaration(code, pattern, declaration, name) {
  const flags = pattern.flags.includes('g')
    ? pattern.flags
    : `${pattern.flags}g`;
  const matches = [...code.matchAll(new RegExp(pattern.source, flags))];
  if (matches.length === 0) {
    throw new Error(
      `${name}: no ${declaration} declaration in code - a quotation inside a string literal or a comment is a citation, not a declaration`,
    );
  }
  if (matches.length > 1) {
    throw new Error(
      `${name}: ${String(matches.length)} ${declaration} declarations in code where one is expected`,
    );
  }
  const match = matches[0];
  return { index: match.index ?? 0, text: match[0] };
}

/**
 * The index of the bracket that closes the one at `openIndex`, read from code.
 * @param {string} code
 * @param {number} openIndex
 * @returns {number}
 */
function matchingBracket(code, openIndex) {
  const open = code[openIndex];
  const close =
    open === '[' ? ']' : open === '{' ? '}' : open === '(' ? ')' : null;
  if (close === null) {
    throw new Error(
      `expected an opening bracket at offset ${String(openIndex)}`,
    );
  }
  let depth = 0;
  for (let i = openIndex; i < code.length; i += 1) {
    if (code[i] === open) depth += 1;
    else if (code[i] === close) {
      depth -= 1;
      if (depth === 0) return i;
    }
  }
  throw new Error(`the ${open} at offset ${String(openIndex)} is never closed`);
}

/** @param {string} text @param {number} index @returns {number} */
function skipSpace(text, index) {
  let i = index;
  while (i < text.length && /\s/.test(text[i])) i += 1;
  return i;
}

/**
 * One static JavaScript literal read from `bare` at `start`: strings (with `+` concatenation),
 * simple templates with no substitution, arrays, objects, numbers, booleans, null and undefined.
 * Nothing is evaluated; anything that is not a literal is refused by name.
 * @param {string} bare
 * @param {number} start
 * @param {string} name
 * @returns {{ value: any, end: number }}
 */
function parseLiteral(bare, start, name) {
  let i = start;
  const skip = () => {
    i = skipSpace(bare, i);
  };
  const parseString = () => {
    const quote = bare[i];
    i += 1;
    let out = '';
    while (i < bare.length) {
      const c = bare[i];
      if (c === '\\') {
        const esc = bare[i + 1];
        i += 2;
        if (esc === 'n') out += '\n';
        else if (esc === 't') out += '\t';
        else if (esc === 'r') out += '\r';
        else if (esc === 'b') out += '\b';
        else if (esc === 'f') out += '\f';
        else if (esc === 'v') out += '\v';
        else if (esc === '0') out += '\0';
        else if (esc === 'u') {
          const hex = bare.slice(i, i + 4);
          if (/^[0-9a-fA-F]{4}$/.test(hex)) {
            out += String.fromCharCode(parseInt(hex, 16));
            i += 4;
          } else {
            out += 'u';
          }
        } else if (esc === 'x') {
          const hex = bare.slice(i, i + 2);
          if (/^[0-9a-fA-F]{2}$/.test(hex)) {
            out += String.fromCharCode(parseInt(hex, 16));
            i += 2;
          } else {
            out += 'x';
          }
        } else if (esc === '\n') {
          // a line continuation carries nothing
        } else {
          out += esc ?? '';
        }
        continue;
      }
      if (c === quote) {
        i += 1;
        return out;
      }
      if (c === '\n') {
        throw new Error(
          `${name}: unterminated string literal at offset ${String(start)}`,
        );
      }
      out += c;
      i += 1;
    }
    throw new Error(
      `${name}: unterminated string literal at offset ${String(start)}`,
    );
  };
  const parseValue = () => {
    skip();
    const c = bare[i];
    if (c === undefined) {
      throw new Error(
        `${name}: the literal ended before it began at offset ${String(i)}`,
      );
    }
    if (c === "'" || c === '"') {
      let value = parseString();
      for (;;) {
        const save = i;
        skip();
        if (bare[i] === '+') {
          i += 1;
          skip();
          if (bare[i] !== "'" && bare[i] !== '"') {
            throw new Error(
              `${name}: a string concatenation carries an operand that is not a string at offset ${String(i)}`,
            );
          }
          value += parseString();
        } else {
          i = save;
          break;
        }
      }
      return value;
    }
    if (c === '`') {
      i += 1;
      let out = '';
      while (i < bare.length) {
        const ch = bare[i];
        if (ch === '\\') {
          out += bare[i + 1] ?? '';
          i += 2;
          continue;
        }
        if (ch === '`') {
          i += 1;
          return out;
        }
        if (ch === '$' && bare[i + 1] === '{') {
          throw new Error(
            `${name}: a template literal with a substitution is not a static literal at offset ${String(i)}`,
          );
        }
        out += ch;
        i += 1;
      }
      throw new Error(
        `${name}: unterminated template literal at offset ${String(start)}`,
      );
    }
    if (c === '[') {
      i += 1;
      const list = [];
      for (;;) {
        skip();
        if (bare[i] === ']') {
          i += 1;
          return list;
        }
        list.push(parseValue());
        skip();
        if (bare[i] === ',') {
          i += 1;
          continue;
        }
        if (bare[i] === ']') {
          i += 1;
          return list;
        }
        throw new Error(`${name}: expected , or ] at offset ${String(i)}`);
      }
    }
    if (c === '{') {
      i += 1;
      /** @type {Record<string, any>} */
      const object = {};
      for (;;) {
        skip();
        if (bare[i] === '}') {
          i += 1;
          return object;
        }
        let key;
        if (bare[i] === "'" || bare[i] === '"') {
          key = parseString();
        } else {
          const match = /^[A-Za-z_$][\w$]*/.exec(bare.slice(i));
          if (match === null) {
            throw new Error(
              `${name}: expected an object key at offset ${String(i)}`,
            );
          }
          key = match[0];
          i += key.length;
        }
        skip();
        if (bare[i] !== ':') {
          throw new Error(
            `${name}: expected : after key ${JSON.stringify(key)} at offset ${String(i)}`,
          );
        }
        i += 1;
        object[key] = parseValue();
        skip();
        if (bare[i] === ',') {
          i += 1;
          continue;
        }
        if (bare[i] === '}') {
          i += 1;
          return object;
        }
        throw new Error(`${name}: expected , or } at offset ${String(i)}`);
      }
    }
    if (c === '-' || (c >= '0' && c <= '9')) {
      const match = /^-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?/.exec(
        bare.slice(i),
      );
      if (match === null) {
        throw new Error(`${name}: not a number at offset ${String(i)}`);
      }
      i += match[0].length;
      return Number(match[0]);
    }
    const keyword = /^(true|false|null|undefined)\b/.exec(bare.slice(i));
    if (keyword !== null) {
      i += keyword[0].length;
      if (keyword[1] === 'true') return true;
      if (keyword[1] === 'false') return false;
      if (keyword[1] === 'null') return null;
      return undefined;
    }
    throw new Error(
      `${name}: cannot parse a static literal at offset ${String(i)}`,
    );
  };
  const value = parseValue();
  return { value, end: i };
}

/**
 * The assignment `=` after a declaration: the first `=` that is not part of `=>`, `==`, `!=`, `>=`
 * or `<=`, so a generic arrow type in the declaration (`Record<string, () => Promise<...>>`) is
 * not mistaken for the assignment.
 * @param {string} code
 * @param {number} fromIndex
 * @returns {number}
 */
function assignmentEquals(code, fromIndex) {
  const pattern = /(?<![=!<>])=(?![=>])/g;
  pattern.lastIndex = fromIndex;
  const match = pattern.exec(code);
  return match === null ? -1 : match.index;
}

/**
 * Parse the literal that follows the `=` of a declaration found at `declarationIndex` in `code`.
 * @param {string} bare
 * @param {string} code
 * @param {number} declarationIndex
 * @param {string} name
 * @returns {{ value: any, end: number }}
 */
function literalAfterEquals(bare, code, declarationIndex, name) {
  const equals = assignmentEquals(code, declarationIndex);
  if (equals < 0) {
    throw new Error(
      `${name}: the declaration carries no = at offset ${String(declarationIndex)}`,
    );
  }
  return parseLiteral(bare, skipSpace(bare, equals + 1), name);
}

// -------------------------------------------------------- readCapabilityService ----

/**
 * The capability service's observable behaviour, read from its committed text beside the spec that
 * records the four browser availability words.
 * @param {string} serviceText
 * @param {string} specText
 * @returns {Record<string, any>}
 */
export function readCapabilityService(serviceText, specText) {
  const service = requireSource(
    serviceText,
    'readCapabilityService(serviceText)',
  );
  const spec = requireSource(specText, 'readCapabilityService(specText)');
  const name = 'readCapabilityService(serviceText)';
  const { bare, code } = service;

  const functionMatch = /\bfunction\s+languageModel\s*\(\s*\)/.exec(code);
  if (functionMatch === null) {
    throw new Error(`${name}: no languageModel reader function in code`);
  }
  const globalMatch = /\bglobalThis\b[^\n;]*\bLanguageModel\b/.exec(bare);
  if (
    globalMatch === null ||
    !code.startsWith('globalThis', globalMatch.index)
  ) {
    throw new Error(
      `${name}: no globalThis.LanguageModel read in code - a quotation is a citation, not a read`,
    );
  }

  /**
   * @param {string} signalName
   * @param {string} declaration
   * @returns {Record<string, any>}
   */
  const readSignal = (signalName, declaration) => {
    const found = findDeclaration(
      code,
      new RegExp(`\\breadonly\\s+${signalName}\\s*=\\s*signal\\b`),
      declaration,
      name,
    );
    const head = new RegExp(
      `^readonly\\s+${signalName}\\s*=\\s*signal\\s*<([^>]+)>\\s*\\(\\s*`,
    ).exec(bare.slice(found.index));
    if (head === null) {
      throw new Error(`${name}: ${declaration} is not a typed signal call`);
    }
    const literal = parseLiteral(bare, found.index + head[0].length, name);
    if (typeof literal.value !== 'string') {
      throw new Error(
        `${name}: ${declaration} carries no string initial value`,
      );
    }
    return {
      name: signalName,
      type: head[1],
      initial: literal.value,
      ...cite(serviceText, found.index),
    };
  };

  const status = readSignal('status', 'status signal');
  const availability = readSignal('availability', 'availability signal');

  /**
   * @param {RegExp} pattern
   * @param {string} label
   * @returns {{ index: number, match: RegExpExecArray }}
   */
  const oneAnswer = (pattern, label) => {
    const matches = [
      ...bare.matchAll(
        new RegExp(
          pattern.source,
          pattern.flags.includes('g') ? pattern.flags : `${pattern.flags}g`,
        ),
      ),
    ];
    const usable = matches.filter((entry) =>
      code.startsWith('availability.set', entry.index ?? 0),
    );
    if (usable.length !== 1) {
      throw new Error(
        `${name}: expected one ${label} answer in code, found ${String(usable.length)}`,
      );
    }
    return { index: usable[0].index ?? 0, match: usable[0] };
  };

  const noLanguageModel = oneAnswer(
    /availability\.set\(\s*'no LanguageModel'\s*\)/,
    'no LanguageModel',
  );
  const emptyUnknown = oneAnswer(
    /availability\.set\(\s*avail\s*\|\|\s*'unknown'\s*\)/,
    "'unknown' empty",
  );
  const availableMatches = [
    ...bare.matchAll(/\bif\s*\(\s*avail\s*===\s*'available'\s*\)/g),
  ].filter((entry) => code.startsWith('if', entry.index ?? 0));
  if (availableMatches.length !== 1) {
    throw new Error(
      `${name}: expected one 'available' branch in code, found ${String(availableMatches.length)}`,
    );
  }

  const availabilitySet = new Set(
    [...spec.bare.matchAll(/'([^']*)'/g)].map((entry) => entry[1]),
  );
  const availabilityWords = AVAILABILITY_WORDS.filter((word) =>
    availabilitySet.has(word),
  );
  if (availabilityWords.length !== AVAILABILITY_WORDS.length) {
    const missing = AVAILABILITY_WORDS.filter(
      (word) => !availabilitySet.has(word),
    );
    throw new Error(
      `readCapabilityService(specText): the spec states no availability word for ${missing.join(', ')}`,
    );
  }

  /**
   * @param {RegExp} pattern
   * @param {string} label
   * @returns {{ line: number, lineText: string }}
   */
  const sessionCite = (pattern, label) => {
    const matches = [
      ...code.matchAll(
        new RegExp(
          pattern.source,
          pattern.flags.includes('g') ? pattern.flags : `${pattern.flags}g`,
        ),
      ),
    ];
    if (matches.length !== 1) {
      throw new Error(
        `${name}: expected one session ${label} call in code, found ${String(matches.length)}`,
      );
    }
    return cite(serviceText, matches[0].index ?? 0);
  };

  return {
    function: {
      name: 'languageModel',
      ...cite(serviceText, functionMatch.index ?? 0),
    },
    globalRead: {
      global: 'globalThis',
      property: 'LanguageModel',
      ...cite(serviceText, globalMatch.index),
    },
    signals: { status, availability },
    answers: {
      noLanguageModel: {
        value: 'no LanguageModel',
        ...cite(serviceText, noLanguageModel.index),
      },
      emptyUnknown: {
        value: 'unknown',
        expression: "avail || 'unknown'",
        ...cite(serviceText, emptyUnknown.index),
      },
      available: {
        value: 'available',
        ...cite(serviceText, availableMatches[0].index ?? 0),
      },
    },
    availabilityWords,
    session: {
      create: sessionCite(/\blm\.create\(\)/, 'create'),
      prompt: sessionCite(/\bsession\.prompt\(/, 'prompt'),
      destroy: sessionCite(/\bsession\?\.destroy\(\)/, 'destroy'),
    },
  };
}

// ------------------------------------------------------------ readSurfaceWiring ----

/**
 * Slice the lines of one file between two 1-indexed line numbers, both ends included, each cited
 * with its own trimmed text.
 * @param {string} file
 * @param {string} text
 * @param {number} fromLine
 * @param {number} toLine
 * @returns {Array<{ file: string, line: number, lineText: string }>}
 */
function citeLines(file, text, fromLine, toLine) {
  const lines = text.split('\n');
  const cites = [];
  for (let line = fromLine; line <= toLine; line += 1) {
    cites.push({
      file,
      line,
      lineText: (lines[line - 1] ?? '').trim(),
    });
  }
  return cites;
}

/**
 * The line number of the first line at or before `fromLine` matching a pattern, or null.
 * @param {string[]} lines
 * @param {number} fromLine
 * @param {RegExp} pattern
 * @returns {number | null}
 */
function lineBefore(lines, fromLine, pattern) {
  for (let line = fromLine; line >= 1; line -= 1) {
    if (pattern.test(lines[line - 1] ?? '')) return line;
  }
  return null;
}

/**
 * The line number of the first line at or after `fromLine` matching a pattern, or null.
 * @param {string[]} lines
 * @param {number} fromLine
 * @param {RegExp} pattern
 * @returns {number | null}
 */
function lineAfter(lines, fromLine, pattern) {
  for (let line = fromLine; line <= lines.length; line += 1) {
    if (pattern.test(lines[line - 1] ?? '')) return line;
  }
  return null;
}

/**
 * Each of the seven surfaces' prompt call sites and absent-capability behaviour, read from the
 * component and service texts handed in.
 * @param {Record<string, string>} files texts keyed by repo-relative path
 * @returns {Array<Record<string, any>>}
 */
export function readSurfaceWiring(files) {
  if (files === null || typeof files !== 'object' || Array.isArray(files)) {
    throw new TypeError(
      'readSurfaceWiring(files): expected an object of handed texts keyed by path',
    );
  }
  const readyOnce =
    /\bif\s*\(\s*!this\.prompt\.ready\(\)\s*\)\s*await\s+this\.prompt\.checkAvailability\(\)\s*;/;
  const readyReturn = /\bif\s*\(\s*!this\.prompt\.ready\(\)\s*\)\s*return\s*;/;
  const promptCall =
    /\bthis\.prompt\.(?:explainFacts|explainVersion|explainWithFacts|explainChain|explainFactList|explain)\s*\(/g;

  return SURFACE_FILES.map((surface) => {
    const paths =
      surface.service === null
        ? [surface.component]
        : [surface.component, surface.service];
    /** @type {Record<string, { code: string, bare: string }>} */
    const scans = {};
    for (const rel of paths) {
      scans[rel] = requireSource(
        files[rel],
        `readSurfaceWiring(${surface.id}: ${rel})`,
      );
    }

    /** @type {Array<{ file: string, line: number, lineText: string }>} */
    const callSites = [];
    for (const rel of paths) {
      const text = files[rel];
      const { code } = scans[rel];
      for (const match of code.matchAll(
        new RegExp(
          promptCall.source,
          promptCall.flags.includes('g')
            ? promptCall.flags
            : `${promptCall.flags}g`,
        ),
      )) {
        callSites.push({ file: rel, ...cite(text, match.index ?? 0) });
      }
    }
    if (callSites.length === 0) {
      throw new Error(
        `readSurfaceWiring(${surface.id}): no this.prompt explain call site in ${paths.join(', ')}`,
      );
    }

    const componentRel = surface.component;
    const componentText = files[componentRel];
    const component = scans[componentRel];
    const componentLines = componentText.split('\n');

    /** @type {Record<string, any>} */
    let absent = null;

    if (component.bare.includes('Prompt API: {{ prompt.availability() }}')) {
      const promptIndex = component.bare.indexOf(
        'Prompt API: {{ prompt.availability() }}',
      );
      const promptLine = lineNumberAt(componentText, promptIndex);
      const openLine =
        lineBefore(
          componentLines,
          promptLine,
          /data-testid="availability-reason"/,
        ) ?? promptLine;
      const ifLine =
        lineBefore(
          componentLines,
          openLine,
          /@if\s*\(\s*!prompt\.ready\(\)\s*\)\s*\{/,
        ) ?? openLine;
      const closeLine =
        lineAfter(componentLines, promptLine, /<\/p>\s*$/) ?? promptLine;
      absent = {
        kind: 'raw-availability-word',
        behaviour:
          'renders Prompt API: {{ prompt.availability() }} under data-testid="availability-reason": the browser raw answer word, with no statement of what is missing and no remedy',
        cites: citeLines(componentRel, componentText, ifLine, closeLine),
      };
    } else if (component.bare.includes('unavailable: signal graph destroyed')) {
      const renderLine = lineNumberAt(
        componentText,
        component.bare.indexOf('unavailable: signal graph destroyed'),
      );
      const branchLine =
        lineBefore(
          componentLines,
          renderLine,
          /@else\s+if\s*\(\s*svc\.unavailable\(\)\s*\)/,
        ) ?? renderLine;
      const closeLine =
        lineAfter(componentLines, renderLine, /<\/p>\s*$/) ?? renderLine;
      const serviceRel = surface.service;
      if (serviceRel === null) {
        throw new Error(
          `readSurfaceWiring(${surface.id}): unavailable signal rendered with no service text handed in`,
        );
      }
      const serviceText = files[serviceRel];
      const serviceLines = serviceText.split('\n');
      const setIndex = scans[serviceRel].code.indexOf(
        'this.unavailable.set(true)',
      );
      if (setIndex < 0) {
        throw new Error(
          `readSurfaceWiring(${surface.id}): ${serviceRel} never sets unavailable true in code`,
        );
      }
      const setLine = lineNumberAt(serviceText, setIndex);
      const guardLine =
        lineBefore(
          serviceLines,
          setLine,
          /\bif\s*\(\s*!this\.prompt\.ready\(\)\s*\)\s*await\s+this\.prompt\.checkAvailability\(\)\s*;/,
        ) ?? setLine;
      const blockEnd =
        lineAfter(serviceLines, setLine, /^\s*\}\s*$/) ?? setLine;
      absent = {
        kind: 'unavailable-signal-graph-destroyed',
        behaviour:
          'the service sets unavailable true on a prompt absence and the component renders unavailable: signal graph destroyed under data-testid="unavailable" - a cause that is not the cause',
        cites: [
          ...citeLines(componentRel, componentText, branchLine, closeLine),
          ...citeLines(serviceRel, serviceText, guardLine, blockEnd),
        ],
      };
    } else if (
      component.code.includes('this.requestNotice.set(NO_LANGUAGE_MODEL)')
    ) {
      const setMatch = /this\.requestNotice\.set\(NO_LANGUAGE_MODEL\)/.exec(
        component.code,
      );
      const setLine = lineNumberAt(componentText, setMatch?.index ?? 0);
      const blockStart =
        lineBefore(
          componentLines,
          setLine,
          /\bif\s*\(\s*!this\.prompt\.ready\(\)\s*\)\s*\{/,
        ) ?? setLine;
      const checkLine =
        lineBefore(
          componentLines,
          blockStart - 1,
          /\bif\s*\(\s*!this\.prompt\.ready\(\)\s*\)\s*await\s+this\.prompt\.checkAvailability\(\)\s*;/,
        ) ?? blockStart;
      const blockEnd =
        lineAfter(componentLines, setLine, /^\s*\}\s*$/) ?? setLine;
      absent = {
        kind: 'no-language-model',
        behaviour:
          'sets the notice to the closed word no-language-model and returns, with no remedy; the word stays verbatim and the pure view enumerates it',
        cites: citeLines(componentRel, componentText, checkLine, blockEnd),
      };
    } else if (readyReturn.test(component.code)) {
      const returnMatch = readyReturn.exec(component.code);
      const returnLine = lineNumberAt(componentText, returnMatch?.index ?? 0);
      const guardMatch = readyOnce.exec(component.code);
      if (guardMatch === null) {
        throw new Error(
          `readSurfaceWiring(${surface.id}): a silent return without a checkAvailability guard`,
        );
      }
      const guardLine = lineNumberAt(componentText, guardMatch.index ?? 0);
      absent = {
        kind: 'silent-return',
        behaviour:
          'checks availability and then returns silently: the button stays enabled, no status line is rendered and neither what is missing nor how to enable it is stated',
        cites: citeLines(componentRel, componentText, guardLine, returnLine),
      };
    }

    if (absent === null) {
      throw new Error(
        `readSurfaceWiring(${surface.id}): no recognised absent-capability behaviour in ${componentRel} - a quotation in a string literal or a comment is a citation, not an implementation`,
      );
    }

    return {
      id: surface.id,
      files: paths,
      callSites,
      absent,
    };
  });
}

// ------------------------------------------------------------------ readGuide ----

/**
 * The guide data file's three declarations, parsed as static literals.
 * @param {string} text
 * @returns {Record<string, any>}
 */
export function readGuide(text) {
  const { bare, code } = requireSource(text, 'readGuide(text)');
  const name = 'readGuide(text)';

  const statesDecl = findDeclaration(
    code,
    /\bexport\s+const\s+GUIDE_STATES\b\s*=/,
    'GUIDE_STATES',
    name,
  );
  const states = literalAfterEquals(bare, code, statesDecl.index, name);
  if (!Array.isArray(states.value)) {
    throw new Error(`${name}: GUIDE_STATES is not an array literal`);
  }
  const guideDecl = findDeclaration(
    code,
    /\bexport\s+const\s+PROMPT_CAPABILITY_GUIDE\b\s*=/,
    'PROMPT_CAPABILITY_GUIDE',
    name,
  );
  const guide = literalAfterEquals(bare, code, guideDecl.index, name);
  if (
    guide.value === null ||
    typeof guide.value !== 'object' ||
    Array.isArray(guide.value)
  ) {
    throw new Error(
      `${name}: PROMPT_CAPABILITY_GUIDE is not an object literal`,
    );
  }
  const sourcesDecl = findDeclaration(
    code,
    /\bexport\s+const\s+GUIDE_SOURCES\b\s*=/,
    'GUIDE_SOURCES',
    name,
  );
  const sources = literalAfterEquals(bare, code, sourcesDecl.index, name);
  if (
    sources.value === null ||
    (typeof sources.value !== 'object' && !Array.isArray(sources.value))
  ) {
    throw new Error(`${name}: GUIDE_SOURCES is not an object or array literal`);
  }

  return {
    guideStates: states.value,
    guide: guide.value,
    sources: sources.value,
    declarations: {
      GUIDE_STATES: cite(text, statesDecl.index),
      PROMPT_CAPABILITY_GUIDE: cite(text, guideDecl.index),
      GUIDE_SOURCES: cite(text, sourcesDecl.index),
    },
  };
}

// ----------------------------------------------------------- readGuidanceRender ----

/**
 * The guidance rendering component's selector, class name, state input and rendered test ids.
 * @param {string} text
 * @returns {Record<string, any>}
 */
export function readGuidanceRender(text) {
  const { bare, code } = requireSource(text, 'readGuidanceRender(text)');
  const name = 'readGuidanceRender(text)';

  const selectorSeen = [...code.matchAll(/\bselector\s*:/g)];
  if (selectorSeen.length === 0) {
    throw new Error(
      `${name}: no selector declaration in code - a quotation inside a string literal or a comment is a citation, not a declaration`,
    );
  }
  if (selectorSeen.length > 1) {
    throw new Error(
      `${name}: ${String(selectorSeen.length)} selector declarations in code where one is expected`,
    );
  }
  const selectorColon =
    (selectorSeen[0].index ?? 0) + selectorSeen[0][0].length - 1;
  const selectorStart = skipSpace(bare, selectorColon + 1);
  const selectorLiteral = parseLiteral(
    bare,
    skipSpace(bare, selectorStart),
    name,
  );
  if (typeof selectorLiteral.value !== 'string') {
    throw new Error(`${name}: the selector is not a string literal`);
  }

  const classMatch = /\bexport\s+class\s+([A-Za-z_$][\w$]*)/.exec(code);
  if (classMatch === null) {
    throw new Error(`${name}: no exported class in code`);
  }
  const classIndex = classMatch.index ?? 0;

  const inputMatch =
    /\b(?:readonly\s+|public\s+|protected\s+)?state\s*(?::\s*PromptCapabilityState\b|=\s*input\b)/.exec(
      code,
    );
  if (inputMatch === null) {
    throw new Error(
      `${name}: no state input declaration in code - the component must declare one state input of PromptCapabilityState`,
    );
  }

  /** @type {Map<string, { id: string, line: number, lineText: string }>} */
  const testIds = new Map();
  for (const match of bare.matchAll(/data-testid=(?:"([^"]+)"|'([^']+)')/g)) {
    const id = match[1] ?? match[2] ?? '';
    if (id === '' || testIds.has(id)) continue;
    const index = match.index ?? 0;
    testIds.set(id, {
      id,
      line: lineNumberAt(text, index),
      lineText: lineTextAt(text, index),
    });
  }
  if (testIds.size === 0) {
    throw new Error(
      `${name}: no data-testid attribute in the handed text - the rendered test ids are the search space and it is empty`,
    );
  }

  return {
    selector: {
      value: selectorLiteral.value,
      ...cite(text, selectorSeen[0].index ?? 0),
    },
    className: {
      name: classMatch[1],
      ...cite(text, classIndex),
    },
    input: {
      name: 'state',
      ...cite(text, inputMatch.index ?? 0),
    },
    testIds: [...testIds.values()],
  };
}

// ------------------------------------------------------------ readPanelCounts ----

/**
 * The panel counts, re-read from the route table, the loader map, the copy digest, the M048 copy
 * record and the M061 counts block handed in.
 * @param {{ routes: string, loaders: string, digest: string, copyRecord: string, m061: string }} texts
 * @returns {Record<string, any>}
 */
export function readPanelCounts(texts) {
  if (texts === null || typeof texts !== 'object' || Array.isArray(texts)) {
    throw new TypeError(
      'readPanelCounts(texts): expected an object carrying routes, loaders, digest, copyRecord and m061 texts',
    );
  }
  const name = 'readPanelCounts(texts)';
  const routes = requireSource(texts.routes, `${name}.routes`);
  const loaders = requireSource(texts.loaders, `${name}.loaders`);

  const surfacesDecl = findDeclaration(
    routes.code,
    /\bconst\s+PANEL_SURFACES\b\s*=\s*\[/,
    'PANEL_SURFACES',
    `${name}.routes`,
  );
  const surfacesOpen = surfacesDecl.index + surfacesDecl.text.length - 1;
  const surfacesClose = matchingBracket(routes.code, surfacesOpen);
  /** @type {string[]} */
  const panelSurfaceNames = [];
  let cursor = surfacesOpen + 1;
  while (cursor < surfacesClose) {
    while (cursor < surfacesClose && /[\s,]/.test(routes.bare[cursor] ?? ' ')) {
      cursor += 1;
    }
    if (cursor >= surfacesClose) break;
    const quote = routes.bare[cursor];
    if (quote !== "'" && quote !== '"' && quote !== '`') {
      throw new Error(
        `${name}.routes: PANEL_SURFACES carries a non-literal entry at offset ${String(cursor)}`,
      );
    }
    const literal = parseLiteral(routes.bare, cursor, `${name}.routes`);
    panelSurfaceNames.push(String(literal.value));
    cursor = literal.end;
  }

  /** @type {string[]} */
  const writtenRoutes = [];
  for (const match of routes.code.matchAll(/\bpath\s*:/g)) {
    const colon = (match.index ?? 0) + match[0].length - 1;
    const valueStart = skipSpace(routes.bare, colon + 1);
    const quote = routes.bare[valueStart];
    if (quote === "'" || quote === '"') {
      const literal = parseLiteral(routes.bare, valueStart, `${name}.routes`);
      writtenRoutes.push(String(literal.value));
    }
  }

  const loadersDecl = findDeclaration(
    loaders.code,
    /\bconst\s+LOADERS\b/,
    'LOADERS',
    `${name}.loaders`,
  );
  const loadersEquals = assignmentEquals(loaders.code, loadersDecl.index);
  if (loadersEquals < 0) {
    throw new Error(`${name}.loaders: LOADERS carries no assignment`);
  }
  const loadersOpen = skipSpace(loaders.code, loadersEquals + 1);
  if (loaders.code[loadersOpen] !== '{') {
    throw new Error(`${name}.loaders: LOADERS is not an object literal`);
  }
  const loadersClose = matchingBracket(loaders.code, loadersOpen);
  /** @type {string[]} */
  const loaderKeyNames = [];
  cursor = loadersOpen + 1;
  while (cursor < loadersClose) {
    while (cursor < loadersClose && /[\s,]/.test(loaders.bare[cursor] ?? ' ')) {
      cursor += 1;
    }
    if (cursor >= loadersClose) break;
    let key;
    if (loaders.bare[cursor] === "'" || loaders.bare[cursor] === '"') {
      const literal = parseLiteral(loaders.bare, cursor, `${name}.loaders`);
      key = String(literal.value);
      cursor = literal.end;
    } else {
      const keyMatch = /^[A-Za-z_$][\w$]*/.exec(loaders.bare.slice(cursor));
      if (keyMatch === null) {
        throw new Error(
          `${name}.loaders: expected a LOADERS key at offset ${String(cursor)}`,
        );
      }
      key = keyMatch[0];
      cursor += key.length;
    }
    cursor = skipSpace(loaders.bare, cursor);
    if (loaders.bare[cursor] !== ':') {
      throw new Error(
        `${name}.loaders: expected : after LOADERS key ${JSON.stringify(key)}`,
      );
    }
    cursor += 1;
    let paren = 0;
    let brace = 0;
    let bracket = 0;
    while (cursor < loadersClose) {
      const ch = loaders.code[cursor];
      if (ch === '(') paren += 1;
      else if (ch === ')') paren -= 1;
      else if (ch === '{') brace += 1;
      else if (ch === '}') brace -= 1;
      else if (ch === '[') bracket += 1;
      else if (ch === ']') bracket -= 1;
      else if (ch === ',' && paren === 0 && brace === 0 && bracket === 0) {
        break;
      }
      cursor += 1;
    }
    loaderKeyNames.push(key);
    if (loaders.code[cursor] === ',') cursor += 1;
  }

  const digest = requireJson(texts.digest, `${name}.digest`);
  if (!Array.isArray(digest?.entries)) {
    throw new Error(`${name}.digest: the copy digest carries no entries list`);
  }
  const copyRecord = requireJson(texts.copyRecord, `${name}.copyRecord`);
  if (!Array.isArray(copyRecord?.surfaces)) {
    throw new Error(
      `${name}.copyRecord: the copy record carries no surfaces list`,
    );
  }
  const copyCounts = copyRecord?.counts;
  if (
    copyCounts === null ||
    typeof copyCounts !== 'object' ||
    typeof copyCounts.declaredSentences !== 'number' ||
    typeof copyCounts.inlineSentences !== 'number'
  ) {
    throw new Error(
      `${name}.copyRecord: the copy record carries no declaredSentences and inlineSentences counts`,
    );
  }
  const m061 = requireJson(texts.m061, `${name}.m061`);
  const m061Counts = m061?.counts;
  const m061Names = [
    'panelSurfaces',
    'loaderKeys',
    'orderedPaths',
    'digestRows',
    'copyRecordSurfaces',
    'copyRecordSentencesCompared',
  ];
  if (m061Counts === null || typeof m061Counts !== 'object') {
    throw new Error(`${name}.m061: the M061 record carries no counts block`);
  }
  /** @type {Record<string, number>} */
  const m061Reading = {};
  for (const key of m061Names) {
    if (typeof m061Counts[key] !== 'number') {
      throw new Error(
        `${name}.m061: counts.${key} is not a number (reads ${JSON.stringify(m061Counts[key])})`,
      );
    }
    m061Reading[key] = m061Counts[key];
  }

  return {
    panelSurfaces: panelSurfaceNames.length,
    panelSurfaceNames,
    writtenRouteLiterals: writtenRoutes.length,
    writtenRoutes,
    loaderKeys: loaderKeyNames.length,
    loaderKeyNames,
    orderedPaths: panelSurfaceNames.length + writtenRoutes.length,
    digestRows: digest.entries.length,
    copyRecordSurfaces: copyRecord.surfaces.length,
    copyRecordSentencesCompared:
      copyCounts.declaredSentences + copyCounts.inlineSentences,
    m061Counts: m061Reading,
  };
}

// ------------------------------------------------------------- readBudgetPins ----

/**
 * The budget constants parsed from the budget suite's own text.
 * @param {string} text
 * @returns {Record<string, any>}
 */
export function readBudgetPins(text) {
  const { bare, code } = requireSource(text, 'readBudgetPins(text)');
  const name = 'readBudgetPins(text)';

  const expectedDecl = findDeclaration(
    code,
    /\bexport\s+const\s+EXPECTED_INITIAL_BUDGET\b\s*=\s*\{/,
    'EXPECTED_INITIAL_BUDGET',
    name,
  );
  const expectedOpen = expectedDecl.index + expectedDecl.text.length - 1;
  const expectedValue = parseLiteral(bare, expectedOpen, name).value;
  if (
    expectedValue === null ||
    typeof expectedValue !== 'object' ||
    typeof expectedValue.maximumWarning !== 'string' ||
    typeof expectedValue.maximumError !== 'string'
  ) {
    throw new Error(
      `${name}: EXPECTED_INITIAL_BUDGET declares no maximumWarning and maximumError strings`,
    );
  }

  const baselineDecl = findDeclaration(
    code,
    /\bexport\s+const\s+PRE_MILESTONE_INITIAL_KB\b\s*=/,
    'PRE_MILESTONE_INITIAL_KB',
    name,
  );
  const baselineLiteral = literalAfterEquals(
    bare,
    code,
    baselineDecl.index,
    name,
  );
  if (typeof baselineLiteral.value !== 'number') {
    throw new Error(
      `${name}: PRE_MILESTONE_INITIAL_KB is not a number literal`,
    );
  }

  const moveDecl = findDeclaration(
    code,
    /\bexport\s+const\s+MILESTONE_BUDGET_MOVE\b\s*=\s*\{/,
    'MILESTONE_BUDGET_MOVE',
    name,
  );
  const moveOpen = moveDecl.index + moveDecl.text.length - 1;
  const moveValue = parseLiteral(bare, moveOpen, name).value;
  if (
    moveValue === null ||
    typeof moveValue !== 'object' ||
    typeof moveValue.milestone !== 'string' ||
    typeof moveValue.costKb !== 'number'
  ) {
    throw new Error(
      `${name}: MILESTONE_BUDGET_MOVE declares no milestone string and costKb number`,
    );
  }

  const ceilingDecl = findDeclaration(
    code,
    /\bexport\s+const\s+MILESTONE_INITIAL_KB\b\s*=/,
    'MILESTONE_INITIAL_KB',
    name,
  );

  const preMilestoneInitialKb = baselineLiteral.value;
  const costKb = moveValue.costKb;
  const ceilingKb = Math.round((preMilestoneInitialKb + costKb) * 100) / 100;

  return {
    expectedInitialBudget: {
      maximumWarning: expectedValue.maximumWarning,
      maximumError: expectedValue.maximumError,
    },
    preMilestoneInitialKb,
    milestoneBudgetMove: {
      milestone: moveValue.milestone,
      costKb,
      ceilingKb,
    },
    declarations: {
      EXPECTED_INITIAL_BUDGET: cite(text, expectedDecl.index),
      PRE_MILESTONE_INITIAL_KB: cite(text, baselineDecl.index),
      MILESTONE_BUDGET_MOVE: cite(text, moveDecl.index),
      MILESTONE_INITIAL_KB: cite(text, ceilingDecl.index),
    },
  };
}
