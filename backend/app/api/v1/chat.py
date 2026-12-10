from fastapi import APIRouter, HTTPException
from starlette.concurrency import run_in_threadpool

from app.schemas.documents import DocumentChatRequest, DocumentChatResponse
from app.services.document_chat import answer_document_question
from app.services.summarization import SummaryUnavailableError

router = APIRouter()


@router.post("/documents/chat", response_model=DocumentChatResponse, tags=["documents"])
async def chat_about_document(request: DocumentChatRequest) -> DocumentChatResponse:
    if not request.consent:
        raise HTTPException(status_code=403, detail="Explicit consent is required before sending document text to the external AI service.")
    try:
        answer, evidence, insufficient = await run_in_threadpool(
            answer_document_question, request.pages, request.question, request.language, request.history
        )
    except SummaryUnavailableError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc
    return DocumentChatResponse(answer=answer, evidence=evidence, insufficient_evidence=insufficient)
