import { NextResponse, type NextRequest } from 'next/server';
import { googleConfigured } from '../../../../../lib/admin-auth';
import { oauthOrigin, setFlowCookie, startUrl } from '../../../../../lib/google-oauth';

// GET /api/cms-admin/google/start → Google account chooser.
export function GET(req: NextRequest) {
  const back = (code: string) => NextResponse.redirect(new URL(`/admin?auth_error=${code}`, req.url), 303);
  if (!googleConfigured()) return back('google_off');
  const origin = oauthOrigin(req);
  if (!origin) return back('host');
  const { url, cookie } = startUrl(origin);
  const res = NextResponse.redirect(url, 303);
  res.headers.set('Cache-Control', 'no-store');
  return setFlowCookie(res, cookie);
}
