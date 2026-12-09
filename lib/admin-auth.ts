import 'server-only';
import { NextResponse, type NextRequest } from 'next/server';
import { createHash, createHmac, randomBytes, timingSafeEqual } from 'node:crypto';

// Same cookie, secret and signature format as /api/admin and /api/cms, so one
// login works for the whole dashboard and existing sessions stay valid.
export const ADMIN_COOKIE = 'mn_admin_session';
const SESSION_MS = 8 * 60 * 60 * 1000;
const secret = () => process.env.MN_ADMIN_SESSION_SECRET || '';
const password = () => process.env.MN_ADMIN_PASSWORD || '';

const digest = (s: string) => createHash('sha256').update(s).digest();
export const safeEqual = (a: string, b: string) => timingSafeEqual(digest(a), digest(b));
const sign = (payload: string) => createHmac('sha256', secret()).update(payload).digest('hex');

export const authConfigured = () => password().length >= 16 && secret().length >= 32;

export function isAdmin(req: NextRequest): boolean {
  const parts = (req.cookies.get(ADMIN_COOKIE)?.value || '').split('.');
  if (parts.length !== 3 || !secret() || !/^\d+$/.test(parts[0]) || Number(parts[0]) < Date.now()) return false;
  return safeEqual(parts[2], sign(`${parts[0]}.${parts[1]}`));
}

/** Reject cross-site browser writes. Non-browser clients still need the cookie. */
export function sameOrigin(req: NextRequest): boolean {
  const origin = req.headers.get('origin');
  if (!origin) return true;
  try { return new URL(origin).host === new URL(req.url).host; } catch { return false; }
}

export const NO_STORE = { 'Cache-Control': 'no-store' };
export const ok = (data: Record<string, unknown> = {}) => NextResponse.json({ ok: true, ...data }, { headers: NO_STORE });
export const fail = (error: string, status = 400) => NextResponse.json({ ok: false, error }, { status, headers: NO_STORE });

export function checkPassword(input: unknown): boolean {
  return authConfigured() && typeof input === 'string' && input.length <= 500 && safeEqual(input, password());
}
export function setSession(res: NextResponse) {
  const payload = `${Date.now() + SESSION_MS}.${randomBytes(16).toString('hex')}`;
  res.cookies.set(ADMIN_COOKIE, `${payload}.${sign(payload)}`, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'strict', path: '/', maxAge: SESSION_MS / 1000 });
  return res;
}
export function clearSession(res: NextResponse) {
  res.cookies.set(ADMIN_COOKIE, '', { maxAge: 0, httpOnly: true, sameSite: 'strict', path: '/' });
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
