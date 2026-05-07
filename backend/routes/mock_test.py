from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from openai import OpenAI, OpenAIError
import os
import json
import re

router = APIRouter()
MODEL = "llama-3.3-70b-versatile"

client = OpenAI(
    api_key=os.getenv("GROQ_API_KEY"),
    base_url="https://api.groq.com/openai/v1"
)

class TestRequest(BaseModel):
    domain: str
    level: str
    count: int = 5

class TestAnswer(BaseModel):
    question: str
    selected: str
    answer: str

class TestEvaluationRequest(BaseModel):
    answers: list[TestAnswer]

def parse_json_array(content: str):
    try:
        return json.loads(content)
    except json.JSONDecodeError:
        match = re.search(r"\[[\s\S]*\]", content)
        if not match:
            raise
        return json.loads(match.group(0))

@router.post("/generate-test")
def generate_test(data: TestRequest):
    count = min(max(data.count, 1), 10)

    prompt = f"""
    Generate {count} MCQ questions for:

    Domain: {data.domain}
    Difficulty: {data.level}

    Return ONLY valid JSON. No markdown, no explanation outside JSON.

    Format:
    [
      {{
        "question": "",
        "options": ["", "", "", ""],
        "answer": "",
        "explanation": ""
      }}
    ]

    Rules:
    - answer must exactly match one option
    - options must contain 4 choices
    - explanation must be short
    """

    try:
        response = client.chat.completions.create(
            model=MODEL,
            messages=[
                {
                    "role": "user",
                    "content": prompt
                }
            ]
        )
    except OpenAIError as error:
        raise HTTPException(status_code=502, detail=str(error)) from error

    content = response.choices[0].message.content

    try:
        questions = parse_json_array(content or "")
    except (json.JSONDecodeError, TypeError) as error:
        raise HTTPException(status_code=502, detail="AI response was not valid JSON") from error

    return {
        "questions": questions
    }

@router.post("/evaluate-test")
def evaluate_test(data: TestEvaluationRequest):
    total = len(data.answers)
    correct = 0
    results = []

    for item in data.answers:
        is_correct = item.selected.strip() == item.answer.strip()
        if is_correct:
            correct += 1

        results.append({
            "question": item.question,
            "selected": item.selected,
            "answer": item.answer,
            "is_correct": is_correct,
        })

    percentage = round((correct / total) * 100, 2) if total else 0

    return {
        "score": correct,
        "total": total,
        "percentage": percentage,
        "results": results,
    }
