-- TURATH Group Workspace: security hardening and workflow fields.
-- Run in Supabase SQL Editor. This migration is safe to run more than once.

alter table public.profiles
  add column if not exists full_name text,
  add column if not exists username text,
  add column if not exists department_id uuid references public.departments(id),
  add column if not exists job_title text,
  add column if not exists role text not null default 'employee',
  add column if not exists active boolean not null default true;

alter table public.customers
  add column if not exists name text,
  add column if not exists phone text,
  add column if not exists email text,
  add column if not exists notes text,
  add column if not exists created_by uuid references auth.users(id) on delete set null,
  add column if not exists created_at timestamptz not null default now();

alter table public.tasks
  add column if not exists title text,
  add column if not exists description text,
  add column if not exists status text not null default 'pending',
  add column if not exists created_by uuid references auth.users(id) on delete set null,
  add column if not exists assigned_to uuid references auth.users(id) on delete set null,
  add column if not exists due_date date,
  add column if not exists created_at timestamptz not null default now(),
  add column if not exists updated_at timestamptz not null default now();

create index if not exists customers_created_by_idx on public.customers(created_by);
create index if not exists tasks_created_by_idx on public.tasks(created_by);
create index if not exists tasks_assigned_to_idx on public.tasks(assigned_to);
create index if not exists profiles_department_id_idx on public.profiles(department_id);

-- SECURITY DEFINER prevents profile RLS recursion when checking a user's role.
create or replace function public.current_turath_role()
returns text
language sql
stable
security definer
set search_path = public
as '
  select coalesce(
    (select p.role from public.profiles p
     where p.id = (select auth.uid()) and p.active = true
     limit 1),
    ''employee''
  );
';

revoke all on function public.current_turath_role() from public;
grant execute on function public.current_turath_role() to authenticated;

alter table public.departments enable row level security;
alter table public.profiles enable row level security;
alter table public.customers enable row level security;
alter table public.tasks enable row level security;

-- Remove earlier starter policies, then install the intended policies.
-- Explicitly remove all policies created by the starter and this migration.
drop policy if exists "departments_select_authenticated" on public.departments;
drop policy if exists "profiles_select_own" on public.profiles;
drop policy if exists "customers_select_own" on public.customers;
drop policy if exists "customers_insert_own" on public.customers;
drop policy if exists "tasks_select_related" on public.tasks;
drop policy if exists "tasks_insert_own" on public.tasks;
drop policy if exists "Departments visible to signed-in users" on public.departments;
drop policy if exists "Users can view permitted profiles" on public.profiles;
drop policy if exists "Users can view permitted customers" on public.customers;
drop policy if exists "Active users can add customers" on public.customers;
drop policy if exists "Users can update permitted customers" on public.customers;
drop policy if exists "Users can view related tasks" on public.tasks;
drop policy if exists "Active users can create tasks" on public.tasks;
drop policy if exists "Related users can update tasks" on public.tasks;

drop policy if exists "departments_select_authenticated" on public.departments;
drop policy if exists "profiles_select_own" on public.profiles;
drop policy if exists "customers_select_own" on public.customers;
drop policy if exists "customers_insert_own" on public.customers;
drop policy if exists "tasks_select_related" on public.tasks;
drop policy if exists "tasks_insert_own" on public.tasks;

drop policy if exists "Departments visible to signed-in users" on public.departments;
create policy "Departments visible to signed-in users"
on public.departments for select to authenticated
using (true);

drop policy if exists "Users can view permitted profiles" on public.profiles;
create policy "Users can view permitted profiles"
on public.profiles for select to authenticated
using (
  id = (select auth.uid())
  or public.current_turath_role() in ('admin', 'manager')
  or department_id = (
    select p.department_id from public.profiles p
    where p.id = (select auth.uid()) and p.active = true
    limit 1
  )
);

drop policy if exists "Users can view permitted customers" on public.customers;
create policy "Users can view permitted customers"
on public.customers for select to authenticated
using (
  created_by = (select auth.uid())
  or public.current_turath_role() in ('admin', 'manager')
);

drop policy if exists "Active users can add customers" on public.customers;
create policy "Active users can add customers"
on public.customers for insert to authenticated
with check (
  created_by = (select auth.uid())
  and exists (
    select 1 from public.profiles p
    where p.id = (select auth.uid()) and p.active = true
  )
);

drop policy if exists "Users can update permitted customers" on public.customers;
create policy "Users can update permitted customers"
on public.customers for update to authenticated
using (
  created_by = (select auth.uid())
  or public.current_turath_role() in ('admin', 'manager')
)
with check (
  created_by = (select auth.uid())
  or public.current_turath_role() in ('admin', 'manager')
);

drop policy if exists "Users can view related tasks" on public.tasks;
create policy "Users can view related tasks"
on public.tasks for select to authenticated
using (
  created_by = (select auth.uid())
  or assigned_to = (select auth.uid())
  or public.current_turath_role() in ('admin', 'manager')
);

drop policy if exists "Active users can create tasks" on public.tasks;
create policy "Active users can create tasks"
on public.tasks for insert to authenticated
with check (
  created_by = (select auth.uid())
  and exists (
    select 1 from public.profiles p
    where p.id = (select auth.uid()) and p.active = true
  )
);

drop policy if exists "Related users can update tasks" on public.tasks;
create policy "Related users can update tasks"
on public.tasks for update to authenticated
using (
  created_by = (select auth.uid())
  or assigned_to = (select auth.uid())
  or public.current_turath_role() in ('admin', 'manager')
)
with check (
  created_by = (select auth.uid())
  or assigned_to = (select auth.uid())
  or public.current_turath_role() in ('admin', 'manager')
);

-- No anonymous access to company records.
revoke all on public.profiles, public.customers, public.tasks, public.departments from anon;
grant select on public.departments to authenticated;
grant select on public.profiles to authenticated;
grant select, insert, update on public.customers to authenticated;
grant select, insert, update on public.tasks to authenticated;
