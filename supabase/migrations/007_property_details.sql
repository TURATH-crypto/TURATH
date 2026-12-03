-- Extend TURATH properties with customer and listing details.
alter table public.properties
  alter column plot_name drop not null,
  add column if not exists customer_number text,
  add column if not exists ownership_original text not null default 'لا',
  add column if not exists deal_type text,
  add column if not exists property_type text;

create index if not exists properties_customer_number_idx
  on public.properties(customer_number);
