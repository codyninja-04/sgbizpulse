import crypto from 'crypto';
import { chromium } from 'playwright-core';
import type { Competitor, CompetitorChange } from '@/lib/types';

// Browser-based homepage scrape. Unlike the fetch-based check used on Vercel,
// this renders JavaScript, so it catches changes on sites that build their
// content client-side. Returns the change to store plus the new snapshot hash.
export async function scrapeWebsite(
  competitor: Competitor
): Promise<{ change: Partial<CompetitorChange> | null; snapshot: string | null }> {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();

  try {
    await page.goto(competitor.website_url, {
      waitUntil: 'domcontentloaded',
      timeout: 15000,
    });

    const content = await page.evaluate(() => {
      const headings = Array.from(document.querySelectorAll('h1, h2, h3'))
        .map((h) => h.textContent?.trim())
        .filter(Boolean);
      const navItems = Array.from(document.querySelectorAll('nav a'))
        .map((a) => a.textContent?.trim())
        .filter(Boolean);
      const hasPricing = document.body.innerText.toLowerCase().includes('pricing');
      return { headings, navItems, hasPricing, title: document.title };
    });

    const snapshot = crypto.createHash('md5').update(JSON.stringify(content)).digest('hex');

    if (!competitor.website_snapshot) {
      // Baseline run, record the snapshot without raising a change.
      return { change: null, snapshot };
    }

    if (snapshot === competitor.website_snapshot) {
      return { change: null, snapshot: null };
    }

    return {
      snapshot,
      change: {
        change_type: 'website_content',
        change_summary: `${competitor.name}'s website content has changed`,
        change_detail: { content, previous_hash: competitor.website_snapshot, new_hash: snapshot },
        source_url: competitor.website_url,
      },
    };
  } catch (err) {
    console.error(`Failed to scrape ${competitor.website_url}:`, err);
    return { change: null, snapshot: null };
  } finally {
    await browser.close();
  }
}
