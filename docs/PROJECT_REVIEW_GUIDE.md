# YUMMORA — Complete Project Review & Technical Guide

**Tagline:** *Homemade Happiness, Delivered.*  
**Project Type:** Full-Stack Nationwide Homemade-Food Marketplace (Customer, Seller & Admin Platforms)

---

## 1. Project Overview & Problem Statement

### The Problem
Home cooks and traditional regional food artisans across India create authentic, small-batch delicacies (sun-cured pickles, heritage sweets, stone-ground podis, millet snacks, regional breads), yet they struggle to reach customers outside informal local WhatsApp groups. Meanwhile, commercial food-delivery apps focus on restaurants, charge high commissions, and lack transparent homemade-kitchen trust signals.

### The Solution — Yummora
**Yummora** is a full-stack marketplace connecting food lovers across India directly with vetted home kitchens:
- **Zero-middleman ordering:** Customers discover dishes on Yummora and place customized orders directly with the home cook via **WhatsApp Click-to-Chat**.
- **Trust & compliance first:** Every seller submits **12-digit Aadhaar KYC** (stored masked) and a **14-digit FSSAI Licence/Registration number** (verified against official Indian FoSCoS state codes and numbering rules). A seller's storefront and products remain hidden from customers until reviewed and **approved by a Yummora Administrator**.

---

## 2. Technology Stack & Tools Used

| Layer | Technologies & Libraries Used | Purpose in Yummora |
| :--- | :--- | :--- |
| **Frontend Framework** | **React 19** + **TypeScript** + **Vite 8** | Fast single-page application with strict type safety and modular components |
| **Styling & Design System** | **Tailwind CSS 4** + **PostCSS** + **Lucide React** | Editorial warm cream (`#FDFBF7`), deep forest green (`#1B4332`), terracotta (`#C85A32`), Playfair Display + Outfit typography |
| **Backend Framework** | **Python FastAPI** + **Uvicorn** | High-performance async REST API with automatic OpenAPI/Swagger docs (`/docs`) |
| **Database & ORM** | **SQLAlchemy 2** + **SQLite** (dev) / **PostgreSQL (`psycopg2-binary`)** + **Alembic** | Relational persistence across 10+ normalized models, ready for PostgreSQL migration |
| **Validation & Settings** | **Pydantic v2** + **Pydantic Settings** | Strict request/response schema validation, computed fields, and `.env` config |
| **Authentication & Security** | **python-jose** (JWT) + **passlib / bcrypt** | Role-based access control (`customer`, `seller`, `admin`) and bcrypt password hashing |
| **File Uploads** | **python-multipart** + FastAPI `StaticFiles` | Multipart uploads for product galleries, kitchen walkthroughs, and optional store logos |
| **HTTP Testing** | **httpx** | Automated end-to-end API integration and security testing |

---

## 3. System Architecture & Database Models

```text
React + TypeScript + Vite (Port 5173)
        │
        │  REST JSON + Multipart Uploads + JWT Bearer Auth
        ▼
FastAPI REST API (/api/v1) (Port 8000)
  ├── /auth        -> Registration, Login, KYC Pre-check, Seller Onboarding
  ├── /products    -> Filtering, Clean Badges, Festivals, Batch Drops, Inquiries
  ├── /sellers     -> Storefronts, Seller Dashboard Profile & Analytics
  ├── /search      -> Natural-Language Intent Parser & Smart Gift Box Pairing
  ├── /features    -> Batch Notify, Taste of Home, Festivals, Group Orders
  ├── /uploads     -> Product Images & Store Logos (/uploads/* static serving)
  ├── /reviews     -> Moderated Customer Reviews
  ├── /wishlist    -> Saved Favourites
  ├── /reports     -> Customer Trust & Safety Complaints
  ├── /locations   -> Indian States, Cities, Pincodes
  └── /admin       -> Operations Control, Approvals, Moderation & Audit Logs
        │
        ▼
SQLAlchemy ORM ──► SQLite (yummora.db) / PostgreSQL (via DATABASE_URL)
```

