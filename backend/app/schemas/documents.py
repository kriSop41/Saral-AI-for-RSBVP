from typing import Literal

from pydantic import BaseModel, Field, model_validator


class ExtractedPage(BaseModel):
    page_number: int
    text: str
    extraction_method: Literal["pdf_text", "ocr"]
    detected_language: str | None = None


class DocumentAction(BaseModel):
    category: Literal["deadline", "amount", "eligibility", "requirement", "instruction"]
    page_number: int
    text: str


class DocumentProcessingResponse(BaseModel):
    filename: str
    document_type: Literal["pdf", "png", "jpg", "jpeg"]
    number_of_pages: int
    pages: list[ExtractedPage]
    actions: list[DocumentAction] = Field(default_factory=list)
    processing_status: Literal["completed", "completed_with_warnings"]
    warnings: list[str] = Field(default_factory=list)


class DocumentQuestionRequest(BaseModel):
    pages: list[ExtractedPage] = Field(min_length=1, max_length=50)
    question: str = Field(min_length=1, max_length=1_000)


class DocumentEvidence(BaseModel):
    page_number: int
    passage: str


class DocumentQuestionResponse(BaseModel):
    answer: str
    evidence: list[DocumentEvidence] = Field(default_factory=list)
    insufficient_evidence: bool


class DocumentCompareRequest(BaseModel):
    original: list[ExtractedPage] = Field(min_length=1, max_length=50)
    revised: list[ExtractedPage] = Field(min_length=1, max_length=50)


class DocumentChange(BaseModel):
    kind: Literal["added", "removed", "modified"]
    original_page: int | None = None
    revised_page: int | None = None
    original_text: str = ""
    revised_text: str = ""


class DocumentCompareResponse(BaseModel):
    changes: list[DocumentChange]


class DocumentSummaryRequest(BaseModel):
    text: str = Field(min_length=1, max_length=20_000)
    language: Literal["en", "hi"] = "en"
    consent: bool = False


class DocumentSummaryResponse(BaseModel):
    summary: str


class DocumentChatMessage(BaseModel):
    role: Literal["user", "assistant"]
    content: str = Field(min_length=1, max_length=2_000)


class DocumentChatRequest(BaseModel):
    pages: list[ExtractedPage] = Field(min_length=1, max_length=50)
    question: str = Field(min_length=1, max_length=1_000)
    language: Literal["en", "hi"] = "en"
    history: list[DocumentChatMessage] = Field(default_factory=list, max_length=8)
    consent: bool = False

    @model_validator(mode="after")
    def text_limit(self) -> "DocumentChatRequest":
        if sum(len(page.text) for page in self.pages) > 20_000:
            raise ValueError("The document text must be at most 20,000 characters.")
        return self


class DocumentChatResponse(BaseModel):
    answer: str
    evidence: list[DocumentEvidence] = Field(default_factory=list)
    insufficient_evidence: bool


class DocumentTranslationRequest(BaseModel):
    pages: list[str] = Field(min_length=1, max_length=50)
    target_language: Literal["Hindi", "Bengali", "Tamil", "Telugu", "Marathi", "Gujarati", "Kannada", "Malayalam", "Punjabi", "Urdu"]
    make_pdf: bool = False
    consent: bool = False


class DocumentTranslationResponse(BaseModel):
    pages: list[str]
    pdf_base64: str | None = None
