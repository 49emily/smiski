'use client';

import { useEffect, useState } from 'react';
import { createSupabaseClient } from '@/lib/supabase/client';
import { useRouter } from 'next/navigation';
import ContributionChart from '@/components/ContributionChart';
import PresentModal from '@/components/PresentModal';
import PresentGallery from '@/components/PresentGallery';

interface ActivityData {
  commits: any[];
  presents: any[];
  contributionMap: Record<string, number>;
  totalCommits: number;
  totalPresents: number;
}

export default function Dashboard() {
  const router = useRouter();
  const supabase = createSupabaseClient();
  
  const [user, setUser] = useState<any>(null);
  const [activity, setActivity] = useState<ActivityData | null>(null);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [newPresents, setNewPresents] = useState<any[]>([]);
  const [showPresentModal, setShowPresentModal] = useState(false);

  useEffect(() => {
    checkAuth();
  }, []);

  async function checkAuth() {
    const { data: { session } } = await supabase.auth.getSession();
    
    if (!session) {
      router.push('/');
      return;
    }
    
    setUser(session.user);
    await fetchActivity();
    setLoading(false);
  }

  async function fetchActivity() {
    try {
      const response = await fetch('/api/github/activity');
      if (response.ok) {
        const data = await response.json();
        setActivity(data);
      }
    } catch (error) {
      console.error('Error fetching activity:', error);
    }
  }

  async function handleSignIn() {
    await supabase.auth.signInWithOAuth({
      provider: 'github',
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
        scopes: 'read:user user:email repo',
      },
    });
  }

  async function handleSignOut() {
    await supabase.auth.signOut();
    router.push('/');
  }

  async function handleSync() {
    setSyncing(true);
    try {
      const response = await fetch('/api/github/commits', {
        method: 'POST',
      });
      
      if (response.ok) {
        const data = await response.json();
        
        if (data.newPresents && data.newPresents.length > 0) {
          setNewPresents(data.newPresents);
          setShowPresentModal(true);
        }
        
        // Refresh activity data
        await fetchActivity();
        
        alert(data.message || 'Sync complete!');
      } else {
        alert('Failed to sync commits');
      }
    } catch (error) {
      console.error('Error syncing:', error);
      alert('Error syncing commits');
    } finally {
      setSyncing(false);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl">Loading...</div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-8">
        <h1 className="text-4xl font-bold mb-8">Welcome to Smiski Commits</h1>
        <button
          onClick={handleSignIn}
          className="px-8 py-4 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-lg font-semibold hover:opacity-90 transition-opacity"
        >
          Sign in with GitHub
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-blue-50 dark:from-gray-900 dark:to-gray-800">
      {/* Header */}
      <header className="bg-white dark:bg-gray-800 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <h1 className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
              Smiski Commits
            </h1>
            {user.user_metadata?.user_name && (
              <span className="text-gray-600 dark:text-gray-400">
                @{user.user_metadata.user_name}
              </span>
            )}
          </div>
          <div className="flex gap-4">
            <button
              onClick={handleSync}
              disabled={syncing}
              className="px-6 py-2 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-lg font-semibold hover:opacity-90 transition-opacity disabled:opacity-50"
            >
              {syncing ? 'Syncing...' : '🔄 Sync Commits'}
            </button>
            <button
              onClick={handleSignOut}
              className="px-6 py-2 bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200 rounded-lg font-semibold hover:opacity-90 transition-opacity"
            >
              Sign Out
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-8 space-y-8">
        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg">
            <div className="text-3xl font-bold text-purple-600">
              {activity?.totalCommits || 0}
            </div>
            <div className="text-gray-600 dark:text-gray-400 mt-1">
              Total Commits
            </div>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg">
            <div className="text-3xl font-bold text-blue-600">
              {activity?.totalPresents || 0}
            </div>
            <div className="text-gray-600 dark:text-gray-400 mt-1">
              Presents Unwrapped
            </div>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg">
            <div className="text-3xl font-bold text-green-600">
              {activity?.contributionMap ? Object.keys(activity.contributionMap).length : 0}
            </div>
            <div className="text-gray-600 dark:text-gray-400 mt-1">
              Active Days
            </div>
          </div>
        </div>

        {/* Contribution Chart */}
        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg">
          <h2 className="text-xl font-bold mb-4">Your Contribution Chart</h2>
          {activity?.contributionMap ? (
            <ContributionChart contributionMap={activity.contributionMap} />
          ) : (
            <p className="text-gray-500">No activity yet. Click "Sync Commits" to get started!</p>
          )}
        </div>

        {/* Present Gallery */}
        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg">
          <h2 className="text-xl font-bold mb-4">Your Smiski Collection</h2>
          {activity?.presents ? (
            <PresentGallery presents={activity.presents} />
          ) : (
            <p className="text-gray-500">No presents yet!</p>
          )}
        </div>
      </main>

      {/* Present Modal */}
      {showPresentModal && newPresents.length > 0 && (
        <PresentModal
          presents={newPresents}
          onClose={() => {
            setShowPresentModal(false);
            setNewPresents([]);
          }}
        />
      )}
    </div>
  );
}


