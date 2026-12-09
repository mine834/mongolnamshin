import 'server-only';
import { createHash, createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import type { NextRequest, NextResponse } from 'next/server';

// Google sign-in (OpenID Connect, authorization-code flow with PKCE, state and nonce).
// The client secret and Google tokens stay on the server; the browser only ever gets our
// own signed session cookie. Who may enter is decided by MN_ADMIN_EMAILS (see admin-auth.ts).

export const CALLBACK_PATH = '/api/cms-admin/google/callback';
const FLOW_COOKIE = 'mn_admin_oauth';
const FLOW_MS = 10 * 60 * 1000;
const clientId = () => process.env.MN_GOOGLE_CLIENT_ID || '';
const clientSecret = () => process.env.MN_GOOGLE_CLIENT_SECRET || '';
const secret = () => process.env.MN_ADMIN_SESSION_SECRET || '';
const b64 = (buf: Buffer) => buf.toString('base64url');
const mac = (s: string) => createHmac('sha256', `${secret()}:google-flow`).update(s).digest('base64url');
const sameText = (a: string, b: string) => { const x = Buffer.from(a), y = Buffer.from(b); return x.length === y.length && timingSafeEqual(x, y); };

/**
 * Origin used for the Google redirect URI. Only this deployment's own hosts are accepted
 * (production domain, Vercel branch/deployment URL, MN_SITE_URL, localhost); Google additionally
 * rejects any redirect URI that is not registered in the OAuth client.
 */
export function oauthOrigin(req: NextRequest): string | null {
  const url = new URL(req.url);
  const host = (req.headers.get('x-forwarded-host') || req.headers.get('host') || url.host).split(',')[0].trim().toLowerCase();
  if (/^(localhost|127\.0\.0\.1)(:\d+)?$/.test(host)) return `http://${host}`;
  const allowed = new Set<string>();
  for (const v of [process.env.MN_SITE_URL, process.env.VERCEL_PROJECT_PRODUCTION_URL, process.env.VERCEL_BRANCH_URL, process.env.VERCEL_URL]) {
    if (!v) continue;
    try { allowed.add(new URL(v.includes('://') ? v : `https://${v}`).host.toLowerCase()); } catch { /* ignore malformed */ }
  }
  return allowed.has(host) ? `https://${host}` : null;
}

/** Start: redirect to Google with a fresh state/nonce/PKCE verifier kept in a short-lived signed cookie. */
export function startUrl(origin: string): { url: string; cookie: string } {
  const state = b64(randomBytes(24)), nonce = b64(randomBytes(24)), verifier = b64(randomBytes(48));
  const challenge = b64(createHash('sha256').update(verifier).digest());
  const params = new URLSearchParams({
    client_id: clientId(), redirect_uri: origin + CALLBACK_PATH, response_type: 'code', scope: 'openid email',
    state, nonce, code_challenge: challenge, code_challenge_method: 'S256', prompt: 'select_account',
  });
  const body = `${Date.now() + FLOW_MS}.${state}.${nonce}.${verifier}`;
  return { url: `https://accounts.google.com/o/oauth2/v2/auth?${params}`, cookie: `${body}.${mac(body)}` };
}
export function setFlowCookie(res: NextResponse, value: string) {
  // SameSite=Lax: the cookie must come back on Google's top-level redirect to our callback.
  res.cookies.set(FLOW_COOKIE, value, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/api/cms-admin/google', maxAge: FLOW_MS / 1000 });
  return res;
}
export function clearFlowCookie(res: NextResponse) {
  res.cookies.set(FLOW_COOKIE, '', { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/api/cms-admin/google', maxAge: 0 });
  return res;
}

export type GoogleResult = { ok: true; email: string } | { ok: false; code: 'state' | 'denied' | 'exchange' | 'token' | 'unverified' };

/** Callback: check state, exchange the code (with the PKCE verifier) and validate the ID token. */
export async function finishSignIn(req: NextRequest, origin: string): Promise<GoogleResult> {
  const q = req.nextUrl.searchParams;
  if (q.get('error')) return { ok: false, code: 'denied' };
  const raw = req.cookies.get(FLOW_COOKIE)?.value || '';
  const parts = raw.split('.');
  if (parts.length !== 5) return { ok: false, code: 'state' };
  const [exp, state, nonce, verifier, sig] = parts;
  const body = `${exp}.${state}.${nonce}.${verifier}`;
  if (!sameText(sig, mac(body)) || !/^\d+$/.test(exp) || Number(exp) < Date.now()) return { ok: false, code: 'state' };
  const code = q.get('code') || '';
  if (!code || code.length > 2048 || !sameText(q.get('state') || '', state)) return { ok: false, code: 'state' };

  let tokens: { id_token?: string };
  try {
    const res = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, cache: 'no-store', signal: AbortSignal.timeout(15000),
      body: new URLSearchParams({ code, client_id: clientId(), client_secret: clientSecret(), redirect_uri: origin + CALLBACK_PATH, grant_type: 'authorization_code', code_verifier: verifier }),
    });
    if (!res.ok) { console.error('[google sign-in] token exchange failed', res.status); return { ok: false, code: 'exchange' }; }
    tokens = await res.json() as { id_token?: string };
  } catch (e) { console.error('[google sign-in] token exchange error', e); return { ok: false, code: 'exchange' }; }

  // The ID token comes straight from Google's token endpoint over TLS (OIDC Core 3.1.3.7),
  // so its claims are checked here instead of re-verifying the signature.
  const claims = decodeClaims(tokens.id_token);
  if (!claims) return { ok: false, code: 'token' };
  const now = Date.now() / 1000;
  const aud = Array.isArray(claims.aud) ? claims.aud : [claims.aud];
  if (!['https://accounts.google.com', 'accounts.google.com'].includes(String(claims.iss)) || !aud.includes(clientId()) ||
      (claims.azp && claims.azp !== clientId()) || typeof claims.exp !== 'number' || claims.exp < now - 60 ||
      typeof claims.nonce !== 'string' || !sameText(claims.nonce, nonce)) return { ok: false, code: 'token' };
  if (claims.email_verified !== true || typeof claims.email !== 'string') return { ok: false, code: 'unverified' };
  return { ok: true, email: claims.email.toLowerCase() };
}

type Claims = { iss?: unknown; aud?: string | string[]; azp?: string; exp?: number; nonce?: unknown; email?: unknown; email_verified?: unknown };
function decodeClaims(idToken: unknown): Claims | null {
  if (typeof idToken !== 'string' || idToken.length > 8192) return null;
  const parts = idToken.split('.');
  if (parts.length !== 3) return null;
  try { const c: unknown = JSON.parse(Buffer.from(parts[1], 'base64url').toString('utf8')); return c && typeof c === 'object' ? c as Claims : null; }
  catch { return null; }
}
