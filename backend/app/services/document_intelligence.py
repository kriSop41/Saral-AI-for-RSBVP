import re
from collections.abc import Iterable

from app.schemas.documents import DocumentAction, DocumentEvidence, ExtractedPage

ACTION_PATTERNS: tuple[tuple[str, re.Pattern[str]], ...] = (
    ("deadline", re.compile(r"\b(deadline|due date|last date|before|by\s+|within \d|no later than|submit by|on or before)\b", re.I)),
    ("amount", re.compile(r"(?:₹|\b(?:rs\.?|inr|amount|fee|cost|stipend|salary|grant)\b|\b\d[\d,]*(?:\.\d+)?\s*(?:rupees|lakh|lakhs|crore|crores)\b)", re.I)),
    ("eligibility", re.compile(r"\b(eligible|eligibility|qualif(?:y|ies|ied|ication)|age limit|resident of|must be \d|minimum marks)\b", re.I)),
    ("requirement", re.compile(r"\b(required|requirement|must submit|documents needed|attach|enclose|proof of|certificate)\b", re.I)),
    ("instruction", re.compile(r"\b(please|must |shall |should |instructions?|apply through|submit|upload|contact|visit)\b", re.I)),
)

STOP_WORDS = {"a", "an", "and", "are", "as", "at", "be", "by", "can", "do", "does", "for", "from", "how", "i", "in", "is", "it", "me", "of", "on", "or", "the", "this", "to", "was", "what", "when", "where", "which", "who", "why", "with", "you", "your"}


def _passages(pages: Iterable[ExtractedPage]) -> Iterable[DocumentEvidence]:
    for page in pages:
        for passage in re.split(r"(?<=[.!?।])\s+|\n+", page.text):
            cleaned = " ".join(passage.split()).strip(" •-\t")
            if cleaned:
                yield DocumentEvidence(page_number=page.page_number, passage=cleaned[:700])


def extract_actions(pages: list[ExtractedPage]) -> list[DocumentAction]:
    actions: list[DocumentAction] = []
    seen: set[tuple[str, str]] = set()
    for evidence in _passages(pages):
        for category, pattern in ACTION_PATTERNS:
            if pattern.search(evidence.passage):
                key = (category, evidence.passage.casefold())
                if key not in seen:
                    seen.add(key)
                    actions.append(DocumentAction(category=category, page_number=evidence.page_number, text=evidence.passage))
                break
    return actions


def answer_from_document(pages: list[ExtractedPage], question: str) -> tuple[str, list[DocumentEvidence], bool]:
    terms = {word.casefold() for word in re.findall(r"[\w₹]+", question) if len(word) > 2 and word.casefold() not in STOP_WORDS}
    if not terms:
        return "I couldn't find enough evidence in the document to answer that.", [], True

    ranked: list[tuple[float, DocumentEvidence]] = []
    for evidence in _passages(pages):
        words = {word.casefold() for word in re.findall(r"[\w₹]+", evidence.passage)}
        overlap = terms & words
        score = len(overlap) / len(terms)
        if score >= 0.34:
            ranked.append((score, evidence))
    ranked.sort(key=lambda item: (-item[0], item[1].page_number))
    selected: list[DocumentEvidence] = []
    seen: set[str] = set()
    for _, evidence in ranked:
        if evidence.passage.casefold() in seen:
            continue
        seen.add(evidence.passage.casefold())
        selected.append(evidence)
        if len(selected) == 3:
            break
    if not selected:
        return "I couldn't find enough evidence in the document to answer that.", [], True
    answer = "The document contains these relevant passages: " + " ".join(
        f'“{item.passage}” (page {item.page_number})' for item in selected
    )
    return answer, selected, False
