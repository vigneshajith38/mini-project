import uuid
from pathlib import Path
from fastapi import APIRouter, Depends, File, HTTPException, Request, UploadFile, status
from app.core.security import get_current_seller
from app.models.user import User

router = APIRouter(prefix="/uploads", tags=["Uploads"])

UPLOAD_ROOT = Path(__file__).resolve().parents[2] / "uploads"
PRODUCTS_UPLOAD_DIR = UPLOAD_ROOT / "products"
LOGOS_UPLOAD_DIR = UPLOAD_ROOT / "logos"
FSSAI_DOCS_UPLOAD_DIR = UPLOAD_ROOT / "fssai_docs"
PRODUCTS_UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
LOGOS_UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
FSSAI_DOCS_UPLOAD_DIR.mkdir(parents=True, exist_ok=True)

ALLOWED_EXTENSIONS = {".jpg", ".jpeg", ".png", ".webp", ".gif"}
ALLOWED_DOC_EXTENSIONS = {".jpg", ".jpeg", ".png", ".webp", ".pdf"}
MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024  # 5 MB


def _save_validated_file(
    file: UploadFile,
    content: bytes,
    target_dir: Path,
    subdir_name: str,
    request: Request,
    allowed_exts: set,
    format_error: str,
) -> dict:
    ext = Path(file.filename or "").suffix.lower()
    if ext not in allowed_exts:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=format_error,
        )
    if not content:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Uploaded file is empty.")
    if len(content) > MAX_FILE_SIZE_BYTES:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="File size exceeds 5 MB limit.",
        )

    target_dir.mkdir(parents=True, exist_ok=True)
    filename = f"{uuid.uuid4().hex}{ext}"
    (target_dir / filename).write_bytes(content)

    base_url = str(request.base_url).rstrip("/")
    return {
        "url": f"{base_url}/uploads/{subdir_name}/{filename}",
        "relative_url": f"/uploads/{subdir_name}/{filename}",
        "filename": filename,
    }


@router.post("/logo", status_code=status.HTTP_201_CREATED)
async def upload_store_logo(
    request: Request,
    file: UploadFile = File(...),
):
    """Upload an optional kitchen / store brand logo during Seller Onboarding."""
    content = await file.read()
    return _save_validated_file(
        file, content, LOGOS_UPLOAD_DIR, "logos", request,
        ALLOWED_EXTENSIONS, "Unsupported image format. Please upload JPG, PNG, WEBP, or GIF."
    )


@router.post("/fssai-doc", status_code=status.HTTP_201_CREATED)
async def upload_fssai_document(
    request: Request,
    file: UploadFile = File(...),
):
    """Upload an FSSAI certificate image or PDF when requesting manual Admin FSSAI review."""
    content = await file.read()
    return _save_validated_file(
        file, content, FSSAI_DOCS_UPLOAD_DIR, "fssai_docs", request,
        ALLOWED_DOC_EXTENSIONS, "Unsupported certificate format. Please upload JPG, PNG, WEBP, or PDF."
    )


@router.post("/image", status_code=status.HTTP_201_CREATED)
async def upload_product_image(
    request: Request,
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_seller),
):
    """Upload a product or storefront image and return its served public URL."""
    content = await file.read()
    return _save_validated_file(
        file, content, PRODUCTS_UPLOAD_DIR, "products", request,
        ALLOWED_EXTENSIONS, "Unsupported image format. Please upload JPG, PNG, WEBP, or GIF."
    )
