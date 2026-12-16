/**
 * The pure story/design-system readers — M078 T002 (INTENT.md SC1, SC2, E10), extended by M080
 * T005 (INTENT.md SC4) with the showcase inventory reader.
 *
 * One module, seven synchronous readers, every later suite reading the committed text through it.
 * Nothing here imports a file-system module and nothing reads a file of its own: each reader
 * answers only from the text or objects it is handed. No reader writes into any input, keeps any
 * state between calls, or answers a different second value for the same input — a text is parsed
 * afresh on every call and every returned value is a new object.
 *
 * Values are reported as the file carries them: no trim, no case-fold, no Unicode normalisation,
 * no HTML interpretation and no numeric coercion. A string literal's value is the exact run of
 * characters between its quotes, escapes included; any other literal (a number, a keyword, an
 * object or array expression) is its own source text as a string, except the `undefined` keyword,
 * which is answered as `undefined` so a declared arg whose value is `undefined` can be told apart
 * from the string `'undefined'`.
 *
 * The interface contract shared with the storybook, panel-pin and mutant tasks:
 *
 *   readDsInventory(declarationText)  -> { rows: [{ component, selector, source, story }] }
 *   readShowcaseInventory(declarationText) ->
 *     { rows: [{ surface, component, selector, source, story }] }
 *   readStory(storyText)              -> { importSpecifier, importName, storyPath, args, variants }
 *   readStorybookConfig(main, preview) -> { stories, stylesheets }
 *   readTestChain(packageJson, panelProject) -> { stages, globs, storybookStages }
 *   readDependencyPin(packageJson, packageLock, name) -> { packageJsonRange, lockRootRange, lockedVersion }
 *   readPanelPins(routes, budget, entryMain, entryHtml) ->
 *     { panelSurfaces, writtenRoutes, budget, entryImportsStory }
 */

// --------------------------------------------------------------- text helpers ----

/** @param {string} value @returns {boolean} */
function isStringQuote(value) {
  return value === "'" || value === '"' || value === '`';
}

/** @param {unknown} value @returns {boolean} */
function isObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

/**
 * The text with every comment blanked to spaces (newlines kept), so indices and line numbers stay
 * where the file carries them and a comment never answers as code. String literals are untouched.
 *
 * @param {string} text
 * @returns {string}
 */
function blankComments(text) {
  let out = '';
  let index = 0;
  while (index < text.length) {
    const character = text[index];
    const next = text[index + 1];
    if (character === '/' && next === '/') {
      while (index < text.length && text[index] !== '\n') {
        out += ' ';
        index += 1;
      }
      continue;
    }
    if (character === '/' && next === '*') {
      out += '  ';
      index += 2;
      while (
        index < text.length &&
        !(text[index] === '*' && text[index + 1] === '/')
      ) {
        out += text[index] === '\n' ? '\n' : ' ';
        index += 1;
      }
      if (index < text.length) {
        out += '  ';
        index += 2;
      }
      continue;
    }
    if (isStringQuote(character)) {
      const quote = character;
      out += character;
      index += 1;
      while (index < text.length) {
        const current = text[index];
        if (current === '\\') {
          out += current + (text[index + 1] ?? '');
          index += 2;
          continue;
        }
        out += current;
        index += 1;
        if (current === quote) break;
      }
      continue;
    }
    out += character;
    index += 1;
  }
  return out;
}

/**
 * The index just past the string literal that opens at `index`.
 *
 * @param {string} text
 * @param {number} index
 * @returns {number}
 */
function stringEnd(text, index) {
  const quote = text[index];
  if (!isStringQuote(quote)) {
    throw new Error(
      `the story text carries no string literal at offset ${index} (read ${JSON.stringify(quote)})`,
    );
  }
  let position = index + 1;
  while (position < text.length) {
    const character = text[position];
    if (character === '\\') {
      position += 2;
      continue;
    }
    if (character === quote) return position + 1;
    position += 1;
  }
  throw new Error(
    `the text carries an unterminated string literal at offset ${index}`,
  );
}

/** @param {string} text @param {number} index @returns {number} */
function skipWhitespace(text, index) {
  let position = index;
  while (position < text.length && /\s/.test(text[position])) position += 1;
  return position;
}

/**
 * The index of the bracket matching `text[openIndex]`, skipping string literals.
 *
 * @param {string} text
 * @param {number} openIndex
 * @returns {number}
 */
function findClose(text, openIndex) {
  const open = text[openIndex];
  const close =
    open === '[' ? ']' : open === '{' ? '}' : open === '(' ? ')' : '';
  if (close === '') {
    throw new Error(
      `the text opens no bracket at offset ${openIndex} (read ${JSON.stringify(open)})`,
    );
  }
  let depth = 0;
  for (let index = openIndex; index < text.length; index += 1) {
    const character = text[index];
    if (isStringQuote(character)) {
      index = stringEnd(text, index) - 1;
      continue;
    }
    if (character === open) depth += 1;
    else if (character === close) {
      depth -= 1;
      if (depth === 0) return index;
    }
  }
  throw new Error(
    `the text carries an unclosed ${JSON.stringify(open)} at offset ${openIndex}`,
  );
}

