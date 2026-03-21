/**
 * Vercel Edge Function - OpenAI API Proxy
 * 
 * Purpose: Securely proxy OpenAI API requests from the client
 * - Keeps API key on server (not exposed to browser)
 * - Adds rate limiting and request validation
 * - Logs usage for monitoring
 */

import { NextRequest, NextResponse } from 'next/server';

export const config = {
  runtime: 'edge',
};

// Simple sliding-window rate limiter (per identifier)
const rateLimitMap = new Map<string, { count: number; resetTime: number }>();
const RATE_LIMIT_WINDOW_MS = Number(process.env['OPENAI_PROXY_WINDOW_MS'] || 60_000);
const RATE_LIMIT_MAX = Number(process.env['OPENAI_PROXY_MAX_REQUESTS'] || 20);
const RATE_LIMIT_MAX_KEYS = 500; // avoid unbounded map growth

function checkRateLimit(identifier: string): boolean {
  const now = Date.now();
  const limit = rateLimitMap.get(identifier);

  if (!limit || now > limit.resetTime) {
    if (rateLimitMap.size > RATE_LIMIT_MAX_KEYS) {
      // Basic LRU-ish cleanup: remove oldest inserted keys
      const oldestKey = rateLimitMap.keys().next().value as string | undefined;
      if (oldestKey) {
        rateLimitMap.delete(oldestKey);
      }
    }

    rateLimitMap.set(identifier, {
      count: 1,
      resetTime: now + RATE_LIMIT_WINDOW_MS,
    });
    return true;
  }

  if (limit.count >= RATE_LIMIT_MAX) {
    return false;
  }

  limit.count++;
  return true;
}

export default async function handler(req: NextRequest) {
  if (req.method !== 'POST') {
    return NextResponse.json(
      { error: 'Method not allowed' },
      { status: 405 }
    );
  }

  try {
    const ip = req.headers.get('x-forwarded-for') || req.headers.get('x-real-ip') || 'unknown';
    const userId = req.headers.get('x-user-id') || '';
    const rateKey = `${ip}-${userId}`;
    
    if (!checkRateLimit(rateKey)) {
      return NextResponse.json(
        { error: 'Rate limit exceeded' },
        { status: 429 }
      );
    }

    const body = await req.json();
    const { endpoint, payload } = body || {};

    if (!endpoint || typeof endpoint !== 'string') {
      return NextResponse.json(
        { error: 'Invalid endpoint' },
        { status: 400 }
      );
    }

    if (!payload || typeof payload !== 'object') {
      return NextResponse.json(
        { error: 'Invalid payload' },
        { status: 400 }
      );
    }

    const allowedEndpoints = [
      'chat/completions',
      'images/generations',
      'audio/transcriptions',
    ];

    if (!allowedEndpoints.includes(endpoint)) {
      return NextResponse.json(
        { error: `Endpoint not allowed` },
        { status: 400 }
      );
    }

    const apiKey = process.env.OPENAI_API_KEY;
    
    if (!apiKey) {
      return NextResponse.json(
        { error: 'Service unavailable' },
        { status: 503 }
      );
    }

    // Prevent very large payloads from overwhelming the proxy
    const stringifiedPayload = JSON.stringify(payload);
    if (stringifiedPayload.length > 120_000) {
      return NextResponse.json(
        { error: 'Payload too large' },
        { status: 413 }
      );
    }

    const openaiResponse = await fetch(`https://api.openai.com/v1/${endpoint}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: stringifiedPayload,
    });

    if (!openaiResponse.ok) {
      const errorData = await openaiResponse.json().catch(() => ({}));
      return NextResponse.json(
        { error: errorData.error?.message || 'OpenAI API failed' },
        { status: openaiResponse.status }
      );
    }

    const data = await openaiResponse.json();
    return NextResponse.json(data);

  } catch {
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

