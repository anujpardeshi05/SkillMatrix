from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from openai import OpenAI, OpenAIError
import os

router = APIRouter()
MODEL = "llama-3.3-70b-versatile"

client = OpenAI(
    api_key=os.getenv("GROQ_API_KEY"),
    base_url="https://api.groq.com/openai/v1"
)

# ================= MODEL =================

class MentorRequest(BaseModel):

    question: str

# ================= AI MENTOR =================

@router.post("/ai-mentor")

def ai_mentor(data: MentorRequest):

    prompt = f"""
    You are an AI technical mentor.

    Help students with:
    - coding
    - DSA
    - AI/ML
    - web development
    - career guidance
    - projects
    - interview preparation

    Question:
    {data.question}
    """

    try:
        response = client.chat.completions.create(

            model=MODEL,

            messages=[
                {
                    "role":"user",
                    "content":prompt
                }
            ]
        )
    except OpenAIError as error:
        raise HTTPException(status_code=502, detail=str(error)) from error

    return {
        "response": response.choices[0].message.content
    }
