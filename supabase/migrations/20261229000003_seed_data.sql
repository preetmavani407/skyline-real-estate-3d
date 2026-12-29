-- ============================================================================
-- SKYLINE — 3D Real Estate & Apartment Booking Platform
-- Migration 003: Seed Sample Indian Luxury Real Estate Inventory
-- ============================================================================

insert into public.builders (
  name, slug, rera_registration, description, contact_email, contact_phone,
  headquarters_city, established_year, verified
) values
  (
    'Skyline Urban Developments',
    'skyline-urban',
    'PR/GJ/AHMEDABAD/RERA-A00412',
    'Architectural residential developer specializing in glass high-rises, sky villas, and sustainable communities across Gujarat and Maharashtra.',
    'concierge@skylineurban.in', '+919825012345', 'Ahmedabad', 2008, true
  ),
  (
    'Aurelia Estates India',
    'aurelia-estates',
    'P51900028491',
    'Ultra-luxury coastal and skyline developments in Mumbai and Gandhinagar engineered with LEED Gold standards.',
    'sales@aureliaestates.in', '+912240118900', 'Mumbai', 2004, true
  ),
  (
    'Verde Horizon Living',
    'verde-horizon',
    'PRM/KA/RERA/1251/446/PR/240112',
    'Biophilic luxury residential towers combining vertical forests with smart home automation in Bengaluru.',
    'hello@verdehorizon.in', '+918045562200', 'Bengaluru', 2012, true
  )
on conflict (slug) do nothing;

insert into public.amenities (slug, name, category, icon, description) values
  ('infinity-sky-pool', 'Infinity Sky Pool', 'Recreation', 'Waves', 'Temperature-controlled rooftop infinity pool overlooking the city skyline.'),
  ('private-clubhouse', 'Grand Clubhouse', 'Hospitality', 'Building2', '45,000 sq.ft double-height resident lounge, banquet hall, and private dining room.'),
  ('sky-gym', 'Panoramic Fitness Studio', 'Wellness', 'Dumbbell', 'Technogym-equipped wellness deck with Pilates, sauna, and steam rooms.'),
  ('ev-charging', 'Smart EV Charging Bays', 'Smart Living', 'Zap', 'Dedicated 22 kW fast-charging stations across covered podium parking.'),
  ('biometric-security', '5-Tier Security', 'Security', 'ShieldCheck', 'ANPR gates, biometric lobby access, video door phones, and 24/7 command center.'),
  ('zen-gardens', 'Botanical Sky Gardens', 'Green Spaces', 'Trees', 'Landscaped podium lawns, reflexology pathways, and double-height terrace greens.'),
  ('concierge-desk', '24/7 Concierge', 'Hospitality', 'BellRing', 'Hospitality-trained lifestyle concierge for valet, housekeeping, and bookings.'),
  ('mini-theatre', 'Private Cinema', 'Recreation', 'Film', '24-seat acoustic-treated Dolby Atmos screening room for residents.'),
  ('smart-automation', 'KNX Home Automation', 'Smart Living', 'Cpu', 'App and voice control for lighting, HVAC, drapes, and energy metering.'),
  ('kids-zone', 'Creative Kids Pavilion', 'Recreation', 'Sparkles', 'Safe indoor-outdoor play court, STEM studio, and toddler splash pool.'),
  ('jogging-track', 'Elevated Sky Track', 'Wellness', 'Footprints', '600m cushioned jogging loop suspended along the landscaped podium deck.'),
  ('solar-rainwater', 'Net-Zero Sustainability', 'Green Spaces', 'Leaf', 'Solar rooftop array, rainwater harvesting, and greywater recycling plant.')
on conflict (slug) do nothing;

