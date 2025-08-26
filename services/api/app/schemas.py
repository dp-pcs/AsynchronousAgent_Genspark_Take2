"""Pydantic schemas for request/response validation"""
from datetime import datetime
from typing import Optional, Dict
from pydantic import BaseModel, Field, field_validator
from app.models import PredictionStatus


class PredictionCreate(BaseModel):
    statement: str = Field(..., min_length=1, max_length=1000, description="Prediction statement")
    category: str = Field(..., min_length=1, max_length=100, description="Prediction category")
    confidence: float = Field(..., ge=0.01, le=0.99, description="Confidence level between 0.01 and 0.99")
    due_at: datetime = Field(..., description="Due date for the prediction")

    @field_validator('due_at')
    def due_at_must_be_future(cls, v):
        if v <= datetime.now():
            raise ValueError('due_at must be in the future')
        return v


class PredictionResolve(BaseModel):
    outcome: int = Field(..., ge=0, le=1, description="Outcome: 0 for false, 1 for true")


class PredictionResponse(BaseModel):
    id: int
    statement: str
    category: str
    confidence: float
    due_at: datetime
    status: PredictionStatus
    outcome: Optional[int] = None
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


class PredictionWithScore(PredictionResponse):
    brier_score: Optional[float] = None


class LeaderboardStats(BaseModel):
    mean_brier_overall: Optional[float] = None
    mean_brier_by_category: Dict[str, float] = {}
    open_count: int = 0
    resolved_count: int = 0


class ErrorResponse(BaseModel):
    detail: str