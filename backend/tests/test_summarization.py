import pytest
from pydantic import ValidationError

from app.schemas.documents import DocumentSummaryRequest
from app.services import summarization

def test_summary_requires_an_api_key(monkeypatch):
    monkeypatch.setattr(summarization, "OPENAI_API_KEY", "")
    with pytest.raises(summarization.SummaryUnavailableError, match="not set up"):
        summarization.summarize_document("A short test document.", "en")


def test_summary_uses_requested_language_without_network(monkeypatch):
    class FakeResponses:
        def create(self, **kwargs):
            assert kwargs["input"] == "नमूना पाठ"
            assert "Hindi" in kwargs["instructions"]
            return type("Response", (), {"output_text": "• नमूना सारांश"})()

    class FakeClient:
        def __init__(self, **kwargs):
            assert kwargs["api_key"] == "test-key"
            self.responses = FakeResponses()

    monkeypatch.setattr(summarization, "OPENAI_API_KEY", "test-key")
    monkeypatch.setattr(summarization, "OpenAI", FakeClient)
    assert summarization.summarize_document("नमूना पाठ", "hi") == "• नमूना सारांश"


def test_summary_rejects_oversized_text():
    with pytest.raises(ValidationError):
        DocumentSummaryRequest(text="x" * 20_001)
