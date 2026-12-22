from fastapi import APIRouter
from app.api.auth import router as auth_router
from app.api.users import router as users_router
from app.api.sellers import router as sellers_router
from app.api.products import router as products_router
from app.api.categories import router as categories_router
from app.api.reviews import router as reviews_router
from app.api.wishlist import router as wishlist_router
from app.api.analytics import router as analytics_router
from app.api.locations import router as locations_router
from app.api.search import router as search_router
from app.api.admin import router as admin_router
from app.api.reports import router as reports_router
from app.api.uploads import router as uploads_router
from app.api.features import router as features_router

api_router = APIRouter()
api_router.include_router(auth_router)
api_router.include_router(users_router)
api_router.include_router(sellers_router)
api_router.include_router(products_router)
api_router.include_router(categories_router)
api_router.include_router(reviews_router)
api_router.include_router(wishlist_router)
api_router.include_router(analytics_router)
api_router.include_router(locations_router)
api_router.include_router(search_router)
api_router.include_router(admin_router)
api_router.include_router(reports_router)
api_router.include_router(uploads_router)
api_router.include_router(features_router)
