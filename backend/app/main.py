from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import cors_origins
from app.core.config import MAX_UPLOAD_BYTES
from app.core.request_limits import UploadSizeLimitMiddleware
from app.schemas.health import HealthResponse
from app.api.v1.router import router as v1_router

app = FastAPI(title="SARAL AI API", version="0.1.0")
app.add_middleware(UploadSizeLimitMiddleware, max_bytes=MAX_UPLOAD_BYTES)
app.add_middleware(
    CORSMiddleware,
    allow_origins=cors_origins(),
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allow_headers=["Authorization", "Content-Type"],
)
app.include_router(v1_router, prefix="/api/v1")


@app.get("/api/health", response_model=HealthResponse, tags=["health"])
def health() -> HealthResponse:
    return HealthResponse(status="ok", service="saral-ai-api")
