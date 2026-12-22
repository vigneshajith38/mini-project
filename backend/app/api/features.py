import random
import string
from typing import List, Optional, Dict, Any
from fastapi import APIRouter, Depends, HTTPException, Query, status
from pydantic import BaseModel
from sqlalchemy.orm import Session
from sqlalchemy import or_
from app.core.database import get_db
from app.models.product import Product
from app.models.seller import SellerProfile
from app.models.unique_features import BatchDropAlert, GroupOrder, GroupOrderItem, ContactMessage
from app.schemas.product import ProductOut

router = APIRouter(prefix="/features", tags=["Unique Features"])


class BatchNotifyRequest(BaseModel):
    customer_name: Optional[str] = None
    email: Optional[str] = None
    whatsapp: Optional[str] = None


class GroupOrderCreateRequest(BaseModel):
    seller_id: int
    organizer_name: str
    delivery_city: str
    delivery_locality: Optional[str] = None
    notes: Optional[str] = None
    initial_product_id: Optional[int] = None
    initial_quantity: int = 1
    initial_customization: Optional[str] = None


class GroupOrderItemCreate(BaseModel):
    product_id: int
    participant_name: str
    quantity: int = 1
    customization_note: Optional[str] = None


class ContactMessageCreate(BaseModel):
    name: str
    email: str
    phone: Optional[str] = None
    topic: Optional[str] = "General Support"
    message: str


# -------------------------------------------------------------
# 1. LIVE BATCH DROPS & NOTIFY ME
# -------------------------------------------------------------
@router.get("/batch-drops", response_model=List[ProductOut])
def list_upcoming_batch_drops(limit: int = 12, db: Session = Depends(get_db)):
    """Returns approved products with active Batch Drop schedules or slot caps."""
    return (
        db.query(Product)
        .join(SellerProfile)
        .filter(
            Product.is_active == True,
            SellerProfile.approval_status == "APPROVED",
            or_(
                Product.batch_ready_date.isnot(None),
                Product.batch_slots_total.isnot(None),
            ),
        )
        .order_by(Product.created_at.desc())
        .limit(limit)
        .all()
    )


@router.post("/batch-notify/{slug}")
def subscribe_batch_notify(slug: str, payload: BatchNotifyRequest, db: Session = Depends(get_db)):
    product = (
        db.query(Product)
        .join(SellerProfile)
        .filter(
            Product.slug == slug,
            Product.is_active == True,
            SellerProfile.approval_status == "APPROVED",
        )
        .first()
    )
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    if not (payload.email or payload.whatsapp):
        raise HTTPException(status_code=400, detail="Please enter a WhatsApp number or email address.")

    alert = BatchDropAlert(
        product_id=product.id,
        customer_name=payload.customer_name.strip() if payload.customer_name else "Food Lover",
        email=payload.email.strip() if payload.email else None,
        whatsapp=payload.whatsapp.strip() if payload.whatsapp else None,
    )
    db.add(alert)
    db.commit()

    waiting_count = db.query(BatchDropAlert).filter(BatchDropAlert.product_id == product.id).count()
    return {
        "ok": True,
        "message": f"You are registered! We will notify you before the next batch of {product.title} opens.",
        "waiting_count": waiting_count,
    }


# -------------------------------------------------------------
# 2. TASTE OF HOME RELOCATION MATCHER
# -------------------------------------------------------------
STATE_CUISINE_KEYWORDS = {
    "Kerala": ["kerala", "malabar", "syrian", "travancore", "palakkad"],
    "Tamil Nadu": ["tamil", "chettinad", "madurai", "kongu", "iyengar"],
    "Maharashtra": ["maharashtrian", "kolhapuri", "maratha", "malvani", "pune"],
    "Gujarat": ["gujarati", "surati", "kathiyawadi", "kutch"],
    "Punjab": ["punjabi", "amritsari", "majha"],
    "West Bengal": ["bengali", "bangla", "kolkata"],
    "Karnataka": ["karnataka", "malenadu", "udupi", "mangalorean", "coorg"],
    "Rajasthan": ["rajasthani", "marwari", "jaipur"],
    "Andhra Pradesh": ["andhra", "guntur", "rayalaseema"],
    "Telangana": ["telangana", "hyderabadi"],
    "Bihar": ["bihari", "mithila", "litti"],
    "Assam": ["assamese", "assam"],
}


