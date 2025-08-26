'use client';

import { useEffect, useState } from 'react';
import { LeaderboardStats, PredictionAPI } from '@/lib/api';
import { formatBrierScore, getBrierScoreColor } from '@/lib/utils';

interface LeaderboardProps {
  refreshTrigger: number;
}

export default function Leaderboard({ refreshTrigger }: LeaderboardProps) {
  const [stats, setStats] = useState<LeaderboardStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchStats = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const data = await PredictionAPI.getLeaderboardStats();
      setStats(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch stats');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, [refreshTrigger]);

  if (isLoading) {
    return (
      <div className="bg-white p-6 rounded-lg shadow-sm border">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">📊 Performance Stats</h2>
        <div className="animate-pulse">
          <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
          <div className="h-4 bg-gray-200 rounded w-1/2 mb-2"></div>
          <div className="h-4 bg-gray-200 rounded w-2/3"></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white p-6 rounded-lg shadow-sm border">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">📊 Performance Stats</h2>
        <div className="text-red-600 text-sm">
          Error: {error}
        </div>
      </div>
    );
  }

  if (!stats) {
    return null;
  }

  return (
    <div className="bg-white p-6 rounded-lg shadow-sm border">
      <h2 className="text-xl font-semibold text-gray-900 mb-4">📊 Performance Stats</h2>
      
      <div className="space-y-4">
        {/* Summary Stats */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          <div className="text-center p-3 bg-gray-50 rounded">
            <div className="text-2xl font-bold text-blue-600">{stats.open_count}</div>
            <div className="text-sm text-gray-600">Open</div>
          </div>
          <div className="text-center p-3 bg-gray-50 rounded">
            <div className="text-2xl font-bold text-green-600">{stats.resolved_count}</div>
            <div className="text-sm text-gray-600">Resolved</div>
          </div>
          <div className="text-center p-3 bg-gray-50 rounded col-span-2 md:col-span-1">
            <div className={`text-2xl font-bold ${stats.mean_brier_overall !== null && stats.mean_brier_overall !== undefined ? getBrierScoreColor(stats.mean_brier_overall) : 'text-gray-400'}`}>
              {stats.mean_brier_overall !== null && stats.mean_brier_overall !== undefined ? formatBrierScore(stats.mean_brier_overall) : 'N/A'}
            </div>
            <div className="text-sm text-gray-600">Overall Brier</div>
          </div>
        </div>

        {/* Overall Brier Score */}
        {stats.mean_brier_overall !== null && stats.mean_brier_overall !== undefined && (
          <div className="pt-4 border-t border-gray-200">
            <h3 className="font-medium text-gray-900 mb-2">Overall Performance</h3>
            <div className="flex items-center justify-between">
              <span className="text-gray-600">Mean Brier Score:</span>
              <span className={`font-semibold ${getBrierScoreColor(stats.mean_brier_overall!)}`}>
                {formatBrierScore(stats.mean_brier_overall!)}
              </span>
            </div>
            <div className="text-xs text-gray-500 mt-1">
              Lower is better • Perfect score: 0.000 • Random guessing: ~0.250
            </div>
          </div>
        )}

        {/* Category Breakdown */}
        {Object.keys(stats.mean_brier_by_category).length > 0 && (
          <div className="pt-4 border-t border-gray-200">
            <h3 className="font-medium text-gray-900 mb-3">Performance by Category</h3>
            <div className="space-y-2">
              {Object.entries(stats.mean_brier_by_category)
                .sort(([,a], [,b]) => a - b) // Sort by score (best first)
                .map(([category, score]) => (
                <div key={category} className="flex items-center justify-between py-2">
                  <span className="text-gray-700 capitalize">{category}</span>
                  <span className={`font-medium ${getBrierScoreColor(score)}`}>
                    {formatBrierScore(score)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Help Text */}
        <div className="pt-4 border-t border-gray-200">
          <div className="text-xs text-gray-500">
            <p className="mb-1">
              <strong>Brier Score:</strong> Measures prediction accuracy. 
              Score = (confidence - outcome)²
            </p>
            <p>
              <strong>Examples:</strong> 
              90% confidence + correct = 0.01 • 
              90% confidence + wrong = 0.81 • 
              50% confidence = 0.25 regardless
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}