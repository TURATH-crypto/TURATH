-- TURATH repair: ensure shared branding storage and policies exist.
-- Safe to run more than once.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'portfolio',
  'portfolio',
  true,
  52428800,
  array['image/jpeg','image/png','image/webp','image/gif','video/mp4','video/webm','video/quicktime']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "TURATH portfolio public read" on storage.objects;
create policy "TURATH portfolio public read"
on storage.objects for select to public
using (bucket_id = 'portfolio');

drop policy if exists "TURATH owner portfolio manage" on storage.objects;
create policy "TURATH owner portfolio manage"
on storage.objects for all to authenticated
using (
  bucket_id = 'portfolio'
  and lower(coalesce(auth.jwt() ->> 'email','')) = 'mookabakr98@gmail.com'
)
with check (
  bucket_id = 'portfolio'
  and lower(coalesce(auth.jwt() ->> 'email','')) = 'mookabakr98@gmail.com'
);

create table if not exists public.site_settings (
  id integer primary key default 1 check (id = 1),
  logo_url text,
  background_url text,
  updated_at timestamptz not null default now()
);
insert into public.site_settings (id) values (1) on conflict (id) do nothing;
alter table public.site_settings enable row level security;

drop policy if exists "TURATH public branding read" on public.site_settings;
create policy "TURATH public branding read"
on public.site_settings for select to anon, authenticated
using (true);

drop policy if exists "TURATH owner branding manage" on public.site_settings;
create policy "TURATH owner branding manage"
on public.site_settings for all to authenticated
using (lower(coalesce(auth.jwt() ->> 'email','')) = 'mookabakr98@gmail.com')
with check (lower(coalesce(auth.jwt() ->> 'email','')) = 'mookabakr98@gmail.com');

grant select on public.site_settings to anon, authenticated;
grant insert, update on public.site_settings to authenticated;

-- Keep published ads visible to visitors only while their campaign is active.
drop policy if exists "TURATH public live advertisements" on public.advertisements;
create policy "TURATH public live advertisements"
on public.advertisements for select to anon, authenticated
using (status = 'published' and starts_at <= now() and ends_at >= now());
grant select on public.advertisements to anon, authenticated;
