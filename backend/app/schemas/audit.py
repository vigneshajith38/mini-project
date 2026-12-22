from typing import Optional
from datetime import datetime
from pydantic import BaseModel

class AuditLogCreate(BaseModel):
    action: str
    target_type: str
    target_id: int
    target_name: Optional[str] = None
    details: Optional[str] = None

class AuditLogOut(AuditLogCreate):
    id: int
    admin_id: int
    admin_email: str
    created_at: datetime

    class Config:
        from_attributes = True
