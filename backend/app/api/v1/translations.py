from fastapi import APIRouter, HTTPException
from starlette.concurrency import run_in_threadpool

from app.schemas.documents import DocumentTranslationRequest, DocumentTranslationResponse
from app.services.document_translation import translate_pages
from app.services.summarization import SummaryUnavailableError

router = APIRouter()


@router.post("/documents/translate", response_model=DocumentTranslationResponse, tags=["documents"])
async def translate(request: DocumentTranslationRequest) -> DocumentTranslationResponse:
    if not request.consent:
        raise HTTPException(status_code=403, detail="Explicit consent is required before sending document text to the external AI service.")
    try:
        pages, pdf = await run_in_threadpool(translate_pages, request.pages, request.target_language, request.make_pdf)
    except SummaryUnavailableError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc
    return DocumentTranslationResponse(pages=pages, pdf_base64=pdf)
