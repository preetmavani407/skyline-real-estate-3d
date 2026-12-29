import type {
  Amenity,
  Apartment,
  ApartmentStatus,
  Builder,
  Project,
  SalesRep,
  Tower,
} from "@/types/database";

export const SEED_BUILDERS: Builder[] = [
  {
    id: 1,
    name: "Skyline Urban Developments",
    slug: "skyline-urban",
    rera_registration: "PR/GJ/AHMEDABAD/RERA-A00412",
    description:
      "Architectural residential developer specializing in glass high-rises, sky villas, and sustainable communities across Gujarat and Maharashtra.",
    contact_email: "concierge@skylineurban.in",
    contact_phone: "+91 98250 12345",
    headquarters_city: "Ahmedabad",
    established_year: 2008,
    verified: true,
  },
  {
    id: 2,
    name: "Aurelia Estates India",
    slug: "aurelia-estates",
    rera_registration: "P51900028491",
    description:
      "Ultra-luxury coastal and skyline developments in Mumbai and Gandhinagar engineered with LEED Gold standards.",
    contact_email: "sales@aureliaestates.in",
    contact_phone: "+91 22 4011 8900",
    headquarters_city: "Mumbai",
    established_year: 2004,
    verified: true,
  },
  {
    id: 3,
    name: "Verde Horizon Living",
    slug: "verde-horizon",
    rera_registration: "PRM/KA/RERA/1251/446/PR/240112",
    description:
      "Biophilic luxury residential towers combining vertical forests with smart home automation in Bengaluru.",
    contact_email: "hello@verdehorizon.in",
    contact_phone: "+91 80 4556 2200",
    headquarters_city: "Bengaluru",
    established_year: 2012,
    verified: true,
  },
];

export const SEED_AMENITIES: Amenity[] = [
  {
    id: 1,
    slug: "infinity-sky-pool",
    name: "Infinity Sky Pool",
    category: "Recreation",
    icon: "Waves",
    description: "Temperature-controlled rooftop infinity pool overlooking the city skyline.",
  },
  {
    id: 2,
    slug: "private-clubhouse",
    name: "Grand Clubhouse",
    category: "Hospitality",
    icon: "Building2",
    description: "45,000 sq.ft double-height resident lounge, banquet hall, and private dining room.",
  },
  {
    id: 3,
    slug: "sky-gym",
    name: "Panoramic Fitness Studio",
    category: "Wellness",
    icon: "Dumbbell",
    description: "Technogym-equipped wellness deck with Pilates, sauna, and steam rooms.",
  },
  {
    id: 4,
    slug: "ev-charging",
    name: "Smart EV Charging Bays",
    category: "Smart Living",
    icon: "Zap",
    description: "Dedicated 22 kW fast-charging stations across covered podium parking.",
  },
  {
    id: 5,
    slug: "biometric-security",
    name: "5-Tier Security",
    category: "Security",
    icon: "ShieldCheck",
    description: "ANPR gates, biometric lobby access, video door phones, and 24/7 command center.",
  },
  {
    id: 6,
    slug: "zen-gardens",
    name: "Botanical Sky Gardens",
    category: "Green Spaces",
    icon: "Trees",
    description: "Landscaped podium lawns, reflexology pathways, and double-height terrace greens.",
  },
  {
    id: 7,
    slug: "concierge-desk",
    name: "24/7 Concierge",
    category: "Hospitality",
    icon: "BellRing",
    description: "Hospitality-trained lifestyle concierge for valet, housekeeping, and bookings.",
  },
  {
    id: 8,
    slug: "mini-theatre",
    name: "Private Cinema",
    category: "Recreation",
    icon: "Film",
    description: "24-seat acoustic-treated Dolby Atmos screening room for residents.",
  },
  {
    id: 9,
    slug: "smart-automation",
    name: "KNX Home Automation",
    category: "Smart Living",
    icon: "Cpu",
    description: "App and voice control for lighting, HVAC, drapes, and energy metering.",
  },
  {
    id: 10,
    slug: "kids-zone",
    name: "Creative Kids Pavilion",
    category: "Recreation",
    icon: "Sparkles",
    description: "Safe indoor-outdoor play court, STEM studio, and toddler splash pool.",
  },
  {
    id: 11,
    slug: "jogging-track",
    name: "Elevated Sky Track",
    category: "Wellness",
    icon: "Footprints",
    description: "600m cushioned jogging loop suspended along the landscaped podium deck.",
  },
  {
    id: 12,
    slug: "solar-rainwater",
    name: "Net-Zero Sustainability",
    category: "Green Spaces",
    icon: "Leaf",
    description: "Solar rooftop array, rainwater harvesting, and greywater recycling plant.",
  },
];

