-- TURATH: repair administrator bootstrap and employee visibility.
-- Safe to run repeatedly in Supabase SQL Editor.

-- Ensure the two approved management accounts have active profiles and correct roles.
insert into public.profiles (id, full_name, username, role, active)
select
  u.id,
  coalesce(nullif(u.raw_user_meta_data->>'full_name', ''), case when lower(u.email) = 'turath@gmail.com' then 'مدير تراث' else 'يوسف جمال' end),
  case when lower(u.email) = 'turath@gmail.com' then 'تراث' else 'يوسف جمال' end,
  case when lower(u.email) = 'turath@gmail.com' then 'admin' else 'manager' end,
  true
from auth.users u
where lower(u.email) in ('turath@gmail.com', 'youssef@gmail.com')
on conflict (id) do update set
  full_name = coalesce(nullif(public.profiles.full_name, ''), excluded.full_name),
  username = coalesce(nullif(public.profiles.username, ''), excluded.username),
  role = excluded.role,
  active = true;

-- Keep role lookup independent of profile RLS.
create or replace function public.current_turath_role()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select coalesce((
    select p.role
    from public.profiles p
    where p.id = auth.uid() and p.active = true
    limit 1
  ), 'employee');
$$;

revoke all on function public.current_turath_role() from public;
grant execute on function public.current_turath_role() to authenticated;

alter table public.profiles enable row level security;
alter table public.portfolio_items enable row level security;

-- Staff directory: every signed-in employee can see the team.
drop policy if exists "Users can view permitted profiles" on public.profiles;
drop policy if exists "All staff can view team profiles" on public.profiles;
create policy "All staff can view team profiles"
on public.profiles for select to authenticated
using (
  exists (
    select 1 from public.profiles me
    where me.id = auth.uid() and me.active = true
  )
);

-- Published work is visible to every active signed-in employee.
drop policy if exists "Portfolio visible to signed-in users" on public.portfolio_items;
drop policy if exists "Active staff can view published portfolio" on public.portfolio_items;
create policy "Active staff can view published portfolio"
on public.portfolio_items for select to authenticated
using (
  status = 'published'
  and exists (
    select 1 from public.profiles me
    where me.id = auth.uid() and me.active = true
  )
  or public.current_turath_role() in ('admin', 'manager')
);

-- Only managers may create or manage portfolio records.
drop policy if exists "Managers can add portfolio items" on public.portfolio_items;
create policy "Managers can add portfolio items"
on public.portfolio_items for insert to authenticated
with check (
  public.current_turath_role() in ('admin','manager')
  and created_by = auth.uid()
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

grant select on public.profiles to authenticated;
grant select, insert, update, delete on public.portfolio_items to authenticated;
