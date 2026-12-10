from fastapi import APIRouter

from app.schemas.documents import DocumentCompareRequest, DocumentCompareResponse, DocumentQuestionRequest, DocumentQuestionResponse
from app.services.document_comparison import compare_pages
from app.services.document_intelligence import answer_from_document

router = APIRouter()


@router.post("/documents/ask-local", response_model=DocumentQuestionResponse, tags=["documents"])
def ask_local(request: DocumentQuestionRequest) -> DocumentQuestionResponse:
    answer, evidence, insufficient = answer_from_document(request.pages, request.question)
    return DocumentQuestionResponse(answer=answer, evidence=evidence, insufficient_evidence=insufficient)


@router.post("/documents/compare", response_model=DocumentCompareResponse, tags=["documents"])
def compare_local(request: DocumentCompareRequest) -> DocumentCompareResponse:
    return DocumentCompareResponse(changes=compare_pages(request.original, request.revised))
