/*Google OAuth. Connects to Google's OAuth2 API. Calls the Google profile API to retrieve user information.*/
import { Router } from 'express';
import { Database } from 'sqlite3';
import sqlite3 from 'sqlite3';
import { open } from 'sqlite';
import { createUser, findByUsername, User } from '../dao/users';

declare module 'express-session' {
  interface SessionData {
    user?: { id: number; username: string };
  }
}

const router = Router();
let db: Database;

async function initDb() {
  if (!db) {
    const sqlite = sqlite3.verbose();
    db = await open({
      filename: './data/sessionauth.db',
      driver: sqlite.Database,
    }) as unknown as Database;
    await db.run(
      'CREATE TABLE IF NOT EXISTS users (id INTEGER PRIMARY KEY, username TEXT UNIQUE, password_hash TEXT)'
    );
  }
  return db;
}

const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID || '';
const GOOGLE_CLIENT_SECRET = process.env.GOOGLE_CLIENT_SECRET || '';
const BACKEND_URL = process.env.BACKEND_URL || 'http://localhost:4000';
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:3000';
const CALLBACK_PATH = '/api/auth/google/callback';
const CALLBACK_URL = `${BACKEND_URL}${CALLBACK_PATH}`;

router.get('/google', (req, res) => {
  if (!GOOGLE_CLIENT_ID || !GOOGLE_CLIENT_SECRET) {
    return res.status(500).json({ error: 'OAuth config is missing (GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET)' });
  }

  const params = new URLSearchParams({
    client_id: GOOGLE_CLIENT_ID,
    redirect_uri: CALLBACK_URL,
    response_type: 'code',
    scope: 'openid email profile',
    access_type: 'offline',
    prompt: 'consent',
  });

  res.redirect(`https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`);
});

router.get('/google/callback', async (req, res) => {
  try {
    const { code, error } = req.query as { code?: string; error?: string };
    if (error) return res.status(400).json({ error });
    if (!code) return res.status(400).json({ error: 'Missing code in callback from Google' });

    const token = await exchangeCodeForToken(code);
    const profile = await fetchGoogleProfile(token.access_token);

    if (!profile.email) {
      return res.status(400).json({ error: 'Could not read email from Google profile' });
    }

    const database = await initDb();
    let user = await findByUsername(database, profile.email);

    if (!user) {
      const id = await createUser(database, {
        username: profile.email,
        passwordHash: '',
      });
      user = { id, username: profile.email, passwordHash: '' };
    }

    req.session.user = { id: user.id ?? 0, username: user.username };
    res.redirect(`${FRONTEND_URL}/`);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    console.error('Google callback error', err);
    res.status(500).json({ error: message });
  }
});

interface GoogleTokenResponse {
  access_token: string;
  expires_in: number;
  refresh_token?: string;
  id_token: string;
  token_type: string;
}

interface GoogleProfile {
  sub: string;
  email: string;
  email_verified: boolean;
  name?: string;
  given_name?: string;
  family_name?: string;
  picture?: string;
}

async function exchangeCodeForToken(code: string): Promise<GoogleTokenResponse> {
  const params = new URLSearchParams({
    code,
    client_id: GOOGLE_CLIENT_ID,
    client_secret: GOOGLE_CLIENT_SECRET,
    redirect_uri: CALLBACK_URL,
    grant_type: 'authorization_code',
  });

  const resp = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: params.toString(),
  });

  if (!resp.ok) {
    const body = await resp.text();
    throw new Error(`Token exchange failed: ${resp.status} ${resp.statusText} ${body}`);
  }

  return resp.json();
}

async function fetchGoogleProfile(accessToken: string): Promise<GoogleProfile> {
  const resp = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
    headers: { Authorization: `Bearer ${accessToken}` },
  });

  if (!resp.ok) {
    const body = await resp.text();
    throw new Error(`Failed to fetch profile: ${resp.status} ${resp.statusText} ${body}`);
  }

  return resp.json();
}

export default router;