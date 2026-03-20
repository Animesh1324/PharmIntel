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
   * Make a proxied request to OpenAI API
   */
  private async makeRequest<T>(
    endpoint: string,
    payload: Record<string, unknown>
  ): Promise<T> {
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

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'Unknown error' }));
        throw new Error(errorData.error || `HTTP ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      logger.error(`OpenAI proxy error (${endpoint})`, { error });
      throw error;
    }
  }

  /**
   * Create chat completion (for prescription analysis)
   */
  async createChatCompletion(params: {
    model: string;
    messages: Array<{ role: string; content: string }>;
    temperature?: number;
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
