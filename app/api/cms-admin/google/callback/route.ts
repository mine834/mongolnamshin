import { NextResponse, type NextRequest } from 'next/server';
import { googleConfigured, isAllowedEmail, setSession } from '../../../../../lib/admin-auth';
import { clearFlowCookie, finishSignIn, oauthOrigin } from '../../../../../lib/google-oauth';

// GET /api/cms-admin/google/callback ← Google. Only allowlisted, verified Google accounts get a session.
export async function GET(req: NextRequest) {
  const to = (path: string) => { const res = NextResponse.redirect(new URL(path, req.url), 303); res.headers.set('Cache-Control', 'no-store'); return clearFlowCookie(res); };
  if (!googleConfigured()) return to('/admin?auth_error=google_off');
  const origin = oauthOrigin(req);
  if (!origin) return to('/admin?auth_error=host');
  const result = await finishSignIn(req, origin);
  if (!result.ok) return to(`/admin?auth_error=${result.code}`);
  if (!isAllowedEmail(result.email)) {
    console.warn('[google sign-in] refused: account is not on MN_ADMIN_EMAILS');
    await new Promise(r => setTimeout(r, 500));
    return to('/admin?auth_error=not_allowed');
  }
  return setSession(to('/admin'), { google: result.email });
}
