import { startAuthentication, startRegistration } from '@simplewebauthn/browser';

const PASSKEY_RECORD_KEY = 'pharmaintel-passkey-record';
const PASSKEY_SESSION_TOKEN_KEY = 'pharmaintel-passkey-session-token';
const PASSKEY_API_BASE = (import.meta.env['VITE_PASSKEY_API_URL'] as string | undefined)?.replace(
  /\/+$/,
  '',
);

let inMemorySessionToken: string | null = null;

interface StoredPasskeyRecord {
  email: string;
  createdAt: number;
}

interface PasskeySessionUser {
  id: string;
  email: string;
  name: string;
  createdAt: string;
}

export interface PasskeyCredentialSummary {
  id: string;
  transports: string[];
  createdAt: number;
  lastUsedAt: number | null;
}

interface PasskeyAuthResult {
  sessionToken: string;
  expiresAt: number;
  user: PasskeySessionUser;
}

interface ApiErrorPayload {
  error?: string;
}

function readStoredRecord(): StoredPasskeyRecord | null {
  if (typeof window === 'undefined') {
    return null;
  }

  const rawRecord = localStorage.getItem(PASSKEY_RECORD_KEY);
  if (!rawRecord) {
    return null;
  }

  try {
    const parsedRecord = JSON.parse(rawRecord) as StoredPasskeyRecord;
    if (!parsedRecord.email) {
      return null;
    }
    return parsedRecord;
  } catch {
    return null;
  }
}

function migrateLegacyToken(): string | null {
  if (typeof window === 'undefined') {
    return null;
  }

  const legacy = window.localStorage.getItem(PASSKEY_SESSION_TOKEN_KEY);
  if (!legacy) return null;

  try {
    window.localStorage.removeItem(PASSKEY_SESSION_TOKEN_KEY);
    window.sessionStorage.setItem(PASSKEY_SESSION_TOKEN_KEY, legacy);
    return legacy;
  } catch {
    return legacy;
  }
}

function saveSessionToken(token: string): void {
  if (typeof window === 'undefined') {
    inMemorySessionToken = token;
    return;
  }

  try {
    window.sessionStorage.setItem(PASSKEY_SESSION_TOKEN_KEY, token);
    inMemorySessionToken = token;
  } catch {
    // Fall back to memory-only storage when sessionStorage is blocked
    inMemorySessionToken = token;
  }
}

function readSessionToken(): string | null {
  if (typeof window === 'undefined') {
    return inMemorySessionToken;
  }

  try {
    const token = window.sessionStorage.getItem(PASSKEY_SESSION_TOKEN_KEY);
    if (token) {
      inMemorySessionToken = token;
      return token;
    }
  } catch {
    // Ignore and fall through to memory
  }

  if (!inMemorySessionToken) {
    inMemorySessionToken = migrateLegacyToken();
  }

  return inMemorySessionToken;
}

async function parseError(response: Response): Promise<string> {
  try {
    const payload = (await response.json()) as ApiErrorPayload;
    return payload.error || 'Passkey request failed.';
  } catch {
    return 'Passkey request failed.';
  }
}

function passkeyApiUrl(path: string): string {
  if (PASSKEY_API_BASE) {
    return `${PASSKEY_API_BASE}${path}`;
  }
  return path;
}

class PasskeyLoginService {
  isSupported(): boolean {
    if (typeof window === 'undefined' || typeof navigator === 'undefined') {
      return false;
    }

    return (
      window.isSecureContext &&
      typeof window.PublicKeyCredential !== 'undefined' &&
      !!navigator.credentials
    );
  }

  isEnabledForDevice(): boolean {
    return !!readStoredRecord();
  }

  getSessionToken(): string | null {
    return readSessionToken();
  }

