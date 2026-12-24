import crypto from 'node:crypto';
import { query } from './db.js';

export const SESSION_COOKIE = 'pf_session';
const SESSION_DAYS = 7;

export function hashPassword(password) {
  const salt = crypto.randomBytes(16);
  const derived = crypto.scryptSync(password, salt, 64);
  return `scrypt$${salt.toString('hex')}$${derived.toString('hex')}`;
}

export function verifyPassword(password, stored) {
  const parts = String(stored || '').split('$');
  if (parts.length !== 3 || parts[0] !== 'scrypt') return false;
  const salt = Buffer.from(parts[1], 'hex');
  const saved = Buffer.from(parts[2], 'hex');
  if (salt.length === 0 || saved.length === 0) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  return saved.length === derived.length && crypto.timingSafeEqual(saved, derived);
}

function hashToken(token) {
  return crypto.createHash('sha256').update(token).digest('hex');
}

export async function ensureAdminUser() {
  const existing = await query('SELECT COUNT(*)::int AS count FROM admin_users');
  if (existing.rows[0].count > 0) return false;

  const username = process.env.ADMIN_USERNAME || 'admin';
  const password = process.env.ADMIN_PASSWORD || 'ChangeMe!2026';
  await query(
    'INSERT INTO admin_users (username, password_hash) VALUES ($1, $2)',
    [username, hashPassword(password)],
  );
  console.log(`Admin account created: ${username}`);
  return true;
}

export async function createSession(userId) {
  const token = crypto.randomBytes(32).toString('hex');
  const expires = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000);
  await query(
    'INSERT INTO sessions (id, user_id, expires_at) VALUES ($1, $2, $3)',
    [hashToken(token), userId, expires],
  );
  await query('DELETE FROM sessions WHERE expires_at < now()');
  return { token, expires };
}

export async function destroySession(token) {
  if (!token) return;
  await query('DELETE FROM sessions WHERE id = $1', [hashToken(token)]);
}

export async function findSessionUser(token) {
  if (!token) return null;
  const result = await query(
    `SELECT u.id, u.username, u.password_changed
       FROM sessions s
       JOIN admin_users u ON u.id = s.user_id
      WHERE s.id = $1 AND s.expires_at > now()`,
    [hashToken(token)],
  );
  return result.rows[0] || null;
}

export function readCookie(req, name) {
  const header = req.headers.cookie;
  if (!header) return null;
  for (const part of header.split(';')) {
    const [key, ...rest] = part.trim().split('=');
    if (key === name) return decodeURIComponent(rest.join('='));
  }
  return null;
}

export function sessionCookie(token, expires) {
  const parts = [
    `${SESSION_COOKIE}=${token}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    `Expires=${expires.toUTCString()}`,
  ];
  if (process.env.NODE_ENV === 'production') parts.push('Secure');
  return parts.join('; ');
}

export function clearCookie() {
  return `${SESSION_COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0`;
}

/** Blocks every admin route when there is no valid session. */
export async function requireAuth(req, res, next) {
  try {
    const user = await findSessionUser(readCookie(req, SESSION_COOKIE));
    if (!user) return res.status(401).json({ error: 'Not signed in' });
    req.user = user;
    next();
  } catch (error) {
    next(error);
  }
}
