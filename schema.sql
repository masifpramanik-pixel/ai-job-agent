-- Run this in Supabase SQL Editor.
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text default '',
  country text default '',
  location text default '',
  email text default '',
  phone text default '',
  education text default '',
  english_level text default 'Basic',
  experience text default '',
  visa_sponsorship boolean default true,
  excluded_countries text default 'Saudi Arabia',
  updated_at timestamptz default now()
);

create table if not exists public.applications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  job_title text not null,
  company text not null,
  job_url text not null,
  status text not null default 'Draft',
  cover_letter text default '',
  created_at timestamptz default now()
);

alter table public.profiles enable row level security;
alter table public.applications enable row level security;

create policy "Users can view own profile" on public.profiles for select using (auth.uid() = id);
create policy "Users can insert own profile" on public.profiles for insert with check (auth.uid() = id);
create policy "Users can update own profile" on public.profiles for update using (auth.uid() = id) with check (auth.uid() = id);

create policy "Users can view own applications" on public.applications for select using (auth.uid() = user_id);
create policy "Users can insert own applications" on public.applications for insert with check (auth.uid() = user_id);
create policy "Users can update own applications" on public.applications for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
