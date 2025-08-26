/**
 * API client for the prediction service
 */

export interface Prediction {
  id: number;
  statement: string;
  category: string;
  confidence: number;
  due_at: string;
  status: 'open' | 'resolved';
  outcome?: number;
  created_at: string;
  updated_at: string;
}

export interface PredictionWithScore extends Prediction {
  brier_score?: number;
}

export interface CreatePredictionData {
  statement: string;
  category: string;
  confidence: number;
  due_at: string;
}

export interface LeaderboardStats {
  mean_brier_overall?: number;
  mean_brier_by_category: Record<string, number>;
  open_count: number;
  resolved_count: number;
}

const API_BASE = '/api';

export class PredictionAPI {
  static async createPrediction(data: CreatePredictionData): Promise<Prediction> {
    const response = await fetch(`${API_BASE}/predictions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || 'Failed to create prediction');
    }

    return response.json();
  }

  static async getPredictions(filters?: {
    status?: 'open' | 'resolved';
    category?: string;
  }): Promise<Prediction[]> {
    const params = new URLSearchParams();
    if (filters?.status) params.append('status', filters.status);
    if (filters?.category) params.append('category', filters.category);

    const response = await fetch(`${API_BASE}/predictions?${params}`);
    
    if (!response.ok) {
      throw new Error('Failed to fetch predictions');
    }

    return response.json();
  }

  static async resolvePrediction(
    id: number,
    outcome: number
  ): Promise<PredictionWithScore> {
    const response = await fetch(`${API_BASE}/predictions/${id}/resolve`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ outcome }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || 'Failed to resolve prediction');
    }

    return response.json();
  }

  static async getLeaderboardStats(): Promise<LeaderboardStats> {
    const response = await fetch(`${API_BASE}/stats/leaderboard`);
    
    if (!response.ok) {
      throw new Error('Failed to fetch leaderboard stats');
    }

    return response.json();
  }
}