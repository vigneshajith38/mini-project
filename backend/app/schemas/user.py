from typing import Optional, Any
from datetime import datetime
from pydantic import BaseModel, model_validator, computed_field

class UserBase(BaseModel):
    email: str
    full_name: str
    phone: Optional[str] = None

    @model_validator(mode='before')
    @classmethod
    def reconcile_name(cls, data: Any) -> Any:
        if isinstance(data, dict):
            name_val = data.get("name") or data.get("full_name")
            if name_val:
                data["full_name"] = name_val
        return data

    @computed_field
    def name(self) -> str:
        return self.full_name

class UserCreate(UserBase):
    password: str
    role: Optional[str] = "customer"

class UserUpdate(BaseModel):
    full_name: Optional[str] = None
    phone: Optional[str] = None
    password: Optional[str] = None

class UserLogin(BaseModel):
    email: str
    password: str

class SellerRegisterRequest(BaseModel):
    email: str
    password: str
    full_name: str
    phone: str
    store_name: str
    whatsapp_number: str
    state: str
    district: str
    city: str
    pincode: str
    locality: Optional[str] = None
    address_line: Optional[str] = None
    aadhaar_number: str
    fssai_number: str
    manual_fssai_fallback: bool = False
    fssai_document_url: Optional[str] = None
    fssai_fallback_reason: Optional[str] = None
    profile_image: Optional[str] = None
    bio: Optional[str] = None
    tagline: Optional[str] = None

    @model_validator(mode='before')
    @classmethod
    def reconcile_seller_fields(cls, data: Any) -> Any:
        if isinstance(data, dict):
            name_val = data.get("name") or data.get("full_name")
            if name_val:
                data["full_name"] = name_val
            desc_val = data.get("description") or data.get("bio")
            if desc_val and not data.get("bio"):
                data["bio"] = desc_val
        return data

class SellerSummaryOut(BaseModel):
    id: int
    brand_name: str
    owner_name: Optional[str] = None
    slug: str
    approval_status: str
    fssai_status: str
    fssai_number: Optional[str] = None
    fssai_auto_check_summary: Optional[str] = None
    aadhaar_number: Optional[str] = None
    aadhaar_status: Optional[str] = None
    is_verified_by_yummora: bool = False
    whatsapp_number: Optional[str] = None
    city: Optional[str] = None
    state: Optional[str] = None

    class Config:
        from_attributes = True

class UserOut(UserBase):
    id: int
    role: str
    is_active: bool
    created_at: datetime
    seller_profile: Optional[SellerSummaryOut] = None

    class Config:
        from_attributes = True

class Token(BaseModel):
    access_token: str
    token_type: str
    user: UserOut
