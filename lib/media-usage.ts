import 'server-only';
import { createHash } from 'node:crypto';
import { listAllMedia, listDraftChanges, listRows } from './cms-server';
import { PAGES, LANGS } from './cms-shared';
import bundledTours from '../data/tours.json';
import bundledNews from '../data/news.json';

// Where is an uploaded image still referenced? A file counts as used if its name appears in
// - a published CMS record (any page, language, logo, design, settings),
// - an unpublished CMS draft (it would break once published),
// - tours or news data (GitHub data/*.json, the source the dashboard edits),
// - the rendered public pages in MN/EN/KO (catches images hard-coded in page code).
// If any source cannot be read, the check fails closed: nothing is reported as unused.

const GH = () => ({
  owner: process.env.MN_GITHUB_OWNER || 'mine834', repo: process.env.MN_GITHUB_REPO || 'mongolnamshin',
  branch: process.env.MN_GITHUB_BRANCH || 'main', token: (process.env.MN_GITHUB_TOKEN || '').trim(),
});
const TOKEN_FIX = 'Засах: GitHub → Settings → Developer settings → Fine-grained token (mine834/mongolnamshin, Contents: Read and write) үүсгээд Vercel → Settings → Environment Variables → MN_GITHUB_TOKEN (Production)-ийг солиод Redeploy хийнэ үү.';
function tokenProblem(status: number, message: string) {
  if (status === 401) return `GitHub MN_GITHUB_TOKEN-ийг хүлээн авсангүй (401 ${message || 'Bad credentials'}: хугацаа дууссан, цуцлагдсан эсвэл буруу утга).`;
  if (status === 403) return `GitHub MN_GITHUB_TOKEN-д энэ repository-г унших эрх алга эсвэл хязгаарт хүрсэн (403 ${message}).`;
  return `GitHub хариу ${status} ${message}`.trim();
}
async function githubJsonMessage(res: Response) { try { const j = await res.json() as { message?: unknown }; return typeof j.message === 'string' ? j.message.slice(0, 120) : ''; } catch { return ''; } }

/** Current data/*.json on the GitHub branch the dashboard edits.
 *  Uses the server-side token; if GitHub rejects it (401/403) the same file on the same branch is read
 *  without a token (public repository). If neither works the check fails closed. */
export async function githubText(path: string): Promise<{ text: string; warning?: string }> {
  const c = GH();
  const url = `https://api.github.com/repos/${encodeURIComponent(c.owner)}/${encodeURIComponent(c.repo)}/contents/${path}?ref=${encodeURIComponent(c.branch)}`;
  const get = (auth: boolean) => fetch(url, {
    headers: { ...(auth ? { Authorization: `Bearer ${c.token}` } : {}), Accept: 'application/vnd.github.raw+json', 'X-GitHub-Api-Version': '2022-11-28', 'User-Agent': 'mn-cms-media-usage' },
    cache: 'no-store', signal: AbortSignal.timeout(15000),
  });
  let warning = c.token ? '' : 'MN_GITHUB_TOKEN тохируулаагүй.';
  if (c.token) {
    const res = await get(true);
    if (res.ok) return { text: await res.text() };
    if (res.status === 404) throw new Error(`GitHub: ${c.owner}/${c.repo}@${c.branch} дээр ${path} олдсонгүй (404). MN_GITHUB_OWNER/REPO/BRANCH-ийг шалгана уу.`);
    const msg = await githubJsonMessage(res);
    if (res.status !== 401 && res.status !== 403) throw new Error(`GitHub: ${path} уншиж чадсангүй (${tokenProblem(res.status, msg)}).`);
    warning = tokenProblem(res.status, msg);
  }
  const anon = await get(false);
  if (anon.ok) return { text: await anon.text(), warning: `${warning} Аялал, мэдээний файлыг token-гүйгээр (нийтийн repository, ${c.branch} branch) уншиж шалгав. ${TOKEN_FIX}`.trim() };
  const anonMsg = await githubJsonMessage(anon);
  throw new Error(`GitHub: ${path} уншиж чадсангүй. ${warning} Token-гүй уншилт: ${anon.status} ${anonMsg}. ${TOKEN_FIX}`.replace(/\s+/g, ' '));
}

