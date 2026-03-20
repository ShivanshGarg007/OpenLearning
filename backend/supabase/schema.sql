-- Supabase schema for Team-Aarambh learning app
-- Run in Supabase SQL Editor.

create extension if not exists pgcrypto;

create table if not exists public.roadmaps (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  course_title text not null default 'Learning Roadmap',
  estimated_difficulty text not null default 'Beginner',
  raw_json jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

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

create table if not exists public.community_messages (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  content text not null,
  created_at timestamptz not null default now()
);

alter table public.roadmaps enable row level security;
alter table public.learning_progress enable row level security;
alter table public.community_messages enable row level security;

drop policy if exists "roadmaps_select_own" on public.roadmaps;
create policy "roadmaps_select_own"
  on public.roadmaps
  for select
  using (auth.uid() = user_id);

drop policy if exists "roadmaps_insert_own" on public.roadmaps;
create policy "roadmaps_insert_own"
  on public.roadmaps
  for insert
  with check (auth.uid() = user_id);

drop policy if exists "roadmaps_update_own" on public.roadmaps;
create policy "roadmaps_update_own"
  on public.roadmaps
  for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "learning_progress_select_own" on public.learning_progress;
create policy "learning_progress_select_own"
  on public.learning_progress
  for select
  using (auth.uid() = user_id);

drop policy if exists "learning_progress_insert_own" on public.learning_progress;
create policy "learning_progress_insert_own"
  on public.learning_progress
  for insert
  with check (auth.uid() = user_id);

drop policy if exists "learning_progress_update_own" on public.learning_progress;
create policy "learning_progress_update_own"
  on public.learning_progress
  for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "community_messages_select_authenticated" on public.community_messages;
create policy "community_messages_select_authenticated"
  on public.community_messages
  for select
  to authenticated
  using (true);

drop policy if exists "community_messages_insert_own" on public.community_messages;
create policy "community_messages_insert_own"
  on public.community_messages
  for insert
  with check (auth.uid() = user_id);

create index if not exists idx_roadmaps_user_created_at
  on public.roadmaps (user_id, created_at desc);

create index if not exists idx_learning_progress_user_id
  on public.learning_progress (user_id);

create index if not exists idx_community_messages_created_at
  on public.community_messages (created_at asc);
