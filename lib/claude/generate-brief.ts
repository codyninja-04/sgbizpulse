import Anthropic from '@anthropic-ai/sdk';
import type { Competitor, CompetitorChange } from '@/lib/types';

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY! });

/**
 * Turn a week of detected changes into a short, plain-English market brief.
 * The output is Markdown with a fixed set of headers so BriefRenderer can lay
 * it out consistently and the same shape shows up in the weekly email.
 */
export async function generateWeeklyBrief(
  workspace: { name: string; industry: string | null; own_company_name: string | null },
  changes: CompetitorChange[],
  competitors: Competitor[]
): Promise<string> {
  const changesText = changes
    .map(
      (c) =>
        `[${c.ai_significance?.toUpperCase() ?? 'MEDIUM'}] ${c.change_type} — ${c.change_summary}\nAnalysis: ${c.ai_analysis || 'N/A'}\n`
    )
    .join('\n');

  const response = await anthropic.messages.create({
    model: 'claude-sonnet-4-6',
    max_tokens: 2000,
    system: `You write concise weekly competitive intelligence briefs for Singapore business owners. Be direct and actionable. Focus on signals that matter for business decisions, ignore noise. Reference Singapore's market context where relevant (local consumer behavior, MAS regulations if fintech, government digital push, etc.)

Format with Markdown headers:
## What happened this week
## What it might mean
## One thing to watch
## Your suggested action`,
    messages: [
      {
        role: 'user',
        content: `Company: ${workspace.own_company_name ?? workspace.name} (${workspace.industry ?? 'industry not specified'})
Competitors tracked: ${competitors.map((c) => c.name).join(', ') || 'none yet'}

Changes detected this week:
${changesText || 'No significant changes detected.'}

Write the weekly brief.`,
      },
    ],
  });

  return response.content[0].type === 'text' ? response.content[0].text : '';
}
