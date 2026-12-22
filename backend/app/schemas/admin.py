from typing import Optional, List, Dict, Any
from datetime import datetime
from pydantic import BaseModel

class AdminOverviewStats(BaseModel):
    total_users: int
    total_customers: int
    total_sellers: int
    pending_seller_applications: int
    approved_sellers: int
    rejected_sellers: int
    pending_fssai_reviews: int
    verified_fssai_sellers: int
    total_products: int
    active_products: int
    pending_moderation_products: int
    reported_listings: int
    pending_complaints: int
    reviews_awaiting_moderation: int
    total_product_views: int
    total_whatsapp_inquiries: int

class SellerStatusUpdate(BaseModel):
    approval_status: str  # PENDING, APPROVED, REJECTED, NEEDS_INFORMATION
    is_verified_by_yummora: Optional[bool] = None
    verification_notes: Optional[str] = None
    rejection_reason: Optional[str] = None

class FSSAIStatusUpdate(BaseModel):
    fssai_status: str  # NOT_SUBMITTED, SUBMITTED, UNDER_REVIEW, VERIFIED, REJECTED
    verification_notes: Optional[str] = None
    admin_notes: Optional[str] = None
    fssai_number: Optional[str] = None

class ProductModerationUpdate(BaseModel):
    is_active: bool
    is_featured: Optional[bool] = None
    moderation_notes: Optional[str] = None

class CategoryAdminCreate(BaseModel):
    name: str
    slug: Optional[str] = None
    description: Optional[str] = None
    image_url: Optional[str] = None
    icon_name: Optional[str] = None
    parent_id: Optional[int] = None
    is_active: bool = True

class CategoryAdminUpdate(BaseModel):
    name: Optional[str] = None
    slug: Optional[str] = None
    description: Optional[str] = None
    image_url: Optional[str] = None
    icon_name: Optional[str] = None
    parent_id: Optional[int] = None
    is_active: Optional[bool] = None

class UserStatusUpdate(BaseModel):
    is_active: bool
    role: Optional[str] = None
