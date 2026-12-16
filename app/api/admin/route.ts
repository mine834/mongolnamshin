import { NextRequest, NextResponse } from 'next/server';
import { randomBytes } from 'node:crypto';
import { clearSession, isAdmin, sameOrigin } from '../../../lib/admin-auth';
import { isSafeImage } from '../../../lib/cms-shared';
import { newsExtrasProblem } from '../../../lib/news-shared';


// CMS data files only. Source code (TSX/CSS) can no longer be edited from the browser.
const FILES = ['data/tours.json', 'data/news.json'] as const;
const MAX_TEXT = 700_000;
const MAX_IMAGE = 3_000_000;

// Base URL of the GitHub REST API (overridable only for local testing).
const GITHUB_API=()=>(process.env.MN_GITHUB_API||'https://api.github.com').replace(/\/$/,'');
function config() {
  const owner = process.env.MN_GITHUB_OWNER || 'mine834';
  const repo = process.env.MN_GITHUB_REPO || 'mongolnamshin';
  const branch = process.env.MN_GITHUB_BRANCH || 'main';
  const token = process.env.MN_GITHUB_TOKEN || '';
  const secret = process.env.MN_ADMIN_SESSION_SECRET || '';
  return { owner, repo, branch, token, secret };
}
function ready(){ const c=config(); return Boolean(c.token && c.secret.length >= 32); }
// Session and origin checks are shared with the rest of the dashboard (MN_ADMIN_PASSWORD session).
const authenticated = (req: NextRequest) => isAdmin(req);
const safeOrigin = (req: NextRequest) => sameOrigin(req);
function failure(message:string,status=400){return NextResponse.json({ok:false,error:message},{status,headers:{'Cache-Control':'no-store'}});}
function success(data:Record<string,unknown>={}) {return NextResponse.json({ok:true,...data},{headers:{'Cache-Control':'no-store'}});}
function githubUrl(path:string){const c=config();return `${GITHUB_API()}/repos/${encodeURIComponent(c.owner)}/${encodeURIComponent(c.repo)}/contents/${path.split('/').map(encodeURIComponent).join('/')}?ref=${encodeURIComponent(c.branch)}`;}
const TOKEN_FIX='Засах: GitHub → Settings → Developer settings → Fine-grained tokens дээр mine834/mongolnamshin repository-д “Contents: Read and write” эрхтэй token үүсгээд Vercel → Settings → Environment Variables → MN_GITHUB_TOKEN (Production)-д оруулж, Redeploy хийнэ үү.';
/** Plain, actionable message for a failed GitHub request (never includes the token). */
async function githubError(res:Response,action:'read'|'save'){
  let reason='';
  try{const d=await res.json() as {message?:unknown};reason=typeof d.message==='string'?d.message.slice(0,200):'';}catch{}
  const verb=action==='save'?'хадгалж':'уншиж';
  if(res.status===401)return `Аяллын мэдээллийг ${verb} чадсангүй: MN_GITHUB_TOKEN хүчингүй байна (хугацаа дууссан эсвэл цуцлагдсан). ${TOKEN_FIX}`;
  if(res.status===403&&/not accessible by (personal access )?token|integration/i.test(reason))return `Аяллын мэдээллийг ${verb} чадсангүй: MN_GITHUB_TOKEN-д ${action==='save'?'бичих (Contents: Read and write)':'унших (Contents: Read)'} эрх алга. ${TOKEN_FIX}`;
  if(res.status===403&&/rate limit/i.test(reason))return `Аяллын мэдээллийг ${verb} чадсангүй: GitHub-ийн хүсэлтийн хязгаарт хүрсэн. Хэдэн минутын дараа дахин оролдоно уу.`;
  if((res.status===409||res.status===422)&&/rule|protect/i.test(reason))return `Аяллын мэдээллийг хадгалж чадсангүй: ${config().branch} branch-ийн хамгаалалтын дүрэм шууд хадгалахыг хориглож байна (${reason}). GitHub → Settings → Rules/Branches дээр админы хадгалалтыг зөвшөөрнө үү.`;
  if(res.status===404)return `Аяллын мэдээллийг ${verb} чадсангүй: ${config().owner}/${config().repo} (${config().branch}) олдсонгүй эсвэл token энэ repository-д хандах эрхгүй. MN_GITHUB_OWNER/REPO/BRANCH болон token-ий “Repository access”-ийг шалгана уу.`;
  return `Аяллын мэдээллийг ${verb} чадсангүй: GitHub HTTP ${res.status}${reason?' — '+reason:''}. Түр алдаа байж магадгүй, дахин оролдоно уу.`;
}
async function readGithub(path:string){
  const c=config();
  const res=await fetch(githubUrl(path),{headers:{Authorization:`Bearer ${c.token}`,Accept:'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28'},cache:'no-store'});
  if(res.status===404)return null;
  if(!res.ok)throw new Error(await githubError(res,'read'));
  const file=await res.json();
  if(file.type!=='file'||typeof file.content!=='string')throw new Error('GitHub файл биш байна.');
  return {content:Buffer.from(file.content.replace(/\s/g,''),'base64').toString('utf8'),sha:file.sha as string};
}
async function writeGithub(path:string,contentBase64:string,sha:string|undefined,message:string){
  const c=config();
  const url=`${GITHUB_API()}/repos/${encodeURIComponent(c.owner)}/${encodeURIComponent(c.repo)}/contents/${path.split('/').map(encodeURIComponent).join('/')}`;
  const res=await fetch(url,{method:'PUT',headers:{Authorization:`Bearer ${c.token}`,Accept:'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28','Content-Type':'application/json'},body:JSON.stringify({message,content:contentBase64,branch:c.branch,...(sha?{sha}:{})}),cache:'no-store'});
  if(!res.ok){
    const msg=await githubError(res.clone(),'save');
    // A stale sha means someone else saved in the meantime (same wording the editor recognises).
    if((res.status===409||res.status===422)&&!/хамгаалалтын дүрэм/.test(msg))throw new Error('Таныг засаж байх хооронд энэ мэдээлэл өөр газраас өөрчлөгдсөн байна. Таны өөрчлөлт хадгалагдаагүй: хуулж аваад дахин ачаалж, дахин оруулна уу.');
    throw new Error(msg);
  }
  const data=await res.json();return {sha:data.content?.sha as string,commit:data.commit?.sha as string};
}
export async function GET(req:NextRequest){
  if(!ready())return failure('Админ тохиргоо дутуу байна. README-ийн 3 нууц тохиргоог Vercel-д нэмнэ үү.',503);
  if(!authenticated(req))return failure('Нэвтэрнэ үү.',401);
  const path=req.nextUrl.searchParams.get('file');
  if(!path)return success({files:FILES,repository:`${config().owner}/${config().repo}`});
  if(!FILES.includes(path as typeof FILES[number]))return failure('Зөвшөөрөгдөөгүй файл.',403);
  try {const file=await readGithub(path);if(!file)return failure(`${path} файл ${config().owner}/${config().repo} (${config().branch}) дээр олдсонгүй эсвэл token энэ repository-д хандах эрхгүй. Vercel-ийн MN_GITHUB_OWNER/REPO/BRANCH болон token-ий “Repository access”-ийг шалгана уу.`,404);return success({file:path,...file});}
  catch(e){return failure(e instanceof Error?e.message:'Алдаа',502);}
}
export async function POST(req:NextRequest){
  if(!safeOrigin(req))return failure('Origin таарахгүй байна.',403);
  if(!ready())return failure('Vercel environment variables тохируулаагүй байна.',503);
  let body:Record<string,unknown>;
  try{body=await req.json();}catch{return failure('JSON буруу байна.');}
  const action=body.action;
  // Login now goes through /api/cms-admin/session (supports password reset); the cookie is shared.
  if(action==='login')return failure('Энэ нэвтрэлт хуучирсан. /admin хуудсаар нэвтэрнэ үү.',410);
  if(action==='logout'){
    return clearSession(success());
  }
  if(!authenticated(req))return failure('Нэвтэрнэ үү.',401);
  if(action==='save'){
    const path=body.file;
    if(typeof path!=='string'||!FILES.includes(path as typeof FILES[number]))return failure('Файл зөвшөөрөгдөөгүй.',403);
    if(typeof body.content!=='string'||Buffer.byteLength(body.content,'utf8')>MAX_TEXT)return failure('Файлын хэмжээ хэтэрсэн.');
    if(path==='data/news.json') {
      try {
        const records: unknown = JSON.parse(body.content);
        if (!Array.isArray(records) || records.length > 200 || records.some((r:unknown) => {
          if (!r || typeof r !== 'object') return true;
          const x = r as Record<string,unknown>;
          if (typeof x.id !== 'string' || !/^[\w-]{1,80}$/.test(x.id) || typeof x.published !== 'boolean' || typeof x.category !== 'string' || typeof x.date !== 'string' || typeof x.image !== 'string') return true;
          if (x.image !== '' && !isSafeImage(x.image)) return true;
          if (newsExtrasProblem(x)) return true; // optional company / updated / gallery / pdf / source / tourId
          return ['title','summary','body'].some(k => {const v=x[k] as Record<string,unknown>|undefined;return !v || typeof v !== 'object' || ['mn','en','ko'].some(l=>typeof v[l]!=='string');});
        }))return failure('Мэдээний JSON бүтэц буруу байна.');
      }catch {return failure('Мэдээний JSON буруу байна.');}
    }
    if(path==='data/tours.json') {
      try {
        const parsed: unknown = JSON.parse(body.content);
        if (!Array.isArray(parsed) || parsed.length > 200 || parsed.some(t =>
          !t || typeof t !== 'object' ||
          typeof t.id !== 'number' || !Number.isSafeInteger(t.id) ||
          typeof t.mn !== 'string' || !t.mn.trim() ||
          typeof t.en !== 'string' || typeof t.ko !== 'string' ||
          !['education','travel'].includes(t.cat) ||
          typeof t.date !== 'string' || typeof t.duration !== 'string' ||
          typeof t.route !== 'string' || typeof t.source !== 'string' ||
          (t.image !== undefined && typeof t.image !== 'string') ||
          (t.price !== undefined && typeof t.price !== 'string') ||
          !Array.isArray(t.desc) || t.desc.length !== 3 || t.desc.some((x:unknown) => typeof x !== 'string') ||
          (t.itinerary !== undefined && (!Array.isArray(t.itinerary) || t.itinerary.some((x:unknown) => typeof x !== 'string'))) ||
          (t.tags !== undefined && (!Array.isArray(t.tags) || t.tags.length > 20 || t.tags.some((x:unknown) => typeof x !== 'string' || x.length > 60))) ||
          (t.published !== undefined && typeof t.published !== 'boolean') ||
          (typeof t.image === 'string' && t.image !== '' && !isSafeImage(t.image))
        )) return failure('Аяллын JSON бүтэц буруу байна.');
        if (new Set(parsed.map(t => t.id)).size !== parsed.length) return failure('Аяллын ID давхардсан байна.');
      } catch { return failure('Аяллын JSON буруу байна.'); }
    }
    if(typeof body.sha!=='string'||!/^[a-f0-9]{40}$/.test(body.sha))return failure('Файлын SHA буруу байна.');
    try{
      const current=await readGithub(path);
      if(!current || current.sha!==body.sha)return failure('Таныг засаж байх хооронд энэ мэдээлэл өөр газраас өөрчлөгдсөн байна. Таны өөрчлөлт хадгалагдаагүй: хуулж аваад дахин ачаалж, дахин оруулна уу.',409);
      const saved=await writeGithub(path,Buffer.from(body.content,'utf8').toString('base64'),current.sha,`Update ${path} from Mongol Namshin admin`);
      return success({message:'Хадгаллаа. Сайт 1–2 минутын дараа шинэчлэгдэнэ.',...saved});
    }catch(e){return failure(e instanceof Error?e.message:'Хадгалж чадсангүй.',502);}
  }
  if(action==='upload'){
    if(typeof body.name!=='string'||typeof body.base64!=='string')return failure('Зургийн мэдээлэл дутуу.');
    const ext=body.name.toLowerCase().split('.').pop()||'';
    if(!['jpg','jpeg','png','webp'].includes(ext))return failure('JPG, PNG, WEBP зураг ашиглана уу.');
    if(body.base64.length>MAX_IMAGE*1.4)return failure('Зураг 3MB-аас бага байх ёстой.');
    const bytes=Buffer.from(body.base64,'base64');
    if(bytes.length>MAX_IMAGE)return failure('Зураг 3MB-аас бага байх ёстой.');
    const valid=(ext==='png'&&bytes.subarray(0,8).toString('hex')==='89504e470d0a1a0a')||
      ((ext==='jpeg'||ext==='jpg')&&bytes.subarray(0,3).toString('hex')==='ffd8ff')||
      (ext==='webp'&&bytes.subarray(0,4).toString()==='RIFF'&&bytes.subarray(8,12).toString()==='WEBP');
    if(!valid)return failure('Зураг хүчинтэй биш байна.');
    const slug=body.name.replace(/\.[^.]+$/,'').toLowerCase().replace(/[^a-z0-9_-]/g,'-').replace(/-+/g,'-').slice(0,35)||'image';
    const path=`public/uploads/${slug}-${randomBytes(5).toString('hex')}.${ext}`;
    try{await writeGithub(path,bytes.toString('base64'),undefined,`Upload ${path} from Mongol Namshin admin`);return success({path:`/uploads/${path.split('/').pop()}`,message:'Зураг GitHub-д нэмэгдлээ. Хэрэглэх хуудсандаа зургийн замыг солих шаардлагатай.'});}
    catch(e){return failure(e instanceof Error?e.message:'Зураг хадгалж чадсангүй.',502);}
  }
  return failure('Үйлдэл тодорхойгүй.');
}
