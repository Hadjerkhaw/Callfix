-- 003_storage_buckets.sql
-- Supabase Storage buckets and RLS policies for CALLFIX

insert into storage.buckets (id, name, public)
values
  ('callfix-images', 'callfix-images', true),
  ('callfix-cvs', 'callfix-cvs', false)
on conflict (id) do nothing;

-- Public read access for callfix-images
create policy "Public can view callfix-images"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'callfix-images');

-- Authenticated upload / upsert / delete for callfix-images
create policy "Authenticated users can upload callfix-images"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'callfix-images');

create policy "Owners or admins can update callfix-images"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'callfix-images' and (owner = (select auth.uid()) or (select private.is_admin())))
  with check (bucket_id = 'callfix-images');

create policy "Owners or admins can delete callfix-images"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'callfix-images' and (owner = (select auth.uid()) or (select private.is_admin())));

-- CVs bucket: anyone can upload a CV with their application; only admins or owner can read/delete
create policy "Anyone can upload CVs to callfix-cvs"
  on storage.objects for insert
  to anon, authenticated
  with check (bucket_id = 'callfix-cvs');

create policy "Admins or owners can view CVs in callfix-cvs"
  on storage.objects for select
  to authenticated
  using (bucket_id = 'callfix-cvs' and (owner = (select auth.uid()) or (select private.is_admin())));

create policy "Admins or owners can delete CVs in callfix-cvs"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'callfix-cvs' and (owner = (select auth.uid()) or (select private.is_admin())));