### Core Database Tables (`backend/app/models/`)
1. **`User` (`users`)** — Accounts for customers, sellers, and admins (`role`, `hashed_password`, `is_active`).
2. **`SellerProfile` (`sellers`)** — Kitchen brand, location hierarchy (`state`, `district`, `city`, `locality`, `pincode`), WhatsApp number, masked Aadhaar KYC (`aadhaar_number`, `aadhaar_status`), FSSAI fields (`fssai_number`, `fssai_status`, `fssai_auto_check_summary`), `approval_status`, and walkthrough fields (`kitchen_photos`, `kitchen_video_url`, `hygiene_pledge_note`, `native_cuisine_origin`).
3. **`Category` (`categories`)** — Curated food taxonomy (8 core categories with product counts).
4. **`Product` (`products`)** — Pricing, unit, images, ingredients, allergens, dietary type (`VEG`, `NON_VEG`, `VEGAN`, `JAIN`), prep time, shelf life, plus `batch_ready_date`, `batch_slots_total`, `batch_slots_remaining`, `clean_badges`, `customization_options`, and `festival_tag`.
5. **`Review` (`reviews`)** — Customer ratings and comments with moderation status (`PENDING`, `APPROVED`, `REJECTED`).
6. **`Wishlist` (`wishlists`)** — Saved customer favourites.
7. **`Report` (`reports`)** — Customer complaints on food safety, fraud, sellers, or listings (`OPEN`, `RESOLVED`, `DISMISSED`).
8. **`AuditLog` (`audit_logs`)** — Immutable trail of admin actions (seller approvals, FSSAI reviews, suspensions, report resolutions).
9. **`AnalyticsEvent` (`analytics_events`)** — Product view, storefront visit, and WhatsApp inquiry tracking.
10. **`BatchDropAlert`, `GroupOrder`, `GroupOrderItem` (`unique_features.py`)** — Batch alert signups and multi-participant neighborhood group order pools.

---

## 4. Complete Feature Inventory

### A. Customer Marketplace
- **Editorial Homepage (`Hero.tsx`, `ExploreByCraving.tsx`, `FoodAcrossIndia.tsx`):** Regional food discovery across Indian states, craving shortcuts, and trending/hidden gems sections with clean empty states when no approved kitchens exist yet.
- **Natural-Language Smart Search (`search.py`):** Understands queries like *"Kerala snacks under 200"*, *"Pure veg thepla"*, or *"Non-veg biryani under 500"* by extracting budget, dietary preference, cuisine, origin state, destination city, and occasion—without depending on paid external LLM API keys.
- **Multi-Dimensional Filtering (`ExploreFilters.tsx`):** Filter by Category, Dietary Preference, Max Budget, Origin State, Cuisine, Pan-India Shipping, Clean-Ingredient Badges, Festival Tags, and Scheduled Batch Drops.
- **Product Details Page (`ProductDetailsPage.tsx`):** Image gallery, pantry ingredients, allergen advisories, storage instructions, prep time, shelf life, wishlist button, share button, and direct WhatsApp ordering.
- **Seller Storefront (`SellerStorefront.tsx`):** Kitchen story, verified FSSAI & approval disclosures, service radius, pan-India shipping indicator, dish menu, and report button.
- **Customer Accounts, Wishlist & Safety Reporting (`AuthModal.tsx`, `WishlistModal.tsx`, `ReportModal.tsx`):** JWT login/registration, persistent saved items, and food-safety/listing complaint reporting.

### B. Seller Platform & Onboarding
- **Dedicated Seller Onboarding Page (`SellerRegisterPage.tsx`):**
  - Collects chef account details, kitchen location, WhatsApp number, optional **Store / Kitchen Logo** upload, **12-digit Aadhaar ID**, and **14-digit FSSAI Licence/Registration number**.
  - **Live Automatic KYC & FSSAI Check (`kyc_verification.py`):**
    - Validates 12-digit Aadhaar format + Verhoeff checksum and stores only a masked format (`XXXX-XXXX-1234`).
    - Validates 14-digit FSSAI structure (prefix `1` Licence / `2` Home Registration, official FoSCoS 2-digit State/UT codes `00`–`37`, issue year `11`–`26`, non-zero serial) and checks that the FSSAI state code matches the selected kitchen state.
    - Blocks duplicate FSSAI numbers across kitchens.
  - All new sellers enter **`PENDING` Admin Approval** status automatically.
- **Seller Dashboard (`SellerDashboard.tsx`):**
  - **Overview & Analytics:** Total views, storefront visits, WhatsApp order inquiries, and approval status banner.
  - **Product Management & Photo Uploads:** Upload multiple product photos directly from device (`POST /api/v1/uploads/image`), choose the cover image, and configure ingredients, allergens, prep time, shelf life, clean badges, batch drops, festival tags, and customization options.
  - **Store Profile & FSSAI Status:** Upload store logo/banner, edit location/story, and configure **Behind the Kitchen** walkthrough media.