/**
 * The top-level comma-separated spans between two offsets, brackets and strings respected.
 *
 * @param {string} text
 * @param {number} start
 * @param {number} end
 * @returns {Array<{ start: number, end: number }>}
 */
function splitTopLevel(text, start, end) {
  /** @type {Array<{ start: number, end: number }>} */
  const spans = [];
  let depth = 0;
  let current = start;
  for (let index = start; index < end; index += 1) {
    const character = text[index];
    if (isStringQuote(character)) {
      index = stringEnd(text, index) - 1;
      continue;
    }
    if (character === '(' || character === '[' || character === '{') depth += 1;
    else if (character === ')' || character === ']' || character === '}') {
      depth -= 1;
    } else if (character === ',' && depth === 0) {
      spans.push({ start: current, end: index });
      current = index + 1;
    }
  }
  spans.push({ start: current, end });
  return spans;
}

/**
 * A span narrowed to its first and last non-whitespace character, or null when it is blank.
 *
 * @param {string} text
 * @param {number} start
 * @param {number} end
 * @returns {{ start: number, end: number } | null}
 */
function trimSpan(text, start, end) {
  let from = start;
  let to = end;
  while (from < to && /\s/.test(text[from])) from += 1;
  while (to > from && /\s/.test(text[to - 1])) to -= 1;
  if (from >= to) return null;
  return { start: from, end: to };
}

/** @param {string} text @param {number} start @returns {string} */
function wordAt(text, start) {
  const match = /^[\p{ID_Start}$_][\p{ID_Continue}$\u200c\u200d]*/u.exec(
    text.slice(start),
  );
  return match === null ? '' : match[0];
}

/**
 * One property name as the file spells it: an identifier verbatim, a string key's exact inner
 * characters, a computed key's exact inner source text between its brackets.
 *
 * @param {string} text
 * @param {{ start: number, end: number }} span
 * @returns {string}
 */
function keyOf(text, span) {
  const raw = text.slice(span.start, span.end);
  if (raw.startsWith('[') && raw.endsWith(']')) {
    return raw.slice(1, -1);
  }
  if (isStringQuote(raw[0])) {
    const end = stringEnd(text, span.start);
    if (end === span.end) return text.slice(span.start + 1, span.end - 1);
  }
  return raw;
}

/**
 * One property value, reported as the file carries it.
 *
 * @param {string} text
 * @param {{ start: number, end: number }} span
 * @returns {{ kind: string, value: unknown, raw: string }}
 */
function readValue(text, span) {
  const raw = text.slice(span.start, span.end);
  const first = text[span.start];
  if (isStringQuote(first)) {
    const end = stringEnd(text, span.start);
    if (end === span.end) {
      return {
        kind: 'string',
        value: text.slice(span.start + 1, span.end - 1),
        raw,
      };
    }
  }
  if (raw === 'undefined') {
    return { kind: 'undefined', value: undefined, raw };
  }
  return { kind: 'raw', value: raw, raw };
}

/**
 * The top-level properties of one object literal, in declaration order.
 *
 * @param {string} text
 * @param {number} braceIndex
 * @returns {{ entries: Array<{ key: string, kind: string, value: unknown, raw: string }>, end: number }}
 */
function parseObject(text, braceIndex) {
  if (text[braceIndex] !== '{') {
    throw new Error(
      `the text opens no object literal at offset ${braceIndex} (read ${JSON.stringify(text[braceIndex])})`,
    );
  }
  const close = findClose(text, braceIndex);
  /** @type {Array<{ key: string, kind: string, value: unknown, raw: string }>} */
  const entries = [];
  for (const part of splitTopLevel(text, braceIndex + 1, close)) {
    const span = trimSpan(text, part.start, part.end);
    if (span === null) continue;
    if (text[span.start] === '.') continue; // a spread carries no declared name of its own
    let depth = 0;
    let colon = -1;
    for (let index = span.start; index < span.end; index += 1) {
      const character = text[index];
      if (isStringQuote(character)) {
        index = stringEnd(text, index) - 1;
        continue;
      }
      if (character === '(' || character === '[' || character === '{') {
        depth += 1;
      } else if (character === ')' || character === ']' || character === '}') {
        depth -= 1;
      } else if (character === ':' && depth === 0) {
        colon = index;
        break;
      }
    }
    if (colon === -1) {
      // A shorthand property: the name and the value are the same identifier as carried.
      const raw = text.slice(span.start, span.end);
      entries.push({
        key: keyOf(text, span),
        kind: 'shorthand',
        value: raw,
        raw,
      });
      continue;
    }
    const keySpan = trimSpan(text, span.start, colon);
    const valueSpan = trimSpan(text, colon + 1, span.end);
    if (keySpan === null || valueSpan === null) {
      throw new Error(
        `the compact object literal at offset ${span.start} carries a property with no name or no value`,
      );
    }
    const read = readValue(text, valueSpan);
    entries.push({ key: keyOf(text, keySpan), ...read });
  }
  return { entries, end: close };
}

