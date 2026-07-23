from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime


class QuestionItem(BaseModel):
    id: int
    type: str  # "technical", "soft_skill", "qcm"
    question: str
    options: Optional[List[str]] = None  # Only for QCM questions


class AnswerItem(BaseModel):
    question_id: int
    answer: str


class EvaluationItem(BaseModel):
    question_id: int
    score: float  # 0-10
    feedback: str


class InterviewQuestionsResponse(BaseModel):
    application_id: str
    questions: List[QuestionItem]
    status: str

    class Config:
        from_attributes = True


class InterviewSubmitRequest(BaseModel):
    answers: List[AnswerItem]


class InterviewResultResponse(BaseModel):
    application_id: str
    questions: List[QuestionItem]
    answers: List[AnswerItem]
    evaluations: List[EvaluationItem]
    interview_score: float
    cv_score: float
    final_score: float
    final_decision: str  # "accepted", "rejected", "review"
    feedback_summary: Optional[str] = None

    class Config:
        from_attributes = True
