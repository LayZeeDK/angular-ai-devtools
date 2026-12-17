// M081 T001 — the one pure text-reading module every later defer-payload suite imports.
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
// The nine readers this milestone shares:
//
//   maskStringLiterals(text)              the text with comments and literal contents blanked,
//                                         offset for offset
//   readPanelPins(texts)                  the panel counts: PANEL_SURFACES names, written route
//                                         literals, LOADERS keys, FACTS keys, ordered paths, digest
//                                         rows, the copy record's counts and the M061 counts beside
//                                         its surface rows
//   readBudgetConstants(text)             the four budget constants of the bundle-budget suite: the
//                                         expected initial budget, the pre-milestone baseline, the
//                                         declared milestone move and its derived ceiling
//   readDeferBlockShape(deferText)        the committed defer observation: the nine keys of the
//                                         type-0 block in their committed order, its before and after
//                                         values and the state transition between them
//   readResourceShape(transferText)       the committed Resource Timing observation: the six keys of
//                                         every resource entry in their committed order, the three
//                                         result paths with their entry counts and every entry
//   readManifestRows(manifestText)        the recordings manifest: one recording, suite and arm
//                                         row per entry in the manifest's own order
//   readGateReasons(gateText)             SUITE_DIFF_REASONS: the anchor line of its declaration,
//                                         the rows of the literal and of every Object.assign block,
//                                         and the row count
//   readHeldOutPins(suiteText)            the four pinned explainer sources of the held-out suite's
//                                         PINS table, its line span and the questions-pinned note line
//   readPackageSnapshot(packageJson, lock) the dependency and devDependency name sets beside the
//                                         lock root entry's own dependency name sets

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

// --------------------------------------------------------------- readPanelPins ----

/**
 * `readPanelPins(texts)` -> the panel pins, every one read from the text handed in: `panelSurfaces`
 * with `panelSurfaceNames` (the `PANEL_SURFACES` list in order), `writtenRouteLiterals` with
 * `writtenRoutes` (every written `path` literal in order), `loaderKeys` with `loaderKeyNames` (the
 * `LOADERS` keys in order), `facts` with its declaration line and its `FACTS` key names and count,
 * `orderedPaths` (the surface names beside the written routes), `digestRows` (the copy digest's
 * entries), the `copyRecord` counts (its surfaces, its declared and inline sentences, the compared
 * total and its citations) and the `m061` record's own counts block beside its surface row count.
 *
 * @param {{ routes: string, loaders: string, digest: string, copyRecord: string, m061: string }} texts
 * @returns {Record<string, any>}
 */
