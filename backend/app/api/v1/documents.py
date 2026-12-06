from pathlib import PurePosixPath
from typing import Literal

from fastapi import APIRouter, File, Form, HTTPException, UploadFile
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
    file: UploadFile = File(...),
    language: Literal["en", "hi"] = Form("en"),
) -> DocumentProcessingResponse:
    filename = PurePosixPath((file.filename or "").replace("\\", "/")).name
    extension = filename.rsplit(".", 1)[-1].lower() if "." in filename else ""
    if not filename or len(filename) > 255:
        raise HTTPException(status_code=400, detail="The filename is missing or too long.")
    if extension not in ALLOWED_EXTENSIONS:
        raise HTTPException(status_code=415, detail="Upload a PDF, PNG, JPG, or JPEG file.")

    data = bytearray()
    while chunk := await file.read(CHUNK_SIZE):
        data.extend(chunk)
        if len(data) > MAX_UPLOAD_BYTES:
            await file.close()
            raise HTTPException(status_code=413, detail="This file is too large. Choose a smaller file.")
    await file.close()
    if not data:
        raise HTTPException(status_code=400, detail="This file is empty. Choose another file.")

    try:
        return await run_in_threadpool(process_document, bytes(data), filename, language)
    except OCRUnavailableError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc
    except DocumentProcessingError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc
