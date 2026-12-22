import { Category, Product, Seller, LocationSummary, ProductFilterParams } from '../types';

export const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1';

export async function fetchCategories(): Promise<Category[]> {
  try {
    const res = await fetch(`${API_BASE_URL}/categories`);
    if (!res.ok) throw new Error('Failed to fetch categories');
    return await res.json();
  } catch (err) {
    console.error('Error fetching categories:', err);
    return [];
  }
}

export async function fetchProducts(params: ProductFilterParams = {}): Promise<Product[]> {
  try {
    const query = new URLSearchParams();
    if (params.category_slug) query.set('category_slug', params.category_slug);
    if (params.state) query.set('state', params.state);
    if (params.city) query.set('city', params.city);
    if (params.dietary) query.set('dietary', params.dietary);
    if (params.cuisine) query.set('cuisine', params.cuisine);
    if (params.availability) query.set('availability', params.availability);
    if (params.ships_pan_india !== undefined) query.set('ships_pan_india', String(params.ships_pan_india));
    if (params.min_price !== undefined) query.set('min_price', String(params.min_price));
    if (params.max_price !== undefined) query.set('max_price', String(params.max_price));
    if (params.featured !== undefined) query.set('featured', String(params.featured));
    if (params.clean_badge) query.set('clean_badge', params.clean_badge);
    if (params.festival_tag) query.set('festival_tag', params.festival_tag);
    if (params.has_batch_drop) query.set('has_batch_drop', 'true');
    if (params.search) query.set('search', params.search);
    if (params.sort_by) query.set('sort_by', params.sort_by);

    const res = await fetch(`${API_BASE_URL}/products?${query.toString()}`);
    if (!res.ok) throw new Error('Failed to fetch products');
    return await res.json();
  } catch (err) {
    console.error('Error fetching products:', err);
    return [];
  }
}

export async function fetchProductBySlug(slug: string): Promise<Product | null> {
  try {
    const res = await fetch(`${API_BASE_URL}/products/${slug}`);
    if (!res.ok) throw new Error('Failed to fetch product');
    return await res.json();
  } catch (err) {
    console.error('Error fetching product detail:', err);
    return null;
  }
}

export async function fetchSellers(state?: string, city?: string): Promise<Seller[]> {
  try {
    const query = new URLSearchParams();
    if (state) query.set('state', state);
    if (city) query.set('city', city);
    const res = await fetch(`${API_BASE_URL}/sellers?${query.toString()}`);
    if (!res.ok) throw new Error('Failed to fetch sellers');
    return await res.json();
  } catch (err) {
    console.error('Error fetching sellers:', err);
    return [];
  }
}

export async function fetchLocationsSummary(): Promise<LocationSummary[]> {
  try {
    const res = await fetch(`${API_BASE_URL}/locations/summary`);
    if (!res.ok) throw new Error('Failed to fetch location summary');
    return await res.json();
  } catch (err) {
    console.error('Error fetching locations:', err);
    return [];
  }
}

export async function fetchAvailableStates(): Promise<{ name: string; has_sellers: boolean; seller_count: number }[]> {
  try {
    const res = await fetch(`${API_BASE_URL}/locations/states`);
    if (!res.ok) throw new Error('Failed to fetch states');
    return await res.json();
  } catch (err) {
    console.error('Error fetching states:', err);
    return [];
  }
}

export async function lookupPincode(pincode: string) {
  try {
    const res = await fetch(`${API_BASE_URL}/locations/pincode/${pincode.trim()}`);
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.detail || 'Invalid PIN code');
    }
    return await res.json();
  } catch (err: any) {
    console.warn('Pincode lookup failed:', err.message);
    return null;
  }
}

export async function smartSearch(q: string) {
  try {
    const res = await fetch(`${API_BASE_URL}/search/smart?q=${encodeURIComponent(q)}`);
    if (!res.ok) throw new Error('Failed to run smart search');
    return await res.json();
  } catch (err) {
    console.error('Error in smart search:', err);
    return { results: [], total_matches: 0 };
  }
}

