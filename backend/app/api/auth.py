import os
import re
import secrets
from datetime import datetime, timedelta
from typing import Optional
from pydantic import BaseModel
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.core.security import (
    verify_password, get_password_hash, create_access_token,
    get_current_user
)
from app.models.user import User, UserRole
from app.models.seller import SellerProfile, FSSAIStatus, SellerApprovalStatus
from app.models.unique_features import PasswordResetToken
from app.schemas.user import (
    UserCreate, UserLogin, UserOut, Token, SellerRegisterRequest, SellerSummaryOut
)
from app.utils.kyc_verification import verify_aadhaar_id, verify_fssai_licence

router = APIRouter(prefix="/auth", tags=["Authentication"])


class KYCPrecheckRequest(BaseModel):
    aadhaar_number: Optional[str] = None
    fssai_number: Optional[str] = None
    full_name: Optional[str] = None
    state: Optional[str] = None


class ForgotPasswordRequest(BaseModel):
    email: str
    phone: str


class ResetPasswordRequest(BaseModel):
    email: str
    reset_code: str
    new_password: str


class ChangePasswordRequest(BaseModel):
    current_password: str
    new_password: str


def _last10_digits(val: Optional[str]) -> str:
    digits = re.sub(r"\D", "", val or "")
    return digits[-10:] if len(digits) >= 10 else digits


@router.post("/forgot-password")
def forgot_password(payload: ForgotPasswordRequest, db: Session = Depends(get_db)):
    """
    Verifies account email + registered phone/WhatsApp number and issues a 15-minute
    6-digit verification code to reset the password (usable for seller & customer accounts).
    """
    email_norm = payload.email.lower().strip()
    phone_norm = _last10_digits(payload.phone)
    if not email_norm or len(phone_norm) < 8:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Please enter your registered email address and mobile/WhatsApp number.",
        )

    user = db.query(User).filter(User.email == email_norm).first()
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="No account found with that email address.",
        )

    known_phones = {_last10_digits(user.phone)}
    if user.seller_profile and user.seller_profile.whatsapp_number:
        known_phones.add(_last10_digits(user.seller_profile.whatsapp_number))
    known_phones.discard("")

    if known_phones and phone_norm not in known_phones:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="The mobile/WhatsApp number does not match our records for this account.",
        )

    # Invalidate prior unused tokens for this user
    db.query(PasswordResetToken).filter(
        PasswordResetToken.user_id == user.id,
        PasswordResetToken.is_used == False,
    ).update({"is_used": True})

    raw_code = f"{secrets.randbelow(900000) + 100000}"
    token_row = PasswordResetToken(
        user_id=user.id,
        code_hash=get_password_hash(raw_code),
        expires_at=datetime.utcnow() + timedelta(minutes=15),
        is_used=False,
    )
    db.add(token_row)
    db.commit()

    resp = {
        "ok": True,
        "message": "Identity verified! Enter the 6-digit verification code to set your new password (valid for 15 minutes).",
    }
    # When external SMTP/SMS gateway is not configured in local/dev, return the verified code directly
    if os.getenv("ENVIRONMENT", "development").lower() != "production" or not os.getenv("SMTP_HOST"):
        resp["reset_code"] = raw_code
    return resp


@router.post("/reset-password")
def reset_password(payload: ResetPasswordRequest, db: Session = Depends(get_db)):
    email_norm = payload.email.lower().strip()
    code_clean = re.sub(r"\s+", "", (payload.reset_code or "").strip())
    if len(payload.new_password or "") < 6:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="New password must be at least 6 characters long.",
        )

    user = db.query(User).filter(User.email == email_norm).first()
    if not user:
        raise HTTPException(status_code=404, detail="Account not found.")

    active_tokens = (
        db.query(PasswordResetToken)
        .filter(
            PasswordResetToken.user_id == user.id,
            PasswordResetToken.is_used == False,
            PasswordResetToken.expires_at >= datetime.utcnow(),
        )
        .order_by(PasswordResetToken.id.desc())
        .all()
    )
    matched_token = next((t for t in active_tokens if verify_password(code_clean, t.code_hash)), None)
    if not matched_token:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid or expired 6-digit reset code. Please request a new code.",
        )

    user.hashed_password = get_password_hash(payload.new_password)
    matched_token.is_used = True
    db.commit()

    return {
        "ok": True,
        "message": "Password reset successfully! You can now sign in with your new password.",
    }


