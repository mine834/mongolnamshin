import 'server-only';
import { randomBytes } from 'node:crypto';
import { changeKey, type Change, type CmsRoute, type Kind, type Lang } from './cms-shared';

// Supabase access with the service-role key. This module is server-only, so the
// key never reaches a browser bundle.
const API = () => (process.env.MN_SUPABASE_URL || '').replace(/\/$/, '');
const KEY = () => process.env.MN_SUPABASE_SERVICE_ROLE_KEY || '';
export const supabaseReady = () => /^https:\/\/.+\.supabase\.co$/.test(API()) && KEY().length > 30;
export const githubReady = () => Boolean(process.env.MN_GITHUB_TOKEN);
const headers = (extra: Record<string, string> = {}) => ({ apikey: KEY(), Authorization: `Bearer ${KEY()}`, ...extra });

export const MEDIA_BUCKET = 'mn-cms-media'; // existing public image bucket
const ADMIN_BUCKET = 'mn-cms-admin'; // private: drafts + version history (JSON only)

export type Row = { route: string; lang: Lang; kind: Kind; source: string; value: string; updated_at?: string };

async function sb(path: string, init: RequestInit = {}) {
  const res = await fetch(`${API()}${path}`, { ...init, headers: headers(init.headers as Record<string, string>), cache: 'no-store', signal: AbortSignal.timeout(15000) });
  return res;
}
async function errorText(res: Response) { try { return (await res.text()).slice(0, 240); } catch { return ''; } }

export async function listRows(routes?: string[]): Promise<Row[]> {
  const qs = new URLSearchParams({ select: 'route,lang,kind,source,value,updated_at', order: 'updated_at.asc', limit: '5000' });
  if (routes?.length) qs.set('route', `in.(${routes.map(r => `"${r}"`).join(',')})`);
  const res = await sb(`/rest/v1/mn_content_overrides?${qs}`);
  if (!res.ok) throw new Error(`Supabase уншихад алдаа (${res.status}): ${await errorText(res)}`);
  const rows: unknown = await res.json();
  return Array.isArray(rows) ? rows as Row[] : [];
}

