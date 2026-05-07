from fastapi import APIRouter

router = APIRouter()


@router.get("/skills/{branch}")
def get_skills(branch: str):
    data = {
        "CSE": [
            "MERN Stack",
            "Java Development",
            "Python Development",
            "Cloud Computing",
            "Cyber Security",
            "DevOps",
        ],
        "AIML": [
            "Machine Learning",
            "Deep Learning",
            "Data Science",
            "Computer Vision",
            "NLP",
            "MLOps",
        ],
        "IT": [
            "Web Development",
            "Networking",
            "Cloud Computing",
            "Database Management",
            "Cyber Security",
            "DevOps",
        ],
    }

    return {"branch": branch, "skills": data.get(branch, [])}
