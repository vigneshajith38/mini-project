"""
Automated KYC & Food Safety (FSSAI) pre-verification utilities.

Provides structural, checksum, and state-code validation for:
1. 14-digit Indian FSSAI Licence / Registration numbers (official FoSCoS state codes).
2. 12-digit Indian Aadhaar ID format + Verhoeff checksum inspection with privacy masking.

Note: These perform structural, state-code, and algorithmic checks; final marketplace
onboarding approval is granted by Yummora Admin.
"""
import re
from typing import Dict, Any, Optional

# Official FSSAI 14-digit Licence/Registration State & UT Codes (digits 2-3)
FSSAI_STATE_CODES: Dict[str, str] = {
    "00": "Central FSSAI Authority",
    "01": "Andhra Pradesh",
    "02": "Arunachal Pradesh",
    "03": "Assam",
    "04": "Bihar",
    "05": "Chhattisgarh",
    "06": "Goa",
    "07": "Gujarat",
    "08": "Haryana",
    "09": "Himachal Pradesh",
    "10": "Jammu & Kashmir",
    "11": "Jharkhand",
    "12": "Karnataka",
    "13": "Kerala",
    "14": "Madhya Pradesh",
    "15": "Maharashtra",
    "16": "Manipur",
    "17": "Meghalaya",
    "18": "Mizoram",
    "19": "Nagaland",
    "20": "Odisha",
    "21": "Punjab",
    "22": "Rajasthan",
    "23": "Sikkim",
    "24": "Tamil Nadu",
    "25": "Tripura",
    "26": "Uttarakhand",
    "27": "Uttar Pradesh",
    "28": "West Bengal",
    "29": "Andaman & Nicobar Islands",
    "30": "Chandigarh",
    "31": "Dadra & Nagar Haveli",
    "32": "Daman & Diu",
    "33": "Delhi",
    "34": "Lakshadweep",
    "35": "Puducherry",
    "36": "Telangana",
    "37": "Ladakh",
}

