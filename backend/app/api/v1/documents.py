from pathlib import PurePosixPath
from typing import Literal

from fastapi import APIRouter, File, Form, HTTPException, Request, UploadFile
from starlette.concurrency import run_in_threadpool

from app.core.config import MAX_UPLOAD_BYTES
from app.schemas.documents import DocumentProcessingResponse
from app.services.document_processing import (
    DocumentProcessingError,
    OCRUnavailableError,
    process_document,
)

router = APIRouter()
CHUNK_SIZE = 64 * 1024
ALLOWED_EXTENSIONS = {"pdf", "png", "jpg", "jpeg"}


@router.post("/documents/process", response_model=DocumentProcessingResponse, tags=["documents"])
async def process_upload(
    request: Request,
    file: UploadFile = File(...),
    language: Literal["en", "hi"] = Form("en"),
) -> DocumentProcessingResponse:
    content_length = request.headers.get("content-length")
    if content_length and content_length.isdigit() and int(content_length) > MAX_UPLOAD_BYTES + 1024 * 1024:
        raise HTTPException(status_code=413, detail="The upload is too large.")
    filename = PurePosixPath((file.filename or "").replace("\\", "/")).name
    extension = filename.rsplit(".", 1)[-1].lower() if "." in filename else ""
    if extension not in ALLOWED_EXTENSIONS:
        raise HTTPException(status_code=415, detail="Upload a PDF, PNG, JPG, or JPEG file.")
    if not filename or len(filename) > 255:
        raise HTTPException(status_code=400, detail="The filename is missing or too long.")

    data = bytearray()
    while chunk := await file.read(CHUNK_SIZE):
        data.extend(chunk)
        if len(data) > MAX_UPLOAD_BYTES:
            await file.close()
            raise HTTPException(status_code=413, detail="The file exceeds the configured upload limit.")
    await file.close()
    if not data:
        raise HTTPException(status_code=400, detail="The uploaded file is empty.")

    try:
        return await run_in_threadpool(process_document, bytes(data), filename, language)
    except OCRUnavailableError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc
    except DocumentProcessingError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc
