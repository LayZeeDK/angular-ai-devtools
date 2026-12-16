// M080 T001 — the one pure text-reading module every later showcase-stories suite imports.
//
// Every reader here is synchronous, takes only the texts it is handed, reads no file of its own and
// writes nothing into its inputs. It answers deep-equal on a second call over the same texts, and it
// refuses an empty or comment-only search space by name rather than passing over nothing.
//
// Declarations are located in a masked copy of the text in which comments and the whole of every
// string, template and regular-expression literal are blanked to spaces while every offset is
// preserved (`maskStringLiterals`). A later suite that quotes a declaration inside a string literal
// or a comment is then a citation rather than a second copy: the declaration is found once, in code,
// and its quoted values are read back from the comment-blanked text at the offset the code scan
// named.
//
// The eight readers this milestone shares:
//
//   maskStringLiterals(text)                 the text with comments and literal contents blanked,
//                                            offset for offset
//   readStorybookConfig(main, preview)       the one story glob list, whether the configuration
//                                            declares a framework or any addon, and every stylesheet
//                                            the pair names
//   readDsInventory(declarationText)         DS_COMPONENTS: one row of component, selector, source
//                                            and story per declaration
//   readStory(storyText)                     one story file: its one relative import and named
//                                            binding, its story path, its meta args and its variants
//   readTestChain(packageJson, project, corpus) the `test` script's stages and globs, the panel test
//                                            target's include and exclude, the held-out corpus glob
//                                            and any stage naming a Storybook test runner
//   readPanelPins(texts)                     the panel counts: PANEL_SURFACES names, written route
//                                            literals, LOADERS keys, ordered paths, digest rows, the
//                                            copy record's surfaces and sentences, the M061 counts
//                                            block and the four budget constants
//   readSurfaceSpec(specText, routesText)    the six explainer surfaces of the recorded answer
//                                            suite: surface name, component class, selector, source
//                                            path, the route its class stands at and the recorded
//                                            fact its own drive uses
//   readRecordedFacts(specText, demoText)    the recorded facts the six surfaces are driven with —
//                                            the answer, the cycle, the DI path, the captured error,
//                                            the interop graph and the stale-view finding — beside
//                                            the FACTS keys of panel-demo.ts and which of the six
//                                            they name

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

/** @param {unknown} value @param {string} name @returns {string} */
function requireText(value, name) {
  if (typeof value !== 'string') {
    throw new TypeError(
      `${name}: expected the text to read as a string, got ${typeof value}`,
    );
  }
  return value;
}

/**
 * The masked readings of one handed text, refusing an empty or comment-only search space by name.
 * @param {unknown} value
 * @param {string} name
 * @returns {{ code: string, bare: string }}
 */
