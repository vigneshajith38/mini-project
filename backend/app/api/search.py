import re
from typing import Optional, List, Dict, Any
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from sqlalchemy import or_
from app.core.database import get_db
from app.models.product import Product
from app.models.seller import SellerProfile
from app.models.category import Category
from app.schemas.product import ProductOut

router = APIRouter(prefix="/search", tags=["Search"])

# Culinary mappings for India
CUISINE_STATE_MAP = {
    "kerala": "Kerala",
    "malabar": "Kerala",
    "tamil nadu": "Tamil Nadu",
    "tamil": "Tamil Nadu",
    "chettinad": "Tamil Nadu",
    "andhra": "Andhra Pradesh",
    "telangana": "Telangana",
    "hyderabadi": "Telangana",
    "hyderabad": "Telangana",
    "karnataka": "Karnataka",
    "udupi": "Karnataka",
    "bengaluru": "Karnataka",
    "bangalore": "Karnataka",
    "mangalore": "Karnataka",
    "maharashtra": "Maharashtra",
    "maharashtrian": "Maharashtra",
    "kolhapuri": "Maharashtra",
    "mumbai": "Maharashtra",
    "pune": "Maharashtra",
    "gujarat": "Gujarat",
    "gujarati": "Gujarat",
    "kathiawari": "Gujarat",
    "surati": "Gujarat",
    "rajasthan": "Rajasthan",
    "rajasthani": "Rajasthan",
    "marwari": "Rajasthan",
    "jaipur": "Rajasthan",
    "bengal": "West Bengal",
    "bengali": "West Bengal",
    "west bengal": "West Bengal",
    "kolkata": "West Bengal",
    "punjab": "Punjab",
    "punjabi": "Punjab",
    "amritsari": "Punjab",
    "goa": "Goa",
    "goan": "Goa",
    "kashmir": "Jammu & Kashmir",
    "kashmiri": "Jammu & Kashmir",
    "awadh": "Uttar Pradesh",
    "awadhi": "Uttar Pradesh",
    "lucknowi": "Uttar Pradesh",
}

CATEGORY_KEYWORDS = {
    "pickles": ["pickle", "pickles", "achar", "oorugai", "avakkai", "lonche", "chutney"],
    "sweets": ["sweet", "sweets", "mithai", "halwa", "sandesh", "mysore pak", "ladoo", "laddu", "peda", "barfi", "jalebi"],
    "snacks": ["snack", "snacks", "chips", "murukku", "namkeen", "mixture", "mathri", "khakhra", "bhujia", "crisps", "fryums"],
    "bakery": ["cake", "cakes", "cookie", "cookies", "brownie", "bread", "buns", "bake"],
    "biryani": ["biryani", "pulao", "curry", "sambar", "thali", "meal", "roti", "thepla"],
    "beverages": ["beverage", "beverages", "sharbat", "syrup", "squash", "filter coffee", "masala chai", "tea"]
}

MAJOR_INDIAN_DESTINATIONS = [
    "bangalore", "bengaluru", "chennai", "mumbai", "delhi", "new delhi", 
    "hyderabad", "kolkata", "pune", "ahmedabad", "jaipur", "kochi", 
    "ernakulam", "trivandrum", "thiruvananthapuram", "madurai", "coimbatore",
    "chandigarh", "lucknow", "surat", "nagpur", "indore"
]

