from datetime import datetime
from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey
from sqlalchemy.orm import relationship
import enum
from app.core.database import Base

class ReportStatus(str, enum.Enum):
    OPEN = "OPEN"
    UNDER_REVIEW = "UNDER_REVIEW"
    RESOLVED = "RESOLVED"
    DISMISSED = "DISMISSED"

class ReportType(str, enum.Enum):
    PRODUCT = "PRODUCT"
    SELLER = "SELLER"
    REVIEW = "REVIEW"
    FOOD_SAFETY = "FOOD_SAFETY"
    FRAUD = "FRAUD"
    OTHER = "OTHER"

class Report(Base):
    __tablename__ = "reports"

    id = Column(Integer, primary_key=True, index=True)
    report_type = Column(String, default=ReportType.PRODUCT.value, nullable=False, index=True)
    target_id = Column(Integer, nullable=False, index=True)
    target_name = Column(String, nullable=True)
    
    reason = Column(String, nullable=False)
    description = Column(Text, nullable=False)
    
    reporter_email = Column(String, nullable=False)
    reporter_user_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    
    status = Column(String, default=ReportStatus.OPEN.value, nullable=False, index=True)
    admin_notes = Column(Text, nullable=True)
    resolution = Column(Text, nullable=True)
    resolved_by = Column(Integer, ForeignKey("users.id"), nullable=True)
    
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    reporter = relationship("User", foreign_keys=[reporter_user_id])
    resolver = relationship("User", foreign_keys=[resolved_by])
