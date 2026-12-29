-- ============================================================================
-- SKYLINE — 3D Real Estate & Apartment Booking Platform
-- Migration 006: Seed Remaining 3 Flagship Projects' Towers, Floors & Units
--   - skyline-celestia: Tower A (18 floors x 2 = 36) + Tower B (15 x 2 = 30) = 66
--   - skyline-aurelia:  Tower A (14 floors x 4 = 56)
--   - skyline-verde:    Tower A (12 floors x 4 = 48)
-- Total new units: 170 (278 total across all 4 flagship projects, matching seed.ts)
-- 100% idempotent: safe to re-run without duplicating rows.
-- ============================================================================

-- Keep project tower counts synchronized with actual towers
update public.projects set total_towers = 1 where slug in ('skyline-aurelia', 'skyline-verde');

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
  v_rise bigint;
  v_plc bigint;
  v_status text;
  v_flat text;
  v_hash integer;
begin
  -- ========================================================================
  -- 1. SKYLINE CELESTIA (Mumbai — Worli Sea Face)
  -- ========================================================================
  select id into v_proj_id from public.projects where slug = 'skyline-celestia';
  if v_proj_id is not null then
    -- Tower A — Sea Crest (18 floors x 2 = 36)
    insert into public.towers (project_id, code, name, total_floors, units_per_floor, position_x, position_z, height_meters, possession_date)
    values (v_proj_id, 'A', 'Tower A — Sea Crest', 18, 2, -9.5, 0, 66, '2028-06-30')
    on conflict (project_id, code) do nothing
    returning id into v_tower_id;

    if v_tower_id is not null then
      for f in 1..18 loop
        insert into public.floors (tower_id, floor_number, label, elevation_meters, is_refuge_floor)
        values (v_tower_id, f, 'Floor ' || lpad(f::text, 2, '0'), 3.6, f in (8, 15))
        returning id into v_floor_id;

        for u in 0..1 loop
          v_flat := 'A-' || lpad(f::text, 2, '0') || '0' || (u + 1)::text;
          v_bhk := case u when 0 then 3 else 4 end;
          v_carpet := case v_bhk when 3 then 2150 else 3280 end;
          v_builtup := case v_bhk when 3 then 2900 else 4350 end;
          v_balcony := case v_bhk when 3 then 280 else 460 end;
          v_facing := case u when 0 then 'West' else 'North-West' end;
          v_base := case v_bhk when 3 then 54000000 else 94000000 end;
          v_rise := f * 450000;
          v_plc := 1200000;
          v_hash := (f * 7 + u * 13 + 3 * 5) % 11;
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
            v_base, v_rise, v_plc, 500000, v_status, true,
            array['Arabian Sea Panorama', 'Private Lift Lobby', '12ft Ceiling Height', 'KNX Smart Ready'],
            jsonb_build_array(
              jsonb_build_object('name', 'Living & Dining', 'size', case when v_bhk = 4 then '26 x 17 ft' else '22 x 14 ft' end),
              jsonb_build_object('name', 'Master Suite', 'size', case when v_bhk = 4 then '18 x 14 ft' else '15 x 13 ft' end),
              jsonb_build_object('name', 'Show Kitchen', 'size', '14 x 11 ft'),
              jsonb_build_object('name', 'Sea-View Deck', 'size', case when v_bhk = 4 then '22 x 8 ft' else '16 x 7 ft' end)
            )
          ) on conflict (tower_id, flat_number) do nothing;
        end loop;
      end loop;
    end if;

    -- Tower B — Horizon (15 floors x 2 = 30)
    insert into public.towers (project_id, code, name, total_floors, units_per_floor, position_x, position_z, height_meters, possession_date)
    values (v_proj_id, 'B', 'Tower B — Horizon', 15, 2, 9.5, 1.5, 56, '2028-09-30')
    on conflict (project_id, code) do nothing
    returning id into v_tower_id;

    if v_tower_id is not null then
      for f in 1..15 loop
        insert into public.floors (tower_id, floor_number, label, elevation_meters, is_refuge_floor)
        values (v_tower_id, f, 'Floor ' || lpad(f::text, 2, '0'), 3.6, f = 8)
        returning id into v_floor_id;

        for u in 0..1 loop
          v_flat := 'B-' || lpad(f::text, 2, '0') || '0' || (u + 1)::text;
          v_bhk := case u when 0 then 3 else 4 end;
          v_carpet := case v_bhk when 3 then 2150 else 3280 end;
          v_builtup := case v_bhk when 3 then 2900 else 4350 end;
          v_balcony := case v_bhk when 3 then 280 else 460 end;
          v_facing := case u when 0 then 'West' else 'North-West' end;
          v_base := case v_bhk when 3 then 54000000 else 94000000 end;
          v_rise := f * 450000;
          v_plc := 1200000;
          v_hash := (f * 7 + u * 13 + 4 * 5) % 11;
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
            v_base, v_rise, v_plc, 500000, v_status, true,
            array['Arabian Sea Panorama', 'Private Lift Lobby', '12ft Ceiling Height', 'KNX Smart Ready'],
            jsonb_build_array(
              jsonb_build_object('name', 'Living & Dining', 'size', case when v_bhk = 4 then '26 x 17 ft' else '22 x 14 ft' end),
              jsonb_build_object('name', 'Master Suite', 'size', case when v_bhk = 4 then '18 x 14 ft' else '15 x 13 ft' end),
              jsonb_build_object('name', 'Show Kitchen', 'size', '14 x 11 ft'),
              jsonb_build_object('name', 'Sea-View Deck', 'size', case when v_bhk = 4 then '22 x 8 ft' else '16 x 7 ft' end)
            )
          ) on conflict (tower_id, flat_number) do nothing;
        end loop;
      end loop;
    end if;
  end if;

  -- ========================================================================
  -- 2. SKYLINE AURELIA (Gandhinagar — GIFT City, Tower A: 14 x 4 = 56)
  -- ========================================================================
  select id into v_proj_id from public.projects where slug = 'skyline-aurelia';
  if v_proj_id is not null then
    insert into public.towers (project_id, code, name, total_floors, units_per_floor, position_x, position_z, height_meters, possession_date)
    values (v_proj_id, 'A', 'Tower A — Meridian', 14, 4, -10, 0, 50, '2027-03-31')
    on conflict (project_id, code) do nothing
    returning id into v_tower_id;

    if v_tower_id is not null then
      for f in 1..14 loop
        insert into public.floors (tower_id, floor_number, label, elevation_meters, is_refuge_floor)
        values (v_tower_id, f, 'Floor ' || lpad(f::text, 2, '0'), 3.4, f = 7)
        returning id into v_floor_id;

        for u in 0..3 loop
          v_flat := 'A-' || lpad(f::text, 2, '0') || '0' || (u + 1)::text;
          v_bhk := case u when 0 then 2 when 3 then 4 else 3 end;
          v_carpet := case v_bhk when 2 then 1080 when 3 then 1560 else 2310 end;
          v_builtup := case v_bhk when 2 then 1450 when 3 then 2080 else 3080 end;
          v_balcony := case v_bhk when 2 then 130 when 3 then 190 else 310 end;
          v_facing := case u when 0 then 'East' when 1 then 'North-East' when 2 then 'North' else 'South-East' end;
          v_base := case v_bhk when 2 then 11200000 when 3 then 16800000 else 27200000 end;
          v_rise := f * 175000;
          v_plc := case when u in (0, 3) then 450000 else 0 end;
          v_hash := (f * 7 + u * 13 + 5 * 5) % 11;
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
            v_bhk, v_bhk || ' BHK ' || case when v_bhk = 4 then 'Sky Suite' when v_bhk = 3 then 'Luxury Residence' else 'Executive Residence' end,
            v_carpet, v_builtup, v_balcony, v_facing,
            case when v_bhk >= 4 then 2 else 1 end,
            v_base, v_rise, v_plc, 150000, v_status, u in (0, 3),
            array['GIFT City Corridor View', 'Italian Marble Flooring', 'Vastu Compliant', 'District Cooling'],
            jsonb_build_array(
              jsonb_build_object('name', 'Living & Dining', 'size', case when v_bhk = 4 then '24 x 16 ft' else '19 x 13 ft' end),
              jsonb_build_object('name', 'Master Bedroom', 'size', '14 x 12 ft'),
              jsonb_build_object('name', 'Modular Kitchen', 'size', '12 x 10 ft'),
              jsonb_build_object('name', 'Sky Balcony', 'size', '12 x 6 ft')
            )
          ) on conflict (tower_id, flat_number) do nothing;
        end loop;
      end loop;
    end if;
  end if;

  -- ========================================================================
  -- 3. SKYLINE VERDE (Bengaluru — Indiranagar, Tower A: 12 x 4 = 48)
  -- ========================================================================
  select id into v_proj_id from public.projects where slug = 'skyline-verde';
  if v_proj_id is not null then
    insert into public.towers (project_id, code, name, total_floors, units_per_floor, position_x, position_z, height_meters, possession_date)
    values (v_proj_id, 'A', 'Tower A — Canopy', 12, 4, 0, 0, 44, '2026-12-31')
    on conflict (project_id, code) do nothing
    returning id into v_tower_id;

    if v_tower_id is not null then
      for f in 1..12 loop
        insert into public.floors (tower_id, floor_number, label, elevation_meters)
        values (v_tower_id, f, 'Floor ' || lpad(f::text, 2, '0'), 3.4)
        returning id into v_floor_id;

        for u in 0..3 loop
          v_flat := 'A-' || lpad(f::text, 2, '0') || '0' || (u + 1)::text;
          v_bhk := case u when 0 then 2 when 3 then 4 else 3 end;
          v_carpet := case v_bhk when 2 then 1180 when 3 then 1740 else 2650 end;
          v_builtup := case v_bhk when 2 then 1590 when 3 then 2320 else 3520 end;
          v_balcony := case v_bhk when 2 then 160 when 3 then 240 else 380 end;
          v_facing := case u when 0 then 'East' when 1 then 'North' when 2 then 'North-East' else 'West' end;
          v_base := case v_bhk when 2 then 24500000 when 3 then 36800000 else 52000000 end;
          v_rise := f * 175000;
          v_plc := case when u in (0, 3) then 450000 else 0 end;
          v_hash := (f * 7 + u * 13 + 6 * 5) % 11;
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
            v_bhk, v_bhk || ' BHK ' || case when v_bhk = 4 then 'Sky Suite' when v_bhk = 3 then 'Luxury Residence' else 'Executive Residence' end,
            v_carpet, v_builtup, v_balcony, v_facing,
            case when v_bhk >= 4 then 2 else 1 end,
            v_base, v_rise, v_plc, 200000, v_status, u in (0, 3),
            array['Cantilevered Sky Garden', 'IGBC Gold Certified', 'Ready to Move OC', 'EV Fast Charger'],
            jsonb_build_array(
              jsonb_build_object('name', 'Living & Dining', 'size', case when v_bhk = 4 then '25 x 16 ft' else '20 x 13 ft' end),
              jsonb_build_object('name', 'Master Bedroom', 'size', '15 x 12 ft'),
              jsonb_build_object('name', 'Kitchen', 'size', '12 x 10 ft'),
              jsonb_build_object('name', 'Garden Terrace', 'size', case when v_bhk = 4 then '20 x 8 ft' else '14 x 6 ft' end)
            )
          ) on conflict (tower_id, flat_number) do nothing;
        end loop;
      end loop;
    end if;
  end if;
end $$;
