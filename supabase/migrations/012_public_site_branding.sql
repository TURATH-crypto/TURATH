-- Shared public website branding, editable by TURATH administrators.
create table if not exists public.site_settings (
  id integer primary key default 1 check (id = 1),
  logo_url text,
  background_url text,
  updated_at timestamptz not null default now()
);
insert into public.site_settings (id) values (1) on conflict (id) do nothing;
alter table public.site_settings enable row level security;
drop policy if exists "Public can read website branding" on public.site_settings;
create policy "Public can read website branding"
on public.site_settings for select to anon, authenticated using (true);
drop policy if exists "Managers can update website branding" on public.site_settings;
create policy "Managers can update website branding"
on public.site_settings for update to authenticated
using (public.current_turath_role() in ('admin','manager'))
with check (public.current_turath_role() in ('admin','manager'));
drop policy if exists "Managers can insert website branding" on public.site_settings;
create policy "Managers can insert website branding"
on public.site_settings for insert to authenticated
with check (public.current_turath_role() in ('admin','manager'));
grant select on public.site_settings to anon, authenticated;
grant insert, update on public.site_settings to authenticated;
