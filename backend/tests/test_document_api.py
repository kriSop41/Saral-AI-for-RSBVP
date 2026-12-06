import asyncio

import pytest
from fastapi import HTTPException

from app.api.v1 import documents


class UploadStub:
    def __init__(self, filename: str, body: bytes):
        self.filename = filename
        self.body = body

    async def read(self, size: int) -> bytes:
        chunk, self.body = self.body[:size], self.body[size:]
        return chunk

    async def close(self) -> None:
        pass


def upload(filename: str, body: bytes) -> UploadStub:
    return UploadStub(filename, body)


def test_upload_route_rejects_unsupported_extension() -> None:
    with pytest.raises(HTTPException) as error:
        asyncio.run(documents.process_upload(upload("notes.txt", b"text"), "en"))
    assert error.value.status_code == 415


def test_upload_route_rejects_empty_files() -> None:
    with pytest.raises(HTTPException) as error:
        asyncio.run(documents.process_upload(upload("empty.pdf", b""), "en"))
    assert error.value.status_code == 400


def test_upload_route_enforces_file_limit(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setattr(documents, "MAX_UPLOAD_BYTES", 8)
    with pytest.raises(HTTPException) as error:
        asyncio.run(documents.process_upload(upload("large.pdf", b"x" * 9), "en"))
    assert error.value.status_code == 413
