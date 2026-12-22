from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import func
from app.core.database import get_db
from app.core.security import get_current_user, get_optional_current_user, get_current_admin
from app.models.review import Review, ReviewModerationStatus
from app.models.product import Product
from app.models.seller import SellerProfile
from app.models.user import User
from app.schemas.review import ReviewOut, ReviewCreate, ReviewModerationUpdate

router = APIRouter(prefix="/reviews", tags=["Reviews"])

@router.get("", response_model=List[ReviewOut])
def list_reviews(
    product_id: Optional[int] = None,
    seller_id: Optional[int] = None,
    limit: int = 50,
    db: Session = Depends(get_db)
):
    query = db.query(Review).filter(Review.moderation_status == ReviewModerationStatus.APPROVED.value)
    if product_id:
        query = query.filter(Review.product_id == product_id)
    if seller_id:
        query = query.filter(Review.seller_id == seller_id)
    return query.order_by(Review.created_at.desc()).limit(limit).all()

@router.post("", response_model=ReviewOut, status_code=status.HTTP_201_CREATED)
def create_review(
    review_in: ReviewCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    product = db.query(Product).filter(Product.id == review_in.product_id).first()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")

    user_name = review_in.user_name or current_user.full_name
    user_city = review_in.user_city or "India"

    review = Review(
        user_id=current_user.id,
        product_id=product.id,
        seller_id=product.seller_id,
        user_name=user_name,
        user_city=user_city,
        rating=max(1.0, min(5.0, review_in.rating)),
        comment=review_in.comment.strip(),
        is_verified_purchase=False,
        moderation_status=ReviewModerationStatus.PENDING.value
    )
    db.add(review)
    db.commit()

    # Update product rating and review count
    stats = db.query(
        func.avg(Review.rating),
        func.count(Review.id)
    ).filter(
        Review.product_id == product.id,
        Review.moderation_status == ReviewModerationStatus.APPROVED.value
    ).first()

    if stats and stats[0] is not None:
        product.rating = round(float(stats[0]), 2)
        product.review_count = int(stats[1])
        db.commit()

    db.refresh(review)
    return review

@router.patch("/{review_id}/moderation", response_model=ReviewOut)
def moderate_review(
    review_id: int,
    moderation_in: ReviewModerationUpdate,
    admin_user: User = Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    review = db.query(Review).filter(Review.id == review_id).first()
    if not review:
        raise HTTPException(status_code=404, detail="Review not found")

    review.moderation_status = moderation_in.moderation_status
    db.commit()
    db.refresh(review)
    return review