/**
 * One object literal's properties as a plain object, keys in declaration order.
 *
 * @param {string} text
 * @param {{ start: number, end: number }} span
 * @returns {Record<string, unknown>}
 */
function objectValueAt(text, span) {
  if (
    text[span.start] !== '{' ||
    findClose(text, span.start) !== span.end - 1
  ) {
    throw new Error(
      `the value at offset ${span.start} is not an object literal, so it carries no declared names`,
    );
  }
  const { entries } = parseObject(text, span.start);
  /** @type {Record<string, unknown>} */
  const answer = {};
  for (const entry of entries) answer[entry.key] = entry.value;
  return answer;
}

/**
 * Every string literal's exact inner characters inside one span, in file order.
 *
 * @param {string} text
 * @param {number} start
 * @param {number} end
 * @returns {string[]}
 */
function stringLiteralsIn(text, start, end) {
  /** @type {string[]} */
  const values = [];
  let index = start;
  while (index < end) {
    const character = text[index];
    if (isStringQuote(character)) {
      const stop = stringEnd(text, index);
      values.push(text.slice(index + 1, stop - 1));
      index = stop;
      continue;
    }
    index += 1;
  }
  return values;
}

/**
 * The array of string values a constant is initialised with, or an empty list when the constant
 * is not carried.
 *
 * @param {string} text
 * @param {string} name
 * @returns {string[]}
 */
function stringArrayConstant(text, name) {
  const pattern = new RegExp(`\\b${name}\\s*(?::[^=;]*)?=\\s*\\[`);
  const match = pattern.exec(text);
  if (match === null) return [];
  const open = text.indexOf('[', match.index);
  const close = findClose(text, open);
  return stringLiteralsIn(text, open + 1, close);
}

/**
 * The JSON object one text carries, refused by name when the text is empty or not JSON.
 *
 * @param {string} text
 * @param {string} what
 * @returns {any}
 */
function parseJsonText(text, what) {
  if (typeof text !== 'string') {
    throw new TypeError(`${what} must be handed as text (read ${typeof text})`);
  }
  const stripped = text.charCodeAt(0) === 0xfeff ? text.slice(1) : text;
  if (stripped.trim() === '') {
    throw new Error(`${what} is empty, so it carries nothing to read`);
  }
  try {
    return JSON.parse(stripped);
  } catch (error) {
    throw new Error(
      `${what} is not JSON (${error instanceof Error ? error.message : String(error)})`,
    );
  }
}

/** @param {unknown} text @param {string} what @returns {string} */
function requireText(text, what) {
  if (typeof text !== 'string') {
    throw new TypeError(`${what} must be handed as text (read ${typeof text})`);
  }
  return text;
}

// ------------------------------------------------------------- readDsInventory ----

/**
 * `readDsInventory(declarationText)` -> `{ rows }`: one row per `DS_COMPONENTS` entry in the
 * declaration's own order, each `{ component, selector, source, story }` verbatim as the
 * declaration carries it. An empty or rowless declaration is refused naming the emptiness.
 *
 * @param {string} declarationText
 * @returns {{ rows: Array<{ component: string, selector: string, source: string, story: string }> }}
 */
export function readDsInventory(declarationText) {
  const handed = requireText(declarationText, 'the declaration text');
  const text = blankComments(handed);
  if (text.trim() === '') {
    throw new Error(
      'the declaration text is empty: DS_COMPONENTS declares zero rows (an empty declaration is refused, not walked)',
    );
  }
  const declarations = text.match(/\bconst\s+DS_COMPONENTS\b/g) ?? [];
  if (declarations.length === 0) {
    throw new Error(
      'the declaration text declares no DS_COMPONENTS constant, so it carries zero rows (a rowless declaration is refused, not walked)',
    );
  }
  if (declarations.length > 1) {
    throw new Error(
      `the declaration text declares DS_COMPONENTS ${String(declarations.length)} times; the inventory is one declaration`,
    );
  }
  const assignment = /\bDS_COMPONENTS\b\s*(?::[^=;]*)?=/.exec(text);
  if (assignment === null) {
    throw new Error(
      'DS_COMPONENTS carries no initialiser, so it declares zero rows (a rowless declaration is refused, not walked)',
    );
  }
  const open = skipWhitespace(text, assignment.index + assignment[0].length);
  if (text[open] !== '[') {
    throw new Error(
      `DS_COMPONENTS is initialised with ${JSON.stringify(text[open] ?? '')} rather than an array literal, so it declares zero rows (an empty declaration is refused, not walked)`,
    );
  }
  const close = findClose(text, open);
  /** @type {Array<{ component: string, selector: string, source: string, story: string }>} */
  const rows = [];
  for (const part of splitTopLevel(text, open + 1, close)) {
    const span = trimSpan(text, part.start, part.end);
    if (span === null) continue;
    if (text[span.start] !== '{') {
      throw new Error(
        `DS_COMPONENTS carries an entry at offset ${span.start} that is not an object literal, so its row cannot be read`,
      );
    }
    const { entries } = parseObject(text, span.start);
    /** @type {Record<string, unknown>} */
    const found = {};
    for (const entry of entries) found[entry.key] = entry;
    /** @type {Record<string, string>} */
    const row = {};
    for (const field of ['component', 'selector', 'source', 'story']) {
      const entry = found[field];
      if (entry === undefined || entry.kind !== 'string') {
        throw new Error(
          `DS_COMPONENTS row ${String(rows.length + 1)} carries no ${field} string${
            entry === undefined
              ? ''
              : ` (read ${entry.kind} ${JSON.stringify(entry.value)})`
          }`,
        );
      }
      row[field] = String(entry.value);
    }
    rows.push(
      /** @type {{ component: string, selector: string, source: string, story: string }} */ (
        row
      ),
    );
  }
  if (rows.length === 0) {
    throw new Error(
      'DS_COMPONENTS declares zero rows: the declaration carries no row, and an empty inventory is refused rather than walked',
    );
  }
  return { rows };
}

