-- ============================================================================
-- SKYLINE — 3D Real Estate & Apartment Booking Platform
-- Migration 002: Row Level Security (RLS), Grants & Storage Buckets
-- Strictly avoids deprecated auth.role() and user_metadata authorization
-- ============================================================================

-- Expose schema safely via Data API with RLS enforced on every single table
grant usage on schema public to anon, authenticated;

-- Enable RLS on ALL public tables
alter table public.roles enable row level security;
alter table public.builders enable row level security;
alter table public.profiles enable row level security;
alter table public.projects enable row level security;
alter table public.towers enable row level security;
alter table public.floors enable row level security;
alter table public.apartments enable row level security;
alter table public.apartment_images enable row level security;
alter table public.floor_plans enable row level security;
alter table public.amenities enable row level security;
alter table public.project_amenities enable row level security;
alter table public.bookings enable row level security;
alter table public.booking_payments enable row level security;
alter table public.payment_webhooks enable row level security;
alter table public.sales_representatives enable row level security;
alter table public.site_visits enable row level security;
alter table public.enquiries enable row level security;
alter table public.leads enable row level security;
alter table public.newsletter_subscribers enable row level security;
alter table public.notifications enable row level security;
alter table public.documents enable row level security;
alter table public.wishlists enable row level security;
alter table public.support_tickets enable row level security;
alter table public.audit_logs enable row level security;

-- ----------------------------------------------------------------------------
-- Public Catalog Read Policies (roles, builders, projects, towers, floors,
-- apartments, images, floor plans, amenities)
-- ----------------------------------------------------------------------------
create policy "roles_read_public" on public.roles for select to anon, authenticated using (true);
create policy "builders_read_public" on public.builders for select to anon, authenticated using (true);
create policy "projects_read_public" on public.projects for select to anon, authenticated using (true);
create policy "towers_read_public" on public.towers for select to anon, authenticated using (true);
create policy "floors_read_public" on public.floors for select to anon, authenticated using (true);
create policy "apartments_read_public" on public.apartments for select to anon, authenticated using (true);
create policy "apartment_images_read_public" on public.apartment_images for select to anon, authenticated using (true);
create policy "floor_plans_read_public" on public.floor_plans for select to anon, authenticated using (true);
create policy "amenities_read_public" on public.amenities for select to anon, authenticated using (true);
create policy "project_amenities_read_public" on public.project_amenities for select to anon, authenticated using (true);

-- Catalog Write Policies: Admin or owning Builder
create policy "builders_admin_manage" on public.builders
  for all to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

create policy "projects_manage_admin_or_builder" on public.projects
  for all to authenticated
  using ((select private.is_admin()) or builder_id = (select private.current_builder_id()))
  with check ((select private.is_admin()) or builder_id = (select private.current_builder_id()));

create policy "towers_manage_admin_or_builder" on public.towers
  for all to authenticated
  using (
    (select private.is_admin()) or exists (
      select 1 from public.projects p
      where p.id = project_id and p.builder_id = (select private.current_builder_id())
    )
  )
  with check (
    (select private.is_admin()) or exists (
      select 1 from public.projects p
      where p.id = project_id and p.builder_id = (select private.current_builder_id())
    )
  );

create policy "floors_manage_admin_or_builder" on public.floors
  for all to authenticated
  using (
    (select private.is_admin()) or exists (
      select 1 from public.towers t
      join public.projects p on p.id = t.project_id
      where t.id = tower_id and p.builder_id = (select private.current_builder_id())
    )
  )
  with check (
    (select private.is_admin()) or exists (
      select 1 from public.towers t
      join public.projects p on p.id = t.project_id
      where t.id = tower_id and p.builder_id = (select private.current_builder_id())
    )
  );

create policy "apartments_manage_admin_or_builder" on public.apartments
  for all to authenticated
  using (
    (select private.is_admin()) or exists (
      select 1 from public.projects p
      where p.id = project_id and p.builder_id = (select private.current_builder_id())
    )
  )
  with check (
    (select private.is_admin()) or exists (
      select 1 from public.projects p
      where p.id = project_id and p.builder_id = (select private.current_builder_id())
    )
  );

create policy "apartment_images_manage" on public.apartment_images
  for all to authenticated
  using (
    (select private.is_admin()) or exists (
      select 1 from public.projects p
      where p.id = project_id and p.builder_id = (select private.current_builder_id())
    )
  )
  with check (
    (select private.is_admin()) or exists (
      select 1 from public.projects p
      where p.id = project_id and p.builder_id = (select private.current_builder_id())
    )
  );

