import json
import base64
import shutil

import pytest

from app.services import document_translation, summarization


def test_translation_uses_requested_language_and_preserves_pages(monkeypatch):
    class FakeResponses:
        def create(self, **kwargs):
            assert "Translate each string" in kwargs["instructions"]
            assert "Tamil" in kwargs["instructions"]
            assert json.loads(kwargs["input"]) == ["first page", "second page"]
            return type("Response", (), {"output_text": json.dumps(["முதல் பக்கம்", "இரண்டாம் பக்கம்"], ensure_ascii=False)})()

    class FakeClient:
        responses = FakeResponses()

    monkeypatch.setattr(summarization, "OPENAI_API_KEY", "test-key")
    monkeypatch.setattr(summarization, "OpenAI", lambda **_: FakeClient())
    pages, pdf = document_translation.translate_pages(["first page", "second page"], "Tamil", False)
    assert pages == ["முதல் பக்கம்", "இரண்டாம் பக்கம்"]
    assert pdf is None


def test_pdf_translation_exports_a_pdf_when_language_font_exists(monkeypatch):
    if not shutil.which("fc-match"):
        pytest.skip("fontconfig is unavailable")

    class FakeResponses:
        def create(self, **kwargs):
            return type("Response", (), {"output_text": '["नमूना अनुवाद"]'})()

    class FakeClient:
        responses = FakeResponses()

    monkeypatch.setattr(summarization, "OPENAI_API_KEY", "test-key")
    monkeypatch.setattr(summarization, "OpenAI", lambda **_: FakeClient())
    pages, pdf = document_translation.translate_pages(["sample"], "Hindi", True)
    assert pages == ["नमूना अनुवाद"]
    if pdf:
        assert base64.b64decode(pdf).startswith(b"%PDF-")
