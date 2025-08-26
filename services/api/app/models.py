"""Database models for the prediction app"""
from datetime import datetime
from enum import Enum
from sqlalchemy import Column, Integer, String, Float, DateTime, Index
from sqlalchemy.sql import func
from app.database import Base


class PredictionStatus(str, Enum):
    OPEN = "open"
    RESOLVED = "resolved"


class Prediction(Base):
    __tablename__ = "predictions"

    id = Column(Integer, primary_key=True, autoincrement=True)
    statement = Column(String, nullable=False)
    category = Column(String, nullable=False)
    confidence = Column(Float, nullable=False)  # 0.01 - 0.99
    due_at = Column(DateTime, nullable=False)
    status = Column(String, nullable=False, default=PredictionStatus.OPEN)
    outcome = Column(Integer, nullable=True)  # 0 or 1 when resolved
    created_at = Column(DateTime, nullable=False, default=func.now())
    updated_at = Column(DateTime, nullable=False, default=func.now(), onupdate=func.now())

    # Indexes for performance
    __table_args__ = (
        Index('idx_status_due_at', 'status', 'due_at'),
        Index('idx_category', 'category'),
    )