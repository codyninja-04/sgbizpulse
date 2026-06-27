// App-facing domain types. These mirror the database rows but are the shapes
// the UI and business logic actually pass around, so the rest of the codebase
// never has to reach into Database['public']['Tables'][...] by hand.

export type ChangeType =
  | 'website_content'
  | 'new_job_posting'
  | 'job_removed'
  | 'news_mention'
  | 'pricing_change'
  | 'product_launch';

export type Significance = 'high' | 'medium' | 'low';

export type Plan = 'free' | 'pro' | 'team';

export interface Workspace {
  id: string;
  owner_id: string;
  created_at: string;
  name: string;
  industry: string | null;
  own_company_name: string | null;
  own_website: string | null;
  plan: Plan;
  email_briefs: boolean;
}

export interface Competitor {
  id: string;
  workspace_id: string;
  created_at: string;
  name: string;
  website_url: string;
  linkedin_url: string | null;
  twitter_handle: string | null;
  description: string | null;
  monitor_website: boolean;
  monitor_jobs: boolean;
  monitor_news: boolean;
  last_monitored_at: string | null;
  website_snapshot: string | null;
  job_count_last: number;
}

export interface CompetitorChange {
  id: string;
  competitor_id: string;
  workspace_id: string;
  detected_at: string;
  change_type: ChangeType;
  change_summary: string;
  change_detail: Record<string, unknown> | null;
  source_url: string | null;
  ai_significance: Significance | null;
  ai_analysis: string | null;
  is_read: boolean;
}

// A change joined with the competitor it belongs to, which is how the
// dashboard and timelines almost always want it.
export interface ChangeWithCompetitor extends CompetitorChange {
  competitor: Pick<Competitor, 'id' | 'name' | 'website_url'>;
}

export interface WeeklyBrief {
  id: string;
  workspace_id: string;
  generated_at: string;
  week_start: string;
  week_end: string;
  brief_markdown: string;
  changes_covered: number;
  was_emailed: boolean;
}

// Plan limits, kept in one place so the UI, the API and the worker all agree
// on what "free" versus "pro" actually means.
export interface PlanLimits {
  competitors: number;
  dailyMonitoring: boolean;
  jobTracking: boolean;
  newsAlerts: boolean;
  emailDelivery: boolean;
}

export const PLAN_LIMITS: Record<Plan, PlanLimits> = {
  free: {
    competitors: 2,
    dailyMonitoring: false,
    jobTracking: false,
    newsAlerts: false,
    emailDelivery: false,
  },
  pro: {
    competitors: 10,
    dailyMonitoring: true,
    jobTracking: true,
    newsAlerts: true,
    emailDelivery: true,
  },
  team: {
    competitors: 25,
    dailyMonitoring: true,
    jobTracking: true,
    newsAlerts: true,
    emailDelivery: true,
  },
};

export const CHANGE_TYPE_LABEL: Record<ChangeType, string> = {
  website_content: 'Website change',
  new_job_posting: 'New job posting',
  job_removed: 'Job removed',
  news_mention: 'Press mention',
  pricing_change: 'Pricing change',
  product_launch: 'Product launch',
};
