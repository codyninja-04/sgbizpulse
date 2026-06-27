create extension if not exists "uuid-ossp";

create table workspaces (
  id uuid primary key default uuid_generate_v4(),
  owner_id uuid not null references auth.users(id),
  created_at timestamptz default now(),
  name text not null,                        -- e.g. "Circles.Life SG Intelligence"
  industry text,                             -- user's industry for context
  own_company_name text,
  own_website text,
  plan text not null default 'free'
    check (plan in ('free', 'pro', 'team')),
  email_briefs boolean default true          -- deliver the weekly brief by email
);

create table competitors (
  id uuid primary key default uuid_generate_v4(),
  workspace_id uuid not null references workspaces(id) on delete cascade,
  created_at timestamptz default now(),
  name text not null,
  website_url text not null,
  linkedin_url text,
  twitter_handle text,
  description text,
  -- Monitoring config
  monitor_website boolean default true,
  monitor_jobs boolean default true,
  monitor_news boolean default true,
  last_monitored_at timestamptz,
  -- Cached current state (for diff comparison)
  website_snapshot text,                     -- hash of last scraped homepage content
  job_count_last integer default 0
);

create table competitor_changes (
  id uuid primary key default uuid_generate_v4(),
  competitor_id uuid not null references competitors(id) on delete cascade,
  workspace_id uuid not null references workspaces(id),
  detected_at timestamptz default now(),
  change_type text not null
    check (change_type in ('website_content', 'new_job_posting', 'job_removed', 'news_mention', 'pricing_change', 'product_launch')),
  -- Raw change data
  change_summary text not null,              -- plain text description of what changed
  change_detail jsonb,                       -- full diff, job details, article, etc.
  source_url text,
  -- AI analysis
  ai_significance text check (ai_significance in ('high', 'medium', 'low')),
  ai_analysis text,                          -- Claude's interpretation of this change
  is_read boolean default false
);

create table weekly_briefs (
  id uuid primary key default uuid_generate_v4(),
  workspace_id uuid not null references workspaces(id),
  generated_at timestamptz default now(),
  week_start date not null,
  week_end date not null,
  brief_markdown text not null,
  changes_covered integer not null,
  was_emailed boolean default false
);

-- Indexes
create index idx_changes_workspace on competitor_changes(workspace_id, detected_at desc, is_read);
create index idx_changes_competitor on competitor_changes(competitor_id, detected_at desc);
create index idx_briefs_workspace on weekly_briefs(workspace_id, generated_at desc);

-- RLS
alter table workspaces enable row level security;
alter table competitors enable row level security;
alter table competitor_changes enable row level security;
alter table weekly_briefs enable row level security;

create policy "own_workspace" on workspaces for all using (auth.uid() = owner_id);
create policy "workspace_competitors" on competitors for all using (
  exists (select 1 from workspaces w where w.id = competitors.workspace_id and w.owner_id = auth.uid())
);
create policy "workspace_changes" on competitor_changes for all using (
  exists (select 1 from workspaces w where w.id = competitor_changes.workspace_id and w.owner_id = auth.uid())
);
create policy "workspace_briefs" on weekly_briefs for all using (
  exists (select 1 from workspaces w where w.id = weekly_briefs.workspace_id and w.owner_id = auth.uid())
);