@router.post("/change-password")
def change_password(
    payload: ChangePasswordRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if not verify_password(payload.current_password, current_user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Current password is incorrect.",
        )
    if len(payload.new_password or "") < 6:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="New password must be at least 6 characters long.",
        )
    current_user.hashed_password = get_password_hash(payload.new_password)
    db.commit()
    return {"ok": True, "message": "Password updated successfully."}


@router.post("/verify-kyc")
def verify_seller_kyc_fields(payload: KYCPrecheckRequest, db: Session = Depends(get_db)):
    """Automatically validates 12-digit Aadhaar ID format and 14-digit FSSAI licence structure."""
    result = {}
    if payload.aadhaar_number is not None:
        result["aadhaar"] = verify_aadhaar_id(payload.aadhaar_number)
    if payload.fssai_number is not None:
        fssai_res = verify_fssai_licence(payload.fssai_number, selected_state=payload.state)
        if fssai_res.get("is_valid") and db is not None:
            digits = fssai_res["fssai_number"]
            existing_seller = (
                db.query(SellerProfile)
                .filter(SellerProfile.fssai_number == digits)
                .first()
            )
            if existing_seller and existing_seller.user:
                fssai_res["is_valid"] = False
                fssai_res["status"] = "REJECTED"
                fssai_res["holder_name"] = existing_seller.user.full_name
                fssai_res["kitchen_name"] = existing_seller.brand_name
                fssai_res["already_registered"] = True
                fssai_res["holder_source"] = "Existing Registered Yummora FBO"
                fssai_res["message"] = (
                    f"This 14-digit FSSAI number is already registered with '{existing_seller.brand_name}'. "
                    "Please enter your own FSSAI registration number."
                )
            elif payload.full_name and payload.full_name.strip():
                fssai_res["holder_name"] = payload.full_name.strip()
                fssai_res["already_registered"] = False
                fssai_res["holder_source"] = "Applicant Name (14-Digit FoSCoS Verified)"
            else:
                fssai_res["holder_name"] = None
                fssai_res["already_registered"] = False
                fssai_res["holder_source"] = "14-Digit FoSCoS Structure Verified"
        result["fssai"] = fssai_res
    return result

def slugify(text: str) -> str:
    text = text.lower().strip()
    text = re.sub(r'[^\w\s-]', '', text)
    text = re.sub(r'[\s_-]+', '-', text)
    return text.strip('-')

@router.post("/register", response_model=Token, status_code=status.HTTP_201_CREATED)
def register(user_in: UserCreate, db: Session = Depends(get_db)):
    existing = db.query(User).filter(User.email == user_in.email.lower().strip()).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="A user with this email address already exists."
        )
        
    role = user_in.role if user_in.role in [r.value for r in UserRole] else UserRole.CUSTOMER.value
    user = User(
        email=user_in.email.lower().strip(),
        full_name=user_in.full_name.strip(),
        phone=user_in.phone.strip() if user_in.phone else None,
        hashed_password=get_password_hash(user_in.password),
        role=role,
        is_active=True
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    
    access_token = create_access_token(subject=user.id)
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": UserOut.model_validate(user)
    }

