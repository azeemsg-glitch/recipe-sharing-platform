-- CookShare: run AFTER schema.sql (Storage → or SQL Editor)

-- Create public buckets
insert into storage.buckets (id, name, public)
values
  ('recipe-images', 'recipe-images', true),
  ('avatars', 'avatars', true)
on conflict (id) do update set public = true;

-- Anyone can view images
create policy "Public read recipe images"
  on storage.objects for select
  using (bucket_id = 'recipe-images');

create policy "Public read avatars"
  on storage.objects for select
  using (bucket_id = 'avatars');

-- Logged-in users upload to their own folder (path: userId/...)
create policy "Users upload recipe images"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'recipe-images'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "Users update own recipe images"
  on storage.objects for update
  to authenticated
  using (
    bucket_id = 'recipe-images'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "Users delete own recipe images"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'recipe-images'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "Users upload avatars"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "Users update own avatars"
  on storage.objects for update
  to authenticated
  using (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "Users delete own avatars"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  );
