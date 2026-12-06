from fastapi import APIRouter, HTTPException
from starlette.concurrency import run_in_threadpool

from app.schemas.documents import DocumentSummaryRequest, DocumentSummaryResponse
from app.services.summarization import SummaryUnavailableError, summarize_document

router = APIRouter()


@router.post("/documents/summarize", response_model=DocumentSummaryResponse, tags=["documents"])
async def summarize(request: DocumentSummaryRequest) -> DocumentSummaryResponse:
    try:
        summary = await run_in_threadpool(summarize_document, request.text, request.language)
    except SummaryUnavailableError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc
    return DocumentSummaryResponse(summary=summary)
