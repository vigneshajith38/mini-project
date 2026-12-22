from typing import Optional, List
from datetime import datetime
from pydantic import BaseModel

class ReviewBase(BaseModel):
    rating: float
    comment: str
    user_name: Optional[str] = None
    user_city: Optional[str] = None

class ReviewCreate(ReviewBase):
    product_id: int

class ReviewModerationUpdate(BaseModel):
    moderation_status: str  # PENDING, APPROVED, REJECTED

class ReviewOut(ReviewBase):
    id: int
    product_id: int
    seller_id: Optional[int] = None
    user_id: Optional[int] = None
    is_verified_purchase: bool
    moderation_status: str
    created_at: datetime

    class Config:
        from_attributes = True
