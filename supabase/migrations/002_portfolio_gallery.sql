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
