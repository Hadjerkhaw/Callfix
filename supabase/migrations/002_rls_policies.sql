-- 002_rls_policies.sql
-- Row Level Security policies for all CALLFIX tables

-- Grant schema and table access for PostgREST Data API
grant usage on schema public to anon, authenticated;
grant select on public.services, public.partner_teams, public.training_institutions, public.reviews, public.emergency_tips to anon;
grant insert on public.candidate_applications, public.emergency_tips to anon;
grant all on public.profiles, public.services, public.partner_teams, public.training_institutions, public.candidate_applications, public.reviews, public.emergency_tips to authenticated;

-- Enable RLS on every table
alter table public.profiles enable row level security;
alter table public.services enable row level security;
alter table public.partner_teams enable row level security;
alter table public.training_institutions enable row level security;
alter table public.candidate_applications enable row level security;
alter table public.reviews enable row level security;
alter table public.emergency_tips enable row level security;

-- PROFILES
create policy "Users can view own profile or admin can view all"
  on public.profiles for select
  to authenticated
  using ((select auth.uid()) = id or (select private.is_admin()));

create policy "Users can update own profile or admin can update all"
  on public.profiles for update
  to authenticated
  using ((select auth.uid()) = id or (select private.is_admin()))
  with check ((select auth.uid()) = id or (select private.is_admin()));

-- SERVICES
create policy "Anyone can view services"
  on public.services for select
  to anon, authenticated
  using (true);

create policy "Authenticated users can create services"
  on public.services for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Owners or admins can update services"
  on public.services for update
  to authenticated
  using ((select auth.uid()) = user_id or (select private.is_admin()))
  with check ((select auth.uid()) = user_id or (select private.is_admin()));

create policy "Owners or admins can delete services"
  on public.services for delete
  to authenticated
  using ((select auth.uid()) = user_id or (select private.is_admin()));

-- PARTNER TEAMS
create policy "Anyone can view partner teams"
  on public.partner_teams for select
  to anon, authenticated
  using (true);

create policy "Authenticated users can create partner teams"
  on public.partner_teams for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Owners or admins can update partner teams"
  on public.partner_teams for update
  to authenticated
  using ((select auth.uid()) = user_id or (select private.is_admin()))
  with check ((select auth.uid()) = user_id or (select private.is_admin()));

create policy "Owners or admins can delete partner teams"
  on public.partner_teams for delete
  to authenticated
  using ((select auth.uid()) = user_id or (select private.is_admin()));

-- TRAINING INSTITUTIONS
create policy "Anyone can view training institutions"
  on public.training_institutions for select
  to anon, authenticated
  using (true);

create policy "Admins can manage training institutions"
  on public.training_institutions for all
  to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

-- CANDIDATE APPLICATIONS
create policy "Anyone can submit candidate application"
  on public.candidate_applications for insert
  to anon, authenticated
  with check (
    status = 'pending'
    and (user_id is null or user_id = (select auth.uid()))
  );

create policy "Applicants can view own applications or admins can view all"
  on public.candidate_applications for select
  to authenticated
  using ((select auth.uid()) = user_id or (select private.is_admin()));

create policy "Admins can update candidate applications"
  on public.candidate_applications for update
  to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

create policy "Admins can delete candidate applications"
  on public.candidate_applications for delete
  to authenticated
  using ((select private.is_admin()));

-- REVIEWS
create policy "Anyone can view reviews"
  on public.reviews for select
  to anon, authenticated
  using (true);

create policy "Authenticated users can create reviews"
  on public.reviews for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Owners or admins can update reviews"
  on public.reviews for update
  to authenticated
  using ((select auth.uid()) = user_id or (select private.is_admin()))
  with check ((select auth.uid()) = user_id or (select private.is_admin()));

create policy "Owners or admins can delete reviews"
  on public.reviews for delete
  to authenticated
  using ((select auth.uid()) = user_id or (select private.is_admin()));

-- EMERGENCY TIPS
create policy "Public can view approved tips; authors view own; admins view all"
  on public.emergency_tips for select
  to anon, authenticated
  using (
    status = 'approved'
    or (select auth.uid()) = user_id
    or (select private.is_admin())
  );

create policy "Anyone can submit pending emergency tips"
  on public.emergency_tips for insert
  to anon, authenticated
  with check (
    status = 'pending'
    and is_user_submitted = true
    and (user_id is null or user_id = (select auth.uid()))
  );

create policy "Admins can update emergency tips"
  on public.emergency_tips for update
  to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

create policy "Admins can delete emergency tips"
  on public.emergency_tips for delete
  to authenticated
  using ((select private.is_admin()));
