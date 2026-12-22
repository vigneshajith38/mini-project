import os
from sqlalchemy.orm import Session
from app.core.database import SessionLocal, engine, Base
from app.core.security import get_password_hash
from app.models.user import User, UserRole
from app.models.seller import SellerProfile, FSSAIStatus, SellerApprovalStatus
from app.models.category import Category
from app.models.product import Product, DietaryType, AvailabilityStatus
from app.models.review import Review, ReviewModerationStatus
from app.models.wishlist import Wishlist
from app.models.analytics import AnalyticsEvent, AnalyticsEventType

def seed_database():
    Base.metadata.create_all(bind=engine)
    db: Session = SessionLocal()

    # Clear existing tables in reverse dependency order
    db.query(AnalyticsEvent).delete()
    db.query(Wishlist).delete()
    db.query(Review).delete()
    db.query(Product).delete()
    db.query(Category).delete()
    db.query(SellerProfile).delete()
    db.query(User).delete()
    db.commit()

    print("🌱 Seeding Users (Admin, Sellers, and Customers)...")
    # 1. Admin User
    admin = User(
        email="admin@yummora.in",
        full_name="Yummora Operations",
        phone="919900000001",
        hashed_password=get_password_hash("AdminYummora@2026"),
        role=UserRole.ADMIN.value,
        is_active=True
    )
    db.add(admin)

    # 2. Customer User
    customer = User(
        email="customer@example.com",
        full_name="Priya Sharma",
        phone="919876543210",
        hashed_password=get_password_hash("CustomerPass@123"),
        role=UserRole.CUSTOMER.value,
        is_active=True
    )
    db.add(customer)

    # 3. Seller Users
    seller_users = []
    user_data = [
        ("ammini@keralatreats.in", "Ammini Mathew", "919847123456"),
        ("meenakshi@ammalpodi.in", "Meenakshi Sundaram", "919443212345"),
        ("sunita@kolhapurfood.in", "Sunita Patil", "919822334455"),
        ("hitesh@bapujisnacks.in", "Hiteshbhai Shah", "919879112233"),
        ("harpreet@amritsariwadi.in", "Harpreet Kaur", "919814556677"),
        ("ananya@shonarbangla.in", "Ananya Mukherjee", "919830889900"),
        ("manju@marwarrasoi.in", "Manju Devi Rathore", "919414223344"),
        ("ramesh@malenaduspice.in", "Ramesh Gowda", "919448112244"),
    ]

    for email, name, phone in user_data:
        u = User(
            email=email,
            full_name=name,
            phone=phone,
            hashed_password=get_password_hash("SellerSecret@123"),
            role=UserRole.SELLER.value,
            is_active=True
        )
        db.add(u)
        seller_users.append(u)
    db.commit()

    print("🌱 Seeding Categories...")
    categories_data = [
        {
            "name": "Pickles & Podis",
            "slug": "pickles-podis",
            "description": "Sun-cured traditional regional pickles, stone-ground podis, and spicy thechas crafted from family heirlooms.",
            "image_url": "https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=800&q=80",
            "icon_name": "Jar"
        },
        {
            "name": "Heritage Sweets",
            "slug": "heritage-sweets",
            "description": "Slow-simmered pure desi ghee mithai, regional laddoos, and authentic festive confections with no chemical preservatives.",
            "image_url": "https://images.unsplash.com/photo-1599488615731-7e5c2823ff28?auto=format&fit=crop&w=800&q=80",
            "icon_name": "Sparkles"
        },
        {
            "name": "Regional Breads & Crisps",
            "slug": "breads-crisps",
            "description": "Handmade crispy theplas, crunchy Malabar banana chips, rice flour murukku, and artisanal papads.",
            "image_url": "https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=800&q=80",
            "icon_name": "Cookie"
        },
        {
            "name": "Fermented Batters & Mixes",
            "slug": "batters-mixes",
            "description": "Naturally fermented stone-ground idli/dosa batters, neer dosa mixes, and fresh breakfast staples.",
            "image_url": "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=800&q=80",
            "icon_name": "Flame"
        },
        {
            "name": "Artisanal Masalas",
            "slug": "artisanal-masalas",
            "description": "Small-batch slow-roasted spices, hand-pounded regional blends, and authentic single-origin condiments.",
            "image_url": "https://images.unsplash.com/photo-1596040033282-3d75607db713?auto=format&fit=crop&w=800&q=80",
            "icon_name": "UtensilsCrossed"
        },
        {
            "name": "Healthy & Millet Bakes",
            "slug": "healthy-millet",
            "description": "Wholesome ragi, jowar, and bajra treats sweetened with organic palm jaggery, date paste, and cold-pressed oils.",
            "image_url": "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=800&q=80",
            "icon_name": "HeartPulse"
        }
    ]

    cat_map = {}
    for c_info in categories_data:
        c = Category(**c_info)
        db.add(c)
        cat_map[c.slug] = c
    db.commit()

    print("🌱 Seeding Sellers (with transparent demo identification)...")
    # Demo disclaimer notes clearly added to prevent false government verification claims
    sellers_data = [
        {
            "user_id": seller_users[0].id,
            "brand_name": "Ammini's Malabar Kitchen",
            "slug": "amminis-malabar-kitchen",
            "tagline": "Grandmother's Authentic Syrian-Christian & Malabar Delicacies",
            "bio": "[Demo Artisan] For over 35 years, Ammini Amma has been slow-cooking batches of coconut-oil banana chips, fiery kannimanga pickles, and roasted Malabar spice mixes from her home orchard in Kottayam.",
            "story": "Every batch is made using heirloom clay chulhas and cold-pressed pure Kerala coconut oil.",
            "profile_image": "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=400&q=80",
            "banner_image": "https://images.unsplash.com/photo-1516714435131-44d6b64dc6a2?auto=format&fit=crop&w=1200&q=80",
            "whatsapp_number": "919847123456",
            "fssai_number": "11322004000123",
            "fssai_status": FSSAIStatus.SUBMITTED.value,
            "approval_status": SellerApprovalStatus.APPROVED.value,
            "is_verified_by_yummora": True,
            "verification_notes": "Demonstration seller profile. Kitchen hygiene verified by Yummora safety ops. FSSAI registration submitted by artisan; pending live regulatory portal lookup.",
            "state": "Kerala",
            "district": "Kottayam",
            "city": "Kottayam",
            "locality": "Kanjikuzhy",
            "pincode": "686004",
            "ships_pan_india": True,
            "local_pickup_available": True,
            "city_delivery_available": True,
            "service_radius_km": 20,
            "rating": 4.96,
            "review_count": 84,
            "views_count": 1420,
            "inquiries_count": 310
        },
        {
            "user_id": seller_users[1].id,
            "brand_name": "Meenakshi Ammal Podis",
            "slug": "meenakshi-ammal-podis",
            "tagline": "Hand-Pounded Stone-Ground Spices from Temple City",
            "bio": "[Demo Artisan] Direct from the heart of Madurai, crafted with Guntur byadgi chilies, hand-roasted lentils, and cold-pressed sesame gingelly oil.",
            "story": "Our recipes have been preserved across four generations since 1948 without a single synthetic dye or flavoring agent.",
            "profile_image": "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=400&q=80",
            "banner_image": "https://images.unsplash.com/photo-1505253758473-96b3f55f661f?auto=format&fit=crop&w=1200&q=80",
            "whatsapp_number": "919443212345",
            "fssai_number": "12421008000456",
            "fssai_status": FSSAIStatus.SUBMITTED.value,
            "approval_status": SellerApprovalStatus.APPROVED.value,
            "is_verified_by_yummora": True,
            "verification_notes": "Demonstration seller profile. Kitchen inspected for platform demonstration.",
            "state": "Tamil Nadu",
            "district": "Madurai",
            "city": "Madurai",
            "locality": "West Masi Street",
            "pincode": "625001",
            "ships_pan_india": True,
            "local_pickup_available": True,
            "city_delivery_available": True,
            "service_radius_km": 15,
            "rating": 4.92,
            "review_count": 62,
            "views_count": 980,
            "inquiries_count": 215
        },
        {
            "user_id": seller_users[2].id,
            "brand_name": "Kolhapuri Swaad Rasoi",
            "slug": "kolhapuri-swaad-rasoi",
            "tagline": "Fiery Thechas, Puran Poli & Authentic Maratha Heritage",
            "bio": "[Demo Artisan] Sunita Tai brings the fiery authenticity of Kolhapur's spicy culinary secrets right to your dining table.",
            "story": "We use locally harvested Lavangi chilies and cold-pressed peanut oil with pure Gir cow ghee for our puran polis.",
            "profile_image": "https://images.unsplash.com/photo-1567532939604-b6b5b0db2604?auto=format&fit=crop&w=400&q=80",
            "banner_image": "https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?auto=format&fit=crop&w=1200&q=80",
            "whatsapp_number": "919822334455",
            "fssai_number": "21523019000890",
            "fssai_status": FSSAIStatus.SUBMITTED.value,
            "approval_status": SellerApprovalStatus.APPROVED.value,
            "is_verified_by_yummora": True,
            "verification_notes": "Demonstration profile. Self-declared FSSAI number pending manual review.",
            "state": "Maharashtra",
            "district": "Kolhapur",
            "city": "Kolhapur",
            "locality": "Rajarampuri",
            "pincode": "416008",
            "ships_pan_india": True,
            "local_pickup_available": True,
            "city_delivery_available": True,
            "service_radius_km": 15,
            "rating": 4.88,
            "review_count": 47,
            "views_count": 750,
            "inquiries_count": 180
        },
        {
            "user_id": seller_users[3].id,
            "brand_name": "Bapuji's Gujarati Gruh Udyog",
            "slug": "bapujis-gujarati-gruh-udyog",
            "tagline": "Pure Jain-Friendly Hand-Rolled Theplas & Crispy Khakhras",
            "bio": "[Demo Artisan] Surat's beloved home-style breakfast artisans. We prepare vacuum-sealed theplas that stay fresh for 15 days travel.",
            "story": "Started by three sisters in 2012, now serving families craving authentic Kathiyawadi & Surati snacks across India.",
            "profile_image": "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80",
            "banner_image": "https://images.unsplash.com/photo-1565557623262-b51c2513a641?auto=format&fit=crop&w=1200&q=80",
            "whatsapp_number": "919879112233",
            "fssai_number": "10722025000789",
            "fssai_status": FSSAIStatus.SUBMITTED.value,
            "approval_status": SellerApprovalStatus.APPROVED.value,
            "is_verified_by_yummora": True,
            "verification_notes": "Demonstration profile.",
            "state": "Gujarat",
            "district": "Surat",
            "city": "Surat",
            "locality": "Adajan",
            "pincode": "395009",
            "ships_pan_india": True,
            "local_pickup_available": True,
            "city_delivery_available": True,
            "service_radius_km": 20,
            "rating": 4.95,
            "review_count": 115,
            "views_count": 2100,
            "inquiries_count": 490
        },
        {
            "user_id": seller_users[4].id,
            "brand_name": "Dadi's Amritsari Kitchen",
            "slug": "dadis-amritsari-kitchen",
            "tagline": "Authentic Sun-Dried Urad Wadiyan & Desi Ghee Pinnis",
            "bio": "[Demo Artisan] Harpreet Kaur carries forward the golden warmth of Majha kitchens with winter pinnis packed with dry fruits and Gond.",
            "story": "Urad dal is hand ground on Silbatta and dried under the bright Punjab sun.",
            "profile_image": "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80",
            "banner_image": "https://images.unsplash.com/photo-1589302168068-964664d93dc0?auto=format&fit=crop&w=1200&q=80",
            "whatsapp_number": "919814556677",
            "fssai_number": "22123001000345",
            "fssai_status": FSSAIStatus.SUBMITTED.value,
            "approval_status": SellerApprovalStatus.APPROVED.value,
            "is_verified_by_yummora": False,
            "verification_notes": "Demonstration profile. Verification documents under evaluation.",
            "state": "Punjab",
            "district": "Amritsar",
            "city": "Amritsar",
            "locality": "Lawrence Road",
            "pincode": "143001",
            "ships_pan_india": True,
            "local_pickup_available": True,
            "city_delivery_available": True,
            "service_radius_km": 15,
            "rating": 4.85,
            "review_count": 39,
            "views_count": 620,
            "inquiries_count": 130
        },
        {
            "user_id": seller_users[5].id,
            "brand_name": "Shonar Bangla Artisanal Sweets",
            "slug": "shonar-bangla-sweets",
            "tagline": "Authentic Nolen Gur & Heritage Bengal Delicacies",
            "bio": "[Demo Artisan] Crafted fresh every morning with pure chhena from local dairy farmers and authentic winter date palm jaggery.",
            "story": "Preserving classical Bengali confection traditions with zero artificial preservatives or essence.",
            "profile_image": "https://images.unsplash.com/photo-1548142813-c348350df52b?auto=format&fit=crop&w=400&q=80",
            "banner_image": "https://images.unsplash.com/photo-1541832676-9b763b0239ab?auto=format&fit=crop&w=1200&q=80",
            "whatsapp_number": "919830889900",
            "fssai_number": "12822005000678",
            "fssai_status": FSSAIStatus.SUBMITTED.value,
            "approval_status": SellerApprovalStatus.APPROVED.value,
            "is_verified_by_yummora": True,
            "verification_notes": "Demonstration profile.",
            "state": "West Bengal",
            "district": "Kolkata",
            "city": "Kolkata",
            "locality": "Ballygunge",
            "pincode": "700019",
            "ships_pan_india": False,
            "local_pickup_available": True,
            "city_delivery_available": True,
            "service_radius_km": 15,
            "rating": 4.98,
            "review_count": 130,
            "views_count": 2800,
            "inquiries_count": 640
        },
        {
            "user_id": seller_users[6].id,
            "brand_name": "Marwar Rasoi & Pickles",
            "slug": "marwar-rasoi-pickles",
            "tagline": "Sun-Kissed Ker Sangri, Gunda Pickle & Traditional Kachoris",
            "bio": "[Demo Artisan] Handcrafted dry-region Rajasthani specialties made with mustard oil, fenugreek, and wild berries picked in Thar desert.",
            "story": "Recipes refined across desert caravan traditions where foods needed exceptional natural preservation.",
            "profile_image": "https://images.unsplash.com/photo-1508214751196-bcfd4ca60f91?auto=format&fit=crop&w=400&q=80",
            "banner_image": "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=1200&q=80",
            "whatsapp_number": "919414223344",
            "fssai_number": None,
            "fssai_status": FSSAIStatus.NOT_SUBMITTED.value,
            "approval_status": SellerApprovalStatus.APPROVED.value,
            "is_verified_by_yummora": False,
            "verification_notes": "Demonstration profile. FSSAI registration not submitted.",
            "state": "Rajasthan",
            "district": "Jodhpur",
            "city": "Jodhpur",
            "locality": "Sardarpura",
            "pincode": "342003",
            "ships_pan_india": True,
            "local_pickup_available": True,
            "city_delivery_available": True,
            "service_radius_km": 15,
            "rating": 4.79,
            "review_count": 28,
            "views_count": 480,
            "inquiries_count": 95
        },
        {
            "user_id": seller_users[7].id,
            "brand_name": "Malenadu Kaapi & Crisps",
            "slug": "malenadu-kaapi-crisps",
            "tagline": "Western Ghats Jackfruit Chips & Estate Filter Coffee",
            "bio": "[Demo Artisan] Direct from the lush misty hills of Chikkamagaluru. Organic raw jackfruit sliced thin and fried in local coconut oil.",
            "story": "Our family estate grows shade-grown Arabica and wild raw jackfruits for over 50 years.",
            "profile_image": "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=400&q=80",
            "banner_image": "https://images.unsplash.com/photo-1447933601403-0c6688de566e?auto=format&fit=crop&w=1200&q=80",
            "whatsapp_number": "919448112244",
            "fssai_number": "11223007000912",
            "fssai_status": FSSAIStatus.SUBMITTED.value,
            "approval_status": SellerApprovalStatus.APPROVED.value,
            "is_verified_by_yummora": True,
            "verification_notes": "Demonstration profile.",
            "state": "Karnataka",
            "district": "Chikkamagaluru",
            "city": "Chikkamagaluru",
            "locality": "Mudigere Road",
            "pincode": "577101",
            "ships_pan_india": True,
            "local_pickup_available": True,
            "city_delivery_available": True,
            "service_radius_km": 25,
            "rating": 4.93,
            "review_count": 52,
            "views_count": 890,
            "inquiries_count": 210
        }
    ]

    seller_map = {}
    for s_info in sellers_data:
        s = SellerProfile(**s_info)
        db.add(s)
        seller_map[s.slug] = s
    db.commit()

    print("🌱 Seeding Products...")
    products_data = [
        # Kerala - Ammini's
        {
            "seller_slug": "amminis-malabar-kitchen",
            "category_slug": "breads-crisps",
            "title": "Malabar Raw Nendran Banana Chips in Cold-Pressed Coconut Oil",
            "slug": "malabar-nendran-banana-chips-coconut-oil",
            "description": "Crispy, paper-thin, authentic Kerala banana chips sliced from unripe organic Nendran bananas and fried to perfection in pure cold-pressed coconut oil with turmeric and sea salt. Unbeatable crunch with natural aroma.",
            "price": 280.0,
            "discount_price": 250.0,
            "unit": "500g pouch",
            "images": "https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=800&q=80,https://images.unsplash.com/photo-1528735602780-2552fd46c7af?auto=format&fit=crop&w=800&q=80",
            "ingredients": "Organic Raw Nendran Bananas, Cold-Pressed Pure Coconut Oil, Turmeric Powder, Crystal Sea Salt",
            "allergens": "None. Made in a peanut-free dedicated home kitchen.",
            "dietary_type": DietaryType.VEGAN.value,
            "cuisine": "Kerala",
            "prep_time_hours": 12,
            "shelf_life_days": 45,
            "storage_instructions": "Store in an airtight container away from direct sunlight. Do not refrigerate.",
            "availability_status": AvailabilityStatus.IN_STOCK.value,
            "preorder_available": False,
            "ships_pan_india": True,
            "local_pickup_only": False,
            "city_delivery_available": True,
            "service_areas": "Kottayam, Ernakulam, Bangalore, Pan-India Courier",
            "location": "Kottayam, Kerala",
            "is_featured": True,
            "rating": 4.98,
            "review_count": 48,
            "views_count": 1200,
            "orders_inquiry_count": 185
        },
        {
            "seller_slug": "amminis-malabar-kitchen",
            "category_slug": "pickles-podis",
            "title": "Sun-Dried Wild Vadukapuli (Kerala Giant Lemon) Pickle",
            "slug": "wild-vadukapuli-kerala-lemon-pickle",
            "description": "Authentic Syrian Christian wedding-style wild lemon pickle. Sun-cured in clay pots (bharanis) with gingelly oil, roasted fenugreek, and crushed fiery bird's eye chilies. Intensely tangy and aromatic.",
            "price": 320.0,
            "discount_price": None,
            "unit": "350g glass jar",
            "images": "https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=800&q=80",
            "ingredients": "Farm-grown Vadukapuli Lemon, Pure Sesame (Gingelly) Oil, Kashmiri Chilli, Bird's Eye Chilli, Asafoetida, Mustard Seeds, Fenugreek, Rock Salt",
            "allergens": "Contains mustard.",
            "dietary_type": DietaryType.VEGAN.value,
            "cuisine": "Kerala",
            "prep_time_hours": 24,
            "shelf_life_days": 180,
            "storage_instructions": "Use a dry wooden spoon. Keep top surface covered with a film of gingelly oil.",
            "availability_status": AvailabilityStatus.IN_STOCK.value,
            "preorder_available": False,
            "ships_pan_india": True,
            "local_pickup_only": False,
            "city_delivery_available": True,
            "service_areas": "All India Courier",
            "location": "Kottayam, Kerala",
            "is_featured": True,
            "rating": 4.95,
            "review_count": 36,
            "views_count": 860,
            "orders_inquiry_count": 125
        },
        # Tamil Nadu - Meenakshi Ammal
        {
            "seller_slug": "meenakshi-ammal-podis",
            "category_slug": "pickles-podis",
            "title": "Madurai Heirloom Gunpowder (Idli Milagai Podi)",
            "slug": "madurai-heirloom-idli-milagai-podi",
            "description": "Coarsely ground, intensely aromatic gunpowder roasted with split urad dal, chana dal, handpicked dried red chilies, white sesame, and hing. Mix with hot gingelly oil or melting ghee over fluffy steaming idlis.",
            "price": 220.0,
            "discount_price": 199.0,
            "unit": "250g tin",
            "images": "https://images.unsplash.com/photo-1596040033282-3d75607db713?auto=format&fit=crop&w=800&q=80",
            "ingredients": "Urad Dal, Chana Dal, Guntur Red Chilies, White Sesame Seeds, Compounded Asafoetida, Rock Salt, Curry Leaves",
            "allergens": "Contains sesame.",
            "dietary_type": DietaryType.VEGAN.value,
            "cuisine": "Chettinad",
            "prep_time_hours": 6,
            "shelf_life_days": 90,
            "storage_instructions": "Keep in an airtight jar. Protect from moisture.",
            "availability_status": AvailabilityStatus.IN_STOCK.value,
            "preorder_available": False,
            "ships_pan_india": True,
            "local_pickup_only": False,
            "city_delivery_available": True,
            "service_areas": "Madurai, Chennai, Coimbatore, Pan-India Courier",
            "location": "Madurai, Tamil Nadu",
            "is_featured": True,
            "rating": 4.96,
            "review_count": 52,
            "views_count": 1100,
            "orders_inquiry_count": 170
        },
        {
            "seller_slug": "meenakshi-ammal-podis",
            "category_slug": "artisanal-masalas",
            "title": "Chettinad Heritage Roasted Curry Masala",
            "slug": "chettinad-heritage-roasted-curry-masala",
            "description": "Authentic stone-pounded Chettinad spice powder made with star anise, stone flower (kalpasi), marathi mokku, black pepper, and fragrant coriander seeds. Elevates vegetable kurmas, mushroom curries, or traditional roasts.",
            "price": 260.0,
            "discount_price": None,
            "unit": "200g pouch",
            "images": "https://images.unsplash.com/photo-1596040033282-3d75607db713?auto=format&fit=crop&w=800&q=80",
            "ingredients": "Coriander Seeds, Cumin, Fennel, Kalpasi (Stone Flower), Black Pepper, Star Anise, Cinnamon, Cloves, Cardamom, Dry Ginger",
            "allergens": "None.",
            "dietary_type": DietaryType.VEGAN.value,
            "cuisine": "Chettinad",
            "prep_time_hours": 12,
            "shelf_life_days": 120,
            "storage_instructions": "Store in a dark, dry spice container.",
            "availability_status": AvailabilityStatus.MADE_TO_ORDER.value,
            "preorder_available": True,
            "preorder_lead_days": 2,
            "ships_pan_india": True,
            "local_pickup_only": False,
            "city_delivery_available": True,
            "service_areas": "Pan-India Courier",
            "location": "Madurai, Tamil Nadu",
            "is_featured": False,
            "rating": 4.89,
            "review_count": 22,
            "views_count": 520,
            "orders_inquiry_count": 75
        },
        # Maharashtra - Kolhapuri Swaad
        {
            "seller_slug": "kolhapuri-swaad-rasoi",
            "category_slug": "pickles-podis",
            "title": "Kolhapuri Lal Mirch & Garlic Thecha (Kutti Hui Chutney)",
            "slug": "kolhapuri-lal-mirch-garlic-thecha",
            "description": "Crushed by hand in a stone mortar (khalbhatta) using sun-dried Lavangi hot red chilies, whole garlic cloves, roasted cumin, and cold-pressed peanut oil. The ultimate rustic accompaniment for jowar or bajra bhakri.",
            "price": 240.0,
            "discount_price": 210.0,
            "unit": "300g glass jar",
            "images": "https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=800&q=80",
            "ingredients": "Kolhapuri Lavangi Red Chilies, Fresh Garlic, Roasted Peanuts, Cold-Pressed Groundnut Oil, Cumin Seeds, Sea Salt, Lemon Juice",
            "allergens": "Contains peanuts.",
            "dietary_type": DietaryType.VEGAN.value,
            "cuisine": "Maharashtrian",
            "prep_time_hours": 8,
            "shelf_life_days": 60,
            "storage_instructions": "Refrigerate after opening to preserve sharp pungency and color.",
            "availability_status": AvailabilityStatus.IN_STOCK.value,
            "preorder_available": False,
            "ships_pan_india": True,
            "local_pickup_only": False,
            "city_delivery_available": True,
            "service_areas": "Kolhapur, Pune, Mumbai, Pan-India Courier",
            "location": "Kolhapur, Maharashtra",
            "is_featured": True,
            "rating": 4.91,
            "review_count": 34,
            "views_count": 720,
            "orders_inquiry_count": 110
        },
        {
            "seller_slug": "kolhapuri-swaad-rasoi",
            "category_slug": "heritage-sweets",
            "title": "Artisanal Puran Poli with Gir Cow Desi Ghee (Pack of 5)",
            "slug": "artisanal-puran-poli-gir-cow-ghee",
            "description": "Thin, melt-in-mouth Maharashtrian sweet flatbread stuffed with golden chana dal simmered in organic Kolhapuri jaggery, scented with green cardamom, jaiphal (nutmeg), and saffron. Topped with generous pure A2 cow ghee.",
            "price": 380.0,
            "discount_price": 350.0,
            "unit": "Pack of 5 (500g)",
            "images": "https://images.unsplash.com/photo-1599488615731-7e5c2823ff28?auto=format&fit=crop&w=800&q=80",
            "ingredients": "Chana Dal, Organic Kolhapuri Jaggery, Whole Wheat Flour, Gir Cow A2 Ghee, Cardamom, Nutmeg, Saffron",
            "allergens": "Contains wheat (gluten) and dairy.",
            "dietary_type": DietaryType.VEG.value,
            "cuisine": "Maharashtrian",
            "prep_time_hours": 18,
            "shelf_life_days": 7,
            "storage_instructions": "Consume within 5-7 days. Warm on a tawa with ghee before serving.",
            "availability_status": AvailabilityStatus.MADE_TO_ORDER.value,
            "preorder_available": True,
            "preorder_lead_days": 1,
            "ships_pan_india": True,
            "local_pickup_only": False,
            "city_delivery_available": True,
            "service_areas": "Kolhapur, Pune, Mumbai Express",
            "location": "Kolhapur, Maharashtra",
            "is_featured": True,
            "rating": 4.97,
            "review_count": 42,
            "views_count": 940,
            "orders_inquiry_count": 160
        },
        # Gujarat - Bapuji's
        {
            "seller_slug": "bapujis-gujarati-gruh-udyog",
            "category_slug": "breads-crisps",
            "title": "Fresh Methi Thepla Travel Pack (Vacuum Sealed - 20 Pcs)",
            "slug": "fresh-methi-thepla-travel-pack-20pcs",
            "description": "Soft, delicately spiced Gujarati theplas hand-kneaded with fresh fenugreek greens, homemade curd, turmeric, carom seeds (ajwain), and sesame. Vacuum-sealed to retain soft moisture for long train or flight journeys.",
            "price": 340.0,
            "discount_price": 299.0,
            "unit": "Pack of 20 pieces (600g)",
            "images": "https://images.unsplash.com/photo-1565557623262-b51c2513a641?auto=format&fit=crop&w=800&q=80",
            "ingredients": "Whole Wheat Flour, Fresh Methi Leaves, Besan, Cultured Curd, Sesame Seeds, Ajwain, Peanut Oil, Turmeric, Salt",
            "allergens": "Contains wheat (gluten) and dairy.",
            "dietary_type": DietaryType.VEG.value,
            "cuisine": "Gujarati",
            "prep_time_hours": 12,
            "shelf_life_days": 15,
            "storage_instructions": "Keep unopened in cool dry place. Once opened, keep refrigerated.",
            "availability_status": AvailabilityStatus.IN_STOCK.value,
            "preorder_available": False,
            "ships_pan_india": True,
            "local_pickup_only": False,
            "city_delivery_available": True,
            "service_areas": "Surat, Ahmedabad, Mumbai, Pan-India Courier",
            "location": "Surat, Gujarat",
            "is_featured": True,
            "rating": 4.94,
            "review_count": 68,
            "views_count": 1450,
            "orders_inquiry_count": 280
        },
        {
            "seller_slug": "bapujis-gujarati-gruh-udyog",
            "category_slug": "pickles-podis",
            "title": "Sweet Mango Chunda with Roasted Cumin & Kashmiri Mirch",
            "slug": "sweet-mango-chunda-gujarati",
            "description": "Sun-ripened Rajapuri mangoes grated and cured under the Gujarat sun for 12 continuous days with natural sugar syrup, roasted cumin, and red chili flakes. The quintessential companion for mathri, thepla, and parathas.",
            "price": 260.0,
            "discount_price": None,
            "unit": "400g glass jar",
            "images": "https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=800&q=80",
            "ingredients": "Grated Rajapuri Raw Mangoes, Sugar, Roasted Jeera, Kashmiri Red Chilli, Black Pepper, Rock Salt, Clove Powder",
            "allergens": "None.",
            "dietary_type": DietaryType.VEG.value,
            "cuisine": "Gujarati",
            "prep_time_hours": 24,
            "shelf_life_days": 365,
            "storage_instructions": "Store at room temperature. Does not spoil easily due to natural sugar cure.",
            "availability_status": AvailabilityStatus.IN_STOCK.value,
            "preorder_available": False,
            "ships_pan_india": True,
            "local_pickup_only": False,
            "city_delivery_available": True,
            "service_areas": "Pan-India Courier",
            "location": "Surat, Gujarat",
            "is_featured": False,
            "rating": 4.92,
            "review_count": 29,
            "views_count": 510,
            "orders_inquiry_count": 88
        },
        # Punjab - Dadi's Amritsari
        {
            "seller_slug": "dadis-amritsari-kitchen",
            "category_slug": "breads-crisps",
            "title": "Handmade Amritsari Spicy Urad Dal Wadiyan",
            "slug": "handmade-amritsari-spicy-urad-dal-wadiyan",
            "description": "Sun-dried black gram dal nuggets fermented naturally with coarsely crushed black pepper, cloves, coriander seeds, and dry ginger. Adds rich smoky depth when braised with potatoes in Punjabi aloo wadi curry.",
            "price": 290.0,
            "discount_price": None,
            "unit": "400g pack",
            "images": "https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=800&q=80",
            "ingredients": "Dhuli Urad Dal, Coarse Black Pepper, Cloves, Dry Ginger (Sonth), Coriander Seeds, Hing, Poha, Rock Salt",
            "allergens": "None.",
            "dietary_type": DietaryType.VEGAN.value,
            "cuisine": "Punjabi",
            "prep_time_hours": 48,
            "shelf_life_days": 180,
            "storage_instructions": "Store in a dry airtight container.",
            "availability_status": AvailabilityStatus.IN_STOCK.value,
            "preorder_available": False,
            "ships_pan_india": True,
            "local_pickup_only": False,
            "city_delivery_available": True,
            "service_areas": "Amritsar, Jalandhar, Chandigarh, Delhi NCR, Pan-India Courier",
            "location": "Amritsar, Punjab",
            "is_featured": False,
            "rating": 4.88,
            "review_count": 27,
            "views_count": 460,
            "orders_inquiry_count": 82
        },
        {
            "seller_slug": "dadis-amritsari-kitchen",
            "category_slug": "heritage-sweets",
            "title": "Winter Special Amritsari Desi Ghee Atta & Dry Fruit Pinni",
            "slug": "amritsari-desi-ghee-atta-dryfruit-pinni",
            "description": "Slow-roasted whole wheat flour simmered in pure golden buffalo ghee, infused with edible gum (Gond), crushed almonds, cashews, magaz (melon seeds), and fragrant green cardamom. Deeply warming and nourishing.",
            "price": 550.0,
            "discount_price": 499.0,
            "unit": "500g tin",
            "images": "https://images.unsplash.com/photo-1599488615731-7e5c2823ff28?auto=format&fit=crop&w=800&q=80",
            "ingredients": "Coarse Wheat Flour, Pure Desi Ghee, Khandsari Organic Sugar, Almonds, Cashews, Gond (Edible Gum), Melon Seeds, Cardamom",
            "allergens": "Contains wheat (gluten), dairy and tree nuts.",
            "dietary_type": DietaryType.VEG.value,
            "cuisine": "Punjabi",
            "prep_time_hours": 24,
            "shelf_life_days": 45,
            "storage_instructions": "Keep in an airtight tin at room temperature.",
            "availability_status": AvailabilityStatus.MADE_TO_ORDER.value,
            "preorder_available": True,
            "preorder_lead_days": 2,
            "ships_pan_india": True,
            "local_pickup_only": False,
            "city_delivery_available": True,
            "service_areas": "Pan-India Courier",
            "location": "Amritsar, Punjab",
            "is_featured": True,
            "rating": 4.96,
            "review_count": 35,
            "views_count": 810,
            "orders_inquiry_count": 140
        },
        # West Bengal - Shonar Bangla
        {
            "seller_slug": "shonar-bangla-sweets",
            "category_slug": "heritage-sweets",
            "title": "Artisanal Nolen Gur Sandesh (Fresh Date Palm Jaggery)",
            "slug": "artisanal-nolen-gur-sandesh",
            "description": "Seasonal delicacy made with velvety cow's milk chhena (cottage cheese) hand-kneaded with liquid Jhola Nolen Gur harvested from winter date palms. Delicate, creamy, with notes of caramel and natural smoke.",
            "price": 420.0,
            "discount_price": None,
            "unit": "Box of 10 pieces (350g)",
            "images": "https://images.unsplash.com/photo-1548142813-c348350df52b?auto=format&fit=crop&w=800&q=80",
            "ingredients": "Fresh Cow Milk Chhena, Pure Winter Nolen Gur (Date Palm Jaggery), Cardamom",
            "allergens": "Contains dairy.",
            "dietary_type": DietaryType.VEG.value,
            "cuisine": "Bengali",
            "prep_time_hours": 6,
            "shelf_life_days": 4,
            "storage_instructions": "Must be kept refrigerated at 4°C. Consume within 3-4 days.",
            "availability_status": AvailabilityStatus.MADE_TO_ORDER.value,
            "preorder_available": True,
            "preorder_lead_days": 1,
            "ships_pan_india": False,
            "local_pickup_only": False,
            "city_delivery_available": True,
            "service_areas": "Kolkata, Howrah City Express",
            "location": "Kolkata, West Bengal",
            "is_featured": True,
            "rating": 4.99,
            "review_count": 78,
            "views_count": 1900,
            "orders_inquiry_count": 390
        },
        # Karnataka - Malenadu
        {
            "seller_slug": "malenadu-kaapi-crisps",
            "category_slug": "breads-crisps",
            "title": "Western Ghats Wild Raw Jackfruit Chips (Halasina Hannu)",
            "slug": "western-ghats-wild-raw-jackfruit-chips",
            "description": "Hand-plucked tender wild jackfruit segments sliced and flash-fried in native wood-pressed coconut oil. Crispy, golden, naturally sweet and savory with sea salt. Free from artificial colors.",
            "price": 310.0,
            "discount_price": 275.0,
            "unit": "400g pack",
            "images": "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=800&q=80",
            "ingredients": "Wild Unripe Jackfruit, Native Wood-Pressed Coconut Oil, Sea Salt",
            "allergens": "None.",
            "dietary_type": DietaryType.VEGAN.value,
            "cuisine": "Karnataka",
            "prep_time_hours": 12,
            "shelf_life_days": 60,
            "storage_instructions": "Keep sealed tightly after opening to preserve crunch.",
            "availability_status": AvailabilityStatus.IN_STOCK.value,
            "preorder_available": False,
            "ships_pan_india": True,
            "local_pickup_only": False,
            "city_delivery_available": True,
            "service_areas": "Chikkamagaluru, Hassan, Bangalore, Pan-India Courier",
            "location": "Chikkamagaluru, Karnataka",
            "is_featured": True,
            "rating": 4.93,
            "review_count": 31,
            "views_count": 680,
            "orders_inquiry_count": 135
        },
        # Healthy Millet Treats
        {
            "seller_slug": "bapujis-gujarati-gruh-udyog",
            "category_slug": "healthy-millet",
            "title": "Sprouted Ragi & Desi Jaggery Crunchy Cookies (Zero Refined Sugar)",
            "slug": "sprouted-ragi-desi-jaggery-cookies",
            "description": "Nutrient-dense biscuits baked using sprouted finger millet flour, organic date paste, native jaggery, and cold-pressed sesame oil. Rich in iron, calcium, and dietary fiber.",
            "price": 250.0,
            "discount_price": 220.0,
            "unit": "300g pack (12 cookies)",
            "images": "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=800&q=80",
            "ingredients": "Sprouted Ragi Flour, Organic Jaggery, Cold-Pressed Sesame Oil, Cardamom Powder, Black Sesame Topping",
            "allergens": "Contains sesame.",
            "dietary_type": DietaryType.VEGAN.value,
            "cuisine": "Healthy",
            "prep_time_hours": 10,
            "shelf_life_days": 60,
            "storage_instructions": "Store in a cool dry pantry jar.",
            "availability_status": AvailabilityStatus.IN_STOCK.value,
            "preorder_available": False,
            "ships_pan_india": True,
            "local_pickup_only": False,
            "city_delivery_available": True,
            "service_areas": "Pan-India Courier",
            "location": "Surat, Gujarat",
            "is_featured": False,
            "rating": 4.87,
            "review_count": 19,
            "views_count": 410,
            "orders_inquiry_count": 65
        }
    ]

    created_products = []
    for p_info in products_data:
        seller = seller_map.get(p_info.pop("seller_slug"))
        category = cat_map.get(p_info.pop("category_slug"))
        
        p = Product(
            seller_id=seller.id,
            category_id=category.id,
            **p_info
        )
        db.add(p)
        db.commit()
        created_products.append(p)

        # Add realistic reviews
        reviews = [
            Review(
                user_id=customer.id,
                product_id=p.id,
                seller_id=seller.id,
                user_name="Priya Sharma",
                user_city="Mumbai",
                rating=5.0,
                comment="Unbelievably authentic taste. Tastes exactly like home cooking with clean ingredients.",
                is_verified_purchase=True,
                moderation_status=ReviewModerationStatus.APPROVED.value
            ),
            Review(
                user_id=None,
                product_id=p.id,
                seller_id=seller.id,
                user_name="Aravind Nair",
                user_city="Bangalore",
                rating=5.0,
                comment="Prompt communication over WhatsApp. Safe packaging and delivered fresh.",
                is_verified_purchase=True,
                moderation_status=ReviewModerationStatus.APPROVED.value
            )
        ]
        db.add_all(reviews)
        db.commit()

    print("🌱 Seeding Wishlist items for Customer...")
    if len(created_products) >= 2:
        wishlist_items = [
            Wishlist(user_id=customer.id, product_id=created_products[0].id),
            Wishlist(user_id=customer.id, product_id=created_products[1].id),
        ]
        db.add_all(wishlist_items)
        db.commit()

    print("🌱 Seeding Analytics Events...")
    analytics_events = []
    for p in created_products[:4]:
        analytics_events.extend([
            AnalyticsEvent(
                event_type=AnalyticsEventType.PRODUCT_VIEW.value,
                product_id=p.id,
                seller_id=p.seller_id,
                user_id=customer.id,
                extra_data='{"city": "Mumbai", "referrer": "homepage"}'
            ),
            AnalyticsEvent(
                event_type=AnalyticsEventType.WHATSAPP_INQUIRY.value,
                product_id=p.id,
                seller_id=p.seller_id,
                user_id=customer.id,
                extra_data='{"quantity": 2, "estimated_inr": 560}'
            )
        ])
    for s in list(seller_map.values())[:3]:
        analytics_events.append(
            AnalyticsEvent(
                event_type=AnalyticsEventType.STORE_VISIT.value,
                seller_id=s.id,
                user_id=customer.id,
                extra_data='{"city": "Bangalore"}'
            )
        )
    db.add_all(analytics_events)
    db.commit()

    print("✅ Database seeding completed successfully!")
    print(f"   - Users: {db.query(User).count()} (Admin, Customer, Sellers)")
    print(f"   - Sellers: {db.query(SellerProfile).count()} across 8 Indian States")
    print(f"   - Categories: {db.query(Category).count()}")
    print(f"   - Products: {db.query(Product).count()}")
    print(f"   - Reviews: {db.query(Review).count()}")
    print(f"   - Wishlist Items: {db.query(Wishlist).count()}")
    print(f"   - Analytics Events: {db.query(AnalyticsEvent).count()}")
    db.close()

if __name__ == "__main__":
    seed_database()
