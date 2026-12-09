# Admin dashboard: Google sign-in and deployment

The new CMS dashboard lives at `/admin`. Old admin URLs (`/admin/live`, `/admin/catalog`, `/admin/preview`)
redirect to `/admin`. Content records (Supabase), tours and news (`data/*.json`) and images are unchanged.

## Who can sign in

- **Google:** only the Gmail/Google addresses listed in `MN_ADMIN_EMAILS`. Any other Google account is refused.
  Removing an address from the list (and redeploying) ends that person's sessions immediately.
- **Password (temporary fallback):** `MN_ADMIN_PASSWORD`. Turn it off with `MN_ADMIN_PASSWORD_LOGIN=off`
  once Google sign-in works in production. That also ends existing password sessions.
- Sessions: one HttpOnly, Secure, SameSite=Strict cookie, 8 hours. "Гарах" signs out.
  When a session expires the login appears over the current screen, so unsaved edits are kept.

## 1. Google Cloud OAuth client

1. https://console.cloud.google.com → create or pick a project.
2. **APIs & Services → OAuth consent screen**: User type *External*. App name "Mongol Namshin CMS".
   Scopes: `openid`, `email` only. While the app is in *Testing*, add your admin Gmail address(es) as *Test users*.
3. **APIs & Services → Credentials → Create credentials → OAuth client ID** → *Web application*.
4. **Authorized redirect URIs** (exact, no trailing slash):
   - Production: `https://mongolnamshin.vercel.app/api/cms-admin/google/callback`
   - Preview (branch `cms-dashboard`): `https://<branch URL shown in Vercel>/api/cms-admin/google/callback`
     (Vercel → Deployments → the cms-dashboard deployment → the `…-git-cms-dashboard-….vercel.app` domain).
   - Local (optional): `http://localhost:3001/api/cms-admin/google/callback`
   - "Authorized JavaScript origins" is not needed.
5. Copy the **Client ID** and **Client secret**.

## 2. Vercel environment variables

Project → Settings → Environment Variables. Set for **Preview** first, then **Production**.

| Variable | Value |
|---|---|
| `MN_GOOGLE_CLIENT_ID` | Client ID from step 1 |
| `MN_GOOGLE_CLIENT_SECRET` | Client secret from step 1 (server only, never `NEXT_PUBLIC_`) |
| `MN_ADMIN_EMAILS` | Your admin Gmail address(es), comma separated |
| `MN_ADMIN_SESSION_SECRET` | Already set: random, at least 32 characters |
| `MN_ADMIN_PASSWORD` | Already set: temporary fallback |
| `MN_ADMIN_PASSWORD_LOGIN` | Leave unset for now; set to `off` after Google works in production |
| `MN_SUPABASE_URL`, `MN_SUPABASE_SERVICE_ROLE_KEY` | Already set |
| `MN_GITHUB_TOKEN`, `MN_GITHUB_OWNER`, `MN_GITHUB_REPO`, `MN_GITHUB_BRANCH` | Already set |
| `MN_SITE_URL` | Optional: `https://mongolnamshin.vercel.app` (used for password-reset links) |
| `MN_ADMIN_EMAIL`, `MN_RESEND_API_KEY`, `MN_MAIL_FROM` | Optional: emailed password reset |

**Preview caution:** Preview and Production use the same Supabase project, so "Нийтлэх" in a Preview
changes the live site. Tours/news saves commit to `MN_GITHUB_BRANCH`; for Preview set it to a non-production
branch, or do not save tours/news while testing.

## 3. Deploy

1. Push the `cms-dashboard` branch → Vercel builds a Preview automatically.
2. Add the Preview redirect URI (step 1.4) and Preview env vars (step 2), then redeploy the Preview.
3. On the Preview: sign in with Google (allowed address), try a non-allowed Google account (must be refused),
   sign out, edit and save a draft in MN/EN/KO, reload, discard.
4. After approval: merge `cms-dashboard` into `main` → Production deploy.
5. Set the Production env vars, check Google sign-in on https://mongolnamshin.vercel.app/admin.
6. Then set `MN_ADMIN_PASSWORD_LOGIN=off` in Production and redeploy.
