// Backend API Integration Setup
// This file provides a structured way to integrate with your backend

import { logger } from '../utils/logger';

export interface APIConfig {
  baseURL: string;
  timeout: number;
  retryAttempts: number;
}

const apiBaseUrl = import.meta.env['VITE_API_URL'] as string | undefined;

if (import.meta.env.PROD && !apiBaseUrl) {
  throw new Error('Missing required environment variable: VITE_API_URL');
}

// Type definitions for API data structures
export interface Medicine {
  id: number;
  name: string;
  dosage: string;
  category: string;
  uses: string;
  sideEffects: string;
  source: string;
  explanation: string;
  manufacturer: string;
  segment: string;
  isTrending: boolean;
  riskPatterns: string[];
  relatedMedicines: number[];
}

export interface MedicineInput {
  name: string;
  dosage: string;
  category: string;
  uses: string;
  sideEffects: string;
  explanation: string;
  manufacturer: string;
  segment: string;
  isTrending?: boolean;
  riskPatterns?: string[];
  relatedMedicines?: number[];
}

export interface UserProfile {
  id: string;
  email: string;
  name: string;
  preferences: Record<string, unknown>;
}

export interface UserPreferences {
  theme: 'light' | 'dark' | 'auto';
  language: 'en' | 'hi';
  defaultSegment: string;
  autoDeleteHistoryDays: number;
}

export interface AnalyticsEvent {
  eventName: string;
  eventData: Record<string, unknown>;
  timestamp: string;
}

export interface AnalyticsDashboard {
  totalEvents: number;
  topEvents: string[];
  recentEvents: AnalyticsEvent[];
}

// Configuration for different environments
const config: Record<string, APIConfig> = {
  development: {
    baseURL: apiBaseUrl || 'http://localhost:3000/api',
    timeout: 10000,
    retryAttempts: 3,
  },
  production: {
    baseURL: apiBaseUrl || 'https://api.pharmaintel.com',
    timeout: 15000,
    retryAttempts: 3,
  },
};

const currentConfig = config[import.meta.env['MODE'] as keyof typeof config] || config['development']!;

// Generic fetch wrapper with retry logic
async function fetchWithRetry(
  url: string,
  options: RequestInit = {},
  retries = currentConfig.retryAttempts
): Promise<Response> {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), currentConfig.timeout);

    const response = await fetch(url, {
      ...options,
      signal: controller.signal,
    });

    clearTimeout(timeoutId);
    return response;
  } catch (error) {
    if (retries > 0 && error instanceof Error && error.name === 'AbortError') {
      logger.warn(`Request failed, retrying... (${currentConfig.retryAttempts - retries + 1})`);
      return fetchWithRetry(url, options, retries - 1);
    }
    throw error;
  }
}

// API client for medicines
export const medicinesAPI = {
  // Get all medicines with pagination
  getAll: async (page: number = 1, limit: number = 20) => {
    const response = await fetchWithRetry(
      `${currentConfig.baseURL}/medicines?page=${page}&limit=${limit}`
    );
    if (!response.ok) throw new Error('Failed to fetch medicines');
    return response.json();
  },

  // Search medicines
  search: async (query: string, page: number = 1, limit: number = 20) => {
    const response = await fetchWithRetry(
      `${currentConfig.baseURL}/medicines/search?q=${encodeURIComponent(query)}&page=${page}&limit=${limit}`
    );
    if (!response.ok) throw new Error('Failed to search medicines');
    return response.json();
  },

  // Get single medicine details
  getById: async (id: number) => {
    const response = await fetchWithRetry(`${currentConfig.baseURL}/medicines/${id}`);
    if (!response.ok) throw new Error('Failed to fetch medicine');
    return response.json();
  },

  // Add new medicine (admin only)
  create: async (medicineData: MedicineInput, token: string) => {
    const response = await fetchWithRetry(`${currentConfig.baseURL}/medicines`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(medicineData),
    });
    if (!response.ok) throw new Error('Failed to create medicine');
    return response.json() as Promise<Medicine>;
  },

  // Update medicine (admin only)
  update: async (id: number, medicineData: MedicineInput, token: string) => {
    const response = await fetchWithRetry(`${currentConfig.baseURL}/medicines/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(medicineData),
    });
    if (!response.ok) throw new Error('Failed to update medicine');
    return response.json() as Promise<Medicine>;
  },
};

// API client for AI recommendations
export const aiRecommendationsAPI = {
  // Get AI-powered recommendations based on symptoms
  getRecommendations: async (symptoms: string) => {
    const response = await fetchWithRetry(`${currentConfig.baseURL}/ai/recommendations`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ symptoms }),
    });
    if (!response.ok) throw new Error('Failed to get recommendations');
    return response.json();
  },
};

// API client for user interactions
export const userAPI = {
  // Get user profile
  getProfile: async (token: string) => {
    const response = await fetchWithRetry(`${currentConfig.baseURL}/users/profile`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    if (!response.ok) throw new Error('Failed to fetch profile');
    return response.json();
  },

  // Update user profile
  updateProfile: async (profileData: UserProfile, token: string) => {
    const response = await fetchWithRetry(`${currentConfig.baseURL}/users/profile`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(profileData),
    });
    if (!response.ok) throw new Error('Failed to update profile');
    return response.json() as Promise<UserProfile>;
  },

  // Get user preferences
  getPreferences: async (token: string) => {
    const response = await fetchWithRetry(`${currentConfig.baseURL}/users/preferences`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    if (!response.ok) throw new Error('Failed to fetch preferences');
    return response.json();
  },

  // Update user preferences
  updatePreferences: async (preferences: UserPreferences, token: string) => {
    const response = await fetchWithRetry(`${currentConfig.baseURL}/users/preferences`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(preferences),
    });
    if (!response.ok) throw new Error('Failed to update preferences');
    return response.json() as Promise<UserPreferences>;
  },
};

// API client for analytics
export const analyticsAPI = {
  // Track user events
  trackEvent: async (eventName: string, eventData: Record<string, unknown>) => {
    return fetchWithRetry(`${currentConfig.baseURL}/analytics/events`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ eventName, eventData, timestamp: new Date().toISOString() }),
    });
  },

  // Get analytics dashboard data
  getDashboard: async (token: string) => {
    const response = await fetchWithRetry(`${currentConfig.baseURL}/analytics/dashboard`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    if (!response.ok) throw new Error('Failed to fetch analytics');
    return response.json();
  },
};

export default {
  medicines: medicinesAPI,
  aiRecommendations: aiRecommendationsAPI,
  user: userAPI,
  analytics: analyticsAPI,
  config: currentConfig,
};
