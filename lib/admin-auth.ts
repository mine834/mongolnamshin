import 'server-only';
import { NextResponse, type NextRequest } from 'next/server';
import { createHash, createHmac, randomBytes, timingSafeEqual } from 'node:crypto';

// One signed, HttpOnly session cookie for the whole dashboard (pages, CMS, media, tours, news).
// Format: "<expiresMs>.<identity>.<hmac>". Identity is either a password session ("pw~<rand>",
// or a bare random id from older logins) or a Google session ("g~<base64url email>~<rand>").
// Google sessions are re-checked against MN_ADMIN_EMAILS on every request, so removing an
// address from the allowlist revokes its access immediately.
export const ADMIN_COOKIE = 'mn_admin_session';
export const SESSION_MS = 8 * 60 * 60 * 1000;
const secret = () => process.env.MN_ADMIN_SESSION_SECRET || '';
const password = () => process.env.MN_ADMIN_PASSWORD || '';

const digest = (s: string) => createHash('sha256').update(s).digest();
export const safeEqual = (a: string, b: string) => timingSafeEqual(digest(a), digest(b));
const sign = (payload: string) => createHmac('sha256', secret()).update(payload).digest('hex');

/** Allowlisted Google accounts (MN_ADMIN_EMAILS, comma/space separated). Empty = nobody. */
export function adminEmails(): string[] {
  return (process.env.MN_ADMIN_EMAILS || '').split(/[\s,;]+/).map(e => e.trim().toLowerCase()).filter(e => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e));
}
export const isAllowedEmail = (email: string) => adminEmails().includes(email.trim().toLowerCase());
export const sessionSecretReady = () => secret().length >= 32;
export const googleConfigured = () => sessionSecretReady() && Boolean(process.env.MN_GOOGLE_CLIENT_ID && process.env.MN_GOOGLE_CLIENT_SECRET) && adminEmails().length > 0;
/** Temporary fallback: set MN_ADMIN_PASSWORD_LOGIN=off once Google sign-in works in production. */
export const passwordLoginEnabled = () => sessionSecretReady() && password().length >= 16 && !/^(off|false|0|no)$/i.test((process.env.MN_ADMIN_PASSWORD_LOGIN || '').trim());
// The password itself may also come from a reset (see admin-password.ts); the env value is the starting password.
export const authConfigured = () => passwordLoginEnabled() || googleConfigured();

export type AdminIdentity = { method: 'password' | 'google'; email?: string; expires: number };

/** The signed-in admin, or null. Checks signature, expiry, sign-in method and the Google allowlist. */
export function adminIdentity(req: NextRequest): AdminIdentity | null {
  const parts = (req.cookies.get(ADMIN_COOKIE)?.value || '').split('.');
  if (parts.length !== 3 || !sessionSecretReady() || !/^\d+$/.test(parts[0]) || Number(parts[0]) < Date.now()) return null;
  if (!safeEqual(parts[2], sign(`${parts[0]}.${parts[1]}`))) return null;
  const expires = Number(parts[0]);
  if (parts[1].startsWith('g~')) {
    const [, enc] = parts[1].split('~');
    let email = '';
    try { email = Buffer.from(enc || '', 'base64url').toString('utf8'); } catch { return null; }
    return googleConfigured() && isAllowedEmail(email) ? { method: 'google', email, expires } : null;
  }
  return passwordLoginEnabled() ? { method: 'password', expires } : null;
}
export const isAdmin = (req: NextRequest) => adminIdentity(req) !== null;

/** Reject cross-site browser writes. Non-browser clients still need the cookie. */
export function sameOrigin(req: NextRequest): boolean {
  const origin = req.headers.get('origin');
  if (!origin) return true;
  try { return new URL(origin).host === new URL(req.url).host; } catch { return false; }
}

export const NO_STORE = { 'Cache-Control': 'no-store' };
export const ok = (data: Record<string, unknown> = {}) => NextResponse.json({ ok: true, ...data }, { headers: NO_STORE });
export const fail = (error: string, status = 400) => NextResponse.json({ ok: false, error }, { status, headers: NO_STORE });

export function setSession(res: NextResponse, who: { google?: string } = {}) {
  const id = who.google ? `g~${Buffer.from(who.google.toLowerCase()).toString('base64url')}~${randomBytes(12).toString('hex')}` : `pw~${randomBytes(16).toString('hex')}`;
  const payload = `${Date.now() + SESSION_MS}.${id}`;
  res.cookies.set(ADMIN_COOKIE, `${payload}.${sign(payload)}`, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'strict', path: '/', maxAge: SESSION_MS / 1000 });
  return res;
}
export function clearSession(res: NextResponse) {
  res.cookies.set(ADMIN_COOKIE, '', { maxAge: 0, httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'strict', path: '/' });
  return res;
}

/** Guard for every write endpoint: same origin + valid admin session. */
export function guardWrite(req: NextRequest): NextResponse | null {
  if (!sameOrigin(req)) return fail('Origin таарахгүй байна.', 403);
  if (!isAdmin(req)) return fail('Админд нэвтэрнэ үү.', 401);
  return null;
}
export function guardRead(req: NextRequest): NextResponse | null {
  if (!isAdmin(req)) return fail('Админд нэвтэрнэ үү.', 401);
  return null;
}

export async function readJson(req: NextRequest, maxBytes = 2_000_000): Promise<Record<string, unknown> | null> {
  const length = Number(req.headers.get('content-length') || 0);
  if (length > maxBytes) return null;
  try {
    const text = await req.text();
    if (text.length > maxBytes) return null;
    const body: unknown = JSON.parse(text);
    return body && typeof body === 'object' && !Array.isArray(body) ? body as Record<string, unknown> : null;
  } catch { return null; }
}
