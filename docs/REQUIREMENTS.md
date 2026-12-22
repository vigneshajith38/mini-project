# Yummora — Product Requirements Document (PRD)

## 1. Functional Scope

### 1.1 Customer Platform
- **Homepage**: Hero search, geographical spotlight, curated collections, seasonal specials, verified artisan stories.
- **Search & Discovery**:
  - Full-text and multi-attribute search across dishes, ingredients, sellers, and cuisines.
  - Granular Location Filtering: State, District/City, Locality, and PIN Code.
  - Multi-dimensional filters: Dietary (Veg, Non-Veg, Vegan, Jain, Halal), Price range, Delivery type (Local Pickup, City Delivery, Pan-India Shipping), Availability status (Ready Now, Made to Order, Pre-order).
- **Product Details Page**:
  - High-res visual galleries, preparation lead time, shelf life, complete ingredient breakdown, allergen badges.
  - Storage instructions, seller location, customer reviews with verified purchase tags.
  - Direct WhatsApp order manifest generator.
- **Seller Storefront Page**:
  - Artisan bio, kitchen specialties, hygiene declarations, location map pin, ratings, full product catalog.
  - FSSAI status disclosure (Registered, Pending, Verified).
- **Social & Engagement**: Wishlist/Favorites persistence, shareable links.
- **Multilingual Groundwork**: Language selector supporting English, Malayalam (മലയാളം), Tamil (தமிழ்), and Hindi (हिन्दी).

### 1.2 Seller Platform
- **Authentication & Onboarding**: Email/phone login with JWT security and role authorization.
- **Storefront & Profile Management**: Name, story, kitchen photos, address, delivery radius, WhatsApp number.
- **FSSAI Compliance Engine**: Registration/license number submission, document upload, status indicator (Pending, Under Review, Verified).
- **Product Lifecycle**:
  - Add/Edit/Delete products with categories, pricing, unit quantities.
  - Dietary labels, preparation time (in hours/days), shelf life (in days/weeks), allergens list.
  - Inventory mode: In Stock, Made to Order, Pre-order with dates.
  - Logistics compatibility: Local pickup, City delivery, Pan-India shipping.
- **Seller Analytics**: Storefront views, WhatsApp order inquiries, trending products.

### 1.3 Admin Platform
- **Admin Portal**: Protected dashboard for platform operators.
- **Seller & Safety Moderation**: Review FSSAI submissions, inspect kitchen licenses, approve/reject/suspend sellers.
- **Product Moderation**: Feature high-performing products, unpublish non-compliant listings.
- **Platform Analytics**: Total sellers, active products, regional activity, customer queries.

### 1.4 AI & Search Engine
- **Natural Language Parsing**: Queries like "sweet jaggery snacks from Kerala under 300" decompose into:
  - `{ category: "Sweets", state: "Kerala", max_price: 300, tags: ["jaggery"] }`
- **Grounded Results**: AI query enhancement only filters real database records, never inventing fictitious sellers or prices.
- **Heuristic Fallback**: Full SQL ILIKE / text search when AI keys are not provided.
