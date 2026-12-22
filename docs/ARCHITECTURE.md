# Yummora — System Architecture & Technical Specifications

## 1. High-Level Architecture Diagram
```
                     +-----------------------------------+
                     |         React + Vite SPA          |
                     |  (Tailwind CSS + Lucide + Router) |
                     +-----------------+-----------------+
                                       |
                           HTTP / REST | JSON
                                       v
                     +-----------------------------------+
                     |          FastAPI Backend          |
                     |  - JWT Auth & Role Security       |
                     |  - Pydantic Validation            |
                     |  - Search & Filtering Services    |
                     |  - WhatsApp Order Builder         |
                     +-----------------+-----------------+
                                       |
                   SQLAlchemy 2.0 ORM  | Connection Pool
                                       v
                     +-----------------------------------+
                     |   PostgreSQL / SQLite Database    |
                     |  - Users & Roles (Customer/Seller)|
                     |  - Sellers & FSSAI Verification   |
                     |  - Categories & Products          |
                     |  - Reviews, Wishlists, Locations  |
                     +-----------------------------------+
```

## 2. Backend Design
- **Language & Framework**: Python 3.10+ with FastAPI for high-performance async REST endpoints.
- **Data Persistence**: SQLAlchemy 2.0 ORM with declarative models.
  - Default: `sqlite:///./yummora.db` for instant, reliable out-of-the-box zero-setup execution.
  - Production ready: Seamless switch to `postgresql+psycopg2://...` via `DATABASE_URL`.
- **Authentication**: Passlib (Bcrypt) + python-jose (JWT bearer tokens) with user roles: `CUSTOMER`, `SELLER`, `ADMIN`.
- **Search Architecture**: Multi-field query builder supporting exact location match, category hierarchy, dietary tags, price range, and delivery options.

## 3. Frontend Design
- **Core**: Vite + React 18 + TypeScript.
- **Styling**: Tailwind CSS with custom palette:
  - Warm Ivory (`#FDFBF7`, `#F6F2E9`)
  - Deep Forest Green (`#1B4332`, `#2D6A4F`, `#0F291E`)
  - Earthy Terracotta (`#C85A32`, `#D96B43`)
  - Card & Glass Surface borders (`#EBE5D8`)
- **State & Communication**: Axios/Fetch with centralized API services, localStorage persistence for wishlist and user tokens.
- **WhatsApp Bridge**: URL encoding of dynamic structured strings:
  `https://wa.me/{number}?text={encoded_order_slip}`

## 4. Trust & Safety Model
- **FSSAI Status Enumeration**:
  - `NOT_SUBMITTED`: Seller has not entered details.
  - `SUBMITTED`: Under review by Yummora safety team.
  - `VERIFIED`: Verified with documentary proof or official FSSAI portal confirmation.
  - `REJECTED`: Invalid certificate or rejected on safety grounds.
- Every badge displayed in the UI strictly renders from the database record. No cosmetic hardcoded "Verified" stamps.
