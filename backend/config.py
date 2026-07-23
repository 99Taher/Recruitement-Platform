from pydantic_settings import BaseSettings
from pathlib import Path


class Settings(BaseSettings):
    """Application configuration loaded from environment variables."""

    # --- Database ---
    DATABASE_URL: str = "postgresql://recruiter:password@postgres:5432/recruitment_db"

    # --- Ollama LLM ---
    OLLAMA_BASE_URL: str = "http://ollama:11434"
    OLLAMA_MODEL: str = "llama3.2:1b"

    # --- JWT Authentication ---
    JWT_SECRET_KEY: str = "change-this-to-a-real-secret-key"
    JWT_ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60

    # --- File Uploads ---
    UPLOAD_DIR: str = str(Path(__file__).parent / "uploads")
    MAX_CV_SIZE_MB: int = 10

    # --- Scoring ---
    DEFAULT_SCORE_THRESHOLD: float = 50.0
    CV_WEIGHT: float = 0.4
    INTERVIEW_WEIGHT: float = 0.6

    # --- Interview ---
    NUM_TECHNICAL_QUESTIONS: int = 5
    NUM_SOFT_SKILL_QUESTIONS: int = 3
    NUM_QCM_QUESTIONS: int = 2

    class Config:
        env_file = ".env"
        case_sensitive = True


settings = Settings()