def parse_natural_language_query(query_text: str) -> Dict[str, Any]:
    """
    Intelligent natural language query understanding layer:
    Decomposes conversational food discovery requests into structured intent attributes:
    e.g. 'Kerala banana chips under 200' ->
         { product: 'banana chips', cuisine: 'Kerala', state: 'Kerala', max_price: 200, category: 'snacks' }
    """
    text = query_text.lower().strip()
    intent = {
        "raw_query": query_text,
        "product_type": None,
        "category": None,
        "dietary": None,
        "max_price": None,
        "min_price": None,
        "origin_state": None,
        "cuisine": None,
        "destination_location": None,
        "near_me": False,
        "ships_pan_india": False,
        "occasion": None,
        "cravings": [],
        "search_keywords": []
    }

    # 1. Dietary Intent
    if re.search(r'\b(non-veg|non veg|nonveg|chicken|meat|mutton|fish|egg|prawn|seafood)\b', text):
        intent["dietary"] = "NON_VEG"
    elif "jain" in text or "no onion" in text or "no garlic" in text:
        intent["dietary"] = "JAIN"
    elif "vegan" in text or "dairy free" in text or "dairy-free" in text:
        intent["dietary"] = "VEGAN"
    elif re.search(r'\b(pure veg|vegetarian|veg|shakahari)\b', text):
        intent["dietary"] = "VEG"

    # 2. Budget Constraints
    # Pattern: 'between 200 and 500', '200 to 400'
    range_match = re.search(r'(?:between|from)?\s*(?:rs\.?|₹)?\s*(\d+)\s*(?:and|to|-)\s*(?:rs\.?|₹)?\s*(\d+)', text)
    if range_match:
        try:
            intent["min_price"] = float(range_match.group(1))
            intent["max_price"] = float(range_match.group(2))
        except ValueError:
            pass

    # Pattern: 'under 200', 'below 500', 'less than 400', '< 300', 'within 350'
    if not intent["max_price"]:
        max_match = re.search(r'(?:under|below|less than|within|max|<)\s*(?:rs\.?|inr|₹)?\s*(\d+)', text)
        if max_match:
            try:
                intent["max_price"] = float(max_match.group(1))
            except ValueError:
                pass

    # 3. Destination & Delivery Intent
    # Pattern: 'delivered to Chennai', 'available in Bangalore', 'in Mumbai'
    for city in MAJOR_INDIAN_DESTINATIONS:
        if re.search(rf'\b(delivered to|delivery to|in|at|around)\s+{city}\b', text) or f"in {city}" in text or f"to {city}" in text:
            intent["destination_location"] = city.capitalize()
            break

    if "near me" in text or "nearby" in text or "around me" in text:
        intent["near_me"] = True

    if "other states" in text or "across india" in text or "pan india" in text or "delivered from" in text:
        intent["ships_pan_india"] = True

    # 4. Origin & Cuisine Intent
    for key, state_name in CUISINE_STATE_MAP.items():
        if re.search(rf'\b{re.escape(key)}\b', text):
            intent["cuisine"] = key.capitalize()
            intent["origin_state"] = state_name
            break

    # 5. Food Category Intent
    for cat_slug, kws in CATEGORY_KEYWORDS.items():
        for kw in kws:
            if re.search(rf'\b{re.escape(kw)}\b', text):
                intent["category"] = cat_slug
                intent["product_type"] = kw
                break
        if intent["category"]:
            break

    # 6. Occasion & Craving Intent
    if "gift" in text or "gifting" in text or "diwali" in text or "festive" in text:
        intent["occasion"] = "Gifting & Celebration"
    elif "tea time" in text or "chai" in text or "evening" in text:
        intent["occasion"] = "Tea Time & Snacking"

    if "spicy" in text or "hot" in text or "karam" in text or "tikha" in text:
        intent["cravings"].append("Spicy")
    if "sweet" in text or "meetha" in text or "dessert" in text:
        intent["cravings"].append("Sweet")
    if "healthy" in text or "guilt-free" in text or "millet" in text or "jaggery" in text:
        intent["cravings"].append("Healthy & Guilt-Free")

    # 7. Extract remaining keywords
    cleaned = re.sub(r'(?:under|below|less than|pure veg|veg|non-veg|delivered to|available in)\s*(?:rs\.?|inr|₹)?\s*\d*', '', text, flags=re.I)
    stop_words = {'from', 'with', 'for', 'the', 'and', 'in', 'near', 'me', 'of', 'authentic', 'homemade', 'i', 'want', 'find', 'something', 'that', 'can', 'be'}
    tokens = [w.strip() for w in re.split(r'\s+', cleaned) if len(w.strip()) > 2 and w.lower() not in stop_words]
    intent["search_keywords"] = tokens

    return intent

