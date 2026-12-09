import { revalidateTag } from 'next/cache';
import type { NextRequest } from 'next/server';
import { fail, guardRead, guardWrite, ok, readJson } from '../../../../lib/admin-auth';
import { discardDraft, getDraft, listRows, publishChanges, saveDraft, supabaseReady } from '../../../../lib/cms-server';
import { changeKey, isCmsRoute, validateChange, type Change } from '../../../../lib/cms-shared';

const validScope = (v: unknown): v is string => typeof v === 'string' && /^[a-z0-9:/_.-]{1,60}$/i.test(v);
const MAX_CHANGES = 600;

function parseChanges(input: unknown): { ok: true; changes: Change[] } | { ok: false; error: string } {
  if (!Array.isArray(input) || input.length > MAX_CHANGES) return { ok: false, error: `Өөрчлөлтийн жагсаалт буруу (дээд тал нь ${MAX_CHANGES}).` };
  const map = new Map<string, Change>();
  for (const item of input) {
    const result = validateChange(item);
    if (!result.ok) return { ok: false, error: `${result.error} (${String((item as { source?: unknown })?.source ?? '').slice(0, 60)})` };
    map.set(changeKey(result.change), result.change); // last edit wins
  }
  return { ok: true, changes: [...map.values()] };
}

export async function GET(req: NextRequest) {
  const denied = guardRead(req); if (denied) return denied;
  if (!supabaseReady()) return fail('Supabase CMS тохируулаагүй байна.', 503);
  const scope = req.nextUrl.searchParams.get('scope');
  const routes = (req.nextUrl.searchParams.get('routes') || '').split(',').filter(Boolean);
  if (!validScope(scope) || routes.some(r => !isCmsRoute(r))) return fail('Хүсэлт буруу байна.');
  try {
    const [rows, draft] = await Promise.all([listRows(routes.length ? routes : undefined), getDraft(scope)]);
    return ok({ rows, draft });
  } catch (e) { return fail(e instanceof Error ? e.message : 'Уншихад алдаа гарлаа.', 502); }
}

export async function POST(req: NextRequest) {
  const denied = guardWrite(req); if (denied) return denied;
  if (!supabaseReady()) return fail('Supabase CMS тохируулаагүй байна.', 503);
  const body = await readJson(req);
  if (!body) return fail('JSON буруу эсвэл хэт том байна.');
  if (!validScope(body.scope)) return fail('Хамрах хүрээ буруу.');
  try {
    if (body.action === 'discard') { await discardDraft(body.scope); return ok({ message: 'Ноорог устгагдлаа.' }); }
    const parsed = parseChanges(body.changes);
    if (!parsed.ok) return fail(parsed.error);
    if (body.action === 'draft') {
      const draft = await saveDraft(body.scope, parsed.changes);
      return ok({ draft, message: `Ноорог хадгалагдлаа (${parsed.changes.length} өөрчлөлт).` });
    }
    if (body.action === 'publish') {
      if (!parsed.changes.length) return fail('Нийтлэх өөрчлөлт алга.');
      const label = typeof body.label === 'string' ? body.label.slice(0, 120) : body.scope;
      const version = await publishChanges(body.scope, parsed.changes, label);
      await discardDraft(body.scope).catch(() => undefined);
      revalidateTag('mn-cms-content', { expire: 0 });
      return ok({ version: { id: version.id, count: version.entries.length }, message: version.entries.length ? `Нийтлэгдлээ: ${version.entries.length} өөрчлөлт.` : 'Өөрчлөлт аль хэдийн нийтлэгдсэн байна.' });
    }
    return fail('Үйлдэл танигдсангүй.');
  } catch (e) { return fail(e instanceof Error ? e.message : 'Алдаа гарлаа.', 502); }
}
