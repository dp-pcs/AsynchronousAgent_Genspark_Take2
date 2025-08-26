"""Brier score calculation for predictions"""
from typing import List, Dict


def brier_score(confidence: float, outcome: int) -> float:
    """
    Calculate Brier score for a single prediction.
    
    The Brier score is a proper scoring rule that measures the accuracy of 
    probabilistic predictions. Lower scores are better.
    
    Formula: score = (p - o)^2
    where p is the predicted probability and o is the actual outcome (0 or 1)
    
    Args:
        confidence: Predicted probability (0.01 ≤ p ≤ 0.99)
        outcome: Actual outcome (0 or 1)
        
    Returns:
        Brier score (0.0 to 1.0, lower is better)
        
    Raises:
        ValueError: If confidence is not in range [0.01, 0.99] or outcome not in {0, 1}
    """
    if not (0.01 <= confidence <= 0.99):
        raise ValueError("Confidence must be between 0.01 and 0.99")
    
    if outcome not in {0, 1}:
        raise ValueError("Outcome must be 0 or 1")
    
    return (confidence - outcome) ** 2


def mean_brier_score(scores: List[float]) -> float:
    """
    Calculate mean Brier score from a list of individual scores.
    
    Args:
        scores: List of Brier scores
        
    Returns:
        Mean Brier score (0.0 to 1.0)
        
    Raises:
        ValueError: If scores list is empty
    """
    if not scores:
        raise ValueError("Scores list cannot be empty")
    
    return sum(scores) / len(scores)


def calculate_category_stats(predictions_with_scores: List[Dict]) -> Dict[str, float]:
    """
    Calculate mean Brier score by category.
    
    Args:
        predictions_with_scores: List of dicts with 'category' and 'brier_score' keys
        
    Returns:
        Dict mapping category name to mean Brier score
    """
    category_scores = {}
    
    for pred in predictions_with_scores:
        category = pred['category']
        score = pred['brier_score']
        
        if category not in category_scores:
            category_scores[category] = []
        category_scores[category].append(score)
    
    return {
        category: mean_brier_score(scores)
        for category, scores in category_scores.items()
    }