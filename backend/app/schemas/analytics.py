from typing import Optional, Dict, Any, List
from datetime import datetime
from pydantic import BaseModel

class AnalyticsEventCreate(BaseModel):
    event_type: str  # PRODUCT_VIEW, STORE_VISIT, WHATSAPP_INQUIRY, WISHLIST_ADD, WISHLIST_REMOVE
    product_id: Optional[int] = None
    seller_id: Optional[int] = None
    extra_data: Optional[str] = None

class AnalyticsEventOut(AnalyticsEventCreate):
    id: int
    user_id: Optional[int] = None
    created_at: datetime

    class Config:
        from_attributes = True

class SellerAnalyticsSummary(BaseModel):
    seller_id: int
    brand_name: str
    total_views: int
    total_store_visits: int
    total_whatsapp_inquiries: int
    total_wishlist_adds: int
    popular_products: List[Dict[str, Any]] = []

class PlatformAnalyticsSummary(BaseModel):
    total_users: int
    total_sellers: int
    verified_sellers: int
    total_products: int
    active_products: int
    total_reviews: int
    total_whatsapp_inquiries: int
    total_product_views: int
    state_breakdown: List[Dict[str, Any]] = []
