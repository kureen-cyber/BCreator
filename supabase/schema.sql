-- Banterfolio MVP schema
-- Run in the Supabase SQL editor after creating a project.

create table if not exists public.brand_profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users (id) on delete cascade,
  display_name text not null default '',
  handle text not null default '',
  tagline text not null default '',
  brand_voice text not null default '',
  primary_audience text not null default '',
  video_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.brand_projects (
  id uuid primary key default gen_random_uuid(),
  brand_profile_id uuid not null references public.brand_profiles (id) on delete cascade,
  title text not null default '',
  summary text not null default '',
  link text not null default '',
  cover_url text,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.post_drafts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  brand_profile_id uuid references public.brand_profiles (id) on delete set null,
  title text not null default '',
  body text not null default '',
  platform text not null default 'general'
    check (platform in ('general', 'x', 'linkedin', 'instagram', 'tiktok')),
  status text not null default 'idea'
    check (status in ('idea', 'draft', 'scheduled', 'posted')),
  scheduled_for timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.caption_generations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  prompt text not null,
  platform text not null default 'general',
  result text not null,
  created_at timestamptz not null default now()
);

create index if not exists brand_projects_profile_idx
  on public.brand_projects (brand_profile_id, sort_order);

create index if not exists post_drafts_user_schedule_idx
  on public.post_drafts (user_id, scheduled_for);

alter table public.brand_profiles enable row level security;
alter table public.brand_projects enable row level security;
alter table public.post_drafts enable row level security;
alter table public.caption_generations enable row level security;

create policy "Users manage own brand profile"
  on public.brand_profiles for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users manage own brand projects"
  on public.brand_projects for all
  using (
    exists (
      select 1 from public.brand_profiles bp
      where bp.id = brand_profile_id and bp.user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.brand_profiles bp
      where bp.id = brand_profile_id and bp.user_id = auth.uid()
    )
  );

create policy "Users manage own drafts"
  on public.post_drafts for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users manage own caption history"
  on public.caption_generations for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Public cohort showcase profiles (sync across devices / mobile)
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

-- Create a private `brand-assets` storage bucket in the dashboard.
-- Prefer object paths prefixed with the auth user id.
-- Optional public bucket `showcase-media` for profile video/covers.
