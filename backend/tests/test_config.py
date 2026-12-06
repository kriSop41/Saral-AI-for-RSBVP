from app.core.config import cors_origins


def test_localhost_and_loopback_origins_are_allowed_by_default(monkeypatch) -> None:
    monkeypatch.delenv("SARAL_CORS_ORIGINS", raising=False)
    assert cors_origins() == ["http://localhost:3000", "http://127.0.0.1:3000"]
