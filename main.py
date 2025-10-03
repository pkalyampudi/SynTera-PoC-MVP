
# main.py - FastAPI application entry point
from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
import uvicorn
from typing import List, Optional
import os
from datetime import datetime
import uuid

from database import get_db
from models import User, SyntheticPersona, Survey, SurveyResponse
from schemas import PersonaCreate, PersonaResponse, SurveyCreate, SurveyResponse
from ai_engine import PersonaGenerator, SurveyProcessor
from auth import get_current_user

app = FastAPI(
    title="Synthetic-People.ai API",
    description="AI-powered synthetic consumer research platform",
    version="1.0.0"
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "https://app.synthetic-people.ai"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

security = HTTPBearer()

# Initialize AI components
persona_generator = PersonaGenerator()
survey_processor = SurveyProcessor()

@app.get("/")
async def root():
    return {"message": "Synthetic-People.ai API v1.0.0"}

@app.get("/health")
async def health_check():
    return {"status": "healthy", "timestamp": datetime.utcnow()}

# Persona Management Endpoints
@app.post("/personas/", response_model=PersonaResponse)
async def create_persona(
    persona: PersonaCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Create a new synthetic persona using AI generation"""
    try:
        # Generate enhanced persona using AI
        ai_persona = await persona_generator.generate_persona(
            demographics=persona.demographics,
            psychographics=persona.psychographics,
            context=persona.context
        )

        # Save to database
        db_persona = SyntheticPersona(
            id=uuid.uuid4(),
            name=ai_persona.name,
            age_min=ai_persona.age_range[0],
            age_max=ai_persona.age_range[1],
            gender=ai_persona.gender,
            location=ai_persona.location,
            psychographic_traits=ai_persona.traits,
            behavioral_patterns=ai_persona.behaviors,
            created_by=current_user.id
        )

        db.add(db_persona)
        db.commit()
        db.refresh(db_persona)

        return PersonaResponse.from_orm(db_persona)

    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error creating persona: {str(e)}"
        )

@app.get("/personas/", response_model=List[PersonaResponse])
async def list_personas(
    skip: int = 0,
    limit: int = 20,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """List user's synthetic personas"""
    personas = db.query(SyntheticPersona).filter(
        SyntheticPersona.created_by == current_user.id
    ).offset(skip).limit(limit).all()

    return [PersonaResponse.from_orm(persona) for persona in personas]

# Survey Management Endpoints
@app.post("/surveys/", response_model=SurveyResponse)
async def create_survey(
    survey: SurveyCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Create a new survey"""
    db_survey = Survey(
        id=uuid.uuid4(),
        title=survey.title,
        description=survey.description,
        questions=survey.questions,
        target_personas=survey.target_personas,
        created_by=current_user.id
    )

    db.add(db_survey)
    db.commit()
    db.refresh(db_survey)

    return SurveyResponse.from_orm(db_survey)

@app.post("/surveys/{survey_id}/run")
async def run_survey(
    survey_id: uuid.UUID,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Execute survey with synthetic personas"""
    survey = db.query(Survey).filter(Survey.id == survey_id).first()
    if not survey:
        raise HTTPException(status_code=404, detail="Survey not found")

    # Get target personas
    personas = db.query(SyntheticPersona).filter(
        SyntheticPersona.id.in_(survey.target_personas)
    ).all()

    results = []
    for persona in personas:
        # Process survey with AI
        response = await survey_processor.process_survey(
            survey=survey,
            persona=persona
        )

        # Save response
        db_response = SurveyResponse(
            id=uuid.uuid4(),
            survey_id=survey.id,
            persona_id=persona.id,
            responses=response.answers,
            confidence_score=response.confidence,
            processing_time_ms=response.processing_time,
            llm_model=response.model_used
        )

        db.add(db_response)
        results.append(response)

    db.commit()

    return {
        "survey_id": survey_id,
        "responses_generated": len(results),
        "status": "completed"
    }

if __name__ == "__main__":
    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=8000,
        reload=True
    )
