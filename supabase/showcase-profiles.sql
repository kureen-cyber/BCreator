-- Run this in Supabase SQL editor to enable cross-device profile sync.

create table if not exists public.showcase_profiles (
  id uuid primary key,
  display_name text not null default '',
  handle text not null default '',
  tagline text not null default '',
  status text not null default 'draft'
    check (status in ('draft', 'ready')),
  video_url text,
  projects jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists showcase_profiles_updated_idx
  on public.showcase_profiles (updated_at desc);

alter table public.showcase_profiles enable row level security;

drop policy if exists "Public read showcase profiles" on public.showcase_profiles;
drop policy if exists "Public insert showcase profiles" on public.showcase_profiles;
drop policy if exists "Public update showcase profiles" on public.showcase_profiles;
drop policy if exists "Public delete showcase profiles" on public.showcase_profiles;

create policy "Public read showcase profiles"
  on public.showcase_profiles for select
  using (true);

create policy "Public insert showcase profiles"
  on public.showcase_profiles for insert
  with check (true);

create policy "Public update showcase profiles"
  on public.showcase_profiles for update
  using (true)
  with check (true);

create policy "Public delete showcase profiles"
  on public.showcase_profiles for delete
  using (true);