// ------------------------------------------------------- readShowcaseInventory ----

/**
 * `readShowcaseInventory(declarationText)` -> `{ rows }`: one row per `SHOWCASE_SURFACES` entry
 * in the declaration's own order, each `{ surface, component, selector, source, story }` verbatim
 * as the declaration carries it. An empty or rowless declaration is refused naming the emptiness.
 *
 * @param {string} declarationText
 * @returns {{ rows: Array<{ surface: string, component: string, selector: string, source: string, story: string }> }}
 */
export function readShowcaseInventory(declarationText) {
  const handed = requireText(declarationText, 'the showcase declaration text');
  const text = blankComments(handed);
  if (text.trim() === '') {
    throw new Error(
      'the showcase declaration text is empty: SHOWCASE_SURFACES declares zero rows (an empty declaration is refused, not walked)',
    );
  }
  const declarations = text.match(/\bconst\s+SHOWCASE_SURFACES\b/g) ?? [];
  if (declarations.length === 0) {
    throw new Error(
      'the showcase declaration text declares no SHOWCASE_SURFACES constant, so it carries zero rows (a rowless declaration is refused, not walked)',
    );
  }
  if (declarations.length > 1) {
    throw new Error(
      `the showcase declaration text declares SHOWCASE_SURFACES ${String(declarations.length)} times; the inventory is one declaration`,
    );
  }
  const assignment = /\bSHOWCASE_SURFACES\b\s*(?::[^=;]*)?=/.exec(text);
  if (assignment === null) {
    throw new Error(
      'SHOWCASE_SURFACES carries no initialiser, so it declares zero rows (a rowless declaration is refused, not walked)',
    );
  }
  const open = skipWhitespace(text, assignment.index + assignment[0].length);
  if (text[open] !== '[') {
    throw new Error(
      `SHOWCASE_SURFACES is initialised with ${JSON.stringify(text[open] ?? '')} rather than an array literal, so it declares zero rows (an empty declaration is refused, not walked)`,
    );
  }
  const close = findClose(text, open);
  const fields = ['surface', 'component', 'selector', 'source', 'story'];
  /** @type {Array<{ surface: string, component: string, selector: string, source: string, story: string }>} */
  const rows = [];
  for (const part of splitTopLevel(text, open + 1, close)) {
    const span = trimSpan(text, part.start, part.end);
    if (span === null) continue;
    if (text[span.start] !== '{') {
      throw new Error(
        `SHOWCASE_SURFACES carries an entry at offset ${span.start} that is not an object literal, so its row cannot be read`,
      );
    }
    const { entries } = parseObject(text, span.start);
    /** @type {Record<string, { key: string, kind: string, value: unknown, raw: string }>} */
    const found = {};
    for (const entry of entries) found[entry.key] = entry;
    /** @type {Record<string, string>} */
    const row = {};
    for (const field of fields) {
      const entry = found[field];
      if (entry === undefined || entry.kind !== 'string') {
        throw new Error(
          `SHOWCASE_SURFACES row ${String(rows.length + 1)} carries no ${field} string${
            entry === undefined
              ? ''
              : ` (read ${entry.kind} ${JSON.stringify(entry.value)})`
          }`,
        );
      }
      row[field] = String(entry.value);
    }
    rows.push(
      /** @type {{ surface: string, component: string, selector: string, source: string, story: string }} */ (
        row
      ),
    );
  }
  if (rows.length === 0) {
    throw new Error(
      'SHOWCASE_SURFACES declares zero rows: the declaration carries no row, and an empty inventory is refused rather than walked',
    );
  }
  return { rows };
}

// ------------------------------------------------------------------ readStory ----

/**
 * Every relative import statement in blanked story text: its specifier and its one named binding.
 *
 * @param {string} text
 * @returns {Array<{ specifier: string, name: string | null, clause: string }>}
 */