async function upsertRows(changes: Change[]) {
  if (!changes.length) return;
  const now = new Date().toISOString();
  const body = changes.map(c => ({ route: c.route, lang: c.lang, kind: c.kind, source: c.source, value: c.value, updated_at: now }));
  const res = await sb('/rest/v1/mn_content_overrides?on_conflict=route%2Clang%2Ckind%2Csource', {
    method: 'POST', headers: { 'Content-Type': 'application/json', Prefer: 'resolution=merge-duplicates,return=minimal' }, body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`Supabase хадгалалт амжилтгүй (${res.status}): ${await errorText(res)}`);
}

async function deleteExact(c: Pick<Change, 'route' | 'lang' | 'kind' | 'source'>) {
  const qs = new URLSearchParams({ route: `eq.${c.route}`, lang: `eq.${c.lang}`, kind: `eq.${c.kind}`, source: `eq.${c.source}` });
  const res = await sb(`/rest/v1/mn_content_overrides?${qs}`, { method: 'DELETE', headers: { Prefer: 'return=minimal' } });
  if (!res.ok) throw new Error(`Supabase сэргээлт амжилтгүй (${res.status}): ${await errorText(res)}`);
}

// ---------- private JSON storage (drafts + versions) ----------
let bucketChecked = false;
async function ensureAdminBucket() {
  if (bucketChecked) return;
  const found = await sb(`/storage/v1/bucket/${ADMIN_BUCKET}`);
  if (!found.ok) {
    // Additive, non-destructive setup: a private bucket for CMS drafts/history.
    const created = await sb('/storage/v1/bucket', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: ADMIN_BUCKET, name: ADMIN_BUCKET, public: false, file_size_limit: 2_000_000, allowed_mime_types: ['application/json'] }) });
    if (!created.ok && created.status !== 409) {
      const text = await errorText(created);
      if (!/already exists|Duplicate/i.test(text)) throw new Error(`CMS хадгалах сан үүсгэж чадсангүй (${created.status}): ${text}`);
    }
  }
  bucketChecked = true;
}
export async function getJson<T>(path: string): Promise<T | null> {
  await ensureAdminBucket();
  const res = await sb(`/storage/v1/object/authenticated/${ADMIN_BUCKET}/${path}`);
  if (res.status === 404 || res.status === 400) return null;
  if (!res.ok) throw new Error(`Ноорог уншихад алдаа (${res.status}).`);
  try { return await res.json() as T; } catch { return null; }
}
export async function putJson(path: string, data: unknown) {
  await ensureAdminBucket();
  const res = await sb(`/storage/v1/object/${ADMIN_BUCKET}/${path}`, { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-upsert': 'true', 'cache-control': 'no-cache' }, body: JSON.stringify(data) });
  if (!res.ok) throw new Error(`Ноорог хадгалахад алдаа (${res.status}): ${await errorText(res)}`);
}
export async function removeJson(path: string) {
  await ensureAdminBucket();
  await sb(`/storage/v1/object/${ADMIN_BUCKET}`, { method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ prefixes: [path] }) });
}
type ListedObject = { name: string; id: string | null; created_at?: string; updated_at?: string; metadata?: { size?: number; mimetype?: string } | null };
async function listObjects(bucket: string, prefix: string, search = '', limit = 100, offset = 0): Promise<ListedObject[]> {
  if (bucket === ADMIN_BUCKET) await ensureAdminBucket();
  const res = await sb(`/storage/v1/object/list/${bucket}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ prefix, limit, offset, search, sortBy: { column: 'created_at', order: 'desc' } }) });
  if (!res.ok) throw new Error(`Файлын жагсаалт уншиж чадсангүй (${res.status}).`);
  const rows: unknown = await res.json();
  return Array.isArray(rows) ? (rows as ListedObject[]).filter(r => r.id) : [];
}

// ---------- drafts ----------
export type Draft = { scope: string; changes: Change[]; updated_at: string; note?: string };
export const scopeFile = (scope: string) => `drafts/${scope.replace(/[^a-z0-9_-]/gi, '_') || 'home'}.json`;
export const getDraft = (scope: string) => getJson<Draft>(scopeFile(scope));
export async function saveDraft(scope: string, changes: Change[]) {
  const draft: Draft = { scope, changes, updated_at: new Date().toISOString() };
  await putJson(scopeFile(scope), draft);
  return draft;
}
export const discardDraft = (scope: string) => removeJson(scopeFile(scope));
export async function listDrafts() {
  const files = await listObjects(ADMIN_BUCKET, 'drafts', '', 100);
  const drafts = await Promise.all(files.map(f => getJson<Draft>(`drafts/${f.name}`)));
  return drafts.filter((d): d is Draft => Boolean(d && Array.isArray(d.changes) && d.changes.length)).map(d => ({ scope: d.scope, count: d.changes.length, updated_at: d.updated_at }));
}

// ---------- publish + versions ----------
export type VersionEntry = Pick<Change, 'route' | 'lang' | 'kind' | 'source'> & { before: string | null; after: string | null };
export type Version = { id: string; scope: string; at: string; label: string; entries: VersionEntry[] };

/** Apply changes to the live table, recording before/after values first so it can be restored. */
export async function publishChanges(scope: string, changes: Change[], label: string): Promise<Version> {
  const routes = [...new Set(changes.map(c => c.route))] as CmsRoute[];
  const current = new Map<string, string>();
  for (const row of await listRows(routes)) current.set(changeKey(row as Change), row.value);
  const entries: VersionEntry[] = changes.map(c => ({ route: c.route, lang: c.lang, kind: c.kind, source: c.source, before: current.get(changeKey(c)) ?? null, after: c.value }))
    .filter(e => e.before !== e.after);
  const at = new Date().toISOString();
  const version: Version = { id: `${at.replace(/[:.]/g, '-')}-${randomBytes(3).toString('hex')}`, scope, at, label, entries };
  if (!entries.length) return version;
  await putJson(`versions/${version.id}.json`, version); // history first, then live data
  const upserts = changes.filter(c => c.value !== null && current.get(changeKey(c)) !== c.value);
  await upsertRows(upserts);
  for (const c of changes) if (c.value === null && current.has(changeKey(c))) await deleteExact(c);
  return version;
}
export async function listVersions(limit = 60) {
  const files = await listObjects(ADMIN_BUCKET, 'versions', '', limit);
  return files.map(f => f.name.replace(/\.json$/, '')).sort().reverse();
}
export const getVersion = (id: string) => /^[\w-]{10,80}$/.test(id) ? getJson<Version>(`versions/${id}.json`) : Promise.resolve(null);

// ---------- media (existing public bucket) ----------
export const mediaUrl = (name: string) => `${API()}/storage/v1/object/public/${MEDIA_BUCKET}/${name}`;
export async function listMedia(search = '', offset = 0) {
  const rows = await listObjects(MEDIA_BUCKET, '', search, 100, offset);
  return rows.filter(r => !r.name.startsWith('_')).map(r => ({ name: r.name, url: mediaUrl(r.name), size: r.metadata?.size ?? 0, type: r.metadata?.mimetype ?? '', created_at: r.created_at ?? '' }));
}
const MAGIC: Record<string, (b: Buffer) => boolean> = {
  'image/jpeg': b => b.subarray(0, 3).toString('hex') === 'ffd8ff',
  'image/png': b => b.subarray(0, 8).toString('hex') === '89504e470d0a1a0a',
  'image/webp': b => b.subarray(0, 4).toString() === 'RIFF' && b.subarray(8, 12).toString() === 'WEBP',
};
export const MAX_IMAGE = 5_242_880;
/** Validate an uploaded image by extension, size and magic bytes. */
export function checkImage(name: unknown, base64: unknown): { ok: true; mime: string; ext: string; bytes: Buffer } | { ok: false; error: string } {
  if (typeof name !== 'string' || typeof base64 !== 'string' || base64.length > 7_100_000) return { ok: false, error: 'Зураг буруу эсвэл 5MB-аас том байна.' };
  const ext = (name.toLowerCase().split('.').pop() || '').replace('jpg', 'jpeg');
  const mime = ext === 'jpeg' ? 'image/jpeg' : ext === 'png' ? 'image/png' : ext === 'webp' ? 'image/webp' : '';
  if (!mime) return { ok: false, error: 'Зөвхөн JPG, PNG, WEBP зураг зөвшөөрнө.' };
  const bytes = Buffer.from(base64, 'base64');
  if (!bytes.length || bytes.length > MAX_IMAGE) return { ok: false, error: '5MB-аас бага зураг оруулна уу.' };
  if (!MAGIC[mime](bytes)) return { ok: false, error: 'Файлын агуулга зургийн форматтай таарахгүй байна.' };
  return { ok: true, mime, ext, bytes };
}
export async function uploadMedia(mime: string, ext: string, bytes: Buffer) {
  const name = `${Date.now()}-${randomBytes(6).toString('hex')}.${ext}`;
  const res = await sb(`/storage/v1/object/${MEDIA_BUCKET}/${name}`, { method: 'POST', headers: { 'Content-Type': mime, 'x-upsert': 'false', 'cache-control': '3600' }, body: new Uint8Array(bytes) });
  if (!res.ok) throw new Error(`Зураг хадгалж чадсангүй (${res.status}): ${await errorText(res)}`);
  return { name, url: mediaUrl(name) };
}
/** Replace an existing file in place (same URL everywhere). The previous bytes are copied to _replaced/ first. */
export async function replaceMedia(name: string, mime: string, bytes: Buffer) {
  if (!/^[\w.-]{3,120}$/.test(name) || name.startsWith('_')) throw new Error('Файлын нэр буруу.');
  const currentExt = (name.split('.').pop() || '').toLowerCase().replace('jpg', 'jpeg');
  if (`image/${currentExt}` !== mime) throw new Error('Солих зураг одоогийн файлтай ижил төрлийн (JPG/PNG/WEBP) байх ёстой.');
  const backup = await sb('/storage/v1/object/copy', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ bucketId: MEDIA_BUCKET, sourceKey: name, destinationKey: `_replaced/${Date.now()}-${name}` }) });
  if (!backup.ok) throw new Error(`Хуучин зургийн нөөц үүсгэж чадсангүй (${backup.status}). Солих үйлдлийг зогсоолоо.`);
  const res = await sb(`/storage/v1/object/${MEDIA_BUCKET}/${name}`, { method: 'PUT', headers: { 'Content-Type': mime, 'x-upsert': 'true', 'cache-control': 'no-cache' }, body: new Uint8Array(bytes) });
  if (!res.ok) throw new Error(`Зураг солиход алдаа (${res.status}): ${await errorText(res)}`);
  return { name, url: mediaUrl(name) };
}

// ---------- media deletion + duplicates ----------
/** Storage file names the dashboard may touch: plain uploads in the bucket root, never `_replaced/` backups. */
export const isMediaName = (name: unknown): name is string => typeof name === 'string' && /^[\w.-]{3,120}$/.test(name) && !name.startsWith('_');

/** Drafts with their changes (for "is this image used?" checks). */
export async function listDraftChanges(): Promise<Draft[]> {
  const files = await listObjects(ADMIN_BUCKET, 'drafts', '', 200);
  const drafts = await Promise.all(files.map(f => getJson<Draft>(`drafts/${f.name}`)));
  return drafts.filter((d): d is Draft => Boolean(d && Array.isArray(d.changes)));
}

/** Every uploaded file in the media bucket root (paged). */
export async function listAllMedia(max = 2000) {
  const out: { name: string; url: string; size: number }[] = [];
  for (let offset = 0; offset < max; offset += 100) {
    const page = await listObjects(MEDIA_BUCKET, '', '', 100, offset);
    for (const r of page) if (isMediaName(r.name)) out.push({ name: r.name, url: mediaUrl(r.name), size: r.metadata?.size ?? 0 });
    if (page.length < 100) break;
  }
  return out;
}

/** Permanently delete files one by one. Returns only the names Storage confirms as removed. */
export async function deleteMedia(names: string[]): Promise<{ deleted: string[]; errors: Record<string, string> }> {
  const deleted: string[] = []; const errors: Record<string, string> = {};
  for (const name of names) {
    try {
      const res = await sb(`/storage/v1/object/${MEDIA_BUCKET}`, { method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ prefixes: [name] }) });
      if (!res.ok) { errors[name] = `Storage ${res.status}: ${await errorText(res)}`; continue; }
      const rows: unknown = await res.json().catch(() => []);
      if (Array.isArray(rows) && rows.some(r => (r as { name?: string }).name === name)) deleted.push(name);
      else errors[name] = 'Storage устгасныг баталгаажуулаагүй (файл олдоогүй байж магадгүй).';
    } catch (e) { errors[name] = e instanceof Error ? e.message : 'Storage алдаа'; }
  }
  return { deleted, errors };
}