create policy "floor_plans_manage" on public.floor_plans
  for all to authenticated
  using (
    (select private.is_admin()) or exists (
      select 1 from public.projects p
      where p.id = project_id and p.builder_id = (select private.current_builder_id())
    )
  )
  with check (
    (select private.is_admin()) or exists (
      select 1 from public.projects p
      where p.id = project_id and p.builder_id = (select private.current_builder_id())
    )
  );

create policy "amenities_admin_manage" on public.amenities
  for all to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

create policy "project_amenities_manage" on public.project_amenities
  for all to authenticated
  using (
    (select private.is_admin()) or exists (
      select 1 from public.projects p
      where p.id = project_id and p.builder_id = (select private.current_builder_id())
    )
  )
  with check (
    (select private.is_admin()) or exists (
      select 1 from public.projects p
      where p.id = project_id and p.builder_id = (select private.current_builder_id())
    )
  );

-- ----------------------------------------------------------------------------
-- Profiles: users read/update own safe fields; cannot self-escalate role!
-- ----------------------------------------------------------------------------
create policy "profiles_select_own_or_admin" on public.profiles
  for select to authenticated
  using ((select auth.uid()) = id or (select private.is_admin()) or (select private.is_sales()));

create policy "profiles_update_own_safe" on public.profiles
  for update to authenticated
  using ((select auth.uid()) = id)
  with check (
    (select auth.uid()) = id
    and role_code = (select p.role_code from public.profiles p where p.id = (select auth.uid()))
  );

create policy "profiles_admin_all" on public.profiles
  for all to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

-- ----------------------------------------------------------------------------
-- Bookings & Payments: owner, owning builder (read), or admin
-- Inserts/confirmations happen via RPCs / service role only!
-- ----------------------------------------------------------------------------
create policy "bookings_select_scoped" on public.bookings
  for select to authenticated
  using (
    user_id = (select auth.uid())
    or (select private.is_admin())
    or (select private.is_sales())
    or exists (
      select 1 from public.projects p
      where p.id = project_id and p.builder_id = (select private.current_builder_id())
    )
  );

create policy "bookings_owner_cancel_request" on public.bookings
  for update to authenticated
  using (user_id = (select auth.uid()) and status in ('reserved', 'confirmed'))
  with check (user_id = (select auth.uid()) and status = 'cancellation_requested');

create policy "bookings_admin_manage" on public.bookings
  for all to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

create policy "payments_select_scoped" on public.booking_payments
  for select to authenticated
  using (user_id = (select auth.uid()) or (select private.is_admin()));

-- payment_webhooks: strictly service_role only (no anon/authenticated policies)
create policy "webhooks_admin_read" on public.payment_webhooks
  for select to authenticated
  using ((select private.is_admin()));

-- ----------------------------------------------------------------------------
-- Sales, Site Visits, Enquiries, Leads & Newsletter
-- ----------------------------------------------------------------------------
create policy "sales_reps_read_authenticated" on public.sales_representatives
  for select to authenticated
  using ((select private.is_sales()) or (select private.is_admin()));

create policy "sales_reps_admin_manage" on public.sales_representatives
  for all to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

create policy "site_visits_insert_public" on public.site_visits
  for insert to anon, authenticated
  with check (user_id is null or user_id = (select auth.uid()));

create policy "site_visits_select_scoped" on public.site_visits
  for select to authenticated
  using (
    user_id = (select auth.uid())
    or (select private.is_sales())
    or (select private.is_admin())
  );

create policy "site_visits_update_scoped" on public.site_visits
  for update to authenticated
  using (user_id = (select auth.uid()) or (select private.is_sales()))
  with check (user_id = (select auth.uid()) or (select private.is_sales()));

create policy "enquiries_insert_public" on public.enquiries
  for insert to anon, authenticated
  with check (true);

create policy "enquiries_read_sales" on public.enquiries
  for select to authenticated
  using ((select private.is_sales()));

create policy "enquiries_update_sales" on public.enquiries
  for update to authenticated
  using ((select private.is_sales()))
  with check ((select private.is_sales()));

create policy "leads_manage_sales" on public.leads
  for all to authenticated
  using ((select private.is_sales()))
  with check ((select private.is_sales()));

