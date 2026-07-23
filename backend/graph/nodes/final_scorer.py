from graph.state import RecruitmentState
from config import settings


def final_scorer_node(state: RecruitmentState) -> dict:
    """Node: Calculate the final weighted score and make a decision.

    Final score = (CV_WEIGHT * cv_score) + (INTERVIEW_WEIGHT * interview_score)

    Decision thresholds:
    - >= 70: accepted
    - 40-69: review (manual review recommended)
    - < 40: rejected
    """
    cv_score = state.get("cv_score", 0.0)
    interview_score = state.get("interview_score", 0.0)
    found_keywords = state.get("found_keywords", [])
    missing_keywords = state.get("missing_keywords", [])
    evaluations = state.get("answer_evaluations", [])

    # Weighted final score
    final_score = (settings.CV_WEIGHT * cv_score) + (settings.INTERVIEW_WEIGHT * interview_score)
    final_score = round(final_score, 2)

    # Decision
    if final_score >= 70:
        final_decision = "accepted"
    elif final_score >= 40:
        final_decision = "review"
    else:
        final_decision = "rejected"

    # Generate feedback summary
    feedback_parts = [
        f"📊 Final Score: {final_score}%",
        f"📄 CV Score: {cv_score}% (weight: {settings.CV_WEIGHT * 100}%)",
        f"🎤 Interview Score: {interview_score}% (weight: {settings.INTERVIEW_WEIGHT * 100}%)",
        f"✅ Keywords matched: {len(found_keywords)} — {', '.join(found_keywords) if found_keywords else 'None'}",
        f"❌ Keywords missing: {len(missing_keywords)} — {', '.join(missing_keywords) if missing_keywords else 'None'}",
        "",
        "Interview Performance:",
    ]

    for eval_item in evaluations:
        score = eval_item.get("score", 0)
        feedback = eval_item.get("feedback", "N/A")
        q_id = eval_item.get("question_id", "?")
        feedback_parts.append(f"  Q{q_id}: {score}/10 — {feedback}")

    feedback_parts.append("")
    feedback_parts.append(f"🏆 Decision: {final_decision.upper()}")

    feedback_summary = "\n".join(feedback_parts)

    return {
        "final_score": final_score,
        "final_decision": final_decision,
        "feedback_summary": feedback_summary,
    }
