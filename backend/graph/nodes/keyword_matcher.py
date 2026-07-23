from graph.state import RecruitmentState
from graph.tools.keyword_extractor import extract_keywords


def match_keywords_node(state: RecruitmentState) -> dict:
    """Node: Match required keywords against the extracted CV text.

    Uses the keyword_extractor tool with exact, multi-word, and fuzzy matching.
    """
    cv_text = state.get("cv_text", "")
    required_keywords = state.get("required_keywords", [])

    if not cv_text:
        return {
            "found_keywords": [],
            "missing_keywords": required_keywords,
        }

    # Use the tool to match keywords
    result = extract_keywords.invoke({
        "cv_text": cv_text,
        "required_keywords": required_keywords,
    })

    return {
        "found_keywords": result["found"],
        "missing_keywords": result["missing"],
    }