### C. Admin Operations & Trust Portal (`AdminDashboard.tsx`)
Protected by JWT role verification (`get_current_admin` returning `401`/`403` for non-admins) and accessible via `/?view=admin-login`:
1. **Overview KPIs:** Real-time counts of users, pending sellers, FSSAI reviews, active products, complaints, views, and WhatsApp inquiries.
2. **Sellers & Approval Queue:** Inspect store logo, registered person's full name (`owner_name`), masked Aadhaar KYC, FSSAI status, and **Approve** or **Reject** applications. Only approved sellers become visible to customers.
3. **FSSAI Review Queue:** Inspect 14-digit numbers, state-code summaries, and update FSSAI verification status.
4. **Product & Review Moderation:** Activate/suspend listings, feature products on the homepage, and approve/reject customer reviews.
5. **Complaints & Safety Reports:** Review customer complaints and record resolution or dismissal notes.
6. **Categories & Users:** Create/safely delete categories (blocked if active products depend on them) and suspend/reactivate user accounts.
7. **Audit Trail:** Timestamped ledger of every sensitive admin action.

### D. 8 Unique Differentiating Features
1. **Live Batch Drops & "Notify Me":** Home cooks publish limited batch schedules (date, total/remaining slots, batch note), and customers register for next-batch alerts (`POST /api/v1/features/batch-notify/{slug}`).
2. **"Taste of Home" Relocation Matcher:** Users living away from home select their **Origin State** and **Current City** (`GET /api/v1/features/taste-of-home`) to find both local community cooks in their city and native kitchens back home shipping Pan-India.
3. **Pre-WhatsApp Dish Personalization:** Clickable customization pills (*Less Spicy*, *No Onion / No Garlic (Jain)*, *Jaggery Instead of Sugar*, *Gift Wrap*) automatically injected into the WhatsApp order message.
4. **Clean-Ingredient & Cooking-Method Badges:** Structured tags (*Cold-Pressed Oil*, *Zero Preservatives*, *Zero Refined Sugar*, *Stone-Ground*, *Sun-Dried*, *Clay-Pot Cooked*, *Pure A2 Ghee*) shown on cards and filterable in Explore.
5. **"Behind the Kitchen" & Hygiene Walkthrough:** Sellers upload up to 3 kitchen prep/packaging photos, a hygiene pledge, and a short walkthrough video link displayed on their storefront.
6. **Regional Festival Pre-Orders:** Seasonal festival tags (*Onam*, *Diwali*, *Pongal*, *Durga Puja*, *Christmas*, *Bihu*, *Holi*) with dedicated homepage and filter views.
7. **Apartment / Hostel Group Orders (`GroupOrderModal.tsx`):** Customers start a shared order pool from a kitchen, copy the `/?group=YUM-XXXXX` link for neighbors/hostel mates to add dishes, and send one combined WhatsApp order to split shipping costs.
8. **AI Smart Gift Box & Dietary Pairing:** Smart Search (`/api/v1/search/smart`) suggests a 2–3 item complementary pairing (`suggested_gift_box`) grounded strictly in real approved database products.

---

## 5. Step-by-Step Walkthrough for Your Project Review / Live Demo

Follow these steps during your review to demonstrate every part of the application working end-to-end:

### Step 1: Show the Clean Customer Marketplace
1. Open **http://localhost:5173/**.
2. Point out that no unapproved/dummy stores appear publicly—only approved kitchens are visible to shoppers.

### Step 2: Seller Onboarding & Automatic FSSAI Verification
1. Click **Become a Seller** in the top navigation bar (or open `http://localhost:5173/?view=seller-register`).
2. Fill in Chef Account Credentials (e.g., Full Name, Email, Mobile, Password) and Home Kitchen Storefront details (e.g., State: **Kerala**, City: **Kochi**), optionally upload a **Store Logo**.
3. Enter a **12-digit Aadhaar ID** (e.g., `2345 6789 0123`) and click **Check Aadhaar** -> shows masked `XXXX-XXXX-0123`.
4. Enter a **14-digit FSSAI Number** matching the selected state (e.g., `21324000001234` where `2` = Home Registration, `13` = Kerala, `24` = 2024) and click **Verify FSSAI** -> automatically validates and displays the **Registered Licence Holder Name**, **Type**, **State Jurisdiction**, and **Issue Year**.
   - *(Tip for review: try changing the State dropdown to Tamil Nadu while keeping `213...` to demonstrate the live State Mismatch protection!)*
