-- 001_initial_schema.sql
-- CALLFIX PostgreSQL Schema for Supabase

create extension if not exists pgcrypto;

-- Private schema for security-definer helpers not exposed via PostgREST
create schema if not exists private;

-- Updated_at trigger helper
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- 1. Profiles (extends auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  first_name text not null default '',
  last_name text not null default '',
  email text,
  phone text,
  role text not null default 'user' check (role in ('user', 'provider', 'admin')),
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_profiles_role on public.profiles(role);

create trigger trg_profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- Helper to check admin role without RLS recursion
create or replace function private.is_admin()
returns boolean
language sql
security definer
set search_path = ''
stable
as $$
  select exists (
    select 1
    from public.profiles
    where id = (select auth.uid())
      and role = 'admin'
  );
$$;

-- Prevent non-admins from escalating their own role
create or replace function public.prevent_role_escalation()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.role is distinct from old.role then
    if not private.is_admin() then
      raise exception 'Only administrators can change user roles.';
    end if;
  end if;
  return new;
end;
$$;

create trigger trg_profiles_prevent_role_escalation
  before update on public.profiles
  for each row execute function public.prevent_role_escalation();

-- Auto-create profile on auth.users signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, first_name, last_name, email)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'first_name', ''),
    coalesce(new.raw_user_meta_data ->> 'last_name', ''),
    new.email
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 2. Services
create table if not exists public.services (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete set null,
  title text not null,
  short_description text not null,
  full_description text not null,
  category text not null default 'Maison',
  price numeric(10, 2),
  image_url text,
  provider_name text,
  provider_phone text,
  provider_email text,
  provider_address text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_services_user_id on public.services(user_id);
create index if not exists idx_services_created_at on public.services(created_at desc);

create trigger trg_services_updated_at
  before update on public.services
  for each row execute function public.set_updated_at();

-- 3. Partner Teams (Career page TeamServices)
create table if not exists public.partner_teams (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete set null,
  title text not null,
  image_url text,
  services text[] not null default '{}',
  roles text[] not null default '{}',
  contact_phone text not null,
  contact_email text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_partner_teams_user_id on public.partner_teams(user_id);
create index if not exists idx_partner_teams_created_at on public.partner_teams(created_at desc);

create trigger trg_partner_teams_updated_at
  before update on public.partner_teams
  for each row execute function public.set_updated_at();

-- 4. Training Institutions (Career page EducationalInstitutions)
create table if not exists public.training_institutions (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  location text not null,
  specialties text[] not null default '{}',
  phone_numbers text[] not null default '{}',
  description text,
  website text,
  created_at timestamptz not null default now()
);

-- 5. Candidate Applications (Career CV form & Dashboard Formulaire)
create table if not exists public.candidate_applications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete set null,
  first_name text not null,
  last_name text not null,
  phone text not null,
  email text not null,
  position text not null,
  cv_path text,
  cv_filename text,
  status text not null default 'pending' check (status in ('pending', 'accepted', 'rejected')),
  reviewed_by uuid references public.profiles(id) on delete set null,
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_candidate_applications_status on public.candidate_applications(status);
create index if not exists idx_candidate_applications_user_id on public.candidate_applications(user_id);
create index if not exists idx_candidate_applications_created_at on public.candidate_applications(created_at desc);

create trigger trg_candidate_applications_updated_at
  before update on public.candidate_applications
  for each row execute function public.set_updated_at();

-- 6. Client Reviews (Home page)
create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete set null,
  author_name text not null,
  service_label text not null,
  rating integer not null default 5 check (rating >= 1 and rating <= 5),
  comment text not null,
  avatar_url text,
  created_at timestamptz not null default now()
);

create index if not exists idx_reviews_created_at on public.reviews(created_at desc);

-- 7. Emergency Tips (Guide page)
create table if not exists public.emergency_tips (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete set null,
  title text not null,
  slug text not null unique,
  description text not null,
  icon_symbol text not null default '⚠️',
  icon_class text not null default 'warning',
  time_required text not null,
  difficulty text not null check (difficulty in ('Facile', 'Modéré', 'Difficile', 'Critique')),
  steps text[] not null default '{}',
  materials text[] not null default '{}',
  warnings text[] not null default '{}',
  submitter_email text,
  is_user_submitted boolean not null default true,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  reviewed_by uuid references public.profiles(id) on delete set null,
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_emergency_tips_status on public.emergency_tips(status);
create index if not exists idx_emergency_tips_user_id on public.emergency_tips(user_id);
create index if not exists idx_emergency_tips_created_at on public.emergency_tips(created_at desc);

create trigger trg_emergency_tips_updated_at
  before update on public.emergency_tips
  for each row execute function public.set_updated_at();
