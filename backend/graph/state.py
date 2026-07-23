from typing import TypedDict, List, Optional, Literal, Annotated
from operator import add


class RecruitmentState(TypedDict):
    """State shared across all nodes in the LangGraph recruitment agent."""

    # --- Inputs ---
    candidate_id: str
    job_post_id: str
    application_id: str
    cv_file_path: str
    required_keywords: List[str]
    job_title: str
    job_description: str
    score_threshold: float

    # --- CV Analysis Phase ---
    cv_text: str
    found_keywords: List[str]
    missing_keywords: List[str]
    cv_score: float  # 0-100

    # --- Decision Gate ---
    passed_cv_screening: bool
    rejection_reason: Optional[str]

    # --- Interview Phase (form-based) ---
    questions: List[dict]
    # Each: {id: int, type: str, question: str, options: list|None}

    candidate_answers: List[dict]
    # Each: {question_id: int, answer: str}

    answer_evaluations: List[dict]
    # Each: {question_id: int, score: float, feedback: str}

    interview_score: float  # 0-100

    # --- Final Output ---
    final_score: float
    final_decision: Literal["accepted", "rejected", "review"]
    feedback_summary: str
