import type { NextRequest } from 'next/server';
import { adminIdentity, authConfigured, clearSession, fail, googleConfigured, ok, passwordLoginEnabled, readJson, sameOrigin, setSession } from '../../../../lib/admin-auth';
import { completeReset, requestReset, resetConfigured, siteBase, verifyAdminPassword } from '../../../../lib/admin-password';
import { githubReady, supabaseReady } from '../../../../lib/cms-server';

const slow = () => new Promise(r => setTimeout(r, 700)); // slow down guessing

export async function GET(req: NextRequest) {
  const who = adminIdentity(req);
  return ok({
    authenticated: Boolean(who), user: who ? { method: who.method, email: who.email || null, expires: who.expires } : null,
    configured: { auth: authConfigured(), password: passwordLoginEnabled(), google: googleConfigured(), supabase: supabaseReady(), github: githubReady(), reset: passwordLoginEnabled() && resetConfigured() },
  });
}

export async function POST(req: NextRequest) {
  if (!sameOrigin(req)) return fail('Origin таарахгүй байна.', 403);
  const body = await readJson(req, 10_000);
  if (!body) return fail('JSON буруу байна.');
  if (body.action === 'logout') return clearSession(ok());
  if (!authConfigured()) return fail('Админы нэвтрэлтийн тохиргоо дутуу байна (MN_ADMIN_SESSION_SECRET ба Google эсвэл нууц үг).', 503);
  // Password login, reset and the reset email are a temporary fallback (MN_ADMIN_PASSWORD_LOGIN=off disables them).
  if (['login', 'forgot', 'reset'].includes(String(body.action)) && !passwordLoginEnabled()) return fail('Нууц үгээр нэвтрэх боломжийг хаасан. Google-ээр нэвтэрнэ үү.', 403);

  try {
    if (body.action === 'login') {
      if (!(await verifyAdminPassword(body.password))) { await slow(); return fail('Нууц үг буруу байна.', 401); }
      return setSession(ok({ message: 'Нэвтэрлээ.' }));
    }
    if (body.action === 'forgot') {
      if (!resetConfigured()) return fail('Имэйлээр сэргээх тохиргоо дутуу байна (MN_ADMIN_EMAIL, MN_RESEND_API_KEY).', 503);
      const base = siteBase(req);
      if (!base) return fail('MN_SITE_URL тохируулаагүй байна.', 503);
      const r = await requestReset(base);
      return r.ok ? ok({ message: 'Хэрэв тохиргоо зөв бол админы имэйл рүү нууц үг шинэчлэх холбоос илгээгдлээ. 30 минут хүчинтэй.' }) : fail(r.error, r.status);
    }
    if (body.action === 'reset') {
      const r = await completeReset(body.token, body.password);
      if (!r.ok) { await slow(); return fail(r.error, r.status); }
      return setSession(ok({ message: 'Нууц үг шинэчлэгдлээ.' }));
    }
  } catch (err) {
    console.error('[admin session]', err);
    return fail('Сервертэй холбогдож чадсангүй. Дараа дахин оролдоно уу.', 503);
  }
  return fail('Үйлдэл танигдсангүй.');
}
