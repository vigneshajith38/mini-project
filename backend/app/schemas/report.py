from typing import Optional
from datetime import datetime
from pydantic import BaseModel

class ReportCreate(BaseModel):
    report_type: str = "PRODUCT"  # PRODUCT, SELLER, REVIEW, FOOD_SAFETY, FRAUD, OTHER
    target_id: int
    target_name: Optional[str] = None
    reason: str
    description: str
    reporter_email: str

class ReportUpdate(BaseModel):
    status: str  # OPEN, UNDER_REVIEW, RESOLVED, DISMISSED
    admin_notes: Optional[str] = None
    resolution: Optional[str] = None

class ReportOut(ReportCreate):
    id: int
    reporter_user_id: Optional[int] = None
    status: str
    admin_notes: Optional[str] = None
    resolution: Optional[str] = None
    resolved_by: Optional[int] = None
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True
