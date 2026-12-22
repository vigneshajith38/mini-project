# Yummora — Project Blueprint

## 1. Executive Summary
Yummora is designed as India's premier artisanal homemade food marketplace. Unlike instant grocery or standard restaurant delivery apps (Swiggy/Zomato), Yummora caters to:
1. **Heritage and Traditional Regional Delicacies**: Grandmother's recipes, sun-dried papads, hand-pounded masalas, seasonal pickles, festive laddoos, and fermented batters.
2. **Direct Artisanal Connections**: Empowering home cooks, women-led micro-enterprises, and master regional culinary artisans with direct-to-consumer storefronts.
3. **Flexible Fulfillment Modes**: Hyper-local instant pickup, scheduled batch delivery within cities, and ambient/shelf-stable nationwide shipping.
4. **Frictionless Commerce**: Direct WhatsApp Click-to-Chat ordering engine that structures buyer intent, dietary constraints, quantities, and addresses into human-readable order slips.

---

## 2. Core Personas
### A. The Conscious Customer
- Seeks clean-label, preservative-free, authentic regional tastes from their native states.
- Wants transparency regarding kitchen hygiene, FSSAI compliance, preparation times, and allergens.
- Appreciates discovering food by geography (e.g., Kerala banana chips, Rajasthani ghevar, Kolhapuri thecha).

### B. The Home Chef / Artisan Seller
- Cooks in small, love-crafted batches. Needs pre-order windows, shelf-life indicators, and inventory control.
- Often operates with WhatsApp as their primary customer relationship channel.
- Needs transparent FSSAI onboarding guidance and profile management.

### C. The Platform Admin
- Oversees safety, verifies FSSAI declarations, moderates content and reviews, and curates featured collections.

---

## 3. Product Principles
- **Honest Trust Signals**: Never fake verification badges. Distinguish clearly between self-declared FSSAI and admin/official verified badges.
- **Warm Editorial Aesthetic**: Editorial food marketplace feeling, celebrating the warmth of Indian homes with Forest Green, Ivory Cream, and Terracotta accents.
- **Ultra-Resilient Architecture**: Zero-downtime database fallback (SQLite for zero-config local runs, PostgreSQL for production), graceful AI fallback if LLM APIs are unconfigured.
