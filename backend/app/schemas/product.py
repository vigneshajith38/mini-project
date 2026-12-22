from typing import Optional, List
from datetime import datetime
from pydantic import BaseModel, computed_field
from app.schemas.seller import SellerPublicOut
from app.schemas.category import CategoryOut
from app.schemas.review import ReviewOut

class ProductBase(BaseModel):
    title: str
    slug: Optional[str] = None
    description: str
    price: float
    discount_price: Optional[float] = None
    unit: str = "500g"
    images: str = ""  # Comma-separated or JSON list string
    ingredients: str = ""
    allergens: Optional[str] = None
    dietary_type: str = "VEG"
    cuisine: str = "Regional Indian"
    prep_time_hours: int = 24
    shelf_life_days: int = 30
    storage_instructions: Optional[str] = None
    availability_status: str = "MADE_TO_ORDER"
    preorder_available: bool = False
    preorder_lead_days: int = 0
    ships_pan_india: bool = True
    local_pickup_only: bool = False
    city_delivery_available: bool = True
    service_areas: Optional[str] = None
    location: Optional[str] = None
    batch_ready_date: Optional[str] = None
    batch_slots_total: Optional[int] = None
    batch_slots_remaining: Optional[int] = None
    batch_note: Optional[str] = None
    clean_badges: Optional[str] = None
    customization_options: Optional[str] = None
    festival_tag: Optional[str] = None
    is_featured: bool = False

    @computed_field
    def name(self) -> str:
        return self.title

class ProductCreate(ProductBase):
    category_id: int
    seller_id: Optional[int] = None  # Inferred from auth token if seller

class ProductUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    price: Optional[float] = None
    discount_price: Optional[float] = None
    unit: Optional[str] = None
    images: Optional[str] = None
    ingredients: Optional[str] = None
    allergens: Optional[str] = None
    dietary_type: Optional[str] = None
    cuisine: Optional[str] = None
    prep_time_hours: Optional[int] = None
    shelf_life_days: Optional[int] = None
    storage_instructions: Optional[str] = None
    availability_status: Optional[str] = None
    preorder_available: Optional[bool] = None
    preorder_lead_days: Optional[int] = None
    ships_pan_india: Optional[bool] = None
    local_pickup_only: Optional[bool] = None
    city_delivery_available: Optional[bool] = None
    batch_ready_date: Optional[str] = None
    batch_slots_total: Optional[int] = None
    batch_slots_remaining: Optional[int] = None
    batch_note: Optional[str] = None
    clean_badges: Optional[str] = None
    customization_options: Optional[str] = None
    festival_tag: Optional[str] = None
    is_featured: Optional[bool] = None
    is_active: Optional[bool] = None

class ProductOut(ProductBase):
    id: int
    seller_id: int
    category_id: int
    is_active: bool
    rating: float
    review_count: int
    views_count: int
    orders_inquiry_count: int = 0
    created_at: datetime
    seller: Optional[SellerPublicOut] = None
    category: Optional[CategoryOut] = None

    class Config:
        from_attributes = True

class ProductDetailOut(ProductOut):
    reviews: List[ReviewOut] = []
