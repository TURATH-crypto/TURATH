-- TURATH owner publishing permissions and media support.
-- This migration must be applied to the linked Supabase database.
update storage.buckets
set public = true,
    file_size_limit = 52428800,
    allowed_mime_types = array[
      'image/jpeg','image/png','image/webp','image/gif',
      'video/mp4','video/webm','video/quicktime'
    ]
where id = 'portfolio';

alter table public.portfolio_items
  add column if not exists media_type text not null default 'image';

drop policy if exists "TURATH owner can manage website branding" on public.site_settings;
create policy "TURATH owner can manage website branding"
on public.site_settings for all to authenticated
using (lower(coalesce(auth.jwt() ->> 'email','')) = 'mookabakr98@gmail.com')
with check (lower(coalesce(auth.jwt() ->> 'email','')) = 'mookabakr98@gmail.com');

drop policy if exists "TURATH owner can publish portfolio items" on public.portfolio_items;
create policy "TURATH owner can publish portfolio items"
on public.portfolio_items for all to authenticated
using (lower(coalesce(auth.jwt() ->> 'email','')) = 'mookabakr98@gmail.com')
with check (lower(coalesce(auth.jwt() ->> 'email','')) = 'mookabakr98@gmail.com');

drop policy if exists "TURATH owner can manage advertisements" on public.advertisements;
create policy "TURATH owner can manage advertisements"
on public.advertisements for all to authenticated
using (lower(coalesce(auth.jwt() ->> 'email','')) = 'mookabakr98@gmail.com')
with check (lower(coalesce(auth.jwt() ->> 'email','')) = 'mookabakr98@gmail.com');

drop policy if exists "TURATH owner can manage portfolio storage" on storage.objects;
create policy "TURATH owner can manage portfolio storage"
on storage.objects for all to authenticated
using (bucket_id = 'portfolio' and lower(coalesce(auth.jwt() ->> 'email','')) = 'mookabakr98@gmail.com')
with check (bucket_id = 'portfolio' and lower(coalesce(auth.jwt() ->> 'email','')) = 'mookabakr98@gmail.com');

drop policy if exists "TURATH owner can manage properties" on public.properties;
create policy "TURATH owner can manage properties"
on public.properties for all to authenticated
using (lower(coalesce(auth.jwt() ->> 'email','')) = 'mookabakr98@gmail.com')
with check (
  lower(coalesce(auth.jwt() ->> 'email','')) = 'mookabakr98@gmail.com'
  and created_by = (select auth.uid())
);

drop policy if exists "TURATH owner can manage public property listings" on public.property_listings;
create policy "TURATH owner can manage public property listings"
on public.property_listings for all to authenticated
using (lower(coalesce(auth.jwt() ->> 'email','')) = 'mookabakr98@gmail.com')
with check (lower(coalesce(auth.jwt() ->> 'email','')) = 'mookabakr98@gmail.com');
