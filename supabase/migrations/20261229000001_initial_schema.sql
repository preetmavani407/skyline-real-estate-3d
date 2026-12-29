-- ============================================================================
-- SKYLINE — 3D Real Estate & Apartment Booking Platform
-- Migration 001: Normalized PostgreSQL Schema, Constraints, Indexes & RPCs
-- Compatible with Supabase PostgreSQL 15+
-- ============================================================================

create extension if not exists pgcrypto;

-- Non-exposed private schema for privileged helper functions
create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

-- ----------------------------------------------------------------------------
-- Utility: updated_at trigger
-- ----------------------------------------------------------------------------
create or replace function private.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := timezone('utc', now());
  return new;
end;
$$;

-- ----------------------------------------------------------------------------
-- 1. Roles & User Role Mapping (Tamper-proof RBAC; never use user_metadata)
-- ----------------------------------------------------------------------------
create table if not exists public.roles (
  id bigint generated always as identity primary key,
  code text not null unique check (
    code in ('super_admin', 'admin', 'builder', 'sales_manager', 'sales_rep', 'customer')
  ),
  name text not null,
  description text,
  created_at timestamptz not null default timezone('utc', now())
);

insert into public.roles (code, name, description) values
  ('super_admin', 'Super Admin', 'Full platform ownership and governance'),
  ('admin', 'Admin', 'Project, booking, customer, and analytics control'),
  ('builder', 'Builder', 'Manage owned projects, towers, inventory, and 3D models'),
  ('sales_manager', 'Sales Manager', 'Manage leads, sales reps, site visits, and conversions'),
  ('sales_rep', 'Sales Representative', 'Handle assigned enquiries, follow-ups, and appointments'),
  ('customer', 'Customer', 'Browse properties, save wishlists, book apartments, view receipts')
on conflict (code) do nothing;