export const SEED_TOWERS: Tower[] = [
  {
    id: 1,
    project_id: 1,
    project_slug: "skyline-residency",
    code: "A",
    name: "Tower A — Aura",
    total_floors: 15,
    units_per_floor: 4,
    position_x: -10.5,
    position_z: 0,
    height_meters: 54,
    possession_date: "2027-12-31",
  },
  {
    id: 2,
    project_id: 1,
    project_slug: "skyline-residency",
    code: "B",
    name: "Tower B — Solstice",
    total_floors: 12,
    units_per_floor: 4,
    position_x: 10.5,
    position_z: -2.5,
    height_meters: 44,
    possession_date: "2028-03-31",
  },
  {
    id: 3,
    project_id: 2,
    project_slug: "skyline-celestia",
    code: "A",
    name: "Tower A — Sea Crest",
    total_floors: 18,
    units_per_floor: 2,
    position_x: -9.5,
    position_z: 0,
    height_meters: 66,
    possession_date: "2028-06-30",
  },
  {
    id: 4,
    project_id: 2,
    project_slug: "skyline-celestia",
    code: "B",
    name: "Tower B — Horizon",
    total_floors: 15,
    units_per_floor: 2,
    position_x: 9.5,
    position_z: 1.5,
    height_meters: 56,
    possession_date: "2028-09-30",
  },
  {
    id: 5,
    project_id: 3,
    project_slug: "skyline-aurelia",
    code: "A",
    name: "Tower A — Meridian",
    total_floors: 14,
    units_per_floor: 4,
    position_x: -10,
    position_z: 0,
    height_meters: 50,
    possession_date: "2027-03-31",
  },
  {
    id: 6,
    project_id: 4,
    project_slug: "skyline-verde",
    code: "A",
    name: "Tower A — Canopy",
    total_floors: 12,
    units_per_floor: 4,
    position_x: 0,
    position_z: 0,
    height_meters: 44,
    possession_date: "2026-12-31",
  },
];

