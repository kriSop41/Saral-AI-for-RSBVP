from starlette.responses import JSONResponse


class UploadSizeLimitMiddleware:
    def __init__(self, app, max_bytes: int, overhead_bytes: int = 1024 * 1024):
        self.app = app
        self.max_request_bytes = max_bytes + overhead_bytes

    async def __call__(self, scope, receive, send):
        if scope["type"] != "http" or scope["path"] != "/api/v1/documents/process" or scope["method"] != "POST":
            return await self.app(scope, receive, send)

        headers = dict(scope["headers"])
        length = headers.get(b"content-length", b"")
        if length.isdigit() and int(length) > self.max_request_bytes:
            response = JSONResponse({"detail": "The upload is too large."}, status_code=413)
            return await response(scope, receive, send)

        received = 0

        async def limited_receive():
            nonlocal received
            message = await receive()
            if message["type"] == "http.request":
                received += len(message.get("body", b""))
                if received > self.max_request_bytes:
                    raise UploadTooLarge
            return message

        try:
            await self.app(scope, limited_receive, send)
        except UploadTooLarge:
            response = JSONResponse({"detail": "The upload is too large."}, status_code=413)
            await response(scope, receive, send)


class UploadTooLarge(Exception):
    pass
