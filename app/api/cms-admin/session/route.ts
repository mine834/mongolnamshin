import type { NextRequest } from 'next/server';
import { authConfigured, checkPassword, clearSession, fail, isAdmin, ok, readJson, sameOrigin, setSession } from '../../../../lib/admin-auth';
import { githubReady, supabaseReady } from '../../../../lib/cms-server';

export async function GET(req: NextRequest) {
  return ok({ authenticated: isAdmin(req), configured: { auth: authConfigured(), supabase: supabaseReady(), github: githubReady() } });
}

export async function POST(req: NextRequest) {
  if (!sameOrigin(req)) return fail('Origin таарахгүй байна.', 403);
  const body = await readJson(req, 10_000);
  if (!body) return fail('JSON буруу байна.');
  if (body.action === 'logout') return clearSession(ok());
  if (body.action !== 'login') return fail('Үйлдэл танигдсангүй.');
  if (!authConfigured()) return fail('Админы нууц тохиргоо (MN_ADMIN_PASSWORD, MN_ADMIN_SESSION_SECRET) дутуу байна.', 503);
  if (!checkPassword(body.password)) {
    await new Promise(r => setTimeout(r, 700)); // slow down guessing
    return fail('Нууц үг буруу байна.', 401);
  }
  return setSession(ok({ message: 'Нэвтэрлээ.' }));
}
