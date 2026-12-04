-- TURATH role for staff who manage public content and paid advertisements.
-- Run once in Supabase SQL Editor after deploying the matching website code.

-- Ads can be managed by system managers and explicitly assigned publishers.
drop policy if exists "Managers can manage advertisements" on public.advertisements;
create policy "Managers and publishers can manage advertisements"
on public.advertisements for all to authenticated
using (public.current_turath_role() in ('admin','manager','publisher'))
with check (public.current_turath_role() in ('admin','manager','publisher'));

-- Publishers can review all gallery entries and update their publication status,
-- while deletion remains reserved for system managers.
drop policy if exists "Portfolio visible to signed-in users" on public.portfolio_items;
drop policy if exists "Public can view published portfolio items" on public.portfolio_items;
create policy "Published portfolio and staff access"
on public.portfolio_items for select to anon, authenticated
using (
  status = 'published'
  or public.current_turath_role() in ('admin','manager','publisher')
  or created_by = (select auth.uid())
);

drop policy if exists "Managers can update portfolio items" on public.portfolio_items;
create policy "Managers and publishers can update portfolio items"
on public.portfolio_items for update to authenticated
using (public.current_turath_role() in ('admin','manager','publisher'))
with check (public.current_turath_role() in ('admin','manager','publisher'));

grant select on public.portfolio_items to anon, authenticated;
grant select, insert, update, delete on public.advertisements to authenticated;