# Verhoeff tables for Aadhaar checksum check
_D_TABLE = [
    [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
    [1, 2, 3, 4, 0, 6, 7, 8, 9, 5],
    [2, 3, 4, 0, 1, 7, 8, 9, 5, 6],
    [3, 4, 0, 1, 2, 8, 9, 5, 6, 7],
    [4, 0, 1, 2, 3, 9, 5, 6, 7, 8],
    [5, 9, 8, 7, 6, 0, 4, 3, 2, 1],
    [6, 5, 9, 8, 7, 1, 0, 4, 3, 2],
    [7, 6, 5, 9, 8, 2, 1, 0, 4, 3],
    [8, 7, 6, 5, 9, 3, 2, 1, 0, 4],
    [9, 8, 7, 6, 5, 4, 3, 2, 1, 0],
]
_P_TABLE = [
    [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
    [1, 5, 7, 6, 2, 8, 3, 0, 9, 4],
    [5, 8, 0, 3, 7, 9, 6, 1, 4, 2],
    [8, 9, 1, 6, 0, 4, 3, 5, 2, 7],
    [9, 4, 5, 3, 1, 2, 6, 8, 7, 0],
    [4, 2, 8, 6, 5, 7, 3, 9, 0, 1],
    [2, 7, 9, 3, 8, 0, 6, 4, 1, 5],
    [7, 0, 4, 6, 9, 1, 3, 2, 5, 8],
]


def _check_verhoeff(num_str: str) -> bool:
    c = 0
    for i, digit in enumerate(reversed(num_str)):
        c = _D_TABLE[c][_P_TABLE[i % 8][int(digit)]]
    return c == 0


def verify_aadhaar_id(raw_aadhaar: str) -> Dict[str, Any]:
    """
    Validates a 12-digit Indian Aadhaar ID and returns masked value + validation metadata.
    Real Aadhaar numbers contain 12 digits and cannot start with 0 or 1.
    """
    digits = re.sub(r"[\s-]+", "", (raw_aadhaar or "").strip())
    if not re.match(r"^[2-9]\d{11}$", digits):
        return {
            "is_valid": False,
            "masked_aadhaar": None,
            "verhoeff_passed": False,
            "message": "Aadhaar ID must be exactly 12 digits and cannot start with 0 or 1.",
        }

    if len(set(digits)) == 1:
        return {
            "is_valid": False,
            "masked_aadhaar": None,
            "verhoeff_passed": False,
            "message": "Aadhaar ID cannot consist of all identical digits.",
        }

    verhoeff_ok = _check_verhoeff(digits)
    masked = f"XXXX-XXXX-{digits[-4:]}"
    note = (
        f"12-digit Aadhaar format validated (masked {masked}, Verhoeff checksum passed)"
        if verhoeff_ok
        else f"12-digit Aadhaar format validated (masked {masked})"
    )

    return {
        "is_valid": True,
        "masked_aadhaar": masked,
        "verhoeff_passed": verhoeff_ok,
        "status": "FORMAT_VERIFIED",
        "message": note,
    }


def verify_fssai_licence(raw_fssai: str, selected_state: Optional[str] = None) -> Dict[str, Any]:
    """
    Verifies a 14-digit FSSAI Registration / Licence number against the official
    14-digit FoSCoS numbering structure:
      - Digit 1: '1' (State/Central Licence) or '2' (Basic FBO Registration)
      - Digits 2-3: Official FSSAI State/UT Code (00=Central, 01-37=States/UTs)
      - Digits 4-5: Issue Year (11-26 -> 2011-2026)
      - Digits 6-8: Designated/Registering Officer Code
      - Digits 9-14: 6-digit FBO Serial Number (cannot be all zeros)
    """
    digits = re.sub(r"[\s-]+", "", (raw_fssai or "").strip())
    if not re.match(r"^\d{14}$", digits):
        return {
            "is_valid": False,
            "fssai_number": digits,
            "status": "REJECTED",
            "message": "FSSAI number must be exactly 14 numeric digits.",
        }

    if len(set(digits)) == 1 or digits in ("12345678901234", "12345678900000"):
        return {
            "is_valid": False,
            "fssai_number": digits,
            "status": "REJECTED",
            "message": "Invalid FSSAI number: trivial repeating or sequential dummy pattern.",
        }

    prefix = digits[0]
    if prefix not in ("1", "2"):
        return {
            "is_valid": False,
            "fssai_number": digits,
            "status": "REJECTED",
            "message": "Invalid FSSAI prefix: digit 1 must be '1' (Licence) or '2' (Home/Petty Registration).",
        }

    state_code = digits[1:3]
    state_name = FSSAI_STATE_CODES.get(state_code)
    if not state_name:
        return {
            "is_valid": False,
            "fssai_number": digits,
            "status": "REJECTED",
            "message": f"Invalid FSSAI state code '{state_code}' in digits 2-3 (expected 00 for Central or 01-37).",
        }

    if state_code == "00" and prefix != "1":
        return {
            "is_valid": False,
            "fssai_number": digits,
            "status": "REJECTED",
            "message": "Central FSSAI code '00' is only valid for Central Licences (starting with '1').",
        }

    year_two_digits = int(digits[3:5])
    if year_two_digits < 11 or year_two_digits > 26:
        return {
            "is_valid": False,
            "fssai_number": digits,
            "status": "REJECTED",
            "message": f"Invalid FSSAI registration year '{digits[3:5]}' in digits 4-5 (expected 11-26).",
        }

    serial_part = digits[8:14]
    if serial_part == "000000":
        return {
            "is_valid": False,
            "fssai_number": digits,
            "status": "REJECTED",
            "message": "Invalid FSSAI serial number: last 6 digits cannot be all zeros (000000).",
        }

    # Cross-check selected state against FSSAI state code (unless Central Licence 00)
    if selected_state and state_code != "00":
        sel_norm = selected_state.strip().lower()
        code_norm = state_name.lower()
        if sel_norm != code_norm and sel_norm not in code_norm and code_norm not in sel_norm:
            return {
                "is_valid": False,
                "fssai_number": digits,
                "status": "REJECTED",
                "state_code": state_code,
                "state_name": state_name,
                "message": (
                    f"State mismatch: FSSAI code '{state_code}' belongs to {state_name}, "
                    f"which does not match your selected kitchen state ({selected_state})."
                ),
            }

    licence_type = (
        "FSSAI Basic Registration (Home Kitchen / Petty FBO)"
        if prefix == "2"
        else ("FSSAI Central Food Licence" if state_code == "00" else "FSSAI State Food Business Licence")
    )
    issue_year = f"20{digits[3:5]}"
    authority_code = digits[5:8]
    summary = (
        f"Verified 14-digit FSSAI structure: {licence_type}, "
        f"Jurisdiction: {state_name} (Code {state_code}), Issued: {issue_year}, Authority: {authority_code}."
    )

    return {
        "is_valid": True,
        "fssai_number": digits,
        "status": "VERIFIED",
        "licence_type": licence_type,
        "state_code": state_code,
        "state_name": state_name,
        "issue_year": issue_year,
        "summary": summary,
        "message": summary,
    }
