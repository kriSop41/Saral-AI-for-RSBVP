import os

MAX_UPLOAD_BYTES = int(os.getenv("SARAL_MAX_UPLOAD_BYTES", 20 * 1024 * 1024))
MAX_DOCUMENT_PAGES = int(os.getenv("SARAL_MAX_DOCUMENT_PAGES", "50"))
MAX_RENDER_PIXELS = 20_000_000


def cors_origins() -> list[str]:
    return [origin.strip() for origin in os.getenv("SARAL_CORS_ORIGINS", "http://localhost:3000").split(",") if origin.strip()]
