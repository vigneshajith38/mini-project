import re
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import func
from app.core.database import get_db
from app.core.security import get_current_admin
from app.models.category import Category
from app.models.product import Product
from app.models.seller import SellerProfile
from app.models.user import User
from app.schemas.category import CategoryOut, CategoryCreate

router = APIRouter(prefix="/categories", tags=["Categories"])

def slugify(text: str) -> str:
    text = text.lower().strip()
    text = re.sub(r'[^\w\s-]', '', text)
    text = re.sub(r'[\s_-]+', '-', text)
    return text.strip('-')

@router.get("", response_model=List[CategoryOut])
def get_categories(db: Session = Depends(get_db)):
    categories = db.query(Category).all()
    result = []
    for cat in categories:
        count = (
            db.query(func.count(Product.id))
            .join(SellerProfile, Product.seller_id == SellerProfile.id)
            .filter(
                Product.category_id == cat.id,
                Product.is_active == True,
                SellerProfile.approval_status == "APPROVED",
            )
            .scalar()
        )
        out = CategoryOut.model_validate(cat)
        out.product_count = count or 0
        result.append(out)
    return result

@router.get("/{slug}", response_model=CategoryOut)
def get_category_by_slug(slug: str, db: Session = Depends(get_db)):
    cat = db.query(Category).filter(Category.slug == slug).first()
    if not cat:
        raise HTTPException(status_code=404, detail="Category not found")
    count = (
        db.query(func.count(Product.id))
        .join(SellerProfile, Product.seller_id == SellerProfile.id)
        .filter(
            Product.category_id == cat.id,
            Product.is_active == True,
            SellerProfile.approval_status == "APPROVED",
        )
        .scalar()
    )
    out = CategoryOut.model_validate(cat)
    out.product_count = count or 0
    return out

@router.post("", response_model=CategoryOut, status_code=status.HTTP_201_CREATED)
def create_category(
    category_in: CategoryCreate,
    admin_user: User = Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    existing = db.query(Category).filter(Category.slug == category_in.slug).first()
    if existing:
        raise HTTPException(status_code=400, detail="Category with this slug already exists")

    cat = Category(**category_in.model_dump())
    db.add(cat)
    db.commit()
    db.refresh(cat)
    out = CategoryOut.model_validate(cat)
    out.product_count = 0
    return out
