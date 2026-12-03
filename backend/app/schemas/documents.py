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
