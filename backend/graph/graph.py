from langgraph.graph import StateGraph, END
from sqlalchemy.orm import Session

from .state import RecruitmentState
from .nodes.cv_parser import parse_cv_node
from .nodes.keyword_matcher import match_keywords_node
from .nodes.cv_scorer import cv_scorer_node
from .nodes.question_generator import question_generator_node
from .nodes.answer_evaluator import answer_evaluator_node
from .nodes.final_scorer import final_scorer_node

# Import models to update the DB during runs
from models.application import Application, ApplicationStatus
from models.interview import InterviewSession, InterviewStatus


def build_cv_screening_graph():
    """Phase 1 Graph: CV Analysis & Question Generation if threshold is met."""
    graph = StateGraph(RecruitmentState)

    # Add nodes
    graph.add_node("parse_cv", parse_cv_node)
    graph.add_node("match_keywords", match_keywords_node)
    graph.add_node("calculate_cv_score", cv_scorer_node)
    graph.add_node("generate_questions", question_generator_node)

    # Define flow
    graph.set_entry_point("parse_cv")
    graph.add_edge("parse_cv", "match_keywords")
    graph.add_edge("match_keywords", "calculate_cv_score")

    # Conditional edge: only generate questions if CV meets threshold
    graph.add_conditional_edges(
        "calculate_cv_score",
        lambda state: "pass" if state.get("passed_cv_screening", False) else "fail",
        {
            "pass": "generate_questions",
            "fail": END
        }
    )
    graph.add_edge("generate_questions", END)

    return graph.compile()


def build_interview_evaluation_graph():
    """Phase 2 Graph: Evaluate candidate answers and compute final decision."""
    graph = StateGraph(RecruitmentState)

    # Add nodes
    graph.add_node("evaluate_answers", answer_evaluator_node)
    graph.add_node("calculate_final_score", final_scorer_node)

    # Define flow
    graph.set_entry_point("evaluate_answers")
    graph.add_edge("evaluate_answers", "calculate_final_score")
    graph.add_edge("calculate_final_score", END)

    return graph.compile()


# Compile graphs
cv_screening_graph = build_cv_screening_graph()
interview_evaluation_graph = build_interview_evaluation_graph()


async def run_cv_screening(
    application_id: str,
    cv_file_path: str,
    required_keywords: list[str],
    job_title: str,
    job_description: str,
    score_threshold: float,
    db: Session,
) -> dict:
    """Run Phase 1 (CV Screening) and save results to database."""
    # Initialize state
    initial_state = RecruitmentState(
        candidate_id="",  # Loaded from DB if needed
        job_post_id="",
        application_id=application_id,
        cv_file_path=cv_file_path,
        required_keywords=required_keywords,
        job_title=job_title,
        job_description=job_description,
        score_threshold=score_threshold,
        cv_text="",
        found_keywords=[],
        missing_keywords=[],
        cv_score=0.0,
        passed_cv_screening=False,
        rejection_reason=None,
        questions=[],
        candidate_answers=[],
        answer_evaluations=[],
        interview_score=0.0,
        final_score=0.0,
        final_decision="review",
        feedback_summary=""
    )

    # Run the graph
    final_state = await cv_screening_graph.ainvoke(initial_state)

    # Update database Application
    app = db.query(Application).filter(Application.id == application_id).first()
    if not app:
        raise ValueError(f"Application {application_id} not found")

    app.cv_text = final_state.get("cv_text")
    app.found_keywords = final_state.get("found_keywords", [])
    app.missing_keywords = final_state.get("missing_keywords", [])
    app.cv_score = final_state.get("cv_score", 0.0)

    if final_state.get("passed_cv_screening", False):
        app.status = ApplicationStatus.interview_ready
        app.feedback = "CV passed screening. Interview questions generated."

        # Create or update InterviewSession
        interview = db.query(InterviewSession).filter(InterviewSession.application_id == app.id).first()
        if not interview:
            interview = InterviewSession(
                application_id=app.id,
                questions=final_state.get("questions", []),
                status=InterviewStatus.questions_generated
            )
            db.add(interview)
        else:
            interview.questions = final_state.get("questions", [])
            interview.status = InterviewStatus.questions_generated
    else:
        app.status = ApplicationStatus.rejected
        app.feedback = final_state.get("rejection_reason", "CV screening failed.")

    db.commit()
    return final_state


async def run_interview_evaluation(
    application_id: str,
    db: Session,
) -> dict:
    """Run Phase 2 (Interview Evaluation) and save results to database."""
    app = db.query(Application).filter(Application.id == application_id).first()
    if not app:
        raise ValueError(f"Application {application_id} not found")

    interview = db.query(InterviewSession).filter(InterviewSession.application_id == app.id).first()
    if not interview:
        raise ValueError(f"Interview session for application {application_id} not found")

    job = app.job_post

    # Initialize state from database values
    initial_state = RecruitmentState(
        candidate_id=str(app.candidate_id),
        job_post_id=str(app.job_post_id),
        application_id=str(app.id),
        cv_file_path=app.cv_file_path,
        required_keywords=job.keywords or [],
        job_title=job.title,
        job_description=job.description,
        score_threshold=job.score_threshold,
        cv_text=app.cv_text or "",
        found_keywords=app.found_keywords or [],
        missing_keywords=app.missing_keywords or [],
        cv_score=app.cv_score or 0.0,
        passed_cv_screening=True,
        rejection_reason=None,
        questions=interview.questions or [],
        candidate_answers=interview.answers or [],
        answer_evaluations=[],
        interview_score=0.0,
        final_score=0.0,
        final_decision="review",
        feedback_summary=""
    )

    # Run the evaluation graph
    final_state = await interview_evaluation_graph.ainvoke(initial_state)

    # Update database InterviewSession
    interview.evaluations = final_state.get("answer_evaluations", [])
    interview.total_score = final_state.get("interview_score", 0.0)
    interview.status = InterviewStatus.evaluated

    # Update database Application
    app.interview_score = final_state.get("interview_score", 0.0)
    app.final_score = final_state.get("final_score", 0.0)
    app.feedback = final_state.get("feedback_summary", "")

    decision = final_state.get("final_decision", "review")
    if decision == "accepted":
        app.status = ApplicationStatus.completed
    elif decision == "rejected":
        app.status = ApplicationStatus.rejected
    else:
        app.status = ApplicationStatus.completed  # Or keep as completed/review state

    db.commit()
    return final_state
