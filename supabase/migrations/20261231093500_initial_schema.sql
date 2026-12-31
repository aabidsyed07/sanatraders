-- ============================================================================
-- Sana Steel Traders â€” Supabase Schema & Security Policies (RLS)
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

-- ============================================================================
-- Sana Steel Traders â€” Initial Production Seed Data (Safe to Re-run)
-- ============================================================================
-- Run this AFTER running `supabase/schema.sql` in:
--   Supabase Dashboard -> SQL Editor -> New Query -> Run
--
-- Note: Contains NO fake prices and NO fake phone/WhatsApp numbers.
-- After logging into #/owner, the owner can set real prices, upload real photos,
-- and enter the real phone/WhatsApp number.
-- ============================================================================

insert into public.products (
  id, name, category, short_description, description, image, image_alt,
  unit_price, unit_label, min_order_qty, requirements_note, availability,
  specs, applications, featured
)
values
  (
    'colour-coated-roofing-sheets',
    'Colour Coated Roofing Sheets',
    'Colour Coated Roofing Sheets',
    'Pre-painted corrugated and trapezoidal metal roofing sheets suited for sheds, warehouses, commercial spaces, and residential roofs.',
    'Suggested category for colour coated steel sheets designed to provide weather resistance with a clean architectural finish. Available colours, coating options, profiles, and cut lengths vary by stockâ€”please enquire or place an order request to confirm current availability and pricing.',
    '/images/prod-colour-coated.jpg',
    'Colour coated corrugated metal roofing sheets stacked in a steel yard',
    null, 'per sheet', 1,
    'Mention preferred colour and sheet length in order notes.',
    'Subject to confirmation',
    '[{"label":"Profile","value":"Corrugated / Trapezoidal (confirm stock)"},{"label":"Thickness","value":"Editable â€” confirm on enquiry"},{"label":"Colour Options","value":"Multiple shades â€” subject to availability"},{"label":"Length","value":"Standard / custom â€” confirm on enquiry"}]'::jsonb,
    '["Industrial & factory sheds","Commercial buildings","Parking & canopy roofs","Residential roofing"]'::jsonb,
    true
  ),
  (
    'galvanized-iron-gi-sheets',
    'Galvanized Iron (GI) Sheets',
    'Galvanized Iron (GI) Sheets',
    'Zinc-coated steel sheets widely chosen for general roofing, fencing, agricultural shelters, and utility structures.',
    'Suggested category for traditional Galvanized Iron (GI) corrugated and plain sheets offering dependable everyday protection for utility and storage roofing. Exact thickness, coating grade, and sheet sizes are confirmed on enquiry.',
    '/images/prod-gi-sheets.jpg',
    'Stacked Galvanized Iron GI corrugated silver steel sheets',
    null, 'per sheet', 1,
    'Confirm plain or corrugated profile when ordering.',
    'Subject to confirmation',
    '[{"label":"Type","value":"Corrugated / Plain (confirm stock)"},{"label":"Thickness","value":"Editable â€” confirm on enquiry"},{"label":"Width / Length","value":"Confirm available sheet sizes"},{"label":"Finish","value":"Galvanized metallic zinc finish"}]'::jsonb,
    '["Agricultural shelters","Storage sheds","Boundary & utility enclosures","Temporary site roofing"]'::jsonb,
    true
  ),
  (
    'galvalume-sheets',
    'Galvalume Sheets',
    'Galvalume Sheets',
    'Aluminium-zinc alloy coated steel sheets with a satin metallic appearance for long-span shed and industrial roofing.',
    'Suggested category for Galvalume roofing sheets suited for demanding outdoor exposure across warehouses, workshops, and industrial facilities. Please contact us to verify current stock options, sheet lengths, and quotation details.',
    '/images/prod-galvalume.jpg',
    'Brushed metallic silver-grey Galvalume corrugated roofing sheets',
    null, 'per sheet', 1,
    'Share required sheet length and thickness preference.',
    'Subject to confirmation',
    '[{"label":"Coating Type","value":"Aluminium-zinc coated (confirm specs)"},{"label":"Profile","value":"Ribbed / trapezoidal â€” confirm stock"},{"label":"Thickness","value":"Editable â€” confirm on enquiry"},{"label":"Length","value":"Confirm cut-to-length availability"}]'::jsonb,
    '["Warehouses & godowns","Workshops","Agricultural storage","Commercial roofing"]'::jsonb,
    true
  ),
  (
    'polycarbonate-roofing-sheets',
    'Polycarbonate Roofing Sheets',
    'Polycarbonate Roofing Sheets',
    'Translucent skylight and daylighting roofing panels that bring natural light into sheds, patios, and walkways.',
    'Suggested category for transparent and tinted polycarbonate sheets often paired with metal roofing sheds as daylight skylight strips. Sheet profiles, tints, and thicknesses are editable and confirmed upon enquiry.',
    '/images/prod-polycarbonate.jpg',
    'Translucent polycarbonate skylight roofing sheets on a dark steel frame',
    null, 'per sheet', 1,
    'Specify clear or tinted shade preference.',
    'Subject to confirmation',
    '[{"label":"Sheet Type","value":"Corrugated / Solid / Multi-wall (confirm)"},{"label":"Shade / Tint","value":"Clear / Tinted â€” subject to stock"},{"label":"Thickness","value":"Editable â€” confirm on enquiry"},{"label":"Dimensions","value":"Confirm available sheet sizes"}]'::jsonb,
    '["Shed skylight strips","Covered walkways","Atriums & canopies","Carport roofing"]'::jsonb,
    true
  ),
  (
    'metal-roofing-sheets',
    'Metal Roofing Sheets',
    'Metal Roofing Sheets',
    'Ribbed steel roofing panels designed for reliable water runoff and structural coverage on wide-span roofs.',
    'Suggested category covering heavy-duty metal roofing panels for commercial, warehouse, and general construction needs. Material grades, rib profiles, and availability are provided upon quotation request.',
    '/images/prod-metal-roofing.jpg',
    'Wide expanse of dark grey ribbed metal roofing sheets installed on an industrial roof',
    null, 'per sheet', 1,
    'Mention approximate roof area or sheet count.',
    'Subject to confirmation',
    '[{"label":"Material","value":"Steel roofing sheet (confirm grade)"},{"label":"Profile","value":"Ribbed / standing seam (confirm stock)"},{"label":"Thickness","value":"Editable â€” confirm on enquiry"},{"label":"Coverage Width","value":"Confirm on enquiry"}]'::jsonb,
    '["Commercial roofs","Industrial bays","Storage facilities","Utility extensions"]'::jsonb,
    true
  ),
  (
    'roofing-accessories',
    'Roofing Accessories',
    'Roofing Accessories',
    'Essential finishing and fastening items including ridge caps, flashings, gutters, and self-drilling roofing screws.',
    'Suggested category for supporting roofing accessories used to seal ridges, corners, eaves, and sheet overlaps neatly. Reach out with your roofing sheet selection to confirm matching accessories and quantities.',
    '/images/prod-accessories.jpg',
    'Steel roofing accessories including ridge caps, flashings, gutters, and self-drilling screws',
    null, 'per piece', 1,
    'List required accessory types (ridge caps, screws, gutters, etc.).',
    'Subject to confirmation',
    '[{"label":"Items","value":"Ridge caps, flashings, gutters, fasteners (confirm)"},{"label":"Matching Finish","value":"Subject to sheet colour availability"},{"label":"Sizes","value":"Editable â€” confirm on enquiry"},{"label":"Pack Quantity","value":"Confirm per requirement"}]'::jsonb,
    '["Roof ridge sealing","Rainwater drainage","Edge & corner trimming","Sheet fastening"]'::jsonb,
    true
  ),
  (
    'steel-structural-materials',
    'Steel Structural Materials',
    'Steel Structural Materials',
    'Supporting steel sections such as purlins, pipes, angles, and channels commonly used in shed framing.',
    'Suggested category for structural steel materials required alongside roofing sheets to build dependable frames and roof supports. Exact sections, weights, and current stock are subject to confirmation.',
    '/images/prod-structural-steel.jpg',
    'Stacked structural steel materials including purlins, pipes, angles, and beams',
    null, 'per kg', 1,
    'Mention section size (purlin/pipe/angle) and length.',
    'Subject to confirmation',
    '[{"label":"Sections","value":"Purlins, pipes, angles, channels (confirm)"},{"label":"Material Grade","value":"Editable â€” confirm on enquiry"},{"label":"Lengths","value":"Standard / confirm availability"},{"label":"Weight Basis","value":"Quoted upon enquiry"}]'::jsonb,
    '["Roof truss framing","Purlin supports","Wall girts","General steel framing"]'::jsonb,
    false
  ),
  (
    'shed-construction-materials',
    'Shed Construction Materials',
    'Shed Construction Materials',
    'Coordinated roofing sheets, side cladding, purlins, and finishing items supplied for complete shed projects.',
    'Suggested category for bundled material enquiries when planning an industrial, warehouse, commercial, or agricultural shed. Material supply only; please share your project dimensions for a tailored quotation.',
    '/images/prod-shed-materials.jpg',
    'Organized steel shed construction materials staged inside a supply yard',
    null, 'per set', 1,
    'Include shed length, width, and height in order notes.',
    'Subject to confirmation',
    '[{"label":"Scope","value":"Material supply (confirm specific items)"},{"label":"Roof & Wall Sheets","value":"Colour coated / GI / Galvalume (confirm)"},{"label":"Support Items","value":"Structural sections & accessories (confirm)"},{"label":"Quotation","value":"Prepared per project requirement"}]'::jsonb,
    '["Industrial sheds","Warehouse godowns","Agricultural sheds","Commercial workshops"]'::jsonb,
    false
  )
