from fastapi import APIRouter
from app.api.v1.documents import router as documents_router
from app.api.v1.summaries import router as summaries_router
from app.api.v1.chat import router as chat_router
from app.api.v1.translations import router as translations_router
from app.api.v1.intelligence import router as intelligence_router

router = APIRouter()
router.include_router(documents_router)
router.include_router(summaries_router)
router.include_router(chat_router)
router.include_router(translations_router)
router.include_router(intelligence_router)
