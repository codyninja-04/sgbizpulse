import crypto from 'crypto';
import type { Competitor, CompetitorChange } from '@/lib/types';

// Lightweight, fetch-based homepage check. This is what runs on Vercel (no
// browser), so we settle for raw HTML rather than a rendered page. The Railway
// worker does the richer Playwright version for sites that need JS to render.

interface Extracted {
  title: string;
  headings: string[];
  hasPricing: boolean;
}

function extractContent(html: string): Extracted {
  const title = (html.match(/<title[^>]*>([^<]*)<\/title>/i)?.[1] ?? '').trim();

  const headings: string[] = [];
  const headingRe = /<h[1-3][^>]*>([\s\S]*?)<\/h[1-3]>/gi;
  let m: RegExpExecArray | null;
  while ((m = headingRe.exec(html)) && headings.length < 40) {
    const text = m[1].replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
    if (text) headings.push(text);
  }

  const hasPricing = /pricing|plans?\b|\$\d/i.test(html);
  return { title, headings, hasPricing };
}

/**
 * Fetch the homepage, hash the meaningful parts, and emit a change event when
 * the hash differs from the last snapshot. Returns the change to store plus the
 * new snapshot hash for the caller to persist on the competitor row.
 */
export async function checkWebsiteChange(
  competitor: Competitor
): Promise<{ change: Partial<CompetitorChange> | null; snapshot: string | null }> {
  try {
    const res = await fetch(competitor.website_url, {
      headers: { 'User-Agent': 'SGBizPulse-Monitor/1.0 (+https://sgbizpulse.com)' },
      signal: AbortSignal.timeout(15000),
    });
    if (!res.ok) return { change: null, snapshot: null };

    const html = await res.text();
    const content = extractContent(html);
    const snapshot = crypto.createHash('md5').update(JSON.stringify(content)).digest('hex');

    // First ever check: record the baseline, but do not raise a "changed" alert.
    if (!competitor.website_snapshot) {
      return { change: null, snapshot };
    }

    if (snapshot === competitor.website_snapshot) {
      return { change: null, snapshot: null };
    }

    return {
      snapshot,
      change: {
        change_type: 'website_content',
        change_summary: `${competitor.name}'s homepage content changed`,
        change_detail: {
          title: content.title,
          headings: content.headings,
          has_pricing: content.hasPricing,
          previous_hash: competitor.website_snapshot,
          new_hash: snapshot,
        },
        source_url: competitor.website_url,
      },
    };
  } catch (err) {
    console.error(`Website check failed for ${competitor.website_url}:`, err);
    return { change: null, snapshot: null };
  }
}
