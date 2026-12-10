from app.schemas.documents import ExtractedPage
from app.services.document_comparison import compare_pages
from app.services.document_intelligence import answer_from_document, extract_actions


def page(number: int, text: str) -> ExtractedPage:
    return ExtractedPage(page_number=number, text=text, extraction_method="pdf_text")


def test_actions_and_answers_keep_verbatim_page_evidence() -> None:
    pages = [page(1, "Applicants must submit proof of residence by 12 May 2027. The fee is ₹250.")]

    actions = extract_actions(pages)
    answer, evidence, insufficient = answer_from_document(pages, "What is the deadline to submit?")

    assert any(action.category == "deadline" and action.page_number == 1 for action in actions)
    assert "12 May 2027" in answer
    assert evidence[0].page_number == 1
    assert evidence[0].passage == "Applicants must submit proof of residence by 12 May 2027."
    assert insufficient is False


def test_unanswerable_question_returns_no_fake_citation() -> None:
    answer, evidence, insufficient = answer_from_document([page(1, "The application fee is ₹250.")], "Where is the interview held?")

    assert "couldn't find enough evidence" in answer
    assert evidence == []
    assert insufficient is True


def test_grant_title_is_not_misclassified_as_an_amount() -> None:
    pages = [page(1, "SARAL Community Grant")]
    assert not any(action.category == "amount" and action.text == "SARAL Community Grant" for action in extract_actions(pages))


def test_comparison_reports_added_removed_modified_text_with_pages() -> None:
    changes = compare_pages(
        [page(1, "Deadline: 12 May\nFee: ₹250\nSubmit online")],
        [page(1, "Deadline: 20 May\nFee: ₹250\nSubmit at the office\nBring ID")],
    )

    assert [(change.kind, change.original_page, change.revised_page) for change in changes] == [
        ("modified", 1, 1),
        ("modified", 1, 1),
        ("added", None, 1),
    ]
    assert "12 May" in changes[0].original_text
    assert "20 May" in changes[0].revised_text
