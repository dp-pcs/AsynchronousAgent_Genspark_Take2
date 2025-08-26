"""Test cases for API endpoints"""
import pytest
import httpx
from fastapi.testclient import TestClient
from datetime import datetime, timedelta
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from app.main import app
from app.database import get_db, Base
from app.models import Prediction, PredictionStatus

# Create test database
SQLALCHEMY_DATABASE_URL = "sqlite:///./test.db"
engine = create_engine(
    SQLALCHEMY_DATABASE_URL, connect_args={"check_same_thread": False}
)
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

def override_get_db():
    try:
        db = TestingSessionLocal()
        yield db
    finally:
        db.close()

app.dependency_overrides[get_db] = override_get_db

@pytest.fixture(scope="function")
def test_client():
    """Create test client and database"""
    Base.metadata.create_all(bind=engine)
    with TestClient(app) as client:
        yield client
    Base.metadata.drop_all(bind=engine)


class TestHealthEndpoint:
    """Test health check endpoint"""

    def test_health_check(self, test_client):
        """Test health endpoint returns success"""
        response = test_client.get("/health")
        assert response.status_code == 200
        data = response.json()
        assert data["status"] == "healthy"
        assert "timestamp" in data


class TestPredictionEndpoints:
    """Test prediction CRUD endpoints"""

    def test_create_prediction_success(self, test_client):
        """Test successful prediction creation"""
        future_date = (datetime.now() + timedelta(days=1)).isoformat()
        prediction_data = {
            "statement": "Test prediction statement",
            "category": "test",
            "confidence": 0.75,
            "due_at": future_date
        }
        
        response = test_client.post("/predictions", json=prediction_data)
        assert response.status_code == 200
        
        data = response.json()
        assert data["statement"] == prediction_data["statement"]
        assert data["category"] == prediction_data["category"]
        assert data["confidence"] == prediction_data["confidence"]
        assert data["status"] == "open"
        assert data["outcome"] is None
        assert "id" in data
        assert "created_at" in data

    def test_create_prediction_validation_errors(self, test_client):
        """Test prediction creation with validation errors"""
        # Test confidence out of range
        prediction_data = {
            "statement": "Test prediction",
            "category": "test",
            "confidence": 1.5,  # Invalid: > 0.99
            "due_at": (datetime.now() + timedelta(days=1)).isoformat()
        }
        
        response = test_client.post("/predictions", json=prediction_data)
        assert response.status_code == 422

        # Test past due date
        prediction_data = {
            "statement": "Test prediction",
            "category": "test",
            "confidence": 0.75,
            "due_at": (datetime.now() - timedelta(days=1)).isoformat()  # Past date
        }
        
        response = test_client.post("/predictions", json=prediction_data)
        assert response.status_code == 422

    def test_get_predictions_empty(self, test_client):
        """Test getting predictions when none exist"""
        response = test_client.get("/predictions")
        assert response.status_code == 200
        assert response.json() == []

    def test_get_predictions_with_data(self, test_client):
        """Test getting predictions with existing data"""
        # Create a prediction first
        future_date = (datetime.now() + timedelta(days=1)).isoformat()
        prediction_data = {
            "statement": "Test prediction",
            "category": "sports",
            "confidence": 0.8,
            "due_at": future_date
        }
        
        create_response = test_client.post("/predictions", json=prediction_data)
        assert create_response.status_code == 200
        
        # Get predictions
        response = test_client.get("/predictions")
        assert response.status_code == 200
        
        data = response.json()
        assert len(data) == 1
        assert data[0]["statement"] == prediction_data["statement"]

    def test_get_predictions_filtered_by_status(self, test_client):
        """Test getting predictions filtered by status"""
        # Create prediction
        future_date = (datetime.now() + timedelta(days=1)).isoformat()
        prediction_data = {
            "statement": "Test prediction",
            "category": "test",
            "confidence": 0.7,
            "due_at": future_date
        }
        
        create_response = test_client.post("/predictions", json=prediction_data)
        prediction_id = create_response.json()["id"]
        
        # Test filter by open status
        response = test_client.get("/predictions?status=open")
        assert response.status_code == 200
        assert len(response.json()) == 1

        # Test filter by resolved status (should be empty)
        response = test_client.get("/predictions?status=resolved")
        assert response.status_code == 200
        assert len(response.json()) == 0

    def test_resolve_prediction_success(self, test_client):
        """Test successful prediction resolution"""
        # Create prediction
        future_date = (datetime.now() + timedelta(days=1)).isoformat()
        prediction_data = {
            "statement": "Test prediction",
            "category": "test",
            "confidence": 0.8,
            "due_at": future_date
        }
        
        create_response = test_client.post("/predictions", json=prediction_data)
        prediction_id = create_response.json()["id"]
        
        # Resolve prediction
        resolve_data = {"outcome": 1}
        response = test_client.post(f"/predictions/{prediction_id}/resolve", json=resolve_data)
        
        assert response.status_code == 200
        data = response.json()
        assert data["status"] == "resolved"
        assert data["outcome"] == 1
        assert "brier_score" in data
        
        # Verify Brier score calculation
        expected_score = (0.8 - 1) ** 2  # (confidence - outcome)^2
        assert data["brier_score"] == expected_score

    def test_resolve_prediction_not_found(self, test_client):
        """Test resolving non-existent prediction"""
        resolve_data = {"outcome": 1}
        response = test_client.post("/predictions/999/resolve", json=resolve_data)
        assert response.status_code == 404

    def test_resolve_prediction_already_resolved(self, test_client):
        """Test resolving already resolved prediction"""
        # Create and resolve prediction
        future_date = (datetime.now() + timedelta(days=1)).isoformat()
        prediction_data = {
            "statement": "Test prediction",
            "category": "test", 
            "confidence": 0.7,
            "due_at": future_date
        }
        
        create_response = test_client.post("/predictions", json=prediction_data)
        prediction_id = create_response.json()["id"]
        
        # First resolution
        resolve_data = {"outcome": 1}
        response = test_client.post(f"/predictions/{prediction_id}/resolve", json=resolve_data)
        assert response.status_code == 200
        
        # Second resolution (should fail)
        response = test_client.post(f"/predictions/{prediction_id}/resolve", json=resolve_data)
        assert response.status_code == 400


