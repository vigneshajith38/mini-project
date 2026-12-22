import re
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from sqlalchemy import or_
from app.core.database import get_db
from app.core.security import get_current_user, get_current_seller, get_optional_current_user
from app.models.product import Product
from app.models.seller import SellerProfile
from app.models.category import Category
from app.models.user import User
from app.schemas.product import ProductOut, ProductDetailOut, ProductCreate, ProductUpdate

router = APIRouter(prefix="/products", tags=["Products"])

def slugify(text: str) -> str:
    text = text.lower().strip()
    text = re.sub(r'[^\w\s-]', '', text)
    text = re.sub(r'[\s_-]+', '-', text)
    return text.strip('-')

@router.get("", response_model=List[ProductOut])
def list_products(
    category_slug: Optional[str] = None,
    state: Optional[str] = None,
    city: Optional[str] = None,
    dietary: Optional[str] = None,
    cuisine: Optional[str] = None,
    availability: Optional[str] = None,
    ships_pan_india: Optional[bool] = None,
    min_price: Optional[float] = None,
    max_price: Optional[float] = None,
    featured: Optional[bool] = None,
    clean_badge: Optional[str] = None,
    festival_tag: Optional[str] = None,
    has_batch_drop: Optional[bool] = None,
    search: Optional[str] = None,
    sort_by: Optional[str] = "featured", # "featured", "price_asc", "price_desc", "rating"
    limit: int = 50,
    offset: int = 0,
    db: Session = Depends(get_db)
):
    query = db.query(Product).join(SellerProfile).filter(
        Product.is_active == True,
        SellerProfile.approval_status == "APPROVED"
    )
    
    if category_slug:
        query = query.join(Category).filter(Category.slug == category_slug)
        
    if state:
        query = query.filter(SellerProfile.state.ilike(f"%{state}%"))
        
    if city:
        query = query.filter(or_(
            SellerProfile.city.ilike(f"%{city}%"),
            SellerProfile.district.ilike(f"%{city}%")
        ))
        
    if dietary:
        query = query.filter(Product.dietary_type == dietary.upper())
        
    if cuisine:
        query = query.filter(Product.cuisine.ilike(f"%{cuisine}%"))
        
    if availability:
        query = query.filter(Product.availability_status == availability.upper())
        
    if ships_pan_india is not None:
        query = query.filter(Product.ships_pan_india == ships_pan_india)
        
    if min_price is not None:
        query = query.filter(Product.price >= min_price)
        
    if max_price is not None:
        query = query.filter(Product.price <= max_price)
        
    if featured is not None:
        query = query.filter(Product.is_featured == featured)

    if clean_badge:
        query = query.filter(Product.clean_badges.ilike(f"%{clean_badge}%"))

    if festival_tag:
        query = query.filter(Product.festival_tag.ilike(f"%{festival_tag}%"))

    if has_batch_drop:
        query = query.filter(or_(Product.batch_ready_date.isnot(None), Product.batch_slots_total.isnot(None)))
        
    if search:
        search_filter = or_(
            Product.title.ilike(f"%{search}%"),
            Product.description.ilike(f"%{search}%"),
            Product.cuisine.ilike(f"%{search}%"),
            Product.ingredients.ilike(f"%{search}%"),
            SellerProfile.brand_name.ilike(f"%{search}%")
        )
        query = query.filter(search_filter)
        
    if sort_by == "price_asc":
        query = query.order_by(Product.price.asc())
    elif sort_by == "price_desc":
        query = query.order_by(Product.price.desc())
    elif sort_by == "rating":
        query = query.order_by(Product.rating.desc())
    else:
        query = query.order_by(Product.is_featured.desc(), Product.rating.desc(), Product.id.asc())
        
    return query.offset(offset).limit(limit).all()

@router.get("/{slug}", response_model=ProductDetailOut)
def get_product_by_slug(
    slug: str,
    current_user: Optional[User] = Depends(get_optional_current_user),
    db: Session = Depends(get_db)
):
    product = db.query(Product).filter(Product.slug == slug, Product.is_active == True).first()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    if product.seller and product.seller.approval_status != "APPROVED":
        is_owner = current_user and current_user.id == product.seller.user_id
        is_admin = current_user and current_user.role == "admin"
        if not (is_owner or is_admin):
            raise HTTPException(status_code=404, detail="Product not found")
        
    product.views_count += 1
    db.commit()
    return product

@router.post("", response_model=ProductOut, status_code=status.HTTP_201_CREATED)
def create_product(
    product_in: ProductCreate,
    current_user: User = Depends(get_current_seller),
    db: Session = Depends(get_db)
):
    seller = current_user.seller_profile
    if not seller and current_user.role != "admin":
        raise HTTPException(status_code=400, detail="You do not have an active seller profile")

    seller_id = product_in.seller_id if (current_user.role == "admin" and product_in.seller_id) else seller.id

    base_slug = slugify(product_in.title)
    slug = base_slug
    counter = 1
    while db.query(Product).filter(Product.slug == slug).first():
        slug = f"{base_slug}-{counter}"
        counter += 1

    prod_data = product_in.model_dump()
    prod_data.pop("name", None)
    prod_data["slug"] = slug
    prod_data["seller_id"] = seller_id

    product = Product(**prod_data)
    db.add(product)
    db.commit()
    db.refresh(product)
    return product

@router.patch("/{slug}", response_model=ProductOut)
def update_product(
    slug: str,
    product_in: ProductUpdate,
    current_user: User = Depends(get_current_seller),
    db: Session = Depends(get_db)
):
    product = db.query(Product).filter(Product.slug == slug).first()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")

    if current_user.role != "admin" and product.seller_id != current_user.seller_profile.id:
        raise HTTPException(status_code=403, detail="Cannot edit another seller's product")

    update_dict = product_in.model_dump(exclude_unset=True)
    update_dict.pop("name", None)
    for field, val in update_dict.items():
        if hasattr(product, field):
            setattr(product, field, val)

    db.commit()
    db.refresh(product)
    return product

@router.delete("/{slug}", status_code=status.HTTP_204_NO_CONTENT)
def delete_product(
    slug: str,
    current_user: User = Depends(get_current_seller),
    db: Session = Depends(get_db)
):
    product = db.query(Product).filter(Product.slug == slug).first()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")

    if current_user.role != "admin" and product.seller_id != current_user.seller_profile.id:
        raise HTTPException(status_code=403, detail="Cannot delete another seller's product")

    product.is_active = False
    db.commit()
    return None

@router.post("/{slug}/inquiry")
def record_inquiry(slug: str, db: Session = Depends(get_db)):
    product = db.query(Product).filter(Product.slug == slug).first()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    product.orders_inquiry_count += 1
    if product.seller:
        product.seller.inquiries_count += 1
    db.commit()
    return {"status": "success", "inquiries": product.orders_inquiry_count}
