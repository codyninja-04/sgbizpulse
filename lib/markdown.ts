// A deliberately tiny Markdown layer. The brief only ever uses ## headers,
// paragraphs, - bullet lists and **bold**, so a full parser would be overkill
// and another dependency. parseBrief feeds the React renderer; renderBriefHtml
// produces the inline-styled HTML the weekly email needs.

export type Block =
  | { type: 'heading'; text: string }
  | { type: 'paragraph'; spans: Span[] }
  | { type: 'list'; items: Span[][] };

export type Span = { text: string; bold: boolean };

/** Split **bold** runs out of a line into styled spans. */
export function parseInline(line: string): Span[] {
  const spans: Span[] = [];
  const parts = line.split(/(\*\*[^*]+\*\*)/g);
  for (const part of parts) {
    if (!part) continue;
    if (part.startsWith('**') && part.endsWith('**')) {
      spans.push({ text: part.slice(2, -2), bold: true });
    } else {
      spans.push({ text: part, bold: false });
    }
  }
  return spans;
}

export function parseBrief(markdown: string): Block[] {
  const lines = markdown.replace(/\r\n/g, '\n').split('\n');
  const blocks: Block[] = [];
  let listBuffer: Span[][] = [];

  const flushList = () => {
    if (listBuffer.length) {
      blocks.push({ type: 'list', items: listBuffer });
      listBuffer = [];
    }
  };

  for (const raw of lines) {
    const line = raw.trimEnd();
    if (!line.trim()) {
      flushList();
      continue;
    }
    if (line.startsWith('## ')) {
      flushList();
      blocks.push({ type: 'heading', text: line.slice(3).trim() });
    } else if (line.startsWith('# ')) {
      flushList();
      blocks.push({ type: 'heading', text: line.slice(2).trim() });
    } else if (/^[-*]\s+/.test(line.trim())) {
      listBuffer.push(parseInline(line.trim().replace(/^[-*]\s+/, '')));
    } else {
      flushList();
      blocks.push({ type: 'paragraph', spans: parseInline(line.trim()) });
    }
  }
  flushList();
  return blocks;
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function spansToHtml(spans: Span[]): string {
  return spans
    .map((s) => (s.bold ? `<strong>${escapeHtml(s.text)}</strong>` : escapeHtml(s.text)))
    .join('');
}

/** Inline-styled HTML for the weekly email, no external stylesheet. */
export function renderBriefHtml(markdown: string): string {
  return parseBrief(markdown)
    .map((block) => {
      if (block.type === 'heading') {
        return `<h2 style="font-size:15px;margin:20px 0 6px;color:#0f172a">${escapeHtml(block.text)}</h2>`;
      }
      if (block.type === 'list') {
        const items = block.items.map((i) => `<li>${spansToHtml(i)}</li>`).join('');
        return `<ul style="margin:0 0 8px;padding-left:18px">${items}</ul>`;
      }
      return `<p style="margin:0 0 10px">${spansToHtml(block.spans)}</p>`;
    })
    .join('');
}