@router.get("/taste-of-home")
def taste_of_home_matcher(
    origin_state: str = Query(..., min_length=2),
    current_city: Optional[str] = None,
    db: Session = Depends(get_db),
) -> Dict[str, Any]:
    """
    Matches relocated users with:
      1. Local home chefs in `current_city` cooking authentic `origin_state` specialties.
      2. Native kitchens inside `origin_state` that ship Pan-India.
    """
    keywords = STATE_CUISINE_KEYWORDS.get(origin_state, [origin_state.lower()])
    cuisine_clauses = [Product.cuisine.ilike(f"%{kw}%") for kw in keywords] + [
        SellerProfile.native_cuisine_origin.ilike(f"%{origin_state}%"),
        SellerProfile.state.ilike(f"%{origin_state}%"),
    ]

    local_matches: List[Product] = []
    if current_city and current_city.strip():
        city_q = current_city.strip()
        local_matches = (
            db.query(Product)
            .join(SellerProfile)
            .filter(
                Product.is_active == True,
                SellerProfile.approval_status == "APPROVED",
                or_(
                    SellerProfile.city.ilike(f"%{city_q}%"),
                    SellerProfile.district.ilike(f"%{city_q}%"),
                ),
                or_(*cuisine_clauses),
            )
            .limit(20)
            .all()
        )

    local_ids = {p.id for p in local_matches}

    native_ships = (
        db.query(Product)
        .join(SellerProfile)
        .filter(
            Product.is_active == True,
            SellerProfile.approval_status == "APPROVED",
            SellerProfile.state.ilike(f"%{origin_state}%"),
            Product.ships_pan_india == True,
        )
        .limit(20)
        .all()
    )
    native_ships = [p for p in native_ships if p.id not in local_ids]

    return {
        "origin_state": origin_state,
        "current_city": current_city,
        "local_community_matches": [ProductOut.model_validate(p) for p in local_matches],
        "ships_from_home_state": [ProductOut.model_validate(p) for p in native_ships],
    }


# -------------------------------------------------------------
# 3. REGIONAL FESTIVAL PRE-ORDER COLLECTIONS
# -------------------------------------------------------------
@router.get("/festivals", response_model=List[ProductOut])
def list_festival_products(
    festival: Optional[str] = None,
    limit: int = 24,
    db: Session = Depends(get_db),
):
    query = (
        db.query(Product)
        .join(SellerProfile)
        .filter(
            Product.is_active == True,
            SellerProfile.approval_status == "APPROVED",
            Product.festival_tag.isnot(None),
            Product.festival_tag != "",
        )
    )
    if festival:
        query = query.filter(Product.festival_tag.ilike(f"%{festival}%"))
    return query.order_by(Product.created_at.desc()).limit(limit).all()


# -------------------------------------------------------------
# 4. APARTMENT / HOSTEL GROUP ORDERS (SPLIT SHIPPING)
# -------------------------------------------------------------
def _generate_share_code(db: Session) -> str:
    for _ in range(10):
        suffix = "".join(random.choices(string.ascii_uppercase + string.digits, k=5))
        code = f"YUM-{suffix}"
        if not db.query(GroupOrder).filter(GroupOrder.share_code == code).first():
            return code
    return f"YUM-{random.randint(10000, 99999)}"


def _serialize_group_order(go: GroupOrder) -> Dict[str, Any]:
    items_out = []
    subtotal = 0.0
    total_qty = 0
    for item in go.items:
        line_total = round(item.unit_price * item.quantity, 2)
        subtotal += line_total
        total_qty += item.quantity
        items_out.append({
            "id": item.id,
            "product_id": item.product_id,
            "product_title": item.product.title if item.product else f"Item #{item.product_id}",
            "product_slug": item.product.slug if item.product else "",
            "product_unit": item.product.unit if item.product else "",
            "product_image": item.product.images.split(",")[0].strip() if (item.product and item.product.images) else "",
            "participant_name": item.participant_name,
            "quantity": item.quantity,
            "customization_note": item.customization_note,
            "unit_price": item.unit_price,
            "line_total": line_total,
        })

    return {
        "id": go.id,
        "share_code": go.share_code,
        "seller": {
            "id": go.seller.id,
            "brand_name": go.seller.brand_name,
            "slug": go.seller.slug,
            "whatsapp_number": go.seller.whatsapp_number,
            "city": go.seller.city,
            "state": go.seller.state,
        } if go.seller else None,
        "organizer_name": go.organizer_name,
        "delivery_city": go.delivery_city,
        "delivery_locality": go.delivery_locality,
        "notes": go.notes,
        "status": go.status,
        "total_items": total_qty,
        "subtotal": round(subtotal, 2),
        "items": items_out,
        "created_at": go.created_at,
    }


