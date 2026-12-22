import re
from typing import List, Optional, Dict, Any
from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from sqlalchemy import func, or_
from app.core.database import get_db
from app.core.security import get_current_admin, get_optional_current_user
from app.models.user import User, UserRole
from app.models.seller import SellerProfile, SellerApprovalStatus, FSSAIStatus
from app.models.product import Product
from app.models.category import Category
from app.models.review import Review, ReviewModerationStatus
from app.models.report import Report, ReportStatus, ReportType
from app.models.audit import AuditLog
from app.schemas.admin import (
    AdminOverviewStats, SellerStatusUpdate, FSSAIStatusUpdate,
    ProductModerationUpdate, CategoryAdminCreate, CategoryAdminUpdate,
    UserStatusUpdate
)
from app.schemas.seller import SellerOut
from app.schemas.product import ProductOut
from app.schemas.review import ReviewOut
from app.schemas.category import CategoryOut
from app.schemas.report import ReportCreate, ReportUpdate, ReportOut
from app.schemas.audit import AuditLogOut
from app.schemas.user import UserOut

router = APIRouter(prefix="/admin", tags=["Admin Operations"])

def log_audit(db: Session, admin: User, action: str, target_type: str, target_id: int, target_name: Optional[str] = None, details: Optional[str] = None):
    log = AuditLog(
        admin_id=admin.id,
        admin_email=admin.email,
        action=action,
        target_type=target_type,
        target_id=target_id,
        target_name=target_name,
        details=details
    )
    db.add(log)
    db.commit()

