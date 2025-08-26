"""FastAPI main application"""
from fastapi import FastAPI, Depends, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from typing import List, Optional
from datetime import datetime

from app.database import get_db, create_tables
from app.models import Prediction, PredictionStatus
from app.schemas import (
    PredictionCreate, 
    PredictionResolve, 
    PredictionResponse, 
    PredictionWithScore,
    LeaderboardStats
)
from app.scoring import brier_score, calculate_category_stats

# Create FastAPI app
app = FastAPI(
    title="Prediction API",
    description="API for managing predictions and calculating Brier scores",
    version="1.0.0"
)

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],  # Next.js dev server
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize database on startup
@app.on_event("startup")
def startup_event():
    create_tables()


@app.get("/health")
def health_check():
    """Health check endpoint"""
    return {"status": "healthy", "timestamp": datetime.now()}


@app.post("/predictions", response_model=PredictionResponse)
def create_prediction(prediction: PredictionCreate, db: Session = Depends(get_db)):
    """Create a new prediction"""
    db_prediction = Prediction(
        statement=prediction.statement,
        category=prediction.category,
        confidence=prediction.confidence,
        due_at=prediction.due_at,
        status=PredictionStatus.OPEN
    )
    
    db.add(db_prediction)
    db.commit()
    db.refresh(db_prediction)
    
    return db_prediction


@app.get("/predictions", response_model=List[PredictionResponse])
def get_predictions(
    status: Optional[PredictionStatus] = Query(None, description="Filter by status"),
    category: Optional[str] = Query(None, description="Filter by category"),
    db: Session = Depends(get_db)
):
    """Get predictions with optional filters"""
    query = db.query(Prediction)
    
    if status:
        query = query.filter(Prediction.status == status)
    
    if category:
        query = query.filter(Prediction.category == category)
    
    return query.order_by(Prediction.created_at.desc()).all()


@app.post("/predictions/{prediction_id}/resolve", response_model=PredictionWithScore)
def resolve_prediction(
    prediction_id: int,
    resolution: PredictionResolve,
    db: Session = Depends(get_db)
):
    """Resolve a prediction and calculate Brier score"""
    # Get the prediction
    prediction = db.query(Prediction).filter(Prediction.id == prediction_id).first()
    
    if not prediction:
        raise HTTPException(status_code=404, detail="Prediction not found")
    
    if prediction.status == PredictionStatus.RESOLVED:
        raise HTTPException(status_code=400, detail="Prediction already resolved")
    
    # Update prediction
    prediction.status = PredictionStatus.RESOLVED
    prediction.outcome = resolution.outcome
    prediction.updated_at = datetime.now()
    
    db.commit()
    db.refresh(prediction)
    
    # Calculate Brier score
    score = brier_score(prediction.confidence, prediction.outcome)
    
    # Return prediction with Brier score
    response = PredictionWithScore.model_validate(prediction)
    response.brier_score = score
    
    return response


@app.get("/stats/leaderboard", response_model=LeaderboardStats)
def get_leaderboard_stats(db: Session = Depends(get_db)):
    """Get leaderboard statistics including Brier scores"""
    # Get all predictions
    all_predictions = db.query(Prediction).all()
    
    # Count open and resolved predictions
    open_count = sum(1 for p in all_predictions if p.status == PredictionStatus.OPEN)
    resolved_count = sum(1 for p in all_predictions if p.status == PredictionStatus.RESOLVED)
    
    # Get resolved predictions for scoring
    resolved_predictions = [p for p in all_predictions if p.status == PredictionStatus.RESOLVED]
    
    if not resolved_predictions:
        return LeaderboardStats(
            mean_brier_overall=None,
            mean_brier_by_category={},
            open_count=open_count,
            resolved_count=resolved_count
        )
    
    # Calculate Brier scores
    predictions_with_scores = []
    all_scores = []
    
    for prediction in resolved_predictions:
        score = brier_score(prediction.confidence, prediction.outcome)
        all_scores.append(score)
        predictions_with_scores.append({
            'category': prediction.category,
            'brier_score': score
        })
    
    # Calculate overall mean
    mean_brier_overall = sum(all_scores) / len(all_scores)
    
    # Calculate mean by category
    mean_brier_by_category = calculate_category_stats(predictions_with_scores)
    
    return LeaderboardStats(
        mean_brier_overall=mean_brier_overall,
        mean_brier_by_category=mean_brier_by_category,
        open_count=open_count,
        resolved_count=resolved_count
    )