@router.post("/group-orders", status_code=status.HTTP_201_CREATED)
def create_group_order(payload: GroupOrderCreateRequest, db: Session = Depends(get_db)):
    seller = (
        db.query(SellerProfile)
        .filter(SellerProfile.id == payload.seller_id, SellerProfile.approval_status == "APPROVED")
        .first()
    )
    if not seller:
        raise HTTPException(status_code=404, detail="Approved seller kitchen not found")

    code = _generate_share_code(db)
    go = GroupOrder(
        share_code=code,
        seller_id=seller.id,
        organizer_name=payload.organizer_name.strip(),
        delivery_city=payload.delivery_city.strip(),
        delivery_locality=payload.delivery_locality.strip() if payload.delivery_locality else None,
        notes=payload.notes.strip() if payload.notes else None,
        status="OPEN",
    )
    db.add(go)
    db.commit()
    db.refresh(go)

    if payload.initial_product_id:
        prod = (
            db.query(Product)
            .filter(
                Product.id == payload.initial_product_id,
                Product.seller_id == seller.id,
                Product.is_active == True,
            )
            .first()
        )
        if prod:
            db.add(
                GroupOrderItem(
                    group_order_id=go.id,
                    product_id=prod.id,
                    participant_name=payload.organizer_name.strip(),
                    quantity=max(1, payload.initial_quantity),
                    customization_note=payload.initial_customization,
                    unit_price=prod.discount_price or prod.price,
                )
            )
            db.commit()
            db.refresh(go)

    return _serialize_group_order(go)


@router.get("/group-orders/{share_code}")
def get_group_order(share_code: str, db: Session = Depends(get_db)):
    go = db.query(GroupOrder).filter(GroupOrder.share_code == share_code.upper().strip()).first()
    if not go:
        raise HTTPException(status_code=404, detail="Group order pool not found")
    return _serialize_group_order(go)


@router.post("/group-orders/{share_code}/items", status_code=status.HTTP_201_CREATED)
def add_item_to_group_order(
    share_code: str,
    payload: GroupOrderItemCreate,
    db: Session = Depends(get_db),
):
    go = db.query(GroupOrder).filter(GroupOrder.share_code == share_code.upper().strip()).first()
    if not go:
        raise HTTPException(status_code=404, detail="Group order pool not found")

    prod = (
        db.query(Product)
        .filter(
            Product.id == payload.product_id,
            Product.seller_id == go.seller_id,
            Product.is_active == True,
        )
        .first()
    )
    if not prod:
        raise HTTPException(status_code=400, detail="Product does not belong to this kitchen's active menu")

    item = GroupOrderItem(
        group_order_id=go.id,
        product_id=prod.id,
        participant_name=payload.participant_name.strip(),
        quantity=max(1, payload.quantity),
        customization_note=payload.customization_note.strip() if payload.customization_note else None,
        unit_price=prod.discount_price or prod.price,
    )
    db.add(item)
    db.commit()
    db.refresh(go)
    return _serialize_group_order(go)


@router.delete("/group-orders/{share_code}/items/{item_id}")
def remove_item_from_group_order(share_code: str, item_id: int, db: Session = Depends(get_db)):
    go = db.query(GroupOrder).filter(GroupOrder.share_code == share_code.upper().strip()).first()
    if not go:
        raise HTTPException(status_code=404, detail="Group order pool not found")
    item = (
        db.query(GroupOrderItem)
        .filter(GroupOrderItem.id == item_id, GroupOrderItem.group_order_id == go.id)
        .first()
    )
    if not item:
        raise HTTPException(status_code=404, detail="Item not found")
    db.delete(item)
    db.commit()
    db.refresh(go)
    return _serialize_group_order(go)


# -------------------------------------------------------------
# 5. CONTACT US INQUIRIES
# -------------------------------------------------------------
@router.post("/contact", status_code=status.HTTP_201_CREATED)
def submit_contact_message(payload: ContactMessageCreate, db: Session = Depends(get_db)):
    if not payload.name.strip() or not payload.email.strip() or not payload.message.strip():
        raise HTTPException(status_code=400, detail="Please fill in your name, email, and message.")

    ref_code = "YUM-CNT-" + "".join(random.choices(string.ascii_uppercase + string.digits, k=5))
    entry = ContactMessage(
        reference_code=ref_code,
        name=payload.name.strip(),
        email=payload.email.strip(),
        phone=payload.phone.strip() if payload.phone else None,
        topic=(payload.topic or "General Support").strip(),
        message=payload.message.strip(),
    )
    db.add(entry)
    db.commit()
    return {
        "ok": True,
        "reference_code": ref_code,
        "message": f"Thank you {entry.name}! Your inquiry ({ref_code}) has been received. Call or WhatsApp us anytime on +91 9113584170.",
    }
