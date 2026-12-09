import type { NextRequest } from 'next/server';
import { fail, guardRead, guardWrite, ok, readJson } from '../../../../lib/admin-auth';
import { checkImage, listMedia, replaceMedia, supabaseReady, uploadMedia } from '../../../../lib/cms-server';

export async function GET(req: NextRequest) {
  const denied = guardRead(req); if (denied) return denied;
  if (!supabaseReady()) return fail('Supabase Storage тохируулаагүй байна.', 503);
  const q = (req.nextUrl.searchParams.get('q') || '').slice(0, 80).replace(/[^\w.-]/g, '');
  const offset = Math.max(0, Math.min(5000, Number(req.nextUrl.searchParams.get('offset')) || 0));
  try { return ok({ files: await listMedia(q, offset) }); }
  catch (e) { return fail(e instanceof Error ? e.message : 'Зургийн сан уншиж чадсангүй.', 502); }
}

export async function POST(req: NextRequest) {
  const denied = guardWrite(req); if (denied) return denied;
  if (!supabaseReady()) return fail('Supabase Storage тохируулаагүй байна.', 503);
  const body = await readJson(req, 7_500_000);
  if (!body) return fail('Файл хэт том эсвэл хүсэлт буруу байна.');
  const image = checkImage(body.name, body.base64);
  if (!image.ok) return fail(image.error);
  try {
    if (body.action === 'upload') return ok({ ...(await uploadMedia(image.mime, image.ext, image.bytes)), message: 'Зураг байршууллаа.' });
    if (body.action === 'replace') {
      if (typeof body.target !== 'string') return fail('Солих файл сонгоогүй байна.');
      return ok({ ...(await replaceMedia(body.target, image.mime, image.bytes)), message: 'Зураг солигдлоо. Хуучин хувилбарыг _replaced/ хавтсанд хадгалсан.' });
    }
    return fail('Үйлдэл танигдсангүй.');
  } catch (e) { return fail(e instanceof Error ? e.message : 'Зураг хадгалж чадсангүй.', 502); }
}