insert into public.projects (
  builder_id, slug, name, tagline, description, property_type,
  city, locality, state, address, latitude, longitude,
  starting_price, max_price, total_towers, total_floors, possession_date,
  rera_id, status, featured, collection, hero_image_url, gallery_urls,
  construction_progress, construction_updates
) values
  (
    (select id from public.builders where slug = 'skyline-urban'),
    'skyline-residency',
    'SKYLINE RESIDENCY',
    'Elevated Living on SG Highway',
    'Iconic twin 15-story glass and travertine residential towers designed with expansive wrap-around decks, Vastu-aligned layouts, and a 45,000 sq.ft sky club in Ahmedabad.',
    'Residential Apartments',
    'Ahmedabad', 'SG Highway', 'Gujarat', 'Plot 14, Bodakdev Extension, SG Highway, Ahmedabad 380054',
    23.0412, 72.5112,
    8800000, 32500000, 2, 15, '2027-12-31',
    'PR/GJ/AHMEDABAD/AHMADABAD/AUDA/RAA11204/240225', 'under_construction', true, 'Skyline Signature',
    '/images/hero-skyline.jpg',
    array['/images/hero-skyline.jpg', '/images/interior-bedroom.jpg', '/images/project-aurelia.jpg', '/images/project-celestia.jpg'],
    68,
    '[{"date":"2026-11-15","title":"Tower A Structure Complete","detail":"15th slab cast completed ahead of schedule; glass curtain wall installation reached floor 10."},{"date":"2026-09-02","title":"Clubhouse Podium Waterproofing","detail":"Infinity pool deck structural glazing and MEP rough-in finalized."}]'::jsonb
  ),
  (
    (select id from public.builders where slug = 'aurelia-estates'),
    'skyline-celestia',
    'SKYLINE CELESTIA',
    'Cantilevered Arabian Sea Residences',
    'An architectural landmark along Worli Sea Face offering private elevator lobbies, 12-foot ceiling heights, and uninterrupted twilight horizon vistas.',
    'Sky Villas',
    'Mumbai', 'Worli Sea Face', 'Maharashtra', 'Annie Besant Road, Worli, Mumbai 400018',
    19.0176, 72.8152,
    54000000, 148000000, 2, 18, '2028-06-30',
    'P51900054128', 'under_construction', true, 'Waterfront',
    '/images/project-celestia.jpg',
    array['/images/project-celestia.jpg', '/images/hero-skyline.jpg', '/images/interior-bedroom.jpg'],
    44,
    '[{"date":"2026-10-20","title":"Sea-Facing Cantilever Podium","detail":"Post-tensioned transfer slab approved by structural audit board."},{"date":"2026-08-10","title":"Sample Sky Villa Ready","detail":"Full-scale 4 BHK show residence open by private appointment."}]'::jsonb
  ),
  (
    (select id from public.builders where slug = 'aurelia-estates'),
    'skyline-aurelia',
    'SKYLINE AURELIA',
    'Limestone Elegance in GIFT City',
    'Refined executive residences sculpted in warm limestone and bronze louver screens directly across from GIFT City''s international financial corridor.',
    'Mixed Luxury',
    'Gandhinagar', 'GIFT City', 'Gujarat', 'Zone 3, Smart Financial Corridor, GIFT City, Gandhinagar 382355',
    23.1645, 72.6844,
    11200000, 29800000, 2, 14, '2027-03-31',
    'PR/GJ/GANDHINAGAR/GIFT/RAA10982/240119', 'nearing_possession', true, 'Ultra Luxury',
    '/images/project-aurelia.jpg',
    array['/images/project-aurelia.jpg', '/images/interior-bedroom.jpg', '/images/hero-skyline.jpg'],
    86,
    '[{"date":"2026-12-01","title":"Interior Finishing Underway","detail":"Italian marble flooring installed up to floor 12 across Tower A and B."}]'::jsonb
  ),
  (
    (select id from public.builders where slug = 'verde-horizon'),
    'skyline-verde',
    'SKYLINE VERDE',
    'Vertical Forest Residences in Indiranagar',
    'Biophilic architecture pairing dark steel frames and warm timber soffits with alternating cantilevered sky gardens in central Bengaluru.',
    'Penthouses',
    'Bengaluru', 'Indiranagar', 'Karnataka', '100 Feet Road, HAL 2nd Stage, Indiranagar, Bengaluru 560038',
    12.9784, 77.6408,
    24500000, 62000000, 2, 12, '2026-12-31',
    'PRM/KA/RERA/1251/446/PR/240888', 'ready_to_move', true, 'Green Living',
    '/images/project-verde.jpg',
    array['/images/project-verde.jpg', '/images/interior-bedroom.jpg', '/images/hero-skyline.jpg'],
    100,
    '[{"date":"2026-11-28","title":"Occupancy Certificate Granted","detail":"Immediate possession available for ready units and sky penthouses."}]'::jsonb
  )
