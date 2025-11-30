import { cookies } from 'next/headers';
import { nanoid } from 'nanoid';
import bcrypt from 'bcryptjs';
import db from './db';

const SESSION_COOKIE_NAME = 'session_id';
const SESSION_DURATION = 7 * 24 * 60 * 60 * 1000; // 7 days

interface User {
  id: number;
  email: string;
  password: string;
  is_pro: number;
  stripe_customer_id: string | null;
  stripe_subscription_id: string | null;
  created_at: string;
}

interface Session {
  id: string;
  user_id: number;
  expires_at: number;
}

// In-memory session store (for production, use Redis or database)
const sessions = new Map<string, Session>();

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export async function createSession(userId: number): Promise<string> {
  const sessionId = nanoid();
  const session: Session = {
    id: sessionId,
    user_id: userId,
    expires_at: Date.now() + SESSION_DURATION,
  };

  sessions.set(sessionId, session);

  (await cookies()).set(SESSION_COOKIE_NAME, sessionId, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: SESSION_DURATION / 1000,
    path: '/',
  });

  return sessionId;
}

export async function getSession(): Promise<Session | null> {
  const cookieStore = await cookies();
  const sessionId = cookieStore.get(SESSION_COOKIE_NAME)?.value;

  if (!sessionId) return null;

  const session = sessions.get(sessionId);

  if (!session || session.expires_at < Date.now()) {
    if (session) sessions.delete(sessionId);
    return null;
  }

  return session;
}

export async function getCurrentUser(): Promise<User | null> {
  const session = await getSession();

  if (!session) return null;

  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(session.user_id) as User | undefined;

  return user || null;
}

export async function destroySession(): Promise<void> {
  const cookieStore = await cookies();
  const sessionId = cookieStore.get(SESSION_COOKIE_NAME)?.value;

  if (sessionId) {
    sessions.delete(sessionId);
    cookieStore.delete(SESSION_COOKIE_NAME);
  }
}

export async function requireAuth(): Promise<User> {
  const user = await getCurrentUser();

  if (!user) {
    throw new Error('Unauthorized');
  }

  return user;
}
