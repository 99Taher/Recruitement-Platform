import uuid
import enum
from datetime import datetime, timezone
from sqlalchemy import Column, String, Text, Float, Integer, DateTime, ForeignKey, Enum as SAEnum
from sqlalchemy.dialects.postgresql import UUID, JSON
from sqlalchemy.orm import relationship
from database.connection import Base


class JobStatus(str, enum.Enum):
    draft = "draft"
    active = "active"
    closed = "closed"


class JobPost(Base):
    __tablename__ = "job_posts"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    admin_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False)
    title = Column(String(255), nullable=False)
    description = Column(Text, nullable=False)
    requirements = Column(Text, nullable=True)
    keywords = Column(JSON, nullable=False, default=list)  # ["python", "fastapi", ...]
    score_threshold = Column(Float, default=50.0)
    max_candidates = Column(Integer, nullable=True)
    status = Column(SAEnum(JobStatus), default=JobStatus.active)
    created_at = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))
    updated_at = Column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
    )

    # Relationships
    admin = relationship("User", back_populates="job_posts")
    applications = relationship("Application", back_populates="job_post", lazy="dynamic")

    def __repr__(self):
        return f"<JobPost {self.title}>"
