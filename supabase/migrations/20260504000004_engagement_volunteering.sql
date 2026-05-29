-- ==============================================================================
-- Migration: Engagement & Volunteering
-- Creates tables for Karma Points, Streaks, and Temple Volunteer Tasks
-- ==============================================================================

-- 1. User Karma Profile
CREATE TABLE public.user_karma (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE NOT NULL,
    total_points INTEGER DEFAULT 0 NOT NULL,
    current_level INTEGER DEFAULT 1 NOT NULL,
    current_streak INTEGER DEFAULT 0 NOT NULL,
    longest_streak INTEGER DEFAULT 0 NOT NULL,
    last_streak_date DATE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2. Karma Transactions Ledger
CREATE TABLE public.karma_transactions (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    points INTEGER NOT NULL,
    action_type VARCHAR(50) NOT NULL, -- e.g., 'daily_darshan', 'seva_booking', 'volunteer'
    description TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 3. Volunteer Tasks (Created by Temples)
CREATE TABLE public.volunteer_tasks (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    temple_id UUID REFERENCES public.temples(id) ON DELETE CASCADE NOT NULL,
    title VARCHAR(200) NOT NULL,
    description TEXT NOT NULL,
    required_volunteers INTEGER DEFAULT 1 NOT NULL,
    karma_reward INTEGER DEFAULT 50 NOT NULL,
    start_time TIMESTAMP WITH TIME ZONE NOT NULL,
    end_time TIMESTAMP WITH TIME ZONE NOT NULL,
    is_active BOOLEAN DEFAULT true NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 4. Task Assignments (Claimed by Users)
CREATE TABLE public.task_assignments (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    task_id UUID REFERENCES public.volunteer_tasks(id) ON DELETE CASCADE NOT NULL,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    status VARCHAR(50) DEFAULT 'claimed' CHECK (status IN ('claimed', 'checked_in', 'completed', 'no_show')),
    claimed_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    checked_in_at TIMESTAMP WITH TIME ZONE,
    completed_at TIMESTAMP WITH TIME ZONE,
    UNIQUE(task_id, user_id)
);

-- ==============================================================================
-- Row Level Security (RLS)
-- ==============================================================================

ALTER TABLE public.user_karma ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.karma_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.volunteer_tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.task_assignments ENABLE ROW LEVEL SECURITY;

-- User Karma RLS (Users can only read their own karma)
CREATE POLICY "Users can view own karma" ON public.user_karma
    FOR SELECT USING (auth.uid() = user_id);

-- Karma Transactions RLS (Users can only read their own transactions)
CREATE POLICY "Users can view own transactions" ON public.karma_transactions
    FOR SELECT USING (auth.uid() = user_id);

-- Volunteer Tasks RLS (Anyone can view active tasks)
CREATE POLICY "Anyone can view active volunteer tasks" ON public.volunteer_tasks
    FOR SELECT USING (is_active = true);

-- Task Assignments RLS (Users can view their own, Temples can view all for their tasks)
CREATE POLICY "Users can view own assignments" ON public.task_assignments
    FOR SELECT USING (auth.uid() = user_id);
    
-- Note: Insert/Update policies for Karma should ideally be restricted to database functions 
-- or a service role key to prevent users from arbitrarily increasing their own points.
