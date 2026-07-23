from typing import List
from langchain_core.tools import tool


@tool
def calculate_keyword_score(found_keywords: list[str], total_keywords: list[str]) -> float:
    """Calculate a CV score based on keyword match percentage.

    Args:
        found_keywords: Keywords that were found in the CV.
        total_keywords: All required keywords from the job post.

    Returns:
        Score from 0 to 100 as a float.
    """
    if not total_keywords:
        return 100.0  # No keywords required = automatic pass

    total = len(total_keywords)
    found = len(found_keywords)

    score = (found / total) * 100.0
    return round(score, 2)