5. Click **Submit Seller Application**. You are logged into the **Seller Dashboard** with status **Pending Yummora Admin Approval**.

### Step 3: Seller Uploads Product Photos & Unique Metadata
1. While in the **Seller Dashboard**, open **Store Profile & Story**:
   - Set **Native Cuisine Origin** (e.g., `Kerala`), add a **Kitchen Hygiene & Packaging Pledge**, upload **Kitchen Photos**, and click **Save Store Profile**.
2. Open **Add New Product**:
   - Fill dish name, price, category, ingredients, and allergens.
   - Click the upload box to upload real **Product Photos** from your computer and choose the Cover image.
   - Select **Clean-Ingredient Badges** (*Cold-Pressed Oil*, *Zero Preservatives*), **Personalization Options** (*Less Spicy*, *Gift Wrap*), a **Festival Tag** (*Onam*), and a **Batch Drop Schedule**.
   - Click **Publish Product**.
3. Verify in an incognito tab (or after logging out) that this new kitchen and dish are **not yet public** because Admin has not approved them.

### Step 4: Admin Review & Approval
1. Open **http://localhost:5173/?view=admin-login** and sign in with your Administrator account (`admin@yummora.in`).
2. Go to the **Sellers** tab:
   - Show the **Person's Name**, **Store Logo**, **Masked Aadhaar KYC**, **FSSAI Auto-Verified Status**, and **Approval Status (`PENDING`)**.
3. Click **Approve** on the seller row.
4. Open the **Audit Trail** tab to show the timestamped admin approval record logged automatically.

### Step 5: Customer Discovery, Personalization, WhatsApp & Group Order
1. Return to the public marketplace (**http://localhost:5173/**) and refresh.
2. Show that the approved store, uploaded product photos, clean badges, and festival/batch drop tags are now live.
3. Demonstrate:
   - **Natural-Language Search** (e.g., *"kerala snacks under 300"*) -> shows extracted AI intent and **AI Smart Gift Box Pairing** (when 2+ matching items exist).
   - **Taste of Home Matcher** -> select Origin State + Destination City to match kitchens.
   - **Product Details Page** -> toggle **Personalization Options**, test **Notify Me** on a Batch Drop, and click **Chat & Order on WhatsApp** to inspect the auto-generated message.
   - **Split Shipping Group Order** -> click **Start Apartment / Hostel Group Order**, add a friend's dish, and copy the `/?group=YUM-...` link.

---

## 6. Key Engineering Decisions & What I Built

1. **Strict Storefront Gating:** Public endpoints (`/sellers`, `/sellers/{slug}`, `/sellers/{slug}/products`, `/products`, `/products/{slug}`, `/categories`, `/locations/*`, `/search/smart`) enforce `approval_status == "APPROVED"` on the backend so unapproved kitchens cannot bypass moderation via URL manipulation.
2. **Honest & Privacy-Preserving KYC:** Aadhaar numbers are validated with the Verhoeff algorithm and immediately masked (`XXXX-XXXX-1234`); internal KYC metadata is stripped from public seller schemas (`SellerPublicOut`). Because FoSCoS has no free open public API for personal photos, Yummora performs transparent 14-digit FoSCoS structural and state-code verification paired with manual Admin approval.
3. **Resilient AI Search Fallback:** Natural-language search parses intents deterministically using regex/keyword rules and multi-signal scoring, ensuring zero downtime and zero reliance on paid third-party AI API keys.
4. **Deployment Readiness:** Configured environment-driven CORS (`BACKEND_CORS_ORIGINS`), `VITE_API_URL`, `Procfile`, `init_db.py --clean` (production DB initializer with zero dummy data), and PostgreSQL compatibility via `DATABASE_URL`.

---

## 7. Running the Project Locally

### Backend (FastAPI)
```bash
cd backend
# Initialize clean database (Admin + Categories only, no dummy sellers/products)
venv\Scripts\python.exe init_db.py --clean

# Start API server on port 8000
venv\Scripts\python.exe -m uvicorn app.main:app --host 0.0.0.0 --port 8000
```
- API Docs (Swagger UI): http://localhost:8000/docs  
- Health Check: http://localhost:8000/health

### Frontend (React + Vite)
```bash
cd frontend
npm install
npm run dev -- --host 0.0.0.0 --port 5173
```
- Web App: http://localhost:5173/  
- Production Build Check: `npm run build`
