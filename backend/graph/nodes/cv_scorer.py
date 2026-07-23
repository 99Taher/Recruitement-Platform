from graph.state import RecruitmentState
from graph.tools.score_calculator import calculate_keyword_score


def cv_scorer_node(state: RecruitmentState) -> dict:
    """Node: Calculate the CV score based on keyword match percentage.

    Also determines if the candidate passes the CV screening threshold.
    """
    found_keywords = state.get("found_keywords", [])
    required_keywords = state.get("required_keywords", [])
    score_threshold = state.get("score_threshold", 50.0)

    # Use the tool to calculate score
    cv_score = calculate_keyword_score.invoke({
        "found_keywords": found_keywords,
        "total_keywords": required_keywords,
    })

    passed = cv_score >= score_threshold

    result = {
        "cv_score": cv_score,
        "passed_cv_screening": passed,
    }

    if not passed:
        result["rejection_reason"] = (
            f"CV score ({cv_score:.1f}%) is below the threshold ({score_threshold}%). "
            f"Found {len(found_keywords)}/{len(required_keywords)} required keywords. "
            f"Missing: {', '.join(state.get('missing_keywords', []))}"
        )

    return result
