import time
from pathlib import Path
from fastapi import FastAPI, Request, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from fastapi.staticfiles import StaticFiles
from fastapi.exceptions import RequestValidationError
from starlette.exceptions import HTTPException as StarletteHTTPException
from sqlalchemy import text
from app.core.config import settings
from app.core.database import engine, Base
from app.api import api_router

# Ensure tables exist
Base.metadata.create_all(bind=engine)

# Safe lightweight column migration for existing SQLite/PostgreSQL tables
def _ensure_schema_columns():
    try:
        from sqlalchemy import inspect
        inspector = inspect(engine)
        tables = set(inspector.get_table_names())
        with engine.begin() as conn:
            if "sellers" in tables:
                seller_cols = {c["name"] for c in inspector.get_columns("sellers")}
                if "aadhaar_number" not in seller_cols:
                    conn.execute(text("ALTER TABLE sellers ADD COLUMN aadhaar_number VARCHAR"))
                if "aadhaar_status" not in seller_cols:
                    conn.execute(text("ALTER TABLE sellers ADD COLUMN aadhaar_status VARCHAR NOT NULL DEFAULT 'NOT_SUBMITTED'"))
                if "fssai_auto_check_summary" not in seller_cols:
                    conn.execute(text("ALTER TABLE sellers ADD COLUMN fssai_auto_check_summary VARCHAR"))
                if "kitchen_photos" not in seller_cols:
                    conn.execute(text("ALTER TABLE sellers ADD COLUMN kitchen_photos TEXT"))
                if "kitchen_video_url" not in seller_cols:
                    conn.execute(text("ALTER TABLE sellers ADD COLUMN kitchen_video_url VARCHAR"))
                if "hygiene_pledge_note" not in seller_cols:
                    conn.execute(text("ALTER TABLE sellers ADD COLUMN hygiene_pledge_note VARCHAR"))
                if "native_cuisine_origin" not in seller_cols:
                    conn.execute(text("ALTER TABLE sellers ADD COLUMN native_cuisine_origin VARCHAR"))

            if "products" in tables:
                prod_cols = {c["name"] for c in inspector.get_columns("products")}
                if "batch_ready_date" not in prod_cols:
                    conn.execute(text("ALTER TABLE products ADD COLUMN batch_ready_date VARCHAR"))
                if "batch_slots_total" not in prod_cols:
                    conn.execute(text("ALTER TABLE products ADD COLUMN batch_slots_total INTEGER"))
                if "batch_slots_remaining" not in prod_cols:
                    conn.execute(text("ALTER TABLE products ADD COLUMN batch_slots_remaining INTEGER"))
                if "batch_note" not in prod_cols:
                    conn.execute(text("ALTER TABLE products ADD COLUMN batch_note VARCHAR"))
                if "clean_badges" not in prod_cols:
                    conn.execute(text("ALTER TABLE products ADD COLUMN clean_badges VARCHAR"))
                if "customization_options" not in prod_cols:
                    conn.execute(text("ALTER TABLE products ADD COLUMN customization_options VARCHAR"))
                if "festival_tag" not in prod_cols:
                    conn.execute(text("ALTER TABLE products ADD COLUMN festival_tag VARCHAR"))
    except Exception as exc:
        print(f"Schema sync notice: {exc}")

_ensure_schema_columns()

app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    description="Backend REST API for Yummora — Premium Nationwide Homemade-Food Marketplace in India",
    openapi_url=f"{settings.API_V1_STR}/openapi.json",
    docs_url="/docs",
    redoc_url="/redoc"
)

# CORS Middleware
origins = settings.BACKEND_CORS_ORIGINS or ["*"]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins if "*" not in origins else ["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Global Custom Exception Handlers
@app.exception_handler(StarletteHTTPException)
async def http_exception_handler(request: Request, exc: StarletteHTTPException):
    return JSONResponse(
        status_code=exc.status_code,
        content={
            "success": False,
            "status_code": exc.status_code,
            "detail": exc.detail,
            "message": exc.detail,
            "path": request.url.path
        }
    )

@app.exception_handler(RequestValidationError)
async def validation_exception_handler(request: Request, exc: RequestValidationError):
    errors = []
    for err in exc.errors():
        field = " -> ".join(str(loc) for loc in err["loc"])
        errors.append(f"{field}: {err['msg']}")
    return JSONResponse(
        status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
        content={
            "success": False,
            "status_code": 422,
            "detail": "; ".join(errors) if errors else "Input validation error",
            "message": "Input validation error",
            "errors": errors,
            "path": request.url.path
        }
    )

@app.exception_handler(Exception)
async def general_exception_handler(request: Request, exc: Exception):
    return JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        content={
            "success": False,
            "status_code": 500,
            "message": "An internal server error occurred.",
            "error_detail": str(exc) if settings.DEBUG else None,
            "path": request.url.path
        }
    )

app.include_router(api_router, prefix=settings.API_V1_STR)

# Serve uploaded product & storefront images
uploads_dir = Path(__file__).resolve().parents[1] / "uploads"
(uploads_dir / "products").mkdir(parents=True, exist_ok=True)
app.mount("/uploads", StaticFiles(directory=str(uploads_dir)), name="uploads")

@app.get("/")
def root():
    return {
        "app": settings.PROJECT_NAME,
        "version": settings.VERSION,
        "environment": settings.ENVIRONMENT,
        "tagline": "Homemade Happiness, Delivered.",
        "api_v1": settings.API_V1_STR,
        "docs": "/docs"
    }

@app.get("/health")
def health():
    """Health probe testing backend process and database connection."""
    db_status = "connected"
    try:
        with engine.connect() as conn:
            conn.execute(text("SELECT 1"))
    except Exception as e:
        db_status = f"unhealthy: {str(e)}"

    return {
        "status": "healthy" if db_status == "connected" else "degraded",
        "app": settings.PROJECT_NAME,
        "version": settings.VERSION,
        "database": db_status,
        "database_engine": engine.name,
        "timestamp": time.time()
    }