on conflict (id) do nothing;

insert into public.business_settings (id, data)
values (
  'main',
  '{
    "name": "Sana Steel Traders",
    "phoneNumber": "",
    "phoneDisplay": "Contact number to be added",
    "whatsappNumber": "",
    "whatsappDisplay": "WhatsApp number to be added",
    "email": "",
    "hoursConfirmed": false,
    "businessHours": [
      {"days": "Monday â€“ Saturday", "hours": "Hours to be updated"},
      {"days": "Sunday", "hours": "Hours to be updated"}
    ],
    "supplyScopeNote": "Product availability, thicknesses, finishes, and quotations are subject to confirmation. Please contact us directly to confirm current stock.",
    "whatsappMessageTemplate": "Hello {business}, I am interested in {product}. Please share the price, availability, and details.",
    "securityNote": "We never ask for card numbers, UPI PINs, or OTPs on this website. Orders are placed as requests and confirmed directly with Sana Steel Traders.",
    "privacyPolicyText": "Sana Steel Traders respects your privacy. Information submitted through our order or enquiry forms (name, phone number, delivery location, and item requirements) is used solely to respond to your enquiry, prepare quotations, and coordinate your order. We do not sell or share customer contact details with third parties."
  }'::jsonb
)
on conflict (id) do nothing;

