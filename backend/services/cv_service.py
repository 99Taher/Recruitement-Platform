import os
import shutil
import uuid
from pathlib import Path
from fastapi import UploadFile, HTTPException, status
from PyPDF2 import PdfReader
from docx import Document
from config import settings


class CVService:
    """Service for handling CV file uploads and text extraction."""

    ALLOWED_EXTENSIONS = {".pdf", ".docx"}

    @staticmethod
    def _ensure_upload_dir():
        """Ensure the upload directory exists."""
        os.makedirs(settings.UPLOAD_DIR, exist_ok=True)

    @staticmethod
    def _validate_file(file: UploadFile) -> str:
        """Validate file type and size. Returns the file extension."""
        if not file.filename:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="No filename provided",
            )
        ext = Path(file.filename).suffix.lower()
        if ext not in CVService.ALLOWED_EXTENSIONS:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"File type '{ext}' not allowed. Accepted: {CVService.ALLOWED_EXTENSIONS}",
            )
        return ext

    @staticmethod
    async def save_cv(file: UploadFile, candidate_id: str) -> str:
        """Save the uploaded CV file and return the file path."""
        CVService._ensure_upload_dir()
        ext = CVService._validate_file(file)

        # Generate a unique filename
        filename = f"{candidate_id}_{uuid.uuid4().hex[:8]}{ext}"
        file_path = os.path.join(settings.UPLOAD_DIR, filename)

        # Save file
        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)

        return file_path

    @staticmethod
    def extract_text(file_path: str) -> str:
        """Extract text content from a CV file (PDF or DOCX)."""
        ext = Path(file_path).suffix.lower()

        if ext == ".pdf":
            return CVService._extract_pdf(file_path)
        elif ext == ".docx":
            return CVService._extract_docx(file_path)
        else:
            raise ValueError(f"Unsupported file type: {ext}")

    @staticmethod
    def _extract_pdf(file_path: str) -> str:
        """Extract text from a PDF file using PyPDF2."""
        try:
            reader = PdfReader(file_path)
            text_parts = []
            for page in reader.pages:
                page_text = page.extract_text()
                if page_text:
                    text_parts.append(page_text)
            return "\n".join(text_parts)
        except Exception as e:
            raise ValueError(f"Failed to extract text from PDF: {str(e)}")

    @staticmethod
    def _extract_docx(file_path: str) -> str:
        """Extract text from a DOCX file using python-docx."""
        try:
            doc = Document(file_path)
            text_parts = []
            for paragraph in doc.paragraphs:
                if paragraph.text.strip():
                    text_parts.append(paragraph.text)
            # Also extract from tables
            for table in doc.tables:
                for row in table.rows:
                    for cell in row.cells:
                        if cell.text.strip():
                            text_parts.append(cell.text)
            return "\n".join(text_parts)
        except Exception as e:
            raise ValueError(f"Failed to extract text from DOCX: {str(e)}")

    @staticmethod
    def delete_cv(file_path: str):
        """Delete a CV file from storage."""
        if os.path.exists(file_path):
            os.remove(file_path)
