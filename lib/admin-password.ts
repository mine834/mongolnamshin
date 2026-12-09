import 'server-only';
import { createHash, randomBytes, scrypt as scryptCb, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import type { NextRequest } from 'next/server';
import { getJson, putJson, removeJson, supabaseReady } from './cms-server';

// Admin password reset by email.
// - A password set through a reset link is stored as a scrypt hash in the private
//   Supabase bucket (auth/password.json). Once it exists, MN_ADMIN_PASSWORD no longer logs in.
// - Reset tokens are single-use, expire after 30 minutes, and only their SHA-256 hash is stored.
// - The email always goes to MN_ADMIN_EMAIL; the requester never chooses the address.

const scrypt = promisify(scryptCb) as (pw: string, salt: Buffer, len: number) => Promise<Buffer>;
const PASSWORD_FILE = 'auth/password.json';
const RESET_FILE = 'auth/reset.json';
const RESET_MS = 30 * 60 * 1000;
const RESEND_GAP_MS = 2 * 60 * 1000;
export const MIN_PASSWORD = 12;

type StoredPassword = { hash: string; salt: string; changed_at: string };
type ResetState = { token_hash: string; expires: number; sent_at: number };

const sha = (s: string) => createHash('sha256').update(s).digest();
const sameBytes = (a: Buffer, b: Buffer) => a.length === b.length && timingSafeEqual(a, b);
const envPassword = () => process.env.MN_ADMIN_PASSWORD || '';
const adminEmail = () => (process.env.MN_ADMIN_EMAIL || '').trim();
const resendKey = () => process.env.MN_RESEND_API_KEY || '';
const mailFrom = () => process.env.MN_MAIL_FROM || 'Mongol Namshin CMS <onboarding@resend.dev>';

async function storedPassword(): Promise<StoredPassword | null> {
  if (!supabaseReady()) return null;
  const s = await getJson<StoredPassword>(PASSWORD_FILE); // throws if storage is down: fail closed
  return s && typeof s.hash === 'string' && typeof s.salt === 'string' ? s : null;
}

/** True when the input matches the current admin password (reset password if set, else MN_ADMIN_PASSWORD). */
export async function verifyAdminPassword(input: unknown): Promise<boolean> {
  if (typeof input !== 'string' || !input || input.length > 500) return false;
  const stored = await storedPassword();
  if (stored) {
    const hash = await scrypt(input, Buffer.from(stored.salt, 'hex'), 64);
    return sameBytes(hash, Buffer.from(stored.hash, 'hex'));
  }
  const env = envPassword();
  return env.length >= 16 && sameBytes(sha(input), sha(env));
}

export function resetConfigured() {
  return supabaseReady() && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(adminEmail()) && (resendKey().length > 10 || devMailFallback());
}
// Local development only: without an email key the link is printed to the server console.
const devMailFallback = () => process.env.NODE_ENV !== 'production' && !resendKey();

/** Base URL for links in the email. Never taken from an arbitrary Host header. */
export function siteBase(req: NextRequest): string | null {
  const fixed = process.env.MN_SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : '');
  if (fixed) return fixed.replace(/\/$/, '');
  const url = new URL(req.url);
  return ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname) ? url.origin : null;
}

export type ResetRequest = { ok: true } | { ok: false; error: string; status: number };

export async function requestReset(base: string): Promise<ResetRequest> {
  const current = await getJson<ResetState>(RESET_FILE);
  if (current && Date.now() - current.sent_at < RESEND_GAP_MS) return { ok: true }; // quietly ignore repeats
  const token = randomBytes(32).toString('base64url');
  await putJson(RESET_FILE, { token_hash: sha(token).toString('hex'), expires: Date.now() + RESET_MS, sent_at: Date.now() } satisfies ResetState);
  const link = `${base}/admin?reset=${token}`;
  if (devMailFallback()) {
    console.info(`[admin reset] MN_RESEND_API_KEY is not set; local reset link: ${link}`);
    return { ok: true };
  }
  const text = `Mongol Namshin CMS-ийн админы нууц үгийг шинэчлэх хүсэлт ирлээ.\n\nДоорх холбоосоор 30 минутын дотор шинэ нууц үг тохируулна уу:\n${link}\n\nХэрэв та хүсэлт илгээгээгүй бол энэ имэйлийг үл тоомсорлоно уу. Одоогийн нууц үг өөрчлөгдөхгүй.`;
  const html = `<p>Mongol Namshin CMS-ийн админы нууц үгийг шинэчлэх хүсэлт ирлээ.</p><p><a href="${link}">Шинэ нууц үг тохируулах</a> (30 минут хүчинтэй)</p><p style="color:#667">Хэрэв та хүсэлт илгээгээгүй бол энэ имэйлийг үл тоомсорлоно уу. Одоогийн нууц үг өөрчлөгдөхгүй.</p>`;
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${resendKey()}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from: mailFrom(), to: [adminEmail()], subject: 'Mongol Namshin CMS: нууц үг шинэчлэх', text, html }),
    signal: AbortSignal.timeout(15000),
  });
  if (!res.ok) {
    await removeJson(RESET_FILE);
    console.error('[admin reset] email failed', res.status, (await res.text()).slice(0, 200));
    return { ok: false, error: `Имэйл илгээж чадсангүй (${res.status}). MN_RESEND_API_KEY, MN_MAIL_FROM тохиргоог шалгана уу.`, status: 502 };
  }
  return { ok: true };
}

export async function completeReset(token: unknown, password: unknown): Promise<ResetRequest> {
  if (typeof token !== 'string' || !/^[A-Za-z0-9_-]{40,60}$/.test(token)) return { ok: false, error: 'Холбоос буруу эсвэл хугацаа нь дууссан байна.', status: 400 };
  if (typeof password !== 'string' || password.length < MIN_PASSWORD || password.length > 200) return { ok: false, error: `Нууц үг ${MIN_PASSWORD}-200 тэмдэгт байх ёстой.`, status: 400 };
  const state = await getJson<ResetState>(RESET_FILE);
  if (!state || state.expires < Date.now() || !sameBytes(sha(token), Buffer.from(state.token_hash, 'hex'))) {
    return { ok: false, error: 'Холбоос буруу эсвэл хугацаа нь дууссан байна. Дахин хүсэлт илгээнэ үү.', status: 400 };
  }
  await removeJson(RESET_FILE); // single use
  const salt = randomBytes(16);
  const hash = await scrypt(password, salt, 64);
  await putJson(PASSWORD_FILE, { hash: hash.toString('hex'), salt: salt.toString('hex'), changed_at: new Date().toISOString() } satisfies StoredPassword);
  return { ok: true };
}
