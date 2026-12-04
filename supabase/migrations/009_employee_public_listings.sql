-- Let active employees publish finishing work and sync existing property records to the public site.
alter table public.property_listings
  add column if not exists source_property_id uuid unique references public.properties(id) on delete cascade;

create or replace function public.sync_property_to_public_listing()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.property_listings (
    source_property_id, title, description, address, property_type,
    deal_type, status, created_by
  )
  values (
    new.id,
    coalesce(nullif(new.plot_number, ''), nullif(new.customer_number, ''), 'فرصة عقارية'),
    nullif(new.required, ''),
    nullif(new.address, ''),
    nullif(new.property_type, ''),
    nullif(new.deal_type, ''),
    'published',
    new.created_by
  )
  on conflict (source_property_id) do update set
    title = excluded.title,
    description = excluded.description,
    address = excluded.address,
    property_type = excluded.property_type,
    deal_type = excluded.deal_type,
    status = 'published',
    created_by = excluded.created_by;
  return new;
end;
$$;

drop trigger if exists sync_property_to_public_listing_trigger on public.properties;
create trigger sync_property_to_public_listing_trigger
after insert or update on public.properties
for each row execute function public.sync_property_to_public_listing();

insert into public.property_listings (
  source_property_id, title, description, address, property_type,
  deal_type, status, created_by
)
select
  p.id,
  coalesce(nullif(p.plot_number, ''), nullif(p.customer_number, ''), 'فرصة عقارية'),
  nullif(p.required, ''),
  nullif(p.address, ''),
  nullif(p.property_type, ''),
  nullif(p.deal_type, ''),
  'published',
  p.created_by
from public.properties p
on conflict (source_property_id) do update set
  title = excluded.title,
  description = excluded.description,
  address = excluded.address,
  property_type = excluded.property_type,
  deal_type = excluded.deal_type,
  status = 'published',
  created_by = excluded.created_by;

drop policy if exists "Managers can add portfolio items" on public.portfolio_items;
drop policy if exists "Active employees can add portfolio items" on public.portfolio_items;
create policy "Active employees can add portfolio items"
on public.portfolio_items for insert to authenticated
with check (
  created_by = (select auth.uid())
  and exists (
    select 1 from public.profiles p
    where p.id = (select auth.uid()) and p.active = true
  )
);

drop policy if exists "Managers can upload portfolio images" on storage.objects;
drop policy if exists "Active employees can upload portfolio images" on storage.objects;
create policy "Active employees can upload portfolio images"
on storage.objects for insert to authenticated
with check (
  bucket_id = 'portfolio'
  and exists (
    select 1 from public.profiles p
    where p.id = (select auth.uid()) and p.active = true
  )
);
