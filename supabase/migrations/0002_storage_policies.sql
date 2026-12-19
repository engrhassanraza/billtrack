-- Re-applies the private "bills" bucket and its access policies. Safe to run more than once.
-- Run in Supabase Dashboard > SQL Editor.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('bills', 'bills', false, 8388608, array['application/pdf','image/jpeg','image/png'])
on conflict (id) do update
  set public = false,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "bill files select own" on storage.objects;
drop policy if exists "bill files insert own" on storage.objects;
drop policy if exists "bill files update own" on storage.objects;
drop policy if exists "bill files delete own" on storage.objects;

-- Files live under "<user_id>/<filename>"
create policy "bill files select own" on storage.objects for select to authenticated
  using (bucket_id = 'bills' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "bill files insert own" on storage.objects for insert to authenticated
  with check (bucket_id = 'bills' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "bill files update own" on storage.objects for update to authenticated
  using (bucket_id = 'bills' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "bill files delete own" on storage.objects for delete to authenticated
  using (bucket_id = 'bills' and (storage.foldername(name))[1] = auth.uid()::text);

-- Check afterwards (should list 4 rows):
-- select policyname, cmd from pg_policies where schemaname = 'storage' and tablename = 'objects' and policyname like 'bill files%';
