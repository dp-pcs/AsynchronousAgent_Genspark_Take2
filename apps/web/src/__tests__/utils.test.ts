/**
 * Test cases for utility functions
 */
import {
  formatPercentage,
  formatConfidence,
  formatDate,
  formatBrierScore,
  getBrierScoreColor,
  dateInputToISO,
  isoToDateInput,
  isFutureDate
} from '@/lib/utils';

describe('formatPercentage', () => {
  test('formats percentage with one decimal place', () => {
    expect(formatPercentage(50)).toBe('50.0%');
    expect(formatPercentage(75.5)).toBe('75.5%');
    expect(formatPercentage(100)).toBe('100.0%');
    expect(formatPercentage(0)).toBe('0.0%');
  });

  test('handles edge cases', () => {
    expect(formatPercentage(0.1)).toBe('0.1%');
    expect(formatPercentage(99.9)).toBe('99.9%');
  });
});

describe('formatConfidence', () => {
  test('converts confidence to percentage', () => {
    expect(formatConfidence(0.5)).toBe('50.0%');
    expect(formatConfidence(0.75)).toBe('75.0%');
    expect(formatConfidence(0.01)).toBe('1.0%');
    expect(formatConfidence(0.99)).toBe('99.0%');
  });

  test('handles decimal precision', () => {
    expect(formatConfidence(0.123)).toBe('12.3%');
    expect(formatConfidence(0.877)).toBe('87.7%');
  });
});

describe('formatDate', () => {
  test('formats ISO date string', () => {
    const isoDate = '2024-01-15T10:30:00.000Z';
    const formatted = formatDate(isoDate);
    
    // The exact format may vary by locale, but should include key components
    expect(formatted).toMatch(/Jan|January/);
    expect(formatted).toMatch(/15/);
    expect(formatted).toMatch(/2024/);
    expect(formatted).toMatch(/10:/);
  });

  test('handles different date formats', () => {
    const isoDate = '2024-12-25T23:59:59.999Z';
    const formatted = formatDate(isoDate);
    
    expect(formatted).toMatch(/Dec|December/);
    expect(formatted).toMatch(/25/);
    expect(formatted).toMatch(/2024/);
  });
});

describe('formatBrierScore', () => {
  test('formats with 3 decimal places', () => {
    expect(formatBrierScore(0.1)).toBe('0.100');
    expect(formatBrierScore(0.25)).toBe('0.250');
    expect(formatBrierScore(0.12345)).toBe('0.123');
    expect(formatBrierScore(0.9876)).toBe('0.988');
  });

  test('handles edge cases', () => {
    expect(formatBrierScore(0)).toBe('0.000');
    expect(formatBrierScore(1)).toBe('1.000');
  });
});

describe('getBrierScoreColor', () => {
  test('returns green for excellent scores', () => {
    expect(getBrierScoreColor(0.05)).toBe('text-green-600');
    expect(getBrierScoreColor(0.09)).toBe('text-green-600');
  });

  test('returns yellow for good scores', () => {
    expect(getBrierScoreColor(0.15)).toBe('text-yellow-600');
    expect(getBrierScoreColor(0.24)).toBe('text-yellow-600');
  });

  test('returns red for poor scores', () => {
    expect(getBrierScoreColor(0.25)).toBe('text-red-600');
    expect(getBrierScoreColor(0.5)).toBe('text-red-600');
    expect(getBrierScoreColor(0.9)).toBe('text-red-600');
  });

  test('handles boundary values', () => {
    expect(getBrierScoreColor(0.1)).toBe('text-yellow-600'); // exactly 0.1 -> yellow
    expect(getBrierScoreColor(0.099)).toBe('text-green-600'); // just under 0.1 -> green
  });
});

describe('dateInputToISO', () => {
  test('converts date input format to ISO', () => {
    const dateInput = '2024-01-15T10:30';
    const isoDate = dateInputToISO(dateInput);
    
    expect(isoDate).toMatch(/2024-01-15T10:30:00\.000Z/);
  });

  test('handles different input formats', () => {
    const dateInput = '2024-12-31T23:59';
    const isoDate = dateInputToISO(dateInput);
    
    expect(isoDate).toContain('2024-12-31T23:59');
  });
});

describe('isoToDateInput', () => {
  test('converts ISO string to date input format', () => {
    const isoDate = '2024-01-15T10:30:00.000Z';
    const dateInput = isoToDateInput(isoDate);
    
    // Should return YYYY-MM-DDTHH:MM format
    expect(dateInput).toMatch(/2024-01-15T\d{2}:\d{2}/);
  });

  test('handles different ISO formats', () => {
    const isoDate = '2024-12-31T23:59:59.999Z';
    const dateInput = isoToDateInput(isoDate);
    
    expect(dateInput).toMatch(/2024-12-31T23:59/);
  });
});

describe('isFutureDate', () => {
  test('returns true for future dates', () => {
    const futureDate = new Date(Date.now() + 24 * 60 * 60 * 1000); // 1 day from now
    const futureDateString = futureDate.toISOString();
    
    expect(isFutureDate(futureDateString)).toBe(true);
  });

  test('returns false for past dates', () => {
    const pastDate = new Date(Date.now() - 24 * 60 * 60 * 1000); // 1 day ago
    const pastDateString = pastDate.toISOString();
    
    expect(isFutureDate(pastDateString)).toBe(false);
  });

  test('returns false for current time (approximately)', () => {
    const now = new Date().toISOString();
    
    // Since there's a small delay, this might be false
    // We test with a date that's definitely now or in the past
    const slightlyPast = new Date(Date.now() - 1000).toISOString(); // 1 second ago
    expect(isFutureDate(slightlyPast)).toBe(false);
  });
});