export async function recordProductInquiry(slug: string) {
  try {
    await fetch(`${API_BASE_URL}/products/${slug}/inquiry`, { method: 'POST' });
  } catch (e) {
    console.warn('Inquiry record failed:', e);
  }
}

export async function fetchSellerBySlug(slug: string): Promise<Seller | null> {
  try {
    const res = await fetch(`${API_BASE_URL}/sellers/${slug}`);
    if (!res.ok) throw new Error('Failed to fetch seller profile');
    return await res.json();
  } catch (err) {
    console.error('Error fetching seller:', err);
    return null;
  }
}

export async function fetchSellerProductsBySlug(slug: string): Promise<Product[]> {
  try {
    const res = await fetch(`${API_BASE_URL}/sellers/${slug}/products`);
    if (!res.ok) throw new Error('Failed to fetch seller products');
    return await res.json();
  } catch (err) {
    console.error('Error fetching seller products:', err);
    return [];
  }
}

// -------------------------------------------------------------
// Authenticated Seller Dashboard API
// -------------------------------------------------------------

function getAuthHeader(): Record<string, string> {
  const token = localStorage.getItem('yummora_token');
  return token ? { Authorization: `Bearer ${token}` } : {};
}

async function extractApiError(res: Response, fallback: string): Promise<string> {
  if (res.status === 401) {
    localStorage.removeItem('yummora_token');
    localStorage.removeItem('yummora_user');
    window.dispatchEvent(new Event('yummora-session-expired'));
    return 'Your session has expired. Please sign in again.';
  }
  try {
    const err = await res.json();
    return (
      err?.detail ||
      err?.message ||
      (Array.isArray(err?.errors) ? err.errors.join(', ') : null) ||
      fallback
    );
  } catch {
    return fallback;
  }
}

export async function fetchCurrentUserApi(): Promise<any | null> {
  const headers = getAuthHeader();
  if (!headers.Authorization) return null;
  try {
    const res = await fetch(`${API_BASE_URL}/auth/me`, { headers });
    if (res.status === 401) {
      localStorage.removeItem('yummora_token');
      localStorage.removeItem('yummora_user');
      return null;
    }
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

export async function fetchMySellerProfile(): Promise<Seller | null> {
  try {
    const headers = getAuthHeader();
    if (!headers.Authorization) return null;
    const res = await fetch(`${API_BASE_URL}/sellers/me`, { headers });
    if (res.status === 401) {
      localStorage.removeItem('yummora_token');
      localStorage.removeItem('yummora_user');
      window.dispatchEvent(new Event('yummora-session-expired'));
      return null;
    }
    if (!res.ok) throw new Error('Failed to fetch seller profile');
    return await res.json();
  } catch (err) {
    console.error('Error fetching my seller profile:', err);
    return null;
  }
}

export async function fetchMySellerProducts(): Promise<Product[]> {
  try {
    const res = await fetch(`${API_BASE_URL}/sellers/me/products`, {
      headers: { ...getAuthHeader() },
    });
    if (!res.ok) throw new Error('Failed to fetch seller products');
    return await res.json();
  } catch (err) {
    console.error('Error fetching my products:', err);
    return [];
  }
}

export async function fetchMySellerAnalytics() {
  try {
    const res = await fetch(`${API_BASE_URL}/sellers/me/analytics`, {
      headers: { ...getAuthHeader() },
    });
    if (!res.ok) throw new Error('Failed to fetch seller analytics');
    return await res.json();
  } catch (err) {
    console.error('Error fetching my analytics:', err);
    return null;
  }
}

export async function updateMySellerProfile(
  data: Partial<Seller> & { manual_fssai_fallback?: boolean; fssai_fallback_reason?: string }
): Promise<Seller | null> {
  try {
    const res = await fetch(`${API_BASE_URL}/sellers/me`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeader(),
      },
      body: JSON.stringify(data),
    });
    if (!res.ok) {
      throw new Error(await extractApiError(res, 'Failed to update seller profile'));
    }
    return await res.json();
  } catch (err) {
    console.error('Error updating seller profile:', err);
    throw err;
  }
}

