import uuid
import enum
from datetime import datetime, timezone
from sqlalchemy import Column, String, Text, Float, DateTime, ForeignKey, Enum as SAEnum
from sqlalchemy.dialects.postgresql import UUID, JSON
from sqlalchemy.orm import relationship
from database.connection import Base


class ApplicationStatus(str, enum.Enum):
    pending = "pending"
    cv_analyzed = "cv_analyzed"
    interview_ready = "interview_ready"
    interview_submitted = "interview_submitted"
    completed = "completed"
    rejected = "rejected"


class Application(Base):
    __tablename__ = "applications"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    candidate_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False)
    job_post_id = Column(UUID(as_uuid=True), ForeignKey("job_posts.id"), nullable=False)
    cv_file_path = Column(String(500), nullable=False)
    cv_text = Column(Text, nullable=True)
    found_keywords = Column(JSON, nullable=True, default=list)
    missing_keywords = Column(JSON, nullable=True, default=list)
    cv_score = Column(Float, nullable=True)
    interview_score = Column(Float, nullable=True)
    final_score = Column(Float, nullable=True)
    status = Column(SAEnum(ApplicationStatus), default=ApplicationStatus.pending)
    feedback = Column(Text, nullable=True)
    created_at = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))
    updated_at = Column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
    )

    # Relationships
    candidate = relationship("User", back_populates="applications")
    job_post = relationship("JobPost", back_populates="applications")
    interview = relationship(
        "InterviewSession", back_populates="application", uselist=False
    )

    def __repr__(self):
        return f"<Application {self.id} - {self.status.value}>"
