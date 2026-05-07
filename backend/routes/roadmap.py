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

class RoadmapRequest(BaseModel):

    role: str

# ================= ROADMAP =================

@router.post("/career-roadmap")

def career_roadmap(data: RoadmapRequest):

    prompt = f"""
    Create a beginner to advanced roadmap for becoming a {data.role}.

    Give:
    - important skills
    - technologies
    - projects
    - estimated duration

    Keep response clean and structured.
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
        "roadmap": response.choices[0].message.content
    }
