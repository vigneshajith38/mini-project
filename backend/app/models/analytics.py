from datetime import datetime
from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, Text
from sqlalchemy.orm import relationship
import enum
from app.core.database import Base

class AnalyticsEventType(str, enum.Enum):
    PRODUCT_VIEW = "PRODUCT_VIEW"
    STORE_VISIT = "STORE_VISIT"
    WHATSAPP_INQUIRY = "WHATSAPP_INQUIRY"
    WISHLIST_ADD = "WISHLIST_ADD"
    WISHLIST_REMOVE = "WISHLIST_REMOVE"

class AnalyticsEvent(Base):
    __tablename__ = "analytics_events"

    id = Column(Integer, primary_key=True, index=True)
    event_type = Column(String, nullable=False, index=True)
    product_id = Column(Integer, ForeignKey("products.id"), nullable=True)
    seller_id = Column(Integer, ForeignKey("sellers.id"), nullable=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    extra_data = Column(Text, nullable=True)  # JSON string metadata (e.g. city, user agent)
    created_at = Column(DateTime, default=datetime.utcnow, index=True)

    product = relationship("Product", back_populates="analytics_events")
    seller = relationship("SellerProfile", back_populates="analytics_events")
    user = relationship("User", back_populates="analytics_events")
