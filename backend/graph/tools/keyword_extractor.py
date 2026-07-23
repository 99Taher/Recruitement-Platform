import re
from difflib import SequenceMatcher
from typing import List, Tuple
from langchain_core.tools import tool


@tool
def extract_keywords(cv_text: str, required_keywords: list[str]) -> dict:
    """Match required keywords against CV text using fuzzy and exact matching.

    Args:
        cv_text: The extracted text from the candidate's CV.
        required_keywords: List of keywords that the recruiter specified.

    Returns:
        Dictionary with 'found' and 'missing' keyword lists.
    """
    cv_lower = cv_text.lower()
    # Tokenize CV into words for partial matching
    cv_words = set(re.findall(r'\b\w+\b', cv_lower))

    found = []
    missing = []

    for keyword in required_keywords:
        kw = keyword.strip().lower()
        if not kw:
            continue

        # 1. Exact substring match (handles multi-word keywords like "rest api")
        if kw in cv_lower:
            found.append(keyword)
            continue

        # 2. Check each word in multi-word keyword
        kw_words = kw.split()
        if len(kw_words) > 1:
            if all(w in cv_lower for w in kw_words):
                found.append(keyword)
                continue

        # 3. Fuzzy matching against CV words (for typos, slight variations)
        best_ratio = 0.0
        for cv_word in cv_words:
            ratio = SequenceMatcher(None, kw, cv_word).ratio()
            if ratio > best_ratio:
                best_ratio = ratio

        if best_ratio >= 0.85:  # 85% similarity threshold
            found.append(keyword)
        else:
            missing.append(keyword)

    return {"found": found, "missing": missing}
