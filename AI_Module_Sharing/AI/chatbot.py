import json
from typing import List, Optional, Dict, Any

try:
    from gemini_client import generate_response, clean_json_text
except ImportError:
    from .gemini_client import generate_response, clean_json_text


def create_tutor_prompt(topic: str, level: str, question: str, chat_history: Optional[List[dict]] = None) -> str:
    """Construct an educational tutor prompt calibrated to student level and conversational context."""
    if level == "Beginner":
        instruction = "Explain concepts in clear, simple language with relatable real-world analogies and beginner-friendly code snippets."
    elif level == "Intermediate":
        instruction = "Explain concepts with practical design patterns, idiomatic code examples, and trade-off considerations."
    else:
        instruction = "Provide deep architectural analysis, internal runtime mechanics, performance implications, and production-grade patterns."

    history_text = ""
    if chat_history:
        for message in chat_history[-6:]:
            role = "Student" if message.get("role") == "user" else "AI Tutor"
            history_text += f"\n{role}: {message.get('content', '')}"

    prompt = f"""
    You are LearnMate AI, an expert, encouraging, real-time technical tutor.

    Subject: {topic}
    Student Proficiency Level: {level}

    Instruction:
    {instruction}

    Conversation History:
    {history_text or "No prior messages."}

    Student's Current Question:
    {question}

    You MUST respond with valid JSON with two fields:
    1. "reply": A comprehensive, well-structured response in GitHub Flavored Markdown (including clear headings, step-by-step reasoning, practical code snippets, and key takeaways).
    2. "suggested_questions": A list of exactly 3 relevant, highly specific follow-up questions the student might want to ask next based on your answer.

    Format:
    {{
        "reply": "Your markdown answer here...",
        "suggested_questions": [
            "Follow-up question 1",
            "Follow-up question 2",
            "Follow-up question 3"
        ]
    }}
    """
    return prompt.strip()


def ask_tutor_with_suggestions(
    topic: str,
    level: str,
    question: str,
    chat_history: Optional[List[dict]] = None
) -> Dict[str, Any]:
    """Live AI Tutor interface providing real-time explanations and dynamic follow-up chips."""
    if chat_history is None:
        chat_history = []

    prompt = create_tutor_prompt(topic, level, question, chat_history)

    # Call Live LLM (Gemini or Groq) in JSON mode
    response_text = generate_response(prompt, json_mode=True)
    cleaned = clean_json_text(response_text)

    try:
        data = json.loads(cleaned)
        reply = data.get("reply", "")
        suggestions = data.get("suggested_questions", [])
        if not reply:
            reply = cleaned
    except Exception:
        reply = cleaned
        suggestions = [
            f"Can you give me a code example for {topic}?",
            f"How do I handle errors in {topic}?",
            "Can you test my understanding with a challenge?",
        ]

    chat_history.append({"role": "user", "content": question})
    chat_history.append({"role": "assistant", "content": reply})

    return {
        "reply": reply,
        "suggested_questions": suggestions[:3],
    }


def ask_tutor(
    topic: str,
    level: str,
    question: str,
    chat_history: Optional[List[dict]] = None
) -> str:
    """Direct live AI tutor reply."""
    res = ask_tutor_with_suggestions(topic, level, question, chat_history)
    return res["reply"]
