import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from database.init_db import init_database
from routers.auth import router as auth_router
from routers.admin import router as admin_router
from routers.candidate import router as candidate_router
from routers.interview import router as interview_router
from config import settings

app = FastAPI(
    title="AI-Powered Recruitment Platform API",
    description="Backend API for CV analysis, screening, and automated interviews.",
    version="1.0.0",
)

# CORS middleware config
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, specify exact origins
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
def startup_event():
    """Run database initialization on startup."""
    init_database()
    # Create upload directory if it doesn't exist
    os.makedirs(settings.UPLOAD_DIR, exist_ok=True)
    print(f"📁 CV Upload directory verified at: {settings.UPLOAD_DIR}")


# Include routers
app.include_router(auth_router)
app.include_router(admin_router)
app.include_router(candidate_router)
app.include_router(interview_router)


@app.get("/")
def read_root():
    return {
        "message": "Welcome to the AI-Powered Recruitment Platform API",
        "docs_url": "/docs",
    }
