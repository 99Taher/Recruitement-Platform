from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime


class JobPostCreate(BaseModel):
    title: str
    description: str
    requirements: Optional[str] = None
    keywords: List[str]
    score_threshold: Optional[float] = 50.0
    max_candidates: Optional[int] = None

    class Config:
        json_schema_extra = {
            "example": {
                "title": "Senior Python Developer",
                "description": "We are looking for a senior Python developer...",
                "requirements": "5+ years experience with Python",
                "keywords": ["python", "fastapi", "docker", "postgresql", "rest api"],
                "score_threshold": 50.0,
            }
        }


class JobPostUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    requirements: Optional[str] = None
    keywords: Optional[List[str]] = None
    score_threshold: Optional[float] = None
    max_candidates: Optional[int] = None
    status: Optional[str] = None


class JobPostResponse(BaseModel):
    id: str
    admin_id: str
    title: str
    description: str
    requirements: Optional[str]
    keywords: List[str]
    score_threshold: float
    max_candidates: Optional[int]
    status: str
    created_at: datetime
    updated_at: datetime
    candidate_count: Optional[int] = 0

    class Config:
        from_attributes = True
