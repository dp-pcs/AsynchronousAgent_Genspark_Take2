"""Test cases for scoring functions"""
import pytest
from app.scoring import brier_score, mean_brier_score, calculate_category_stats


class TestBrierScore:
    """Test cases for brier_score function"""

    def test_perfect_prediction_true(self):
        """Test perfect prediction for true outcome"""
        # 99% confidence and outcome is true (1) should give very low score
        score = brier_score(0.99, 1)
        assert score == (0.99 - 1) ** 2
        assert abs(score - 0.0001) < 1e-10

    def test_perfect_prediction_false(self):
        """Test perfect prediction for false outcome"""
        # 1% confidence and outcome is false (0) should give very low score
        score = brier_score(0.01, 0)
        assert score == (0.01 - 0) ** 2
        assert score == 0.0001

    def test_worst_prediction_true(self):
        """Test worst prediction for true outcome"""
        # 1% confidence and outcome is true (1) should give high score
        score = brier_score(0.01, 1)
        assert score == (0.01 - 1) ** 2
        assert score == 0.9801

    def test_worst_prediction_false(self):
        """Test worst prediction for false outcome"""
        # 99% confidence and outcome is false (0) should give high score
        score = brier_score(0.99, 0)
        assert score == (0.99 - 0) ** 2
        assert score == 0.9801

    def test_uncertain_prediction(self):
        """Test uncertain prediction (50% confidence)"""
        # 50% confidence should give same score regardless of outcome
        score_true = brier_score(0.5, 1)
        score_false = brier_score(0.5, 0)
        assert score_true == score_false == 0.25

    def test_typical_cases(self):
        """Test typical prediction cases"""
        # 70% confidence, true outcome
        score = brier_score(0.7, 1)
        assert score == (0.7 - 1) ** 2
        assert abs(score - 0.09) < 1e-10
        
        # 30% confidence, false outcome
        score = brier_score(0.3, 0)
        assert score == (0.3 - 0) ** 2
        assert abs(score - 0.09) < 1e-10

    def test_confidence_bounds(self):
        """Test confidence boundary values"""
        # Test minimum confidence
        score = brier_score(0.01, 0)
        assert abs(score - 0.0001) < 1e-10
        
        # Test maximum confidence
        score = brier_score(0.99, 1)
        assert abs(score - 0.0001) < 1e-10

    def test_invalid_confidence_too_low(self):
        """Test error for confidence below 0.01"""
        with pytest.raises(ValueError, match="Confidence must be between 0.01 and 0.99"):
            brier_score(0.005, 1)

    def test_invalid_confidence_too_high(self):
        """Test error for confidence above 0.99"""
        with pytest.raises(ValueError, match="Confidence must be between 0.01 and 0.99"):
            brier_score(1.0, 1)

    def test_invalid_outcome(self):
        """Test error for invalid outcome values"""
        with pytest.raises(ValueError, match="Outcome must be 0 or 1"):
            brier_score(0.5, 2)
            
        with pytest.raises(ValueError, match="Outcome must be 0 or 1"):
            brier_score(0.5, -1)


class TestMeanBrierScore:
    """Test cases for mean_brier_score function"""

    def test_single_score(self):
        """Test mean of single score"""
        result = mean_brier_score([0.25])
        assert result == 0.25

    def test_multiple_scores(self):
        """Test mean of multiple scores"""
        scores = [0.1, 0.2, 0.3]
        result = mean_brier_score(scores)
        assert abs(result - 0.2) < 1e-10

    def test_empty_list(self):
        """Test error for empty scores list"""
        with pytest.raises(ValueError, match="Scores list cannot be empty"):
            mean_brier_score([])


class TestCalculateCategoryStats:
    """Test cases for calculate_category_stats function"""

    def test_single_category(self):
        """Test stats for single category"""
        predictions = [
            {'category': 'sports', 'brier_score': 0.1},
            {'category': 'sports', 'brier_score': 0.3}
        ]
        result = calculate_category_stats(predictions)
        assert result == {'sports': 0.2}

    def test_multiple_categories(self):
        """Test stats for multiple categories"""
        predictions = [
            {'category': 'sports', 'brier_score': 0.1},
            {'category': 'sports', 'brier_score': 0.3},
            {'category': 'tech', 'brier_score': 0.2},
            {'category': 'tech', 'brier_score': 0.4}
        ]
        result = calculate_category_stats(predictions)
        assert abs(result['sports'] - 0.2) < 1e-10
        assert abs(result['tech'] - 0.3) < 1e-10

    def test_empty_predictions(self):
        """Test stats for empty predictions list"""
        result = calculate_category_stats([])
        assert result == {}