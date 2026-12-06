import os

MAX_UPLOAD_BYTES = int(os.getenv("SARAL_MAX_UPLOAD_BYTES", 20 * 1024 * 1024))
MAX_DOCUMENT_PAGES = int(os.getenv("SARAL_MAX_DOCUMENT_PAGES", "50"))
MAX_RENDER_PIXELS = 20_000_000
OPENAI_API_KEY = os.getenv("OPENAI_API_KEY", "")
OPENAI_MODEL = os.getenv("SARAL_OPENAI_MODEL", "gpt-6-luna")


def cors_origins() -> list[str]:
    default_origins = "http://localhost:3000,http://127.0.0.1:3000"
    return [origin.strip() for origin in os.getenv("SARAL_CORS_ORIGINS", default_origins).split(",") if origin.strip()]
