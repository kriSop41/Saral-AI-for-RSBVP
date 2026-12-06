import asyncio

from app.core.request_limits import UploadSizeLimitMiddleware


def test_chunked_upload_body_is_limited() -> None:
    async def run() -> list[dict]:
        received = False
        sent: list[dict] = []

        async def app(scope, receive, send):
            await receive()

        async def receive():
            nonlocal received
            if received:
                return {"type": "http.disconnect"}
            received = True
            return {"type": "http.request", "body": b"x" * 12, "more_body": False}

        async def send(message):
            sent.append(message)

        scope = {"type": "http", "method": "POST", "path": "/api/v1/documents/process", "headers": []}
        await UploadSizeLimitMiddleware(app, max_bytes=8, overhead_bytes=2)(scope, receive, send)
        return sent

    response = asyncio.run(run())
    assert response[0]["status"] == 413
    assert b"too large" in response[1]["body"]


def test_content_length_is_rejected_before_reading_body() -> None:
    async def run() -> list[dict]:
        called = False
        sent: list[dict] = []

        async def app(scope, receive, send):
            nonlocal called
            called = True

        async def receive():
            raise AssertionError("oversized request body must not be read")

        async def send(message):
            sent.append(message)

        scope = {
            "type": "http",
            "method": "POST",
            "path": "/api/v1/documents/process",
            "headers": [(b"content-length", b"11")],
        }
        await UploadSizeLimitMiddleware(app, max_bytes=8, overhead_bytes=2)(scope, receive, send)
        assert not called
        return sent

    response = asyncio.run(run())
    assert response[0]["status"] == 413