export function readPanelPins(texts) {
  if (texts === null || typeof texts !== 'object' || Array.isArray(texts)) {
    throw new TypeError(
      'readPanelPins(texts): expected an object carrying routes, loaders, digest, copyRecord and m061 texts',
    );
  }
  const name = 'readPanelPins(texts)';
  const routes = requireSource(texts.routes, `${name}.routes`);
  const loaders = requireSource(texts.loaders, `${name}.loaders`);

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

  const factsDecl = findDeclaration(
    loaders.code,
    /\bexport\s+const\s+FACTS\b\s*(?::[^=;]*)?=\s*\{/,
    'FACTS',
    `${name}.loaders`,
  );
  const factsOpen = factsDecl.index + factsDecl.text.length - 1;
  /** @type {string[]} */
  const factsKeys = [];
  for (const member of readMembers(loaders, factsOpen, `${name}.loaders`)) {
    if (member.key !== null) factsKeys.push(member.key);
  }
  if (factsKeys.length === 0) {
    throw new Error(
      `${name}.loaders: FACTS declares zero keys, and an empty map is refused rather than walked`,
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
    typeof copyCounts.inlineSentences !== 'number' ||
    typeof copyCounts.citations !== 'number'
  ) {
    throw new Error(
      `${name}.copyRecord: the copy record carries no declaredSentences, inlineSentences and citations counts`,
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
  if (!Array.isArray(m061?.surfaces) || m061.surfaces.length === 0) {
    throw new Error(
      `${name}.m061: the M061 record carries no surfaces list, and an empty list is refused rather than walked`,
    );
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
    facts: {
      line: lineNumberAt(texts.loaders, factsDecl.index),
      keys: factsKeys,
      count: factsKeys.length,
    },
    orderedPaths: panelSurfaceNames.length + writtenRoutes.length,
    digestRows: digest.entries.length,
    copyRecord: {
      surfaces: copyRecord.surfaces.length,
      declaredSentences: copyCounts.declaredSentences,
      inlineSentences: copyCounts.inlineSentences,
      sentencesCompared:
        copyCounts.declaredSentences + copyCounts.inlineSentences,
      citations: copyCounts.citations,
    },
    m061: {
      counts: m061Reading,
      surfaceRows: m061.surfaces.length,
    },
  };
}

// --------------------------------------------------------- readBudgetConstants ----

/**
 * `readBudgetConstants(text)` -> the four budget constants of the budget suite read from its own
 * text: the two values of `EXPECTED_INITIAL_BUDGET`, `PRE_MILESTONE_INITIAL_KB`, the
 * `MILESTONE_BUDGET_MOVE` milestone and cost, and `MILESTONE_INITIAL_KB` — the ceiling the suite
 * derives as the baseline plus the declared cost, checked against the suite's own expression — with
 * the line and text each declaration stands on.
 *
 * @param {string} text
 * @returns {Record<string, any>}
 */
export function readBudgetConstants(text) {
  const name = 'readBudgetConstants(text)';
  const scanned = requireSource(text, name);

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

  const initialDecl = findDeclaration(
    scanned.code,
    /\bexport\s+const\s+MILESTONE_INITIAL_KB\b\s*=/,
    'MILESTONE_INITIAL_KB',
    name,
  );
  const initialEquals = assignmentEquals(scanned.code, initialDecl.index);
  const withoutSpace = (expression) => expression.replace(/\s+/g, '');
  const initialEnd = scanned.code.indexOf(';', initialEquals);
  const initialExpression = withoutSpace(
    scanned.code.slice(initialEquals + 1, initialEnd),
  );
  const expectedExpression = withoutSpace(
    'Math.round((PRE_MILESTONE_INITIAL_KB + MILESTONE_BUDGET_MOVE.costKb) * 100) / 100',
  );
  if (initialExpression !== expectedExpression) {
    throw new Error(
      `${name}: MILESTONE_INITIAL_KB is not the baseline plus the declared move (reads ${JSON.stringify(initialExpression)})`,
    );
  }
  const ceilingKb = Math.round((baseline + move.costKb) * 100) / 100;

  return {
    expectedInitialBudget: {
      maximumWarning: expected.maximumWarning,
      maximumError: expected.maximumError,
    },
    preMilestoneInitialKb: baseline,
    milestoneBudgetMove: {
      milestone: move.milestone,
      costKb: move.costKb,
      ceilingKb,
    },
    milestoneInitialKb: ceilingKb,
    declarations: {
      EXPECTED_INITIAL_BUDGET: cite(text, expectedDecl.index),
      PRE_MILESTONE_INITIAL_KB: cite(text, baselineDecl.index),
      MILESTONE_BUDGET_MOVE: cite(text, moveDecl.index),
      MILESTONE_INITIAL_KB: cite(text, initialDecl.index),
    },
  };
}

// ---------------------------------------------------------- readDeferBlockShape ----

/** @param {any} value @returns {any} */
function cloneValue(value) {
  return value === undefined ? undefined : JSON.parse(JSON.stringify(value));
}

/**
 * `readDeferBlockShape(deferText)` -> the committed defer observation read from its own JSON text:
 * the nine keys of the `after.blocks["app-root"]` type-0 defer block in their committed order, the
 * block's own values before and after hydration verbatim, the keys each reading carries and the
 * transition the state and incremental-hydration pairs record. The block is located by its type, so
 * a reading carrying no type-0 block, more than one, or a before and after pair with different keys
 * is refused naming it.
 *
 * @param {string} deferText
 * @returns {{ block: { blocksKey: string, type: number }, keys: string[], before: { keys: string[], values: Record<string, any> }, after: { keys: string[], values: Record<string, any> }, transition: Record<string, any> } }}
 */
export function readDeferBlockShape(deferText) {
  const name = 'readDeferBlockShape(deferText)';
  const parsed = requireJson(deferText, name);
  /** @param {string} side @returns {Record<string, any>} */
  const findBlock = (side) => {
    const blocks = parsed?.[side]?.blocks?.['app-root'];
    if (!Array.isArray(blocks)) {
      throw new Error(
        `${name}: ${side}.blocks["app-root"] is not a list of control-flow blocks`,
      );
    }
    const matches = blocks.filter(
      (/** @type {any} */ entry) =>
        entry !== null && typeof entry === 'object' && entry.type === 0,
    );
    if (matches.length === 0) {
      throw new Error(
        `${name}: ${side}.blocks["app-root"] carries no type-0 defer block`,
      );
    }
    if (matches.length > 1) {
      throw new Error(
        `${name}: ${side}.blocks["app-root"] carries ${String(matches.length)} type-0 blocks where one is expected`,
      );
    }
    return matches[0];
  };
  const before = findBlock('before');
  const after = findBlock('after');
  const afterKeys = Object.keys(after);
  if (afterKeys.length === 0) {
    throw new Error(
      `${name}: the after defer block carries zero keys, and an empty block is refused rather than walked`,
    );
  }
  const beforeKeys = Object.keys(before);
  if (JSON.stringify(beforeKeys) !== JSON.stringify(afterKeys)) {
    throw new Error(
      `${name}: the before defer block keys ${JSON.stringify(beforeKeys)} differ from the after block keys ${JSON.stringify(afterKeys)}`,
    );
  }
  const changedKeys = afterKeys.filter(
    (key) => JSON.stringify(before[key]) !== JSON.stringify(after[key]),
  );
  return {
    block: { blocksKey: 'app-root', type: 0 },
    keys: afterKeys,
    before: { keys: beforeKeys, values: cloneValue(before) },
    after: { keys: afterKeys, values: cloneValue(after) },
    transition: {
      state: { before: before.state, after: after.state },
      incrementalHydrationState: {
        before: before.incrementalHydrationState,
        after: after.incrementalHydrationState,
      },
      changedKeys,
    },
  };
}

// ----------------------------------------------------------- readResourceShape ----

/**
 * `readResourceShape(transferText)` -> the committed Resource Timing observation read from its own
 * JSON text: the six keys every `resourceTimingApi` entry carries in their committed order, one
 * `{ path, entries, keys }` row per result in the observation's own order, the result count, the
 * total entry count and every entry verbatim. A reading carrying no result, no resource list or no
 * entry at all is refused naming what is missing, and an entry whose keys differ from the committed
 * six is refused naming both key lists.
 *
 * @param {string} transferText
 * @returns {{ resourceKeys: string[], resultCount: number, totalEntries: number, results: Array<{ path: string, entries: number, keys: string[] }>, entries: Array<{ result: string, entry: Record<string, any> }> }}
 */
export function readResourceShape(transferText) {
  const name = 'readResourceShape(transferText)';
  const parsed = requireJson(transferText, name);
  const results = parsed?.results;
  if (!Array.isArray(results) || results.length === 0) {
    throw new Error(
      `${name}: the transfer observation carries no results list, and an empty list is refused rather than walked`,
    );
  }
  /** @type {string[] | null} */
  let resourceKeys = null;
  /** @type {Array<{ result: string, entry: Record<string, any> }>} */
  const entries = [];
  /** @type {Array<{ path: string, entries: number, keys: string[] }>} */
  const rows = [];
  for (const result of results) {
    if (
      result === null ||
      typeof result !== 'object' ||
      Array.isArray(result)
    ) {
      throw new Error(`${name}: a result row is not an object`);
    }
    const path = typeof result.path === 'string' ? result.path : '';
    const list = result.resourceTimingApi;
    if (!Array.isArray(list)) {
      throw new Error(
        `${name}: the result ${JSON.stringify(path)} carries no resourceTimingApi list`,
      );
    }
    for (const entry of list) {
      if (entry === null || typeof entry !== 'object' || Array.isArray(entry)) {
        throw new Error(
          `${name}: the result ${JSON.stringify(path)} carries an entry that is not an object`,
        );
      }
      const entryKeys = Object.keys(entry);
      if (resourceKeys === null) resourceKeys = entryKeys;
      if (JSON.stringify(entryKeys) !== JSON.stringify(resourceKeys)) {
        throw new Error(
          `${name}: the resource entry for ${JSON.stringify(path)} carries keys ${JSON.stringify(entryKeys)}, where the committed entry keys are ${JSON.stringify(resourceKeys)}`,
        );
      }
      entries.push({ result: path, entry: cloneValue(entry) });
    }
    rows.push({
      path,
      entries: list.length,
      keys: list.length === 0 || resourceKeys === null ? [] : [...resourceKeys],
    });
  }
  if (resourceKeys === null || resourceKeys.length === 0) {
    throw new Error(
      `${name}: carries zero resourceTimingApi entries, so it records no schema keys`,
    );
  }
  return {
    resourceKeys,
    resultCount: results.length,
    totalEntries: entries.length,
    results: rows,
    entries,
  };
}

// ------------------------------------------------------------ readManifestRows ----

/**
 * `readManifestRows(manifestText)` -> the recordings manifest read from its own JSON text: one
 * `{ recording, suite, arm }` row per entry in the manifest's own order beside the row count. A
 * manifest that is not a list, carries zero rows or carries a row without its three strings is
 * refused naming it.
 *
 * @param {string} manifestText
 * @returns {{ rows: Array<{ recording: string, suite: string, arm: string }>, count: number }}
 */
export function readManifestRows(manifestText) {
  const name = 'readManifestRows(manifestText)';
  const parsed = requireJson(manifestText, name);
  if (!Array.isArray(parsed)) {
    throw new Error(`${name}: not a list of recording rows`);
  }
  if (parsed.length === 0) {
    throw new Error(
      `${name}: carries zero recording rows, and an empty manifest is refused rather than walked`,
    );
  }
  /** @type {Array<{ recording: string, suite: string, arm: string }>} */
  const rows = [];
  for (const [index, row] of parsed.entries()) {
    if (row === null || typeof row !== 'object' || Array.isArray(row)) {
      throw new Error(
        `${name}: row ${String(index)} is not a recording row object`,
      );
    }
    if (
      typeof row.recording !== 'string' ||
      typeof row.suite !== 'string' ||
      typeof row.arm !== 'string'
    ) {
      throw new Error(
        `${name}: row ${String(index)} carries no recording, suite and arm strings`,
      );
    }
    rows.push({ recording: row.recording, suite: row.suite, arm: row.arm });
  }
  return { rows, count: rows.length };
}

// ------------------------------------------------------------ readGateReasons ----

/**
 * The top-level keys of one object literal opened at `openIndex`, read from code: a quoted key, an
 * identifier key or a computed key that is an array of string literals joined with an empty string
 * — the shape the one long suite path is spelled in. Values are stepped over rather than parsed, so
 * a giant prose value is no burden. Anything else is refused naming the offset.
 * @param {{ code: string, bare: string }} scanned
 * @param {number} openIndex
 * @param {string} name
 * @returns {string[]}
 */
function objectKeys(scanned, openIndex, name) {
  const { code, bare } = scanned;
  const close = matchingBracket(code, openIndex);
  /** @type {string[]} */
  const keys = [];
  for (const part of splitMembers(code, openIndex + 1, close)) {
    const span = trimSpan(bare, part.start, part.end);
    if (span === null) continue;
    const start = span.start;
    const first = bare[start];
    if (first === "'" || first === '"' || first === '`') {
      const literal = parseLiteral(bare, start, name);
      const after = skipSpace(code, literal.end);
      if (code[after] !== ':') {
        throw new Error(
          `${name}: expected : after key ${JSON.stringify(literal.value)} at offset ${String(start)}`,
        );
      }
      keys.push(String(literal.value));
      continue;
    }
    if (code[start] === '[') {
      const closeKey = matchingBracket(code, start);
      const literal = parseLiteral(bare, start + 1, name);
      const array = literal.value;
      if (
        !Array.isArray(array) ||
        !array.every((entry) => typeof entry === 'string')
      ) {
        throw new Error(
          `${name}: the computed key at offset ${String(start)} is not an array of string literals`,
        );
      }
      const tail = bare.slice(literal.end, closeKey).trim();
      if (!/^\.join\(\s*(['"])\1\s*\)$/.test(tail)) {
        throw new Error(
          `${name}: the computed key at offset ${String(start)} is not a literal array joined with an empty string (reads ${JSON.stringify(tail)})`,
        );
      }
      const after = skipSpace(code, closeKey + 1);
      if (code[after] !== ':') {
        throw new Error(
          `${name}: expected : after the computed key at offset ${String(start)}`,
        );
      }
      keys.push(array.join(''));
      continue;
    }
    const match = /^[A-Za-z_$][\w$]*/.exec(code.slice(start, span.end));
    if (match === null) {
      throw new Error(
        `${name}: expected an object key at offset ${String(start)}`,
      );
    }
    const after = skipSpace(code, start + match[0].length);
    if (code[after] !== ':') {
      throw new Error(
        `${name}: expected : after key ${match[0]} at offset ${String(start)}`,
      );
    }
    keys.push(match[0]);
  }
  return keys;
}

/**
 * `readGateReasons(gateText)` -> `SUITE_DIFF_REASONS` read from the gate suite's own text: the
 * anchor line its object declaration stands on, the row keys of that literal, the row keys of every
 * `Object.assign(SUITE_DIFF_REASONS, { ... })` block appended after it, every row in file order and
 * the total row count. A quoted declaration in a comment or a string literal is a citation, not the
 * declaration; a file carrying no declaration in code, zero rows or a duplicated row is refused
 * naming what it read.
 *
 * @param {string} gateText
 * @returns {{ anchorLine: number, anchor: { line: number, lineText: string }, rows: string[], literalRows: number, assignedRows: number, rowCount: number }}
 */
export function readGateReasons(gateText) {
  const name = 'readGateReasons(gateText)';
  const scanned = requireSource(gateText, name);
  const declaration = findDeclaration(
    scanned.code,
    /\bconst\s+SUITE_DIFF_REASONS\b\s*=\s*\{/,
    'SUITE_DIFF_REASONS',
    name,
  );
  const open = declaration.index + declaration.text.length - 1;
  const literalRows = objectKeys(scanned, open, name);
  if (literalRows.length === 0) {
    throw new Error(
      `${name}: SUITE_DIFF_REASONS declares zero rows, and an empty map is refused rather than walked`,
    );
  }
  /** @type {string[]} */
  const assignedRows = [];
  for (const match of scanned.code.matchAll(
    /\bObject\.assign\s*\(\s*SUITE_DIFF_REASONS\s*,\s*\{/g,
  )) {
    const assignOpen = (match.index ?? 0) + match[0].length - 1;
    for (const key of objectKeys(scanned, assignOpen, name)) {
      assignedRows.push(key);
    }
  }
  const rows = [...literalRows, ...assignedRows];
  if (new Set(rows).size !== rows.length) {
    throw new Error(
      `${name}: SUITE_DIFF_REASONS carries duplicate rows for ${JSON.stringify(rows.filter((row, index) => rows.indexOf(row) !== index))}`,
    );
  }
  return {
    anchorLine: lineNumberAt(gateText, declaration.index),
    anchor: cite(gateText, declaration.index),
    rows,
    literalRows: literalRows.length,
    assignedRows: assignedRows.length,
    rowCount: rows.length,
  };
}

// ------------------------------------------------------------ readHeldOutPins ----

/** The note a pinned question table opens with, so its line is measured rather than typed. */
const QUESTIONS_NOTE = 'The question each explainer sent, pinned whole.';

/**
 * `readHeldOutPins(suiteText)` -> the held-out suite's `PINS` table read from its own text: one
 * `{ file, pinnedSha256 }` row per pinned source in the table's own order, the line span the table
 * stands on and the line the questions-pinned note sits at. A quoted `PINS` declaration in a
 * comment or a string literal is a citation, not the declaration; a table with zero rows, a row
 * whose value is not a 64-character sha256 or a file carrying no questions-pinned note is refused
 * naming what it read.
 *
 * @param {string} suiteText
 * @returns {{ rows: Array<{ file: string, pinnedSha256: string }>, table: { startLine: number, endLine: number }, questionsLine: number }}
 */
export function readHeldOutPins(suiteText) {
  const name = 'readHeldOutPins(suiteText)';
  const scanned = requireSource(suiteText, name);
  const declaration = findDeclaration(
    scanned.code,
    /\bconst\s+PINS\b\s*=\s*\{/,
    'PINS',
    name,
  );
  const open = declaration.index + declaration.text.length - 1;
  /** @type {Array<{ file: string, pinnedSha256: string }>} */
  const rows = [];
  for (const member of readMembers(scanned, open, name)) {
    if (member.key === null) continue;
    if (
      typeof member.value !== 'string' ||
      !/^[0-9a-f]{64}$/.test(member.value)
    ) {
      throw new Error(
        `${name}: PINS row ${JSON.stringify(member.key)} carries no 64-character sha256 (reads ${JSON.stringify(member.value)})`,
      );
    }
    rows.push({ file: member.key, pinnedSha256: member.value });
  }
  if (rows.length === 0) {
    throw new Error(
      `${name}: PINS declares zero rows, and an empty pin table is refused rather than walked`,
    );
  }
  const close = matchingBracket(scanned.code, open);
  const questionsIndex = suiteText.indexOf(QUESTIONS_NOTE);
  if (questionsIndex < 0) {
    throw new Error(
      `${name}: carries no questions-pinned note, so the questions line cannot be read`,
    );
  }
  return {
    rows,
    table: {
      startLine: lineNumberAt(suiteText, declaration.index),
      endLine: lineNumberAt(suiteText, close),
    },
    questionsLine: lineNumberAt(suiteText, questionsIndex),
  };
}

// ---------------------------------------------------------- readPackageSnapshot ----

/**
 * The name set one dependency map declares, sorted so the set compares by value rather than by the
 * order a manifest happens to write it.
 * @param {any} value
 * @param {string} label
 * @param {string} name
 * @returns {string[]}
 */
function dependencyNames(value, label, name) {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) {
    throw new Error(`${name}: ${label} carries no dependency map`);
  }
  const names = Object.keys(value).sort();
  if (names.length === 0) {
    throw new Error(
      `${name}: ${label} declares zero names, and an empty map is refused rather than walked`,
    );
  }
  return names;
}

/**
 * `readPackageSnapshot(packageJsonText, packageLockText)` -> the dependency snapshot: the sorted
 * `dependencies` and `devDependencies` name sets `package.json` declares beside the lock root
 * entry's own name, key list and sorted dependency name sets, with whether the two dependency name
 * sets agree. A manifest or lock text that is empty, not one JSON document or missing its dependency
 * map is refused by name.
 *
 * @param {string} packageJsonText
 * @param {string} packageLockText
 * @returns {{ dependencies: string[], devDependencies: string[], lockRoot: { name: string, entryKeys: string[], dependencies: string[], devDependencies: string[] }, match: { dependencies: boolean, devDependencies: boolean } }}
 */
export function readPackageSnapshot(packageJsonText, packageLockText) {
  const name = 'readPackageSnapshot';
  const manifest = requireJson(packageJsonText, `${name}(packageJsonText)`);
  const lock = requireJson(packageLockText, `${name}(packageLockText)`);
  const dependencies = dependencyNames(
    manifest?.dependencies,
    `${name}(packageJsonText).dependencies`,
    name,
  );
  const devDependencies = dependencyNames(
    manifest?.devDependencies,
    `${name}(packageJsonText).devDependencies`,
    name,
  );
  const root = lock?.packages?.[''];
  if (root === null || typeof root !== 'object' || Array.isArray(root)) {
    throw new Error(
      `${name}(packageLockText): the lock carries no root entry under packages[""]`,
    );
  }
  const rootDependencies = dependencyNames(
    root.dependencies,
    `${name}(packageLockText).packages[""].dependencies`,
    name,
  );
  const rootDevDependencies = dependencyNames(
    root.devDependencies,
    `${name}(packageLockText).packages[""].devDependencies`,
    name,
  );
  const same = (/** @type {string[]} */ left, /** @type {string[]} */ right) =>
    left.length === right.length &&
    left.every((entry, index) => entry === right[index]);
  return {
    dependencies,
    devDependencies,
    lockRoot: {
      name: typeof root.name === 'string' ? root.name : '',
      entryKeys: Object.keys(root),
      dependencies: rootDependencies,
      devDependencies: rootDevDependencies,
    },
    match: {
      dependencies: same(dependencies, rootDependencies),
      devDependencies: same(devDependencies, rootDevDependencies),
    },
  };
}