class TestLeaderboardEndpoint:
    """Test leaderboard statistics endpoint"""

    def test_leaderboard_empty(self, test_client):
        """Test leaderboard with no predictions"""
        response = test_client.get("/stats/leaderboard")
        assert response.status_code == 200
        
        data = response.json()
        assert data["mean_brier_overall"] is None
        assert data["mean_brier_by_category"] == {}
        assert data["open_count"] == 0
        assert data["resolved_count"] == 0

    def test_leaderboard_with_predictions(self, test_client):
        """Test leaderboard with resolved predictions"""
        # Create multiple predictions in different categories
        predictions = [
            {"statement": "Sports prediction 1", "category": "sports", "confidence": 0.8},
            {"statement": "Sports prediction 2", "category": "sports", "confidence": 0.6},
            {"statement": "Tech prediction 1", "category": "tech", "confidence": 0.9},
        ]
        
        future_date = (datetime.now() + timedelta(days=1)).isoformat()
        prediction_ids = []
        
        for pred_data in predictions:
            full_data = {**pred_data, "due_at": future_date}
            response = test_client.post("/predictions", json=full_data)
            prediction_ids.append(response.json()["id"])
        
        # Resolve predictions with known outcomes
        outcomes = [1, 0, 1]  # True, False, True
        expected_scores = []
        
        for i, outcome in enumerate(outcomes):
            confidence = predictions[i]["confidence"]
            expected_score = (confidence - outcome) ** 2
            expected_scores.append(expected_score)
            
            resolve_data = {"outcome": outcome}
            response = test_client.post(f"/predictions/{prediction_ids[i]}/resolve", json=resolve_data)
            assert response.status_code == 200
        
        # Test leaderboard
        response = test_client.get("/stats/leaderboard")
        assert response.status_code == 200
        
        data = response.json()
        assert data["open_count"] == 0
        assert data["resolved_count"] == 3
        
        # Verify overall mean Brier score
        expected_mean = sum(expected_scores) / len(expected_scores)
        assert abs(data["mean_brier_overall"] - expected_mean) < 1e-10
        
        # Verify category breakdown
        assert "sports" in data["mean_brier_by_category"]
        assert "tech" in data["mean_brier_by_category"]
        
        # Sports: scores for 0.8->1 and 0.6->0
        sports_mean = ((0.8 - 1)**2 + (0.6 - 0)**2) / 2
        assert abs(data["mean_brier_by_category"]["sports"] - sports_mean) < 1e-10
        
        # Tech: score for 0.9->1
        tech_score = (0.9 - 1)**2
        assert abs(data["mean_brier_by_category"]["tech"] - tech_score) < 1e-10