import uuid
import enum
from datetime import datetime, timezone
from sqlalchemy import Column, Float, DateTime, ForeignKey, Enum as SAEnum
from sqlalchemy.dialects.postgresql import UUID, JSON
from sqlalchemy.orm import relationship
from database.connection import Base


class InterviewStatus(str, enum.Enum):
    questions_generated = "questions_generated"
    answers_submitted = "answers_submitted"
    evaluated = "evaluated"


class InterviewSession(Base):
    __tablename__ = "interviews"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    application_id = Column(
        UUID(as_uuid=True), ForeignKey("applications.id"), unique=True, nullable=False
    )
    questions = Column(JSON, nullable=False, default=list)
    # Format: [
    #   {"id": 1, "type": "technical", "question": "...", "options": null},
    #   {"id": 2, "type": "qcm", "question": "...", "options": ["A", "B", "C", "D"]},
    #   {"id": 3, "type": "soft_skill", "question": "...", "options": null},
    # ]
    answers = Column(JSON, nullable=True, default=list)
    # Format: [{"question_id": 1, "answer": "..."}, ...]
    evaluations = Column(JSON, nullable=True, default=list)
    # Format: [{"question_id": 1, "score": 8.5, "feedback": "..."}, ...]
    total_score = Column(Float, nullable=True)
    status = Column(
        SAEnum(InterviewStatus), default=InterviewStatus.questions_generated
    )
    created_at = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))
    updated_at = Column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
    )

    # Relationships
    application = relationship("Application", back_populates="interview")

    def __repr__(self):
        return f"<InterviewSession {self.id} - {self.status.value}>"
