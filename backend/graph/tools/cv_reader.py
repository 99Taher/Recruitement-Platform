from pathlib import Path
from PyPDF2 import PdfReader
from docx import Document
from langchain_core.tools import tool


@tool
def read_cv_file(file_path: str) -> str:
    """Read and extract text content from a CV file (PDF or DOCX).

    Args:
        file_path: Absolute path to the CV file.

    Returns:
        Extracted text content from the CV.
    """
    path = Path(file_path)
    if not path.exists():
        return f"Error: File not found at {file_path}"

    ext = path.suffix.lower()

    if ext == ".pdf":
        return _extract_pdf(file_path)
    elif ext == ".docx":
        return _extract_docx(file_path)
    else:
        return f"Error: Unsupported file type '{ext}'. Only PDF and DOCX are supported."


def _extract_pdf(file_path: str) -> str:
    """Extract text from PDF using PyPDF2."""
    try:
        reader = PdfReader(file_path)
        text_parts = []
        for page in reader.pages:
            page_text = page.extract_text()
            if page_text:
                text_parts.append(page_text)
        text = "\n".join(text_parts)
        return text if text.strip() else "Error: No text could be extracted from the PDF."
    except Exception as e:
        return f"Error extracting PDF: {str(e)}"


def _extract_docx(file_path: str) -> str:
    """Extract text from DOCX using python-docx."""
    try:
        doc = Document(file_path)
        text_parts = []
        for paragraph in doc.paragraphs:
            if paragraph.text.strip():
                text_parts.append(paragraph.text)
        for table in doc.tables:
            for row in table.rows:
                for cell in row.cells:
                    if cell.text.strip():
                        text_parts.append(cell.text)
        text = "\n".join(text_parts)
        return text if text.strip() else "Error: No text could be extracted from the DOCX."
    except Exception as e:
        return f"Error extracting DOCX: {str(e)}"
