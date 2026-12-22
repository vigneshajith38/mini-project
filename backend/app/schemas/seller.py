from typing import Optional, List
from datetime import datetime
from pydantic import BaseModel

class SellerBase(BaseModel):
    brand_name: str
    slug: str
    tagline: Optional[str] = None
    bio: Optional[str] = None
    story: Optional[str] = None
    profile_image: Optional[str] = None
    banner_image: Optional[str] = None
    whatsapp_number: str
    
    # Location
    state: str
    district: str
    city: str
    locality: Optional[str] = None
    pincode: str
    address_line: Optional[str] = None
    
    # Capabilities
    ships_pan_india: bool = True
    local_pickup_available: bool = True
    city_delivery_available: bool = True
    service_radius_km: int = 15

class SellerCreate(SellerBase):
    fssai_number: Optional[str] = None

class SellerUpdate(BaseModel):
    brand_name: Optional[str] = None
    tagline: Optional[str] = None
    bio: Optional[str] = None
    story: Optional[str] = None
    profile_image: Optional[str] = None
    banner_image: Optional[str] = None
    whatsapp_number: Optional[str] = None
    state: Optional[str] = None
    district: Optional[str] = None
    city: Optional[str] = None
    locality: Optional[str] = None
    pincode: Optional[str] = None
    address_line: Optional[str] = None
    ships_pan_india: Optional[bool] = None
    local_pickup_available: Optional[bool] = None
    city_delivery_available: Optional[bool] = None
    service_radius_km: Optional[int] = None
    fssai_number: Optional[str] = None
    fssai_document_url: Optional[str] = None
    manual_fssai_fallback: Optional[bool] = None
    fssai_fallback_reason: Optional[str] = None
    kitchen_photos: Optional[str] = None
    kitchen_video_url: Optional[str] = None
    hygiene_pledge_note: Optional[str] = None
    native_cuisine_origin: Optional[str] = None

class SellerApprovalUpdate(BaseModel):
    approval_status: str  # PENDING, APPROVED, SUSPENDED, REJECTED
    fssai_status: Optional[str] = None  # NOT_SUBMITTED, SUBMITTED, VERIFIED, REJECTED
    is_verified_by_yummora: Optional[bool] = None
    verification_notes: Optional[str] = None

class SellerPublicOut(SellerBase):
    id: int
    owner_name: Optional[str] = None
    fssai_status: str
    fssai_number: Optional[str] = None
    approval_status: str = "PENDING"
    is_verified_by_yummora: bool
    kitchen_photos: Optional[str] = None
    kitchen_video_url: Optional[str] = None
    hygiene_pledge_note: Optional[str] = None
    native_cuisine_origin: Optional[str] = None
    rating: float
    review_count: int
    views_count: int = 0
    inquiries_count: int = 0
    created_at: datetime

    class Config:
        from_attributes = True


class SellerOut(SellerPublicOut):
    user_id: int
    aadhaar_number: Optional[str] = None
    aadhaar_status: str = "NOT_SUBMITTED"
    fssai_auto_check_summary: Optional[str] = None
    fssai_document_url: Optional[str] = None
    verification_notes: Optional[str] = None

    class Config:
        from_attributes = True
