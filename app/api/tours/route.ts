import { NextResponse } from 'next/server';

// Public read-only endpoint. Repository token never reaches the browser.
export async function GET() {
  const owner = process.env.MN_GITHUB_OWNER || 'mine834';
  const repo = process.env.MN_GITHUB_REPO || 'mongolnamshin';
  const branch = process.env.MN_GITHUB_BRANCH || 'main';
  const token = process.env.MN_GITHUB_TOKEN;
  if (!token) return NextResponse.json({ ok: false, error: 'CMS token missing' }, { status: 503, headers: { 'Cache-Control': 'no-store' } });
  const url = `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/contents/data/tours.json?ref=${encodeURIComponent(branch)}`;
  try {
    const result = await fetch(url, { headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28'
    }, cache: 'no-store' });
    if (!result.ok) {
      console.error('GitHub CMS request failed', {
        status: result.status,
        owner,
        repo,
        branch,
        githubRequestId: result.headers.get('x-github-request-id'),
        githubAuthError: result.headers.get('x-github-sso')
          ? 'SSO authorization may be required'
          : null,
      });

      return NextResponse.json(
        { ok: false, error: `CMS read failed (${result.status})` },
        { status: 502, headers: { 'Cache-Control': 'no-store' } }
      );
    }
    const file = await result.json();
    const decoded = Buffer.from(String(file.content || '').replace(/\s/g, ''), 'base64').toString('utf8');
    const tours: unknown = JSON.parse(decoded);
    if (!Array.isArray(tours)) throw new Error('CMS data is not a tour list');
    return NextResponse.json({ ok: true, tours }, { headers: { 'Cache-Control': 'no-store' } });
  } catch {
    return NextResponse.json({ ok: false, error: 'CMS content unavailable' }, { status: 502, headers: { 'Cache-Control': 'no-store' } });
  }
}
