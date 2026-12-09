# Admin dashboard: sign-in and deployment

The CMS dashboard lives at `/admin`. Old admin URLs (`/admin/live`, `/admin/catalog`, `/admin/preview`)
redirect to `/admin`. Content records (Supabase), tours and news (`data/*.json`) and images are unchanged.

## Sign-in

Same mechanism as the original admin:

- Password: `MN_ADMIN_PASSWORD` (at least 16 characters).
- Session: `MN_ADMIN_SESSION_SECRET` (at least 32 characters) signs one HttpOnly, Secure,
  SameSite=Strict cookie (`mn_admin_session`), valid 8 hours. "Гарах" signs out.
- When a session expires the login appears over the current screen, so unsaved edits are kept.
- Every admin API (`/api/cms-admin/*`, `/api/admin`) checks this session; writes also require the same origin.

## Vercel environment variables (Production)

| Variable | Purpose |
|---|---|
| `MN_ADMIN_PASSWORD` | Admin password |
| `MN_ADMIN_SESSION_SECRET` | Signs the session cookie |
| `MN_SUPABASE_URL`, `MN_SUPABASE_SERVICE_ROLE_KEY` | CMS content, drafts, media |
| `MN_GITHUB_TOKEN`, `MN_GITHUB_OWNER`, `MN_GITHUB_REPO`, `MN_GITHUB_BRANCH` | Tours and news |
| `MN_ADMIN_EMAIL`, `MN_RESEND_API_KEY`, `MN_MAIL_FROM`, `MN_SITE_URL` | Optional: emailed password reset |

Preview deployments only get these if they are also enabled for the Preview environment. A Preview that
shares them uses the live Supabase project, so publishing there changes the live site.
