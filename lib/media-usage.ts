import 'server-only';
import { createHash } from 'node:crypto';
import { listAllMedia, listDraftChanges, listRows } from './cms-server';
import { PAGES, LANGS } from './cms-shared';

// Where is an uploaded image still referenced? A file counts as used if its name appears in
// - a published CMS record (any page, language, logo, design, settings),
// - an unpublished CMS draft (it would break once published),
// - tours or news data (GitHub data/*.json, the source the dashboard edits),
// - the rendered public pages in MN/EN/KO (catches images hard-coded in page code).
// If any source cannot be read, the check fails closed: nothing is reported as unused.

const GH = () => ({
  owner: process.env.MN_GITHUB_OWNER || 'mine834', repo: process.env.MN_GITHUB_REPO || 'mongolnamshin',
  branch: process.env.MN_GITHUB_BRANCH || 'main', token: process.env.MN_GITHUB_TOKEN || '',
});
async function githubText(path: string): Promise<string> {
  const c = GH();
  if (!c.token) throw new Error('GitHub тохиргоо байхгүй тул аялал/мэдээний ашиглалтыг шалгаж чадсангүй.');
  const res = await fetch(`https://api.github.com/repos/${encodeURIComponent(c.owner)}/${encodeURIComponent(c.repo)}/contents/${path}?ref=${encodeURIComponent(c.branch)}`, {
    headers: { Authorization: `Bearer ${c.token}`, Accept: 'application/vnd.github.raw+json', 'X-GitHub-Api-Version': '2022-11-28' }, cache: 'no-store', signal: AbortSignal.timeout(15000),
  });
  if (res.status === 404) return '';
  if (!res.ok) throw new Error(`GitHub ${path} уншиж чадсангүй (${res.status}).`);
  return res.text();
}

const PUBLIC_PATHS = PAGES.map(p => p.path);
async function pageHtml(origin: string, path: string, lang: string): Promise<string> {
  const res = await fetch(origin + path, { headers: { Cookie: `mn-lang=${lang}`, 'User-Agent': 'mn-cms-media-usage' }, cache: 'no-store', redirect: 'follow', signal: AbortSignal.timeout(20000) });
  if (!res.ok) throw new Error(`${path} (${lang.toUpperCase()}) хуудсыг шалгаж чадсангүй (${res.status}).`);
  return res.text();
}

/** Image references the page actually renders (src/srcset/href/content attributes and CSS url()),
 *  not the CMS data every page embeds for the client — otherwise one CMS image looks "used" everywhere. */
function renderedImageRefs(html: string): string {
  const refs: string[] = [];
  html = html.replace(/<link\b[^>]*\brel="preload"[^>]*>/g, ''); // site-wide preloads of every CMS image
  for (const m of html.matchAll(/\s(?:src|srcset|href|content|poster|data-src)="([^"]*)"/g)) refs.push(m[1]);
  for (const m of html.matchAll(/url\((?:&quot;|["'])?([^)"'&]+)/g)) refs.push(m[1]);
  return refs.join('\n');
}

export type UsageReport = { usage: Record<string, string[]>; complete: boolean; errors: string[] };

export async function findUsage(names: string[], origin: string): Promise<UsageReport> {
  const usage: Record<string, string[]> = Object.fromEntries(names.map(n => [n, []]));
  const errors: string[] = [];
  const mark = (text: string, where: string) => { for (const n of names) if (text.includes(n) && !usage[n].includes(where)) usage[n].push(where); };

  const jobs: Promise<void>[] = [];
  jobs.push(listRows().then(rows => { for (const r of rows) mark(r.value, `CMS: ${r.route} · ${r.lang.toUpperCase()} · ${r.source.length > 50 ? r.source.slice(0, 47) + '…' : r.source}`); }));
  jobs.push(listDraftChanges().then(drafts => { for (const d of drafts) for (const c of d.changes) if (c.value) mark(c.value, `Нийтлээгүй ноорог: ${d.scope}`); }));
  jobs.push(githubText('data/tours.json').then(t => mark(t, 'Аялал, хөтөлбөр (data/tours.json)')));
  jobs.push(githubText('data/news.json').then(t => mark(t, 'Мэдээ (data/news.json)')));
  for (const path of PUBLIC_PATHS) for (const lang of LANGS) jobs.push(pageHtml(origin, path, lang).then(html => mark(renderedImageRefs(html), `Нийтийн хуудас: ${path} (${lang.toUpperCase()})`)));

  for (const r of await Promise.allSettled(jobs)) if (r.status === 'rejected') errors.push(r.reason instanceof Error ? r.reason.message : String(r.reason));
  return { usage, complete: errors.length === 0, errors };
}

/** Groups of byte-identical files (SHA-256). Read-only: nothing is deleted. */
export async function findDuplicates(maxFiles = 600, maxBytes = 300 * 1024 * 1024) {
  const files = (await listAllMedia(maxFiles)).slice(0, maxFiles);
  const groups = new Map<string, { name: string; url: string; size: number }[]>();
  let total = 0; let skipped = 0;
  const queue = [...files];
  async function worker() {
    for (let f = queue.shift(); f; f = queue.shift()) {
      if (total + f.size > maxBytes) { skipped++; continue; }
      total += f.size;
      try {
        const res = await fetch(f.url, { cache: 'no-store', signal: AbortSignal.timeout(20000) });
        if (!res.ok) { skipped++; continue; }
        const hash = createHash('sha256').update(Buffer.from(await res.arrayBuffer())).digest('hex');
        groups.set(hash, [...(groups.get(hash) || []), f]);
      } catch { skipped++; }
    }
  }
  await Promise.all(Array.from({ length: 6 }, worker));
  const dupes = [...groups.entries()].filter(([, g]) => g.length > 1).map(([hash, g]) => ({ hash: hash.slice(0, 12), files: g.sort((a, b) => a.name.localeCompare(b.name)) }));
  return { checked: files.length - skipped, skipped, groups: dupes };
}
