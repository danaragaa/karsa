export type TableAlign = 'left' | 'center' | 'right';

export type MarkdownBlock =
  | { kind: 'display_math'; latex: string }
  | { kind: 'table'; header: string[]; align: TableAlign[]; rows: string[][] }
  | { kind: 'ul'; items: string[] }
  | { kind: 'ol'; items: string[] }
  | { kind: 'paragraph'; lines: string[] };

const CALLOUT_GUARD_RE =
  /^(?:[-•]\s*)?(?:\*\*|\*)?(?:(?:Analisis\s+)?Pengecoh|Jebakan(?:\s+Umum|\s+Opsi)?)(?:\*\*|\*)?\s*:/i;
const UL_ITEM_RE = /^\s*(?:[-•]|\*(?=\s))\s+(.+)$/;
const OL_ITEM_RE = /^\s*\d+[.)]\s+(.+)$/;
const SEP_CELL_RE = /^:?-{2,}:?$/;
const STANDALONE_MATH_RE = /^(?:\$\$(?!\$)([\s\S]+?)\$\$|\\\[([\s\S]+?)\\\])$/;

export function splitTableCells(line: string): string[] | null {
  const trimmed = line.trim();
  if (!trimmed.includes('|')) return null;

  const cells: string[] = [];
  let buf = '';
  let inDollar = false;
  let inDoubleDollar = false;
  let inParenMath = false;
  let inBracketMath = false;
  let inCode = false;
  let unescapedPipes = 0;

  for (let i = 0; i < trimmed.length; i += 1) {
    const ch = trimmed[i];
    const next = trimmed[i + 1] ?? '';

    if (ch === '\\') {
      if (!inCode && next === '(') {
        inParenMath = true;
        buf += '\\(';
        i += 1;
        continue;
      }
      if (!inCode && next === ')') {
        inParenMath = false;
        buf += '\\)';
        i += 1;
        continue;
      }
      if (!inCode && next === '[') {
        inBracketMath = true;
        buf += '\\[';
        i += 1;
        continue;
      }
      if (!inCode && next === ']') {
        inBracketMath = false;
        buf += '\\]';
        i += 1;
        continue;
      }
      if (!inCode && !inDollar && !inDoubleDollar && !inParenMath && !inBracketMath && next === '|') {
        buf += '|';
        i += 1;
        continue;
      }
      if (next) {
        buf += ch + next;
        i += 1;
        continue;
      }
    }

    if (ch === '`' && !inDollar && !inDoubleDollar && !inParenMath && !inBracketMath) {
      inCode = !inCode;
      buf += ch;
      continue;
    }

    if (!inCode && !inParenMath && !inBracketMath && ch === '$') {
      if (next === '$' && !inDollar) {
        inDoubleDollar = !inDoubleDollar;
        buf += '$$';
        i += 1;
        continue;
      }
      if (!inDoubleDollar) {
        inDollar = !inDollar;
        buf += ch;
        continue;
      }
    }

    const insideProtected = inCode || inDollar || inDoubleDollar || inParenMath || inBracketMath;
    if (ch === '|' && !insideProtected) {
      unescapedPipes += 1;
      cells.push(buf.trim());
      buf = '';
      continue;
    }

    buf += ch;
  }

  cells.push(buf.trim());
  if (unescapedPipes === 0) return null;

  if (trimmed.startsWith('|') && cells[0] === '') cells.shift();
  if (trimmed.endsWith('|') && !trimmed.endsWith('\\|') && cells[cells.length - 1] === '') {
    cells.pop();
  }

  return cells.length >= 2 ? cells : null;
}

function parseSeparatorRow(line: string, expectedCols: number): TableAlign[] | null {
  const cells = splitTableCells(line);
  if (!cells || cells.length !== expectedCols) return null;
  const aligns: TableAlign[] = [];
  for (const cell of cells) {
    const compact = cell.replace(/\s+/g, '');
    if (!SEP_CELL_RE.test(compact)) return null;
    const left = compact.startsWith(':');
    const right = compact.endsWith(':');
    aligns.push(left && right ? 'center' : right ? 'right' : 'left');
  }
  return aligns;
}

function normalizeRow(cells: string[], colCount: number): string[] {
  if (cells.length === colCount) return cells;
  if (cells.length > colCount) return cells.slice(0, colCount);
  return [...cells, ...Array<string>(colCount - cells.length).fill('')];
}

export function parseMarkdownBlocks(text: string): MarkdownBlock[] {
  const lines = text.replace(/\r\n?/g, '\n').split('\n');
  const blocks: MarkdownBlock[] = [];
  let i = 0;

  while (i < lines.length) {
    const raw = lines[i];
    const trimmed = raw.trim();
    if (!trimmed) {
      i += 1;
      continue;
    }

    const mathMatch = STANDALONE_MATH_RE.exec(trimmed);
    if (mathMatch) {
      blocks.push({ kind: 'display_math', latex: (mathMatch[1] ?? mathMatch[2] ?? '').trim() });
      i += 1;
      continue;
    }

    if (i + 1 < lines.length) {
      const headerCells = splitTableCells(trimmed);
      if (headerCells) {
        const align = parseSeparatorRow(lines[i + 1], headerCells.length);
        if (align) {
          const rows: string[][] = [];
          i += 2;
          while (i < lines.length && lines[i].trim()) {
            const rowCells = splitTableCells(lines[i]);
            if (!rowCells) break;
            rows.push(normalizeRow(rowCells, headerCells.length));
            i += 1;
          }
          blocks.push({ kind: 'table', header: headerCells, align, rows });
          continue;
        }
      }
    }

    if (!CALLOUT_GUARD_RE.test(trimmed) && UL_ITEM_RE.test(raw)) {
      const items: string[] = [];
      while (i < lines.length) {
        const line = lines[i];
        const m = !CALLOUT_GUARD_RE.test(line.trim()) ? UL_ITEM_RE.exec(line) : null;
        if (!m) break;
        items.push(m[1].trim());
        i += 1;
      }
      blocks.push({ kind: 'ul', items });
      continue;
    }

    if (OL_ITEM_RE.test(raw)) {
      const items: string[] = [];
      while (i < lines.length) {
        const m = OL_ITEM_RE.exec(lines[i]);
        if (m) {
          items.push(m[1].trim());
          i += 1;
          continue;
        }
        if (!lines[i].trim() && i + 1 < lines.length && OL_ITEM_RE.test(lines[i + 1])) {
          i += 1;
          continue;
        }
        break;
      }
      blocks.push({ kind: 'ol', items });
      continue;
    }

    const paraLines: string[] = [];
    while (i < lines.length) {
      const cur = lines[i];
      const curTrimmed = cur.trim();
      if (!curTrimmed) break;
      if (STANDALONE_MATH_RE.test(curTrimmed)) break;
      if (!CALLOUT_GUARD_RE.test(curTrimmed) && UL_ITEM_RE.test(cur)) break;
      if (OL_ITEM_RE.test(cur)) break;
      if (i + 1 < lines.length) {
        const maybeHeader = splitTableCells(curTrimmed);
        if (maybeHeader && parseSeparatorRow(lines[i + 1], maybeHeader.length)) break;
      }
      paraLines.push(cur);
      i += 1;
    }
    if (paraLines.length > 0) {
      blocks.push({ kind: 'paragraph', lines: paraLines });
    }
  }

  return blocks;
}
