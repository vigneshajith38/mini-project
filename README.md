# Yummora — Homemade Happiness, Delivered

**Yummora** is a premium, nationwide homemade-food marketplace in India connecting passionate home cooks, artisanal food makers, and regional culinary heritage creators with conscious food lovers.

---

## 🍛 Core Value Proposition
- **Authentic Regional Heritage**: From Malabar banana chips and Chettinad podis to Banarasi sweets and Gujarati theplas.
- **Direct WhatsApp Ordering**: Seamless Click-to-Chat direct ordering with pre-filled order manifests.
- **Trust & Food Safety**: Structured FSSAI verification tracking, hygienic kitchen disclosures, and transparent seller validation.
- **Hyper-Local to Pan-India Discovery**: Filter by state, city, locality, pin code, or order shelf-stable regional delicacies with nationwide shipping.

---

## 🚀 Quick Start

### 1. Prerequisites
- **Python**: 3.10+
- **Node.js**: 18+ (tested on Node v24)
- **Package Managers**: `npm` and `pip`

---

### 2. Backend Setup
```bash
cd backend
python -m venv venv
# Windows:
.\venv\Scripts\activate
# Linux/macOS:
source venv/bin/activate

pip install -r requirements.txt
python seed.py
uvicorn app.main:app --reload --port 8000
```
Backend will run at: `http://localhost:8000`  
Interactive API Docs (Swagger UI): `http://localhost:8000/docs`

---

### 3. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```
Frontend will run at: `http://localhost:5173`

---

## 🎨 Design System
- **Ivory Cream Background**: `#FDFBF7` / `#F8F5EE`
- **Forest Green Primary**: `#1B4332` / `#2D6A4F`
- **Terracotta Accent**: `#C85A32` / `#E07A5F`
- **Warm Gold Subtle**: `#D4A373`
- **Typography**: Playfair Display / Outfit / Inter modern typography

---

## 📂 Project Architecture
```
yummora-mini/
├── backend/
│   ├── app/
│   │   ├── api/          # Endpoints (auth, products, sellers, categories, search, admin)
│   │   ├── core/         # Config, security, database connection
│   │   ├── models/       # SQLAlchemy models (User, Seller, Product, Category, Review, Order)
│   │   ├── schemas/      # Pydantic validation schemas
│   │   └── services/     # Business logic & AI fallbacks
│   ├── seed.py           # Rich demo data across 10+ Indian states
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── components/   # Navbar, Footer, ProductCard, SellerCard, Filters
│   │   ├── pages/        # Home, Explore, ProductDetail, SellerProfile, Auth
│   │   ├── services/     # API client & WhatsApp generator
│   │   ├── types/        # TypeScript interfaces
│   │   └── styles/       # Tailwind configuration & global CSS
│   └── package.json
└── docs/                 # Blueprint, Architecture, Requirements, Progress
```

---

## 🛡️ License & Credits
Crafted for authentic Indian culinary artisans. Built with FastAPI, React, TypeScript, and Tailwind CSS.
