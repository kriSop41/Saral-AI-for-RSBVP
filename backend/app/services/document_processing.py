from functools import lru_cache
import unicodedata

import pymupdf
from rapidocr import EngineType, LangCls, LangDet, LangRec, ModelType, OCRVersion, RapidOCR

from app.core.config import MAX_DOCUMENT_PAGES, MAX_RENDER_PIXELS
from app.schemas.documents import DocumentProcessingResponse, ExtractedPage
from app.services.document_intelligence import extract_actions


class DocumentProcessingError(Exception):
    """A document could not be safely read or processed."""


class OCRUnavailableError(DocumentProcessingError):
    """The OCR runtime or requested language model is unavailable."""


@lru_cache(maxsize=2)
def _ocr_engine(language: str) -> RapidOCR:
    return RapidOCR(params={
        "Rec.engine_type": EngineType.ONNXRUNTIME,
        "Rec.ocr_version": OCRVersion.PPOCRV5,
        "Rec.lang_type": LangRec.DEVANAGARI if language == "hi" else LangRec.EN,
        "Rec.model_type": ModelType.MOBILE,
        "Det.engine_type": EngineType.ONNXRUNTIME,
        "Det.ocr_version": OCRVersion.PPOCRV5,
        "Det.lang_type": LangDet.MULTI,
        "Det.model_type": ModelType.MOBILE,
        "Cls.engine_type": EngineType.ONNXRUNTIME,
        "Cls.ocr_version": OCRVersion.PPOCRV4,
        "Cls.lang_type": LangCls.CH,
        "Cls.model_type": ModelType.MOBILE,
    })


def _language(text: str) -> str | None:
    letters = [character for character in text if character.isalpha()]
    if not letters:
        return None
    devanagari = sum("DEVANAGARI" in unicodedata.name(character, "") for character in letters)
    if devanagari / len(letters) >= 0.3:
        return "hi"
    return None


def _ocr_page(page: pymupdf.Page, language: str) -> str:
    import numpy as np

    scale = min(180 / 72, (MAX_RENDER_PIXELS / max(page.rect.width * page.rect.height, 1)) ** 0.5)
    pixmap = page.get_pixmap(matrix=pymupdf.Matrix(scale, scale), alpha=False)
    image = np.frombuffer(pixmap.samples, dtype=np.uint8).reshape(pixmap.height, pixmap.width, pixmap.n)
    result = _ocr_engine(language)(image)
    return "\n".join(result.txts or ()).strip()


def process_document(data: bytes, filename: str, language: str) -> DocumentProcessingResponse:
    suffix = filename.rsplit(".", 1)[-1].lower()
    kind = "jpeg" if suffix in {"jpg", "jpeg"} else suffix
    if kind not in {"pdf", "png", "jpeg"}:
        raise DocumentProcessingError("Choose a PDF, PNG, JPG, or JPEG file.")
    if kind == "pdf" and b"%PDF-" not in data[:1024]:
        raise DocumentProcessingError("This file may be damaged or may not be a PDF.")
    if kind == "png" and not data.startswith(b"\x89PNG\r\n\x1a\n"):
        raise DocumentProcessingError("This file may not be a PNG image.")
    if kind == "jpeg" and not data.startswith(b"\xff\xd8\xff"):
        raise DocumentProcessingError("This file may not be a JPG image.")

    try:
        with pymupdf.open(stream=data, filetype=kind) as document:
            if document.is_encrypted:
                raise DocumentProcessingError("Password-protected PDFs are not supported.")
            if len(document) > MAX_DOCUMENT_PAGES:
                raise DocumentProcessingError(f"Documents may contain at most {MAX_DOCUMENT_PAGES} pages.")
            if len(document) == 0:
                raise DocumentProcessingError("The document contains no pages.")

            pages: list[ExtractedPage] = []
            warnings: list[str] = []
            for index, page in enumerate(document):
                text = page.get_text("text").strip() if kind == "pdf" else ""
                method = "pdf_text" if len(text) >= 40 else "ocr"
                if method == "ocr":
                    try:
                        text = _ocr_page(page, language)
                    except Exception as exc:
                        if isinstance(exc, ImportError) and "onnxruntime" in str(exc).lower():
                            raise OCRUnavailableError(
                                "Text reading is temporarily unavailable. Please try again later."
                            ) from exc
                        raise OCRUnavailableError(
                            "We couldn't read text on this page. Try a clearer scan or image."
                        ) from exc
                if not text:
                    warnings.append(f"We couldn't find readable text on page {index + 1}.")
                elif language == "hi" and method == "ocr":
                    warnings.append("Hindi text can be misread. Check it against the original page.")
                pages.append(ExtractedPage(
                    page_number=index + 1,
                    text=text,
                    extraction_method=method,
                    detected_language=_language(text),
                ))
        return DocumentProcessingResponse(
            filename=filename,
            document_type=suffix,
            number_of_pages=len(pages),
            pages=pages,
            actions=extract_actions(pages),
            processing_status="completed_with_warnings" if warnings else "completed",
            warnings=warnings,
        )
    except DocumentProcessingError:
        raise
    except (pymupdf.FileDataError, ValueError, RuntimeError) as exc:
        raise DocumentProcessingError("This file appears damaged or may not be a supported document.") from exc
