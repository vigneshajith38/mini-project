"""
Production database bootstrap & cleanup utility for Yummora.

Usage:
    python init_db.py --clean      # Removes all dummy sellers, products, reviews, and non-admin users;
                                   # initializes Admin account and core marketplace food categories.
    python init_db.py              # Idempotently ensures tables, Admin account, and categories exist.
"""
import argparse
import os
import shutil
from pathlib import Path

from app.core.database import SessionLocal, engine, Base
from app.core.security import get_password_hash
from app.models.user import User, UserRole
from app.models.seller import SellerProfile
from app.models.category import Category
from app.models.product import Product
from app.models.review import Review
from app.models.wishlist import Wishlist
from app.models.analytics import AnalyticsEvent
from app.models.report import Report
from app.models.audit import AuditLog

DEFAULT_CATEGORIES = [
    {
        "name": "Pickles & Podis",
        "slug": "pickles-podis",
        "description": "Sun-cured traditional regional pickles, stone-ground podis, and spicy thechas crafted from family heirlooms.",
        "image_url": "https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=800&q=80",
        "icon_name": "Jar",
    },
    {
        "name": "Heritage Sweets",
        "slug": "heritage-sweets",
        "description": "Slow-simmered pure desi ghee mithai, regional laddoos, and authentic festive confections with no chemical preservatives.",
        "image_url": "https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=800&q=80",
        "icon_name": "Sparkles",
    },
    {
        "name": "Regional Breads & Crisps",
        "slug": "breads-crisps",
        "description": "Handmade crispy theplas, crunchy Malabar banana chips, rice flour murukku, and artisanal papads.",
        "image_url": "https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=800&q=80",
        "icon_name": "Cookie",
    },
    {
        "name": "Fermented Batters & Mixes",
        "slug": "batters-mixes",
        "description": "Stone-ground idli/dosa batters, millet adai mixes, and instant ragi porridge blends made fresh daily.",
        "image_url": "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=800&q=80",
        "icon_name": "Coffee",
    },
    {
        "name": "Homemade Masalas & Oils",
        "slug": "masalas-oils",
        "description": "Sun-dried roasted garam masala, Chettinad spice blends, and cold-pressed wood-churned coconut & sesame oils.",
        "image_url": "https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=800&q=80",
        "icon_name": "Flame",
    },
    {
        "name": "Festive & Regional Combos",
        "slug": "festive-combos",
        "description": "Curated hampers of home-cooked delicacies for gifting, travel, and family celebrations.",
        "image_url": "https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=800&q=80",
        "icon_name": "Gift",
    },
    {
        "name": "Beverages & Health Mixes",
        "slug": "beverages-health",
        "description": "Traditional spiced filter coffee decoctions, turmeric lattes, dry-fruit malt, and digestive sharbats.",
        "image_url": "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=800&q=80",
        "icon_name": "CupSoda",
    },
    {
        "name": "Ready-to-Cook Meals",
        "slug": "ready-to-cook",
        "description": "Slow-cooked regional gravies, biriyani masalas, and wholesome tiffin favourites.",
        "image_url": "https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=800&q=80",
        "icon_name": "Utensils",
    },
]


def init_production_db(clean_dummy: bool = False):
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        if clean_dummy:
            db.query(AnalyticsEvent).delete()
            db.query(Wishlist).delete()
            db.query(Review).delete()
            db.query(Report).delete()
            db.query(AuditLog).delete()
            db.query(Product).delete()
            db.query(Category).delete()
            db.query(SellerProfile).delete()
            db.query(User).filter(User.role != UserRole.ADMIN.value).delete()
            db.commit()

            # Clean uploaded test artifacts if any
            uploads_root = Path(__file__).resolve().parent / "uploads"
            for sub in ("products", "logos", "kyc"):
                sub_dir = uploads_root / sub
                if sub_dir.exists():
                    for item in sub_dir.iterdir():
                        if item.is_file():
                            item.unlink()

        # Ensure Admin user exists
        admin_email = os.getenv("ADMIN_EMAIL", "admin@yummora.in").lower().strip()
        admin_password = os.getenv("ADMIN_PASSWORD", "AdminYummora@2026")
        admin = db.query(User).filter(User.role == UserRole.ADMIN.value).first()
        if not admin:
            admin = User(
                email=admin_email,
                full_name="Yummora Operations",
                phone="919900000001",
                hashed_password=get_password_hash(admin_password),
                role=UserRole.ADMIN.value,
                is_active=True,
            )
            db.add(admin)
            db.commit()

        # Ensure food categories exist
        for cat_data in DEFAULT_CATEGORIES:
            existing_cat = db.query(Category).filter(Category.slug == cat_data["slug"]).first()
            if not existing_cat:
                db.add(Category(**cat_data))
        db.commit()

        sellers_count = db.query(SellerProfile).count()
        products_count = db.query(Product).count()
        categories_count = db.query(Category).count()
        print(
            f"Database ready: sellers={sellers_count}, products={products_count}, "
            f"categories={categories_count}, admin={admin.email}"
        )
    finally:
        db.close()


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Initialize or clean Yummora production database.")
    parser.add_argument("--clean", action="store_true", help="Remove all dummy sellers, products, and non-admin users.")
    args = parser.parse_args()
    init_production_db(clean_dummy=args.clean)
