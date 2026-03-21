import express from 'express';
import cors from 'cors';
import path from 'node:path';
import fs from 'node:fs';
import crypto from 'node:crypto';
import {
  generateAuthenticationOptions,
  generateRegistrationOptions,
  verifyAuthenticationResponse,
  verifyRegistrationResponse,
} from '@simplewebauthn/server';

type RegistrationResponsePayload = Parameters<typeof verifyRegistrationResponse>[0]['response'];
type AuthenticationResponsePayload = Parameters<typeof verifyAuthenticationResponse>[0]['response'];
type AuthenticatorTransportValue = 'ble' | 'cable' | 'hybrid' | 'internal' | 'nfc' | 'smart-card' | 'usb';

interface StoredCredential {
  id: string;
  publicKey: string;
  counter: number;
  transports: AuthenticatorTransportValue[];
  createdAt: number;
  lastUsedAt?: number;
}

interface StoredUser {
  id: string;
  email: string;
  name: string;
  createdAt: number;
  credentials: StoredCredential[];
}

interface StoredSession {
  email: string;
  expiresAt: number;
}

interface ChallengeRecord {
  value: string;
  expiresAt: number;
}

interface PasskeyStore {
  users: Record<string, StoredUser>;
  sessions: Record<string, StoredSession>;
  registrationChallenges: Record<string, ChallengeRecord>;
  authenticationChallenges: Record<string, ChallengeRecord>;
}

const PORT = Number(process.env['PASSKEY_SERVER_PORT'] || 8787);
const APP_ORIGINS = (process.env['PASSKEY_APP_ORIGIN'] || 'http://localhost:5173,http://127.0.0.1:5173')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);
const RP_ID = process.env['PASSKEY_RP_ID'] || new URL(APP_ORIGINS[0]).hostname;
const STORE_PATH = path.resolve(process.cwd(), 'passkey-store.json');
const STORE_TMP_PATH = `${STORE_PATH}.tmp`;
const SESSION_DURATION_MS = 8 * 60 * 60 * 1000;
const CHALLENGE_DURATION_MS = 2 * 60 * 1000;

function readStore(): PasskeyStore {
  if (!fs.existsSync(STORE_PATH)) {
    return {
      users: {},
      sessions: {},
      registrationChallenges: {},
      authenticationChallenges: {},
    };
  }

  const raw = fs.readFileSync(STORE_PATH, 'utf-8');
  const parsed = JSON.parse(raw) as PasskeyStore;
  return {
    users: parsed.users || {},
    sessions: parsed.sessions || {},
    registrationChallenges: parsed.registrationChallenges || {},
    authenticationChallenges: parsed.authenticationChallenges || {},
  };
}

function writeStore(store: PasskeyStore): void {
  const data = JSON.stringify(store, null, 2);
  // Atomic-ish write to reduce corruption risk
  fs.writeFileSync(STORE_TMP_PATH, data);
  fs.renameSync(STORE_TMP_PATH, STORE_PATH);
}

function parseBearerToken(authHeader: string | undefined): string | null {
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }
  return authHeader.slice('Bearer '.length).trim();
}

function cleanupExpiredRecords(store: PasskeyStore): void {
  const now = Date.now();

  for (const [token, session] of Object.entries(store.sessions)) {
    if (session.expiresAt <= now) {
      delete store.sessions[token];
    }
  }

  for (const [email, challenge] of Object.entries(store.registrationChallenges)) {
    if (challenge.expiresAt <= now) {
      delete store.registrationChallenges[email];
    }
  }

  for (const [email, challenge] of Object.entries(store.authenticationChallenges)) {
    if (challenge.expiresAt <= now) {
      delete store.authenticationChallenges[email];
    }
  }
}

function toAppUser(user: StoredUser) {
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    createdAt: new Date(user.createdAt).toISOString(),
  };
}

function toPublicCredential(credential: StoredCredential) {
  return {
    id: credential.id,
    transports: credential.transports,
    createdAt: credential.createdAt,
    lastUsedAt: credential.lastUsedAt || null,
  };
}

function requireSession(store: PasskeyStore, authHeader: string | undefined): StoredUser | null {
  const token = parseBearerToken(authHeader);
  if (!token) {
    return null;
  }

  const session = store.sessions[token];
  if (!session) {
    return null;
  }

  const user = store.users[session.email];
  if (!user) {
    delete store.sessions[token];
    writeStore(store);
    return null;
  }

  return user;
}

