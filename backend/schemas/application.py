from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime


class ApplicationCreate(BaseModel):
    job_post_id: str


class ApplicationResponse(BaseModel):
    id: str
    candidate_id: str
    job_post_id: str
    cv_file_path: Optional[str] = None
    found_keywords: Optional[List[str]] = None
    missing_keywords: Optional[List[str]] = None
    cv_score: Optional[float] = None
    interview_score: Optional[float] = None
    final_score: Optional[float] = None
    status: str
    feedback: Optional[str] = None
    created_at: datetime
    updated_at: datetime

    # Populated from relationships
    candidate_name: Optional[str] = None
    candidate_email: Optional[str] = None
    job_title: Optional[str] = None

    class Config:
        from_attributes = True