@router.get("/smart", response_model=Dict[str, Any])
def smart_search(
    q: str = Query(..., min_length=1),
    limit: int = 40,
    db: Session = Depends(get_db)
):
    """
    Intelligent food search engine with natural language intent extraction and weighted ranking.
    Searches across products, ingredients, categories, cuisines, and regional seller locations.
    """
    intent = parse_natural_language_query(q)
    
    # Base query for active products from approved sellers
    base_query = db.query(Product).join(SellerProfile).join(Category).filter(
        Product.is_active == True,
        SellerProfile.approval_status == "APPROVED"
    )

    # 1. Strict constraints (if specified)
    if intent["dietary"]:
        base_query = base_query.filter(Product.dietary_type == intent["dietary"])
        
    if intent["max_price"]:
        base_query = base_query.filter(Product.price <= intent["max_price"])
        
    if intent["min_price"]:
        base_query = base_query.filter(Product.price >= intent["min_price"])

    # If asking for pan-India or from other states
    if intent["ships_pan_india"]:
        base_query = base_query.filter(Product.ships_pan_india == True)

    # If destination specified (e.g. 'delivered to Chennai'), product must ship pan-India or be located there
    if intent["destination_location"]:
        dest = intent["destination_location"].lower()
        base_query = base_query.filter(or_(
            Product.ships_pan_india == True,
            SellerProfile.city.ilike(f"%{dest}%")
        ))

    # Retrieve candidate products
    candidates = base_query.all()

    # If strict query yielded zero results, relax the query gracefully so user always gets relevant discovery
    if not candidates and (intent["dietary"] or intent["max_price"]):
        candidates = db.query(Product).join(SellerProfile).join(Category).filter(
            Product.is_active == True,
            SellerProfile.approval_status == "APPROVED"
        ).all()

    # 2. Multi-Signal Weighted Ranking
    query_lower = q.lower().strip()
    ranked_results = []

    for prod in candidates:
        score = 0
        p_title = prod.title.lower()
        p_desc = prod.description.lower()
        p_ing = prod.ingredients.lower()
        p_cuisine = prod.cuisine.lower()
        p_cat_slug = prod.category.slug.lower() if prod.category else ""
        p_cat_name = prod.category.name.lower() if prod.category else ""
        s_brand = prod.seller.brand_name.lower() if prod.seller else ""
        s_state = prod.seller.state.lower() if prod.seller else ""
        s_city = prod.seller.city.lower() if prod.seller else ""

        # A. Exact full title match
        if query_lower in p_title:
            score += 150
        elif p_title in query_lower:
            score += 100

        # B. Category Match (Very High Weight)
        if intent["category"]:
            c_slug = intent["category"].lower()
            if c_slug in p_cat_slug or c_slug in p_cat_name:
                score += 85
            elif c_slug in p_title or c_slug in p_desc:
                score += 45

        # C. Product type keyword in title (e.g. 'chips', 'murukku', 'pickle', 'sandesh', 'pinni')
        if intent["product_type"] and intent["product_type"] in p_title:
            score += 75
        elif intent["product_type"] and intent["product_type"] in p_desc:
            score += 35

        # D. Origin State / Cuisine match
        if intent["origin_state"]:
            state_low = intent["origin_state"].lower()
            if state_low in s_state or state_low in p_cuisine:
                score += 80
            elif intent["origin_state"] in ["Tamil Nadu", "Chettinad"] and "chettinad" in p_cuisine:
                score += 80
        if intent["cuisine"] and (intent["cuisine"].lower() in p_cuisine or intent["cuisine"].lower() in s_state):
            score += 55

        # E. Craving / Occasion boost
        for craving in intent["cravings"]:
            if craving.lower() in p_title or craving.lower() in p_desc or craving.lower() in p_ing:
                score += 40

        # F. Budget adherence
        if intent["max_price"]:
            if prod.price <= intent["max_price"]:
                score += 60
            else:
                # Slight penalty for exceeding budget
                diff = prod.price - intent["max_price"]
                score -= min(50, diff * 0.3)

        # G. Keyword tokens match
        for token in intent["search_keywords"]:
            t = token.lower()
            if t in p_title:
                score += 35
            elif t in p_cuisine or t in p_cat_slug:
                score += 25
            elif t in p_desc or t in p_ing:
                score += 15
            elif t in s_brand or t in s_city:
                score += 15

        # H. Pan-India shipping bonus if cross-state intent
        if intent["ships_pan_india"] and prod.ships_pan_india:
            score += 30

        # I. Platform quality boosts (ratings & engagement)
        rating_boost = (prod.rating or 4.5) * 2
        views_boost = min(8.0, (prod.views_count or 0) / 20.0)
        score += rating_boost + views_boost

        if prod.is_featured:
            score += 5

        ranked_results.append((score, prod))

    # Sort descending by composite score
    ranked_results.sort(key=lambda x: x[0], reverse=True)
    top_products = [item[1] for item in ranked_results[:limit]]

    # 3. AI Smart Gift Box & Dietary Pairing (strictly grounded in real DB products)
    suggested_gift_box = None
    if len(top_products) >= 2:
        # Prefer pairing 2-3 complementary products from the same seller or across top matches
        seller_groups: Dict[int, List[Product]] = {}
        for p in top_products:
            seller_groups.setdefault(p.seller_id, []).append(p)

        chosen_items: List[Product] = []
        same_seller_list = max(seller_groups.values(), key=len)
        if len(same_seller_list) >= 2:
            chosen_items = same_seller_list[:3]
            box_title = f"Curated Box from {chosen_items[0].seller.brand_name}"
        else:
            chosen_items = top_products[:3]
            box_title = f"Pan-India {intent['cuisine'] or intent['dietary'] or 'Artisanal'} Discovery Pairing"

        if intent["max_price"]:
            # Keep combo within reasonable multiple or under budget if possible
            under_budget = [p for p in chosen_items if (p.discount_price or p.price) <= intent["max_price"]]
            if len(under_budget) >= 2:
                chosen_items = under_budget[:3]

        combo_total = round(sum((p.discount_price or p.price) for p in chosen_items), 2)
        suggested_gift_box = {
            "title": box_title,
            "theme": intent["occasion"] or intent["dietary"] or "Curated Homemade Pairing",
            "combo_total": combo_total,
            "same_kitchen": len(same_seller_list) >= 2,
            "items": [ProductOut.model_validate(p) for p in chosen_items],
        }

    return {
        "query": q,
        "extracted_intent": {
            "category": intent["category"],
            "product_type": intent["product_type"],
            "dietary": intent["dietary"],
            "cuisine": intent["cuisine"],
            "origin_state": intent["origin_state"],
            "destination_location": intent["destination_location"],
            "near_me": intent["near_me"],
            "max_budget": intent["max_price"],
            "min_budget": intent["min_price"],
            "occasion": intent["occasion"],
            "cravings": intent["cravings"],
            "ships_pan_india": intent["ships_pan_india"]
        },
        "total_matches": len(top_products),
        "results": [ProductOut.model_validate(p) for p in top_products],
        "suggested_gift_box": suggested_gift_box,
    }
