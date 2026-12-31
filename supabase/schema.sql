-- ============================================================================
-- Sana Steel Traders — Supabase Schema & Security Policies (RLS)
-- ============================================================================
-- Paste and run this entire script in:
--   Supabase Dashboard -> SQL Editor -> New Query -> Run
--
-- After running this:
--   1. Go to Authentication -> Users -> Add User (create the Owner email & password).
--   2. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to Render Environment Variables.
-- ============================================================================

-- 1. Products table (public read, authenticated owner write)
create table if not exists public.products (
  id text primary key,
  name text not null,
  category text not null default 'General',
  short_description text not null default '',
  description text not null default '',
  image text not null default '/images/prod-colour-coated.jpg',
  image_alt text not null default '',
  unit_price numeric check (unit_price is null or unit_price >= 0),
  unit_label text not null default 'per sheet',
  min_order_qty integer not null default 1 check (min_order_qty >= 1),
  requirements_note text,
  availability text not null default 'Subject to confirmation',
  specs jsonb not null default '[]'::jsonb,
  applications jsonb not null default '[]'::jsonb,
  featured boolean not null default false,
  created_at timestamptz not null default now()
);

-- 2. Gallery table (public read, authenticated owner write)
create table if not exists public.gallery_items (
  id text primary key,
  title text not null,
  category text not null default 'Roofing Sheets',
  caption text not null default '',
  image text not null,
  image_alt text not null default '',
  is_placeholder boolean not null default false,
  created_at timestamptz not null default now()
);

-- 3. Customer orders table (public insert only, owner read/update/delete)
create table if not exists public.orders (
  id text primary key,
  created_at timestamptz not null default now(),
  status text not null default 'New' check (status in ('New', 'Contacted', 'Confirmed', 'Completed', 'Cancelled')),
  customer_name text not null check (char_length(customer_name) between 1 and 120),
  customer_phone text not null check (char_length(customer_phone) between 7 and 25),
  delivery_location text not null default '' check (char_length(delivery_location) <= 240),
  notes text not null default '' check (char_length(notes) <= 1000),
  items jsonb not null default '[]'::jsonb,
  estimated_total numeric not null default 0 check (estimated_total >= 0),
  has_unpriced_items boolean not null default false
);

-- 4. Business settings table (single row id='main', public read, owner write)
create table if not exists public.business_settings (
  id text primary key,
  data jsonb not null,
  updated_at timestamptz not null default now()
);

-- Enable Row Level Security (RLS) on every table
alter table public.products enable row level security;
alter table public.gallery_items enable row level security;
alter table public.orders enable row level security;
alter table public.business_settings enable row level security;

-- Drop existing policies safely so this script is re-runnable
drop policy if exists "Public can read products" on public.products;
drop policy if exists "Authenticated owner manages products" on public.products;
drop policy if exists "Public can read gallery" on public.gallery_items;
drop policy if exists "Authenticated owner manages gallery" on public.gallery_items;
drop policy if exists "Public can place orders" on public.orders;
drop policy if exists "Authenticated owner reads orders" on public.orders;
drop policy if exists "Authenticated owner updates orders" on public.orders;
drop policy if exists "Authenticated owner deletes orders" on public.orders;
drop policy if exists "Public can read business settings" on public.business_settings;
drop policy if exists "Authenticated owner manages business settings" on public.business_settings;

-- Products policies
create policy "Public can read products"
  on public.products for select
  using (true);

create policy "Authenticated owner manages products"
  on public.products for all
  using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

-- Gallery policies
create policy "Public can read gallery"
  on public.gallery_items for select
  using (true);

create policy "Authenticated owner manages gallery"
  on public.gallery_items for all
  using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

-- Orders policies (privacy enforced: customers CANNOT read other customers' orders)
create policy "Public can place orders"
  on public.orders for insert
  with check (true);

create policy "Authenticated owner reads orders"
  on public.orders for select
  using (auth.role() = 'authenticated');

create policy "Authenticated owner updates orders"
  on public.orders for update
  using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

create policy "Authenticated owner deletes orders"
  on public.orders for delete
  using (auth.role() = 'authenticated');

-- Business settings policies
create policy "Public can read business settings"
  on public.business_settings for select
  using (true);

create policy "Authenticated owner manages business settings"
  on public.business_settings for all
  using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

-- 5. Public storage bucket for owner-uploaded product & gallery images
insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do nothing;

drop policy if exists "Public can view product images" on storage.objects;
drop policy if exists "Authenticated owner uploads product images" on storage.objects;
drop policy if exists "Authenticated owner deletes product images" on storage.objects;

create policy "Public can view product images"
  on storage.objects for select
  using (bucket_id = 'product-images');

create policy "Authenticated owner uploads product images"
  on storage.objects for insert
  with check (bucket_id = 'product-images' and auth.role() = 'authenticated');

create policy "Authenticated owner deletes product images"
  on storage.objects for delete
  using (bucket_id = 'product-images' and auth.role() = 'authenticated');
