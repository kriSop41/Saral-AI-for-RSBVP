import pytest
from fastapi.testclient import TestClient
from pydantic import ValidationError

from app.api.v1 import chat as chat_api
from app.main import app
from app.schemas.documents import DocumentChatMessage, DocumentChatRequest, DocumentEvidence, ExtractedPage
from app.services import document_chat, summarization


def test_chat_is_grounded_and_returns_verified_evidence(monkeypatch):
    source = ExtractedPage(page_number=1, text="Sample document text", extraction_method="pdf_text")

    class FakeResponses:
        def create(self, **kwargs):
            assert kwargs["model"] == "gpt-6-luna"
            assert "information supported by the document" in kwargs["instructions"]
            assert "exact supporting excerpts" in kwargs["instructions"]
            assert "summary requests with concise bullet points" in kwargs["instructions"]
            assert kwargs["input"][-1]["content"].endswith("Question: Explain this")
            return type("Response", (), {"output_text": '{"answer":"The document says ...","evidence":[{"page_number":1,"passage":"Sample document text"}],"insufficient_evidence":false}'})()

    class FakeClient:
        responses = FakeResponses()

    monkeypatch.setattr(summarization, "OPENAI_API_KEY", "test-key")
    monkeypatch.setattr(summarization, "OPENAI_MODEL", "gpt-6-luna")
    monkeypatch.setattr(summarization, "OpenAI", lambda **_: FakeClient())
    answer, evidence, insufficient = document_chat.answer_document_question([source], "Explain this", "en", [])
    assert answer == "The document says ..."
    assert [(item.page_number, item.passage) for item in evidence] == [(1, "Sample document text")]
    assert insufficient is False


def test_chat_rejects_model_citations_not_found_in_source(monkeypatch):
    class FakeResponses:
        def create(self, **kwargs):
            return type("Response", (), {"output_text": '{"answer":"The deadline is tomorrow.","evidence":[{"page_number":8,"passage":"The deadline is tomorrow."}],"insufficient_evidence":false}'})()

    class FakeClient:
        responses = FakeResponses()

    monkeypatch.setattr(summarization, "OPENAI_API_KEY", "test-key")
    monkeypatch.setattr(summarization, "OpenAI", lambda **_: FakeClient())
    source = ExtractedPage(page_number=1, text="Deadline: 15 January.", extraction_method="pdf_text")
    answer, evidence, insufficient = document_chat.answer_document_question([source], "What is the deadline?", "en", [])
    assert "couldn't find enough evidence" in answer
    assert evidence == []
    assert insufficient is True


def test_chat_api_returns_openai_reply_with_page_evidence(monkeypatch):
    monkeypatch.setattr(
        chat_api,
        "answer_document_question",
        lambda pages, question, language, history: (
            "The deadline is 15 January.", [DocumentEvidence(page_number=1, passage="Deadline: 15 January.")], False
        ),
    )
    page = ExtractedPage(page_number=1, text="Deadline: 15 January.", extraction_method="pdf_text")
    response = TestClient(app).post("/api/v1/documents/chat", json={
        "pages": [page.model_dump()], "question": "What is the deadline?", "consent": True,
    })
    assert response.status_code == 200
    assert response.json()["answer"] == "The deadline is 15 January."
    assert response.json()["evidence"] == [{"page_number": 1, "passage": "Deadline: 15 January."}]
    assert response.json()["insufficient_evidence"] is False


def test_chat_requires_a_key(monkeypatch):
    monkeypatch.setattr(summarization, "OPENAI_API_KEY", "")
    page = ExtractedPage(page_number=1, text="document", extraction_method="pdf_text")
    with pytest.raises(summarization.SummaryUnavailableError, match="not set up"):
        document_chat.answer_document_question([page], "question", "en", [])


def test_chat_request_limits_context_question_and_history():
    with pytest.raises(ValidationError):
        DocumentChatRequest(pages=[ExtractedPage(page_number=1, text="x" * 20_001, extraction_method="pdf_text")], question="question")
    with pytest.raises(ValidationError):
        DocumentChatRequest(pages=[ExtractedPage(page_number=1, text="doc", extraction_method="pdf_text")], question="x" * 1_001)
    with pytest.raises(ValidationError):
        DocumentChatRequest(pages=[ExtractedPage(page_number=1, text="doc", extraction_method="pdf_text")], question="question", history=[DocumentChatMessage(role="user", content="hi")] * 9)
