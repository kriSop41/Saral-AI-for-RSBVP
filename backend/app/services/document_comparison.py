from difflib import SequenceMatcher

from app.schemas.documents import DocumentChange, ExtractedPage


def compare_pages(original: list[ExtractedPage], revised: list[ExtractedPage]) -> list[DocumentChange]:
    before = [(page.page_number, line.strip()) for page in original for line in page.text.splitlines() if line.strip()]
    after = [(page.page_number, line.strip()) for page in revised for line in page.text.splitlines() if line.strip()]
    changes: list[DocumentChange] = []
    matcher = SequenceMatcher(a=[line for _, line in before], b=[line for _, line in after], autojunk=False)
    for tag, i1, i2, j1, j2 in matcher.get_opcodes():
        if tag == "equal":
            continue
        old = before[i1:i2]
        new = after[j1:j2]
        paired = min(len(old), len(new))
        for index in range(paired):
            changes.append(DocumentChange(
                kind="modified", original_page=old[index][0], revised_page=new[index][0],
                original_text=old[index][1], revised_text=new[index][1],
            ))
        for kind, remaining in (("removed", old[paired:]), ("added", new[paired:])):
            for page_number, line in remaining:
                changes.append(DocumentChange(
                    kind=kind,
                    original_page=page_number if kind == "removed" else None,
                    revised_page=page_number if kind == "added" else None,
                    original_text=line if kind == "removed" else "",
                    revised_text=line if kind == "added" else "",
                ))
    return changes