const BASE_PROJECTS: Omit<Project, "total_apartments" | "available_apartments">[] = [
  {
    id: 1,
    builder_id: 1,
    builder_name: "Skyline Urban Developments",
    builder_rera: "PR/GJ/AHMEDABAD/RERA-A00412",
    slug: "skyline-residency",
    name: "SKYLINE RESIDENCY",
    tagline: "Elevated Living on SG Highway",
    description:
      "Iconic twin 15-story glass and travertine residential towers designed with expansive wrap-around decks, Vastu-aligned layouts, and a 45,000 sq.ft sky club in Ahmedabad's prime Bodakdev corridor.",
    property_type: "Residential Apartments",
    city: "Ahmedabad",
    locality: "SG Highway",
    state: "Gujarat",
    address: "Plot 14, Bodakdev Extension, SG Highway, Ahmedabad 380054",
    latitude: 23.0412,
    longitude: 72.5112,
    starting_price: 8800000,
    max_price: 27900000,
    total_towers: 2,
    total_floors: 15,
    possession_date: "2027-12-31",
    rera_id: "PR/GJ/AHMEDABAD/AHMADABAD/AUDA/RAA11204/240225",
    status: "under_construction",
    featured: true,
    collection: "Skyline Signature",
    hero_image_url: "/images/hero-skyline.jpg",
    gallery_urls: [
      "/images/hero-skyline.jpg",
      "/images/interior-bedroom.jpg",
      "/images/project-aurelia.jpg",
      "/images/project-celestia.jpg",
    ],
    construction_progress: 68,
    construction_updates: [
      {
        date: "2026-11-15",
        title: "Tower A Structure Complete",
        detail:
          "15th slab cast completed ahead of schedule; glass curtain wall installation reached floor 10.",
      },
      {
        date: "2026-09-02",
        title: "Clubhouse Podium Waterproofing",
        detail: "Infinity pool deck structural glazing and MEP rough-in finalized.",
      },
    ],
    amenity_slugs: SEED_AMENITIES.map((a) => a.slug),
  },
  {
    id: 2,
    builder_id: 2,
    builder_name: "Aurelia Estates India",
    builder_rera: "P51900028491",
    slug: "skyline-celestia",
    name: "SKYLINE CELESTIA",
    tagline: "Cantilevered Arabian Sea Residences",
    description:
      "An architectural landmark along Worli Sea Face offering private elevator lobbies, 12-foot ceiling heights, and uninterrupted twilight horizon vistas over Mumbai's waterfront.",
    property_type: "Sky Villas",
    city: "Mumbai",
    locality: "Worli Sea Face",
    state: "Maharashtra",
    address: "Annie Besant Road, Worli, Mumbai 400018",
    latitude: 19.0176,
    longitude: 72.8152,
    starting_price: 54000000,
    max_price: 118000000,
    total_towers: 2,
    total_floors: 18,
    possession_date: "2028-06-30",
    rera_id: "P51900054128",
    status: "under_construction",
    featured: true,
    collection: "Waterfront",
    hero_image_url: "/images/project-celestia.jpg",
    gallery_urls: [
      "/images/project-celestia.jpg",
      "/images/hero-skyline.jpg",
      "/images/interior-bedroom.jpg",
    ],
    construction_progress: 44,
    construction_updates: [
      {
        date: "2026-10-20",
        title: "Sea-Facing Cantilever Podium",
        detail: "Post-tensioned transfer slab approved by structural audit board.",
      },
      {
        date: "2026-08-10",
        title: "Sample Sky Villa Ready",
        detail: "Full-scale 4 BHK show residence open by private appointment.",
      },
    ],
    amenity_slugs: SEED_AMENITIES.map((a) => a.slug),
  },
  {
    id: 3,
    builder_id: 2,
    builder_name: "Aurelia Estates India",
    builder_rera: "P51900028491",
    slug: "skyline-aurelia",
    name: "SKYLINE AURELIA",
    tagline: "Limestone Elegance in GIFT City",
    description:
      "Refined executive residences sculpted in warm limestone and bronze louver screens directly across from GIFT City's international financial corridor.",
    property_type: "Executive Residences",
    city: "Gandhinagar",
    locality: "GIFT City",
    state: "Gujarat",
    address: "Zone 3, Smart Financial Corridor, GIFT City, Gandhinagar 382355",
    latitude: 23.1645,
    longitude: 72.6844,
    starting_price: 11200000,
    max_price: 29800000,
    total_towers: 1,
    total_floors: 14,
    possession_date: "2027-03-31",
    rera_id: "PR/GJ/GANDHINAGAR/GIFT/RAA10982/240119",
    status: "nearing_possession",
    featured: true,
    collection: "Ultra Luxury",
    hero_image_url: "/images/project-aurelia.jpg",
    gallery_urls: [
      "/images/project-aurelia.jpg",
      "/images/interior-bedroom.jpg",
      "/images/hero-skyline.jpg",
    ],
    construction_progress: 86,
    construction_updates: [
      {
        date: "2026-12-01",
        title: "Interior Finishing Underway",
        detail: "Italian marble flooring installed up to floor 12 across Tower A.",
      },
    ],
    amenity_slugs: [
      "infinity-sky-pool",
      "private-clubhouse",
      "sky-gym",
      "ev-charging",
      "biometric-security",
      "zen-gardens",
      "smart-automation",
      "solar-rainwater",
    ],
  },
  {
    id: 4,
    builder_id: 3,
    builder_name: "Verde Horizon Living",
    builder_rera: "PRM/KA/RERA/1251/446/PR/240112",
    slug: "skyline-verde",
    name: "SKYLINE VERDE",
    tagline: "Vertical Forest Residences in Indiranagar",
    description:
      "Biophilic architecture pairing dark steel frames and warm timber soffits with alternating cantilevered sky gardens in central Bengaluru.",
    property_type: "Penthouses",
    city: "Bengaluru",
    locality: "Indiranagar",
    state: "Karnataka",
    address: "100 Feet Road, HAL 2nd Stage, Indiranagar, Bengaluru 560038",
    latitude: 12.9784,
    longitude: 77.6408,
    starting_price: 24500000,
    max_price: 56000000,
    total_towers: 1,
    total_floors: 12,
    possession_date: "2026-12-31",
    rera_id: "PRM/KA/RERA/1251/446/PR/240888",
    status: "ready_to_move",
    featured: true,
    collection: "Green Living",
    hero_image_url: "/images/project-verde.jpg",
    gallery_urls: [
      "/images/project-verde.jpg",
      "/images/interior-bedroom.jpg",
      "/images/hero-skyline.jpg",
    ],
    construction_progress: 100,
    construction_updates: [
      {
        date: "2026-11-28",
        title: "Occupancy Certificate Granted",
        detail: "Immediate possession available for ready units and sky penthouses.",
      },
    ],
    amenity_slugs: [
      "infinity-sky-pool",
      "sky-gym",
      "ev-charging",
      "biometric-security",
      "zen-gardens",
      "smart-automation",
      "solar-rainwater",
      "jogging-track",
    ],
  },
];

