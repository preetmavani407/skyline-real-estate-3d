export type UserRole =
  | "super_admin"
  | "admin"
  | "builder"
  | "sales_manager"
  | "sales_rep"
  | "customer";

export type Language = "en" | "gu" | "hi";

export type ApartmentStatus = "available" | "booked" | "sold" | "reserved";

export type ProjectStatus =
  | "pre_launch"
  | "under_construction"
  | "nearing_possession"
  | "ready_to_move";

export type PaymentPlan =
  | "clp"
  | "down_payment"
  | "possession_linked"
  | "full_payment";

export type BookingStatus =
  | "reserved"
  | "confirmed"
  | "cancellation_requested"
  | "cancelled"
  | "expired"
  | "refunded";

export interface Builder {
  id: number;
  name: string;
  slug: string;
  rera_registration: string;
  description: string;
  contact_email: string;
  contact_phone: string;
  headquarters_city: string;
  established_year: number;
  verified: boolean;
}

export interface RoomConfig {
  name: string;
  size: string;
}

export interface ConstructionUpdate {
  date: string;
  title: string;
  detail: string;
}

export interface Amenity {
  id: number;
  slug: string;
  name: string;
  category:
    | "Wellness"
    | "Recreation"
    | "Smart Living"
    | "Security"
    | "Green Spaces"
    | "Hospitality";
  icon: string;
  description: string;
}

export interface Project {
  id: number;
  builder_id: number;
  builder_name: string;
  builder_rera: string;
  slug: string;
  name: string;
  tagline: string;
  description: string;
  property_type: string;
  city: string;
  locality: string;
  state: string;
  address: string;
  latitude: number;
  longitude: number;
  starting_price: number;
  max_price: number;
  total_towers: number;
  total_floors: number;
  total_apartments: number;
  available_apartments: number;
  possession_date: string;
  rera_id: string;
  status: ProjectStatus;
  featured: boolean;
  collection: string;
  hero_image_url: string;
  gallery_urls: string[];
  video_url?: string;
  brochure_url?: string;
  glb_model_url?: string;
  construction_progress: number;
  construction_updates: ConstructionUpdate[];
  amenity_slugs: string[];
}

export interface Tower {
  id: number;
  project_id: number;
  project_slug: string;
  code: string;
  name: string;
  total_floors: number;
  units_per_floor: number;
  position_x: number;
  position_z: number;
  height_meters: number;
  possession_date: string;
}

export interface Apartment {
  id: number;
  project_id: number;
  project_slug: string;
  project_name: string;
  city: string;
  locality: string;
  tower_id: number;
  tower_code: string;
  tower_name: string;
  floor_number: number;
  unit_slot: number;
  flat_number: string;
  bhk: number;
  configuration_label: string;
  carpet_area_sqft: number;
  builtup_area_sqft: number;
  balcony_area_sqft: number;
  facing:
    | "East"
    | "West"
    | "North"
    | "South"
    | "North-East"
    | "North-West"
    | "South-East"
    | "South-West";
  parking_slots: number;
  base_price: number;
  floor_rise_charge: number;
  plc_charge: number;
  total_price: number;
  booking_token_amount: number;
  status: ApartmentStatus;
  is_corner_unit: boolean;
  highlights: string[];
  room_config: RoomConfig[];
  images: string[];
}

export interface BookingRecord {
  id: string;
  booking_ref: string;
  project_name: string;
  project_slug: string;
  tower_name: string;
  flat_number: string;
  apartment_id: number;
  bhk: number;
  carpet_area_sqft: number;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  co_applicant_name?: string;
  payment_plan: PaymentPlan;
  unit_price: number;
  token_amount: number;
  gst_amount: number;
  stamp_duty_amount: number;
  total_payable: number;
  amount_paid: number;
  status: BookingStatus;
  payment_status: "pending" | "partially_paid" | "paid" | "failed" | "refunded";
  reservation_expires_at: string;
  created_at: string;
  is_local_draft?: boolean;
}

export interface SalesRep {
  id: number;
  full_name: string;
  email: string;
  phone: string;
  city: string;
  specialization: string;
  active: boolean;
  target_bookings_monthly: number;
  converted_this_month: number;
  pipeline_value: number;
}
