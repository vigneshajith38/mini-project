from datetime import datetime
from sqlalchemy import Column, Integer, String, Float, Boolean, DateTime, ForeignKey, Text
from sqlalchemy.orm import relationship
from app.core.database import Base


class BatchDropAlert(Base):
    __tablename__ = "batch_drop_alerts"

    id = Column(Integer, primary_key=True, index=True)
    product_id = Column(Integer, ForeignKey("products.id"), nullable=False, index=True)
    customer_name = Column(String, nullable=True)
    email = Column(String, nullable=True)
    whatsapp = Column(String, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    product = relationship("Product")


class GroupOrder(Base):
    __tablename__ = "group_orders"

    id = Column(Integer, primary_key=True, index=True)
    share_code = Column(String, unique=True, index=True, nullable=False)
    seller_id = Column(Integer, ForeignKey("sellers.id"), nullable=False)
    organizer_name = Column(String, nullable=False)
    delivery_city = Column(String, nullable=False)
    delivery_locality = Column(String, nullable=True)
    notes = Column(String, nullable=True)
    status = Column(String, default="OPEN", nullable=False)  # OPEN, SENT
    created_at = Column(DateTime, default=datetime.utcnow)

    seller = relationship("SellerProfile")
    items = relationship("GroupOrderItem", back_populates="group_order", cascade="all, delete-orphan")


class GroupOrderItem(Base):
    __tablename__ = "group_order_items"

    id = Column(Integer, primary_key=True, index=True)
    group_order_id = Column(Integer, ForeignKey("group_orders.id"), nullable=False, index=True)
    product_id = Column(Integer, ForeignKey("products.id"), nullable=False)
    participant_name = Column(String, nullable=False)
    quantity = Column(Integer, default=1, nullable=False)
    customization_note = Column(String, nullable=True)
    unit_price = Column(Float, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    group_order = relationship("GroupOrder", back_populates="items")
    product = relationship("Product")


class PasswordResetToken(Base):
    __tablename__ = "password_reset_tokens"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    code_hash = Column(String, nullable=False)
    expires_at = Column(DateTime, nullable=False)
    is_used = Column(Boolean, default=False, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    user = relationship("User")


class ContactMessage(Base):
    __tablename__ = "contact_messages"

    id = Column(Integer, primary_key=True, index=True)
    reference_code = Column(String, unique=True, index=True, nullable=False)
    name = Column(String, nullable=False)
    email = Column(String, nullable=False)
    phone = Column(String, nullable=True)
    topic = Column(String, default="General Support", nullable=False)
    message = Column(Text, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)
