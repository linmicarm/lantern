-- Supabase Storage setup for community resources.
-- Run in the Supabase SQL editor (or set up equivalently in the dashboard:
-- Storage → New bucket).

-- 1. Create a public bucket named "resources".
insert into storage.buckets (id, name, public)
values ('resources', 'resources', true)
on conflict (id) do nothing;

-- 2. Policy: any AUTHENTICATED user may upload, but only into a folder named
--    after a community id (the first path segment). App code + this policy
--    both enforce the namespacing, so a member can't write elsewhere.
create policy "members upload to community folder"
on storage.objects for insert
to authenticated
with check (
  bucket_id = 'resources'
  -- (storage.foldername(name))[1] is the first path segment = communityId.
  -- Membership itself is checked in the server action; this policy just keeps
  -- uploads inside SOME community folder and out of the bucket root.
  and (storage.foldername(name))[1] is not null
);

-- 3. Public read (bucket is public, but make it explicit).
create policy "public read resources"
on storage.objects for select
to public
using (bucket_id = 'resources');