/** Where in tours/news JSON a file is referenced, by item title. */
function dataPlaces(text: string, name: string, kind: 'tour' | 'news'): string[] {
  let items: unknown;
  try { items = JSON.parse(text); } catch { return text.includes(name) ? [kind === 'tour' ? 'Аялал, хөтөлбөр (data/tours.json)' : 'Мэдээ (data/news.json)'] : []; }
  if (!Array.isArray(items)) return text.includes(name) ? [kind === 'tour' ? 'Аялал, хөтөлбөр (data/tours.json)' : 'Мэдээ (data/news.json)'] : [];
  return items.filter(it => JSON.stringify(it).includes(name)).map(it => {
    const o = it as Record<string, unknown>; const t = o.title as Record<string, string> | undefined;
    const label = (t && (t.mn || t.en || t.ko)) || (typeof o.mn === 'string' ? o.mn : '') || String(o.id ?? '');
    return `${kind === 'tour' ? 'Аялал' : 'Мэдээ'}: ${label.slice(0, 60)}${o.id !== undefined ? ` (id ${String(o.id)})` : ''}`;
  });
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

const service = <T,>(label: string, p: Promise<T>) => p.catch((e: unknown) => { throw new Error(`${label}: ${e instanceof Error ? e.message : String(e)}`); });

export type UsageReport = { usage: Record<string, string[]>; complete: boolean; errors: string[]; warnings: string[] };

export async function findUsage(names: string[], origin: string): Promise<UsageReport> {
  const usage: Record<string, string[]> = Object.fromEntries(names.map(n => [n, []]));
  const errors: string[] = [];
  const mark = (text: string, where: string) => { for (const n of names) if (text.includes(n) && !usage[n].includes(where)) usage[n].push(where); };

  const jobs: Promise<void>[] = [];
  jobs.push(service('Supabase CMS', listRows()).then(rows => { for (const r of rows) mark(r.value, `CMS: ${r.route} · ${r.lang.toUpperCase()} · ${r.source.length > 50 ? r.source.slice(0, 47) + '…' : r.source}`); }));
  jobs.push(service('Supabase ноорог', listDraftChanges()).then(drafts => { for (const d of drafts) for (const c of d.changes) if (c.value) mark(c.value, `Нийтлээгүй ноорог: ${d.scope}`); }));
  const warnings: string[] = [];
  const markData = (text: string, kind: 'tour' | 'news') => { for (const n of names) for (const w of dataPlaces(text, n, kind)) if (!usage[n].includes(w)) usage[n].push(w); };
  for (const [path, kind] of [['data/tours.json', 'tour'], ['data/news.json', 'news']] as const)
    jobs.push(githubText(path).then(r => { markData(r.text, kind); if (r.warning && !warnings.includes(r.warning)) warnings.push(r.warning); }));
  // The copy deployed with this build is scanned too: it can only add references, never remove them.
  markData(JSON.stringify(bundledTours), 'tour');
  markData(JSON.stringify(bundledNews), 'news');
  for (const path of PUBLIC_PATHS) for (const lang of LANGS) jobs.push(service('Нийтийн хуудас', pageHtml(origin, path, lang)).then(html => mark(renderedImageRefs(html), `Нийтийн хуудас: ${path} (${lang.toUpperCase()})`)));

  for (const r of await Promise.allSettled(jobs)) if (r.status === 'rejected') errors.push(r.reason instanceof Error ? r.reason.message : String(r.reason));
  return { usage, complete: errors.length === 0, errors: [...new Set(errors)], warnings };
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
