from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv

load_dotenv()

from routes.interview import router as interview_router
from routes.mentor import router as mentor_router
from routes.mock_test import router as mock_test_router
from routes.recommendation import router as recommendation_router
from routes.roadmap import router as roadmap_router

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(recommendation_router)
app.include_router(interview_router)
app.include_router(mentor_router)
app.include_router(mock_test_router)
app.include_router(roadmap_router)


@app.get("/")
def home():
    return {"message": "SkillMatrix Backend Running"}