# -------------------------------------------------------------
# 1. OVERVIEW STATS & DASHBOARD
# -------------------------------------------------------------
@router.get("/stats", response_model=AdminOverviewStats)
def get_admin_overview_stats(
    admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    total_users = db.query(func.count(User.id)).scalar() or 0
    total_customers = db.query(func.count(User.id)).filter(User.role == UserRole.CUSTOMER.value).scalar() or 0
    total_sellers = db.query(func.count(SellerProfile.id)).scalar() or 0
    
    pending_sellers = db.query(func.count(SellerProfile.id)).filter(SellerProfile.approval_status == SellerApprovalStatus.PENDING.value).scalar() or 0
    approved_sellers = db.query(func.count(SellerProfile.id)).filter(SellerProfile.approval_status == SellerApprovalStatus.APPROVED.value).scalar() or 0
    rejected_sellers = db.query(func.count(SellerProfile.id)).filter(SellerProfile.approval_status == SellerApprovalStatus.REJECTED.value).scalar() or 0
    
    pending_fssai = db.query(func.count(SellerProfile.id)).filter(
        SellerProfile.fssai_status.in_([FSSAIStatus.SUBMITTED.value, FSSAIStatus.UNDER_REVIEW.value])
    ).scalar() or 0
    verified_fssai = db.query(func.count(SellerProfile.id)).filter(SellerProfile.fssai_status == FSSAIStatus.VERIFIED.value).scalar() or 0
    
    total_products = db.query(func.count(Product.id)).scalar() or 0
    active_products = db.query(func.count(Product.id)).filter(Product.is_active == True).scalar() or 0
    inactive_products = total_products - active_products
    
    reported_listings = db.query(func.count(Report.id)).filter(Report.report_type == ReportType.PRODUCT.value, Report.status == ReportStatus.OPEN.value).scalar() or 0
    pending_complaints = db.query(func.count(Report.id)).filter(Report.status.in_([ReportStatus.OPEN.value, ReportStatus.UNDER_REVIEW.value])).scalar() or 0
    
    pending_reviews = db.query(func.count(Review.id)).filter(Review.moderation_status == ReviewModerationStatus.PENDING.value).scalar() or 0
    
    total_views = db.query(func.sum(Product.views_count)).scalar() or 0
    total_inquiries = db.query(func.sum(Product.orders_inquiry_count)).scalar() or 0

    return AdminOverviewStats(
        total_users=total_users,
        total_customers=total_customers,
        total_sellers=total_sellers,
        pending_seller_applications=pending_sellers,
        approved_sellers=approved_sellers,
        rejected_sellers=rejected_sellers,
        pending_fssai_reviews=pending_fssai,
        verified_fssai_sellers=verified_fssai,
        total_products=total_products,
        active_products=active_products,
        pending_moderation_products=inactive_products,
        reported_listings=reported_listings,
        pending_complaints=pending_complaints,
        reviews_awaiting_moderation=pending_reviews,
        total_product_views=int(total_views),
        total_whatsapp_inquiries=int(total_inquiries)
    )

# -------------------------------------------------------------
# 2. SELLER & APPLICATION MANAGEMENT
# -------------------------------------------------------------
@router.get("/sellers", response_model=List[SellerOut])
def list_admin_sellers(
    approval_status: Optional[str] = None,
    fssai_status: Optional[str] = None,
    include_awaiting_fssai: bool = True,
    state: Optional[str] = None,
    search: Optional[str] = None,
    admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    query = db.query(SellerProfile)
    if not include_awaiting_fssai and not approval_status:
        query = query.filter(SellerProfile.approval_status != SellerApprovalStatus.AWAITING_FSSAI.value)
    if approval_status:
        query = query.filter(SellerProfile.approval_status == approval_status)
    if fssai_status:
        if fssai_status == "PENDING_REVIEW":
            query = query.filter(SellerProfile.fssai_status.in_([FSSAIStatus.SUBMITTED.value, FSSAIStatus.UNDER_REVIEW.value]))
        else:
            query = query.filter(SellerProfile.fssai_status == fssai_status)
    if state:
        query = query.filter(SellerProfile.state.ilike(f"%{state}%"))
    if search:
        query = query.filter(or_(
            SellerProfile.brand_name.ilike(f"%{search}%"),
            SellerProfile.city.ilike(f"%{search}%"),
            SellerProfile.fssai_number.ilike(f"%{search}%")
        ))
    return query.order_by(SellerProfile.created_at.desc()).all()

@router.patch("/sellers/{seller_id}/approval", response_model=SellerOut)
def update_seller_approval(
    seller_id: int,
    data: SellerStatusUpdate,
    admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    seller = db.query(SellerProfile).filter(SellerProfile.id == seller_id).first()
    if not seller:
        raise HTTPException(status_code=404, detail="Seller profile not found")

    old_status = seller.approval_status
    if data.approval_status == SellerApprovalStatus.APPROVED.value and seller.fssai_status != FSSAIStatus.VERIFIED.value:
        raise HTTPException(
            status_code=400,
            detail="Cannot approve storefront until FSSAI verification is VERIFIED. Please verify FSSAI first in the FSSAI Verification tab."
        )
    seller.approval_status = data.approval_status
    if data.is_verified_by_yummora is not None:
        seller.is_verified_by_yummora = data.is_verified_by_yummora
    elif data.approval_status == SellerApprovalStatus.APPROVED.value:
        seller.is_verified_by_yummora = True
        if seller.aadhaar_status == "FORMAT_VERIFIED":
            seller.aadhaar_status = "VERIFIED"
    elif data.approval_status in (SellerApprovalStatus.REJECTED.value, SellerApprovalStatus.SUSPENDED.value):
        seller.is_verified_by_yummora = False

    if data.verification_notes is not None:
        seller.verification_notes = data.verification_notes
    elif data.rejection_reason:
        seller.verification_notes = data.rejection_reason

    db.commit()
    db.refresh(seller)

    log_audit(
        db=db,
        admin=admin,
        action=f"SELLER_{data.approval_status}",
        target_type="SELLER",
        target_id=seller.id,
        target_name=seller.brand_name,
        details=f"Status changed from {old_status} to {data.approval_status}. Notes: {data.verification_notes or 'None'}"
    )

    return seller

@router.patch("/sellers/{seller_id}/fssai", response_model=SellerOut)
def update_seller_fssai_verification(
    seller_id: int,
    data: FSSAIStatusUpdate,
    admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    seller = db.query(SellerProfile).filter(SellerProfile.id == seller_id).first()
    if not seller:
        raise HTTPException(status_code=404, detail="Seller profile not found")

    valid_fssai_statuses = {s.value for s in FSSAIStatus}
    if data.fssai_status not in valid_fssai_statuses:
        raise HTTPException(status_code=400, detail=f"Invalid FSSAI status '{data.fssai_status}'.")

    old_fssai = seller.fssai_status
    old_approval = seller.approval_status
    seller.fssai_status = data.fssai_status
    if data.fssai_number:
        seller.fssai_number = data.fssai_number

    notes = data.verification_notes or data.admin_notes
    if notes:
        seller.verification_notes = notes

    if data.fssai_status == FSSAIStatus.VERIFIED.value:
        seller.fssai_auto_check_summary = (
            f"Admin verified FSSAI licence ({seller.fssai_number or 'N/A'}). "
            f"{notes or 'Manual verification completed.'}"
        )
        if seller.approval_status == SellerApprovalStatus.AWAITING_FSSAI.value:
            seller.approval_status = SellerApprovalStatus.PENDING.value
    elif data.fssai_status == FSSAIStatus.REJECTED.value:
        seller.is_verified_by_yummora = False
        if seller.approval_status == SellerApprovalStatus.AWAITING_FSSAI.value:
            seller.approval_status = SellerApprovalStatus.REJECTED.value

    db.commit()
    db.refresh(seller)

    log_audit(
        db=db,
        admin=admin,
        action=f"FSSAI_{data.fssai_status}",
        target_type="SELLER",
        target_id=seller.id,
        target_name=seller.brand_name,
        details=(
            f"FSSAI verification updated from {old_fssai} to {data.fssai_status} "
            f"(approval: {old_approval} -> {seller.approval_status}). "
            f"Notes: {notes or 'Manual Verification Completed'}"
        )
    )

    return seller

# -------------------------------------------------------------
# 3. PRODUCT MODERATION
# -------------------------------------------------------------
@router.get("/products", response_model=List[ProductOut])
def list_admin_products(
    is_active: Optional[bool] = None,
    is_featured: Optional[bool] = None,
    category_id: Optional[int] = None,
    search: Optional[str] = None,
    admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    query = db.query(Product)
    if is_active is not None:
        query = query.filter(Product.is_active == is_active)
    if is_featured is not None:
        query = query.filter(Product.is_featured == is_featured)
    if category_id:
        query = query.filter(Product.category_id == category_id)
    if search:
        query = query.filter(or_(
            Product.title.ilike(f"%{search}%"),
            Product.cuisine.ilike(f"%{search}%")
        ))
    return query.order_by(Product.created_at.desc()).all()

@router.patch("/products/{product_id}/moderation", response_model=ProductOut)
def update_product_moderation(
    product_id: int,
    data: ProductModerationUpdate,
    admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    product = db.query(Product).filter(Product.id == product_id).first()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")

    product.is_active = data.is_active
    if data.is_featured is not None:
        product.is_featured = data.is_featured

    db.commit()
    db.refresh(product)

    action_name = "PRODUCT_APPROVED" if data.is_active else "PRODUCT_SUSPENDED"
    log_audit(
        db=db,
        admin=admin,
        action=action_name,
        target_type="PRODUCT",
        target_id=product.id,
        target_name=product.title,
        details=f"Product active set to {data.is_active}, featured set to {product.is_featured}. Reason: {data.moderation_notes or 'Editorial Review'}"
    )

    return product

# -------------------------------------------------------------
# 4. REVIEWS MODERATION
# -------------------------------------------------------------
@router.get("/reviews", response_model=List[ReviewOut])
def list_admin_reviews(
    moderation_status: Optional[str] = None,
    admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    query = db.query(Review)
    if moderation_status:
        query = query.filter(Review.moderation_status == moderation_status)
    return query.order_by(Review.created_at.desc()).all()

@router.patch("/reviews/{review_id}/moderation", response_model=ReviewOut)
def moderate_review(
    review_id: int,
    status: str = Query(..., pattern="^(APPROVED|REJECTED|PENDING)$"),
    admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    review = db.query(Review).filter(Review.id == review_id).first()
    if not review:
        raise HTTPException(status_code=404, detail="Review not found")

    review.moderation_status = status
    db.commit()
    db.refresh(review)

    log_audit(
        db=db,
        admin=admin,
        action=f"REVIEW_{status}",
        target_type="REVIEW",
        target_id=review.id,
        details=f"Review marked {status}"
    )

    return review

# -------------------------------------------------------------
# 5. REPORTS & COMPLAINTS
# -------------------------------------------------------------
@router.get("/reports", response_model=List[ReportOut])
def list_reports(
    status: Optional[str] = None,
    report_type: Optional[str] = None,
    admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    query = db.query(Report)
    if status:
        query = query.filter(Report.status == status)
    if report_type:
        query = query.filter(Report.report_type == report_type)
    return query.order_by(Report.created_at.desc()).all()

@router.patch("/reports/{report_id}", response_model=ReportOut)
def update_report(
    report_id: int,
    data: ReportUpdate,
    admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    report = db.query(Report).filter(Report.id == report_id).first()
    if not report:
        raise HTTPException(status_code=404, detail="Report not found")

    report.status = data.status
    if data.admin_notes:
        report.admin_notes = data.admin_notes
    if data.resolution:
        report.resolution = data.resolution
    report.resolved_by = admin.id

    db.commit()
    db.refresh(report)

    log_audit(
        db=db,
        admin=admin,
        action=f"REPORT_{data.status}",
        target_type="REPORT",
        target_id=report.id,
        target_name=report.target_name,
        details=f"Resolution: {data.resolution or 'No resolution notes provided'}"
    )

    return report

# -------------------------------------------------------------
# 6. CATEGORIES MANAGEMENT
# -------------------------------------------------------------
@router.post("/categories", response_model=CategoryOut, status_code=status.HTTP_201_CREATED)
def admin_create_category(
    data: CategoryAdminCreate,
    admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    slug = data.slug or re.sub(r'[\s_]+', '-', re.sub(r'[^\w\s-]', '', data.name.lower().strip())).strip('-')
    existing = db.query(Category).filter(Category.slug == slug).first()
    if existing:
        raise HTTPException(status_code=400, detail="Category slug already exists")

    cat = Category(
        name=data.name.strip(),
        slug=slug,
        description=data.description,
        image_url=data.image_url,
        icon_name=data.icon_name,
        parent_id=data.parent_id
    )
    db.add(cat)
    db.commit()
    db.refresh(cat)

    log_audit(db, admin, "CATEGORY_CREATED", "CATEGORY", cat.id, cat.name)
    return cat

@router.patch("/categories/{category_id}", response_model=CategoryOut)
def admin_update_category(
    category_id: int,
    data: CategoryAdminUpdate,
    admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    cat = db.query(Category).filter(Category.id == category_id).first()
    if not cat:
        raise HTTPException(status_code=404, detail="Category not found")

    for field, val in data.model_dump(exclude_unset=True).items():
        if hasattr(cat, field) and val is not None:
            setattr(cat, field, val)

    db.commit()
    db.refresh(cat)

    log_audit(db, admin, "CATEGORY_UPDATED", "CATEGORY", cat.id, cat.name)
    return cat

@router.delete("/categories/{category_id}", status_code=status.HTTP_204_NO_CONTENT)
def admin_delete_category(
    category_id: int,
    admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    cat = db.query(Category).filter(Category.id == category_id).first()
    if not cat:
        raise HTTPException(status_code=404, detail="Category not found")

    # Safe validation: check if products belong to this category
    product_count = db.query(Product).filter(Product.category_id == category_id).count()
    if product_count > 0:
        raise HTTPException(
            status_code=400, 
            detail=f"Cannot delete category: {product_count} active dishes are listed under it. Reassign products first."
        )

    cat_name = cat.name
    db.delete(cat)
    db.commit()

    log_audit(db, admin, "CATEGORY_DELETED", "CATEGORY", category_id, cat_name)
    return None

# -------------------------------------------------------------
# 7. USER MANAGEMENT
# -------------------------------------------------------------
@router.get("/users", response_model=List[UserOut])
def list_admin_users(
    role: Optional[str] = None,
    search: Optional[str] = None,
    admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    query = db.query(User)
    if role:
        query = query.filter(User.role == role)
    if search:
        query = query.filter(or_(
            User.email.ilike(f"%{search}%"),
            User.full_name.ilike(f"%{search}%")
        ))
    return query.order_by(User.created_at.desc()).all()

@router.patch("/users/{user_id}/status", response_model=UserOut)
def update_user_status(
    user_id: int,
    data: UserStatusUpdate,
    admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    user.is_active = data.is_active
    if data.role:
        user.role = data.role

    db.commit()
    db.refresh(user)

    log_audit(
        db=db,
        admin=admin,
        action="USER_STATUS_UPDATED",
        target_type="USER",
        target_id=user.id,
        target_name=user.email,
        details=f"Active: {user.is_active}, Role: {user.role}"
    )

    return user

# -------------------------------------------------------------
# 8. AUDIT LOGS
# -------------------------------------------------------------
@router.get("/audit-logs", response_model=List[AuditLogOut])
def list_audit_logs(
    limit: int = 50,
    admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    return db.query(AuditLog).order_by(AuditLog.created_at.desc()).limit(limit).all()