function generateSeedApartments(): Apartment[] {
  const list: Apartment[] = [];
  let idCounter = 1;
  const projectMap = new Map(BASE_PROJECTS.map((p) => [p.id, p]));

  for (const tower of SEED_TOWERS) {
    const project = projectMap.get(tower.project_id)!;
    for (let floor = 1; floor <= tower.total_floors; floor++) {
      for (let slot = 0; slot < tower.units_per_floor; slot++) {
        let bhk = 3;
        let carpet = 1420;
        let builtup = 1920;
        let balcony = 175;
        let basePrice = 14200000;
        let facing: Apartment["facing"] = "East";
        let token = 100000;

        if (project.slug === "skyline-residency" && tower.code === "A") {
          bhk = slot === 0 ? 2 : slot === 3 ? 4 : 3;
          carpet = bhk === 2 ? 985 : bhk === 3 ? 1420 : 2180;
          builtup = bhk === 2 ? 1340 : bhk === 3 ? 1920 : 2910;
          balcony = bhk === 2 ? 110 : bhk === 3 ? 175 : 280;
          basePrice = bhk === 2 ? 8800000 : bhk === 3 ? 14200000 : 24800000;
          facing =
            slot === 0 ? "East" : slot === 1 ? "North-East" : slot === 2 ? "North" : "West";
          token = bhk === 4 ? 250000 : 100000;
        } else if (project.slug === "skyline-residency" && tower.code === "B") {
          bhk = slot === 0 ? 1 : slot === 3 ? 3 : 2;
          carpet = bhk === 1 ? 645 : bhk === 2 ? 1020 : 1480;
          builtup = bhk === 1 ? 890 : bhk === 2 ? 1390 : 1990;
          balcony = bhk === 1 ? 75 : bhk === 2 ? 120 : 185;
          basePrice = bhk === 1 ? 5900000 : bhk === 2 ? 9200000 : 14800000;
          facing =
            slot === 0 ? "East" : slot === 1 ? "South-East" : slot === 2 ? "North" : "West";
          token = 100000;
        } else if (project.slug === "skyline-celestia") {
          bhk = slot === 0 ? 3 : 4;
          carpet = bhk === 3 ? 2150 : 3280;
          builtup = bhk === 3 ? 2900 : 4350;
          balcony = bhk === 3 ? 280 : 460;
          basePrice = bhk === 3 ? 54000000 : 94000000;
          facing = slot === 0 ? "West" : "North-West";
          token = 500000;
        } else if (project.slug === "skyline-aurelia") {
          bhk = slot === 0 ? 2 : slot === 3 ? 4 : 3;
          carpet = bhk === 2 ? 1080 : bhk === 3 ? 1560 : 2310;
          builtup = bhk === 2 ? 1450 : bhk === 3 ? 2080 : 3080;
          balcony = bhk === 2 ? 130 : bhk === 3 ? 190 : 310;
          basePrice = bhk === 2 ? 11200000 : bhk === 3 ? 16800000 : 27200000;
          facing =
            slot === 0 ? "East" : slot === 1 ? "North-East" : slot === 2 ? "North" : "South-East";
          token = 150000;
        } else {
          // skyline-verde
          bhk = slot === 0 ? 2 : slot === 3 ? 4 : 3;
          carpet = bhk === 2 ? 1180 : bhk === 3 ? 1740 : 2650;
          builtup = bhk === 2 ? 1590 : bhk === 3 ? 2320 : 3520;
          balcony = bhk === 2 ? 160 : bhk === 3 ? 240 : 380;
          basePrice = bhk === 2 ? 24500000 : bhk === 3 ? 36800000 : 52000000;
          facing =
            slot === 0 ? "East" : slot === 1 ? "North" : slot === 2 ? "North-East" : "West";
          token = 200000;
        }

        const hash = (floor * 7 + slot * 13 + tower.id * 5) % 11;
        const status: ApartmentStatus =
          hash === 0 || hash === 3 || hash === 6 || hash === 8 || hash === 9
            ? "available"
            : hash === 1 || hash === 4
              ? "booked"
              : hash === 2 || hash === 7
                ? "sold"
                : "reserved";

        const floorRise = floor * (project.slug === "skyline-celestia" ? 450000 : 175000);
        const isCorner = slot === 0 || slot === tower.units_per_floor - 1;
        const plc = isCorner ? (project.slug === "skyline-celestia" ? 1200000 : 450000) : 0;
        const flatNumber = `${tower.code}-${String(floor).padStart(2, "0")}${String(
          slot + 1
        ).padStart(2, "0")}`;

        list.push({
          id: idCounter++,
          project_id: project.id,
          project_slug: project.slug,
          project_name: project.name,
          city: project.city,
          locality: project.locality,
          tower_id: tower.id,
          tower_code: tower.code,
          tower_name: tower.name,
          floor_number: floor,
          unit_slot: slot,
          flat_number: flatNumber,
          bhk,
          configuration_label: `${bhk} BHK ${
            bhk === 4
              ? "Sky Suite"
              : bhk === 3
                ? "Luxury Residence"
                : bhk === 2
                  ? "Executive Residence"
                  : "Studio Suite"
          }`,
          carpet_area_sqft: carpet,
          builtup_area_sqft: builtup,
          balcony_area_sqft: balcony,
          facing,
          parking_slots: bhk >= 4 ? 2 : 1,
          base_price: basePrice,
          floor_rise_charge: floorRise,
          plc_charge: plc,
          total_price: basePrice + floorRise + plc,
          booking_token_amount: token,
          status,
          is_corner_unit: isCorner,
          highlights: [
            "Italian Marble Flooring",
            "Wrap-around Deck Balcony",
            "Vastu Compliant Entry",
            "KNX Smart Home Ready",
          ],
          room_config: [
            {
              name: "Living & Dining",
              size: bhk >= 4 ? "24 × 16 ft" : bhk === 3 ? "19 × 13 ft" : "16 × 12 ft",
            },
            {
              name: "Master Bedroom",
              size: bhk >= 4 ? "17 × 14 ft" : "14 × 12 ft",
            },
            ...(bhk >= 2 ? [{ name: "Bedroom 2", size: "13 × 11 ft" }] : []),
            ...(bhk >= 3 ? [{ name: "Bedroom 3", size: "12 × 11 ft" }] : []),
            ...(bhk >= 4 ? [{ name: "Guest Suite", size: "13 × 11 ft" }] : []),
            { name: "Modular Kitchen", size: "12 × 10 ft" },
            {
              name: "Sky Balcony",
              size: bhk >= 4 ? "18 × 7 ft" : "12 × 6 ft",
            },
          ],
          images: [project.hero_image_url, "/images/interior-bedroom.jpg"],
        });
      }
    }
  }
  return list;
}