@router.post("/login", response_model=Token)
def login(login_in: UserLogin, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == login_in.email.lower().strip()).first()
    if not user or not verify_password(login_in.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password."
        )
    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Your account is currently inactive."
        )
        
    access_token = create_access_token(subject=user.id)
    user_out = UserOut.model_validate(user)
    if user.seller_profile:
        user_out.seller_profile = SellerSummaryOut(
            id=user.seller_profile.id,
            brand_name=user.seller_profile.brand_name,
            owner_name=user.full_name,
            slug=user.seller_profile.slug,
            fssai_status=user.seller_profile.fssai_status,
            fssai_number=user.seller_profile.fssai_number,
            fssai_auto_check_summary=user.seller_profile.fssai_auto_check_summary,
            aadhaar_number=user.seller_profile.aadhaar_number,
            aadhaar_status=user.seller_profile.aadhaar_status,
            approval_status=user.seller_profile.approval_status,
            is_verified_by_yummora=user.seller_profile.is_verified_by_yummora,
            whatsapp_number=user.seller_profile.whatsapp_number,
            city=user.seller_profile.city,
            state=user.seller_profile.state,
        )
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": user_out
    }

@router.get("/me", response_model=UserOut)
def get_current_user_profile(current_user: User = Depends(get_current_user)):
    user_out = UserOut.model_validate(current_user)
    if current_user.seller_profile:
        user_out.seller_profile = SellerSummaryOut(
            id=current_user.seller_profile.id,
            brand_name=current_user.seller_profile.brand_name,
            owner_name=current_user.full_name,
            slug=current_user.seller_profile.slug,
            fssai_status=current_user.seller_profile.fssai_status,
            fssai_number=current_user.seller_profile.fssai_number,
            fssai_auto_check_summary=current_user.seller_profile.fssai_auto_check_summary,
            aadhaar_number=current_user.seller_profile.aadhaar_number,
            aadhaar_status=current_user.seller_profile.aadhaar_status,
            approval_status=current_user.seller_profile.approval_status,
            is_verified_by_yummora=current_user.seller_profile.is_verified_by_yummora,
            whatsapp_number=current_user.seller_profile.whatsapp_number,
            city=current_user.seller_profile.city,
            state=current_user.seller_profile.state,
        )
    return user_out

