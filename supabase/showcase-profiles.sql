-- Run this in Supabase SQL editor to enable cross-device profile sync,
-- privacy opt-out, and partner intro requests.

create table if not exists public.showcase_profiles (
  id uuid primary key,
  display_name text not null default '',
  handle text not null default '',
  tagline text not null default '',
  status text not null default 'draft'
    check (status in ('draft', 'ready')),
  video_url text,
  projects jsonb not null default '[]'::jsonb,
  is_public boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.showcase_profiles
  add column if not exists is_public boolean not null default true;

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

create table if not exists public.partner_intros (
  id uuid primary key default gen_random_uuid(),
  partner_name text not null,
  company text not null default '',
  email text not null,
  student_handles text not null default '',
  message text not null default '',
  created_at timestamptz not null default now()
);

alter table public.partner_intros enable row level security;

drop policy if exists "Public insert partner intros" on public.partner_intros;
drop policy if exists "Public read partner intros" on public.partner_intros;

create policy "Public insert partner intros"
  on public.partner_intros for insert
  with check (true);

create policy "Public read partner intros"
  on public.partner_intros for select
  using (true);