  async registerForDevice(email: string, displayName?: string): Promise<void> {
    if (!this.isSupported()) {
      throw new Error('Passkeys are not supported on this device or browser.');
    }

    const optionsResponse = await fetch(passkeyApiUrl('/api/passkeys/register/options'), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email, name: displayName || email }),
    });

    if (!optionsResponse.ok) {
      throw new Error(await parseError(optionsResponse));
    }

    const options = (await optionsResponse.json()) as Parameters<typeof startRegistration>[0];
    const response = await startRegistration(options);

    const verificationResponse = await fetch(passkeyApiUrl('/api/passkeys/register/verify'), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email,
        name: displayName || email,
        response,
      }),
    });

    if (!verificationResponse.ok) {
      throw new Error(await parseError(verificationResponse));
    }

    localStorage.setItem(
      PASSKEY_RECORD_KEY,
      JSON.stringify({
        email,
        createdAt: Date.now(),
      } satisfies StoredPasskeyRecord),
    );
  }

  async disableForDevice(): Promise<void> {
    if (typeof window !== 'undefined') {
      localStorage.removeItem(PASSKEY_RECORD_KEY);
      localStorage.removeItem(PASSKEY_SESSION_TOKEN_KEY);
    }
  }

  async authenticateForDevice(): Promise<PasskeyAuthResult | null> {
    if (!this.isSupported()) {
      throw new Error('Passkeys are not supported on this device or browser.');
    }

    const record = readStoredRecord();
    if (!record) {
      return null;
    }

    const optionsResponse = await fetch(passkeyApiUrl('/api/passkeys/authenticate/options'), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email: record.email }),
    });

    if (!optionsResponse.ok) {
      throw new Error(await parseError(optionsResponse));
    }

    const options = (await optionsResponse.json()) as Parameters<typeof startAuthentication>[0];
    const response = await startAuthentication(options);

    const verificationResponse = await fetch(passkeyApiUrl('/api/passkeys/authenticate/verify'), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: record.email,
        response,
      }),
    });

    if (!verificationResponse.ok) {
      throw new Error(await parseError(verificationResponse));
    }

    const verificationPayload = (await verificationResponse.json()) as PasskeyAuthResult;
    saveSessionToken(verificationPayload.sessionToken);
    return verificationPayload;
  }

  async getActiveSessionUser(): Promise<PasskeySessionUser | null> {
    const token = readSessionToken();
    if (!token) {
      return null;
    }

    const response = await fetch(passkeyApiUrl('/api/passkeys/session'), {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      localStorage.removeItem(PASSKEY_SESSION_TOKEN_KEY);
      return null;
    }

    const payload = (await response.json()) as { user: PasskeySessionUser };
    return payload.user;
  }

  async logoutSession(): Promise<void> {
    const token = readSessionToken();
    if (!token) {
      return;
    }

    await fetch(passkeyApiUrl('/api/passkeys/logout'), {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    if (typeof window !== 'undefined') {
      try {
        window.sessionStorage.removeItem(PASSKEY_SESSION_TOKEN_KEY);
      } catch {
        // no-op
      }
    }
    inMemorySessionToken = null;
  }

  async listCredentials(): Promise<PasskeyCredentialSummary[]> {
    const token = readSessionToken();
    if (!token) {
      throw new Error('No active passkey session found.');
    }

    const response = await fetch(passkeyApiUrl('/api/passkeys/credentials'), {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      throw new Error(await parseError(response));
    }

    const payload = (await response.json()) as { credentials: PasskeyCredentialSummary[] };
    return payload.credentials;
  }

  async revokeCredential(credentialId: string): Promise<PasskeyCredentialSummary[]> {
    const token = readSessionToken();
    if (!token) {
      throw new Error('No active passkey session found.');
    }

    const response = await fetch(
      passkeyApiUrl(`/api/passkeys/credentials/${encodeURIComponent(credentialId)}`),
      {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    );

    if (!response.ok) {
      throw new Error(await parseError(response));
    }

    const payload = (await response.json()) as {
      credentials: PasskeyCredentialSummary[];
    };
    return payload.credentials;
  }

  async revokeAllCredentials(): Promise<PasskeyCredentialSummary[]> {
    const token = readSessionToken();
    if (!token) {
      throw new Error('No active passkey session found.');
    }

    const response = await fetch(passkeyApiUrl('/api/passkeys/credentials'), {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      throw new Error(await parseError(response));
    }

    const payload = (await response.json()) as {
      credentials: PasskeyCredentialSummary[];
    };
    return payload.credentials;
  }
}

export const passkeyLoginService = new PasskeyLoginService();
