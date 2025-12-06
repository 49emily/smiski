import { createClientComponentClient } from '@supabase/auth-helpers-nextjs';
import { createClient } from '@supabase/supabase-js';

export type Database = {
  public: {
    Tables: {
      users: {
        Row: {
          id: string;
          github_username: string;
          github_id: string;
          created_at: string;
          last_synced_at: string | null;
        };
        Insert: {
          id?: string;
          github_username: string;
          github_id: string;
          created_at?: string;
          last_synced_at?: string | null;
        };
        Update: {
          id?: string;
          github_username?: string;
          github_id?: string;
          created_at?: string;
          last_synced_at?: string | null;
        };
      };
      commits: {
        Row: {
          id: string;
          user_id: string;
          commit_sha: string;
          commit_date: string;
          repository: string;
          message: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          commit_sha: string;
          commit_date: string;
          repository: string;
          message: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          commit_sha?: string;
          commit_date?: string;
          repository?: string;
          message?: string;
          created_at?: string;
        };
      };
      opened_presents: {
        Row: {
          id: string;
          user_id: string;
          commit_id: string;
          image_url: string;
          opened_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          commit_id: string;
          image_url: string;
          opened_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          commit_id?: string;
          image_url?: string;
          opened_at?: string;
        };
      };
    };
  };
};

export const createSupabaseClient = () => {
  return createClientComponentClient<Database>();
};

export const createSupabaseServerClient = () => {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
  
  return createClient<Database>(supabaseUrl, supabaseKey);
};


