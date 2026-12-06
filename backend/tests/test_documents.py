import io

import pymupdf
import pytest
from PIL import Image

from app.services import document_processing
from app.services.document_processing import DocumentProcessingError, process_document


def digital_pdf(text: str) -> bytes:
    document = pymupdf.open()
    page = document.new_page()
    page.insert_text((72, 72), text)
    return document.tobytes()


def image_bytes() -> bytes:
    image = Image.new("RGB", (320, 100), "white")
    output = io.BytesIO()
    image.save(output, format="PNG")
    return output.getvalue()


def scanned_pdf() -> bytes:
    document = pymupdf.open()
    page = document.new_page(width=320, height=100)
    page.insert_image(page.rect, stream=image_bytes())
    return document.tobytes()


def test_extracts_digital_english_pdf_by_page() -> None:
    text = "SARAL AI extracts text separately for each page in this digital document. " * 2
    result = process_document(digital_pdf(text), "digital.pdf", "en")
    assert result.number_of_pages == 1
    assert result.pages[0].page_number == 1
    assert result.pages[0].extraction_method == "pdf_text"
    assert result.pages[0].detected_language is None


def test_ocr_is_used_only_for_scanned_pdf_pages(monkeypatch: pytest.MonkeyPatch) -> None:
    calls: list[str] = []

    def fake_ocr(page: pymupdf.Page, language: str) -> str:
        calls.append(language)
        return "English OCR result"

    monkeypatch.setattr(document_processing, "_ocr_page", fake_ocr)
    result = process_document(scanned_pdf(), "scan.pdf", "en")
    assert calls == ["en"]
    assert result.pages[0].extraction_method == "ocr"
    assert result.pages[0].text == "English OCR result"


def test_image_upload_uses_selected_hindi_ocr(monkeypatch: pytest.MonkeyPatch) -> None:
    calls: list[str] = []
    monkeypatch.setattr(document_processing, "_ocr_page", lambda page, language: calls.append(language) or "नमस्ते दुनिया")
    result = process_document(image_bytes(), "scan.png", "hi")
    assert calls == ["hi"]
    assert result.document_type == "png"
    assert result.pages[0].extraction_method == "ocr"
    assert result.pages[0].detected_language == "hi"


def test_invalid_extension_and_mismatched_content_are_rejected() -> None:
    with pytest.raises(DocumentProcessingError, match="Choose a PDF"):
        process_document(b"x", "notes.txt", "en")
    with pytest.raises(DocumentProcessingError, match="damaged"):
        process_document(b"not a pdf", "notes.pdf", "en")


def test_image_extension_requires_matching_file_signature() -> None:
    with pytest.raises(DocumentProcessingError, match="may not be a PNG"):
        process_document(b"not a png", "image.png", "en")


def test_page_limit_is_checked_before_processing(monkeypatch: pytest.MonkeyPatch) -> None:
    document = pymupdf.open()
    document.new_page()
    document.new_page()
    monkeypatch.setattr(document_processing, "MAX_DOCUMENT_PAGES", 1)
    with pytest.raises(DocumentProcessingError, match="at most 1 pages"):
        process_document(document.tobytes(), "two-pages.pdf", "en")


def test_ocr_failure_is_reported_as_unavailable(monkeypatch: pytest.MonkeyPatch) -> None:
    def unavailable(page: pymupdf.Page, language: str) -> str:
        raise RuntimeError("runtime unavailable")

    monkeypatch.setattr(document_processing, "_ocr_page", unavailable)
    with pytest.raises(document_processing.OCRUnavailableError):
        process_document(scanned_pdf(), "scan.pdf", "en")


def test_missing_onnx_runtime_has_a_clear_setup_error(monkeypatch: pytest.MonkeyPatch) -> None:
    def unavailable(page: pymupdf.Page, language: str) -> str:
        raise ImportError("onnxruntime is not installed.")

    monkeypatch.setattr(document_processing, "_ocr_page", unavailable)
    with pytest.raises(document_processing.OCRUnavailableError, match="temporarily unavailable"):
        process_document(scanned_pdf(), "scan.pdf", "en")
