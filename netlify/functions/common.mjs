import { createHmac, createHash, timingSafeEqual } from 'node:crypto';
import { neon } from '@neondatabase/serverless';

export function json(statusCode, payload, extraHeaders = {}) {
  return {
    statusCode,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store, no-cache, must-revalidate',
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'no-referrer',
      ...extraHeaders,
    },
    body: JSON.stringify(payload),
  };
}

export function methodNotAllowed(allowed = 'GET, POST') {
  return json(405, { error: 'Bu HTTP usuli ruxsat etilmagan.' }, { Allow: allowed });
}

export function getDatabase() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error('DATABASE_URL sozlanmagan.');
  return neon(connectionString);
}

let schemaPromise;
export async function ensureSchema(sql) {
  if (schemaPromise) return schemaPromise;
  schemaPromise = Promise.all([sql`CREATE TABLE IF NOT EXISTS payroll_state (
    id TEXT PRIMARY KEY,
    revision BIGINT NOT NULL DEFAULT 0,
    updated_at TIMESTAMPTZ,
    payload JSONB NOT NULL
  )`,
  sql`CREATE TABLE IF NOT EXISTS payroll_login_throttle (
    ip_hash TEXT PRIMARY KEY,
    attempts INTEGER NOT NULL DEFAULT 0,
    window_started TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    blocked_until TIMESTAMPTZ
  )`]).catch((error) => { schemaPromise = undefined; throw error; });
  return schemaPromise;
}

function getCookieHeader(event) {
  return event.headers?.cookie || event.headers?.Cookie || '';
}

function getCookie(event, name) {
  const prefix = `${name}=`;
  const found = getCookieHeader(event).split(';').map((part) => part.trim()).find((part) => part.startsWith(prefix));
  return found ? decodeURIComponent(found.slice(prefix.length)) : '';
}

function sessionSecret() {
  const secret = process.env.APP_SESSION_SECRET || '';
  if (secret.length < 32) throw new Error('APP_SESSION_SECRET kamida 32 belgidan iborat bo‘lishi kerak.');
  return secret;
}

function signature(value) {
  return createHmac('sha256', sessionSecret()).update(value).digest('base64url');
}

export function makeSessionCookie(event) {
  const expiresAt = Math.floor(Date.now() / 1000) + 60 * 60 * 12;
  const payload = Buffer.from(JSON.stringify({ role: 'admin', exp: expiresAt })).toString('base64url');
  const value = `${payload}.${signature(payload)}`;
  const isHttps = String(event.headers?.['x-forwarded-proto'] || event.rawUrl || '').startsWith('https');
  return `xodimlar_session=${encodeURIComponent(value)}; Path=/; HttpOnly; SameSite=Strict; Max-Age=43200${isHttps ? '; Secure' : ''}`;
}

export function clearSessionCookie(event) {
  const isHttps = String(event.headers?.['x-forwarded-proto'] || event.rawUrl || '').startsWith('https');
  return `xodimlar_session=; Path=/; HttpOnly; SameSite=Strict; Max-Age=0${isHttps ? '; Secure' : ''}`;
}

export function isAuthenticated(event) {
  try {
    const token = getCookie(event, 'xodimlar_session');
    const splitAt = token.lastIndexOf('.');
    if (splitAt < 1) return false;
    const payload = token.slice(0, splitAt);
    const supplied = token.slice(splitAt + 1);
    const expected = signature(payload);
    const a = Buffer.from(supplied);
    const b = Buffer.from(expected);
    if (a.length !== b.length || !timingSafeEqual(a, b)) return false;
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    return data?.role === 'admin' && Number(data.exp) > Math.floor(Date.now() / 1000);
  } catch {
    return false;
  }
}

export function safeSecretEqual(left, right) {
  const a = createHash('sha256').update(String(left ?? '')).digest();
  const b = createHash('sha256').update(String(right ?? '')).digest();
  return timingSafeEqual(a, b);
}

export function requestIpHash(event) {
  const ip = event.headers?.['x-nf-client-connection-ip']
    || event.headers?.['client-ip']
    || String(event.headers?.['x-forwarded-for'] || '').split(',')[0].trim()
    || 'unknown';
  return createHash('sha256').update(ip).digest('hex');
}

export function requireSameOrigin(event) {
  const origin = event.headers?.origin;
  if (!origin) return true;
  try {
    const originHost = new URL(origin).host.toLowerCase();
    const requestHost = String(event.headers?.host || '').toLowerCase();
    return !!requestHost && originHost === requestHost;
  } catch {
    return false;
  }
}

export async function readJsonBody(event, maxBytes = 5_000_000) {
  const body = event.isBase64Encoded
    ? Buffer.from(event.body || '', 'base64').toString('utf8')
    : (event.body || '');
  if (Buffer.byteLength(body, 'utf8') > maxBytes) throw new Error('So‘rov hajmi juda katta.');
  try {
    return JSON.parse(body || '{}');
  } catch {
    throw new Error('JSON ma’lumoti noto‘g‘ri.');
  }
}
