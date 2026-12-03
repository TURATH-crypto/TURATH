-- TURATH real-estate records.
-- Run once in Supabase SQL Editor.

create table if not exists public.properties (
  id uuid primary key default gen_random_uuid(),
  plot_name text not null,
  plot_number text,
  address text,
  required text,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists properties_created_at_idx
  on public.properties(created_at desc);

alter table public.properties enable row level security;

drop policy if exists "Authenticated users can view properties" on public.properties;
create policy "Authenticated users can view properties"
on public.properties for select to authenticated
using (
  exists (
    select 1 from public.profiles p
    where p.id = (select auth.uid()) and p.active = true
  )
);

drop policy if exists "Active users can add properties" on public.properties;
create policy "Active users can add properties"
on public.properties for insert to authenticated
with check (
  created_by = (select auth.uid())
  and exists (
    select 1 from public.profiles p
    where p.id = (select auth.uid()) and p.active = true
  )
);

drop policy if exists "Creators and managers can update properties" on public.properties;
create policy "Creators and managers can update properties"
on public.properties for update to authenticated
using (
  created_by = (select auth.uid())
  or public.current_turath_role() in ('admin', 'manager')
)
with check (
  created_by = (select auth.uid())
  or public.current_turath_role() in ('admin', 'manager')
);

drop policy if exists "Managers can delete properties" on public.properties;
create policy "Managers can delete properties"
on public.properties for delete to authenticated
using (public.current_turath_role() in ('admin', 'manager'));

revoke all on public.properties from anon;
grant select, insert, update, delete on public.properties to authenticated;
