-- Expose only approved, non-sensitive active staff fields to the public website.
create or replace view public.public_team_members as
select p.id, p.full_name, p.job_title, d.name as department_name,
       row_number() over (order by p.created_at nulls last, p.full_name) as sort_order
from public.profiles p
left join public.departments d on d.id = p.department_id
where p.active = true
  and nullif(trim(p.full_name), '') is not null;

grant select on public.public_team_members to anon, authenticated;
