-- Create users table
CREATE TABLE IF NOT EXISTS public.users (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    github_username TEXT NOT NULL,
    github_id TEXT NOT NULL UNIQUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    last_synced_at TIMESTAMP WITH TIME ZONE
);

-- Create commits table
CREATE TABLE IF NOT EXISTS public.commits (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    commit_sha TEXT NOT NULL,
    commit_date TIMESTAMP WITH TIME ZONE NOT NULL,
    repository TEXT NOT NULL,
    message TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id, commit_sha)
);

-- Create opened_presents table
CREATE TABLE IF NOT EXISTS public.opened_presents (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    commit_id UUID NOT NULL REFERENCES public.commits(id) ON DELETE CASCADE,
    image_url TEXT NOT NULL,
    opened_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(commit_id)
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_commits_user_id ON public.commits(user_id);
CREATE INDEX IF NOT EXISTS idx_commits_commit_date ON public.commits(commit_date DESC);
CREATE INDEX IF NOT EXISTS idx_opened_presents_user_id ON public.opened_presents(user_id);
CREATE INDEX IF NOT EXISTS idx_opened_presents_opened_at ON public.opened_presents(opened_at DESC);

-- Enable Row Level Security
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.commits ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.opened_presents ENABLE ROW LEVEL SECURITY;

-- Create policies for users table
CREATE POLICY "Users can view their own data"
    ON public.users FOR SELECT
    USING (auth.uid() = id);

CREATE POLICY "Users can insert their own data"
    ON public.users FOR INSERT
    WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update their own data"
    ON public.users FOR UPDATE
    USING (auth.uid() = id);

-- Create policies for commits table
CREATE POLICY "Users can view their own commits"
    ON public.commits FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own commits"
    ON public.commits FOR INSERT
    WITH CHECK (auth.uid() = user_id);

-- Create policies for opened_presents table
CREATE POLICY "Users can view their own presents"
    ON public.opened_presents FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own presents"
    ON public.opened_presents FOR INSERT
    WITH CHECK (auth.uid() = user_id);