export const SEED_APARTMENTS: Apartment[] = generateSeedApartments();

export const SEED_PROJECTS: Project[] = BASE_PROJECTS.map((p) => {
  const units = SEED_APARTMENTS.filter((a) => a.project_id === p.id);
  const avail = units.filter((a) => a.status === "available");
  return {
    ...p,
    total_apartments: units.length,
    available_apartments: avail.length,
    starting_price:
      avail.length > 0 ? Math.min(...avail.map((u) => u.total_price)) : p.starting_price,
    max_price: units.length > 0 ? Math.max(...units.map((u) => u.total_price)) : p.max_price,
  };
});

export const SEED_SALES_REPS: SalesRep[] = [
  {
    id: 1,
    full_name: "Aarav Mehta",
    email: "aarav.mehta@skyline.in",
    phone: "+91 98250 11101",
    city: "Ahmedabad",
    specialization: "Luxury 3 & 4 BHK",
    active: true,
    target_bookings_monthly: 6,
    converted_this_month: 4,
    pipeline_value: 84500000,
  },
  {
    id: 2,
    full_name: "Kavya Nair",
    email: "kavya.nair@skyline.in",
    phone: "+91 98201 22202",
    city: "Mumbai",
    specialization: "Waterfront Sky Villas",
    active: true,
    target_bookings_monthly: 4,
    converted_this_month: 3,
    pipeline_value: 268000000,
  },
  {
    id: 3,
    full_name: "Rohan Kulkarni",
    email: "rohan.k@skyline.in",
    phone: "+91 98450 33303",
    city: "Bengaluru",
    specialization: "Biophilic Penthouses",
    active: true,
    target_bookings_monthly: 5,
    converted_this_month: 3,
    pipeline_value: 142000000,
  },
  {
    id: 4,
    full_name: "Priya Patel",
    email: "priya.patel@skyline.in",
    phone: "+91 99099 44404",
    city: "Gandhinagar",
    specialization: "GIFT City Executive Homes",
    active: true,
    target_bookings_monthly: 6,
    converted_this_month: 5,
    pipeline_value: 96000000,
  },
];

