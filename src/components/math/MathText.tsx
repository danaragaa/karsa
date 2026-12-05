import { Fragment, type ReactNode } from 'react';
import katex from 'katex';
import 'katex/dist/katex.min.css';

interface MathTextProps {
  text: string;
  inline?: boolean;
  className?: string;
}

const INLINE_TOKEN_RE = /(\$[^$\n]+\$|\*\*[^*\n]+\*\*|\*[^*\n]+\*|`[^`\n]+`)/g;
const BLOCK_MATH_RE = /(\$\$[\s\S]+?\$\$)/g;

function renderInline(segment: string, keyPrefix: string): ReactNode[] {
  return segment.split(INLINE_TOKEN_RE).map((token, idx) => {
    const key = `${keyPrefix}-${idx}`;
    if (token.startsWith('$') && token.endsWith('$') && token.length > 2) {
      const html = katex.renderToString(token.slice(1, -1), {
        displayMode: false,
        throwOnError: false,
      });
      return <span key={key} dangerouslySetInnerHTML={{ __html: html }} />;
    }
    if (token.startsWith('**') && token.endsWith('**') && token.length > 4) {
      return (
        <strong key={key} className="font-semibold text-[#1D2042]">
          {token.slice(2, -2)}
        </strong>
      );
    }
    if (token.startsWith('*') && token.endsWith('*') && token.length > 2) {
      return <em key={key}>{token.slice(1, -1)}</em>;
    }
    if (token.startsWith('`') && token.endsWith('`') && token.length > 2) {
      return (
        <span
          key={key}
          className="font-medium text-[#1D2042] bg-[#E4E9F7]/70 px-1 rounded"
        >
          {token.slice(1, -1)}
        </span>
      );
    }
    return token;
  });
}

export function MathText({ text, inline = false, className }: MathTextProps) {
  if (inline) {
    return <span className={className}>{renderInline(text, 'in')}</span>;
  }

  const chunks = text.split(BLOCK_MATH_RE);
  const nodes: ReactNode[] = [];

  chunks.forEach((chunk, chunkIdx) => {
    if (chunk.startsWith('$$') && chunk.endsWith('$$') && chunk.length > 4) {
      const html = katex.renderToString(chunk.slice(2, -2).trim(), {
        displayMode: true,
        throwOnError: false,
      });
      nodes.push(
        <div key={`bm-${chunkIdx}`} className="my-2.5 overflow-x-auto py-1">
          <div
            className="w-fit min-w-full text-center"
            dangerouslySetInnerHTML={{ __html: html }}
          />
        </div>,
      );
      return;
    }

    const trimmed = chunk.replace(/^\n+|\n+$/g, '');
    if (!trimmed) return;

    trimmed.split(/\n{2,}/).forEach((paragraph, paraIdx) => {
      if (!paragraph.trim()) return;
      const lines = paragraph.split('\n');
      nodes.push(
        <p
          key={`p-${chunkIdx}-${paraIdx}`}
          className="text-[15px] leading-relaxed"
        >
          {lines.map((line, lineIdx) => (
            <Fragment key={`l-${lineIdx}`}>
              {lineIdx > 0 && <br />}
              {renderInline(line, `t-${chunkIdx}-${paraIdx}-${lineIdx}`)}
            </Fragment>
          ))}
        </p>,
      );
    });
  });

  return (
    <div className={['space-y-3', className].filter(Boolean).join(' ')}>
      {nodes}
    </div>
  );
}