function relativeImports(text) {
  /** @type {Array<{ specifier: string, name: string | null, clause: string }>} */
  const found = [];
  const pattern =
    /\bimport\s+(?:type\s+)?([\s\S]*?)\s+from\s*(['"])([^'"]+)\2|\bimport\s*(['"])([^'"]+)\4/g;
  let match;
  while ((match = pattern.exec(text)) !== null) {
    const clause = match[1] ?? '';
    const specifier = match[3] ?? match[5] ?? '';
    if (!specifier.startsWith('./') && !specifier.startsWith('../')) continue;
    let name = null;
    const braces = /\{([\s\S]*)\}/.exec(clause);
    if (braces !== null) {
      const bindings = (braces[1] ?? '')
        .split(',')
        .map((part) => part.trim())
        .filter((part) => part !== '');
      if (bindings.length > 1) {
        throw new Error(
          `the story imports ${String(bindings.length)} bindings from ${JSON.stringify(specifier)} (${bindings.join(', ')}); the contract is one named binding of the row's declaration`,
        );
      }
      if (bindings.length === 1) {
        const binding = bindings[0] ?? '';
        const withoutType = binding.replace(/^type\s+/, '');
        name = withoutType.split(/\s+as\s+/)[0]?.trim() ?? withoutType;
      }
    } else {
      const bare = clause.trim().replace(/^type\s+/, '');
      name = bare === '' ? null : bare;
    }
    found.push({ specifier, name, clause });
  }
  return found;
}

/**
 * Every top-level `export` the story declares: the default meta and each named story export, in
 * the file's own declaration order.
 *
 * @param {string} text
 * @returns {Array<{ kind: string, name: string | null, entries: Array<{ key: string, kind: string, value: unknown, raw: string }> }>}
 */
function storyExports(text) {
  /** @type {Array<{ kind: string, name: string | null, entries: Array<{ key: string, kind: string, value: unknown, raw: string }> }>} */
  const found = [];
  let depth = 0;
  let index = 0;
  while (index < text.length) {
    const character = text[index];
    if (isStringQuote(character)) {
      index = stringEnd(text, index);
      continue;
    }
    if (character === '{' || character === '[' || character === '(') {
      depth += 1;
      index += 1;
      continue;
    }
    if (character === '}' || character === ']' || character === ')') {
      depth -= 1;
      index += 1;
      continue;
    }
    if (depth === 0 && /[\p{ID_Start}$_]/u.test(character ?? '')) {
      const word = wordAt(text, index);
      if (word === 'export') {
        let cursor = skipWhitespace(text, index + word.length);
        const keyword = wordAt(text, cursor);
        if (keyword === 'default') {
          cursor = skipWhitespace(text, cursor + keyword.length);
          if (text[cursor] === '{') {
            const parsed = parseObject(text, cursor);
            found.push({
              kind: 'default',
              name: null,
              entries: parsed.entries,
            });
            index = parsed.end + 1;
            continue;
          }
        } else if (
          keyword === 'const' ||
          keyword === 'let' ||
          keyword === 'var'
        ) {
          cursor = skipWhitespace(text, cursor + keyword.length);
          const name = wordAt(text, cursor);
          if (name !== '') {
            cursor = skipWhitespace(text, cursor + name.length);
            if (text[cursor] === ':') {
              let inner = 0;
              cursor += 1;
              while (cursor < text.length) {
                const next = text[cursor];
                if (next === '{' || next === '[' || next === '(') inner += 1;
                else if (next === '}' || next === ']' || next === ')')
                  inner -= 1;
                else if (next === '=' && inner === 0) break;
                cursor += 1;
              }
            }
            if (text[cursor] === '=') {
              cursor = skipWhitespace(text, cursor + 1);
              if (text[cursor] === '{') {
                const parsed = parseObject(text, cursor);
                found.push({ kind: 'named', name, entries: parsed.entries });
                index = parsed.end + 1;
                continue;
              }
            }
          }
        }
      }
      index += Math.max(word.length, 1);
      continue;
    }
    index += 1;
  }
  return found;
}

/** @param {Array<{ key: string, kind: string, value: unknown, raw: string }>} entries @param {string} key */
function findEntry(entries, key) {
  return entries.find((entry) => entry.key === key) ?? null;
}

/**
 * `readStory(storyText)` -> `{ importSpecifier, importName, storyPath, args, variants }`.
 *
 * `importSpecifier` and `importName` are the one relative import of the shipped declaration;
 * `storyPath` is the story's own path where the file carries it (a `// story: <path>` comment or a
 * meta `storyPath` field), `null` where it does not; `args` is the default export's `args` object
 * verbatim, keys in declaration order, `null` where the default export declares none; and
 * `variants` holds one `{ name, args, override }` row per named story export beside the default
 * export in the file's own declaration order, where `args` is the meta args the variant inherits
 * and `override` is the args object the export declares itself verbatim, `null` where it declares
 * no own args. A file with no named story export is refused naming zero variants.
 *
 * @param {string} storyText
 * @returns {{ importSpecifier: string, importName: string, storyPath: string | null, args: Record<string, unknown> | null, variants: Array<{ name: string, args: Record<string, unknown> | null, override: Record<string, unknown> | null }> }}
 */
export function readStory(storyText) {
  const handed = requireText(storyText, 'the story text');
  const text = blankComments(handed);
  if (text.trim() === '') {
    throw new Error(
      'the story text is empty: it declares no relative import and zero variants',
    );
  }
  const imports = relativeImports(text);
  if (imports.length === 0) {
    throw new Error(
      'the story declares no relative import of its shipped component, so its row cannot be answered',
    );
  }
  if (imports.length > 1) {
    throw new Error(
      `the story declares ${String(imports.length)} relative imports (${imports
        .map((entry) => entry.specifier)
        .join(
          ', ',
        )}); the contract is one relative import of the row's declaration`,
    );
  }
  const first = imports[0];
  if (first === undefined || first.name === null || first.name === '') {
    throw new Error(
      `the story's one relative import (${String(first?.specifier)}) carries no named binding, so no exported name is read`,
    );
  }
  const exported = storyExports(text);
  const defaults = exported.filter((entry) => entry.kind === 'default');
  if (defaults.length === 0) {
    throw new Error(
      'the story declares no default export, so it carries no meta args object',
    );
  }
  if (defaults.length > 1) {
    throw new Error(
      `the story declares ${String(defaults.length)} default exports; the contract is one`,
    );
  }
  const meta = defaults[0];
  /** @type {Record<string, unknown> | null} */
  let args = null;
  if (meta !== undefined) {
    const argsEntry = findEntry(meta.entries, 'args');
    if (argsEntry !== null) {
      if (argsEntry.kind !== 'raw') {
        throw new Error(
          `the story's default export declares args as ${argsEntry.kind} ${JSON.stringify(argsEntry.value)}, which is not an object literal`,
        );
      }
      args = objectLiteralFromRaw(argsEntry.raw);
    }
  }
  /** @type {string | null} */
  let storyPath = null;
  const commentPath = /^\s*\/\/\s*story:\s*(\S+)\s*$/m.exec(handed);
  if (commentPath !== null) storyPath = commentPath[1] ?? null;
  if (storyPath === null && meta !== undefined) {
    const pathEntry = findEntry(meta.entries, 'storyPath');
    if (pathEntry !== null && pathEntry.kind === 'string') {
      storyPath = String(pathEntry.value);
    }
  }
  /** @type {Array<{ name: string, args: Record<string, unknown> | null, override: Record<string, unknown> | null }>} */
  const variants = [];
  for (const entry of exported) {
    if (entry.kind !== 'named' || entry.name === null) continue;
    let override = null;
    const own = findEntry(entry.entries, 'args');
    if (own !== null) {
      if (own.kind !== 'raw') {
        throw new Error(
          `the story's named export ${entry.name} declares args as ${own.kind} ${JSON.stringify(own.value)}, which is not an object literal`,
        );
      }
      override = objectLiteralFromRaw(own.raw);
    }
    variants.push({
      name: entry.name,
      args: args === null ? null : { ...args },
      override,
    });
  }
  if (variants.length === 0) {
    throw new Error(
      'the story declares zero variants: no named story export sits beside the default export, so a default-export-only story is refused rather than answered as one',
    );
  }
  return {
    importSpecifier: first.specifier,
    importName: first.name,
    storyPath,
    args,
    variants,
  };
}

/**
 * The args object one `raw` object-literal value stands for, parsed afresh from that slice. The
 * slice is the object literal's own source text, so parsing it answers the same keys in the same
 * declaration order without keeping any reference into the input text.
 *
 * @param {string} raw
 * @returns {Record<string, unknown>}
 */
function objectLiteralFromRaw(raw) {
  if (raw[0] !== '{') {
    throw new Error(
      `the story declares args as ${JSON.stringify(raw)}, which is not an object literal`,
    );
  }
  return objectValueAt(raw, { start: 0, end: raw.length });
}

// -------------------------------------------------------- readStorybookConfig ----

/**
 * `readStorybookConfig(mainText, previewText)` -> `{ stories, stylesheets }`: the one story glob
 * list read from the configuration text (`stories`, in declaration order) and every stylesheet
 * path the configuration names (`stylesheets`, as the configuration spells them).
 *
 * @param {string} mainText
 * @param {string} previewText
 * @returns {{ stories: string[], stylesheets: string[] }}
 */
export function readStorybookConfig(mainText, previewText) {
  const main = blankComments(
    requireText(mainText, 'the main configuration text'),
  );
  const preview = blankComments(
    requireText(previewText, 'the preview configuration text'),
  );
  /** @type {string[]} */
  const stories = [];
  const storiesMatch = /\bstories\s*:/.exec(main);
  if (storiesMatch !== null) {
    let cursor = skipWhitespace(
      main,
      storiesMatch.index + storiesMatch[0].length,
    );
    if (main[cursor] === '[' || main[cursor] === '{') {
      const close = findClose(main, cursor);
      stories.push(...stringLiteralsIn(main, cursor + 1, close));
    } else if (isStringQuote(main[cursor] ?? '')) {
      const stop = stringEnd(main, cursor);
      stories.push(main.slice(cursor + 1, stop - 1));
    }
  }
  /** @type {string[]} */
  const stylesheets = [];
  for (const config of [main, preview]) {
    for (const value of stringLiteralsIn(config, 0, config.length)) {
      if (/\.css$/i.test(value)) stylesheets.push(value);
    }
  }
  return { stories, stylesheets };
}

// ---------------------------------------------------------------- readTestChain ----

/**
 * One script string split into its commands on `&&` and `;`, quotes respected.
 *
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
 * The whitespace-separated tokens of one command, a quoted run kept as one token.
 *
 * @param {string} command
 * @returns {string[]}
 */
function commandTokens(command) {
  /** @type {string[]} */
  const tokens = [];
  const pattern = /"[^"]*"|'[^']*'|\S+/g;
  let match;
  while ((match = pattern.exec(command)) !== null) tokens.push(match[0]);
  return tokens;
}

/** @param {string} token @returns {string} */
function unquote(token) {
  if (
    token.length >= 2 &&
    (token[0] === '"' || token[0] === "'") &&
    token[token.length - 1] === token[0]
  ) {
    return token.slice(1, -1);
  }
  return token;
}

/**
 * `readTestChain(packageJsonText, panelProjectText)` -> `{ stages, globs, storybookStages }`:
 * every stage of the `test` script and the scripts it calls, in order (`stages`, each parent
 * command followed by the stages of any `npm run <script>` it calls); every test glob the chain
 * reads (`globs`, including the panel test target's `include`); and any stage command naming a
 * Storybook test runner (`storybookStages`).
 *
 * @param {string} packageJsonText
 * @param {string} panelProjectText
 * @returns {{ stages: string[], globs: string[], storybookStages: string[] }}
 */
export function readTestChain(packageJsonText, panelProjectText) {
  const packageJson = parseJsonText(packageJsonText, 'the package.json text');
  const project = parseJsonText(panelProjectText, 'the panel project text');
  const scripts = isObject(packageJson.scripts) ? packageJson.scripts : {};
  /** @type {string[]} */
  const stages = [];
  const visited = new Set();
  /** @param {string} name */
  const expand = (name) => {
    if (visited.has(name)) return;
    visited.add(name);
    const script = scripts[name];
    if (typeof script !== 'string') return;
    for (const command of splitCommands(script)) {
      stages.push(command);
      const call = /^npm\s+run\s+([A-Za-z0-9:._-]+)(?:\s+--.*)?$/.exec(command);
      if (call !== null) expand(call[1] ?? '');
    }
  };
  expand('test');
  /** @type {string[]} */
  const globs = [];
  /** @param {string} glob */
  const pushGlob = (glob) => {
    if (!globs.includes(glob)) globs.push(glob);
  };
  for (const stage of stages) {
    for (const token of commandTokens(stage)) {
      const value = unquote(token);
      const globShaped = /[*?]/.test(value) && /\.(?:test|spec)\./.test(value);
      if (globShaped || value.includes('**/')) pushGlob(value);
    }
  }
  const include = isObject(project?.targets?.test)
    ? project.targets.test.options?.include
    : undefined;
  if (Array.isArray(include)) {
    for (const entry of include) {
      if (typeof entry === 'string') pushGlob(entry);
    }
  }
  /** @type {string[]} */
  const storybookStages = stages.filter(
    (stage) =>
      /test-storybook/i.test(stage) ||
      (/\bstorybook\b/i.test(stage) && /\btest\b/i.test(stage)),
  );
  return { stages, globs, storybookStages };
}

// ------------------------------------------------------------- readDependencyPin ----

/**
 * `readDependencyPin(packageJsonText, packageLockText, packageName)` ->
 * `{ packageJsonRange, lockRootRange, lockedVersion }`: the range `package.json` declares for the
 * package, the range the lock's root manifest declares, and the locked
 * `node_modules/<packageName>` version; each `null` where absent.
 *
 * @param {string} packageJsonText
 * @param {string} packageLockText
 * @param {string} packageName
 * @returns {{ packageJsonRange: string | null, lockRootRange: string | null, lockedVersion: string | null }}
 */
export function readDependencyPin(
  packageJsonText,
  packageLockText,
  packageName,
) {
  const packageJson = parseJsonText(packageJsonText, 'the package.json text');
  const packageLock = parseJsonText(packageLockText, 'the package-lock text');
  if (typeof packageName !== 'string' || packageName === '') {
    throw new Error(
      'readDependencyPin needs the package name it reads the pin for',
    );
  }
  /** @param {unknown} manifest @returns {string | null} */
  const rangeOf = (manifest) => {
    if (!isObject(manifest)) return null;
    for (const block of [
      'dependencies',
      'devDependencies',
      'peerDependencies',
      'optionalDependencies',
    ]) {
      const table = manifest[block];
      if (isObject(table) && typeof table[packageName] === 'string') {
        return table[packageName];
      }
    }
    return null;
  };
  const packageJsonRange = rangeOf(packageJson);
  const rootManifest =
    isObject(packageLock.packages) && isObject(packageLock.packages[''])
      ? packageLock.packages['']
      : packageLock;
  const lockRootRange = rangeOf(rootManifest);
  let lockedVersion = null;
  const installed =
    isObject(packageLock.packages) &&
    isObject(packageLock.packages[`node_modules/${packageName}`])
      ? packageLock.packages[`node_modules/${packageName}`]
      : isObject(packageLock.dependencies) &&
          isObject(packageLock.dependencies[packageName])
        ? packageLock.dependencies[packageName]
        : null;
  if (installed !== null && typeof installed.version === 'string') {
    lockedVersion = installed.version;
  }
  return { packageJsonRange, lockRootRange, lockedVersion };
}

// --------------------------------------------------------------- readPanelPins ----

/**
 * The four budget constants the budget suite declares, read from its own text: the two values of
 * `EXPECTED_INITIAL_BUDGET`, `PRE_MILESTONE_INITIAL_KB`, and `MILESTONE_BUDGET_MOVE` with the
 * ceiling derived the same way the suite derives it — the measurement plus the declared cost,
 * rounded to two decimals.
 *
 * @param {string} text
 * @returns {{ maximumWarning: string | null, maximumError: string | null, preMilestoneInitialKb: number | null, milestoneBudgetMove: { milestone: string | null, costKb: number | null, ceilingKb: number | null } }}
 */
function readBudget(text) {
  /** @type {{ maximumWarning: string | null, maximumError: string | null }} */
  const expected = { maximumWarning: null, maximumError: null };
  /** @type {{ milestone: string | null, costKb: number | null }} */
  const move = { milestone: null, costKb: null };
  /** @param {string} name @returns {Array<{ key: string, kind: string, value: unknown, raw: string }> | null} */
  const objectEntries = (name) => {
    const pattern = new RegExp(`\\b${name}\\s*(?::[^=;]*)?=\\s*\\{`);
    const match = pattern.exec(text);
    if (match === null) return null;
    const open = text.indexOf('{', match.index);
    return parseObject(text, open).entries;
  };
  const expectedEntries = objectEntries('EXPECTED_INITIAL_BUDGET');
  if (expectedEntries !== null) {
    for (const key of /** @type {const} */ ([
      'maximumWarning',
      'maximumError',
    ])) {
      const entry = findEntry(expectedEntries, key);
      if (entry !== null && entry.kind === 'string') {
        expected[key] = String(entry.value);
      }
    }
  }
  let preMilestoneInitialKb = null;
  const preMatch = /\bPRE_MILESTONE_INITIAL_KB\s*=\s*([0-9.]+)\s*;/.exec(text);
  if (preMatch !== null) preMilestoneInitialKb = Number(preMatch[1]);
  const moveEntries = objectEntries('MILESTONE_BUDGET_MOVE');
  if (moveEntries !== null) {
    const milestone = findEntry(moveEntries, 'milestone');
    if (milestone !== null && milestone.kind === 'string') {
      move.milestone = String(milestone.value);
    }
    const cost = findEntry(moveEntries, 'costKb');
    if (
      cost !== null &&
      typeof cost.raw === 'string' &&
      cost.raw.trim() !== ''
    ) {
      const number = Number(cost.raw);
      if (Number.isFinite(number)) move.costKb = number;
    }
  }
  let ceilingKb = null;
  if (
    preMilestoneInitialKb !== null &&
    Number.isFinite(preMilestoneInitialKb) &&
    move.costKb !== null &&
    Number.isFinite(move.costKb)
  ) {
    ceilingKb = Math.round((preMilestoneInitialKb + move.costKb) * 100) / 100;
  }
  return {
    maximumWarning: expected.maximumWarning,
    maximumError: expected.maximumError,
    preMilestoneInitialKb,
    milestoneBudgetMove: { ...move, ceilingKb },
  };
}

/**
 * `readPanelPins(routesText, budgetText, entryMainText, entryHtmlText)` ->
 * `{ panelSurfaces, writtenRoutes, budget, entryImportsStory }`: the names of `PANEL_SURFACES` in
 * order, the written `path: '` literals in order, the four budget constants, and whether the panel
 * entry imports a story file.
 *
 * @param {string} routesText
 * @param {string} budgetText
 * @param {string} entryMainText
 * @param {string} entryHtmlText
 * @returns {{ panelSurfaces: string[], writtenRoutes: string[], budget: { maximumWarning: string | null, maximumError: string | null, preMilestoneInitialKb: number | null, milestoneBudgetMove: { milestone: string | null, costKb: number | null, ceilingKb: number | null } }, entryImportsStory: boolean }}
 */
export function readPanelPins(
  routesText,
  budgetText,
  entryMainText,
  entryHtmlText,
) {
  const routes = blankComments(requireText(routesText, 'the routes text'));
  const budget = blankComments(requireText(budgetText, 'the budget text'));
  const main = blankComments(requireText(entryMainText, 'the entry main text'));
  const html = requireText(entryHtmlText, 'the entry html text');
  const panelSurfaces = stringArrayConstant(routes, 'PANEL_SURFACES');
  /** @type {string[]} */
  const writtenRoutes = [];
  for (const match of routes.matchAll(/\bpath:\s*'([^']*)'/g)) {
    writtenRoutes.push(match[1] ?? '');
  }
  const entryImportsStory =
    /\.stories(?:\.ts)?\b/.test(main) || /\.stories(?:\.ts)?\b/.test(html);
  return {
    panelSurfaces,
    writtenRoutes,
    budget: readBudget(budget),
    entryImportsStory,
  };
}