export const SEED_TESTIMONIALS = [
  {
    name: "Dr. Siddharth & Meera Shah",
    city: "Ahmedabad",
    project: "SKYLINE RESIDENCY · A-1204",
    quote:
      "Inspecting our exact 12th-floor sunset orientation in 3D before visiting the site removed every uncertainty. The atomic reservation locked our unit immediately while we completed our Razorpay token transfer.",
  },
  {
    name: "Vikramaditya Malhotra",
    city: "Mumbai",
    project: "SKYLINE CELESTIA · A-1402",
    quote:
      "SKYLINE feels like private banking meets architecture. Clear RERA disclosures, transparent floor-rise pricing, and effortless digital documentation inside the customer dashboard.",
  },
  {
    name: "Ananya Deshmukh",
    city: "Bengaluru",
    project: "SKYLINE VERDE · A-0903",
    quote:
      "From comparing carpet areas side-by-side to switching languages to Hindi for my parents, SKYLINE made booking our family home extraordinarily calm and transparent.",
  },
];

export const SEED_FAQS = [
  {
    q: "How does temporary apartment reservation prevent double booking?",
    a: "When you reserve a unit, PostgreSQL executes an atomic transaction with row-level locks (`FOR UPDATE`), advisory locks, and a partial unique index on active bookings. No second buyer can reserve or pay for that same flat while your hold is active.",
  },
  {
    q: "Are online booking payments secure?",
    a: "Yes. Payments run exclusively through Razorpay using server-side order creation, HMAC SHA-256 signature verification, and idempotent webhooks. SKYLINE never stores card or UPI credentials.",
  },
  {
    q: "What if I do not see real-time 3D smoothly on my device?",
    a: "Every 3D Building Explorer page includes an instant 2D architectural fallback grid with live availability color coding (Green: Available, Red: Booked, Grey: Sold, Orange: Reserved).",
  },
  {
    q: "Are all SKYLINE projects RERA registered?",
    a: "Every listed development displays its state RERA registration ID (GUJRERA, MahaRERA, Karnataka RERA) directly on the project dossier and booking summary.",
  },
  {
    q: "Can I upload a custom GLB 3D architectural model?",
    a: "Yes. Authorized Builders and Admins can load GLB/GLTF models directly via the 3D Building Explorer toolbar or upload them to the `models-3d` Supabase Storage bucket.",
  },
  {
    q: "Which payment plans are available?",
    a: "Buyers can choose from Construction Linked Plan (CLP), Down Payment Plan, Possession Linked Plan, or Full Payment. Estimated GST and stamp duty are calculated transparently before checkout.",
  },
  {
    q: "Does SKYLINE support English, Gujarati, and Hindi?",
    a: "Yes. Use the language switcher in the top navigation bar to toggle between English, ગુજરાતી (Gujarati), and हिन्दी (Hindi) with Indian Rupee (₹ Lakhs/Crores) formatting.",
  },
];

