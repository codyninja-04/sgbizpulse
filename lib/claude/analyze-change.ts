import Anthropic from '@anthropic-ai/sdk';
import type { Competitor, CompetitorChange, Significance } from '@/lib/types';

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY! });

export interface ChangeAnalysis {
  significance: Significance;
  analysis: string;
}

/**
 * Ask Claude to read one detected change and decide how much a Singapore
 * business owner should care, plus a one or two sentence read on why. We keep
 * the output tiny and structured so it can sit inline on a busy timeline.
 *
 * Falls back to a "medium" rating with no commentary if the call fails, so a
 * flaky API never blocks a monitoring run from recording the change itself.
 */
export async function analyzeChange(
  change: Partial<CompetitorChange>,
  competitor: Pick<Competitor, 'name' | 'website_url'>
): Promise<ChangeAnalysis> {
  try {
    const response = await anthropic.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 350,
      system: `You triage competitive intelligence for Singapore SME owners. You are given a single change detected about a competitor. Rate how much it matters and explain why in plain English.

Reply as strict JSON, nothing else:
{"significance":"high|medium|low","analysis":"one or two sentences"}

Use "high" only for things that change a buyer's decision or signal a real strategic move (pricing change, product launch, senior hiring spree, funding news). Use "low" for cosmetic or routine noise. Be concise and never hedge.`,
      messages: [
        {
          role: 'user',
          content: `Competitor: ${competitor.name} (${competitor.website_url})
Change type: ${change.change_type}
Summary: ${change.change_summary}
Detail: ${JSON.stringify(change.change_detail ?? {}).slice(0, 2000)}`,
        },
      ],
    });

    const text = response.content[0].type === 'text' ? response.content[0].text : '';
    const parsed = JSON.parse(extractJson(text)) as ChangeAnalysis;

    const significance: Significance = ['high', 'medium', 'low'].includes(parsed.significance)
      ? parsed.significance
      : 'medium';

    return { significance, analysis: parsed.analysis?.trim() || '' };
  } catch (err) {
    console.error('analyzeChange failed, defaulting to medium:', err);
    return { significance: 'medium', analysis: '' };
  }
}

// Models sometimes wrap JSON in prose or a code fence despite instructions.
// Pull out the first {...} block so a stray sentence does not break parsing.
function extractJson(text: string): string {
  const start = text.indexOf('{');
  const end = text.lastIndexOf('}');
  if (start === -1 || end === -1) return '{}';
  return text.slice(start, end + 1);
}
