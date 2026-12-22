from datetime import datetime
from sqlalchemy import Column, Integer, String, Boolean, DateTime, Float, ForeignKey, Text
from sqlalchemy.orm import relationship
import enum
from app.core.database import Base

class FSSAIStatus(str, enum.Enum):
    NOT_SUBMITTED = "NOT_SUBMITTED"
    SUBMITTED = "SUBMITTED"
    UNDER_REVIEW = "UNDER_REVIEW"
    VERIFIED = "VERIFIED"
    REJECTED = "REJECTED"

class SellerApprovalStatus(str, enum.Enum):
    AWAITING_FSSAI = "AWAITING_FSSAI"
    PENDING = "PENDING"
    APPROVED = "APPROVED"
    SUSPENDED = "SUSPENDED"
    REJECTED = "REJECTED"

class SellerProfile(Base):
    __tablename__ = "sellers"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, unique=True)
    
    brand_name = Column(String, nullable=False, index=True)
    slug = Column(String, unique=True, index=True, nullable=False)
    tagline = Column(String, nullable=True)
    bio = Column(Text, nullable=True)
    story = Column(Text, nullable=True)
    profile_image = Column(String, nullable=True)
    banner_image = Column(String, nullable=True)
    
    # Contact & Ordering
    whatsapp_number = Column(String, nullable=False)  # e.g. 919876543210
    
    # Trust & Verification
    aadhaar_number = Column(String, nullable=True)  # Stored masked e.g. XXXX-XXXX-1234
    aadhaar_status = Column(String, default="NOT_SUBMITTED", nullable=False)  # NOT_SUBMITTED, FORMAT_VERIFIED, VERIFIED, REJECTED
    fssai_number = Column(String, nullable=True)
    fssai_status = Column(String, default=FSSAIStatus.NOT_SUBMITTED.value, nullable=False)
    fssai_auto_check_summary = Column(String, nullable=True)
    fssai_document_url = Column(String, nullable=True)
    approval_status = Column(String, default=SellerApprovalStatus.PENDING.value, nullable=False)
    is_verified_by_yummora = Column(Boolean, default=False)
    verification_notes = Column(String, nullable=True)
    
    # Location Hierarchy
    state = Column(String, nullable=False, index=True)
    district = Column(String, nullable=False, index=True)
    city = Column(String, nullable=False, index=True)
    locality = Column(String, nullable=True)
    pincode = Column(String, nullable=False, index=True)
    address_line = Column(String, nullable=True)
    
    # Operations & Logistics
    ships_pan_india = Column(Boolean, default=True)
    local_pickup_available = Column(Boolean, default=True)
    city_delivery_available = Column(Boolean, default=True)
    service_radius_km = Column(Integer, default=15)

    # Behind the Kitchen Walkthrough & Regional Identity
    kitchen_photos = Column(Text, nullable=True)  # Comma-separated prep/packaging photo URLs
    kitchen_video_url = Column(String, nullable=True)
    hygiene_pledge_note = Column(String, nullable=True)
    native_cuisine_origin = Column(String, nullable=True, index=True)  # e.g., Kerala chef cooking in Bengaluru
    
    # Metrics
    rating = Column(Float, default=5.0)
    review_count = Column(Integer, default=0)
    views_count = Column(Integer, default=0)
    inquiries_count = Column(Integer, default=0)
    
    created_at = Column(DateTime, default=datetime.utcnow)

    # Relationships
    user = relationship("User", back_populates="seller_profile")
    products = relationship("Product", back_populates="seller", cascade="all, delete-orphan")
    analytics_events = relationship("AnalyticsEvent", back_populates="seller")

    @property
    def owner_name(self):
        return self.user.full_name if self.user else None

# Alias for backward compatibility
Seller = SellerProfile
