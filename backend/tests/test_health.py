from app.main import app
from app.schemas.health import HealthResponse


def test_health_returns_operational_status() -> None:
    route = next(route for route in app.routes if getattr(route, "path", None) == "/api/health")
    assert route.methods == {"GET"}
    assert route.endpoint() == HealthResponse(status="ok", service="saral-ai-api")