const app = express();
app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || APP_ORIGINS.includes(origin)) {
        callback(null, true);
        return;
      }

      callback(new Error(`CORS origin not allowed: ${origin}`));
    },
  }),
);
app.use(express.json({ limit: '1mb' }));

app.post('/api/passkeys/register/options', async (req, res) => {
  const store = readStore();
  cleanupExpiredRecords(store);

  const email = (req.body?.email as string | undefined)?.trim().toLowerCase();
  const name = ((req.body?.name as string | undefined)?.trim() || email) as string | undefined;
  if (!email) {
    res.status(400).json({ error: 'Email is required' });
    return;
  }

  const existingUser = store.users[email];
  const options = await generateRegistrationOptions({
    rpName: 'PharmaIntel',
    rpID: RP_ID,
    userName: email,
    userID: new TextEncoder().encode(email),
    userDisplayName: name,
    timeout: 60000,
    attestationType: 'none',
    authenticatorSelection: {
      residentKey: 'required',
      userVerification: 'required',
    },
    excludeCredentials:
      existingUser?.credentials.map((credential) => ({
        id: credential.id,
        transports: credential.transports,
      })) || [],
  });

  store.registrationChallenges[email] = {
    value: options.challenge,
    expiresAt: Date.now() + CHALLENGE_DURATION_MS,
  };
  writeStore(store);
  res.status(200).json(options);
});

app.post('/api/passkeys/register/verify', async (req, res) => {
  const store = readStore();
  cleanupExpiredRecords(store);

  const email = (req.body?.email as string | undefined)?.trim().toLowerCase();
  const name = ((req.body?.name as string | undefined)?.trim() || email) as string | undefined;
  const response = req.body?.response as RegistrationResponsePayload | undefined;
  if (!email || !response) {
    res.status(400).json({ error: 'Email and registration response are required' });
    return;
  }

  const challengeRecord = store.registrationChallenges[email];
  if (!challengeRecord) {
    res.status(400).json({ error: 'Registration challenge not found or expired' });
    return;
  }

  const verification = await verifyRegistrationResponse({
    response,
    expectedChallenge: challengeRecord.value,
    expectedOrigin: APP_ORIGINS,
    expectedRPID: RP_ID,
    requireUserVerification: true,
  });

  if (!verification.verified || !verification.registrationInfo) {
    res.status(400).json({ error: 'Passkey registration verification failed' });
    return;
  }

  const credentialInfo = verification.registrationInfo.credential;
  const encodedPublicKey = Buffer.from(credentialInfo.publicKey).toString('base64url');

  const user: StoredUser = store.users[email] || {
    id: crypto.randomUUID(),
    email,
    name: name || email,
    createdAt: Date.now(),
    credentials: [],
  };
  user.name = name || user.name;

  const credentialIndex = user.credentials.findIndex((credential) => credential.id === credentialInfo.id);
  const nextCredential: StoredCredential = {
    id: credentialInfo.id,
    publicKey: encodedPublicKey,
    counter: credentialInfo.counter,
    transports: response.response.transports || [],
    createdAt: Date.now(),
  };

  if (credentialIndex >= 0) {
    user.credentials[credentialIndex] = nextCredential;
  } else {
    user.credentials.push(nextCredential);
  }

  store.users[email] = user;
  delete store.registrationChallenges[email];
  writeStore(store);

  res.status(200).json({ verified: true });
});

app.post('/api/passkeys/authenticate/options', async (req, res) => {
  const store = readStore();
  cleanupExpiredRecords(store);

  const email = (req.body?.email as string | undefined)?.trim().toLowerCase();
  if (!email) {
    res.status(400).json({ error: 'Email is required' });
    return;
  }

  const user = store.users[email];
  if (!user || user.credentials.length === 0) {
    res.status(404).json({ error: 'No passkey registered for this email' });
    return;
  }

  const options = await generateAuthenticationOptions({
    rpID: RP_ID,
    allowCredentials: user.credentials.map((credential) => ({
      id: credential.id,
      transports: credential.transports,
    })),
    userVerification: 'required',
    timeout: 60000,
  });

  store.authenticationChallenges[email] = {
    value: options.challenge,
    expiresAt: Date.now() + CHALLENGE_DURATION_MS,
  };
  writeStore(store);
  res.status(200).json(options);
});

