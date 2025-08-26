'use client';

import { useState } from 'react';
import { Prediction, PredictionAPI, PredictionWithScore } from '@/lib/api';
import { formatDate, formatConfidence, formatBrierScore, getBrierScoreColor } from '@/lib/utils';

interface PredictionListProps {
  predictions: Prediction[];
  onResolved: () => void;
}

interface ResolveModalProps {
  prediction: Prediction;
  onClose: () => void;
  onResolved: () => void;
}

function ResolveModal({ prediction, onClose, onResolved }: ResolveModalProps) {
  const [isResolving, setIsResolving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<PredictionWithScore | null>(null);

  const handleResolve = async (outcome: number) => {
    setError(null);
    setIsResolving(true);

    try {
      const resolved = await PredictionAPI.resolvePrediction(prediction.id, outcome);
      setResult(resolved);
      onResolved();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to resolve prediction');
    } finally {
      setIsResolving(false);
    }
  };

  if (result) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-lg p-6 max-w-md w-full">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Prediction Resolved!
          </h3>
          
          <div className="space-y-3 mb-6">
            <p className="text-gray-700">
              <strong>Outcome:</strong> {result.outcome ? 'True' : 'False'}
            </p>
            <p className="text-gray-700">
              <strong>Your Confidence:</strong> {formatConfidence(result.confidence)}
            </p>
            <p className="text-gray-700">
              <strong>Brier Score:</strong>{' '}
              <span className={`font-semibold ${getBrierScoreColor(result.brier_score!)}`}>
                {formatBrierScore(result.brier_score!)}
              </span>
            </p>
            <div className="text-sm text-gray-500">
              Lower Brier scores are better! Perfect predictions have a score of 0.
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-md transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg p-6 max-w-md w-full">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          Resolve Prediction
        </h3>
        
        <div className="mb-6">
          <p className="text-gray-700 mb-2">
            <strong>Statement:</strong>
          </p>
          <p className="text-gray-900 bg-gray-50 p-3 rounded border">
            {prediction.statement}
          </p>
          <p className="text-sm text-gray-500 mt-2">
            Your confidence: {formatConfidence(prediction.confidence)}
          </p>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-md">
            <p className="text-sm text-red-600">{error}</p>
          </div>
        )}

        <div className="space-y-3">
          <p className="font-medium text-gray-900">What was the actual outcome?</p>
          
          <div className="flex space-x-3">
            <button
              onClick={() => handleResolve(1)}
              disabled={isResolving}
              className="flex-1 bg-green-600 hover:bg-green-700 disabled:bg-green-300 text-white font-medium py-2 px-4 rounded-md transition-colors"
            >
              True / Happened
            </button>
            <button
              onClick={() => handleResolve(0)}
              disabled={isResolving}
              className="flex-1 bg-red-600 hover:bg-red-700 disabled:bg-red-300 text-white font-medium py-2 px-4 rounded-md transition-colors"
            >
              False / Didn't Happen
            </button>
          </div>
          
          <button
            onClick={onClose}
            disabled={isResolving}
            className="w-full bg-gray-300 hover:bg-gray-400 disabled:bg-gray-200 text-gray-700 font-medium py-2 px-4 rounded-md transition-colors"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}

export default function PredictionList({ predictions, onResolved }: PredictionListProps) {
  const [selectedPrediction, setSelectedPrediction] = useState<Prediction | null>(null);

  const handleResolveClick = (prediction: Prediction) => {
    setSelectedPrediction(prediction);
  };

  const handleModalClose = () => {
    setSelectedPrediction(null);
  };

  const handleModalResolved = () => {
    setSelectedPrediction(null);
    onResolved();
  };

  if (predictions.length === 0) {
    return (
      <div className="bg-white p-8 rounded-lg shadow-sm border text-center">
        <p className="text-gray-500">No predictions yet. Create your first prediction above!</p>
      </div>
    );
  }

  return (
    <>
      <div className="space-y-4">
        {predictions.map((prediction) => (
          <div
            key={prediction.id}
            className="bg-white p-6 rounded-lg shadow-sm border"
          >
            <div className="flex justify-between items-start mb-4">
              <div className="flex-1">
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  {prediction.statement}
                </h3>
                <div className="flex flex-wrap gap-4 text-sm text-gray-600">
                  <span className="bg-gray-100 px-2 py-1 rounded">
                    {prediction.category}
                  </span>
                  <span>
                    Confidence: {formatConfidence(prediction.confidence)}
                  </span>
                  <span>
                    Due: {formatDate(prediction.due_at)}
                  </span>
                  <span>
                    Created: {formatDate(prediction.created_at)}
                  </span>
                </div>
              </div>
              
              <div className="ml-4 flex items-center space-x-2">
                <span
                  className={`px-2 py-1 text-xs font-medium rounded ${
                    prediction.status === 'open'
                      ? 'bg-yellow-100 text-yellow-800'
                      : 'bg-green-100 text-green-800'
                  }`}
                >
                  {prediction.status === 'open' ? 'Open' : 'Resolved'}
                </span>
                
                {prediction.status === 'open' && (
                  <button
                    onClick={() => handleResolveClick(prediction)}
                    className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium py-1 px-3 rounded transition-colors"
                  >
                    Resolve
                  </button>
                )}
              </div>
            </div>

            {prediction.status === 'resolved' && (
              <div className="pt-3 border-t border-gray-200">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600">
                    Outcome: <strong>{prediction.outcome ? 'True' : 'False'}</strong>
                  </span>
                  <span className="text-gray-600">
                    Updated: {formatDate(prediction.updated_at)}
                  </span>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {selectedPrediction && (
        <ResolveModal
          prediction={selectedPrediction}
          onClose={handleModalClose}
          onResolved={handleModalResolved}
        />
      )}
    </>
  );
}