export async function createProductApi(productData: any): Promise<Product> {
  const res = await fetch(`${API_BASE_URL}/products`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...getAuthHeader(),
    },
    body: JSON.stringify(productData),
  });
  if (!res.ok) {
    throw new Error(await extractApiError(res, 'Failed to create product'));
  }
  return await res.json();
}

export async function updateProductApi(slug: string, productData: any): Promise<Product> {
  const res = await fetch(`${API_BASE_URL}/products/${slug}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      ...getAuthHeader(),
    },
    body: JSON.stringify(productData),
  });
  if (!res.ok) {
    throw new Error(await extractApiError(res, 'Failed to update product'));
  }
  return await res.json();
}

export async function deleteProductApi(slug: string): Promise<boolean> {
  const res = await fetch(`${API_BASE_URL}/products/${slug}`, {
    method: 'DELETE',
    headers: { ...getAuthHeader() },
  });
  if (!res.ok) {
    throw new Error(await extractApiError(res, 'Failed to delete product'));
  }
  return true;
}

// -------------------------------------------------------------
// Authenticated Wishlist API
// -------------------------------------------------------------

export async function fetchUserWishlistApi(): Promise<Product[]> {
  try {
    const headers = getAuthHeader();
    if (!headers.Authorization) return [];
    const res = await fetch(`${API_BASE_URL}/wishlist`, { headers });
    if (!res.ok) return [];
    const items = await res.json();
    return items.map((item: any) => item.product).filter(Boolean);
  } catch (err) {
    console.error('Error fetching user wishlist:', err);
    return [];
  }
}

export async function addToWishlistApi(productId: number): Promise<boolean> {
  try {
    const headers = getAuthHeader();
    if (!headers.Authorization) return false;
    const res = await fetch(`${API_BASE_URL}/wishlist`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...headers,
      },
      body: JSON.stringify({ product_id: productId }),
    });
    return res.ok;
  } catch (err) {
    console.error('Error adding to wishlist:', err);
    return false;
  }
}

export async function removeFromWishlistApi(productId: number): Promise<boolean> {
  try {
    const headers = getAuthHeader();
    if (!headers.Authorization) return false;
    const res = await fetch(`${API_BASE_URL}/wishlist/${productId}`, {
      method: 'DELETE',
      headers,
    });
    return res.ok;
  } catch (err) {
    console.error('Error removing from wishlist:', err);
    return false;
  }
}

/**
 * Builds a structured, respectful, and crystal-clear WhatsApp order message link.
 */
export function generateWhatsAppOrderUrl(
  product: Product,
  quantity: number = 1,
  customerLocation: string = '',
  customEnquiry: string = '',
  selectedCustomizations: string[] = []
): string {
  const sellerPhone = product.seller?.whatsapp_number || '919847123456';
  const cleanPhone = sellerPhone.replace(/\D/g, '');

  const totalPrice = (product.discount_price || product.price) * quantity;
  const productUrl = `${window.location.origin}/?product=${product.slug}`;
  const customPrefsText = selectedCustomizations.length > 0
    ? `*Personalization Preferences*: ${selectedCustomizations.join(', ')}\n`
    : '';

  const message = `Namaste ${product.seller?.brand_name || 'Chef'}! 🙏

I discovered your authentic kitchen on *Yummora* and would love to place an order:

*Item*: ${product.title}
*Price*: ₹${product.discount_price || product.price} / ${product.unit}
*Quantity*: ${quantity}
*Estimated Total*: ₹${totalPrice}
*Dietary*: ${product.dietary_type}
*Kitchen Location*: ${product.seller?.city}, ${product.seller?.state}
${customPrefsText}${customerLocation ? `*Deliver To*: ${customerLocation}\n` : ''}${customEnquiry ? `*Special Request / Note*: ${customEnquiry}\n` : ''}*Product Link*: ${productUrl}

Could you please confirm batch availability, dispatch lead time, and payment details?

Thank you!
_(Direct order inquiry via Yummora — Homemade Happiness, Delivered)_`;

  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;
}

function getAuthHeaders(): HeadersInit {
  return {
    'Content-Type': 'application/json',
    ...getAuthHeader(),
  };
}

export type { Product, Category, Seller };

export interface AdminStats {
  total_users: number;
  total_customers: number;
  total_sellers: number;
  pending_seller_applications: number;
  approved_sellers: number;
  rejected_sellers: number;
  pending_fssai_reviews: number;
  verified_fssai_sellers: number;
  total_products: number;
  active_products: number;
  pending_moderation_products: number;
  reported_listings: number;
  pending_complaints: number;
  reviews_awaiting_moderation: number;
  total_product_views: number;
  total_whatsapp_inquiries: number;
}

export interface ReportItem {
  id: number;
  reporter_id: number;
  report_type: string;
  target_type: string;
  target_id: number;
  target_name?: string;
  reported_seller_id?: number;
  reason: string;
  details?: string;
  status: string;
  resolution_notes?: string;
  created_at: string;
  updated_at: string;
}

export interface AuditLogItem {
  id: number;
  admin_id: number;
  admin_email: string;
  action: string;
  target_type: string;
  target_id: number;
  target_name?: string;
  details?: string;
  created_at: string;
}

export interface AdminUserItem {
  id: number;
  email: string;
  full_name: string;
  role: string;
  phone?: string;
  is_active: boolean;
  created_at: string;
}

export interface AdminReviewItem {
  id: number;
  product_id: number;
  customer_id: number;
  rating: number;
  comment?: string;
  moderation_status: string;
  created_at: string;
  customer_name?: string;
  product_title?: string;
}

export async function submitReportApi(payload: {
  report_type: string;
  target_type: string;
  target_id: number;
  target_name?: string;
  reported_seller_id?: number;
  reason: string;
  details?: string;
}): Promise<{ ok: boolean; report?: ReportItem; error?: string }> {
  try {
    const res = await fetch(`${API_BASE_URL}/reports`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(payload)
    });
    if (!res.ok) {
      const err = await res.json();
      return { ok: false, error: err.detail || 'Failed to submit report' };
    }
    const data = await res.json();
    return { ok: true, report: data };
  } catch (err: any) {
    return { ok: false, error: err.message || 'Network error' };
  }
}

export async function fetchAdminStats(): Promise<AdminStats | null> {
  try {
    const res = await fetch(`${API_BASE_URL}/admin/stats`, {
      headers: getAuthHeaders()
    });
    if (!res.ok) return null;
    return await res.json();
  } catch (err) {
    console.error('Error fetching admin stats:', err);
    return null;
  }
}

export interface SellerProfileItem {
  id: number;
  user_id: number;
  brand_name: string;
  owner_name?: string;
  slug: string;
  tagline?: string;
  bio?: string;
  story?: string;
  profile_image?: string;
  banner_image?: string;
  state: string;
  district?: string;
  city: string;
  locality?: string;
  pincode: string;
  whatsapp_number: string;
  aadhaar_number?: string;
  aadhaar_status?: string;
  fssai_number?: string;
  fssai_document_url?: string;
  fssai_status: string;
  fssai_auto_check_summary?: string;
  verification_notes?: string;
  approval_status: string;
  rejection_reason?: string;
  ships_pan_india: boolean;
  local_pickup_available: boolean;
  service_radius_km: number;
  rating?: number;
  review_count?: number;
  rating_average?: number;
  total_reviews?: number;
  views_count: number;
  created_at: string;
}

export async function fetchAdminSellers(params?: {
  approval_status?: string;
  fssai_status?: string;
  include_awaiting_fssai?: boolean;
  state?: string;
  search?: string;
}): Promise<SellerProfileItem[]> {
  try {
    const q = new URLSearchParams();
    if (params?.approval_status) q.append('approval_status', params.approval_status);
    if (params?.fssai_status) q.append('fssai_status', params.fssai_status);
    if (params?.include_awaiting_fssai !== undefined) {
      q.append('include_awaiting_fssai', String(params.include_awaiting_fssai));
    }
    if (params?.state) q.append('state', params.state);
    if (params?.search) q.append('search', params.search);

    const res = await fetch(`${API_BASE_URL}/admin/sellers?${q.toString()}`, {
      headers: getAuthHeaders()
    });
    if (!res.ok) return [];
    return await res.json();
  } catch (err) {
    console.error('Error fetching admin sellers:', err);
    return [];
  }
}

export async function updateAdminSellerApproval(
  sellerId: number,
  payload: { approval_status: string; rejection_reason?: string }
): Promise<SellerProfileItem> {
  const res = await fetch(`${API_BASE_URL}/admin/sellers/${sellerId}/approval`, {
    method: 'PATCH',
    headers: getAuthHeaders(),
    body: JSON.stringify(payload)
  });
  if (!res.ok) {
    throw new Error(await extractApiError(res, 'Failed to update seller approval status'));
  }
  return await res.json();
}

export async function updateAdminSellerFSSAI(
  sellerId: number,
  payload: { fssai_status: string; verification_notes?: string; admin_notes?: string }
): Promise<SellerProfileItem> {
  const res = await fetch(`${API_BASE_URL}/admin/sellers/${sellerId}/fssai`, {
    method: 'PATCH',
    headers: getAuthHeaders(),
    body: JSON.stringify({
      ...payload,
      verification_notes: payload.verification_notes || payload.admin_notes,
    })
  });
  if (!res.ok) {
    throw new Error(await extractApiError(res, 'Failed to update FSSAI verification status'));
  }
  return await res.json();
}

export async function fetchAdminProducts(params?: {
  is_active?: boolean;
  is_featured?: boolean;
  search?: string;
}): Promise<Product[]> {
  try {
    const q = new URLSearchParams();
    if (params?.is_active !== undefined) q.append('is_active', String(params.is_active));
    if (params?.is_featured !== undefined) q.append('is_featured', String(params.is_featured));
    if (params?.search) q.append('search', params.search);

    const res = await fetch(`${API_BASE_URL}/admin/products?${q.toString()}`, {
      headers: getAuthHeaders()
    });
    if (!res.ok) return [];
    return await res.json();
  } catch (err) {
    console.error('Error fetching admin products:', err);
    return [];
  }
}

export async function updateAdminProductModeration(
  productId: number,
  payload: { is_active?: boolean; is_featured?: boolean; reason?: string }
): Promise<Product | null> {
  try {
    const res = await fetch(`${API_BASE_URL}/admin/products/${productId}/moderation`, {
      method: 'PATCH',
      headers: getAuthHeaders(),
      body: JSON.stringify(payload)
    });
    if (!res.ok) return null;
    return await res.json();
  } catch (err) {
    console.error('Error updating product moderation:', err);
    return null;
  }
}

export async function fetchAdminReviews(params?: {
  status?: string;
  product_id?: number;
}): Promise<AdminReviewItem[]> {
  try {
    const q = new URLSearchParams();
    if (params?.status) q.append('status', params.status);
    if (params?.product_id) q.append('product_id', String(params.product_id));

    const res = await fetch(`${API_BASE_URL}/admin/reviews?${q.toString()}`, {
      headers: getAuthHeaders()
    });
    if (!res.ok) return [];
    return await res.json();
  } catch (err) {
    console.error('Error fetching admin reviews:', err);
    return [];
  }
}

export async function updateAdminReviewModeration(
  reviewId: number,
  status: string
): Promise<boolean> {
  try {
    const res = await fetch(`${API_BASE_URL}/admin/reviews/${reviewId}/moderation?status=${status}`, {
      method: 'PATCH',
      headers: getAuthHeaders()
    });
    return res.ok;
  } catch (err) {
    console.error('Error updating review moderation:', err);
    return false;
  }
}

export async function fetchAdminReports(params?: {
  status?: string;
  report_type?: string;
}): Promise<ReportItem[]> {
  try {
    const q = new URLSearchParams();
    if (params?.status) q.append('status', params.status);
    if (params?.report_type) q.append('report_type', params.report_type);

    const res = await fetch(`${API_BASE_URL}/admin/reports?${q.toString()}`, {
      headers: getAuthHeaders()
    });
    if (!res.ok) return [];
    return await res.json();
  } catch (err) {
    console.error('Error fetching admin reports:', err);
    return [];
  }
}

export async function updateAdminReport(
  reportId: number,
  payload: { status: string; resolution_notes?: string }
): Promise<ReportItem | null> {
  try {
    const res = await fetch(`${API_BASE_URL}/admin/reports/${reportId}`, {
      method: 'PATCH',
      headers: getAuthHeaders(),
      body: JSON.stringify(payload)
    });
    if (!res.ok) return null;
    return await res.json();
  } catch (err) {
    console.error('Error updating admin report:', err);
    return null;
  }
}

export async function createAdminCategory(payload: {
  name: string;
  slug?: string;
  description?: string;
  image_url?: string;
  display_order?: number;
}): Promise<Category | null> {
  try {
    const res = await fetch(`${API_BASE_URL}/admin/categories`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(payload)
    });
    if (!res.ok) return null;
    return await res.json();
  } catch (err) {
    console.error('Error creating category:', err);
    return null;
  }
}

export async function updateAdminCategory(
  categoryId: number,
  payload: {
    name?: string;
    slug?: string;
    description?: string;
    image_url?: string;
    display_order?: number;
    is_active?: boolean;
  }
): Promise<Category | null> {
  try {
    const res = await fetch(`${API_BASE_URL}/admin/categories/${categoryId}`, {
      method: 'PATCH',
      headers: getAuthHeaders(),
      body: JSON.stringify(payload)
    });
    if (!res.ok) return null;
    return await res.json();
  } catch (err) {
    console.error('Error updating category:', err);
    return null;
  }
}

export async function deleteAdminCategory(categoryId: number): Promise<{ ok: boolean; message?: string }> {
  try {
    const res = await fetch(`${API_BASE_URL}/admin/categories/${categoryId}`, {
      method: 'DELETE',
      headers: getAuthHeaders()
    });
    if (!res.ok) {
      const err = await res.json();
      return { ok: false, message: err.detail || 'Cannot delete category' };
    }
    return { ok: true };
  } catch (err: any) {
    return { ok: false, message: err.message || 'Network error' };
  }
}

export async function fetchAdminUsers(params?: {
  role?: string;
  search?: string;
}): Promise<AdminUserItem[]> {
  try {
    const q = new URLSearchParams();
    if (params?.role) q.append('role', params.role);
    if (params?.search) q.append('search', params.search);

    const res = await fetch(`${API_BASE_URL}/admin/users?${q.toString()}`, {
      headers: getAuthHeaders()
    });
    if (!res.ok) return [];
    return await res.json();
  } catch (err) {
    console.error('Error fetching admin users:', err);
    return [];
  }
}

export async function updateAdminUserStatus(
  userId: number,
  payload: { is_active?: boolean; role?: string; reason?: string }
): Promise<AdminUserItem | null> {
  try {
    const res = await fetch(`${API_BASE_URL}/admin/users/${userId}/status`, {
      method: 'PATCH',
      headers: getAuthHeaders(),
      body: JSON.stringify(payload)
    });
    if (!res.ok) return null;
    return await res.json();
  } catch (err) {
    console.error('Error updating user status:', err);
    return null;
  }
}

export async function fetchAdminAuditLogs(limit: number = 50): Promise<AuditLogItem[]> {
  try {
    const res = await fetch(`${API_BASE_URL}/admin/audit-logs?limit=${limit}`, {
      headers: getAuthHeaders()
    });
    if (!res.ok) return [];
    return await res.json();
  } catch (err) {
    console.error('Error fetching audit logs:', err);
    return [];
  }
}

export async function verifySellerKycApi(payload: {
  aadhaar_number?: string;
  fssai_number?: string;
  full_name?: string;
  state?: string;
}): Promise<{
  aadhaar?: { is_valid: boolean; masked_aadhaar?: string; status?: string; message: string };
  fssai?: {
    is_valid: boolean;
    fssai_number?: string;
    status?: string;
    licence_type?: string;
    state_code?: string;
    state_name?: string;
    issue_year?: string;
    holder_name?: string;
    kitchen_name?: string;
    already_registered?: boolean;
    holder_source?: string;
    summary?: string;
    message: string;
  };
} | null> {
  try {
    const res = await fetch(`${API_BASE_URL}/auth/verify-kyc`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) return null;
    return await res.json();
  } catch (err) {
    console.error('Error verifying KYC:', err);
    return null;
  }
}

export async function uploadStoreLogoApi(file: File): Promise<{ url: string; relative_url: string; filename: string }> {
  const formData = new FormData();
  formData.append('file', file);

  const res = await fetch(`${API_BASE_URL}/uploads/logo`, {
    method: 'POST',
    body: formData,
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.message || data.detail || 'Store logo upload failed');
  }
  return data;
}

export async function uploadKycPhotoApi(file: File): Promise<{ url: string; relative_url: string; filename: string }> {
  const formData = new FormData();
  formData.append('file', file);

  const res = await fetch(`${API_BASE_URL}/uploads/kyc-photo`, {
    method: 'POST',
    body: formData,
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.message || data.detail || 'Applicant photo upload failed');
  }
  return data;
}

export async function uploadFssaiDocApi(file: File): Promise<{ url: string; relative_url: string; filename: string }> {
  const formData = new FormData();
  formData.append('file', file);

  const res = await fetch(`${API_BASE_URL}/uploads/fssai-doc`, {
    method: 'POST',
    body: formData,
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.message || data.detail || 'FSSAI document upload failed');
  }
  return data;
}

export async function uploadProductImageApi(file: File): Promise<{ url: string; relative_url: string; filename: string }> {
  const formData = new FormData();
  formData.append('file', file);

  const res = await fetch(`${API_BASE_URL}/uploads/image`, {
    method: 'POST',
    headers: {
      ...getAuthHeader(),
    },
    body: formData,
  });
  if (!res.ok) {
    throw new Error(await extractApiError(res, 'Image upload failed'));
  }
  return await res.json();
}

export async function registerSellerApi(payload: {
  email: string;
  password: string;
  full_name: string;
  phone: string;
  store_name: string;
  whatsapp_number: string;
  state: string;
  district: string;
  city: string;
  locality?: string;
  pincode: string;
  address_line?: string;
  aadhaar_number: string;
  fssai_number: string;
  manual_fssai_fallback?: boolean;
  fssai_document_url?: string;
  fssai_fallback_reason?: string;
  profile_image?: string;
  bio?: string;
  tagline?: string;
}): Promise<{ access_token: string; token_type: string; user: any }> {
  const res = await fetch(`${API_BASE_URL}/auth/seller-register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.message || data.detail || (data.errors ? data.errors.join(', ') : 'Seller registration failed'));
  }
  return data;
}