create policy "newsletter_insert_public" on public.newsletter_subscribers
  for insert to anon, authenticated
  with check (true);

create policy "newsletter_read_admin" on public.newsletter_subscribers
  for select to authenticated
  using ((select private.is_admin()));

-- ----------------------------------------------------------------------------
-- Notifications, Documents, Wishlists, Support Tickets & Audit Logs
-- ----------------------------------------------------------------------------
create policy "notifications_select_own" on public.notifications
  for select to authenticated
  using (user_id = (select auth.uid()));

create policy "notifications_update_own" on public.notifications
  for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create policy "documents_select_scoped" on public.documents
  for select to anon, authenticated
  using (
    is_public = true
    or (user_id = (select auth.uid()))
    or (select private.is_admin())
  );

create policy "documents_manage_admin" on public.documents
  for all to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

create policy "wishlists_manage_own" on public.wishlists
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create policy "tickets_select_own_or_admin" on public.support_tickets
  for select to authenticated
  using (user_id = (select auth.uid()) or (select private.is_admin()) or (select private.is_sales()));

create policy "tickets_insert_own" on public.support_tickets
  for insert to authenticated
  with check (user_id = (select auth.uid()));

create policy "tickets_update_admin" on public.support_tickets
  for update to authenticated
  using ((select private.is_admin()) or (select private.is_sales()))
  with check ((select private.is_admin()) or (select private.is_sales()));

create policy "audit_logs_read_admin" on public.audit_logs
  for select to authenticated
  using ((select private.is_admin()));

-- ----------------------------------------------------------------------------
-- Explicit Data API Table Grants (least privilege)
-- ----------------------------------------------------------------------------
grant select on public.roles, public.builders, public.projects, public.towers,
  public.floors, public.apartments, public.apartment_images, public.floor_plans,
  public.amenities, public.project_amenities, public.project_inventory_summary
  to anon, authenticated;

grant insert on public.enquiries, public.newsletter_subscribers, public.site_visits
  to anon, authenticated;

grant select, update on public.profiles, public.notifications to authenticated;
grant select, update on public.bookings to authenticated;
grant select on public.booking_payments, public.documents, public.audit_logs to authenticated;
grant select, insert, delete on public.wishlists to authenticated;
grant select, insert, update on public.support_tickets, public.site_visits to authenticated;
grant select, insert, update, delete on public.projects, public.towers, public.floors,
  public.apartments, public.apartment_images, public.floor_plans, public.project_amenities,
  public.leads, public.sales_representatives, public.enquiries, public.builders, public.amenities,
  public.documents
  to authenticated;

-- ----------------------------------------------------------------------------
-- Storage Buckets & Upsert-Safe Policies (INSERT + SELECT + UPDATE)
-- ----------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
  ('project-media', 'project-media', true, 15728640, array['image/jpeg', 'image/png', 'image/webp', 'video/mp4']),
  ('models-3d', 'models-3d', true, 52428800, array['model/gltf-binary', 'model/gltf+json', 'application/octet-stream']),
  ('floor-plans', 'floor-plans', true, 15728640, array['image/png', 'image/jpeg', 'image/svg+xml', 'application/pdf']),
  ('documents', 'documents', false, 20971520, array['application/pdf', 'image/png', 'image/jpeg'])
on conflict (id) do nothing;

create policy "storage_public_media_read" on storage.objects
  for select to anon, authenticated
  using (bucket_id in ('project-media', 'models-3d', 'floor-plans'));

create policy "storage_media_admin_builder_insert" on storage.objects
  for insert to authenticated
  with check (
    bucket_id in ('project-media', 'models-3d', 'floor-plans')
    and ((select private.is_admin()) or (select private.current_builder_id()) is not null)
  );

create policy "storage_media_admin_builder_update" on storage.objects
  for update to authenticated
  using (
    bucket_id in ('project-media', 'models-3d', 'floor-plans')
    and ((select private.is_admin()) or (select private.current_builder_id()) is not null)
  )
  with check (
    bucket_id in ('project-media', 'models-3d', 'floor-plans')
    and ((select private.is_admin()) or (select private.current_builder_id()) is not null)
  );

create policy "storage_private_docs_owner_read" on storage.objects
  for select to authenticated
  using (
    bucket_id = 'documents'
    and (
      (storage.foldername(name))[1] = (select auth.uid())::text
      or (select private.is_admin())
    )
  );