-- ----------------------------------------------------------------------------
-- 2. Builders
-- ----------------------------------------------------------------------------
create table if not exists public.builders (
  id bigint generated always as identity primary key,
  name text not null,
  slug text not null unique,
  rera_registration text not null,
  description text,
  logo_url text,
  website text,
  contact_email text not null,
  contact_phone text not null,
  headquarters_city text not null,
  established_year integer check (established_year between 1900 and 2100),
  verified boolean not null default false,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

-- ----------------------------------------------------------------------------
-- 3. Profiles (linked 1:1 with auth.users)
-- ----------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role_code text not null default 'customer' references public.roles(code),
  builder_id bigint references public.builders(id) on delete set null,
  full_name text not null default '',
  email text not null,
  phone text,
  preferred_language text not null default 'en' check (preferred_language in ('en', 'gu', 'hi')),
  city text,
  avatar_url text,
  pan_last4 text check (pan_last4 is null or char_length(pan_last4) = 4),
  kyc_status text not null default 'pending' check (kyc_status in ('pending', 'verified', 'rejected')),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists profiles_role_code_idx on public.profiles (role_code);
create index if not exists profiles_builder_id_idx on public.profiles (builder_id);

-- Auto-create customer profile on signup (never trusts user-supplied role!)
create or replace function private.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, role_code, full_name, email, phone)
  values (
    new.id,
    'customer',
    coalesce(new.raw_user_meta_data ->> 'full_name', split_part(new.email, '@', 1)),
    coalesce(new.email, ''),
    new.raw_user_meta_data ->> 'phone'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function private.handle_new_user();

-- ----------------------------------------------------------------------------
-- Private RBAC helper functions (non-exposed schema, strict search_path)
-- ----------------------------------------------------------------------------
create or replace function private.current_user_role()
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select p.role_code
  from public.profiles p
  where p.id = (select auth.uid())
$$;

create or replace function private.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(private.current_user_role() in ('super_admin', 'admin'), false);
$$;

create or replace function private.is_sales()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(private.current_user_role() in ('super_admin', 'admin', 'sales_manager', 'sales_rep'), false);
$$;

create or replace function private.current_builder_id()
returns bigint
language sql
stable
security definer
set search_path = ''
as $$
  select p.builder_id
  from public.profiles p
  where p.id = (select auth.uid()) and p.role_code = 'builder';
$$;

-- ----------------------------------------------------------------------------
-- 4. Projects
-- ----------------------------------------------------------------------------
create table if not exists public.projects (
  id bigint generated always as identity primary key,
  builder_id bigint not null references public.builders(id) on delete restrict,
  slug text not null unique,
  name text not null,
  tagline text,
  description text not null,
  property_type text not null default 'Residential Apartments' check (
    property_type in ('Residential Apartments', 'Sky Villas', 'Penthouses', 'Mixed Luxury')
  ),
  city text not null,
  locality text not null,
  state text not null,
  address text not null,
  latitude double precision not null,
  longitude double precision not null,
  starting_price bigint not null check (starting_price >= 0),
  max_price bigint not null check (max_price >= starting_price),
  total_towers integer not null default 1 check (total_towers > 0),
  total_floors integer not null default 1 check (total_floors > 0),
  possession_date date not null,
  rera_id text not null unique,
  rera_url text,
  status text not null default 'under_construction' check (
    status in ('pre_launch', 'under_construction', 'nearing_possession', 'ready_to_move')
  ),
  featured boolean not null default false,
  collection text check (
    collection in ('Ultra Luxury', 'Skyline Signature', 'Green Living', 'Waterfront', 'Executive Residences')
  ),
  hero_image_url text not null,
  gallery_urls text[] not null default '{}',
  video_url text,
  brochure_url text,
  master_plan_url text,
  virtual_tour_url text,
  glb_model_url text,
  construction_progress integer not null default 0 check (construction_progress between 0 and 100),
  construction_updates jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists projects_builder_id_idx on public.projects (builder_id);
create index if not exists projects_city_status_idx on public.projects (city, status);
create index if not exists projects_featured_idx on public.projects (featured) where featured = true;

-- ----------------------------------------------------------------------------
-- 5. Towers, Floors & Apartments
-- ----------------------------------------------------------------------------
create table if not exists public.towers (
  id bigint generated always as identity primary key,
  project_id bigint not null references public.projects(id) on delete cascade,
  code text not null,
  name text not null,
  total_floors integer not null check (total_floors between 1 and 100),
  units_per_floor integer not null default 4 check (units_per_floor between 1 and 20),
  position_x double precision not null default 0,
  position_z double precision not null default 0,
  height_meters double precision not null default 54,
  orientation_deg double precision not null default 0,
  glb_model_url text,
  possession_date date,
  unique (project_id, code),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists towers_project_id_idx on public.towers (project_id);

create table if not exists public.floors (
  id bigint generated always as identity primary key,
  tower_id bigint not null references public.towers(id) on delete cascade,
  floor_number integer not null check (floor_number >= 0),
  label text not null,
  elevation_meters double precision not null default 3.4,
  floor_plan_url text,
  is_refuge_floor boolean not null default false,
  unique (tower_id, floor_number),
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists floors_tower_id_idx on public.floors (tower_id);

create table if not exists public.apartments (
  id bigint generated always as identity primary key,
  project_id bigint not null references public.projects(id) on delete cascade,
  tower_id bigint not null references public.towers(id) on delete cascade,
  floor_id bigint not null references public.floors(id) on delete cascade,
  flat_number text not null,
  floor_number integer not null,
  unit_slot integer not null check (unit_slot between 0 and 19),
  bhk integer not null check (bhk between 1 and 6),
  configuration_label text not null,
  carpet_area_sqft numeric(10, 2) not null check (carpet_area_sqft > 0),
  builtup_area_sqft numeric(10, 2) not null check (builtup_area_sqft >= carpet_area_sqft),
  balcony_area_sqft numeric(10, 2) not null default 0 check (balcony_area_sqft >= 0),
  facing text not null check (
    facing in ('East', 'West', 'North', 'South', 'North-East', 'North-West', 'South-East', 'South-West')
  ),
  parking_slots integer not null default 1 check (parking_slots >= 0),
  base_price bigint not null check (base_price > 0),
  floor_rise_charge bigint not null default 0 check (floor_rise_charge >= 0),
  plc_charge bigint not null default 0 check (plc_charge >= 0),
  total_price bigint generated always as (base_price + floor_rise_charge + plc_charge) stored,
  booking_token_amount bigint not null default 100000 check (booking_token_amount > 0),
  status text not null default 'available' check (
    status in ('available', 'booked', 'sold', 'reserved')
  ),
  reserved_by uuid references public.profiles(id) on delete set null,
  reserved_until timestamptz,
  room_config jsonb not null default '[]'::jsonb,
  highlights text[] not null default '{}',
  is_corner_unit boolean not null default false,
  unique (tower_id, flat_number),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists apartments_project_status_idx on public.apartments (project_id, status);
create index if not exists apartments_tower_floor_idx on public.apartments (tower_id, floor_number);
create index if not exists apartments_filter_idx on public.apartments (bhk, status, total_price);
create index if not exists apartments_available_idx on public.apartments (project_id, bhk)
  where status = 'available';
create index if not exists apartments_reserved_expiry_idx on public.apartments (reserved_until)
  where status = 'reserved';

-- ----------------------------------------------------------------------------
-- 6. Apartment Images & Floor Plans
-- ----------------------------------------------------------------------------
create table if not exists public.apartment_images (
  id bigint generated always as identity primary key,
  apartment_id bigint references public.apartments(id) on delete cascade,
  project_id bigint not null references public.projects(id) on delete cascade,
  room_type text not null default 'living' check (
    room_type in ('exterior', 'living', 'bedroom', 'kitchen', 'bathroom', 'balcony', 'amenity', 'panorama_360')
  ),
  title text not null,
  image_url text not null,
  is_primary boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists apartment_images_project_idx on public.apartment_images (project_id);
create index if not exists apartment_images_apartment_idx on public.apartment_images (apartment_id);

create table if not exists public.floor_plans (
  id bigint generated always as identity primary key,
  project_id bigint not null references public.projects(id) on delete cascade,
  apartment_id bigint references public.apartments(id) on delete set null,
  title text not null,
  bhk integer not null check (bhk between 1 and 6),
  carpet_area_sqft numeric(10, 2) not null,
  plan_2d_url text,
  plan_3d_glb_url text,
  dimensions_json jsonb not null default '[]'::jsonb,
  is_sample boolean not null default false,
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists floor_plans_project_idx on public.floor_plans (project_id);

-- ----------------------------------------------------------------------------
-- 7. Amenities
-- ----------------------------------------------------------------------------
create table if not exists public.amenities (
  id bigint generated always as identity primary key,
  slug text not null unique,
  name text not null,
  category text not null check (
    category in ('Wellness', 'Recreation', 'Smart Living', 'Security', 'Green Spaces', 'Hospitality')
  ),
  icon text not null,
  description text,
  created_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.project_amenities (
  project_id bigint not null references public.projects(id) on delete cascade,
  amenity_id bigint not null references public.amenities(id) on delete cascade,
  highlight_note text,
  primary key (project_id, amenity_id)
);

-- ----------------------------------------------------------------------------
-- 8. Bookings & Concurrency-Safe Double-Booking Protection
-- ----------------------------------------------------------------------------
create table if not exists public.bookings (
  id bigint generated always as identity primary key,
  booking_ref text not null unique,
  user_id uuid not null references public.profiles(id) on delete restrict,
  project_id bigint not null references public.projects(id) on delete restrict,
  tower_id bigint not null references public.towers(id) on delete restrict,
  apartment_id bigint not null references public.apartments(id) on delete restrict,
  customer_name text not null,
  customer_email text not null,
  customer_phone text not null,
  co_applicant_name text,
  address text,
  payment_plan text not null check (
    payment_plan in ('clp', 'down_payment', 'possession_linked', 'full_payment')
  ),
  unit_price bigint not null check (unit_price > 0),
  token_amount bigint not null check (token_amount > 0),
  gst_amount bigint not null default 0 check (gst_amount >= 0),
  stamp_duty_amount bigint not null default 0 check (stamp_duty_amount >= 0),
  total_payable bigint not null check (total_payable > 0),
  amount_paid bigint not null default 0 check (amount_paid >= 0),
  status text not null default 'reserved' check (
    status in ('reserved', 'confirmed', 'cancellation_requested', 'cancelled', 'expired', 'refunded')
  ),
  payment_status text not null default 'pending' check (
    payment_status in ('pending', 'partially_paid', 'paid', 'failed', 'refunded')
  ),
  reservation_expires_at timestamptz not null,
  confirmed_at timestamptz,
  cancelled_at timestamptz,
  cancellation_reason text,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

-- CRITICAL: Prevents two concurrent customers from holding/confirming the same flat!
create unique index if not exists bookings_active_apartment_uniq
  on public.bookings (apartment_id)
  where status in ('reserved', 'confirmed', 'cancellation_requested');

create index if not exists bookings_user_id_idx on public.bookings (user_id);
create index if not exists bookings_project_status_idx on public.bookings (project_id, status);

-- ----------------------------------------------------------------------------
-- 9. Payments & Webhooks (Server-verified & Idempotent)
-- ----------------------------------------------------------------------------
create table if not exists public.booking_payments (
  id bigint generated always as identity primary key,
  booking_id bigint not null references public.bookings(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete restrict,
  receipt_ref text not null unique,
  payment_type text not null check (
    payment_type in ('token', 'down_payment', 'installment', 'full_payment', 'refund')
  ),
  amount_paise bigint not null check (amount_paise > 0),
  currency text not null default 'INR',
  gateway text not null default 'razorpay' check (gateway in ('razorpay', 'neft_rtgs', 'manual_verified')),
  gateway_order_id text,
  gateway_payment_id text unique,
  gateway_signature text,
  status text not null default 'created' check (
    status in ('created', 'authorized', 'captured', 'failed', 'refunded')
  ),
  idempotency_key text not null unique,
  is_test_mode boolean not null default true,
  failure_reason text,
  paid_at timestamptz,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists booking_payments_booking_id_idx on public.booking_payments (booking_id);
create index if not exists booking_payments_user_id_idx on public.booking_payments (user_id);
create index if not exists booking_payments_order_id_idx on public.booking_payments (gateway_order_id);

create table if not exists public.payment_webhooks (
  id bigint generated always as identity primary key,
  gateway text not null default 'razorpay',
  event_id text not null unique,
  event_type text not null,
  signature_verified boolean not null default false,
  payload jsonb not null,
  processed boolean not null default false,
  error_message text,
  received_at timestamptz not null default timezone('utc', now()),
  processed_at timestamptz
);

-- ----------------------------------------------------------------------------
-- 10. Sales Representatives, Site Visits, Enquiries & Leads
-- ----------------------------------------------------------------------------
create table if not exists public.sales_representatives (
  id bigint generated always as identity primary key,
  profile_id uuid unique references public.profiles(id) on delete set null,
  full_name text not null,
  email text not null unique,
  phone text not null,
  city text not null,
  specialization text,
  active boolean not null default true,
  target_bookings_monthly integer not null default 5,
  created_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.site_visits (
  id bigint generated always as identity primary key,
  user_id uuid references public.profiles(id) on delete set null,
  project_id bigint not null references public.projects(id) on delete cascade,
  sales_rep_id bigint references public.sales_representatives(id) on delete set null,
  customer_name text not null,
  customer_phone text not null,
  customer_email text not null,
  visit_date date not null,
  visit_slot text not null check (
    visit_slot in ('10:00 AM', '11:30 AM', '01:00 PM', '03:00 PM', '04:30 PM', '06:00 PM')
  ),
  message text,
  status text not null default 'scheduled' check (
    status in ('scheduled', 'rescheduled', 'completed', 'cancelled', 'no_show')
  ),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

-- Prevent double-booking exact sales rep slot
create unique index if not exists site_visits_slot_conflict_idx
  on public.site_visits (sales_rep_id, visit_date, visit_slot)
  where sales_rep_id is not null and status in ('scheduled', 'rescheduled');

create index if not exists site_visits_project_date_idx on public.site_visits (project_id, visit_date);
create index if not exists site_visits_user_id_idx on public.site_visits (user_id);

create table if not exists public.enquiries (
  id bigint generated always as identity primary key,
  project_id bigint references public.projects(id) on delete set null,
  apartment_id bigint references public.apartments(id) on delete set null,
  full_name text not null,
  email text not null,
  phone text not null,
  source text not null default 'website' check (
    source in ('website', 'whatsapp', 'project_page', 'flat_page', 'newsletter', 'callback')
  ),
  message text,
  preferred_language text not null default 'en' check (preferred_language in ('en', 'gu', 'hi')),
  status text not null default 'new' check (status in ('new', 'contacted', 'qualified', 'closed')),
  assigned_rep_id bigint references public.sales_representatives(id) on delete set null,
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists enquiries_status_idx on public.enquiries (status, created_at desc);

create table if not exists public.leads (
  id bigint generated always as identity primary key,
  enquiry_id bigint references public.enquiries(id) on delete set null,
  project_id bigint references public.projects(id) on delete set null,
  assigned_rep_id bigint references public.sales_representatives(id) on delete set null,
  full_name text not null,
  email text not null,
  phone text not null,
  budget_min bigint,
  budget_max bigint,
  preferred_bhk integer,
  stage text not null default 'new' check (
    stage in ('new', 'contacted', 'site_visit_done', 'negotiation', 'booked', 'lost')
  ),
  score integer not null default 50 check (score between 0 and 100),
  next_follow_up_at timestamptz,
  notes text,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists leads_assigned_stage_idx on public.leads (assigned_rep_id, stage);

create table if not exists public.newsletter_subscribers (
  id bigint generated always as identity primary key,
  email text not null unique,
  preferred_language text not null default 'en' check (preferred_language in ('en', 'gu', 'hi')),
  subscribed_at timestamptz not null default timezone('utc', now())
);

-- ----------------------------------------------------------------------------
-- 11. Notifications, Documents, Wishlists, Support Tickets & Audit Logs
-- ----------------------------------------------------------------------------
create table if not exists public.notifications (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  body text not null,
  category text not null default 'booking' check (
    category in ('booking', 'payment', 'site_visit', 'document', 'system', 'offer')
  ),
  link_url text,
  is_read boolean not null default false,
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists notifications_user_unread_idx on public.notifications (user_id, is_read, created_at desc);

create table if not exists public.documents (
  id bigint generated always as identity primary key,
  user_id uuid references public.profiles(id) on delete cascade,
  booking_id bigint references public.bookings(id) on delete cascade,
  project_id bigint references public.projects(id) on delete cascade,
  doc_type text not null check (
    doc_type in ('receipt', 'allotment_letter', 'confirmation', 'floor_plan', 'brochure', 'rera_certificate', 'agreement_draft')
  ),
  title text not null,
  storage_path text not null,
  is_public boolean not null default false,
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists documents_user_id_idx on public.documents (user_id);
create index if not exists documents_booking_id_idx on public.documents (booking_id);

create table if not exists public.wishlists (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.profiles(id) on delete cascade,
  project_id bigint references public.projects(id) on delete cascade,
  apartment_id bigint references public.apartments(id) on delete cascade,
  created_at timestamptz not null default timezone('utc', now()),
  check (project_id is not null or apartment_id is not null)
);

create unique index if not exists wishlists_user_project_uniq
  on public.wishlists (user_id, project_id) where apartment_id is null;
create unique index if not exists wishlists_user_apartment_uniq
  on public.wishlists (user_id, apartment_id) where apartment_id is not null;

create table if not exists public.support_tickets (
  id bigint generated always as identity primary key,
  ticket_ref text not null unique,
  user_id uuid not null references public.profiles(id) on delete cascade,
  booking_id bigint references public.bookings(id) on delete set null,
  subject text not null,
  category text not null check (category in ('booking', 'payment', 'document', 'site_visit', 'technical', 'other')),
  message text not null,
  status text not null default 'open' check (status in ('open', 'in_progress', 'resolved', 'closed')),
  priority text not null default 'normal' check (priority in ('low', 'normal', 'high', 'urgent')),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists support_tickets_user_id_idx on public.support_tickets (user_id);

create table if not exists public.audit_logs (
  id bigint generated always as identity primary key,
  actor_id uuid references public.profiles(id) on delete set null,
  action text not null,
  entity_type text not null,
  entity_id text not null,
  old_values jsonb,
  new_values jsonb,
  ip_address text,
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists audit_logs_entity_idx on public.audit_logs (entity_type, entity_id);
create index if not exists audit_logs_created_at_idx on public.audit_logs (created_at desc);

-- Attach updated_at triggers
do $$
declare
  tbl text;
begin
  foreach tbl in array array[
    'builders', 'profiles', 'projects', 'towers', 'apartments',
    'bookings', 'booking_payments', 'site_visits', 'leads', 'support_tickets'
  ] loop
    execute format('drop trigger if exists trg_%I_updated_at on public.%I', tbl, tbl);
    execute format(
      'create trigger trg_%I_updated_at before update on public.%I for each row execute function private.set_updated_at()',
      tbl, tbl
    );
  end loop;
end $$;

-- ----------------------------------------------------------------------------
-- 12. Security-Invoker Views (never bypass RLS)
-- ----------------------------------------------------------------------------
create or replace view public.project_inventory_summary
with (security_invoker = true) as
select
  p.id as project_id,
  p.slug,
  p.name,
  p.city,
  count(a.id)::integer as total_apartments,
  count(a.id) filter (where a.status = 'available')::integer as available_apartments,
  count(a.id) filter (where a.status = 'reserved')::integer as reserved_apartments,
  count(a.id) filter (where a.status = 'booked')::integer as booked_apartments,
  count(a.id) filter (where a.status = 'sold')::integer as sold_apartments,
  min(a.total_price) filter (where a.status = 'available') as lowest_available_price
from public.projects p
left join public.apartments a on a.project_id = p.id
group by p.id, p.slug, p.name, p.city;

-- ----------------------------------------------------------------------------
-- 13. Transaction-Safe Atomic Booking & Reservation RPC Functions
-- ----------------------------------------------------------------------------

-- Sweep expired temporary holds
create or replace function public.release_expired_reservations()
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_released integer := 0;
begin
  -- Expire stale reserved bookings
  with expired as (
    update public.bookings
    set status = 'expired',
        payment_status = case when payment_status = 'pending' then 'failed' else payment_status end
    where status = 'reserved'
      and reservation_expires_at < timezone('utc', now())
    returning apartment_id
  )
  update public.apartments a
  set status = 'available',
      reserved_by = null,
      reserved_until = null
  from expired e
  where a.id = e.apartment_id
    and a.status = 'reserved';

  get diagnostics v_released = row_count;
  return v_released;
end;
$$;

revoke execute on function public.release_expired_reservations() from public, anon, authenticated;
grant execute on function public.release_expired_reservations() to service_role;

-- Atomic apartment reservation with advisory lock + FOR UPDATE row lock
create or replace function public.reserve_apartment(
  p_apartment_id bigint,
  p_payment_plan text,
  p_customer_name text,
  p_customer_email text,
  p_customer_phone text,
  p_co_applicant_name text default null,
  p_address text default null,
  p_hold_minutes integer default 30
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := (select auth.uid());
  v_apt public.apartments%rowtype;
  v_expires timestamptz := timezone('utc', now()) + make_interval(mins => greatest(5, least(p_hold_minutes, 120)));
  v_ref text;
  v_gst bigint;
  v_stamp bigint;
  v_booking public.bookings%rowtype;
begin
  if v_user_id is null then
    raise exception 'Authentication required to reserve an apartment' using errcode = '42501';
  end if;

  if p_payment_plan not in ('clp', 'down_payment', 'possession_linked', 'full_payment') then
    raise exception 'Invalid payment plan' using errcode = '22023';
  end if;

  -- Serialize concurrent attempts on the exact same apartment
  perform pg_advisory_xact_lock(77001, p_apartment_id::integer);

  select * into v_apt
  from public.apartments
  where id = p_apartment_id
  for update;

  if not found then
    raise exception 'Apartment not found' using errcode = 'P0002';
  end if;

  -- Auto-release expired hold on this unit atomically
  if v_apt.status = 'reserved' and v_apt.reserved_until is not null and v_apt.reserved_until < timezone('utc', now()) then
    update public.bookings
    set status = 'expired'
    where apartment_id = p_apartment_id and status = 'reserved';

    update public.apartments
    set status = 'available', reserved_by = null, reserved_until = null
    where id = p_apartment_id;

    v_apt.status := 'available';
  end if;

  if v_apt.status <> 'available' then
    raise exception 'This apartment is currently % and cannot be reserved', v_apt.status
      using errcode = '23505';
  end if;

  v_ref := 'SKY-' || to_char(timezone('utc', now()), 'YYYYMMDD') || '-' || upper(substr(encode(extensions.gen_random_bytes(3), 'hex'), 1, 6));
  v_gst := round(v_apt.total_price * 0.05);       -- 5% residential GST estimate
  v_stamp := round(v_apt.total_price * 0.049);    -- ~4.9% stamp duty baseline

  update public.apartments
  set status = 'reserved',
      reserved_by = v_user_id,
      reserved_until = v_expires
  where id = p_apartment_id;

  insert into public.bookings (
    booking_ref, user_id, project_id, tower_id, apartment_id,
    customer_name, customer_email, customer_phone, co_applicant_name, address,
    payment_plan, unit_price, token_amount, gst_amount, stamp_duty_amount,
    total_payable, status, payment_status, reservation_expires_at
  ) values (
    v_ref, v_user_id, v_apt.project_id, v_apt.tower_id, v_apt.id,
    p_customer_name, p_customer_email, p_customer_phone, p_co_applicant_name, p_address,
    p_payment_plan, v_apt.total_price, v_apt.booking_token_amount, v_gst, v_stamp,
    v_apt.total_price + v_gst + v_stamp, 'reserved', 'pending', v_expires
  )
  returning * into v_booking;

  insert into public.notifications (user_id, title, body, category, link_url)
  values (
    v_user_id,
    'Apartment Reserved — ' || v_apt.flat_number,
    format('Booking %s holds %s until %s UTC. Complete token payment to confirm.', v_ref, v_apt.flat_number, to_char(v_expires, 'DD Mon YYYY HH24:MI')),
    'booking',
    '/payment?booking=' || v_ref
  );

  insert into public.audit_logs (actor_id, action, entity_type, entity_id, new_values)
  values (
    v_user_id, 'booking.reserved', 'booking', v_booking.id::text,
    jsonb_build_object('booking_ref', v_ref, 'apartment_id', v_apt.id, 'expires_at', v_expires)
  );

  return to_jsonb(v_booking);
end;
$$;

revoke execute on function public.reserve_apartment(bigint, text, text, text, text, text, text, integer) from public, anon;
grant execute on function public.reserve_apartment(bigint, text, text, text, text, text, text, integer) to authenticated;

-- Service-role-only payment confirmation (called ONLY by verified Razorpay API/webhook)
create or replace function public.confirm_booking_payment(
  p_booking_id bigint,
  p_gateway_order_id text,
  p_gateway_payment_id text,
  p_gateway_signature text,
  p_amount_paise bigint,
  p_payment_type text,
  p_idempotency_key text,
  p_is_test_mode boolean default true
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_booking public.bookings%rowtype;
  v_existing public.booking_payments%rowtype;
  v_receipt_ref text;
  v_amount_inr bigint := p_amount_paise / 100;
  v_new_paid bigint;
begin
  -- Idempotency check
  select * into v_existing
  from public.booking_payments
  where gateway_payment_id = p_gateway_payment_id
     or idempotency_key = p_idempotency_key
  limit 1;

  if found then
    return jsonb_build_object('idempotent', true, 'receipt_ref', v_existing.receipt_ref, 'payment_id', v_existing.id);
  end if;

  select * into v_booking
  from public.bookings
  where id = p_booking_id
  for update;

  if not found then
    raise exception 'Booking not found' using errcode = 'P0002';
  end if;

  v_receipt_ref := 'RCP-' || to_char(timezone('utc', now()), 'YYYYMMDD') || '-' || upper(substr(encode(extensions.gen_random_bytes(3), 'hex'), 1, 6));

  insert into public.booking_payments (
    booking_id, user_id, receipt_ref, payment_type, amount_paise, currency,
    gateway, gateway_order_id, gateway_payment_id, gateway_signature,
    status, idempotency_key, is_test_mode, paid_at
  ) values (
    v_booking.id, v_booking.user_id, v_receipt_ref, p_payment_type, p_amount_paise, 'INR',
    'razorpay', p_gateway_order_id, p_gateway_payment_id, p_gateway_signature,
    'captured', p_idempotency_key, p_is_test_mode, timezone('utc', now())
  );

  v_new_paid := v_booking.amount_paid + v_amount_inr;

  update public.bookings
  set amount_paid = v_new_paid,
      status = 'confirmed',
      payment_status = case when v_new_paid >= total_payable then 'paid' else 'partially_paid' end,
      confirmed_at = coalesce(confirmed_at, timezone('utc', now()))
  where id = v_booking.id;

  update public.apartments
  set status = 'booked',
      reserved_until = null
  where id = v_booking.apartment_id;

  insert into public.notifications (user_id, title, body, category, link_url)
  values (
    v_booking.user_id,
    'Booking Confirmed — ' || v_booking.booking_ref,
    format('Payment verified (Receipt %s). Your apartment booking is confirmed.', v_receipt_ref),
    'payment',
    '/booking-confirmation?ref=' || v_booking.booking_ref
  );

  insert into public.audit_logs (actor_id, action, entity_type, entity_id, new_values)
  values (
    v_booking.user_id, 'payment.verified', 'booking', v_booking.id::text,
    jsonb_build_object('receipt_ref', v_receipt_ref, 'gateway_payment_id', p_gateway_payment_id, 'amount_inr', v_amount_inr)
  );

  return jsonb_build_object('idempotent', false, 'receipt_ref', v_receipt_ref, 'booking_ref', v_booking.booking_ref);
end;
$$;

revoke execute on function public.confirm_booking_payment(bigint, text, text, text, bigint, text, text, boolean) from public, anon, authenticated;
grant execute on function public.confirm_booking_payment(bigint, text, text, text, bigint, text, text, boolean) to service_role;
