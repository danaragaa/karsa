const AMBIGUOUS_LATEX_MACROS = new Set([
  'bar', 'because', 'begin', 'beta', 'big', 'bigcap', 'bigcup', 'bigoplus',
  'bigotimes', 'binom', 'bmod', 'boldsymbol', 'bot', 'bottomrule', 'box',
  'boxed', 'brace', 'brack', 'bullet', 'backslash',
  'fbox', 'flat', 'forall', 'frac', 'frown',
  'nabla', 'natural', 'ne', 'nearrow', 'neg', 'neq', 'nexists', 'ngeq', 'ni',
  'nleq', 'not', 'notin', 'nsubset', 'nsubseteq', 'nu', 'nwarrow',
  'rangle', 'rceil', 'rfloor', 'rho', 'right', 'rightarrow', 'Rightarrow',
  'rightleftarrows', 'rm', 'rule',
  'tan', 'tanh', 'tau', 'text', 'textbackslash', 'textbf', 'textcolor',
  'textit', 'textrm', 'textstyle', 'texttt', 'tfrac', 'therefore', 'theta',
  'tilde', 'times', 'to', 'top', 'triangle', 'triangledown', 'triangleleft',
  'triangleright',
]);

/** Convert curly quotes used as JSON key/value delimiters without altering inner quotes. */
export function normalizeDelimiterCurlyQuotes(text: string): string {
  let out = '';
  let inAscii = false;
  let inCurly = false;
  let lastStruct = '';

  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    if (inAscii) {
      if (ch === '\\' && i + 1 < text.length) { out += ch + text[i + 1]; i += 1; continue; }
      if (ch === '"') { inAscii = false; lastStruct = '"'; }
      out += ch;
      continue;
    }
    if (inCurly) {
      if (ch === '\\' && i + 1 < text.length) { out += ch + text[i + 1]; i += 1; continue; }
      if (ch === '”') {
        const nextNonWs = text.slice(i + 1).match(/^\s*([^\s])/)?.[1] ?? '';
        if (!nextNonWs || '[:,}\\]]'.includes(nextNonWs)) {
          inCurly = false;
          lastStruct = '"';
          out += '"';
          continue;
        }
      }
      out += ch === '"' ? '\\"' : ch;
      continue;
    }
    if (ch === '/' && text[i + 1] === '/') {
      const nl = text.indexOf('\n', i + 2);
      if (nl === -1) break;
      out += '\n';
      i = nl;
      continue;
    }
    if (ch === '/' && text[i + 1] === '*') {
      const end = text.indexOf('*/', i + 2);
      if (end === -1) break;
      i = end + 1;
      continue;
    }
    if (ch === '"') { inAscii = true; out += '"'; continue; }
    if ((ch === '“' || ch === '”') && (!lastStruct || '{[:,'.includes(lastStruct))) {
      inCurly = true;
      out += '"';
      continue;
    }
    if (!/\s/.test(ch)) lastStruct = ch;
    out += ch;
  }
  return out;
}

function escapeInsideJsonString(text: string, i: number): { chunk: string; nextIndex: number; closed: boolean } {
  const ch = text[i];
  if (ch === '"') return { chunk: '"', nextIndex: i + 1, closed: true };
  if (ch === '\r') return { chunk: '\\n', nextIndex: text[i + 1] === '\n' ? i + 2 : i + 1, closed: false };
  if (ch === '\n') return { chunk: '\\n', nextIndex: i + 1, closed: false };
  if (ch === '\t') return { chunk: '\\t', nextIndex: i + 1, closed: false };
  if (ch.charCodeAt(0) < 0x20) return { chunk: '', nextIndex: i + 1, closed: false };

  if (ch !== '\\') return { chunk: ch, nextIndex: i + 1, closed: false };

  const next = text[i + 1];
  if (!next) return { chunk: '\\\\', nextIndex: i + 1, closed: false };
  if (next === '\\' || next === '"' || next === '/') {
    return { chunk: '\\' + next, nextIndex: i + 2, closed: false };
  }
  if (next === 'u') {
    const hex = text.slice(i + 2, i + 6);
    return /^[0-9a-fA-F]{4}$/.test(hex)
      ? { chunk: '\\u' + hex, nextIndex: i + 6, closed: false }
      : { chunk: '\\\\', nextIndex: i + 1, closed: false };
  }
  if ('bfnrt'.includes(next)) {
    if (next === 'r' && text.slice(i + 2, i + 4) === '\\n') {
      return { chunk: '\\r', nextIndex: i + 2, closed: false };
    }
    const macro = /^[A-Za-z]+/.exec(text.slice(i + 1))?.[0] ?? '';
    return AMBIGUOUS_LATEX_MACROS.has(macro)
      ? { chunk: '\\\\', nextIndex: i + 1, closed: false }
      : { chunk: '\\' + next, nextIndex: i + 2, closed: false };
  }
  return { chunk: '\\\\', nextIndex: i + 1, closed: false };
}

/** Escape raw control characters, single-backslash LaTeX commands, and invalid JSON escapes inside strings. */
export function repairStringLiterals(text: string): string {
  let out = '';
  let inString = false;
  let i = 0;

  while (i < text.length) {
    if (!inString) {
      if (text[i] === '"') inString = true;
      out += text[i];
      i += 1;
      continue;
    }
    const step = escapeInsideJsonString(text, i);
    out += step.chunk;
    if (step.closed) inString = false;
    i = step.nextIndex;
  }
  return out;
}