function requireSource(value, name) {
  const text = requireText(value, name);
  const scanned = scan(text);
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
 * The assignment `=` after a declaration: the first `=` that is not part of `=>`, `==`, `!=`, `>=`
 * or `<=`, so a generic arrow type in a declaration is not mistaken for the assignment.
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
 * The top-level comma-separated spans between two offsets. Literal contents are blanked in `code`,
 * so a comma inside a string or a template is not a separator.
 * @param {string} code
 * @param {number} start
 * @param {number} end
 * @returns {Array<{ start: number, end: number }>}
 */
function splitMembers(code, start, end) {
  /** @type {Array<{ start: number, end: number }>} */
  const spans = [];
  let depth = 0;
  let current = start;
  for (let i = start; i < end; i += 1) {
    const ch = code[i];
    if (ch === '(' || ch === '[' || ch === '{') depth += 1;
    else if (ch === ')' || ch === ']' || ch === '}') depth -= 1;
    else if (ch === ',' && depth === 0) {
      spans.push({ start: current, end: i });
      current = i + 1;
    }
  }
  spans.push({ start: current, end });
  return spans;
}

/**
 * A span narrowed to its first and last non-blank character of the comment-blanked reading, or null
 * when it carries nothing but blanked comments and whitespace. Literal contents stay readable here,
 * so a member whose whole value is a string literal keeps the span of that literal.
 * @param {string} bare
 * @param {number} start
 * @param {number} end
 * @returns {{ start: number, end: number } | null}
 */
function trimSpan(bare, start, end) {
  let from = start;
  let to = end;
  while (from < to && /\s/.test(bare[from])) from += 1;
  while (to > from && /\s/.test(bare[to - 1])) to -= 1;
  if (from >= to) return null;
  return { start: from, end: to };
}

/**
 * One member value as either its static literal value or its own source text.
 * @param {{ code: string, bare: string }} scanned
 * @param {{ start: number, end: number }} span
 * @param {string} name
 * @returns {{ kind: string, value: any, raw: string }}
 */
function readValue(scanned, span, name) {
  const { code, bare } = scanned;
  const raw = bare.slice(span.start, span.end).trim();
  const first = bare[span.start];
  const staticLead =
    first === "'" ||
    first === '"' ||
    first === '`' ||
    first === '[' ||
    first === '{' ||
    first === '-' ||
    (first >= '0' && first <= '9') ||
    /^(?:true|false|null|undefined)$/.test(bare.slice(span.start, span.end));
  if (staticLead) {
    try {
      const literal = parseLiteral(bare, span.start, name);
      if (skipSpace(code, literal.end) >= span.end) {
        return { kind: 'literal', value: literal.value, raw };
      }
    } catch {
      // not a static literal: answered as its own source text below
    }
  }
  return { kind: 'raw', value: raw, raw };
}

/**
 * The top-level members of one object or array literal opened at `openIndex`, each read as either
 * its static literal value or its own source text where it is not a static literal. Members are
 * located in `code` and their values are read from `bare` at the same offsets.
 * @param {{ code: string, bare: string }} scanned
 * @param {number} openIndex
 * @param {string} name
 * @returns {Array<{ key: string | null, kind: string, value: any, raw: string, index: number }>}
 */
function readMembers(scanned, openIndex, name) {
  const { code, bare } = scanned;
  const close = matchingBracket(code, openIndex);
  const isArray = code[openIndex] === '[';
  /** @type {Array<{ key: string | null, kind: string, value: any, raw: string, index: number }>} */
  const members = [];
  for (const part of splitMembers(code, openIndex + 1, close)) {
    const span = trimSpan(bare, part.start, part.end);
    if (span === null) continue;
    if (isArray) {
      members.push({
        key: null,
        ...readValue(scanned, span, name),
        index: span.start,
      });
      continue;
    }
    const start = span.start;
    const first = bare[start];
    let key = '';
    let keyEnd = start;
    if (first === "'" || first === '"' || first === '`') {
      const literal = parseLiteral(bare, start, name);
      key = String(literal.value);
      keyEnd = literal.end;
    } else {
      const match = /^[A-Za-z_$][\w$]*/.exec(code.slice(start, span.end));
      if (match === null) {
        throw new Error(
          `${name}: expected an object key at offset ${String(start)}`,
        );
      }
      key = match[0];
      keyEnd = start + key.length;
    }
    const afterKey = skipSpace(code, keyEnd);
    if (code[afterKey] !== ':') {
      members.push({ key, kind: 'raw', value: key, raw: key, index: start });
      continue;
    }
    const valueStart = skipSpace(bare, afterKey + 1);
    const valueSpan = trimSpan(bare, valueStart, span.end);
    if (valueSpan === null) {
      throw new Error(
        `${name}: the member ${JSON.stringify(key)} at offset ${String(start)} carries no value`,
      );
    }
    members.push({
      key,
      ...readValue(scanned, valueSpan, name),
      index: start,
    });
  }
  return members;
}

/**
 * The object literal opened at `openIndex`, as its own entries keyed by name: each value is the
 * static literal value where the member carries one and the member's own source text otherwise.
 * @param {{ code: string, bare: string }} scanned
 * @param {number} openIndex
 * @param {string} name
 * @returns {Record<string, any>}
 */
function objectAt(scanned, openIndex, name) {
  /** @type {Record<string, any>} */
  const answer = {};
  for (const member of readMembers(scanned, openIndex, name)) {
    if (member.key !== null) answer[member.key] = member.value;
  }
  return answer;
}

/**
 * The object literal one array member stands for: its own brace found from the member's first code
 * character.
 * @param {{ code: string, bare: string }} scanned
 * @param {{ index: number, raw: string }} member
 * @param {string} name
 * @returns {Record<string, any> | null}
 */
function memberObject(scanned, member, name) {
  if (scanned.code[member.index] !== '{') return null;
  return objectAt(scanned, member.index, name);
}

/**
 * The index of the first string literal that opens at or after `from` in `bare`.
 * @param {string} bare
 * @param {number} from
 * @returns {number}
 */
function nextQuote(bare, from) {
  for (let i = from; i < bare.length; i += 1) {
    const ch = bare[i];
    if (ch === "'" || ch === '"' || ch === '`') return i;
  }
  return -1;
}

/**
 * Every string literal's exact inner characters in a comment-blanked reading, in file order.
 * @param {string} bare
 * @returns {string[]}
 */
function stringLiteralsOf(bare) {
  /** @type {string[]} */
  const values = [];
  let i = 0;
  while (i < bare.length) {
    const ch = bare[i];
    if (ch === "'" || ch === '"' || ch === '`') {
      try {
        const literal = parseLiteral(bare, i, 'stringLiteralsOf');
        values.push(String(literal.value));
        i = literal.end;
        continue;
      } catch {
        i += 1;
        continue;
      }
    }
    i += 1;
  }
  return values;
}

/**
 * One function declaration's body in code: the span from the `function` keyword to the brace that
 * closes the body, a `{ ... }` return type annotation stepped over, or null where no such function
 * is declared.
 * @param {string} code
 * @param {string} functionName
 * @returns {{ start: number, end: number, open: number } | null}
 */
function functionSpan(code, functionName) {
  const pattern = new RegExp(`\\bfunction\\s+${functionName}\\s*\\(`);
  const match = pattern.exec(code);
  if (match === null) return null;
  const parenOpen = match.index + match[0].length - 1;
  const parenClose = matchingBracket(code, parenOpen);
  let cursor = parenClose + 1;
  for (;;) {
    while (cursor < code.length && code[cursor] !== '{') {
      if (code[cursor] === ';') return null;
      cursor += 1;
    }
    if (cursor >= code.length) return null;
    const close = matchingBracket(code, cursor);
    const after = skipSpace(code, close + 1);
    if (code[after] === '{') {
      cursor = after;
      continue;
    }
    return { start: match.index, end: close, open: cursor };
  }
}

// --------------------------------------------------------- maskStringLiterals ----

/**
 * `maskStringLiterals(text)` -> the same text with every comment and the whole of every string,
 * template and regular-expression literal blanked to spaces, newlines kept, so every offset is the
 * one the handed text carries. A declaration quoted inside a comment or a string literal is blanked
 * here, which is what makes it a citation rather than a second copy.
 *
 * @param {string} text
 * @returns {string}
 */
export function maskStringLiterals(text) {
  const handed = requireText(text, 'maskStringLiterals(text)');
  return scan(handed).code;
}

// -------------------------------------------------------- readStorybookConfig ----

/**
 * `readStorybookConfig(mainText, previewText)` -> `{ stories, framework, addons, stylesheets }`:
 * the string values of the one `stories` list the configuration's default export declares (in
 * declaration order, empty where it declares none), whether that default export declares a
 * `framework` key and whether it declares an `addons` key, and every stylesheet path the pair
 * names, as the pair spells them.
 *
 * @param {string} mainText
 * @param {string} previewText
 * @returns {{ stories: string[], framework: boolean, addons: boolean, stylesheets: string[] }}
 */
export function readStorybookConfig(mainText, previewText) {
  const name = 'readStorybookConfig';
  const main = requireSource(mainText, `${name}(mainText)`);
  const preview = requireSource(previewText, `${name}(previewText)`);

  const defaultMatch = /\bexport\s+default\s*(?=\{)/.exec(main.code);
  if (defaultMatch === null) {
    throw new Error(
      `${name}(mainText): no default export object in code - a quotation inside a string literal or a comment is a citation, not a declaration`,
    );
  }
  const open = skipSpace(
    main.code,
    defaultMatch.index + defaultMatch[0].length,
  );
  /** @type {string[]} */
  const stories = [];
  let framework = false;
  let addons = false;
  for (const member of readMembers(main, open, `${name}(mainText)`)) {
    if (member.key === 'stories') {
      if (Array.isArray(member.value)) {
        for (const entry of member.value) {
          if (typeof entry === 'string') stories.push(entry);
        }
      } else if (typeof member.value === 'string') {
        stories.push(member.value);
      }
    } else if (member.key === 'framework') {
      framework = true;
    } else if (member.key === 'addons') {
      addons = true;
    }
  }

  /** @type {string[]} */
  const stylesheets = [];
  for (const scanned of [main, preview]) {
    for (const value of stringLiteralsOf(scanned.bare)) {
      if (/\.css$/i.test(value)) stylesheets.push(value);
    }
  }

  return { stories, framework, addons, stylesheets };
}

// ------------------------------------------------------------ readDsInventory ----

/** The four fields every DS_COMPONENTS row carries, in the order the inventory spells them. */
const DS_FIELDS = ['component', 'selector', 'source', 'story'];

/**
 * `readDsInventory(declarationText)` -> `{ rows }`: one row per `DS_COMPONENTS` entry in the
 * declaration's own order, each `{ component, selector, source, story }` verbatim as the
 * declaration carries it. An empty or rowless declaration is refused naming the emptiness.
 *
 * @param {string} declarationText
 * @returns {{ rows: Array<{ component: string, selector: string, source: string, story: string }> }}
 */
export function readDsInventory(declarationText) {
  const name = 'readDsInventory(declarationText)';
  const scanned = requireSource(declarationText, name);
  const declaration = findDeclaration(
    scanned.code,
    /\bconst\s+DS_COMPONENTS\b\s*(?::[^=;]*)?=\s*\[/,
    'DS_COMPONENTS',
    name,
  );
  const open = declaration.index + declaration.text.length - 1;
  const members = readMembers(scanned, open, name);
  if (members.length === 0) {
    throw new Error(
      'DS_COMPONENTS declares zero rows: the declaration carries no row, and an empty inventory is refused rather than walked',
    );
  }
  /** @type {Array<{ component: string, selector: string, source: string, story: string }>} */
  const rows = [];
  for (const member of members) {
    const entries = memberObject(scanned, member, name);
    if (entries === null) {
      throw new Error(
        `${name}: DS_COMPONENTS carries an entry at offset ${String(member.index)} that is not an object literal, so its row cannot be read`,
      );
    }
    /** @type {Record<string, string>} */
    const row = {};
    for (const field of DS_FIELDS) {
      const entry = entries[field];
      if (typeof entry !== 'string') {
        throw new Error(
          `${name}: DS_COMPONENTS row ${String(rows.length + 1)} carries no ${field} string (read ${JSON.stringify(entry)})`,
        );
      }
      row[field] = entry;
    }
    rows.push(
      /** @type {{ component: string, selector: string, source: string, story: string }} */ (
        row
      ),
    );
  }
  return { rows };
}

// ------------------------------------------------------------------ readStory ----

/**
 * `readStory(storyText)` -> `{ importSpecifier, importName, storyPath, args, variants }`.
 *
 * `importSpecifier` and `importName` are the story's one relative import and its one named binding;
 * `storyPath` is the story's own path where the file carries it (a `// story: <path>` comment or a
 * meta `storyPath` field), `null` where it does not; `args` is the default export's `args` object
 * verbatim with its keys in declaration order, `null` where the default export declares none; and
 * `variants` holds one `{ name, args }` row per named story export beside the default export, in the
 * file's own declaration order, where `args` is the args object that export declares itself verbatim
 * and `null` where it declares no own args. A file with no default export, no relative import or no
 * named story export is refused naming what is missing.
 *
 * @param {string} storyText
 * @returns {{ importSpecifier: string, importName: string, storyPath: string | null, args: Record<string, any> | null, variants: Array<{ name: string, args: Record<string, any> | null }> }}
 */
export function readStory(storyText) {
  const name = 'readStory(storyText)';
  const handed = requireText(storyText, name);
  const scanned = requireSource(handed, name);

  /** @type {Array<{ specifier: string, binding: string }>} */
  const relative = [];
  for (const match of scanned.code.matchAll(
    /^[ \t]*import\b([^;]*?)\bfrom\b/gm,
  )) {
    const clause = match[1] ?? '';
    const fromEnd = (match.index ?? 0) + match[0].length;
    const quoteAt = nextQuote(scanned.bare, fromEnd);
    if (quoteAt < 0) continue;
    const specifier = String(parseLiteral(scanned.bare, quoteAt, name).value);
    if (!specifier.startsWith('./') && !specifier.startsWith('../')) continue;
    const braces = /\{([\s\S]*)\}/.exec(clause);
    const bindings =
      braces === null
        ? []
        : (braces[1] ?? '')
            .split(',')
            .map((part) => part.trim())
            .filter((part) => part !== '');
    if (bindings.length !== 1) {
      throw new Error(
        `${name}: the story imports ${String(bindings.length)} named binding(s) from ${JSON.stringify(specifier)} (${bindings.join(', ')}); the contract is one named binding of the row's declaration`,
      );
    }
    const binding = (bindings[0] ?? '')
      .replace(/^type\s+/, '')
      .split(/\s+as\s+/)[0];
    relative.push({ specifier, binding: String(binding ?? '').trim() });
  }
  if (relative.length === 0) {
    throw new Error(
      `${name}: the story declares no relative import of its shipped component, so its row cannot be answered`,
    );
  }
  if (relative.length > 1) {
    throw new Error(
      `${name}: the story declares ${String(relative.length)} relative imports (${relative
        .map((entry) => entry.specifier)
        .join(
          ', ',
        )}); the contract is one relative import of the row's declaration`,
    );
  }
  const one = relative[0];
  if (one === undefined || one.binding === '') {
    throw new Error(
      `${name}: the story's one relative import (${String(one?.specifier)}) carries no named binding, so no exported name is read`,
    );
  }

  const defaultMatch = /\bexport\s+default\s*(?=\{)/.exec(scanned.code);
  if (defaultMatch === null) {
    throw new Error(
      `${name}: the story declares no default export object, so it carries no meta args object`,
    );
  }
  const metaOpen = skipSpace(
    scanned.code,
    defaultMatch.index + defaultMatch[0].length,
  );
  const meta = objectAt(scanned, metaOpen, name);
  const args =
    typeof meta.args === 'object' && meta.args !== null
      ? { ...meta.args }
      : null;

  /** @type {string | null} */
  let storyPath = null;
  const commentPath = /^\s*\/\/\s*story:\s*(\S+)\s*$/m.exec(handed);
  if (commentPath !== null) storyPath = commentPath[1] ?? null;
  if (storyPath === null && typeof meta.storyPath === 'string') {
    storyPath = meta.storyPath;
  }

  /** @type {Array<{ name: string, args: Record<string, any> | null }>} */
  const variants = [];
  for (const match of scanned.code.matchAll(
    /\bexport\s+(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*(?::[^=;]*)?=\s*(?=\{)/g,
  )) {
    const open = skipSpace(scanned.code, (match.index ?? 0) + match[0].length);
    const entries = objectAt(scanned, open, name);
    variants.push({
      name: match[1] ?? '',
      args:
        typeof entries.args === 'object' && entries.args !== null
          ? { ...entries.args }
          : null,
    });
  }
  if (variants.length === 0) {
    throw new Error(
      `${name}: the story declares zero variants: no named story export sits beside the default export, so a default-export-only story is refused rather than answered as one`,
    );
  }

  return {
    importSpecifier: one.specifier,
    importName: one.binding,
    storyPath,
    args,
    variants,
  };
}

// ---------------------------------------------------------------- readTestChain ----

/**
 * One script string split into its commands on `&&` and `;`, quotes respected.
 * @param {string} script
 * @returns {string[]}
 */
function splitCommands(script) {
  /** @type {string[]} */
  const commands = [];
  let quote = null;
  let start = 0;
  for (let index = 0; index < script.length; index += 1) {
    const character = script[index];
    if (quote !== null) {
      if (character === '\\') index += 1;
      else if (character === quote) quote = null;
      continue;
    }
    if (character === '"' || character === "'") {
      quote = character;
      continue;
    }
    const and = character === '&' && script[index + 1] === '&';
    if (character === ';' || and) {
      const command = script.slice(start, index).trim();
      if (command !== '') commands.push(command);
      if (and) index += 1;
      start = index + 1;
    }
  }
  const last = script.slice(start).trim();
  if (last !== '') commands.push(last);
  return commands;
}

/**
 * `readTestChain(packageJsonText, panelProjectText, corpusText)` -> `{ script, stages, globs,
 * storybookStages, panelTestTarget }`: every stage of the `test` script and the scripts it calls,
 * in order, each quoted glob a stage carries (the held-out corpus glob derived from the corpus
 * runner's own segments and suffix when that text is handed), every stage command naming a Storybook
 * test runner, and the panel test target's own `include` and `exclude` lists.
 *
 * @param {string} packageJsonText
 * @param {string} panelProjectText
 * @param {string} [corpusText]
 * @returns {{ script: string, stages: string[], globs: string[], storybookStages: string[], panelTestTarget: { include: string[], exclude: string[] } }}
 */
export function readTestChain(packageJsonText, panelProjectText, corpusText) {
  const name = 'readTestChain';
  const packageJson = requireJson(packageJsonText, `${name}(packageJsonText)`);
  const project = requireJson(panelProjectText, `${name}(panelProjectText)`);
  const scripts =
    packageJson !== null &&
    typeof packageJson === 'object' &&
    packageJson.scripts !== null &&
    typeof packageJson.scripts === 'object'
      ? packageJson.scripts
      : {};
  const testScript = scripts.test;
  if (typeof testScript !== 'string') {
    throw new Error(
      `${name}(packageJsonText): the package declares no test script, so the chain carries zero stages`,
    );
  }
  /** @type {string[]} */
  const stages = [];
  /** @type {string[]} */
  const globs = [];
  /** @param {string} glob @returns {void} */
  const addGlob = (glob) => {
    if (!globs.includes(glob)) globs.push(glob);
  };
  /** @param {string} text @returns {void} */
  const addQuotedGlobs = (text) => {
    const pattern = /"([^"]*)"/g;
    let match;
    while ((match = pattern.exec(text)) !== null) {
      const candidate = match[1] ?? '';
      if (candidate.includes('*')) addGlob(candidate);
    }
  };
  for (const stage of splitCommands(testScript)) {
    stages.push(stage);
    addQuotedGlobs(stage);
    const npmRun = /^npm run ([\w:-]+)$/.exec(stage);
    if (npmRun === null) continue;
    const called = scripts[npmRun[1] ?? ''];
    if (typeof called !== 'string') {
      throw new Error(
        `${name}(packageJsonText): the test script runs ${String(npmRun[1])}, which the scripts block does not declare`,
      );
    }
    const script = called.trim();
    addQuotedGlobs(script);
    if (
      typeof corpusText === 'string' &&
      /(?:^|\s)node\s+scripts\/held-out-corpus\.mjs(?:\s|$)/.test(script)
    ) {
      const corpus = requireSource(corpusText, `${name}(corpusText)`);
      const segmentsMatch = /\bCORPUS_SEGMENTS\s*=\s*\[([^\]]*)\]/.exec(
        corpus.bare,
      );
      const suffixMatch = /\bSUITE_SUFFIX\s*=\s*(['"])([^'"]+)\1/.exec(
        corpus.bare,
      );
      if (segmentsMatch === null || suffixMatch === null) {
        throw new Error(
          `${name}(corpusText): the corpus runner declares no CORPUS_SEGMENTS and SUITE_SUFFIX, so the held-out glob cannot be read`,
        );
      }
      const segments = [...(segmentsMatch[1] ?? '').matchAll(/'([^']+)'/g)].map(
        (entry) => entry[1] ?? '',
      );
      if (segments.length === 0) {
        throw new Error(
          `${name}(corpusText): the corpus runner declares zero corpus segments`,
        );
      }
      addGlob(`${segments.join('/')}/**/*${suffixMatch[2] ?? ''}`);
    }
  }
  if (stages.length === 0) {
    throw new Error(
      `${name}(packageJsonText): the test script carries no stage, so the chain declares nothing`,
    );
  }

  const target =
    project !== null && typeof project === 'object'
      ? project.targets?.test
      : undefined;
  if (target === null || typeof target !== 'object') {
    throw new Error(
      `${name}(panelProjectText): the project declares no test target`,
    );
  }
  const options = target.options;
  if (options === null || typeof options !== 'object') {
    throw new Error(
      `${name}(panelProjectText): the test target declares no options`,
    );
  }
  if (!Array.isArray(options.include) || !Array.isArray(options.exclude)) {
    throw new Error(
      `${name}(panelProjectText): the test target declares no include and exclude lists`,
    );
  }

  return {
    script: 'test',
    stages,
    globs,
    storybookStages: stages.filter(
      (stage) =>
        /test-storybook/i.test(stage) ||
        (/\bstorybook\b/i.test(stage) && /\btest\b/i.test(stage)),
    ),
    panelTestTarget: {
      include: options.include.map((entry) => String(entry)),
      exclude: options.exclude.map((entry) => String(entry)),
    },
  };
}

// ---------------------------------------------------------------- readPanelPins ----

/**
 * The four budget constants the budget suite declares, read from its own text: the two values of
 * `EXPECTED_INITIAL_BUDGET`, `PRE_MILESTONE_INITIAL_KB`, and `MILESTONE_BUDGET_MOVE` with the
 * ceiling derived the same way the suite derives it — the measurement plus the declared cost,
 * rounded to two decimals.
 * @param {{ code: string, bare: string }} scanned
 * @param {string} text
 * @param {string} name
 * @returns {Record<string, any>}
 */
function readBudget(scanned, text, name) {
  const expectedDecl = findDeclaration(
    scanned.code,
    /\bexport\s+const\s+EXPECTED_INITIAL_BUDGET\b\s*=\s*\{/,
    'EXPECTED_INITIAL_BUDGET',
    name,
  );
  const expectedOpen = expectedDecl.index + expectedDecl.text.length - 1;
  const expected = parseLiteral(scanned.bare, expectedOpen, name).value;
  if (
    expected === null ||
    typeof expected !== 'object' ||
    typeof expected.maximumWarning !== 'string' ||
    typeof expected.maximumError !== 'string'
  ) {
    throw new Error(
      `${name}: EXPECTED_INITIAL_BUDGET declares no maximumWarning and maximumError strings`,
    );
  }
  const baselineDecl = findDeclaration(
    scanned.code,
    /\bexport\s+const\s+PRE_MILESTONE_INITIAL_KB\b\s*=/,
    'PRE_MILESTONE_INITIAL_KB',
    name,
  );
  const baselineEquals = assignmentEquals(scanned.code, baselineDecl.index);
  const baseline = parseLiteral(
    scanned.bare,
    skipSpace(scanned.bare, baselineEquals + 1),
    name,
  ).value;
  if (typeof baseline !== 'number') {
    throw new Error(
      `${name}: PRE_MILESTONE_INITIAL_KB is not a number literal`,
    );
  }
  const moveDecl = findDeclaration(
    scanned.code,
    /\bexport\s+const\s+MILESTONE_BUDGET_MOVE\b\s*=\s*\{/,
    'MILESTONE_BUDGET_MOVE',
    name,
  );
  const moveOpen = moveDecl.index + moveDecl.text.length - 1;
  const move = parseLiteral(scanned.bare, moveOpen, name).value;
  if (
    move === null ||
    typeof move !== 'object' ||
    typeof move.milestone !== 'string' ||
    typeof move.costKb !== 'number'
  ) {
    throw new Error(
      `${name}: MILESTONE_BUDGET_MOVE declares no milestone string and costKb number`,
    );
  }
  const ceilingDecl = findDeclaration(
    scanned.code,
    /\bexport\s+const\s+MILESTONE_INITIAL_KB\b\s*=/,
    'MILESTONE_INITIAL_KB',
    name,
  );
  return {
    expectedInitialBudget: {
      maximumWarning: expected.maximumWarning,
      maximumError: expected.maximumError,
    },
    preMilestoneInitialKb: baseline,
    milestoneBudgetMove: {
      milestone: move.milestone,
      costKb: move.costKb,
      ceilingKb: Math.round((baseline + move.costKb) * 100) / 100,
    },
    declarations: {
      EXPECTED_INITIAL_BUDGET: cite(text, expectedDecl.index),
      PRE_MILESTONE_INITIAL_KB: cite(text, baselineDecl.index),
      MILESTONE_BUDGET_MOVE: cite(text, moveDecl.index),
      MILESTONE_INITIAL_KB: cite(text, ceilingDecl.index),
    },
  };
}

/**
 * `readPanelPins(texts)` -> the panel pins, every one read from the text handed in:
 * `panelSurfaces` with `panelSurfaceNames` (the `PANEL_SURFACES` list in order),
 * `writtenRouteLiterals` with `writtenRoutes` (every written `path` literal in order),
 * `loaderKeys` with `loaderKeyNames` (the `LOADERS` keys in order), `orderedPaths` (the surface names
 * beside the written routes), `digestRows` (the copy digest's entries), `copyRecordSurfaces` and
 * `copyRecordSentencesCompared` (the copy record's surfaces and its declared plus inline
 * sentences), the M061 record's own counts block and the four budget constants.
 *
 * @param {{ routes: string, loaders: string, budget: string, digest: string, copyRecord: string, m061: string }} texts
 * @returns {Record<string, any>}
 */
export function readPanelPins(texts) {
  if (texts === null || typeof texts !== 'object' || Array.isArray(texts)) {
    throw new TypeError(
      'readPanelPins(texts): expected an object carrying routes, loaders, budget, digest, copyRecord and m061 texts',
    );
  }
  const name = 'readPanelPins(texts)';
  const routes = requireSource(texts.routes, `${name}.routes`);
  const loaders = requireSource(texts.loaders, `${name}.loaders`);
  const budget = requireSource(texts.budget, `${name}.budget`);

  const surfacesDecl = findDeclaration(
    routes.code,
    /\bconst\s+PANEL_SURFACES\b\s*(?::[^=;]*)?=\s*\[/,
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
  if (panelSurfaceNames.length === 0) {
    throw new Error(
      `${name}.routes: PANEL_SURFACES carries zero names, and an empty list is refused rather than walked`,
    );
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
  /** @type {string[]} */
  const loaderKeyNames = [];
  for (const member of readMembers(loaders, loadersOpen, `${name}.loaders`)) {
    if (member.key !== null) loaderKeyNames.push(member.key);
  }
  if (loaderKeyNames.length === 0) {
    throw new Error(
      `${name}.loaders: LOADERS declares zero keys, and an empty map is refused rather than walked`,
    );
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
    budget: readBudget(budget, texts.budget, `${name}.budget`),
  };
}

// ------------------------------------------------------------- readSurfaceSpec ----

/**
 * Every object-literal route in the route table's `appRoutes` array, each with its written path and
 * its own source text.
 * @param {{ code: string, bare: string }} routes
 * @param {string} name
 * @returns {Array<{ path: string, raw: string, index: number }>}
 */
function readAppRoutes(routes, name) {
  const declaration = findDeclaration(
    routes.code,
    /\bexport\s+const\s+appRoutes\b\s*(?::[^=;]*)?=\s*\[/,
    'appRoutes',
    name,
  );
  const open = declaration.index + declaration.text.length - 1;
  /** @type {Array<{ path: string, raw: string, index: number }>} */
  const rows = [];
  for (const member of readMembers(routes, open, name)) {
    if (member.raw.startsWith('{') === false) continue;
    const entries = memberObject(routes, member, name);
    if (entries === null) continue;
    if (typeof entries.path !== 'string') continue;
    rows.push({ path: entries.path, raw: member.raw, index: member.index });
  }
  return rows;
}

/**
 * `readSurfaceSpec(specText, routesText)` -> `{ rows }`: the six explainer surfaces the recorded
 * answer suite declares, in its own table order, each `{ surface, selector, file, component, route,
 * fact }` — the surface name, its selector, its source path and its component class read from the
 * `SURFACES` table, the route its class stands at in `appRoutes`, and the recorded fact its own
 * drive reaches it with (`cycle`, `diPath`, `error`, `graph` or `finding`). A surface whose class
 * the route table carries no route for, or whose drive reaches no recognised recorded fact, is
 * refused naming the surface.
 *
 * @param {string} specText
 * @param {string} routesText
 * @returns {{ rows: Array<{ surface: string, selector: string, file: string, component: string, route: string, fact: string }> }}
 */
export function readSurfaceSpec(specText, routesText) {
  const name = 'readSurfaceSpec';
  const spec = requireSource(specText, `${name}(specText)`);
  const routes = requireSource(routesText, `${name}(routesText)`);

  const table = findDeclaration(
    spec.code,
    /\bconst\s+SURFACES\b\s*(?::[^=;]*)?=\s*\[/,
    'SURFACES',
    `${name}(specText)`,
  );
  const tableOpen = table.index + table.text.length - 1;
  const members = readMembers(spec, tableOpen, `${name}(specText)`);
  if (members.length === 0) {
    throw new Error(
      `${name}(specText): SURFACES declares zero rows, and an empty table is refused rather than walked`,
    );
  }
  const appRoutes = readAppRoutes(routes, `${name}(routesText)`);

  /**
   * The recorded fact one drive body reaches, following `mountedWithCycle` once.
   * @param {string} body
   * @param {number} depth
   * @returns {string | null}
   */
  const factOf = (body, depth) => {
    if (/\bcapturedErrors\s*\.\s*set\s*\(/.test(body)) return 'error';
    if (/\bprocessGraph\s*\(/.test(body)) return 'graph';
    if (/\bfindings\s*\.\s*set\s*\(/.test(body)) return 'finding';
    if (/\bdiPath\s*\(/.test(body)) return 'diPath';
    if (/\bcycle\s*\(/.test(body)) return 'cycle';
    if (depth > 0 && /\bmountedWithCycle\s*\(/.test(body)) {
      const mounted = functionSpan(spec.code, 'mountedWithCycle');
      if (mounted === null) return null;
      return factOf(spec.code.slice(mounted.start, mounted.end), depth - 1);
    }
    return null;
  };

  /** @type {Array<{ surface: string, selector: string, file: string, component: string, route: string, fact: string }>} */
  const rows = [];
  for (const member of members) {
    const entries = memberObject(spec, member, `${name}(specText)`);
    if (entries === null) {
      throw new Error(
        `${name}(specText): SURFACES carries an entry at offset ${String(member.index)} that is not an object literal, so its row cannot be read`,
      );
    }
    for (const field of ['surface', 'selector', 'file']) {
      if (typeof entries[field] !== 'string') {
        throw new Error(
          `${name}(specText): SURFACES row ${String(rows.length + 1)} carries no ${field} string (read ${JSON.stringify(entries[field])})`,
        );
      }
    }
    if (typeof entries.type !== 'string' || entries.type.trim() === '') {
      throw new Error(
        `${name}(specText): SURFACES row ${String(rows.length + 1)} (${String(entries.surface)}) carries no component class (read ${JSON.stringify(entries.type)})`,
      );
    }
    const component = entries.type.trim();
    const file = entries.file;
    const stem = (file.split('/').pop() ?? '').replace(/\.ts$/, '');
    const route = appRoutes.find(
      (row) =>
        new RegExp(`\\bcomponent\\s*:\\s*${component}\\b`).test(row.raw) ||
        row.raw.includes(`./${stem}'`) ||
        row.raw.includes(`./${stem}"`),
    );
    if (route === undefined) {
      throw new Error(
        `${name}(routesText): the route table carries no route for ${component} (${file}), so the surface ${String(entries.surface)} stands at no path`,
      );
    }
    const driveMatch = new RegExp(
      `\\b(?:mount|mountedWithCycle)\\s*\\(\\s*${component}\\b`,
    ).exec(spec.code);
    if (driveMatch === null) {
      throw new Error(
        `${name}(specText): no drive mounts ${component}, so the recorded fact the surface ${String(entries.surface)} is driven with cannot be read`,
      );
    }
    const driveIndex = driveMatch.index ?? 0;
    const enclosing = [
      ...spec.code
        .slice(0, driveIndex)
        .matchAll(/\bfunction\s+([A-Za-z_$][\w$]*)\s*\(/g),
    ]
      .map((entry) => ({ name: entry[1] ?? '', index: entry.index ?? 0 }))
      .filter((entry) => entry.name !== '')
      .pop();
    if (enclosing === undefined) {
      throw new Error(
        `${name}(specText): the drive mounting ${component} stands in no function declaration, so its recorded fact cannot be read`,
      );
    }
    const span = functionSpan(spec.code, enclosing.name);
    if (span === null || span.start > driveIndex) {
      throw new Error(
        `${name}(specText): the drive function ${enclosing.name} mounting ${component} carries no body in code`,
      );
    }
    const fact = factOf(spec.code.slice(span.start, span.end), 2);
    if (fact === null) {
      throw new Error(
        `${name}(specText): the drive ${enclosing.name} mounting ${component} reaches no recognised recorded fact, so the surface ${String(entries.surface)} carries none`,
      );
    }
    rows.push({
      surface: entries.surface,
      selector: entries.selector,
      file,
      component,
      route: route.path,
      fact,
    });
  }
  return { rows };
}

// ----------------------------------------------------------- readRecordedFacts ----

/**
 * The object literal a named function returns, parsed from the function's own `return` statement.
 * @param {{ code: string, bare: string }} scanned
 * @param {string} functionName
 * @param {string} name
 * @returns {any}
 */
function returnedLiteral(scanned, functionName, name) {
  const span = functionSpan(scanned.code, functionName);
  if (span === null) {
    throw new Error(
      `${name}: no ${functionName} function declaration in code - a quotation inside a string literal or a comment is a citation, not a declaration`,
    );
  }
  const body = scanned.code.slice(span.start, span.end);
  const returnMatch = /\breturn\b/.exec(body);
  if (returnMatch === null) {
    throw new Error(
      `${name}: ${functionName} returns nothing, so it records no fact`,
    );
  }
  const start = skipSpace(
    scanned.bare,
    span.start + (returnMatch.index ?? 0) + returnMatch[0].length,
  );
  if (scanned.code[start] !== '{' && scanned.code[start] !== '[') {
    throw new Error(
      `${name}: ${functionName} returns no object or array literal, so it records no fact`,
    );
  }
  return parseLiteral(scanned.bare, start, name).value;
}

/**
 * The one object or array literal one call site is handed.
 * @param {{ code: string, bare: string }} scanned
 * @param {RegExp} pattern the call, ending where its first argument opens
 * @param {string} what
 * @param {string} name
 * @returns {any}
 */
function argumentLiteral(scanned, pattern, what, name) {
  const match = pattern.exec(scanned.code);
  if (match === null) {
    throw new Error(
      `${name}: no ${what} call in code - a quotation inside a string literal or a comment is a citation, not a declaration`,
    );
  }
  const start = skipSpace(scanned.bare, (match.index ?? 0) + match[0].length);
  if (scanned.code[start] !== '[' && scanned.code[start] !== '{') {
    throw new Error(
      `${name}: the ${what} call carries no object or array literal, so it records no fact`,
    );
  }
  return parseLiteral(scanned.bare, start, name).value;
}

/**
 * The top-level keys of the `FACTS` object of `panel-demo.ts`, in declaration order, read from code
 * so a key quoted in a comment or a string literal is not counted.
 * @param {{ code: string, bare: string }} demo
 * @param {string} name
 * @returns {string[]}
 */
function readFactsKeys(demo, name) {
  const declaration = findDeclaration(
    demo.code,
    /\bexport\s+const\s+FACTS\b\s*(?::[^=;]*)?=\s*\{/,
    'FACTS',
    name,
  );
  const open = declaration.index + declaration.text.length - 1;
  const keys = [];
  for (const member of readMembers(demo, open, name)) {
    if (member.key !== null) keys.push(member.key);
  }
  if (keys.length === 0) {
    throw new Error(
      `${name}: FACTS declares zero keys, and an empty map is refused rather than walked`,
    );
  }
  return keys;
}

/** The six explainer surface names the panel's own route table carries, in the order the spec's table reads them. */
const SURFACE_NAMES = [
  'n1-update-cause',
  'n2-signal-provenance',
  'n3-di-doctor',
  'error-explainer',
  'interop',
  'stale-view',
];

/**
 * `readRecordedFacts(specText, demoText)` -> `{ answer, cycle, diPath, error, graph, finding, facts
 * }`: the recorded facts the six surfaces' own suite drives them with, read from that suite's own
 * text — the answer string, the `cycle()` object `AppCounter` is driven with, the `diPath()` object
 * `CartComponent` is driven with, the captured error, the interop graph and the stale-view finding —
 * beside the `FACTS` keys of `panel-demo.ts` and which of the six surfaces' names they name.
 *
 * @param {string} specText
 * @param {string} demoText
 * @returns {{ answer: string, cycle: any, diPath: any, error: any, graph: any, finding: any, facts: { keys: string[], count: number, namedSurfaces: string[], namedCount: number } }}
 */
export function readRecordedFacts(specText, demoText) {
  const name = 'readRecordedFacts';
  const spec = requireSource(specText, `${name}(specText)`);
  const demo = requireSource(demoText, `${name}(demoText)`);

  const answerDecl = findDeclaration(
    spec.code,
    /\bconst\s+ANSWER\b\s*=/,
    'ANSWER',
    `${name}(specText)`,
  );
  const answerEquals = assignmentEquals(spec.code, answerDecl.index);
  const answer = parseLiteral(
    spec.bare,
    skipSpace(spec.bare, answerEquals + 1),
    `${name}(specText)`,
  ).value;
  if (typeof answer !== 'string') {
    throw new Error(
      `${name}(specText): ANSWER is not a string literal, so the recorded answer cannot be read`,
    );
  }

  const cycle = returnedLiteral(spec, 'cycle', `${name}(specText)`);
  const diPath = returnedLiteral(spec, 'diPath', `${name}(specText)`);
  const errors = argumentLiteral(
    spec,
    /\bcapturedErrors\s*\.\s*set\s*\(/,
    'capturedErrors.set',
    `${name}(specText)`,
  );
  if (!Array.isArray(errors) || errors.length !== 1) {
    throw new Error(
      `${name}(specText): capturedErrors.set carries ${Array.isArray(errors) ? String(errors.length) : 'no'} error(s) where the one captured error is expected`,
    );
  }
  const graph = argumentLiteral(
    spec,
    /\.processGraph\s*\(/,
    'processGraph',
    `${name}(specText)`,
  );
  const findings = argumentLiteral(
    spec,
    /\bfindings\s*\.\s*set\s*\(/,
    'findings.set',
    `${name}(specText)`,
  );
  if (!Array.isArray(findings) || findings.length !== 1) {
    throw new Error(
      `${name}(specText): findings.set carries ${Array.isArray(findings) ? String(findings.length) : 'no'} finding(s) where the one stale-view finding is expected`,
    );
  }

  const keys = readFactsKeys(demo, `${name}(demoText)`);
  const namedSurfaces = keys.filter((key) => SURFACE_NAMES.includes(key));

  return {
    answer,
    cycle,
    diPath,
    error: errors[0],
    graph,
    finding: findings[0],
    facts: {
      keys,
      count: keys.length,
      namedSurfaces,
      namedCount: namedSurfaces.length,
    },
  };
}
