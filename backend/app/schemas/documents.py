from typing import Literal

from pydantic import BaseModel, Field


class ExtractedPage(BaseModel):
    page_number: int
    text: str
    extraction_method: Literal["pdf_text", "ocr"]
    detected_language: str | None = None


class DocumentProcessingResponse(BaseModel):
    filename: str
    document_type: Literal["pdf", "png", "jpg", "jpeg"]
    number_of_pages: int
    pages: list[ExtractedPage]
    processing_status: Literal["completed", "completed_with_warnings"]
    warnings: list[str] = Field(default_factory=list)


class DocumentSummaryRequest(BaseModel):
    text: str = Field(min_length=1, max_length=20_000)
    language: Literal["en", "hi"] = "en"


class DocumentSummaryResponse(BaseModel):
    summary: str


class DocumentChatMessage(BaseModel):
    role: Literal["user", "assistant"]
    content: str = Field(min_length=1, max_length=2_000)


class DocumentChatRequest(BaseModel):
    document_text: str = Field(min_length=1, max_length=20_000)
    question: str = Field(min_length=1, max_length=1_000)
    language: Literal["en", "hi"] = "en"
    history: list[DocumentChatMessage] = Field(default_factory=list, max_length=8)


class DocumentChatResponse(BaseModel):
    answer: str


class DocumentTranslationRequest(BaseModel):
    pages: list[str] = Field(min_length=1, max_length=50)
    target_language: Literal["Hindi", "Bengali", "Tamil", "Telugu", "Marathi", "Gujarati", "Kannada", "Malayalam", "Punjabi", "Urdu"]
    make_pdf: bool = False


class DocumentTranslationResponse(BaseModel):
    pages: list[str]
    pdf_base64: str | None = None
