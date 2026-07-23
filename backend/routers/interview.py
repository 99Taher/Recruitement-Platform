from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from database.connection import get_db
from models.user import User
from models.application import Application, ApplicationStatus
from models.interview import InterviewSession, InterviewStatus
from schemas.interview import (
    InterviewQuestionsResponse,
    InterviewSubmitRequest,
    InterviewResultResponse,
    QuestionItem,
    AnswerItem,
    EvaluationItem,
)
from auth.dependencies import require_candidate, get_current_user
from graph import run_interview_evaluation

router = APIRouter(prefix="/api/interview", tags=["Interview"])


@router.get("/{application_id}/questions", response_model=InterviewQuestionsResponse)
async def get_interview_questions(
    application_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Get the generated interview questions for an application."""
    application = db.query(Application).filter(Application.id == application_id).first()
    if not application:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Application not found")

    # Verify ownership (candidate) or admin
    if current_user.role.value == "candidate" and application.candidate_id != current_user.id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Access denied")

    if application.status not in [
        ApplicationStatus.interview_ready,
        ApplicationStatus.interview_submitted,
        ApplicationStatus.completed,
    ]:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Interview not available. Application status: {application.status.value}",
        )

    interview = (
        db.query(InterviewSession)
        .filter(InterviewSession.application_id == application_id)
        .first()
    )
    if not interview:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Interview session not found"
        )

    questions = [QuestionItem(**q) for q in (interview.questions or [])]
    return InterviewQuestionsResponse(
        application_id=str(application.id),
        questions=questions,
        status=interview.status.value,
    )


@router.post("/{application_id}/submit", status_code=status.HTTP_200_OK)
async def submit_interview_answers(
    application_id: str,
    submission: InterviewSubmitRequest,
    candidate: User = Depends(require_candidate),
    db: Session = Depends(get_db),
):
    """Submit all interview answers at once for evaluation by the AI agent."""
    application = (
        db.query(Application)
        .filter(Application.id == application_id, Application.candidate_id == candidate.id)
        .first()
    )
    if not application:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Application not found")

    if application.status != ApplicationStatus.interview_ready:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Cannot submit answers. Application status: {application.status.value}",
        )

    interview = (
        db.query(InterviewSession)
        .filter(InterviewSession.application_id == application_id)
        .first()
    )
    if not interview:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Interview not found")

    # Save answers
    answers_data = [a.model_dump() for a in submission.answers]
    interview.answers = answers_data
    interview.status = InterviewStatus.answers_submitted
    application.status = ApplicationStatus.interview_submitted
    db.commit()

    # Run LangGraph interview evaluation agent
    try:
        result = await run_interview_evaluation(
            application_id=str(application.id),
            db=db,
        )
    except Exception as e:
        application.feedback = f"Interview evaluation error: {str(e)}"
        db.commit()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Evaluation failed: {str(e)}",
        )

    db.refresh(application)
    db.refresh(interview)

    return {
        "message": "Answers submitted and evaluated successfully",
        "final_score": application.final_score,
        "status": application.status.value,
    }


@router.get("/{application_id}/results", response_model=InterviewResultResponse)
async def get_interview_results(
    application_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Get complete interview results including scores and feedback."""
    application = db.query(Application).filter(Application.id == application_id).first()
    if not application:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Application not found")

    # Verify ownership or admin
    if current_user.role.value == "candidate" and application.candidate_id != current_user.id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Access denied")

    interview = (
        db.query(InterviewSession)
        .filter(InterviewSession.application_id == application_id)
        .first()
    )
    if not interview or interview.status != InterviewStatus.evaluated:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Interview results not yet available",
        )

    questions = [QuestionItem(**q) for q in (interview.questions or [])]
    answers = [AnswerItem(**a) for a in (interview.answers or [])]
    evaluations = [EvaluationItem(**e) for e in (interview.evaluations or [])]

    # Determine decision
    final_decision = "review"
    if application.final_score is not None:
        if application.final_score >= 70:
            final_decision = "accepted"
        elif application.final_score < 40:
            final_decision = "rejected"

    return InterviewResultResponse(
        application_id=str(application.id),
        questions=questions,
        answers=answers,
        evaluations=evaluations,
        interview_score=application.interview_score or 0,
        cv_score=application.cv_score or 0,
        final_score=application.final_score or 0,
        final_decision=final_decision,
        feedback_summary=application.feedback,
    )
