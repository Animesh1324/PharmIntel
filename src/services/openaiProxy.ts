/**
 * OpenAI Proxy Client
 * 
 * Replaces direct OpenAI API calls with secure backend proxy
 * - No API key exposed to browser
 * - Rate limiting on server
 * - Centralized error handling
 */

import { logger } from '../utils/logger';

class OpenAIProxyClient {
  private baseUrl: string;

  constructor() {
    // Use environment variable for proxy URL (defaults to /api for same-origin)
    this.baseUrl = import.meta.env['VITE_OPENAI_PROXY_URL'] || '/api';
  }

  /**
   * Make a proxied request to OpenAI API with exponential backoff
   */
  private async makeRequest<T>(
    endpoint: string,
    payload: Record<string, unknown>,
    retries = 3
  ): Promise<T> {
    let lastError: Error | null = null;
    
    for (let attempt = 0; attempt <= retries; attempt++) {
      try {
        const response = await fetch(`${this.baseUrl}/openai-proxy`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            endpoint,
            payload,
          }),
        });

        if (response.status === 429 || (response.status >= 500 && response.status < 600)) {
          // Rate limit or server error - retry
          const errorData = await response.json().catch(() => ({ error: `HTTP ${response.status}` }));
          throw new Error(errorData.error || `HTTP ${response.status}`);
        }

        if (!response.ok) {
          // Client error - do not retry
          const errorData = await response.json().catch(() => ({ error: 'Unknown error' }));
          throw new Error(errorData.error || `HTTP ${response.status}`);
        }

        return await response.json();
      } catch (error) {
        lastError = error as Error;
        if (attempt < retries) {
          // Exponential backoff: 1s, 2s, 4s
          const delay = Math.min(1000 * Math.pow(2, attempt), 8000);
          logger.warn(`OpenAI proxy retry ${attempt + 1}/${retries} after ${delay}ms`, { error });
          await new Promise(resolve => setTimeout(resolve, delay));
        }
      }
    }

    logger.error(`OpenAI proxy failed after ${retries} retries (${endpoint})`, { error: lastError });
    throw lastError;
  }

  /**
   * Create chat completion (for prescription analysis)
   */
  async createChatCompletion(params: {
    model: string;
    messages: Array<{ role: string; content: string | Array<{ type: string; text?: string; image_url?: { url: string } }> }>;
    temperature?: number;
    max_tokens?: number;
  }) {
    return this.makeRequest('chat/completions', params);
  }

  /**
   * Analyze image (Specific alias for vision tasks)
   */
  async analyzeImage(params: {
    model: string;
    messages: Array<{ role: string; content: string | Array<{ type: string; text?: string; image_url?: { url: string } }> }>;
    max_tokens?: number;
  }) {
    return this.makeRequest('chat/completions', params);
  }

  /**
   * Transcribe audio (for OCR from images)
   */
  async createTranscription(params: {
    file: Blob;
    model: string;
    language?: string;
    prompt?: string;
  }) {
    // For audio transcription, we need to send as FormData
    const formData = new FormData();
    formData.append('file', params.file);
    formData.append('model', params.model);
    if (params.language) formData.append('language', params.language);
    if (params.prompt) formData.append('prompt', params.prompt);

    return this.makeRequest('audio/transcriptions', {
      // Convert FormData to object for JSON serialization
      file: await this.fileToBase64(params.file),
      model: params.model,
      language: params.language,
      prompt: params.prompt,
    });
  }

  /**
   * Vision API for image analysis (OCR alternative)
   */
  async analyzeImage(params: {
    model: string;
    messages: Array<{
      role: string;
      content: string | Array<{ type: string; text?: string; image_url?: { url: string } }>;
    }>;
    max_tokens?: number;
  }) {
    return this.makeRequest('chat/completions', params);
  }

  /**
   * Helper: Convert file to base64 for JSON transport
   */
  private async fileToBase64(file: Blob): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = reader.result as string;
        if (result) {
          const base64 = result.split(',')[1];
          resolve(base64 || ''); // Remove data:image/png;base64, prefix
        } else {
          reject(new Error('Failed to read file'));
        }
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }
}

// Export singleton instance
export const openaiProxy = new OpenAIProxyClient();
