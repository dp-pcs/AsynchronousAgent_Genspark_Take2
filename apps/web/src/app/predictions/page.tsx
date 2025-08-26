'use client';

import { useState, useEffect } from 'react';
import { Prediction, PredictionAPI } from '@/lib/api';
import PredictionForm from '@/components/PredictionForm';
import PredictionList from '@/components/PredictionList';
import Leaderboard from '@/components/Leaderboard';

type FilterStatus = 'all' | 'open' | 'resolved';

export default function PredictionsPage() {
  const [predictions, setPredictions] = useState<Prediction[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filterStatus, setFilterStatus] = useState<FilterStatus>('all');
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const fetchPredictions = async () => {
    try {
      setIsLoading(true);
      setError(null);
      
      const filters = filterStatus === 'all' ? {} : { status: filterStatus as 'open' | 'resolved' };
      const data = await PredictionAPI.getPredictions(filters);
      setPredictions(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch predictions');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchPredictions();
  }, [filterStatus, refreshTrigger]);

  const handleSuccess = () => {
    setRefreshTrigger(prev => prev + 1);
  };

  const handleResolved = () => {
    setRefreshTrigger(prev => prev + 1);
  };

  const openCount = predictions.filter(p => p.status === 'open').length;
  const resolvedCount = predictions.filter(p => p.status === 'resolved').length;

  return (
    <div className="px-4 space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Predictions</h1>
        <p className="text-gray-600">
          Make predictions, assign confidence levels, and track your accuracy with Brier scores.
        </p>
      </div>

      {/* Two Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column - Form and Stats */}
        <div className="space-y-6">
          <PredictionForm onSuccess={handleSuccess} />
          <Leaderboard refreshTrigger={refreshTrigger} />
        </div>

        {/* Right Column - Predictions List */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-lg shadow-sm border">
            {/* Filter Tabs */}
            <div className="border-b border-gray-200">
              <div className="flex space-x-1 p-1">
                {[
                  { key: 'all', label: `All (${predictions.length})` },
                  { key: 'open', label: `Open (${openCount})` },
                  { key: 'resolved', label: `Resolved (${resolvedCount})` }
                ].map(({ key, label }) => (
                  <button
                    key={key}
                    onClick={() => setFilterStatus(key as FilterStatus)}
                    className={`px-3 py-2 text-sm font-medium rounded transition-colors ${
                      filterStatus === key
                        ? 'bg-blue-100 text-blue-700'
                        : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {/* Content */}
            <div className="p-6">
              {error && (
                <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-md">
                  <p className="text-sm text-red-600">{error}</p>
                  <button
                    onClick={() => setRefreshTrigger(prev => prev + 1)}
                    className="text-sm text-red-700 underline mt-1"
                  >
                    Try again
                  </button>
                </div>
              )}

              {isLoading ? (
                <div className="space-y-4">
                  {[...Array(3)].map((_, i) => (
                    <div key={i} className="animate-pulse">
                      <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                      <div className="h-4 bg-gray-200 rounded w-1/2 mb-2"></div>
                      <div className="h-4 bg-gray-200 rounded w-2/3"></div>
                    </div>
                  ))}
                </div>
              ) : (
                <PredictionList predictions={predictions} onResolved={handleResolved} />
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}