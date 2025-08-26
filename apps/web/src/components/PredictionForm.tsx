'use client';

import { useState } from 'react';
import { CreatePredictionData, PredictionAPI } from '@/lib/api';
import { dateInputToISO, isFutureDate } from '@/lib/utils';

interface PredictionFormProps {
  onSuccess: () => void;
}

const CATEGORIES = [
  'sports',
  'tech',
  'markets',
  'politics',
  'entertainment',
  'science',
  'weather',
  'personal'
];

export default function PredictionForm({ onSuccess }: PredictionFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    statement: '',
    category: '',
    confidence: 50,
    due_at: ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      // Validate future date
      if (!isFutureDate(formData.due_at)) {
        throw new Error('Due date must be in the future');
      }

      const data: CreatePredictionData = {
        statement: formData.statement,
        category: formData.category,
        confidence: formData.confidence / 100, // Convert percentage to decimal
        due_at: dateInputToISO(formData.due_at)
      };

      await PredictionAPI.createPrediction(data);
      
      // Reset form
      setFormData({
        statement: '',
        category: '',
        confidence: 50,
        due_at: ''
      });
      
      onSuccess();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create prediction');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleConfidenceChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({ ...prev, confidence: Number(e.target.value) }));
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-sm border">
      <h2 className="text-xl font-semibold text-gray-900 mb-4">Create New Prediction</h2>
      
      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-md">
          <p className="text-sm text-red-600">{error}</p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="statement" className="block text-sm font-medium text-gray-700 mb-1">
            Prediction Statement *
          </label>
          <textarea
            id="statement"
            required
            value={formData.statement}
            onChange={(e) => setFormData(prev => ({ ...prev, statement: e.target.value }))}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            rows={3}
            placeholder="e.g., Commanders will beat Giants in Week 1"
            maxLength={1000}
          />
        </div>

        <div>
          <label htmlFor="category" className="block text-sm font-medium text-gray-700 mb-1">
            Category *
          </label>
          <select
            id="category"
            required
            value={formData.category}
            onChange={(e) => setFormData(prev => ({ ...prev, category: e.target.value }))}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="">Select a category...</option>
            {CATEGORIES.map(category => (
              <option key={category} value={category}>
                {category.charAt(0).toUpperCase() + category.slice(1)}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="confidence" className="block text-sm font-medium text-gray-700 mb-1">
            Confidence Level: {formData.confidence}%
          </label>
          <div className="flex items-center space-x-3">
            <span className="text-sm text-gray-500">1%</span>
            <input
              type="range"
              id="confidence"
              min="1"
              max="99"
              value={formData.confidence}
              onChange={handleConfidenceChange}
              className="flex-1 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer slider"
            />
            <span className="text-sm text-gray-500">99%</span>
          </div>
          <input
            type="number"
            min="1"
            max="99"
            value={formData.confidence}
            onChange={(e) => setFormData(prev => ({ ...prev, confidence: Number(e.target.value) }))}
            className="mt-2 w-20 px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
        </div>

        <div>
          <label htmlFor="due_at" className="block text-sm font-medium text-gray-700 mb-1">
            Due Date *
          </label>
          <input
            type="datetime-local"
            id="due_at"
            required
            value={formData.due_at}
            onChange={(e) => setFormData(prev => ({ ...prev, due_at: e.target.value }))}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white font-medium py-2 px-4 rounded-md transition-colors"
        >
          {isSubmitting ? 'Creating...' : 'Create Prediction'}
        </button>
      </form>
    </div>
  );
}