import { Fragment, type ReactNode } from 'react';
import katex from 'katex';
import 'katex/dist/katex.min.css';

interface MathTextProps {
  text: string;
  inline?: boolean;
  spaced?: boolean;
  className?: string;
}

const INLINE_TOKEN_RE = /(\$[^$\n]+\$|\*\*[^*\n]+\*\*|\*[^*\n]+\*|`[^`\n]+`)/g;
const BLOCK_MATH_RE = /(\$\$[\s\S]+?\$\$)/g;
const CALLOUT_PREFIX_RE =
  /^(?:[-•]\s*)?(?:\*\*|\*)?((?:Analisis\s+)?Pengecoh|Jebakan(?:\s+Umum|\s+Opsi)?)(?:\*\*|\*)?\s*:(?:\*\*|\*)?\s*(.*)$/i;
const STEP_PREFIX_RE =
  /^(?:[-•]\s*)?(?:\*\*|\*)?((?:Langkah|Tahap)\s+\d+(?:\s*\([^):\n]+\))?|Kesimpulan|Jawaban(?:\s+Akhir|\s+Benar)?)(?:\*\*|\*)?\s*:(?:\*\*|\*)?\s*(.*)$/i;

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

function renderSpacedBlock(line: string, key: string): ReactNode {
  const calloutMatch = CALLOUT_PREFIX_RE.exec(line);
  if (calloutMatch) {
    const [, label, body] = calloutMatch;
    return (
      <div
        key={key}
        className="rounded-xl bg-[#FFF7ED] border-l-4 border-[#D97706]/75 px-3.5 py-2.5 text-[15px] leading-[1.7] text-[#1D2042]"
      >
        <strong className="font-semibold text-[#92400E]">{label}:</strong>
        {body ? <> {renderInline(body, key)}</> : null}
      </div>
    );
  }

  const stepMatch = STEP_PREFIX_RE.exec(line);
  if (stepMatch) {
    const [, label, body] = stepMatch;
    return (
      <p key={key} className="text-[15px] leading-[1.7]">
        <strong className="font-semibold text-[#1D2042]">{label}:</strong>
        {body ? <> {renderInline(body, key)}</> : null}
      </p>
    );
  }

  return (
    <p key={key} className="text-[15px] leading-[1.7]">
      {renderInline(line, key)}
    </p>
  );
}

export function MathText({
  text,
  inline = false,
  spaced = false,
  className,
}: MathTextProps) {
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
        <div
          key={`bm-${chunkIdx}`}
          className={
            spaced
              ? 'my-3 overflow-x-auto no-scrollbar py-1.5'
              : 'my-2.5 overflow-x-auto no-scrollbar py-1'
          }
        >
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

    if (spaced) {
      trimmed.split(/\n+/).forEach((rawLine, lineIdx) => {
        const line = rawLine.trim();
        if (!line) return;
        nodes.push(renderSpacedBlock(line, `sp-${chunkIdx}-${lineIdx}`));
      });
      return;
    }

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
