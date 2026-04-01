-- =========================================================================================
-- Supabase Schema for Team-Aarambh Learning App (Adaptive Learning Platform)
-- Aligns with design.md and requirement.md mapping
-- Run this completely in the Supabase SQL Editor.
-- =========================================================================================

create extension if not exists pgcrypto;

-- -----------------------------------------------------------------------------------------
-- 1. PROFILES (Mapping auth.users to public platform data)
-- -----------------------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  avatar_url text,
  total_learning_minutes integer not null default 0,
  current_streak integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- -----------------------------------------------------------------------------------------
-- 2. ROADMAPS (Core Curriculum entity)
-- -----------------------------------------------------------------------------------------
create table if not exists public.roadmaps (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  course_title text not null default 'Learning Roadmap',
  estimated_difficulty text not null default 'Beginner',
  source_url text, -- If extracted from a course link
  raw_json jsonb not null, -- Stores the compiled syllabus (modules, topics, videos) for MVP speed
  is_completed boolean default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- -----------------------------------------------------------------------------------------
-- 3. LEARNING PROGRESS (State management for active sessions)
-- -----------------------------------------------------------------------------------------
create table if not exists public.learning_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users(id) on delete cascade,
  roadmap_id uuid references public.roadmaps(id) on delete set null,
  current_topic_index integer not null default 0,
  completed_topics integer not null default 0,
  learning_minutes integer not null default 0,
  learning_streak integer not null default 0,
  certificates integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- -----------------------------------------------------------------------------------------
-- 4. QUIZZES (Assessment Module)
-- -----------------------------------------------------------------------------------------
create table if not exists public.quizzes (
  id uuid primary key default gen_random_uuid(),
  roadmap_id uuid not null references public.roadmaps(id) on delete cascade,
  topic_index integer not null, -- Links to the topic index in the roadmap's raw_json
  questions jsonb not null, -- Array of questions, options, and correct answers
  created_at timestamptz not null default now()
);

-- -----------------------------------------------------------------------------------------
-- 5. QUIZ ATTEMPTS (Adaptive Learning & Analytics Module)
-- -----------------------------------------------------------------------------------------
create table if not exists public.quiz_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  quiz_id uuid not null references public.quizzes(id) on delete cascade,
  roadmap_id uuid not null references public.roadmaps(id) on delete cascade,
  score integer not null, 
  total_questions integer not null,
  weak_areas text[], -- Tags or subtopics the user failed, triggering adaptation
  passed boolean not null default false,
  created_at timestamptz not null default now()
);

-- -----------------------------------------------------------------------------------------
-- 6. COMMUNITY / CHATROOMS
-- -----------------------------------------------------------------------------------------
create table if not exists public.community_messages (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  content text not null,
  is_ai_response boolean default false,
  created_at timestamptz not null default now()
);


-- =========================================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- =========================================================================================

-- Enable RLS logic
alter table public.profiles enable row level security;
alter table public.roadmaps enable row level security;
alter table public.learning_progress enable row level security;
alter table public.quizzes enable row level security;
alter table public.quiz_attempts enable row level security;
alter table public.community_messages enable row level security;

-- Profiles: Users can read/update their own profile
drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own" on public.profiles for select using (auth.uid() = id);

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own" on public.profiles for update using (auth.uid() = id);

-- Roadmaps: Users explicitly isolated to their own data (Requirement constraint)
drop policy if exists "roadmaps_select_own" on public.roadmaps;
create policy "roadmaps_select_own" on public.roadmaps for select using (auth.uid() = user_id);

drop policy if exists "roadmaps_insert_own" on public.roadmaps;
create policy "roadmaps_insert_own" on public.roadmaps for insert with check (auth.uid() = user_id);

drop policy if exists "roadmaps_update_own" on public.roadmaps;
create policy "roadmaps_update_own" on public.roadmaps for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Learning Progress
drop policy if exists "learning_progress_select_own" on public.learning_progress;
create policy "learning_progress_select_own" on public.learning_progress for select using (auth.uid() = user_id);

drop policy if exists "learning_progress_insert_own" on public.learning_progress;
create policy "learning_progress_insert_own" on public.learning_progress for insert with check (auth.uid() = user_id);

drop policy if exists "learning_progress_update_own" on public.learning_progress;
create policy "learning_progress_update_own" on public.learning_progress for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Quizzes (Read-only for the user, usually inserted by backend AI)
drop policy if exists "quizzes_select_own" on public.quizzes;
create policy "quizzes_select_own" on public.quizzes for select using (
  exists (select 1 from public.roadmaps where id = quizzes.roadmap_id and user_id = auth.uid())
);

drop policy if exists "quizzes_insert_service" on public.quizzes;
create policy "quizzes_insert_service" on public.quizzes for insert with check (true);

-- Quiz Attempts
drop policy if exists "quiz_attempts_select_own" on public.quiz_attempts;
create policy "quiz_attempts_select_own" on public.quiz_attempts for select using (auth.uid() = user_id);

drop policy if exists "quiz_attempts_insert_own" on public.quiz_attempts;
create policy "quiz_attempts_insert_own" on public.quiz_attempts for insert with check (auth.uid() = user_id);

-- Community Messages (Public read, authenticated insert)
drop policy if exists "community_messages_select_all" on public.community_messages;
create policy "community_messages_select_all" on public.community_messages for select to authenticated using (true);

drop policy if exists "community_messages_insert_own" on public.community_messages;
create policy "community_messages_insert_own" on public.community_messages for insert with check (auth.uid() = user_id);


-- =========================================================================================
-- OPTIMIZATION INDEXES
-- =========================================================================================
create index if not exists idx_roadmaps_user_created on public.roadmaps (user_id, created_at desc);
create index if not exists idx_progress_user on public.learning_progress (user_id);
create index if not exists idx_quiz_attempts_user on public.quiz_attempts (user_id, created_at desc);
create index if not exists idx_community_time on public.community_messages (created_at asc);