on conflict (slug) do nothing;

-- Attach all core amenities to featured projects
insert into public.project_amenities (project_id, amenity_id)
select p.id, a.id
from public.projects p
cross join public.amenities a
where (p.slug = 'skyline-residency')
   or (p.slug = 'skyline-celestia')
   or (p.slug = 'skyline-aurelia' and a.slug in ('infinity-sky-pool','private-clubhouse','sky-gym','ev-charging','biometric-security','zen-gardens','smart-automation','solar-rainwater'))
   or (p.slug = 'skyline-verde' and a.slug in ('infinity-sky-pool','sky-gym','ev-charging','biometric-security','zen-gardens','smart-automation','solar-rainwater','jogging-track'))
on conflict do nothing;

-- Generate Towers, Floors & Apartments procedurally for SKYLINE RESIDENCY Tower A (15 floors x 4 units = 60 units) + Tower B (12 floors x 4 units)
do $$
declare
  v_proj_id bigint;
  v_tower_id bigint;
  v_floor_id bigint;
  f integer;
  u integer;
  v_bhk integer;
  v_carpet numeric;
  v_builtup numeric;
  v_balcony numeric;
  v_facing text;
  v_base bigint;
  v_status text;
  v_flat text;
  v_hash integer;
begin
  select id into v_proj_id from public.projects where slug = 'skyline-residency';
  if v_proj_id is null then return; end if;

  -- Tower A: 15 Floors
  insert into public.towers (project_id, code, name, total_floors, units_per_floor, position_x, position_z, height_meters, possession_date)
  values (v_proj_id, 'A', 'Tower A — Aura', 15, 4, -10.5, 0, 54, '2027-12-31')
  on conflict (project_id, code) do nothing
  returning id into v_tower_id;

  if v_tower_id is not null then
    for f in 1..15 loop
      insert into public.floors (tower_id, floor_number, label, elevation_meters, is_refuge_floor)
      values (v_tower_id, f, 'Floor ' || lpad(f::text, 2, '0'), 3.4, f = 8)
      returning id into v_floor_id;

      for u in 0..3 loop
        v_flat := 'A-' || lpad(f::text, 2, '0') || '0' || (u + 1)::text;
        v_bhk := case u when 0 then 2 when 1 then 3 when 2 then 3 else 4 end;
        v_carpet := case v_bhk when 2 then 985 when 3 then 1420 else 2180 end;
        v_builtup := case v_bhk when 2 then 1340 when 3 then 1920 else 2910 end;
        v_balcony := case v_bhk when 2 then 110 when 3 then 175 else 280 end;
        v_facing := case u when 0 then 'East' when 1 then 'North-East' when 2 then 'North' else 'West' end;
        v_base := case v_bhk when 2 then 8800000 when 3 then 14200000 else 24800000 end;
        v_hash := (f * 7 + u * 13) % 11;
        v_status := case
          when v_hash in (0, 3, 6, 8, 9) then 'available'
          when v_hash in (1, 4) then 'booked'
          when v_hash in (2, 7) then 'sold'
          else 'reserved'
        end;

        insert into public.apartments (
          project_id, tower_id, floor_id, flat_number, floor_number, unit_slot,
          bhk, configuration_label, carpet_area_sqft, builtup_area_sqft, balcony_area_sqft,
          facing, parking_slots, base_price, floor_rise_charge, plc_charge,
          booking_token_amount, status, is_corner_unit, highlights, room_config
        ) values (
          v_proj_id, v_tower_id, v_floor_id, v_flat, f, u,
          v_bhk, v_bhk || ' BHK ' || case when v_bhk = 4 then 'Sky Suite' else 'Luxury Residence' end,
          v_carpet, v_builtup, v_balcony, v_facing,
          case when v_bhk >= 4 then 2 else 1 end,
          v_base, f * 175000, case when u in (0, 3) then 450000 else 0 end,
          case when v_bhk = 4 then 250000 else 100000 end,
          v_status, u in (0, 3),
          array['Italian Marble Flooring', 'Private Deck Balcony', 'Vastu Compliant', 'KNX Smart Ready'],
          jsonb_build_array(
            jsonb_build_object('name', 'Living & Dining', 'size', case when v_bhk = 4 then '24 x 16 ft' else '18 x 13 ft' end),
            jsonb_build_object('name', 'Master Bedroom', 'size', case when v_bhk = 4 then '17 x 14 ft' else '14 x 12 ft' end),
            jsonb_build_object('name', 'Modular Kitchen', 'size', '12 x 10 ft'),
            jsonb_build_object('name', 'Sky Balcony', 'size', case when v_bhk = 4 then '18 x 7 ft' else '12 x 6 ft' end)
          )
        );
      end loop;
    end loop;
  end if;

  -- Tower B: 12 Floors
  insert into public.towers (project_id, code, name, total_floors, units_per_floor, position_x, position_z, height_meters, possession_date)
  values (v_proj_id, 'B', 'Tower B — Solstice', 12, 4, 10.5, -2.5, 44, '2028-03-31')
  on conflict (project_id, code) do nothing
  returning id into v_tower_id;

  if v_tower_id is not null then
    for f in 1..12 loop
      insert into public.floors (tower_id, floor_number, label, elevation_meters)
      values (v_tower_id, f, 'Floor ' || lpad(f::text, 2, '0'), 3.4)
      returning id into v_floor_id;

      for u in 0..3 loop
        v_flat := 'B-' || lpad(f::text, 2, '0') || '0' || (u + 1)::text;
        v_bhk := case u when 0 then 1 when 1 then 2 when 2 then 2 else 3 end;
        v_carpet := case v_bhk when 1 then 645 when 2 then 1020 else 1480 end;
        v_builtup := case v_bhk when 1 then 890 when 2 then 1390 else 1990 end;
        v_balcony := case v_bhk when 1 then 75 when 2 then 120 else 185 end;
        v_facing := case u when 0 then 'East' when 1 then 'South-East' when 2 then 'North' else 'West' end;
        v_base := case v_bhk when 1 then 5900000 when 2 then 9200000 else 14800000 end;
        v_hash := (f * 5 + u * 11) % 10;
        v_status := case
          when v_hash in (0, 2, 4, 6, 8) then 'available'
          when v_hash in (1, 5) then 'booked'
          when v_hash = 3 then 'sold'
          else 'reserved'
        end;

        insert into public.apartments (
          project_id, tower_id, floor_id, flat_number, floor_number, unit_slot,
          bhk, configuration_label, carpet_area_sqft, builtup_area_sqft, balcony_area_sqft,
          facing, parking_slots, base_price, floor_rise_charge, plc_charge,
          booking_token_amount, status, is_corner_unit, highlights, room_config
        ) values (
          v_proj_id, v_tower_id, v_floor_id, v_flat, f, u,
          v_bhk, v_bhk || ' BHK Signature Residence',
          v_carpet, v_builtup, v_balcony, v_facing, 1,
          v_base, f * 150000, case when u in (0, 3) then 350000 else 0 end,
          100000, v_status, u in (0, 3),
          array['Cross Ventilated Layout', 'Acoustic Double Glazing', 'Branded Sanitaryware'],
          jsonb_build_array(
            jsonb_build_object('name', 'Living & Dining', 'size', '17 x 12 ft'),
            jsonb_build_object('name', 'Master Bedroom', 'size', '13 x 11 ft'),
            jsonb_build_object('name', 'Kitchen', 'size', '10 x 9 ft'),
            jsonb_build_object('name', 'Balcony', 'size', '10 x 5 ft')
          )
        );
      end loop;
    end loop;
  end if;
end $$;

insert into public.sales_representatives (full_name, email, phone, city, specialization, target_bookings_monthly) values
  ('Aarav Mehta', 'aarav.mehta@skyline.in', '+919825011101', 'Ahmedabad', 'Luxury 3 & 4 BHK', 6),
  ('Kavya Nair', 'kavya.nair@skyline.in', '+919820122202', 'Mumbai', 'Waterfront Sky Villas', 4),
  ('Rohan Kulkarni', 'rohan.k@skyline.in', '+919845033303', 'Bengaluru', 'Biophilic Penthouses', 5),
  ('Priya Patel', 'priya.patel@skyline.in', '+919909944404', 'Gandhinagar', 'GIFT City Executive Homes', 6)
on conflict (email) do nothing;
