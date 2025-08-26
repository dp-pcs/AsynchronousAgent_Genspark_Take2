/**
 * Utility functions for the prediction app
 */

/**
 * Format a percentage value (0-100) as a string with one decimal place
 */
export function formatPercentage(value: number): string {
  return `${value.toFixed(1)}%`;
}

/**
 * Format a confidence value (0-1) as a percentage string
 */
export function formatConfidence(confidence: number): string {
  return formatPercentage(confidence * 100);
}

/**
 * Format a date string for display
 */
export function formatDate(dateString: string): string {
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

/**
 * Format a Brier score with appropriate precision
 */
export function formatBrierScore(score: number): string {
  return score.toFixed(3);
}

/**
 * Get a color class for Brier score (lower is better)
 */
export function getBrierScoreColor(score: number): string {
  if (score < 0.1) return 'text-green-600';
  if (score < 0.25) return 'text-yellow-600';
  return 'text-red-600';
}

/**
 * Convert a date input value to ISO string format for API
 */
export function dateInputToISO(dateValue: string): string {
  return new Date(dateValue).toISOString();
}

/**
 * Convert ISO date string to date input format (YYYY-MM-DDTHH:MM)
 */
export function isoToDateInput(isoString: string): string {
  const date = new Date(isoString);
  return date.toISOString().slice(0, 16);
}

/**
 * Check if a date is in the future
 */
export function isFutureDate(dateString: string): boolean {
  return new Date(dateString) > new Date();
}