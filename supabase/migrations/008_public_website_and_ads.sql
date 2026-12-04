-- Public TURATH DEVELOPMENT website: safe public listings and paid ad inventory.
create table if not exists public.property_listings (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  image_url text,
  address text,
  property_type text,
  deal_type text,
  price_text text,
  status text not null default 'draft' check (status in ('draft','published')),
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);
create index if not exists property_listings_public_idx on public.property_listings(status, created_at desc);
alter table public.property_listings enable row level security;
drop policy if exists "Public can view published property listings" on public.property_listings;
create policy "Public can view published property listings" on public.property_listings for select to anon, authenticated using (status = 'published' or exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.active = true));
drop policy if exists "Active employees can add property listings" on public.property_listings;
create policy "Active employees can add property listings" on public.property_listings for insert to authenticated with check (created_by = (select auth.uid()) and exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.active = true));
drop policy if exists "Creators and managers can update property listings" on public.property_listings;
create policy "Creators and managers can update property listings" on public.property_listings for update to authenticated using (created_by = (select auth.uid()) or public.current_turath_role() in ('admin','manager')) with check (created_by = (select auth.uid()) or public.current_turath_role() in ('admin','manager'));
drop policy if exists "Managers can delete property listings" on public.property_listings;
create policy "Managers can delete property listings" on public.property_listings for delete to authenticated using (public.current_turath_role() in ('admin','manager'));
grant select on public.property_listings to anon, authenticated;
grant insert, update, delete on public.property_listings to authenticated;

create table if not exists public.advertisements (
  id uuid primary key default gen_random_uuid(),
  company_name text not null,
  title text not null,
  description text,
  image_url text,
  target_url text,
  placement text not null default 'inline' check (placement in ('hero','inline')),
  status text not null default 'draft' check (status in ('draft','published','paused')),
  starts_at timestamptz not null default now(),
  ends_at timestamptz not null default (now() + interval '30 days'),
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);
create index if not exists advertisements_live_idx on public.advertisements(status, starts_at, ends_at);
alter table public.advertisements enable row level security;
drop policy if exists "Public can view live advertisements" on public.advertisements;
create policy "Public can view live advertisements" on public.advertisements for select to anon, authenticated using (status = 'published' and starts_at <= now() and ends_at >= now());
drop policy if exists "Managers can manage advertisements" on public.advertisements;
create policy "Managers can manage advertisements" on public.advertisements for all to authenticated using (public.current_turath_role() in ('admin','manager')) with check (public.current_turath_role() in ('admin','manager'));
grant select on public.advertisements to anon, authenticated;
grant insert, update, delete on public.advertisements to authenticated;

-- Published finishing work is visible on the public catalogue; drafts remain private.
drop policy if exists "Public can view published portfolio items" on public.portfolio_items;
create policy "Public can view published portfolio items" on public.portfolio_items for select to anon, authenticated using (status = 'published' or exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.active = true));
grant select on public.portfolio_items to anon, authenticated;
