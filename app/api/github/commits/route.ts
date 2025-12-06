import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import type { Database } from '@/lib/supabase/client';
import { getRandomSmiskiImage } from '@/lib/images';

interface GitHubCommit {
  sha: string;
  commit: {
    author: {
      date: string;
    };
    message: string;
  };
}

interface GitHubRepo {
  name: string;
  full_name: string;
}

export async function POST() {
  try {
    const cookieStore = await cookies();
    const supabase = createRouteHandlerClient<Database>({ cookies: () => cookieStore });

    // Get the current user
    const { data: { session }, error: sessionError } = await supabase.auth.getSession();
    
    if (sessionError || !session) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }

    const accessToken = session.provider_token;
    const githubUsername = session.user.user_metadata.user_name;
    const githubId = session.user.user_metadata.provider_id;

    if (!accessToken) {
      return NextResponse.json({ error: 'No GitHub access token' }, { status: 400 });
    }

    // Ensure user exists in our database
    const { data: user, error: userError } = await supabase
      .from('users')
      .upsert({
        id: session.user.id,
        github_username: githubUsername,
        github_id: githubId,
        last_synced_at: new Date().toISOString(),
      }, {
        onConflict: 'id'
      })
      .select()
      .single();

    if (userError) {
      console.error('User upsert error:', userError);
      return NextResponse.json({ error: 'Failed to create/update user' }, { status: 500 });
    }

    // Fetch user's repositories
    const reposResponse = await fetch('https://api.github.com/user/repos?per_page=100&sort=updated', {
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Accept': 'application/vnd.github.v3+json',
      },
    });

    if (!reposResponse.ok) {
      return NextResponse.json({ error: 'Failed to fetch repositories' }, { status: 500 });
    }

    const repos: GitHubRepo[] = await reposResponse.json();
    
    let newCommitsCount = 0;
    const newPresents: any[] = [];

    // Get existing commit SHAs for this user
    const { data: existingCommits } = await supabase
      .from('commits')
      .select('commit_sha')
      .eq('user_id', user.id);

    const existingCommitShas = new Set(existingCommits?.map(c => c.commit_sha) || []);

    // Fetch commits from each repository
    for (const repo of repos.slice(0, 20)) { // Limit to 20 repos to avoid rate limits
      try {
        const commitsResponse = await fetch(
          `https://api.github.com/repos/${repo.full_name}/commits?author=${githubUsername}&per_page=100`,
          {
            headers: {
              'Authorization': `Bearer ${accessToken}`,
              'Accept': 'application/vnd.github.v3+json',
            },
          }
        );

        if (!commitsResponse.ok) continue;

        const commits: GitHubCommit[] = await commitsResponse.json();

        for (const commit of commits) {
          // Skip if we already have this commit
          if (existingCommitShas.has(commit.sha)) continue;

          // Insert the commit
          const { data: newCommit, error: commitError } = await supabase
            .from('commits')
            .insert({
              user_id: user.id,
              commit_sha: commit.sha,
              commit_date: commit.commit.author.date,
              repository: repo.full_name,
              message: commit.commit.message,
            })
            .select()
            .single();

          if (commitError) {
            console.error('Commit insert error:', commitError);
            continue;
          }

          // Create a present for this commit
          const imageUrl = getRandomSmiskiImage(commit.sha);
          
          const { data: present, error: presentError } = await supabase
            .from('opened_presents')
            .insert({
              user_id: user.id,
              commit_id: newCommit.id,
              image_url: imageUrl,
            })
            .select()
            .single();

          if (!presentError && present) {
            newPresents.push(present);
            newCommitsCount++;
          }
        }
      } catch (err) {
        console.error(`Error processing repo ${repo.full_name}:`, err);
        continue;
      }
    }

    return NextResponse.json({
      success: true,
      newCommitsCount,
      newPresents,
      message: `Found ${newCommitsCount} new commit${newCommitsCount !== 1 ? 's' : ''}!`,
    });
  } catch (error) {
    console.error('Error syncing commits:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}


