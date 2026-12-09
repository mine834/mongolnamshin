import { NextRequest, NextResponse } from 'next/server';
import { createHmac, createHash, randomBytes, timingSafeEqual } from 'node:crypto';
import { isSafeImage } from '../../../lib/cms-shared';


// CMS data files only. Source code (TSX/CSS) can no longer be edited from the browser.
const FILES = ['data/tours.json', 'data/news.json'] as const;
const COOKIE = 'mn_admin_session';
const MAX_TEXT = 700_000;
const MAX_IMAGE = 3_000_000;

function config() {
  const owner = process.env.MN_GITHUB_OWNER || 'mine834';
  const repo = process.env.MN_GITHUB_REPO || 'mongolnamshin';
  const branch = process.env.MN_GITHUB_BRANCH || 'main';
  const token = process.env.MN_GITHUB_TOKEN || '';
  const password = process.env.MN_ADMIN_PASSWORD || '';
  const secret = process.env.MN_ADMIN_SESSION_SECRET || '';
  return { owner, repo, branch, token, password, secret };
}
function ready(){ const c=config(); return Boolean(c.token && c.password.length >= 16 && c.secret.length >= 32); }
function digest(s: string){return createHash('sha256').update(s).digest();}
function constantEq(a:string,b:string){return timingSafeEqual(digest(a), digest(b));}
function sign(payload:string, secret:string) {return createHmac('sha256', secret).update(payload).digest('hex');}
function makeSession(secret:string){
  const expires = Date.now() + 8 * 60 * 60 * 1000;
  const payload = `${expires}.${randomBytes(16).toString('hex')}`;
  return `${payload}.${sign(payload,secret)}`;
}
function authenticated(req:NextRequest){
  const cookie=req.cookies.get(COOKIE)?.value;
  const { secret }=config();
  if(!cookie||!secret)return false;
  const bits=cookie.split('.');
  if(bits.length!==3)return false;
  const payload=`${bits[0]}.${bits[1]}`;
  if(!/^\d+$/.test(bits[0]) || Number(bits[0])<Date.now())return false;
  return constantEq(bits[2],sign(payload,secret));
}
function safeOrigin(req:NextRequest){
  const origin=req.headers.get('origin');
  if(!origin)return true; // non-browser clients must still have valid cookie
  try {return new URL(origin).host===new URL(req.url).host;}catch{return false;}
}
function failure(message:string,status=400){return NextResponse.json({ok:false,error:message},{status,headers:{'Cache-Control':'no-store'}});}
function success(data:Record<string,unknown>={}) {return NextResponse.json({ok:true,...data},{headers:{'Cache-Control':'no-store'}});}
function githubUrl(path:string){const c=config();return `https://api.github.com/repos/${encodeURIComponent(c.owner)}/${encodeURIComponent(c.repo)}/contents/${path.split('/').map(encodeURIComponent).join('/')}?ref=${encodeURIComponent(c.branch)}`;}
async function readGithub(path:string){
  const c=config();
  const res=await fetch(githubUrl(path),{headers:{Authorization:`Bearer ${c.token}`,Accept:'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28'},cache:'no-store'});
  if(res.status===404)return null;
  if(!res.ok)throw new Error(`GitHub уншихад алдаа: HTTP ${res.status}`);
  const file=await res.json();
  if(file.type!=='file'||typeof file.content!=='string')throw new Error('GitHub файл биш байна.');
  return {content:Buffer.from(file.content.replace(/\s/g,''),'base64').toString('utf8'),sha:file.sha as string};
}
async function writeGithub(path:string,contentBase64:string,sha:string|undefined,message:string){
  const c=config();
  const url=`https://api.github.com/repos/${encodeURIComponent(c.owner)}/${encodeURIComponent(c.repo)}/contents/${path.split('/').map(encodeURIComponent).join('/')}`;
  const res=await fetch(url,{method:'PUT',headers:{Authorization:`Bearer ${c.token}`,Accept:'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28','Content-Type':'application/json'},body:JSON.stringify({message,content:contentBase64,branch:c.branch,...(sha?{sha}:{})}),cache:'no-store'});
  if(res.status===409 || res.status===422)throw new Error('GitHub-ийн файл өөрчлөгдсөн байж магадгүй. Дахин ачаалаад шалгана уу.');
  if(!res.ok){
    let reason='';
    try {const details=await res.json() as {message?:string}; reason=typeof details.message==='string'?details.message.slice(0,240):'';} catch {}
    const hint=res.status===403?' Token-д Contents: Read and write эрх, зөв repository сонголт, хүчинтэй хугацаа, branch protection-ийг шалгана уу.':'';
    throw new Error(`GitHub хадгалахад алдаа: HTTP ${res.status}${reason?' — '+reason:''}.${hint}`);
  }
  const data=await res.json();return {sha:data.content?.sha as string,commit:data.commit?.sha as string};
}
export async function GET(req:NextRequest){
  if(!ready())return failure('Админ тохиргоо дутуу байна. README-ийн 3 нууц тохиргоог Vercel-д нэмнэ үү.',503);
  if(!authenticated(req))return failure('Нэвтэрнэ үү.',401);
  const path=req.nextUrl.searchParams.get('file');
  if(!path)return success({files:FILES,repository:`${config().owner}/${config().repo}`});
  if(!FILES.includes(path as typeof FILES[number]))return failure('Зөвшөөрөгдөөгүй файл.',403);
  try {const file=await readGithub(path);if(!file)return failure('Файл олдсонгүй.',404);return success({file:path,...file});}
  catch(e){return failure(e instanceof Error?e.message:'Алдаа',502);}
}
export async function POST(req:NextRequest){
  if(!safeOrigin(req))return failure('Origin таарахгүй байна.',403);
  if(!ready())return failure('Vercel environment variables тохируулаагүй байна.',503);
  let body:Record<string,unknown>;
  try{body=await req.json();}catch{return failure('JSON буруу байна.');}
  const action=body.action;
  if(action==='login'){
    if(typeof body.password!=='string'||!constantEq(body.password,config().password))return failure('Нууц үг буруу байна.',401);
    const response=success({message:'Нэвтэрлээ.'});
    response.cookies.set(COOKIE,makeSession(config().secret),{httpOnly:true,secure:process.env.NODE_ENV==='production',sameSite:'strict',path:'/',maxAge:8*60*60});
    return response;
  }
  if(action==='logout'){
    const response=success();response.cookies.set(COOKIE,'',{maxAge:0,httpOnly:true,sameSite:'strict',path:'/'});return response;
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
      if(!current || current.sha!==body.sha)return failure('Өөрчлөлт давхардсан байна. Дахин ачаална уу.',409);
      const saved=await writeGithub(path,Buffer.from(body.content,'utf8').toString('base64'),current.sha,`Update ${path} from Mongol Namshin admin`);
      return success({message:'GitHub-д commit хийлээ. Vercel deployment-ийг шалгаарай.',...saved});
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
