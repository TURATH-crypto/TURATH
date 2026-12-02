-- TURATH portfolio gallery and separate operations status.
create table if not exists public.portfolio_items (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  image_url text not null,
  category text not null default 'عام',
  price numeric(12,2),
  status text not null default 'draft'
    check (status in ('draft','in_progress','published')),
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists portfolio_items_status_created_idx
  on public.portfolio_items(status, created_at desc);

alter table public.portfolio_items enable row level security;

drop policy if exists "Portfolio visible to signed-in users" on public.portfolio_items;
create policy "Portfolio visible to signed-in users"
on public.portfolio_items for select to authenticated
using (status = 'published' or public.current_turath_role() in ('admin','manager'));

drop policy if exists "Managers can add portfolio items" on public.portfolio_items;
create policy "Managers can add portfolio items"
on public.portfolio_items for insert to authenticated
with check (
  public.current_turath_role() in ('admin','manager')
  and created_by = (select auth.uid())
);

drop policy if exists "Managers can update portfolio items" on public.portfolio_items;
create policy "Managers can update portfolio items"
on public.portfolio_items for update to authenticated
using (public.current_turath_role() in ('admin','manager'))
with check (public.current_turath_role() in ('admin','manager'));

drop policy if exists "Managers can delete portfolio items" on public.portfolio_items;
create policy "Managers can delete portfolio items"
on public.portfolio_items for delete to authenticated
using (public.current_turath_role() in ('admin','manager'));

revoke all on public.portfolio_items from anon;
grant select, insert, update, delete on public.portfolio_items to authenticated;


-- Public image storage for the portfolio gallery.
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
with check (
  bucket_id = 'portfolio'
  and public.current_turath_role() in ('admin','manager')
);

drop policy if exists "Managers can update portfolio images" on storage.objects;
create policy "Managers can update portfolio images"
on storage.objects for update to authenticated
using (bucket_id = 'portfolio' and public.current_turath_role() in ('admin','manager'))
with check (bucket_id = 'portfolio' and public.current_turath_role() in ('admin','manager'));

drop policy if exists "Managers can delete portfolio images" on storage.objects;
create policy "Managers can delete portfolio images"
on storage.objects for delete to authenticated
using (bucket_id = 'portfolio' and public.current_turath_role() in ('admin','manager'));
