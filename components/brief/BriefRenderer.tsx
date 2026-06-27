import { parseBrief } from '@/lib/markdown';
import type { Span } from '@/lib/markdown';

// Renders the Markdown brief with our own tiny parser, so we control exactly
// how the four sections look and avoid pulling in a Markdown library.
export function BriefRenderer({ markdown }: { markdown: string }) {
  const blocks = parseBrief(markdown);

  return (
    <div className="space-y-4">
      {blocks.map((block, i) => {
        if (block.type === 'heading') {
          return (
            <h2
              key={i}
              className="pt-2 font-mono text-sm uppercase tracking-widest text-opportunity"
            >
              {block.text}
            </h2>
          );
        }
        if (block.type === 'list') {
          return (
            <ul key={i} className="space-y-1.5">
              {block.items.map((item, j) => (
                <li key={j} className="flex gap-2 text-sm leading-relaxed text-slate-300">
                  <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-slate-500" />
                  <span>{renderSpans(item)}</span>
                </li>
              ))}
            </ul>
          );
        }
        return (
          <p key={i} className="text-sm leading-relaxed text-slate-300">
            {renderSpans(block.spans)}
          </p>
        );
      })}
    </div>
  );
}

function renderSpans(spans: Span[]) {
  return spans.map((s, i) =>
    s.bold ? (
      <strong key={i} className="font-semibold text-slate-100">
        {s.text}
      </strong>
    ) : (
      <span key={i}>{s.text}</span>
    )
  );
}
