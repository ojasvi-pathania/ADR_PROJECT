from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from ai_engine import analyze_symptoms

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class SymptomRequest(BaseModel):
    symptom: str


@app.get("/")
def home():
    return {
        "message": "ADR Backend Running"
    }


@app.post("/analyze")
def analyze(data: SymptomRequest):

    result = analyze_symptoms(
        data.symptom
    )

    return result