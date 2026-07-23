from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import func
from typing import List, Optional
from database.connection import get_db
from models.user import User
from models.job_post import JobPost, JobStatus
from models.application import Application, ApplicationStatus
from schemas.job_post import JobPostCreate, JobPostUpdate, JobPostResponse
from schemas.application import ApplicationResponse
from auth.dependencies import require_admin

router = APIRouter(prefix="/api/admin", tags=["Admin"])


@router.post("/jobs", response_model=JobPostResponse, status_code=status.HTTP_201_CREATED)
async def create_job(
    job_data: JobPostCreate,
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    """Create a new job post with keywords and score threshold."""
    # Normalize keywords to lowercase
    keywords = [kw.strip().lower() for kw in job_data.keywords if kw.strip()]

    job = JobPost(
        admin_id=admin.id,
        title=job_data.title,
        description=job_data.description,
        requirements=job_data.requirements,
        keywords=keywords,
        score_threshold=job_data.score_threshold or 50.0,
        max_candidates=job_data.max_candidates,
    )
    db.add(job)
    db.commit()
    db.refresh(job)

    return _job_to_response(job, db)


@router.get("/jobs", response_model=List[JobPostResponse])
async def list_jobs(
    status_filter: Optional[str] = None,
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    """List all job posts created by the admin."""
    query = db.query(JobPost).filter(JobPost.admin_id == admin.id)
    if status_filter:
        query = query.filter(JobPost.status == status_filter)
    jobs = query.order_by(JobPost.created_at.desc()).all()
    return [_job_to_response(job, db) for job in jobs]


@router.get("/jobs/{job_id}", response_model=JobPostResponse)
async def get_job(
    job_id: str,
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    """Get a specific job post by ID."""
    job = db.query(JobPost).filter(JobPost.id == job_id, JobPost.admin_id == admin.id).first()
    if not job:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Job not found")
    return _job_to_response(job, db)


@router.put("/jobs/{job_id}", response_model=JobPostResponse)
async def update_job(
    job_id: str,
    update_data: JobPostUpdate,
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    """Update a job post."""
    job = db.query(JobPost).filter(JobPost.id == job_id, JobPost.admin_id == admin.id).first()
    if not job:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Job not found")

    update_dict = update_data.model_dump(exclude_unset=True)
    if "keywords" in update_dict and update_dict["keywords"]:
        update_dict["keywords"] = [kw.strip().lower() for kw in update_dict["keywords"] if kw.strip()]
    if "status" in update_dict:
        try:
            update_dict["status"] = JobStatus(update_dict["status"])
        except ValueError:
            raise HTTPException(status_code=400, detail="Invalid status")

    for key, value in update_dict.items():
        setattr(job, key, value)

    db.commit()
    db.refresh(job)
    return _job_to_response(job, db)


@router.delete("/jobs/{job_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_job(
    job_id: str,
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    """Delete a job post."""
    job = db.query(JobPost).filter(JobPost.id == job_id, JobPost.admin_id == admin.id).first()
    if not job:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Job not found")
    db.delete(job)
    db.commit()


@router.get("/jobs/{job_id}/candidates", response_model=List[ApplicationResponse])
async def get_job_candidates(
    job_id: str,
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    """List all candidates who applied to a specific job."""
    job = db.query(JobPost).filter(JobPost.id == job_id, JobPost.admin_id == admin.id).first()
    if not job:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Job not found")

    applications = (
        db.query(Application)
        .filter(Application.job_post_id == job_id)
        .order_by(Application.final_score.desc().nullslast(), Application.created_at.desc())
        .all()
    )
    return [_application_to_response(app, db) for app in applications]


@router.get("/candidates/{application_id}", response_model=ApplicationResponse)
async def get_candidate_detail(
    application_id: str,
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    """Get detailed candidate application info."""
    application = db.query(Application).filter(Application.id == application_id).first()
    if not application:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Application not found")

    # Verify admin owns the related job
    job = db.query(JobPost).filter(
        JobPost.id == application.job_post_id, JobPost.admin_id == admin.id
    ).first()
    if not job:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Access denied")

    return _application_to_response(application, db)


@router.get("/dashboard/stats")
async def get_dashboard_stats(
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    """Get aggregate dashboard statistics for the admin."""
    total_jobs = db.query(func.count(JobPost.id)).filter(JobPost.admin_id == admin.id).scalar()
    active_jobs = (
        db.query(func.count(JobPost.id))
        .filter(JobPost.admin_id == admin.id, JobPost.status == JobStatus.active)
        .scalar()
    )

    # Get all applications for admin's jobs
    admin_job_ids = [
        j.id for j in db.query(JobPost.id).filter(JobPost.admin_id == admin.id).all()
    ]
    total_candidates = (
        db.query(func.count(Application.id))
        .filter(Application.job_post_id.in_(admin_job_ids))
        .scalar()
        if admin_job_ids
        else 0
    )
    passed_cv = (
        db.query(func.count(Application.id))
        .filter(
            Application.job_post_id.in_(admin_job_ids),
            Application.status.in_([
                ApplicationStatus.interview_ready,
                ApplicationStatus.interview_submitted,
                ApplicationStatus.completed,
            ]),
        )
        .scalar()
        if admin_job_ids
        else 0
    )
    avg_score = (
        db.query(func.avg(Application.final_score))
        .filter(
            Application.job_post_id.in_(admin_job_ids),
            Application.final_score.isnot(None),
        )
        .scalar()
        if admin_job_ids
        else None
    )

    return {
        "total_jobs": total_jobs,
        "active_jobs": active_jobs,
        "total_candidates": total_candidates,
        "passed_cv_screening": passed_cv,
        "average_final_score": round(avg_score, 1) if avg_score else None,
        "pass_rate": round((passed_cv / total_candidates * 100), 1) if total_candidates > 0 else 0,
    }


def _job_to_response(job: JobPost, db: Session) -> JobPostResponse:
    """Convert a JobPost model to a response schema."""
    candidate_count = (
        db.query(func.count(Application.id))
        .filter(Application.job_post_id == job.id)
        .scalar()
    )
    return JobPostResponse(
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
        candidate_count=candidate_count,
    )


def _application_to_response(app: Application, db: Session) -> ApplicationResponse:
    """Convert an Application model to a response schema."""
    candidate = db.query(User).filter(User.id == app.candidate_id).first()
    job = db.query(JobPost).filter(JobPost.id == app.job_post_id).first()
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
        candidate_name=candidate.full_name if candidate else None,
        candidate_email=candidate.email if candidate else None,
        job_title=job.title if job else None,
    )
