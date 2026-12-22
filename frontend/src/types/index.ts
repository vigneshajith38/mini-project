export interface Seller {
  id: number;
  brand_name: string;
  owner_name?: string;
  slug: string;
  tagline?: string;
  bio?: string;
  story?: string;
  profile_image?: string;
  banner_image?: string;
  whatsapp_number: string;
  state: string;
  district: string;
  city: string;
  locality?: string;
  pincode: string;
  address_line?: string;
  ships_pan_india: boolean;
  local_pickup_available: boolean;
  city_delivery_available: boolean;
  service_radius_km: number;
  kitchen_photos?: string;
  kitchen_video_url?: string;
  hygiene_pledge_note?: string;
  native_cuisine_origin?: string;
  fssai_status: 'NOT_SUBMITTED' | 'SUBMITTED' | 'UNDER_REVIEW' | 'VERIFIED' | 'REJECTED';
  fssai_number?: string;
  fssai_auto_check_summary?: string;
  fssai_document_url?: string;
  aadhaar_number?: string;
  aadhaar_status?: string;
  approval_status?: 'AWAITING_FSSAI' | 'PENDING' | 'APPROVED' | 'REJECTED' | 'SUSPENDED';
  verification_notes?: string;
  is_verified_by_yummora: boolean;
  rating: number;
  review_count: number;
  views_count?: number;
  inquiries_count?: number;
  created_at: string;
}

export interface Category {
  id: number;
  name: string;
  slug: string;
  description?: string;
  image_url?: string;
  icon_name?: string;
  product_count?: number;
}

export interface Review {
  id: number;
  user_name: string;
  user_city?: string;
  rating: number;
  comment: string;
  is_verified_purchase: boolean;
  created_at: string;
}

export interface Product {
  id: number;
  seller_id: number;
  category_id: number;
  title: string;
  slug: string;
  description: string;
  price: number;
  discount_price?: number;
  unit: string;
  images: string; // Comma-separated URLs
  ingredients: string;
  allergens?: string;
  dietary_type: 'VEG' | 'NON_VEG' | 'VEGAN' | 'JAIN';
  cuisine: string;
  prep_time_hours: number;
  shelf_life_days: number;
  storage_instructions?: string;
  availability_status: 'IN_STOCK' | 'MADE_TO_ORDER' | 'PREORDER';
  preorder_lead_days: number;
  ships_pan_india: boolean;
  local_pickup_only: boolean;
  batch_ready_date?: string;
  batch_slots_total?: number;
  batch_slots_remaining?: number;
  batch_note?: string;
  clean_badges?: string;
  customization_options?: string;
  festival_tag?: string;
  is_featured: boolean;
  is_active?: boolean;
  rating: number;
  review_count: number;
  views_count: number;
  seller?: Seller;
  category?: Category;
  reviews?: Review[];
}

export interface LocationSummary {
  state: string;
  cities: string[];
  seller_count: number;
}

export interface ProductFilterParams {
  category_slug?: string;
  state?: string;
  city?: string;
  dietary?: string;
  cuisine?: string;
  availability?: string;
  ships_pan_india?: boolean;
  min_price?: number;
  max_price?: number;
  featured?: boolean;
  clean_badge?: string;
  festival_tag?: string;
  has_batch_drop?: boolean;
  search?: string;
  sort_by?: string;
}

export interface GroupOrderItemOut {
  id: number;
  product_id: number;
  product_title: string;
  product_slug: string;
  product_unit: string;
  product_image: string;
  participant_name: string;
  quantity: number;
  customization_note?: string;
  unit_price: number;
  line_total: number;
}

export interface GroupOrderOut {
  id: number;
  share_code: string;
  seller: {
    id: number;
    brand_name: string;
    slug: string;
    whatsapp_number: string;
    city: string;
    state: string;
  };
  organizer_name: string;
  delivery_city: string;
  delivery_locality?: string;
  notes?: string;
  status: string;
  total_items: number;
  subtotal: number;
  items: GroupOrderItemOut[];
  created_at: string;
}
