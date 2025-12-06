import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import type { Database } from '@/lib/supabase/client';

export async function GET() {
  try {
    const cookieStore = await cookies();
    const supabase = createRouteHandlerClient<Database>({ cookies: () => cookieStore });

    const { data: { session }, error: sessionError } = await supabase.auth.getSession();
    
    if (sessionError || !session) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }

    // Fetch all commits for the user
    const { data: commits, error: commitsError } = await supabase
      .from('commits')
      .select('*')
      .eq('user_id', session.user.id)
      .order('commit_date', { ascending: false });

    if (commitsError) {
      return NextResponse.json({ error: 'Failed to fetch commits' }, { status: 500 });
    }

    // Fetch all opened presents for the user
    const { data: presents, error: presentsError } = await supabase
      .from('opened_presents')
      .select('*, commits(*)')
      .eq('user_id', session.user.id)
      .order('opened_at', { ascending: false });

    if (presentsError) {
      return NextResponse.json({ error: 'Failed to fetch presents' }, { status: 500 });
    }

    // Create contribution map (date -> count)
    const contributionMap: Record<string, number> = {};
    
    commits?.forEach(commit => {
      const date = new Date(commit.commit_date).toISOString().split('T')[0];
      contributionMap[date] = (contributionMap[date] || 0) + 1;
    });

    return NextResponse.json({
      success: true,
      commits: commits || [],
      presents: presents || [],
      contributionMap,
      totalCommits: commits?.length || 0,
      totalPresents: presents?.length || 0,
    });
  } catch (error) {
    console.error('Error fetching activity:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}


