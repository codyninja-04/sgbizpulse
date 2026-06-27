import { chromium } from 'playwright-core';
import type { Competitor, CompetitorChange } from '@/lib/types';

// Best-effort job posting monitor. We count roles on the competitor's LinkedIn
// jobs page and compare against the last count we saw. LinkedIn is hostile to
// scraping, so this is intentionally defensive: any failure returns no change
// and a null count, and the caller simply skips updating the baseline.
export async function checkLinkedInJobs(
  competitor: Competitor
): Promise<{ change: Partial<CompetitorChange> | null; jobCount: number | null }> {
  if (!competitor.linkedin_url) return { change: null, jobCount: null };

  const jobsUrl = competitor.linkedin_url.replace(/\/$/, '') + '/jobs/';
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();

  try {
    await page.goto(jobsUrl, { waitUntil: 'domcontentloaded', timeout: 15000 });

    const jobCount = await page.evaluate(() => {
      const cards = document.querySelectorAll('[data-job-id], .job-card-container, li.jobs-search-results__list-item');
      return cards.length;
    });

    const previous = competitor.job_count_last ?? 0;
    if (jobCount === 0 || jobCount === previous) {
      return { change: null, jobCount };
    }

    const delta = jobCount - previous;
    return {
      jobCount,
      change: {
        change_type: delta > 0 ? 'new_job_posting' : 'job_removed',
        change_summary:
          delta > 0
            ? `${competitor.name} posted ${delta} new role${delta === 1 ? '' : 's'}`
            : `${competitor.name} removed ${Math.abs(delta)} role${Math.abs(delta) === 1 ? '' : 's'}`,
        change_detail: { previous_count: previous, new_count: jobCount },
        source_url: jobsUrl,
      },
    };
  } catch (err) {
    console.error(`Failed to check jobs for ${competitor.name}:`, err);
    return { change: null, jobCount: null };
  } finally {
    await browser.close();
  }
}
