# 🎁 Smiski Commits

Turn your GitHub commits into presents! Unwrap a new Smiski character for every commit you make.

## Features

- 🔐 GitHub OAuth authentication
- 📊 Contribution chart visualization (like GitHub's)
- 🎁 Unwrap a unique Smiski image for each commit
- 🖼️ Build your personal Smiski collection
- 🔄 Real-time commit syncing

## Tech Stack

- **Next.js 15** - React framework with App Router
- **TypeScript** - Type safety
- **Tailwind CSS** - Styling
- **Supabase** - Database and authentication
- **GitHub API** - Fetch commit data

## Setup

### 1. Clone and Install

```bash
npm install
```

### 2. Set up Supabase

1. Create a new project at [supabase.com](https://supabase.com)
2. Go to **Authentication** > **Providers** > **GitHub**
   - Enable GitHub provider
   - Add your GitHub OAuth credentials
   - Set callback URL: `http://localhost:3000/auth/callback`
3. Go to **SQL Editor** and run the migration:
   - Copy contents from `supabase/migrations/001_initial_schema.sql`
   - Execute the SQL

### 3. GitHub OAuth App

1. Go to GitHub Settings > Developer settings > OAuth Apps
2. Create a new OAuth App:
   - Application name: `Smiski Commits`
   - Homepage URL: `http://localhost:3000`
   - Authorization callback URL: `https://YOUR_SUPABASE_PROJECT.supabase.co/auth/v1/callback`
3. Copy the Client ID and Client Secret to Supabase (step 2 above)

### 4. Environment Variables

Create a `.env.local` file:

```bash
NEXT_PUBLIC_SUPABASE_URL=your-supabase-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
```

### 5. Run the App

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser!

## Database Schema

### Tables

- **users**: GitHub user information
- **commits**: All synced commits from GitHub
- **opened_presents**: Links commits to Smiski images

## How It Works

1. Sign in with GitHub OAuth
2. Click "Sync Commits" to fetch your GitHub activity
3. For each new commit, a random Smiski image is assigned
4. View your contribution chart and Smiski collection
5. Hover over Smiskis to see the associated commit

## License

MIT

## Credits

Smiski characters © Dreams Inc.
# smiski
