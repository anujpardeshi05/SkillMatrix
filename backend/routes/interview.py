from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from openai import OpenAI, OpenAIError
import os

router = APIRouter()
MODEL = "llama-3.3-70b-versatile"

client = OpenAI(
    api_key=os.getenv("GROQ_API_KEY"),
    base_url="https://api.groq.com/openai/v1",
)


class QuestionRequest(BaseModel):
    role: str
    level: str = "Beginner"
    interview_type: str = "Technical"


class EvaluationRequest(BaseModel):
    role: str
    question: str
    answer: str
    level: str = "Beginner"
    interview_type: str = "Technical"


@router.post("/generate-interview-question")
@router.post("/generate-question")
def generate_question(data: QuestionRequest):
    prompt = f"""
    You are an AI interviewer.

    Generate exactly ONE realistic {data.level} level {data.interview_type}
    interview question for the role: {data.role}.

    If interview type is Communication, ask HR, personality, confidence,
    teamwork, or behavioral questions.

    If interview type is Technical, ask domain-specific technical questions.

    Return only the question.
    """

    try:
        response = client.chat.completions.create(
            model=MODEL,
            messages=[
                {
                    "role": "user",
                    "content": prompt,
                }
            ],
        )
    except OpenAIError as error:
        raise HTTPException(status_code=502, detail=str(error)) from error

    return {
        "question": response.choices[0].message.content,
    }


@router.post("/evaluate-interview-answer")
@router.post("/evaluate-answer")
def evaluate_answer(data: EvaluationRequest):
    prompt = f"""
    You are an AI interviewer.

    Role:
    {data.role}

    Interview Type:
    {data.interview_type}

    Level:
    {data.level}

    Question:
    {data.question}

    Candidate Answer:
    {data.answer}

    Evaluate the candidate professionally.

    Give:
    - score out of 10
    - strengths
    - weaknesses
    - improvement tips
    - confidence analysis

    Keep the feedback clear and structured.
    """

    try:
        response = client.chat.completions.create(
            model=MODEL,
            messages=[
                {
                    "role": "user",
                    "content": prompt,
                }
            ],
        )
    except OpenAIError as error:
        raise HTTPException(status_code=502, detail=str(error)) from error

    return {
        "evaluation": response.choices[0].message.content,
    }
