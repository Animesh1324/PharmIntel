import { describe, it, expect, beforeEach, vi } from 'vitest';
import { renderHook } from '@testing-library/react';
import { useUsageTracking } from '../features/utils/usageTracking';

describe('useUsageTracking', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
  });

  it('should create tracking instance for a feature', () => {
    const { result } = renderHook(() => useUsageTracking('TestFeature'));
    expect(result.current).toBeDefined();
    expect(result.current.trackView).toBeDefined();
  });

  it('should track view events', () => {
    const { result } = renderHook(() => useUsageTracking('TestFeature'));
    expect(() => {
      result.current.trackView();
    }).not.toThrow();
  });

  it('should track search events', () => {
    const { result } = renderHook(() => useUsageTracking('SearchFeature'));
    expect(() => {
      result.current.trackSearch(3, 15);
    }).not.toThrow();
  });

  it('should track interaction events', () => {
    const { result } = renderHook(() => useUsageTracking('InteractionFeature'));
    expect(() => {
      result.current.trackInteraction('button-click');
    }).not.toThrow();
  });

  it('should track error events', () => {
    const { result } = renderHook(() => useUsageTracking('ErrorFeature'));
    expect(() => {
      result.current.trackError('validation-error');
    }).not.toThrow();
  });

  it('should have trackView, trackSearch, trackInteraction, and trackError methods', () => {
    const { result } = renderHook(() => useUsageTracking('TestFeature'));
    expect(typeof result.current.trackView).toBe('function');
    expect(typeof result.current.trackSearch).toBe('function');
    expect(typeof result.current.trackInteraction).toBe('function');
    expect(typeof result.current.trackError).toBe('function');
  });
});