app.post('/api/passkeys/authenticate/verify', async (req, res) => {
  const store = readStore();
  cleanupExpiredRecords(store);

  const email = (req.body?.email as string | undefined)?.trim().toLowerCase();
  const response = req.body?.response as AuthenticationResponsePayload | undefined;
  if (!email || !response) {
    res.status(400).json({ error: 'Email and authentication response are required' });
    return;
  }

  const user = store.users[email];
  if (!user || user.credentials.length === 0) {
    res.status(404).json({ error: 'No passkey registered for this email' });
    return;
  }

  const challengeRecord = store.authenticationChallenges[email];
  if (!challengeRecord) {
    res.status(400).json({ error: 'Authentication challenge not found or expired' });
    return;
  }

  const credential = user.credentials.find((item) => item.id === response.id);
  if (!credential) {
    res.status(400).json({ error: 'Credential not recognized for this user' });
    return;
  }

  const verification = await verifyAuthenticationResponse({
    response,
    expectedChallenge: challengeRecord.value,
    expectedOrigin: APP_ORIGINS,
    expectedRPID: RP_ID,
    credential: {
      id: credential.id,
      publicKey: Buffer.from(credential.publicKey, 'base64url'),
      counter: credential.counter,
      transports: credential.transports,
    },
    requireUserVerification: true,
  });

  if (!verification.verified) {
    res.status(400).json({ error: 'Passkey authentication verification failed' });
    return;
  }

  credential.counter = verification.authenticationInfo.newCounter;
  credential.lastUsedAt = Date.now();
  delete store.authenticationChallenges[email];

  const sessionToken = crypto.randomUUID();
  const expiresAt = Date.now() + SESSION_DURATION_MS;
  store.sessions[sessionToken] = { email, expiresAt };
  writeStore(store);

  res.status(200).json({
    verified: true,
    sessionToken,
    expiresAt,
    user: toAppUser(user),
  });
});

app.get('/api/passkeys/session', (req, res) => {
  const store = readStore();
  cleanupExpiredRecords(store);
  const token = parseBearerToken(req.headers.authorization);

  if (!token) {
    res.status(401).json({ error: 'Missing session token' });
    return;
  }

  const session = store.sessions[token];
  if (!session) {
    res.status(401).json({ error: 'Invalid session token' });
    return;
  }

  const user = store.users[session.email];
  if (!user) {
    delete store.sessions[token];
    writeStore(store);
    res.status(401).json({ error: 'Session user not found' });
    return;
  }

  res.status(200).json({
    authenticated: true,
    user: toAppUser(user),
    expiresAt: session.expiresAt,
  });
});

app.post('/api/passkeys/logout', (req, res) => {
  const store = readStore();
  cleanupExpiredRecords(store);
  const token = parseBearerToken(req.headers.authorization);

  if (token && store.sessions[token]) {
    delete store.sessions[token];
    writeStore(store);
  }

  res.status(200).json({ success: true });
});

app.get('/api/passkeys/credentials', (req, res) => {
  const store = readStore();
  cleanupExpiredRecords(store);
  const user = requireSession(store, req.headers.authorization);

  if (!user) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }

  res.status(200).json({
    credentials: user.credentials.map(toPublicCredential),
  });
});

app.delete('/api/passkeys/credentials', (req, res) => {
  const store = readStore();
  cleanupExpiredRecords(store);
  const user = requireSession(store, req.headers.authorization);

  if (!user) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }

  user.credentials = [];
  store.users[user.email] = user;
  writeStore(store);

  res.status(200).json({
    success: true,
    credentials: [],
  });
});

app.delete('/api/passkeys/credentials/:credentialId', (req, res) => {
  const store = readStore();
  cleanupExpiredRecords(store);
  const user = requireSession(store, req.headers.authorization);

  if (!user) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }

  const credentialId = req.params['credentialId']?.trim();
  if (!credentialId) {
    res.status(400).json({ error: 'Credential id is required' });
    return;
  }

  const remainingCredentials = user.credentials.filter((credential) => credential.id !== credentialId);
  if (remainingCredentials.length === user.credentials.length) {
    res.status(404).json({ error: 'Credential not found' });
    return;
  }

  user.credentials = remainingCredentials;
  store.users[user.email] = user;
  writeStore(store);

  res.status(200).json({
    success: true,
    credentials: user.credentials.map(toPublicCredential),
  });
});

app.listen(PORT, () => {
  console.log(`Passkey server running on http://localhost:${PORT}`);
  console.log(`Allowed app origins: ${APP_ORIGINS.join(', ')}`);
  console.log(`RP ID: ${RP_ID}`);
});
