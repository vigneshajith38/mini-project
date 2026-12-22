from typing import Optional
from datetime import datetime
from pydantic import BaseModel
from app.schemas.product import ProductOut

class WishlistCreate(BaseModel):
    product_id: int

class WishlistOut(BaseModel):
    id: int
    user_id: int
    product_id: int
    created_at: datetime
    product: Optional[ProductOut] = None

    class Config:
        from_attributes = True