export const PAYMENT_PLANS = [
  {
    id: "clp" as const,
    name: "Construction Linked Plan (CLP)",
    tag: "Most Popular",
    summary: "Pay in milestone tranches aligned strictly with structural construction progress.",
    milestones: [
      { stage: "Booking Token", percent: 5 },
      { stage: "Allotment & Agreement", percent: 15 },
      { stage: "Plinth & Podium Completion", percent: 15 },
      { stage: "Typical Floor Slabs", percent: 35 },
      { stage: "Brickwork, MEP & Glazing", percent: 20 },
      { stage: "Possession & OC", percent: 10 },
    ],
  },
  {
    id: "down_payment" as const,
    name: "Down Payment Plan (DPP)",
    tag: "Save up to 4%",
    summary: "Accelerated equity commitment ideal for cash-ready buyers maximizing net unit value.",
    milestones: [
      { stage: "Booking Token", percent: 10 },
      { stage: "Within 30 Days of Allotment", percent: 75 },
      { stage: "Possession & Handover", percent: 15 },
    ],
  },
  {
    id: "possession_linked" as const,
    name: "Possession Linked (20:80)",
    tag: "Low Initial Cashflow",
    summary: "Lock your unit today with 20% equity and settle the balance closer to occupancy.",
    milestones: [
      { stage: "Booking Token", percent: 10 },
      { stage: "Agreement Signing", percent: 10 },
      { stage: "Notice of Possession", percent: 80 },
    ],
  },
  {
    id: "full_payment" as const,
    name: "Full Settlement Plan",
    tag: "Ready / Priority",
    summary: "Immediate single settlement suited for ready-to-move SKYLINE VERDE residences.",
    milestones: [
      { stage: "Booking Token", percent: 5 },
      { stage: "Full Balance Settlement", percent: 95 },
    ],
  },
];
