import pytest
from pydantic import ValidationError

from app.schemas.documents import DocumentChatMessage, DocumentChatRequest
from app.services import document_chat, summarization


def test_chat_is_grounded_and_out_of_scope_rules_are_sent(monkeypatch):
    class FakeResponses:
        def create(self, **kwargs):
            assert kwargs["model"] == "gpt-6-luna"
            assert "only with information found in the supplied document" in kwargs["instructions"]
            assert "politely say you can only help with this document" in kwargs["instructions"]
            assert "translate document content" in kwargs["instructions"]
            assert "language explicitly requested by the user" in kwargs["instructions"]
            assert kwargs["input"][-1]["content"].endswith("Question: Explain this")
            return type("Response", (), {"output_text": "The document says ..."})()

    class FakeClient:
        responses = FakeResponses()

    monkeypatch.setattr(summarization, "OPENAI_API_KEY", "test-key")
    monkeypatch.setattr(summarization, "OPENAI_MODEL", "gpt-6-luna")
    monkeypatch.setattr(summarization, "OpenAI", lambda **_: FakeClient())
    answer = document_chat.answer_document_question("Sample document text", "Explain this", "en", [])
    assert answer == "The document says ..."


def test_chat_requires_a_key(monkeypatch):
    monkeypatch.setattr(summarization, "OPENAI_API_KEY", "")
    with pytest.raises(summarization.SummaryUnavailableError, match="not set up"):
        document_chat.answer_document_question("document", "question", "en", [])


def test_chat_request_limits_context_question_and_history():
    with pytest.raises(ValidationError):
        DocumentChatRequest(document_text="x" * 20_001, question="question")
    with pytest.raises(ValidationError):
        DocumentChatRequest(document_text="doc", question="x" * 1_001)
    with pytest.raises(ValidationError):
        DocumentChatRequest(document_text="doc", question="question", history=[DocumentChatMessage(role="user", content="hi")] * 9)
