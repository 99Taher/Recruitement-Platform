from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File
from sqlalchemy.orm import Session
from typing import List
from database.connection import get_db
from models.user import User
from models.job_post import JobPost, JobStatus
from models.application import Application, ApplicationStatus
from schemas.application import ApplicationResponse
from schemas.job_post import JobPostResponse
from auth.dependencies import require_candidate
from services.cv_service import CVService
from graph import run_cv_screening

router = APIRouter(prefix="/api/candidate", tags=["Candidate"])


@router.get("/jobs", response_model=List[JobPostResponse])
async def browse_jobs(
    candidate: User = Depends(require_candidate),
    db: Session = Depends(get_db),
):
    """Browse all active job postings."""
    jobs = (
        db.query(JobPost)
        .filter(JobPost.status == JobStatus.active)
        .order_by(JobPost.created_at.desc())
        .all()
    )
    return [
        JobPostResponse(
            id=str(job.id),
            admin_id=str(job.admin_id),
            title=job.title,
            description=job.description,
            requirements=job.requirements,
            keywords=job.keywords or [],
            score_threshold=job.score_threshold,
            max_candidates=job.max_candidates,
            status=job.status.value,
            created_at=job.created_at,
            updated_at=job.updated_at,
        )
        for job in jobs
    ]


@router.post("/apply/{job_id}", response_model=ApplicationResponse, status_code=status.HTTP_201_CREATED)
async def apply_to_job(
    job_id: str,
    cv_file: UploadFile = File(...),
    candidate: User = Depends(require_candidate),
    db: Session = Depends(get_db),
):
    """Apply to a job post by uploading a CV. Triggers AI-powered CV screening."""
    # Verify job exists and is active
    job = db.query(JobPost).filter(JobPost.id == job_id, JobPost.status == JobStatus.active).first()
    if not job:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Job not found or closed")

    # Check if candidate already applied
    existing = (
        db.query(Application)
        .filter(Application.candidate_id == candidate.id, Application.job_post_id == job_id)
        .first()
    )
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="You have already applied to this job",
        )

    # Save CV file
    cv_path = await CVService.save_cv(cv_file, str(candidate.id))

    # Create application record
    application = Application(
        candidate_id=candidate.id,
        job_post_id=job.id,
        cv_file_path=cv_path,
        status=ApplicationStatus.pending,
    )
    db.add(application)
    db.commit()
    db.refresh(application)

    # Run LangGraph CV screening agent
    try:
        result = await run_cv_screening(
            application_id=str(application.id),
            cv_file_path=cv_path,
            required_keywords=job.keywords or [],
            job_title=job.title,
            job_description=job.description,
            score_threshold=job.score_threshold,
            db=db,
        )
    except Exception as e:
        # If agent fails, still keep the application but mark an error
        application.feedback = f"CV screening error: {str(e)}"
        db.commit()

    # Refresh to get updated values
    db.refresh(application)

    return _build_response(application, candidate, job)


@router.get("/applications", response_model=List[ApplicationResponse])
async def my_applications(
    candidate: User = Depends(require_candidate),
    db: Session = Depends(get_db),
):
    """List all applications for the current candidate."""
    applications = (
        db.query(Application)
        .filter(Application.candidate_id == candidate.id)
        .order_by(Application.created_at.desc())
        .all()
    )
    result = []
    for app in applications:
        job = db.query(JobPost).filter(JobPost.id == app.job_post_id).first()
        result.append(_build_response(app, candidate, job))
    return result


@router.get("/applications/{application_id}", response_model=ApplicationResponse)
async def get_application(
    application_id: str,
    candidate: User = Depends(require_candidate),
    db: Session = Depends(get_db),
):
    """Get details of a specific application."""
    application = (
        db.query(Application)
        .filter(Application.id == application_id, Application.candidate_id == candidate.id)
        .first()
    )
    if not application:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Application not found")

    job = db.query(JobPost).filter(JobPost.id == application.job_post_id).first()
    return _build_response(application, candidate, job)


def _build_response(app: Application, candidate: User, job: JobPost = None) -> ApplicationResponse:
    return ApplicationResponse(
        id=str(app.id),
        candidate_id=str(app.candidate_id),
        job_post_id=str(app.job_post_id),
        cv_file_path=app.cv_file_path,
        found_keywords=app.found_keywords,
        missing_keywords=app.missing_keywords,
        cv_score=app.cv_score,
        interview_score=app.interview_score,
        final_score=app.final_score,
        status=app.status.value,
        feedback=app.feedback,
        created_at=app.created_at,
        updated_at=app.updated_at,
        candidate_name=candidate.full_name,
        candidate_email=candidate.email,
        job_title=job.title if job else None,
    )
