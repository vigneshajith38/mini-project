from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import func
from app.core.database import get_db
from app.core.security import get_optional_current_user, get_current_admin
from app.models.analytics import AnalyticsEvent, AnalyticsEventType
from app.models.seller import SellerProfile
from app.models.product import Product
from app.models.user import User
from app.schemas.analytics import (
    AnalyticsEventCreate, AnalyticsEventOut, 
    SellerAnalyticsSummary, PlatformAnalyticsSummary
)

router = APIRouter(prefix="/analytics", tags=["Analytics"])

@router.post("/events", response_model=AnalyticsEventOut)
def record_analytics_event(
    event_in: AnalyticsEventCreate,
    current_user: Optional[User] = Depends(get_optional_current_user),
    db: Session = Depends(get_db)
):
    event = AnalyticsEvent(
        event_type=event_in.event_type,
        product_id=event_in.product_id,
        seller_id=event_in.seller_id,
        user_id=current_user.id if current_user else None,
        extra_data=event_in.extra_data
    )
    db.add(event)

    # Increment counter shortcuts for fast read queries
    if event_in.event_type == AnalyticsEventType.PRODUCT_VIEW.value and event_in.product_id:
        db.query(Product).filter(Product.id == event_in.product_id).update({
            Product.views_count: Product.views_count + 1
        })
    elif event_in.event_type == AnalyticsEventType.WHATSAPP_INQUIRY.value:
        if event_in.product_id:
            db.query(Product).filter(Product.id == event_in.product_id).update({
                Product.orders_inquiry_count: Product.orders_inquiry_count + 1
            })
        if event_in.seller_id:
            db.query(SellerProfile).filter(SellerProfile.id == event_in.seller_id).update({
                SellerProfile.inquiries_count: SellerProfile.inquiries_count + 1
            })
    elif event_in.event_type == AnalyticsEventType.STORE_VISIT.value and event_in.seller_id:
        db.query(SellerProfile).filter(SellerProfile.id == event_in.seller_id).update({
            SellerProfile.views_count: SellerProfile.views_count + 1
        })

    db.commit()
    db.refresh(event)
    return event

@router.get("/seller/{seller_id}", response_model=SellerAnalyticsSummary)
def get_seller_analytics(seller_id: int, db: Session = Depends(get_db)):
    seller = db.query(SellerProfile).filter(SellerProfile.id == seller_id).first()
    if not seller:
        raise HTTPException(status_code=404, detail="Seller profile not found")

    products = db.query(Product).filter(Product.seller_id == seller_id).order_by(Product.views_count.desc()).all()
    popular = [
        {
            "id": p.id,
            "title": p.title,
            "slug": p.slug,
            "price": p.price,
            "views": p.views_count,
            "inquiries": p.orders_inquiry_count,
            "rating": p.rating
        } for p in products[:5]
    ]

    total_views = sum(p.views_count for p in products)
    total_inquiries = sum(p.orders_inquiry_count for p in products)

    return SellerAnalyticsSummary(
        seller_id=seller.id,
        brand_name=seller.brand_name,
        total_views=total_views,
        total_store_visits=seller.views_count,
        total_whatsapp_inquiries=total_inquiries,
        total_wishlist_adds=0,
        popular_products=popular
    )

@router.get("/platform", response_model=PlatformAnalyticsSummary)
def get_platform_analytics(
    admin_user: User = Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    total_users = db.query(func.count(User.id)).scalar() or 0
    total_sellers = db.query(func.count(SellerProfile.id)).scalar() or 0
    verified_sellers = db.query(func.count(SellerProfile.id)).filter(SellerProfile.is_verified_by_yummora == True).scalar() or 0
    total_products = db.query(func.count(Product.id)).scalar() or 0
    active_products = db.query(func.count(Product.id)).filter(Product.is_active == True).scalar() or 0
    
    # State breakdown
    state_rows = db.query(SellerProfile.state, func.count(SellerProfile.id)).group_by(SellerProfile.state).all()
    state_breakdown = [{"state": row[0], "count": row[1]} for row in state_rows]

    total_views = db.query(func.sum(Product.views_count)).scalar() or 0
    total_inquiries = db.query(func.sum(Product.orders_inquiry_count)).scalar() or 0

    return PlatformAnalyticsSummary(
        total_users=total_users,
        total_sellers=total_sellers,
        verified_sellers=verified_sellers,
        total_products=total_products,
        active_products=active_products,
        total_reviews=0,
        total_whatsapp_inquiries=int(total_inquiries),
        total_product_views=int(total_views),
        state_breakdown=state_breakdown
    )
