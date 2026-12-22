import re
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.core.security import get_current_user, get_current_seller, get_current_admin, get_optional_current_user
from app.models.seller import SellerProfile, FSSAIStatus, SellerApprovalStatus
from app.models.product import Product
from app.models.user import User
from app.schemas.seller import SellerOut, SellerPublicOut, SellerUpdate, SellerApprovalUpdate
from app.schemas.product import ProductOut
from app.schemas.analytics import SellerAnalyticsSummary
from app.utils.kyc_verification import verify_fssai_licence

router = APIRouter(prefix="/sellers", tags=["Sellers"])

@router.get("/me", response_model=SellerOut)
def get_my_seller_profile(
    current_user: User = Depends(get_current_seller),
    db: Session = Depends(get_db)
):
    seller = current_user.seller_profile
    if not seller:
        raise HTTPException(status_code=404, detail="No seller profile found for this account")
    return seller

@router.get("/me/products", response_model=List[ProductOut])
def get_my_products(
    current_user: User = Depends(get_current_seller),
    db: Session = Depends(get_db)
):
    seller = current_user.seller_profile
    if not seller:
        raise HTTPException(status_code=404, detail="No seller profile found for this account")
    products = db.query(Product).filter(Product.seller_id == seller.id).order_by(Product.created_at.desc()).all()
    return products

@router.patch("/me", response_model=SellerOut)
def update_my_seller_profile(
    seller_in: SellerUpdate,
    current_user: User = Depends(get_current_seller),
    db: Session = Depends(get_db)
):
    seller = current_user.seller_profile
    if not seller:
        raise HTTPException(status_code=404, detail="No seller profile found for this account")

    protected_fields = {
        "fssai_status", "approval_status", "is_verified_by_yummora",
        "fssai_number", "manual_fssai_fallback", "fssai_fallback_reason"
    }
    required_non_empty = {"brand_name", "whatsapp_number", "state", "district", "city", "pincode"}

    for field, val in seller_in.model_dump(exclude_unset=True).items():
        if field in protected_fields:
            continue
        if isinstance(val, str):
            val = val.strip()
            if field in required_non_empty and not val:
                continue
            val = val or None
        setattr(seller, field, val)

    incoming_fssai = re.sub(r"[\s-]+", "", (seller_in.fssai_number or "").strip())
    should_check_fssai = bool(incoming_fssai) and (
        incoming_fssai != (seller.fssai_number or "")
        or bool(seller_in.manual_fssai_fallback)
        or seller.fssai_status != FSSAIStatus.VERIFIED.value
    )

    if should_check_fssai:
        if not re.match(r"^\d{14}$", incoming_fssai):
            raise HTTPException(status_code=400, detail="FSSAI number must be exactly 14 numeric digits.")

        duplicate_fssai = db.query(SellerProfile).filter(
            SellerProfile.fssai_number == incoming_fssai,
            SellerProfile.id != seller.id
        ).first()
        if duplicate_fssai:
            raise HTTPException(
                status_code=400,
                detail="This 14-digit FSSAI licence number is already registered with another kitchen."
            )

        effective_state = seller_in.state or seller.state
        fssai_res = verify_fssai_licence(incoming_fssai, selected_state=effective_state)
        if fssai_res["is_valid"]:
            seller.fssai_number = incoming_fssai
            seller.fssai_status = FSSAIStatus.VERIFIED.value
            seller.fssai_auto_check_summary = fssai_res["summary"]
            if seller.approval_status == SellerApprovalStatus.AWAITING_FSSAI.value:
                seller.approval_status = SellerApprovalStatus.PENDING.value
        elif seller_in.manual_fssai_fallback:
            seller.fssai_number = incoming_fssai
            seller.fssai_status = FSSAIStatus.UNDER_REVIEW.value
            reason_suffix = (
                f" | Seller note: {seller_in.fssai_fallback_reason.strip()}"
                if seller_in.fssai_fallback_reason and seller_in.fssai_fallback_reason.strip()
                else ""
            )
            seller.fssai_auto_check_summary = (
                f"Automatic FSSAI check did not pass ({fssai_res['message']}). "
                f"Submitted for Admin manual FSSAI verification.{reason_suffix}"
            )
            if seller.approval_status != SellerApprovalStatus.APPROVED.value:
                seller.approval_status = SellerApprovalStatus.AWAITING_FSSAI.value
        else:
            raise HTTPException(status_code=400, detail=fssai_res["message"])

    db.commit()
    db.refresh(seller)
    return seller

