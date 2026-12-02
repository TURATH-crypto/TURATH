-- Create a public image bucket for the TURATH portfolio.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('portfolio', 'portfolio', true, 10485760, array['image/jpeg','image/png','image/webp','image/gif'])
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Portfolio images are publicly viewable" on storage.objects;
create policy "Portfolio images are publicly viewable"
on storage.objects for select to public
using (bucket_id = 'portfolio');

drop policy if exists "Managers can upload portfolio images" on storage.objects;
create policy "Managers can upload portfolio images"
on storage.objects for insert to authenticated
with check (bucket_id = 'portfolio' and public.current_turath_role() in ('admin','manager'));

drop policy if exists "Managers can update portfolio images" on storage.objects;
create policy "Managers can update portfolio images"
on storage.objects for update to authenticated
using (bucket_id = 'portfolio' and public.current_turath_role() in ('admin','manager'))
with check (bucket_id = 'portfolio' and public.current_turath_role() in ('admin','manager'));

drop policy if exists "Managers can delete portfolio images" on storage.objects;
create policy "Managers can delete portfolio images"
on storage.objects for delete to authenticated
using (bucket_id = 'portfolio' and public.current_turath_role() in ('admin','manager'));