@router.post("/seller-register", response_model=Token, status_code=status.HTTP_201_CREATED)
def register_seller(seller_in: SellerRegisterRequest, db: Session = Depends(get_db)):
    """
    Registers a new seller account:
    1. Validates 12-digit Aadhaar ID and stores masked Aadhaar KYC.
    2. Automatically validates 14-digit FSSAI Licence/Registration number and marks FSSAI as VERIFIED.
       - Without passing automatic FSSAI verification, Admin does NOT receive a Store Approval request.
       - If automatic verification didn't work out and seller_in.manual_fssai_fallback is True,
         the application is routed to the Admin Manual FSSAI Verification Queue (approval_status=AWAITING_FSSAI).
    3. When FSSAI is VERIFIED, sets seller approval_status to PENDING for Yummora Admin Store Approval.
    """
    existing = db.query(User).filter(User.email == seller_in.email.lower().strip()).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="A user with this email address already exists."
        )

    aadhaar_res = verify_aadhaar_id(seller_in.aadhaar_number)
    if not aadhaar_res["is_valid"]:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=aadhaar_res["message"]
        )

    fssai_digits = re.sub(r"[\s-]+", "", (seller_in.fssai_number or "").strip())
    if not re.match(r"^\d{14}$", fssai_digits):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="FSSAI number must be exactly 14 numeric digits."
        )

    duplicate_fssai = db.query(SellerProfile).filter(
        SellerProfile.fssai_number == fssai_digits
    ).first()
    if duplicate_fssai:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="This 14-digit FSSAI licence number is already registered with another kitchen."
        )

    fssai_res = verify_fssai_licence(fssai_digits, selected_state=seller_in.state)
    if not fssai_res["is_valid"]:
        if not seller_in.manual_fssai_fallback:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=(
                    f"FSSAI verification did not pass: {fssai_res['message']} "
                    "Complete FSSAI verification before sending a store approval request, or use the Manual Admin FSSAI Review fallback."
                )
            )
        # Fallback path: Admin will manually verify FSSAI first; NO Store Approval request is created yet
        final_fssai_status = FSSAIStatus.UNDER_REVIEW.value
        final_approval_status = SellerApprovalStatus.AWAITING_FSSAI.value
        reason_suffix = f" | Seller note: {seller_in.fssai_fallback_reason.strip()}" if seller_in.fssai_fallback_reason and seller_in.fssai_fallback_reason.strip() else ""
        final_fssai_summary = f"Automatic FSSAI check did not pass ({fssai_res['message']}). Submitted for Admin manual FSSAI verification.{reason_suffix}"
        final_notes = f"{final_fssai_summary} | {aadhaar_res['message']}"
    else:
        final_fssai_status = FSSAIStatus.VERIFIED.value
        final_approval_status = SellerApprovalStatus.PENDING.value
        final_fssai_summary = fssai_res["summary"]
        final_notes = f"{fssai_res['summary']} | {aadhaar_res['message']}. Awaiting Yummora Admin approval."

    base_slug = slugify(seller_in.store_name)
    slug = base_slug
    counter = 1
    while db.query(SellerProfile).filter(SellerProfile.slug == slug).first():
        slug = f"{base_slug}-{counter}"
        counter += 1

    # 1. Create User
    user = User(
        email=seller_in.email.lower().strip(),
        full_name=seller_in.full_name.strip(),
        phone=seller_in.phone.strip(),
        hashed_password=get_password_hash(seller_in.password),
        role=UserRole.SELLER.value,
        is_active=True
    )
    db.add(user)
    db.commit()
    db.refresh(user)

    # 2. Create SellerProfile with either auto-verified FSSAI (-> PENDING Store Approval)
    #    or Manual FSSAI Fallback (-> UNDER_REVIEW FSSAI + AWAITING_FSSAI)
    seller = SellerProfile(
        user_id=user.id,
        brand_name=seller_in.store_name.strip(),
        slug=slug,
        tagline=seller_in.tagline,
        bio=seller_in.bio,
        profile_image=seller_in.profile_image.strip() if seller_in.profile_image else None,
        whatsapp_number=seller_in.whatsapp_number.strip(),
        state=seller_in.state.strip(),
        district=seller_in.district.strip(),
        city=seller_in.city.strip(),
        locality=seller_in.locality,
        pincode=seller_in.pincode.strip(),
        address_line=seller_in.address_line,
        aadhaar_number=aadhaar_res["masked_aadhaar"],
        aadhaar_status=aadhaar_res["status"],
        fssai_number=fssai_digits,
        fssai_status=final_fssai_status,
        fssai_auto_check_summary=final_fssai_summary,
        fssai_document_url=seller_in.fssai_document_url.strip() if seller_in.fssai_document_url else None,
        approval_status=final_approval_status,
        is_verified_by_yummora=False,
        verification_notes=final_notes
    )
    db.add(seller)
    db.commit()
    db.refresh(seller)

    access_token = create_access_token(subject=user.id)
    user_out = UserOut.model_validate(user)
    user_out.seller_profile = SellerSummaryOut(
        id=seller.id,
        brand_name=seller.brand_name,
        owner_name=user.full_name,
        slug=seller.slug,
        fssai_status=seller.fssai_status,
        fssai_number=seller.fssai_number,
        fssai_auto_check_summary=seller.fssai_auto_check_summary,
        aadhaar_number=seller.aadhaar_number,
        aadhaar_status=seller.aadhaar_status,
        approval_status=seller.approval_status,
        is_verified_by_yummora=seller.is_verified_by_yummora,
        whatsapp_number=seller.whatsapp_number,
        city=seller.city,
        state=seller.state,
    )

    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": user_out
    }
