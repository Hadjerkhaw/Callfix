-- 001_initial_schema.sql
-- CALLFIX PostgreSQL Schema for Neon

create extension if not exists pgcrypto;

create or replace function set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- 1. Users
create table if not exists users (
  id uuid primary key default gen_random_uuid(),
  first_name text not null default '',
  last_name text not null default '',
  email text not null unique,
  password_hash text not null,
  phone text,
  role text not null default 'user' check (role in ('user', 'admin')),
  reset_token_hash text,
  reset_token_expires_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_users_role on users(role);
create index if not exists idx_users_created_at on users(created_at desc);

drop trigger if exists trg_users_updated_at on users;
create trigger trg_users_updated_at
  before update on users
  for each row execute function set_updated_at();

-- 2. Files (BYTEA storage for public images and private CVs)
create table if not exists files (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid references users(id) on delete set null,
  bucket text not null check (bucket in ('public-images', 'private-cvs')),
  filename text not null,
  mime_type text not null,
  size_bytes integer not null check (size_bytes > 0),
  data bytea not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_files_owner_id on files(owner_id);
create index if not exists idx_files_bucket on files(bucket);

-- 3. Services
create table if not exists services (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references users(id) on delete set null,
  title text not null,
  category text not null default 'Maison' check (category in ('Maison', 'Personnel', 'Famille')),
  short_description text not null,
  full_description text not null,
  provider_phone text,
  image_file_id uuid references files(id) on delete set null,
  image_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_services_user_id on services(user_id);
create index if not exists idx_services_category on services(category);
create index if not exists idx_services_created_at on services(created_at desc);

drop trigger if exists trg_services_updated_at on services;
create trigger trg_services_updated_at
  before update on services
  for each row execute function set_updated_at();

-- 4. Partner Teams
create table if not exists partner_teams (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references users(id) on delete set null,
  title text not null,
  image_file_id uuid references files(id) on delete set null,
  image_url text,
  services text[] not null default '{}',
  roles text[] not null default '{}',
  contact_phone text not null,
  contact_email text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_partner_teams_user_id on partner_teams(user_id);
create index if not exists idx_partner_teams_created_at on partner_teams(created_at desc);

drop trigger if exists trg_partner_teams_updated_at on partner_teams;
create trigger trg_partner_teams_updated_at
  before update on partner_teams
  for each row execute function set_updated_at();

-- 5. Training Institutions
create table if not exists training_institutions (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  location text not null,
  specialties text[] not null default '{}',
  phone_numbers text[] not null default '{}',
  description text,
  website text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_training_institutions_created_at on training_institutions(created_at asc);

drop trigger if exists trg_training_institutions_updated_at on training_institutions;
create trigger trg_training_institutions_updated_at
  before update on training_institutions
  for each row execute function set_updated_at();

-- 6. Candidate Applications
create table if not exists candidate_applications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references users(id) on delete set null,
  first_name text not null,
  last_name text not null,
  phone text not null,
  email text not null,
  position text not null,
  cv_file_id uuid references files(id) on delete set null,
  cv_filename text,
  status text not null default 'pending' check (status in ('pending', 'accepted', 'rejected')),
  reviewed_by uuid references users(id) on delete set null,
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_candidate_applications_status on candidate_applications(status);
create index if not exists idx_candidate_applications_user_id on candidate_applications(user_id);
create index if not exists idx_candidate_applications_created_at on candidate_applications(created_at desc);

drop trigger if exists trg_candidate_applications_updated_at on candidate_applications;
create trigger trg_candidate_applications_updated_at
  before update on candidate_applications
  for each row execute function set_updated_at();

-- 7. Reviews
create table if not exists reviews (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references users(id) on delete set null,
  author_name text not null,
  service_label text not null,
  rating integer not null check (rating >= 1 and rating <= 5),
  comment text not null,
  status text not null default 'approved' check (status in ('pending', 'approved', 'rejected')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_reviews_status on reviews(status);
create index if not exists idx_reviews_created_at on reviews(created_at desc);

drop trigger if exists trg_reviews_updated_at on reviews;
create trigger trg_reviews_updated_at
  before update on reviews
  for each row execute function set_updated_at();

-- 8. Emergency Tips
create table if not exists emergency_tips (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references users(id) on delete set null,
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
  reviewed_by uuid references users(id) on delete set null,
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_emergency_tips_status on emergency_tips(status);
create index if not exists idx_emergency_tips_user_id on emergency_tips(user_id);
create index if not exists idx_emergency_tips_created_at on emergency_tips(created_at desc);

drop trigger if exists trg_emergency_tips_updated_at on emergency_tips;
create trigger trg_emergency_tips_updated_at
  before update on emergency_tips
  for each row execute function set_updated_at();
