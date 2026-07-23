from graph.state import RecruitmentState
from graph.tools.cv_reader import read_cv_file


def parse_cv_node(state: RecruitmentState) -> dict:
    """Node: Extract text content from the uploaded CV file.

    Uses the cv_reader tool to parse PDF/DOCX files into raw text.
    """
    cv_file_path = state["cv_file_path"]

    # Use the tool to extract text
    cv_text = read_cv_file.invoke({"file_path": cv_file_path})

    if cv_text.startswith("Error:"):
        return {
            "cv_text": "",
            "passed_cv_screening": False,
            "rejection_reason": f"Could not parse CV: {cv_text}",
        }

    return {"cv_text": cv_text}
