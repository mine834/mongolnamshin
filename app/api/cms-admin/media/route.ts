import type { NextRequest } from 'next/server';
import { fail, guardRead, guardWrite, ok, readJson } from '../../../../lib/admin-auth';
import { checkImage, deleteMedia, isMediaName, listMedia, replaceMedia, supabaseReady, uploadMedia } from '../../../../lib/cms-server';
import { findDuplicates, findUsage } from '../../../../lib/media-usage';

export const maxDuration = 60;
const MAX_DELETE = 50;

export async function GET(req: NextRequest) {
  const denied = guardRead(req); if (denied) return denied;
  if (!supabaseReady()) return fail('Supabase Storage тохируулаагүй байна.', 503);
  const q = (req.nextUrl.searchParams.get('q') || '').slice(0, 80).replace(/[^\w.-]/g, '');
  const offset = Math.max(0, Math.min(5000, Number(req.nextUrl.searchParams.get('offset')) || 0));
  try { return ok({ files: await listMedia(q, offset) }); }
  catch (e) { return fail(e instanceof Error ? e.message : 'Зургийн сан уншиж чадсангүй.', 502); }
}

function names(input: unknown): string[] | null {
  if (!Array.isArray(input) || !input.length || input.length > MAX_DELETE) return null;
  const list = [...new Set(input)];
  return list.every(isMediaName) ? list : null;
}

export async function POST(req: NextRequest) {
  const denied = guardWrite(req); if (denied) return denied;
  if (!supabaseReady()) return fail('Supabase Storage тохируулаагүй байна.', 503);
  const body = await readJson(req, 7_500_000);
  if (!body) return fail('Файл хэт том эсвэл хүсэлт буруу байна.');
  const origin = req.nextUrl.origin;
  try {
    // Read-only checks.
    if (body.action === 'usage') {
      const list = names(body.names); if (!list) return fail(`1–${MAX_DELETE} файлын нэр буруу байна.`);
      return ok(await findUsage(list, origin));
    }
    if (body.action === 'duplicates') return ok(await findDuplicates());

    // Permanent deletion: re-check usage on the server, delete only files that are unused,
    // and report a file as deleted only when Storage confirms it.
    if (body.action === 'delete') {
      const list = names(body.names); if (!list) return fail(`1–${MAX_DELETE} файлын нэр буруу байна.`);
      if (body.confirm !== true) return fail('Устгахыг баталгаажуулаагүй байна.');
      const report = await findUsage(list, origin);
      if (!report.complete) return fail(`Ашиглалтыг бүрэн шалгаж чадаагүй тул юу ч устгасангүй. ${report.errors.join(' ')}`, 409);
      const blocked = Object.fromEntries(Object.entries(report.usage).filter(([, where]) => where.length));
      const allowed = list.filter(n => !blocked[n]);
      const { deleted, errors } = await deleteMedia(allowed);
      const failed = allowed.filter(n => !deleted.includes(n));
      const parts = [deleted.length ? `${deleted.length} зураг устгагдлаа.` : '', Object.keys(blocked).length ? `${Object.keys(blocked).length} зураг ашиглагдаж байгаа тул устгасангүй.` : '', failed.length ? `${failed.length} зургийг Storage устгасныг баталгаажуулаагүй.` : ''];
      return ok({ deleted, blocked, failed, errors, warnings: report.warnings, message: parts.filter(Boolean).join(' ') || 'Өөрчлөлт алга.' });
    }

    // Upload / replace (unchanged behaviour).
    const image = checkImage(body.name, body.base64);
    if (!image.ok) return fail(image.error);
    if (body.action === 'upload') return ok({ ...(await uploadMedia(image.mime, image.ext, image.bytes)), message: 'Зураг байршууллаа.' });
    if (body.action === 'replace') {
      if (typeof body.target !== 'string') return fail('Солих файл сонгоогүй байна.');
      return ok({ ...(await replaceMedia(body.target, image.mime, image.bytes)), message: 'Зураг солигдлоо. Хуучин хувилбарыг _replaced/ хавтсанд хадгалсан.' });
    }
    return fail('Үйлдэл танигдсангүй.');
  } catch (e) { return fail(e instanceof Error ? e.message : 'Зургийн сангийн үйлдэл амжилтгүй.', 502); }
}
