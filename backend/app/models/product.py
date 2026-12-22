from datetime import datetime
from sqlalchemy import Column, Integer, String, Boolean, DateTime, Float, ForeignKey, Text
from sqlalchemy.orm import relationship
import enum
from app.core.database import Base

class DietaryType(str, enum.Enum):
    VEG = "VEG"
    NON_VEG = "NON_VEG"
    VEGAN = "VEGAN"
    JAIN = "JAIN"

class AvailabilityStatus(str, enum.Enum):
    IN_STOCK = "IN_STOCK"
    MADE_TO_ORDER = "MADE_TO_ORDER"
    PREORDER = "PREORDER"

class Product(Base):
    __tablename__ = "products"

    id = Column(Integer, primary_key=True, index=True)
    seller_id = Column(Integer, ForeignKey("sellers.id"), nullable=False)
    category_id = Column(Integer, ForeignKey("categories.id"), nullable=False)
    
    title = Column(String, nullable=False, index=True)
    slug = Column(String, unique=True, index=True, nullable=False)
    description = Column(Text, nullable=False)
    
    price = Column(Float, nullable=False)
    discount_price = Column(Float, nullable=True)
    unit = Column(String, nullable=False)  # e.g., "500g", "1 Jar (350g)", "Pack of 6"
    
    # Media
    images = Column(Text, nullable=False)  # Comma-separated or JSON string of image URLs
    
    # Food & Health Specifics
    ingredients = Column(Text, nullable=False)
    allergens = Column(String, nullable=True)  # e.g., "Contains peanuts, dairy"
    dietary_type = Column(String, default=DietaryType.VEG.value, nullable=False, index=True)
    cuisine = Column(String, nullable=False, index=True)  # e.g., "Kerala", "Chettinad", "Awadhi", "Maharashtrian"
    
    # Time & Freshness
    prep_time_hours = Column(Integer, default=24)
    shelf_life_days = Column(Integer, default=30)
    storage_instructions = Column(String, default="Store in a cool, dry place. Keep refrigerated after opening.")
    
    # Availability & Logistics
    availability_status = Column(String, default=AvailabilityStatus.MADE_TO_ORDER.value, nullable=False, index=True)
    preorder_available = Column(Boolean, default=False)
    preorder_lead_days = Column(Integer, default=0)
    ships_pan_india = Column(Boolean, default=True)
    local_pickup_only = Column(Boolean, default=False)
    city_delivery_available = Column(Boolean, default=True)
    service_areas = Column(String, nullable=True)
    location = Column(String, nullable=True)

    # Unique Differentiator Metadata
    batch_ready_date = Column(String, nullable=True)
    batch_slots_total = Column(Integer, nullable=True)
    batch_slots_remaining = Column(Integer, nullable=True)
    batch_note = Column(String, nullable=True)
    clean_badges = Column(String, nullable=True)  # Comma-separated: Cold-Pressed Oil, Zero Preservatives, etc.
    customization_options = Column(String, nullable=True)  # Comma-separated: Less Spicy, Jain, Gift Wrap, etc.
    festival_tag = Column(String, nullable=True, index=True)  # Onam, Diwali, Pongal, etc.
    
    # Editorial & Platform Metrics
    is_featured = Column(Boolean, default=False, index=True)
    is_active = Column(Boolean, default=True)
    rating = Column(Float, default=5.0)
    review_count = Column(Integer, default=0)
    views_count = Column(Integer, default=0)
    orders_inquiry_count = Column(Integer, default=0)
    
    created_at = Column(DateTime, default=datetime.utcnow)

    # Relationships
    seller = relationship("SellerProfile", back_populates="products")
    category = relationship("Category", back_populates="products")
    reviews = relationship("Review", back_populates="product", cascade="all, delete-orphan")
    wishlist_items = relationship("Wishlist", back_populates="product", cascade="all, delete-orphan")
    analytics_events = relationship("AnalyticsEvent", back_populates="product")
