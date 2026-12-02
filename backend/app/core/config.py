import os


def cors_origins() -> list[str]:
    return [origin.strip() for origin in os.getenv("SARAL_CORS_ORIGINS", "http://localhost:3000").split(",") if origin.strip()]
