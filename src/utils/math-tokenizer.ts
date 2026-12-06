import katex from 'katex';

export type BlockMathToken =
  | { kind: 'display_math'; latex: string }
  | { kind: 'text'; content: string };

export type InlineToken =
  | { kind: 'math'; latex: string; display: boolean }
  | { kind: 'bold'; inner: string }
  | { kind: 'italic'; inner: string }
  | { kind: 'code'; inner: string }
  | { kind: 'text'; value: string };

const BLOCK_MATH_RE = /(\$\$(?!\$)[\s\S]+?\$\$|\\\[[\s\S]+?\\\])/g;

const INLINE_TOKEN_RE =
  /(\$\$(?!\$)[\s\S]+?\$\$|\\\[[\s\S]+?\\\]|\\\([\s\S]+?\\\)|(?<!\\)\$(?!\s)(?:[^$\\\n]|\\.)+?(?<![\\\s])\$(?!\d)|\*\*[^*\n]+\*\*|\*[^*\n]+\*|`[^`\n]+`)/g;

const CURRENCY_INNER_RE = /^\d[\d.,]*\s+[A-Za-z]{2,}|\b(?:US|AU|CA|HK|SG|NZ)$/;

export function tokenizeBlockMath(text: string): BlockMathToken[] {
  return text.split(BLOCK_MATH_RE).reduce<BlockMathToken[]>((acc, chunk) => {
    if (!chunk) return acc;
    const isDollarBlock =
      chunk.startsWith('$$') && chunk.endsWith('$$') && chunk.length > 4;
    const isBracketBlock =
      chunk.startsWith('\\[') && chunk.endsWith('\\]') && chunk.length > 4;

    if (isDollarBlock || isBracketBlock) {
      acc.push({ kind: 'display_math', latex: chunk.slice(2, -2).trim() });
    } else {
      acc.push({ kind: 'text', content: chunk });
    }
    return acc;
  }, []);
}

export function tokenizeInline(segment: string): InlineToken[] {
  return segment.split(INLINE_TOKEN_RE).reduce<InlineToken[]>((acc, token) => {
    if (!token) return acc;

    const isDollarBlock =
      token.startsWith('$$') && token.endsWith('$$') && token.length > 4;
    const isBracketBlock =
      token.startsWith('\\[') && token.endsWith('\\]') && token.length > 4;
    if (isDollarBlock || isBracketBlock) {
      acc.push({ kind: 'math', latex: token.slice(2, -2).trim(), display: false });
      return acc;
    }

    if (token.startsWith('\\(') && token.endsWith('\\)') && token.length > 4) {
      acc.push({ kind: 'math', latex: token.slice(2, -2).trim(), display: false });
      return acc;
    }

    if (token.startsWith('$') && token.endsWith('$') && token.length >= 3) {
      const inner = token.slice(1, -1).trim();
      if (CURRENCY_INNER_RE.test(inner)) {
        acc.push({ kind: 'text', value: token });
      } else {
        acc.push({ kind: 'math', latex: inner, display: false });
      }
      return acc;
    }

    if (token.startsWith('**') && token.endsWith('**') && token.length > 4) {
      acc.push({ kind: 'bold', inner: token.slice(2, -2) });
      return acc;
    }

    if (token.startsWith('*') && token.endsWith('*') && token.length > 2) {
      acc.push({ kind: 'italic', inner: token.slice(1, -1) });
      return acc;
    }

    if (token.startsWith('`') && token.endsWith('`') && token.length > 2) {
      acc.push({ kind: 'code', inner: token.slice(1, -1) });
      return acc;
    }

    acc.push({ kind: 'text', value: token });
    return acc;
  }, []);
}

export function renderLatexToHtml(latex: string, displayMode: boolean): string {
  return katex.renderToString(latex, {
    displayMode,
    throwOnError: false,
    strict: false,
  });
}
