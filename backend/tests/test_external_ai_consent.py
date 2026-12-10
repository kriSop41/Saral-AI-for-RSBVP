import asyncio

import pytest
from fastapi import HTTPException

from app.api.v1.chat import chat_about_document
from app.api.v1.summaries import summarize
from app.api.v1.translations import translate
from app.schemas.documents import DocumentChatRequest, DocumentSummaryRequest, DocumentTranslationRequest, ExtractedPage


@pytest.mark.parametrize("call", [
    lambda: summarize(DocumentSummaryRequest(text="sample")),
    lambda: translate(DocumentTranslationRequest(pages=["sample"], target_language="Hindi")),
    lambda: chat_about_document(DocumentChatRequest(pages=[ExtractedPage(page_number=1, text="sample", extraction_method="pdf_text")], question="What is this?")),
])
def test_external_ai_routes_reject_requests_without_consent(call) -> None:
    with pytest.raises(HTTPException) as error:
        asyncio.run(call())
    assert error.value.status_code == 403
