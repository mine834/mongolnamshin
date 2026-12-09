import { revalidateTag } from 'next/cache';
import type { NextRequest } from 'next/server';
import { fail, guardRead, guardWrite, ok, readJson } from '../../../../lib/admin-auth';
import { getVersion, listDrafts, listVersions, publishChanges, supabaseReady } from '../../../../lib/cms-server';
import { validateChange, type Change } from '../../../../lib/cms-shared';

export async function GET(req: NextRequest) {
  const denied = guardRead(req); if (denied) return denied;
  if (!supabaseReady()) return fail('Supabase CMS тохируулаагүй байна.', 503);
  try {
    const id = req.nextUrl.searchParams.get('id');
    if (id) {
      const version = await getVersion(id);
      return version ? ok({ version }) : fail('Хувилбар олдсонгүй.', 404);
    }
    const scope = req.nextUrl.searchParams.get('scope');
    const [ids, drafts] = await Promise.all([listVersions(), listDrafts()]);
    const details = (await Promise.all(ids.slice(0, 60).map(v => getVersion(v)))).filter(v => v && (!scope || v.scope === scope));
    return ok({ drafts, versions: details.slice(0, 40).map(v => ({ id: v!.id, scope: v!.scope, at: v!.at, label: v!.label, count: v!.entries.length })) });
  } catch (e) { return fail(e instanceof Error ? e.message : 'Уншихад алдаа гарлаа.', 502); }
}

export async function POST(req: NextRequest) {
  const denied = guardWrite(req); if (denied) return denied;
  if (!supabaseReady()) return fail('Supabase CMS тохируулаагүй байна.', 503);
  const body = await readJson(req, 10_000);
  if (!body || body.action !== 'restore' || typeof body.id !== 'string') return fail('Хүсэлт буруу байна.');
  try {
    const version = await getVersion(body.id);
    if (!version) return fail('Хувилбар олдсонгүй.', 404);
    const changes: Change[] = [];
    for (const e of version.entries) {
      const result = validateChange({ route: e.route, lang: e.lang, kind: e.kind, source: e.source, value: e.before });
      if (result.ok) changes.push(result.change);
    }
    if (!changes.length) return fail('Сэргээх өөрчлөлт олдсонгүй.');
    const restored = await publishChanges(version.scope, changes, `Сэргээв: ${version.label} (${version.at.slice(0, 16).replace('T', ' ')})`);
    revalidateTag('mn-cms-content', { expire: 0 });
    return ok({ message: `Өмнөх хувилбар сэргээгдлээ (${restored.entries.length} өөрчлөлт).`, version: { id: restored.id } });
  } catch (e) { return fail(e instanceof Error ? e.message : 'Сэргээж чадсангүй.', 502); }
}
