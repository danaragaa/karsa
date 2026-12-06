import { Fragment, type ReactNode } from 'react';
import 'katex/dist/katex.min.css';
import {
  renderLatexToHtml,
  tokenizeBlockMath,
  tokenizeInline,
} from '../../utils/math-tokenizer';

interface MathTextProps {
  text: string;
  inline?: boolean;
  spaced?: boolean;
  className?: string;
}

const CALLOUT_PREFIX_RE =
  /^(?:[-•]\s*)?(?:\*\*|\*)?((?:Analisis\s+)?Pengecoh|Jebakan(?:\s+Umum|\s+Opsi)?)(?:\*\*|\*)?\s*:(?:\*\*|\*)?\s*(.*)$/i;
const STEP_PREFIX_RE =
  /^(?:[-•]\s*)?(?:\*\*|\*)?((?:Langkah|Tahap)\s+\d+(?:\s*\([^):\n]+\))?|Kesimpulan|Jawaban(?:\s+Akhir|\s+Benar)?)(?:\*\*|\*)?\s*:(?:\*\*|\*)?\s*(.*)$/i;

function renderInline(segment: string, keyPrefix: string): ReactNode[] {
  return tokenizeInline(segment).map((tok, idx) => {
    const key = `${keyPrefix}-${idx}`;
    if (tok.kind === 'math') {
      const html = renderLatexToHtml(tok.latex, tok.display);
      return <span key={key} dangerouslySetInnerHTML={{ __html: html }} />;
    }
    if (tok.kind === 'link') {
      return (
        <a
          key={key}
          href={tok.href}
          target="_blank"
          rel="noopener noreferrer"
          onClick={(e) => e.stopPropagation()}
          className="text-[#4F46E5] underline decoration-[#4F46E5]/50 underline-offset-2 [overflow-wrap:anywhere] break-words"
        >
          {tok.label}
        </a>
      );
    }
    if (tok.kind === 'bold') {
      return (
        <strong key={key} className="font-semibold text-[#1D2042]">
          {renderInline(tok.inner, `${key}-b`)}
        </strong>
      );
    }
    if (tok.kind === 'italic') {
      return <em key={key}>{renderInline(tok.inner, `${key}-i`)}</em>;
    }
    if (tok.kind === 'code') {
      return (
        <span
          key={key}
          className="font-medium text-[#1D2042] bg-[#E4E9F7]/70 px-1 rounded"
        >
          {tok.inner}
        </span>
      );
    }
    return tok.value;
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
    return (
      <span
        className={['min-w-0 max-w-full [overflow-wrap:anywhere]', className]
          .filter(Boolean)
          .join(' ')}
      >
        {renderInline(text, 'in')}
      </span>
    );
  }

  const chunks = tokenizeBlockMath(text);
  const nodes: ReactNode[] = [];

  chunks.forEach((chunk, chunkIdx) => {
    if (chunk.kind === 'display_math') {
      const html = renderLatexToHtml(chunk.latex, true);
      nodes.push(
        <div
          key={`bm-${chunkIdx}`}
          className={
            spaced
              ? 'my-3 max-w-full overflow-x-auto no-scrollbar py-1.5'
              : 'my-2.5 max-w-full overflow-x-auto no-scrollbar py-1'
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

    const trimmed = chunk.content.replace(/^\n+|\n+$/g, '');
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
    <div
      className={[
        'space-y-3 min-w-0 max-w-full [overflow-wrap:anywhere]',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {nodes}
    </div>
  );
}
