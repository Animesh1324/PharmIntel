import { describe, it, expect, beforeEach, vi } from 'vitest';
import { errorLogger } from '../features/utils/errorLogger';

describe('errorLogger', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should log errors without crashing', () => {
    const testError = 'Test error message';
    expect(() => {
      errorLogger.error(testError);
    }).not.toThrow();
  });

  it('should log warnings without crashing', () => {
    expect(() => {
      errorLogger.warning('Test warning', 'TestContext');
    }).not.toThrow();
  });

  it('should log info without crashing', () => {
    expect(() => {
      errorLogger.info('Test info', 'TestContext');
    }).not.toThrow();
  });
});
