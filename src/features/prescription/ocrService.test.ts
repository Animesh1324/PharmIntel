import { describe, it, expect, vi, beforeAll, afterEach } from 'vitest';

vi.mock('./ocrService', async (orig) => {
  // Defer to actual implementation; we only mock deep dependency
  const actual = await orig();
  return actual;
});

vi.mock('../../services/openaiProxy', () => {
  return {
    openaiProxy: {
      analyzeImage: vi.fn(async () => ({
        choices: [
          {
            message: {
              // intentionally malformed JSON to trigger graceful fallback
              content: '{ not-valid-json',
            },
          },
        ],
      })),
    },
  };
});

import { extractPrescriptionData } from './ocrService';
import { openaiProxy } from '../../services/openaiProxy';

const createTestFile = () => new File(['hello'], 'test-prescription.jpg', { type: 'image/jpeg' });

class FakeFileReader {
  public result: string | ArrayBuffer | null = null;
  public onload: (() => void) | null = null;
  public onerror: ((err: unknown) => void) | null = null;

  readAsDataURL(_: File) {
    this.result = 'data:image/jpeg;base64,aGVsbG8=';
    if (this.onload) this.onload();
  }
}

beforeAll(() => {
  vi.stubGlobal('FileReader', FakeFileReader);
});

afterEach(() => {
  vi.useRealTimers();
  vi.clearAllMocks();
});

describe('ocrService malformed response handling', () => {
  it('returns partial result with warnings when upstream JSON is malformed', async () => {
    const result = await extractPrescriptionData(createTestFile());

    expect(result.status).toBe('partial');
    expect(result.extracted_drugs).toHaveLength(0);
    expect(result.warnings.some((w) => w.includes('malformed'))).toBe(true);
    expect(result.warnings.some((w) => w.toLowerCase().includes('retake'))).toBe(true);
  });
});

describe('ocrService timeout handling', () => {
  it('returns failed result with timeout warning when vision call hangs', async () => {
    vi.useFakeTimers();

    (openaiProxy.analyzeImage as unknown as ReturnType<typeof vi.fn>).mockImplementation(
      () => new Promise(() => {})
    );

    const promise = extractPrescriptionData(createTestFile());

    await vi.advanceTimersByTimeAsync(13000);

    const result = await promise;

    expect(result.status).toBe('failed');
    expect(result.extracted_drugs).toHaveLength(0);
    expect(result.warnings.some((w) => w.toLowerCase().includes('timed out'))).toBe(true);
  });
});
