
# ai_engine.py - Core AI processing engine
import openai
import anthropic
from typing import Dict, List, Any, Optional
import json
import asyncio
from dataclasses import dataclass
from datetime import datetime
import logging

logger = logging.getLogger(__name__)

@dataclass
class PersonaProfile:
    name: str
    age_range: tuple
    gender: str
    location: str
    traits: Dict[str, Any]
    behaviors: Dict[str, Any]
    backstory: str

@dataclass
class SurveyResult:
    answers: Dict[str, Any]
    confidence: float
    processing_time: int
    model_used: str
    reasoning: str

class PersonaGenerator:
    def __init__(self):
        self.openai_client = openai.AsyncClient()
        self.anthropic_client = anthropic.AsyncAnthropic()

    async def generate_persona(
        self,
        demographics: Dict[str, Any],
        psychographics: Dict[str, Any],
        context: Optional[str] = None
    ) -> PersonaProfile:
        """Generate a synthetic persona using AI"""

        prompt = self._build_persona_prompt(demographics, psychographics, context)

        try:
            response = await self.openai_client.chat.completions.create(
                model="gpt-4",
                messages=[
                    {"role": "system", "content": "You are an expert consumer researcher creating detailed, realistic personas."},
                    {"role": "user", "content": prompt}
                ],
                temperature=0.7,
                max_tokens=2000
            )

            persona_data = json.loads(response.choices[0].message.content)

            return PersonaProfile(
                name=persona_data["name"],
                age_range=(persona_data["age_min"], persona_data["age_max"]),
                gender=persona_data["gender"],
                location=persona_data["location"],
                traits=persona_data["psychographic_traits"],
                behaviors=persona_data["behavioral_patterns"],
                backstory=persona_data["backstory"]
            )

        except Exception as e:
            logger.error(f"Error generating persona: {e}")
            raise

    def _build_persona_prompt(self, demographics, psychographics, context):
        return f"""
        Create a detailed synthetic persona with the following characteristics:

        Demographics: {json.dumps(demographics)}
        Psychographics: {json.dumps(psychographics)}
        Context: {context or 'General consumer research'}

        Return a JSON object with:
        - name: A realistic name
        - age_min, age_max: Age range
        - gender: Gender identity
        - location: Geographic location
        - psychographic_traits: Detailed personality traits, values, interests
        - behavioral_patterns: Shopping habits, decision-making patterns
        - backstory: Brief personal background story

        Make the persona realistic and nuanced with human-like contradictions and complexity.
        """

class SurveyProcessor:
    def __init__(self):
        self.openai_client = openai.AsyncClient()
        self.anthropic_client = anthropic.AsyncAnthropic()

    async def process_survey(self, survey, persona) -> SurveyResult:
        """Process a survey with a synthetic persona"""
        start_time = datetime.now()

        prompt = self._build_survey_prompt(survey, persona)

        try:
            response = await self.openai_client.chat.completions.create(
                model="gpt-4",
                messages=[
                    {"role": "system", "content": f"You are {persona.name}, responding to a survey based on your personality and background."},
                    {"role": "user", "content": prompt}
                ],
                temperature=0.8,
                max_tokens=1500
            )

            processing_time = (datetime.now() - start_time).milliseconds
            survey_data = json.loads(response.choices[0].message.content)

            return SurveyResult(
                answers=survey_data["answers"],
                confidence=survey_data["confidence"],
                processing_time=processing_time,
                model_used="gpt-4",
                reasoning=survey_data["reasoning"]
            )

        except Exception as e:
            logger.error(f"Error processing survey: {e}")
            raise

    def _build_survey_prompt(self, survey, persona):
        return f"""
        Persona Background:
        Name: {persona.name}
        Demographics: Age {persona.age_min}-{persona.age_max}, {persona.gender}, {persona.location}
        Traits: {json.dumps(persona.psychographic_traits)}
        Behaviors: {json.dumps(persona.behavioral_patterns)}

        Survey: {survey.title}
        Questions: {json.dumps(survey.questions)}

        Respond to this survey as {persona.name} would, staying true to their personality and background.

        Return JSON with:
        - answers: Object with question_id: answer pairs
        - confidence: Float 0-1 indicating response confidence
        - reasoning: Brief explanation of key response reasoning

        Be authentic to the persona's character while providing realistic, nuanced responses.
        """