// ============================================================
// UNIQUE DIFFERENTIATOR FEATURES APIS
// ============================================================

export async function fetchBatchDropsApi(): Promise<Product[]> {
  try {
    const res = await fetch(`${API_BASE_URL}/features/batch-drops`);
    if (!res.ok) return [];
    return await res.json();
  } catch {
    return [];
  }
}

export async function subscribeBatchNotifyApi(
  slug: string,
  payload: { customer_name?: string; email?: string; whatsapp?: string }
): Promise<{ ok: boolean; message: string; waiting_count?: number }> {
  const res = await fetch(`${API_BASE_URL}/features/batch-notify/${slug}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) {
    return { ok: false, message: data.detail || data.message || 'Could not register alert' };
  }
  return data;
}

export async function fetchTasteOfHomeApi(
  originState: string,
  currentCity?: string
): Promise<{
  origin_state: string;
  current_city?: string;
  local_community_matches: Product[];
  ships_from_home_state: Product[];
}> {
  const q = new URLSearchParams({ origin_state: originState });
  if (currentCity) q.set('current_city', currentCity);
  const res = await fetch(`${API_BASE_URL}/features/taste-of-home?${q.toString()}`);
  if (!res.ok) {
    return { origin_state: originState, current_city: currentCity, local_community_matches: [], ships_from_home_state: [] };
  }
  return await res.json();
}

export async function fetchFestivalProductsApi(festival?: string): Promise<Product[]> {
  try {
    const q = new URLSearchParams();
    if (festival) q.set('festival', festival);
    const res = await fetch(`${API_BASE_URL}/features/festivals?${q.toString()}`);
    if (!res.ok) return [];
    return await res.json();
  } catch {
    return [];
  }
}

export async function createGroupOrderApi(payload: {
  seller_id: number;
  organizer_name: string;
  delivery_city: string;
  delivery_locality?: string;
  notes?: string;
  initial_product_id?: number;
  initial_quantity?: number;
  initial_customization?: string;
}) {
  const res = await fetch(`${API_BASE_URL}/features/group-orders`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.detail || data.message || 'Could not start group order');
  return data;
}

export async function fetchGroupOrderApi(shareCode: string) {
  const res = await fetch(`${API_BASE_URL}/features/group-orders/${encodeURIComponent(shareCode)}`);
  if (!res.ok) return null;
  return await res.json();
}

export async function addGroupOrderItemApi(
  shareCode: string,
  payload: { product_id: number; participant_name: string; quantity: number; customization_note?: string }
) {
  const res = await fetch(`${API_BASE_URL}/features/group-orders/${encodeURIComponent(shareCode)}/items`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.detail || data.message || 'Could not add item');
  return data;
}

export async function removeGroupOrderItemApi(shareCode: string, itemId: number) {
  const res = await fetch(`${API_BASE_URL}/features/group-orders/${encodeURIComponent(shareCode)}/items/${itemId}`, {
    method: 'DELETE',
  });
  if (!res.ok) return null;
  return await res.json();
}

export async function forgotPasswordApi(payload: {
  email: string;
  phone: string;
}): Promise<{ ok: boolean; message: string; reset_code?: string }> {
  const res = await fetch(`${API_BASE_URL}/auth/forgot-password`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    throw new Error(await extractApiError(res, 'Could not verify account details'));
  }
  return await res.json();
}

export async function resetPasswordApi(payload: {
  email: string;
  reset_code: string;
  new_password: string;
}): Promise<{ ok: boolean; message: string }> {
  const res = await fetch(`${API_BASE_URL}/auth/reset-password`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    throw new Error(await extractApiError(res, 'Could not reset password'));
  }
  return await res.json();
}

export async function changePasswordApi(payload: {
  current_password: string;
  new_password: string;
}): Promise<{ ok: boolean; message: string }> {
  const res = await fetch(`${API_BASE_URL}/auth/change-password`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...getAuthHeader(),
    },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    throw new Error(await extractApiError(res, 'Could not change password'));
  }
  return await res.json();
}

export async function submitContactMessageApi(payload: {
  name: string;
  email: string;
  phone?: string;
  topic?: string;
  message: string;
}): Promise<{ ok: boolean; reference_code: string; message: string }> {
  const res = await fetch(`${API_BASE_URL}/features/contact`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    throw new Error(await extractApiError(res, 'Could not send message'));
  }
  return await res.json();
}

export function generateGroupOrderWhatsAppUrl(groupOrder: any): string {
  const phone = (groupOrder.seller?.whatsapp_number || '919847123456').replace(/\D/g, '');
  const lines = (groupOrder.items || []).map(
    (it: any, idx: number) =>
      `${idx + 1}. *${it.product_title}* x${it.quantity} (${it.product_unit}) — ₹${it.line_total} _(for ${it.participant_name}${it.customization_note ? ` • ${it.customization_note}` : ''})_`
  );
  const groupUrl = `${window.location.origin}/?group=${groupOrder.share_code}`;
  const msg = `Namaste ${groupOrder.seller?.brand_name}! 🙏

We have put together a *Yummora Neighborhood Group Order* (${groupOrder.share_code}) to share delivery to *${groupOrder.delivery_locality ? `${groupOrder.delivery_locality}, ` : ''}${groupOrder.delivery_city}*:

${lines.join('\n')}

*Total Items*: ${groupOrder.total_items}
*Combined Subtotal*: ₹${groupOrder.subtotal}
*Organizer*: ${groupOrder.organizer_name}
${groupOrder.notes ? `*Group Note*: ${groupOrder.notes}\n` : ''}*Group Pool Link*: ${groupUrl}

Could you please confirm combined shipping charges and dispatch schedule? Thank you!`;
  return `https://wa.me/${phone}?text=${encodeURIComponent(msg)}`;
}

