import json
from graph.state import RecruitmentState
from langchain_ollama import ChatOllama
from langchain_core.messages import HumanMessage, SystemMessage
from config import settings


def question_generator_node(state: RecruitmentState) -> dict:
    """Node: Generate interview questions using the LLM.

    Generates technical, soft skill, and QCM questions based on the job
    description, required keywords, and the candidate's CV content.
    """
    job_title = state.get("job_title", "")
    job_description = state.get("job_description", "")
    required_keywords = state.get("required_keywords", [])
    cv_text = state.get("cv_text", "")
    found_keywords = state.get("found_keywords", [])

    llm = ChatOllama(
        base_url=settings.OLLAMA_BASE_URL,
        model=settings.OLLAMA_MODEL,
        temperature=0.7,
    )

    prompt = f"""You are a technical recruiter AI. Generate interview questions for a candidate applying for the position: "{job_title}".

Job Description:
{job_description}

Required Keywords/Skills: {', '.join(required_keywords)}
Keywords found in CV: {', '.join(found_keywords)}

CV Summary (first 2000 chars):
{cv_text[:2000]}

Generate exactly {settings.NUM_TECHNICAL_QUESTIONS} technical questions, {settings.NUM_SOFT_SKILL_QUESTIONS} soft skill questions, and {settings.NUM_QCM_QUESTIONS} QCM (multiple choice) questions.

You MUST respond in valid JSON format with this exact structure:
{{
    "questions": [
        {{
            "id": 1,
            "type": "technical",
            "question": "Your technical question here?",
            "options": null
        }},
        {{
            "id": 2,
            "type": "soft_skill",
            "question": "Your soft skill question here?",
            "options": null
        }},
        {{
            "id": 3,
            "type": "qcm",
            "question": "Your multiple choice question here?",
            "options": ["Option A", "Option B", "Option C", "Option D"]
        }}
    ]
}}

Rules:
- Technical questions should test deep knowledge of the required skills
- Soft skill questions should assess teamwork, communication, problem-solving
- QCM questions should have exactly 4 options with one correct answer
- Questions should be relevant to the job and the candidate's experience
- Number questions sequentially starting from 1
- Respond ONLY with the JSON, no extra text
"""

    messages = [
        SystemMessage(content="You are a precise interview question generator. Always respond with valid JSON only."),
        HumanMessage(content=prompt),
    ]

    response = llm.invoke(messages)

    # Parse the LLM response
    try:
        # Try to extract JSON from the response
        content = response.content.strip()
        # Handle cases where LLM wraps JSON in markdown code blocks
        if "```json" in content:
            content = content.split("```json")[1].split("```")[0].strip()
        elif "```" in content:
            content = content.split("```")[1].split("```")[0].strip()

        parsed = json.loads(content)
        questions = parsed.get("questions", [])
    except (json.JSONDecodeError, KeyError, IndexError):
        # Fallback: generate basic questions
        questions = _generate_fallback_questions(
            job_title, required_keywords, settings
        )

    return {"questions": questions}


def _generate_fallback_questions(job_title: str, keywords: list, settings) -> list:
    """Generate basic fallback questions if LLM response parsing fails."""
    questions = []
    q_id = 1

    # Technical questions
    for i in range(settings.NUM_TECHNICAL_QUESTIONS):
        kw = keywords[i] if i < len(keywords) else "the role"
        questions.append({
            "id": q_id,
            "type": "technical",
            "question": f"Can you explain your experience with {kw} and how you've used it in a production environment?",
            "options": None,
        })
        q_id += 1

    # Soft skill questions
    soft_skill_templates = [
        "Describe a challenging project you worked on and how you handled it.",
        "How do you handle disagreements with team members?",
        "Tell me about a time you had to learn a new technology quickly.",
        "How do you prioritize tasks when working on multiple projects?",
        "Describe your approach to code reviews and giving/receiving feedback.",
    ]
    for i in range(settings.NUM_SOFT_SKILL_QUESTIONS):
        questions.append({
            "id": q_id,
            "type": "soft_skill",
            "question": soft_skill_templates[i % len(soft_skill_templates)],
            "options": None,
        })
        q_id += 1

    # QCM questions
    for i in range(settings.NUM_QCM_QUESTIONS):
        kw = keywords[i] if i < len(keywords) else "software development"
        questions.append({
            "id": q_id,
            "type": "qcm",
            "question": f"Which of the following best describes {kw}?",
            "options": [
                "A framework for building applications",
                "A programming paradigm",
                "A deployment methodology",
                "A testing strategy",
            ],
        })
        q_id += 1

    return questions