@router.get("/me/analytics", response_model=SellerAnalyticsSummary)
def get_my_analytics(
    current_user: User = Depends(get_current_seller),
    db: Session = Depends(get_db)
):
    seller = current_user.seller_profile
    if not seller:
        raise HTTPException(status_code=404, detail="No seller profile found for this account")
    
    products = db.query(Product).filter(Product.seller_id == seller.id).order_by(Product.views_count.desc()).all()
    popular = [
        {
            "id": p.id,
            "title": p.title,
            "slug": p.slug,
            "price": p.price,
            "views": p.views_count,
            "inquiries": p.orders_inquiry_count,
            "rating": p.rating,
            "is_active": p.is_active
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

@router.get("", response_model=List[SellerPublicOut])
def list_sellers(
    state: Optional[str] = None,
    city: Optional[str] = None,
    verified_only: bool = False,
    limit: int = 50,
    db: Session = Depends(get_db)
):
    query = db.query(SellerProfile).filter(SellerProfile.approval_status == "APPROVED")
    if state:
        query = query.filter(SellerProfile.state.ilike(f"%{state}%"))
    if city:
        query = query.filter(SellerProfile.city.ilike(f"%{city}%"))
    if verified_only:
        query = query.filter(SellerProfile.is_verified_by_yummora == True)
    return query.order_by(SellerProfile.rating.desc()).limit(limit).all()

@router.get("/{slug}", response_model=SellerPublicOut)
def get_seller(
    slug: str,
    current_user: Optional[User] = Depends(get_optional_current_user),
    db: Session = Depends(get_db)
):
    seller = db.query(SellerProfile).filter(SellerProfile.slug == slug).first()
    if not seller:
        raise HTTPException(status_code=404, detail="Artisanal kitchen profile not found")
    if seller.approval_status != "APPROVED":
        is_owner = current_user and current_user.id == seller.user_id
        is_admin = current_user and current_user.role == "admin"
        if not (is_owner or is_admin):
            raise HTTPException(status_code=404, detail="Artisanal kitchen profile not found")
    seller.views_count += 1
    db.commit()
    return seller

@router.get("/{slug}/products", response_model=List[ProductOut])
def get_seller_products(
    slug: str,
    current_user: Optional[User] = Depends(get_optional_current_user),
    db: Session = Depends(get_db)
):
    seller = db.query(SellerProfile).filter(SellerProfile.slug == slug).first()
    if not seller:
        raise HTTPException(status_code=404, detail="Artisanal kitchen profile not found")
    if seller.approval_status != "APPROVED":
        is_owner = current_user and current_user.id == seller.user_id
        is_admin = current_user and current_user.role == "admin"
        if not (is_owner or is_admin):
            raise HTTPException(status_code=404, detail="Artisanal kitchen profile not found")
    products = db.query(Product).filter(Product.seller_id == seller.id, Product.is_active == True).all()
    return products

@router.patch("/{seller_id}", response_model=SellerOut)
def update_seller_profile(
    seller_id: int,
    seller_in: SellerUpdate,
    current_user: User = Depends(get_current_seller),
    db: Session = Depends(get_db)
):
    seller = db.query(SellerProfile).filter(SellerProfile.id == seller_id).first()
    if not seller:
        raise HTTPException(status_code=404, detail="Seller profile not found")
    
    # Check ownership unless admin
    if seller.user_id != current_user.id and current_user.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Cannot modify another seller's profile"
        )

    for field, val in seller_in.model_dump(exclude_unset=True).items():
        setattr(seller, field, val)

    # If FSSAI number updated, set status to SUBMITTED
    if seller_in.fssai_number:
        fssai_res = verify_fssai_licence(seller_in.fssai_number)
        if not fssai_res["is_valid"]:
            raise HTTPException(status_code=400, detail=fssai_res["message"])
        seller.fssai_number = fssai_res["fssai_number"]
        seller.fssai_status = "VERIFIED"
        seller.fssai_auto_check_summary = fssai_res["summary"]

    db.commit()
    db.refresh(seller)
    return seller

@router.post("/{seller_id}/approval", response_model=SellerOut)
def moderate_seller_approval(
    seller_id: int,
    approval_in: SellerApprovalUpdate,
    admin_user: User = Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    """Admin only: update seller approval status and FSSAI verification."""
    seller = db.query(SellerProfile).filter(SellerProfile.id == seller_id).first()
    if not seller:
        raise HTTPException(status_code=404, detail="Seller profile not found")

    seller.approval_status = approval_in.approval_status
    if approval_in.fssai_status:
        seller.fssai_status = approval_in.fssai_status
    if approval_in.is_verified_by_yummora is not None:
        seller.is_verified_by_yummora = approval_in.is_verified_by_yummora
    if approval_in.verification_notes is not None:
        seller.verification_notes = approval_in.verification_notes

    db.commit()
    db.refresh(seller)
    return seller
