/**
 * Test cases for API client functions
 */
import { PredictionAPI, CreatePredictionData } from '@/lib/api';

// Mock fetch globally
const mockFetch = jest.fn();
global.fetch = mockFetch;

describe('PredictionAPI', () => {
  beforeEach(() => {
    mockFetch.mockClear();
  });

  describe('createPrediction', () => {
    test('creates prediction successfully', async () => {
      const mockResponse = {
        id: 1,
        statement: 'Test prediction',
        category: 'test',
        confidence: 0.75,
        due_at: '2024-01-15T10:30:00.000Z',
        status: 'open',
        outcome: null,
        created_at: '2024-01-14T10:30:00.000Z',
        updated_at: '2024-01-14T10:30:00.000Z'
      };

      mockFetch.mockResolvedValue({
        ok: true,
        json: async () => mockResponse
      });

      const createData: CreatePredictionData = {
        statement: 'Test prediction',
        category: 'test',
        confidence: 0.75,
        due_at: '2024-01-15T10:30:00.000Z'
      };

      const result = await PredictionAPI.createPrediction(createData);

      expect(mockFetch).toHaveBeenCalledWith('/api/predictions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(createData)
      });

      expect(result).toEqual(mockResponse);
    });

    test('handles API error response', async () => {
      const errorResponse = {
        detail: 'Confidence must be between 0.01 and 0.99'
      };

      mockFetch.mockResolvedValue({
        ok: false,
        json: async () => errorResponse
      });

      const createData: CreatePredictionData = {
        statement: 'Test prediction',
        category: 'test',
        confidence: 1.5, // Invalid confidence
        due_at: '2024-01-15T10:30:00.000Z'
      };

      await expect(PredictionAPI.createPrediction(createData))
        .rejects.toThrow('Confidence must be between 0.01 and 0.99');
    });

    test('handles network error', async () => {
      mockFetch.mockResolvedValue({
        ok: false,
        json: async () => ({}) // No detail in error
      });

      const createData: CreatePredictionData = {
        statement: 'Test prediction',
        category: 'test',
        confidence: 0.75,
        due_at: '2024-01-15T10:30:00.000Z'
      };

      await expect(PredictionAPI.createPrediction(createData))
        .rejects.toThrow('Failed to create prediction');
    });
  });

  describe('getPredictions', () => {
    test('gets all predictions successfully', async () => {
      const mockResponse = [
        {
          id: 1,
          statement: 'Test prediction 1',
          category: 'test',
          confidence: 0.75,
          due_at: '2024-01-15T10:30:00.000Z',
          status: 'open' as const,
          created_at: '2024-01-14T10:30:00.000Z',
          updated_at: '2024-01-14T10:30:00.000Z'
        }
      ];

      mockFetch.mockResolvedValue({
        ok: true,
        json: async () => mockResponse
      });

      const result = await PredictionAPI.getPredictions();

      expect(mockFetch).toHaveBeenCalledWith('/api/predictions?');
      expect(result).toEqual(mockResponse);
    });

    test('gets predictions with filters', async () => {
      const mockResponse = [];

      mockFetch.mockResolvedValue({
        ok: true,
        json: async () => mockResponse
      });

      const result = await PredictionAPI.getPredictions({
        status: 'resolved',
        category: 'sports'
      });

      expect(mockFetch).toHaveBeenCalledWith('/api/predictions?status=resolved&category=sports');
      expect(result).toEqual(mockResponse);
    });

    test('handles fetch error', async () => {
      mockFetch.mockResolvedValue({
        ok: false
      });

      await expect(PredictionAPI.getPredictions())
        .rejects.toThrow('Failed to fetch predictions');
    });
  });

  describe('resolvePrediction', () => {
    test('resolves prediction successfully', async () => {
      const mockResponse = {
        id: 1,
        statement: 'Test prediction',
        category: 'test',
        confidence: 0.75,
        due_at: '2024-01-15T10:30:00.000Z',
        status: 'resolved' as const,
        outcome: 1,
        created_at: '2024-01-14T10:30:00.000Z',
        updated_at: '2024-01-15T12:00:00.000Z',
        brier_score: 0.0625
      };

      mockFetch.mockResolvedValue({
        ok: true,
        json: async () => mockResponse
      });

      const result = await PredictionAPI.resolvePrediction(1, 1);

      expect(mockFetch).toHaveBeenCalledWith('/api/predictions/1/resolve', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ outcome: 1 })
      });

      expect(result).toEqual(mockResponse);
      expect(result.brier_score).toBe(0.0625);
    });

    test('handles prediction not found', async () => {
      const errorResponse = {
        detail: 'Prediction not found'
      };

      mockFetch.mockResolvedValue({
        ok: false,
        json: async () => errorResponse
      });

      await expect(PredictionAPI.resolvePrediction(999, 1))
        .rejects.toThrow('Prediction not found');
    });

    test('handles already resolved prediction', async () => {
      const errorResponse = {
        detail: 'Prediction already resolved'
      };

      mockFetch.mockResolvedValue({
        ok: false,
        json: async () => errorResponse
      });

      await expect(PredictionAPI.resolvePrediction(1, 0))
        .rejects.toThrow('Prediction already resolved');
    });
  });

  describe('getLeaderboardStats', () => {
    test('gets leaderboard stats successfully', async () => {
      const mockResponse = {
        mean_brier_overall: 0.2,
        mean_brier_by_category: {
          sports: 0.15,
          tech: 0.25
        },
        open_count: 5,
        resolved_count: 10
      };

      mockFetch.mockResolvedValue({
        ok: true,
        json: async () => mockResponse
      });

      const result = await PredictionAPI.getLeaderboardStats();

      expect(mockFetch).toHaveBeenCalledWith('/api/stats/leaderboard');
      expect(result).toEqual(mockResponse);
    });

    test('handles empty stats', async () => {
      const mockResponse = {
        mean_brier_overall: null,
        mean_brier_by_category: {},
        open_count: 0,
        resolved_count: 0
      };

      mockFetch.mockResolvedValue({
        ok: true,
        json: async () => mockResponse
      });

      const result = await PredictionAPI.getLeaderboardStats();
      expect(result.mean_brier_overall).toBeNull();
      expect(result.mean_brier_by_category).toEqual({});
    });

    test('handles fetch error', async () => {
      mockFetch.mockResolvedValue({
        ok: false
      });

      await expect(PredictionAPI.getLeaderboardStats())
        .rejects.toThrow('Failed to fetch leaderboard stats');
    });
  });
});