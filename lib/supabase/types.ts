// Hand-written to mirror supabase/migrations/001_initial_schema.sql.
// Regenerate with `npx supabase gen types typescript` once your project is live
// if you change the schema. This file is the single source of DB shape truth.

export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export interface Database {
  public: {
    Tables: {
      workspaces: {
        Row: {
          id: string;
          owner_id: string;
          created_at: string;
          name: string;
          industry: string | null;
          own_company_name: string | null;
          own_website: string | null;
          plan: 'free' | 'pro' | 'team';
          email_briefs: boolean;
        };
        Insert: {
          id?: string;
          owner_id: string;
          created_at?: string;
          name: string;
          industry?: string | null;
          own_company_name?: string | null;
          own_website?: string | null;
          plan?: 'free' | 'pro' | 'team';
          email_briefs?: boolean;
        };
        Update: Partial<Database['public']['Tables']['workspaces']['Insert']>;
        Relationships: [];
      };
      competitors: {
        Row: {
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
        };
        Insert: {
          id?: string;
          workspace_id: string;
          created_at?: string;
          name: string;
          website_url: string;
          linkedin_url?: string | null;
          twitter_handle?: string | null;
          description?: string | null;
          monitor_website?: boolean;
          monitor_jobs?: boolean;
          monitor_news?: boolean;
          last_monitored_at?: string | null;
          website_snapshot?: string | null;
          job_count_last?: number;
        };
        Update: Partial<Database['public']['Tables']['competitors']['Insert']>;
        Relationships: [];
      };
      competitor_changes: {
        Row: {
          id: string;
          competitor_id: string;
          workspace_id: string;
          detected_at: string;
          change_type:
            | 'website_content'
            | 'new_job_posting'
            | 'job_removed'
            | 'news_mention'
            | 'pricing_change'
            | 'product_launch';
          change_summary: string;
          change_detail: Json | null;
          source_url: string | null;
          ai_significance: 'high' | 'medium' | 'low' | null;
          ai_analysis: string | null;
          is_read: boolean;
        };
        Insert: {
          id?: string;
          competitor_id: string;
          workspace_id: string;
          detected_at?: string;
          change_type:
            | 'website_content'
            | 'new_job_posting'
            | 'job_removed'
            | 'news_mention'
            | 'pricing_change'
            | 'product_launch';
          change_summary: string;
          change_detail?: Json | null;
          source_url?: string | null;
          ai_significance?: 'high' | 'medium' | 'low' | null;
          ai_analysis?: string | null;
          is_read?: boolean;
        };
        Update: Partial<Database['public']['Tables']['competitor_changes']['Insert']>;
        Relationships: [];
      };
      weekly_briefs: {
        Row: {
          id: string;
          workspace_id: string;
          generated_at: string;
          week_start: string;
          week_end: string;
          brief_markdown: string;
          changes_covered: number;
          was_emailed: boolean;
        };
        Insert: {
          id?: string;
          workspace_id: string;
          generated_at?: string;
          week_start: string;
          week_end: string;
          brief_markdown: string;
          changes_covered: number;
          was_emailed?: boolean;
        };
        Update: Partial<Database['public']['Tables']['weekly_briefs']['Insert']>;
        Relationships: [];
      };
    };
    Views: { [key: string]: never };
    Functions: { [key: string]: never };
    Enums: { [key: string]: never };
    CompositeTypes: { [key: string]: never };
  };
}
