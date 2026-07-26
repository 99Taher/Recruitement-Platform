import json
from graph.state import RecruitmentState
from langchain_ollama import ChatOllama
from langchain_core.messages import HumanMessage, SystemMessage
from config import settings


def question_generator_node(state: RecruitmentState) -> dict:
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

IMPORTANT:
- QCM questions must be specific to this exact job title, job description, and required technologies.
- Do not use generic repeated questions.
- Make the questions realistic and relevant to the role.
- For every QCM question, return "options" as an array of exactly 4 distinct strings.
- Do not merge the options into one string.
- Respond ONLY with valid JSON.

Use this exact structure:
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
            "question": "Your role-specific multiple choice question here?",
            "options": ["Option A", "Option B", "Option C", "Option D"]
        }}
    ]
}}"""
    
    messages = [
        SystemMessage(content="You are a precise interview question generator. Always respond with valid JSON only."),
        HumanMessage(content=prompt),
    ]

    response = llm.invoke(messages)

    try:
        content = response.content.strip()
        if "```json" in content:
            content = content.split("```json")[1].split("```")[0].strip()
        elif "```" in content:
            content = content.split("```")[1].split("```")[0].strip()

        parsed = json.loads(content)
        questions = parsed.get("questions", [])

        if not isinstance(questions, list):
            raise ValueError("Invalid questions payload")

        for q in questions:
            if q.get("type") == "qcm":
                options = q.get("options", [])
                if not isinstance(options, list) or len(options) != 4:
                    raise ValueError("Malformed QCM options")

        return {"questions": questions}

    except Exception:
        # One repair attempt with a stricter prompt
        repair_prompt = f"""You previously returned invalid or weak QCM content.
Re-generate the FULL JSON again.

Job title: {job_title}
Job description: {job_description}
Required skills: {', '.join(required_keywords)}
CV keywords: {', '.join(found_keywords)}

Rules:
- QCM questions must be strongly tied to this role.
- Give 4 distinct options for each QCM.
- Return only valid JSON.
"""
        repair_response = llm.invoke([
            SystemMessage(content="You are a precise interview question generator. Always respond with valid JSON only."),
            HumanMessage(content=repair_prompt),
        ])

        try:
            content = repair_response.content.strip()
            if "```json" in content:
                content = content.split("```json")[1].split("```")[0].strip()
            elif "```" in content:
                content = content.split("```")[1].split("```")[0].strip()

            parsed = json.loads(content)
            questions = parsed.get("questions", [])
            return {"questions": questions}
        except Exception:
            return {"questions": []}
