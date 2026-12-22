from typing import List, Dict, Optional, Any
from fastapi import APIRouter, Depends, Query, HTTPException
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.models.seller import SellerProfile

router = APIRouter(prefix="/locations", tags=["Locations"])

# Comprehensive Indian States & UTs catalog
ALL_INDIAN_STATES = [
    "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh", 
    "Goa", "Gujarat", "Haryana", "Himachal Pradesh", "Jharkhand", 
    "Karnataka", "Kerala", "Madhya Pradesh", "Maharashtra", "Manipur", 
    "Meghalaya", "Mizoram", "Nagaland", "Odisha", "Punjab", 
    "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana", "Tripura", 
    "Uttar Pradesh", "Uttarakhand", "West Bengal", "Delhi", "Jammu & Kashmir", 
    "Ladakh", "Puducherry", "Chandigarh"
]

PINCODE_PREFIX_DIRECTORY = {
    "11": {"state": "Delhi", "city": "New Delhi"},
    "12": {"state": "Haryana", "city": "Gurugram / Faridabad"},
    "13": {"state": "Haryana", "city": "Ambala / Panipat"},
    "14": {"state": "Punjab", "city": "Amritsar / Ludhiana"},
    "16": {"state": "Chandigarh", "city": "Chandigarh"},
    "17": {"state": "Himachal Pradesh", "city": "Shimla"},
    "18": {"state": "Jammu & Kashmir", "city": "Jammu / Srinagar"},
    "20": {"state": "Uttar Pradesh", "city": "Noida / Ghaziabad"},
    "22": {"state": "Uttar Pradesh", "city": "Lucknow"},
    "24": {"state": "Uttarakhand", "city": "Dehradun"},
    "30": {"state": "Rajasthan", "city": "Jaipur"},
    "31": {"state": "Rajasthan", "city": "Udaipur"},
    "34": {"state": "Rajasthan", "city": "Jodhpur"},
    "36": {"state": "Gujarat", "city": "Rajkot"},
    "38": {"state": "Gujarat", "city": "Ahmedabad"},
    "39": {"state": "Gujarat", "city": "Surat / Vadodara"},
    "40": {"state": "Maharashtra", "city": "Mumbai"},
    "41": {"state": "Maharashtra", "city": "Pune"},
    "44": {"state": "Maharashtra", "city": "Nagpur"},
    "50": {"state": "Telangana", "city": "Hyderabad"},
    "52": {"state": "Andhra Pradesh", "city": "Vijayawada"},
    "53": {"state": "Andhra Pradesh", "city": "Visakhapatnam"},
    "56": {"state": "Karnataka", "city": "Bengaluru"},
    "57": {"state": "Karnataka", "city": "Mangaluru / Udupi"},
    "60": {"state": "Tamil Nadu", "city": "Chennai"},
    "62": {"state": "Tamil Nadu", "city": "Madurai / Karaikudi"},
    "63": {"state": "Tamil Nadu", "city": "Coimbatore / Salem"},
    "64": {"state": "Tamil Nadu", "city": "Coimbatore"},
    "67": {"state": "Kerala", "city": "Kozhikode / Kannur"},
    "68": {"state": "Kerala", "city": "Kochi / Ernakulam"},
    "69": {"state": "Kerala", "city": "Thiruvananthapuram"},
    "70": {"state": "West Bengal", "city": "Kolkata"},
    "71": {"state": "West Bengal", "city": "Howrah"},
    "73": {"state": "West Bengal", "city": "Siliguri / Darjeeling"},
    "78": {"state": "Assam", "city": "Guwahati"},
    "80": {"state": "Bihar", "city": "Patna"},
}

@router.get("/states")
def get_available_states(db: Session = Depends(get_db)) -> List[Dict[str, Any]]:
    """Returns all Indian states indicating where active approved home kitchens exist."""
    active_state_rows = (
        db.query(SellerProfile.state)
        .filter(SellerProfile.approval_status == "APPROVED")
        .distinct()
        .all()
    )
    active_states = {r[0] for r in active_state_rows if r[0]}

    result = []
    for s in sorted(ALL_INDIAN_STATES):
        count = (
            db.query(SellerProfile)
            .filter(
                SellerProfile.approval_status == "APPROVED",
                SellerProfile.state.ilike(f"%{s}%"),
            )
            .count()
        )
        result.append({
            "name": s,
            "has_sellers": s in active_states or count > 0,
            "seller_count": count
        })
    return sorted(result, key=lambda x: (x["seller_count"] == 0, x["name"]))

@router.get("/summary")
def get_locations_summary(db: Session = Depends(get_db)):
    """Returns structured hierarchy of states, cities and pincodes with active approved artisans."""
    sellers = db.query(SellerProfile).filter(SellerProfile.approval_status == "APPROVED").all()
    data = {}
    for s in sellers:
        state = s.state
        if state not in data:
            data[state] = {"cities": set(), "localities": set(), "pincodes": set(), "seller_count": 0}
        if s.city:
            data[state]["cities"].add(s.city)
        if s.locality:
            data[state]["localities"].add(s.locality)
        if s.pincode:
            data[state]["pincodes"].add(s.pincode)
        data[state]["seller_count"] += 1
        
    formatted = []
    for state, info in data.items():
        formatted.append({
            "state": state,
            "cities": sorted(list(info["cities"])),
            "localities": sorted(list(info["localities"])),
            "pincodes": sorted(list(info["pincodes"])),
            "seller_count": info["seller_count"]
        })
    return sorted(formatted, key=lambda x: x["seller_count"], reverse=True)

@router.get("/pincode/{pincode}")
def lookup_pincode(pincode: str, db: Session = Depends(get_db)):
    """
    Look up Indian PIN code to resolve locality, city and state.
    Checks active sellers database first, then standard prefix directory.
    """
    clean_pin = pincode.strip().replace(" ", "")
    if len(clean_pin) != 6 or not clean_pin.isdigit():
        raise HTTPException(status_code=400, detail="Please enter a valid 6-digit Indian PIN code")

    # 1. Exact match in active sellers
    seller_match = db.query(SellerProfile).filter(SellerProfile.pincode == clean_pin).first()
    if seller_match:
        return {
            "pincode": clean_pin,
            "city": seller_match.city,
            "district": seller_match.district or seller_match.city,
            "state": seller_match.state,
            "locality": seller_match.locality,
            "active_kitchens_present": True
        }

    # 2. Lookup in standard prefix directory
    prefix = clean_pin[:2]
    if prefix in PINCODE_PREFIX_DIRECTORY:
        meta = PINCODE_PREFIX_DIRECTORY[prefix]
        # Count if kitchens exist in that state
        kitchens = db.query(SellerProfile).filter(SellerProfile.state.ilike(f"%{meta['state']}%")).count()
        return {
            "pincode": clean_pin,
            "city": meta["city"].split("/")[0].strip(),
            "district": meta["city"],
            "state": meta["state"],
            "locality": None,
            "active_kitchens_present": kitchens > 0
        }

    return {
        "pincode": clean_pin,
        "city": "Unknown",
        "district": "Unknown",
        "state": "All India",
        "locality": None,
        "active_kitchens_present": False
    }
