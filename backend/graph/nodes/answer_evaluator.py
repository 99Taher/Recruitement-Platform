import json
from graph.state import RecruitmentState
from langchain_ollama import ChatOllama
from langchain_core.messages import HumanMessage, SystemMessage
from config import settings


def answer_evaluator_node(state: RecruitmentState) -> dict:
    """Node: Evaluate all candidate answers using the LLM.

    Scores each answer on a 0-10 scale and provides feedback.
    """
    questions = state.get("questions", [])
    answers = state.get("candidate_answers", [])
    job_title = state.get("job_title", "")
    required_keywords = state.get("required_keywords", [])

    if not questions or not answers:
        return {
            "answer_evaluations": [],
            "interview_score": 0.0,
        }

    llm = ChatOllama(
        base_url=settings.OLLAMA_BASE_URL,
        model=settings.OLLAMA_MODEL,
        temperature=0.3,  # Low temperature for consistent scoring
    )

    # Build the Q&A pairs for evaluation
    qa_pairs = []
    for q in questions:
        matching_answer = next(
            (a for a in answers if a.get("question_id") == q["id"]), None
        )
        answer_text = matching_answer.get("answer", "No answer provided") if matching_answer else "No answer provided"
        qa_pairs.append({
            "id": q["id"],
            "type": q["type"],
            "question": q["question"],
            "options": q.get("options"),
            "answer": answer_text,
        })

    prompt = f"""You are an expert technical interviewer evaluating answers for the position: "{job_title}".
Required skills: {', '.join(required_keywords)}

Evaluate each answer below. For each answer, provide:
- A score from 0 to 10 (10 = excellent, 0 = completely wrong/empty)
- Brief feedback explaining the score

Questions and Answers to evaluate:
{json.dumps(qa_pairs, indent=2)}

You MUST respond in valid JSON format with this exact structure:
{{
    "evaluations": [
        {{
            "question_id": 1,
            "score": 7.5,
            "feedback": "Good understanding of the concept, but could elaborate more on practical applications."
        }}
    ]
}}

Scoring guidelines:
- 9-10: Excellent, comprehensive answer demonstrating deep expertise
- 7-8: Good answer with solid understanding
- 5-6: Adequate answer but lacking depth
- 3-4: Partial understanding with significant gaps
- 1-2: Poor answer showing minimal understanding
- 0: No answer or completely irrelevant

For QCM questions, score 10 if correct, 0 if wrong.
Respond ONLY with the JSON, no extra text.
"""

    messages = [
        SystemMessage(content="You are a precise interview evaluator. Always respond with valid JSON only."),
        HumanMessage(content=prompt),
    ]

    response = llm.invoke(messages)

    # Parse evaluations
    try:
        content = response.content.strip()
        if "```json" in content:
            content = content.split("```json")[1].split("```")[0].strip()
        elif "```" in content:
            content = content.split("```")[1].split("```")[0].strip()

        parsed = json.loads(content)
        evaluations = parsed.get("evaluations", [])
    except (json.JSONDecodeError, KeyError, IndexError):
        # Fallback: give default scores
        evaluations = [
            {
                "question_id": q["id"],
                "score": 5.0,
                "feedback": "Could not evaluate automatically. Manual review recommended.",
            }
            for q in questions
        ]

    # Calculate interview score (average of all evaluations, scaled to 0-100)
    if evaluations:
        total_score = sum(e.get("score", 0) for e in evaluations)
        interview_score = (total_score / (len(evaluations) * 10)) * 100
    else:
        interview_score = 0.0

    return {
        "answer_evaluations": evaluations,
        "interview_score": round(interview_score, 2),
    }
