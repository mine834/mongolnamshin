import { revalidateTag } from 'next/cache';
import { NextRequest, NextResponse } from 'next/server';
import { createHash, createHmac, randomBytes, timingSafeEqual } from 'node:crypto';

const COOKIE = 'mn_admin_session';
const NO_CACHE = { 'Cache-Control': 'no-store' };
const API = (process.env.MN_SUPABASE_URL || '').replace(/\/$/, '');
const KEY = process.env.MN_SUPABASE_SERVICE_ROLE_KEY || '';
const SECRET = process.env.MN_ADMIN_SESSION_SECRET || '';
const PASSWORD = process.env.MN_ADMIN_PASSWORD || '';
const HIDDEN = '__MN_CMS_HIDDEN_V1__';
const ready = () => /^https:\/\/.+\.supabase\.co$/.test(API) && KEY.length > 30;
const reply = (data: Record<string,unknown>,status=200) => NextResponse.json(data,{status,headers:NO_CACHE});
const safeEq = (a:string,b:string) => timingSafeEqual(createHash('sha256').update(a).digest(), createHash('sha256').update(b).digest());
function authorized(req:NextRequest) {
  const parts=(req.cookies.get(COOKIE)?.value || '').split('.');
  if(parts.length!==3 || !SECRET || !/^\d+$/.test(parts[0]) || Number(parts[0])<Date.now()) return false;
  const payload=`${parts[0]}.${parts[1]}`;
  return safeEq(parts[2],createHmac('sha256',SECRET).update(payload).digest('hex'));
}
function sameOrigin(req:NextRequest) {
  const origin=req.headers.get('origin');
  if(!origin)return true;
  try{return new URL(origin).host===new URL(req.url).host;}catch{return false;}
}
function headers(extra:Record<string,string>={}) {return {apikey:KEY,Authorization:`Bearer ${KEY}`, ...extra};}
function validRoute(p:unknown):p is string {return typeof p==='string' && /^\/(?:|tours|about|services|history|contact)$/.test(p);}
function validLang(l:unknown):l is string {return l==='mn'||l==='en'||l==='ko';}
function normalized(kind:unknown,source:unknown,value:unknown){
  return (kind==='text'||kind==='image'||kind==='format') && typeof source==='string' && typeof value==='string' && source.length>0 && source.length<=5000 && value.length<=30000 && (kind!=='format'||(source.startsWith('__MN_STYLE_V2__:')&&source.length<5100&&value.length<=400)) && (kind!=='image'||value===HIDDEN||/^(https:\/\/|\/uploads\/|https:\/\/[^ ]+\.supabase\.co\/storage\/v1\/object\/public\/)/.test(value));
}
export async function GET(req:NextRequest) {
  if(!ready())return reply({ok:false,error:'Supabase CMS тохируулаагүй байна.'},503);
  const route=req.nextUrl.searchParams.get('route'), lang=req.nextUrl.searchParams.get('lang');
  // A single read per language replaces six browser round-trips.
  const allRoutes=route==='all';
  if((!validRoute(route)&&!allRoutes)||!validLang(lang)) return reply({ok:false,error:'Route/хэл буруу байна.'},400);
  const qs=new URLSearchParams({select:allRoutes?'kind,source,value,updated_at,route':'kind,source,value,updated_at',lang:`eq.${lang}`,limit:'1000'});
  if(!allRoutes)qs.set('route',`eq.${route}`);
  try{
    const r=await fetch(`${API}/rest/v1/mn_content_overrides?${qs}`,{headers:headers(),cache:'no-store'});
    if(!r.ok) return reply({ok:false,error:`Supabase хүсэлт амжилтгүй (${r.status}). SQL schema-г шалга.`},502);
    const records=await r.json();return reply({ok:true,records});
  }catch{return reply({ok:false,error:'Supabase сүлжээний алдаа.'},502);}
}
export async function POST(req:NextRequest) {
  if(!sameOrigin(req)) return reply({ok:false,error:'Origin таарахгүй байна.'},403);
  let b:Record<string,unknown>;
  try{b=await req.json();}catch{return reply({ok:false,error:'JSON буруу байна.'},400);}
  if(b.action==='login'){
    if(PASSWORD.length<16||SECRET.length<32)return reply({ok:false,error:'Админы нууц тохиргоо дутуу.'},503);
    if(typeof b.password!=='string'||!safeEq(b.password,PASSWORD))return reply({ok:false,error:'Нууц үг буруу байна.'},401);
    const payload=`${Date.now()+8*3600*1000}.${randomBytes(16).toString('hex')}`;
    const sig=createHmac('sha256',SECRET).update(payload).digest('hex');
    const res=reply({ok:true});res.cookies.set(COOKIE,`${payload}.${sig}`,{httpOnly:true,secure:process.env.NODE_ENV==='production',sameSite:'strict',path:'/',maxAge:8*3600});return res;
  }
  if(!authorized(req))return reply({ok:false,error:'Админд нэвтэрнэ үү.'},401);
  if(!ready())return reply({ok:false,error:'MN_SUPABASE_URL / MN_SUPABASE_SERVICE_ROLE_KEY тохируулаагүй.'},503);
  if(b.action==='save'){
    if(!validRoute(b.route)||!validLang(b.lang)||!normalized(b.kind,b.source,b.value))return reply({ok:false,error:'Талбарын бүтэц буруу байна.'},400);
    const record={route:b.route,lang:b.lang,kind:b.kind,source:b.source,value:b.value,updated_at:new Date().toISOString()};
    const r=await fetch(`${API}/rest/v1/mn_content_overrides?on_conflict=route%2Clang%2Ckind%2Csource`,{method:'POST',headers:headers({'Content-Type':'application/json',Prefer:'resolution=merge-duplicates,return=representation'}),body:JSON.stringify(record),cache:'no-store'});
    if(!r.ok)return reply({ok:false,error:`Supabase хадгалалт ${r.status}: ${(await r.text()).slice(0,250)}`},502);
    revalidateTag('mn-cms-content', { expire: 0 });
    return reply({ok:true,message:'Мэдээллийн санд хадгаллаа. Сайт шинэчлэхэд харагдана.'});
  }
  if(b.action==='restore'){
    if(!validRoute(b.route)||!validLang(b.lang)||
       (b.kind!=='text'&&b.kind!=='image')||
       typeof b.source!=='string'||!b.source||b.source.length>5000)
      return reply({ok:false,error:'Сэргээх хүсэлт буруу байна.'},400);
    const qs=new URLSearchParams({route:`eq.${b.route}`,lang:`eq.${b.lang}`,kind:`eq.${b.kind}`,source:`eq.${b.source}`,value:`eq.${HIDDEN}`});
    const r=await fetch(`${API}/rest/v1/mn_content_overrides?${qs}`,{
      method:'DELETE',headers:headers({Prefer:'return=representation'}),cache:'no-store'
    });
    if(!r.ok)return reply({ok:false,error:`Сэргээж чадсангүй (${r.status}): ${(await r.text()).slice(0,150)}`},502);
    const rows=await r.json();
    if(!Array.isArray(rows)||rows.length!==1)return reply({ok:false,error:'Нуусан мэдээлэл олдсонгүй, эсвэл давхардсан байна.'},409);
    revalidateTag('mn-cms-content', { expire: 0 });
    return reply({ok:true});
  }
  if(b.action==='upload'){
    if(typeof b.base64!=='string'||typeof b.name!=='string'||b.base64.length>7_000_000)return reply({ok:false,error:'Зураг буруу эсвэл 5MB-аас том байна.'},400);
    const ext=b.name.toLowerCase().split('.').pop();
    const mime=ext==='jpg'||ext==='jpeg'?'image/jpeg':ext==='png'?'image/png':ext==='webp'?'image/webp':'';
    if(!mime)return reply({ok:false,error:'JPG, PNG, WEBP зөвшөөрнө.'},400);
    const file=Buffer.from(b.base64,'base64');
    if(file.length>5_242_880)return reply({ok:false,error:'5MB-аас том зураг байна.'},400);
    const magic=(mime==='image/jpeg'&&file.subarray(0,3).toString('hex')==='ffd8ff')||(mime==='image/png'&&file.subarray(0,8).toString('hex')==='89504e470d0a1a0a')||(mime==='image/webp'&&file.subarray(0,4).toString()==='RIFF'&&file.subarray(8,12).toString()==='WEBP');
    if(!magic)return reply({ok:false,error:'Зургийн формат буруу байна.'},400);
    const name=`${Date.now()}-${randomBytes(6).toString('hex')}.${ext==='jpg'?'jpeg':ext}`;
    const r=await fetch(`${API}/storage/v1/object/mn-cms-media/${name}`,{method:'POST',headers:headers({'Content-Type':mime,'x-upsert':'false'}),body:new Uint8Array(file)});
    if(!r.ok)return reply({ok:false,error:`Зураг хадгалж чадсангүй (${r.status}). Bucket-ийг шалга.`},502);
    return reply({ok:true,url:`${API}/storage/v1/object/public/mn-cms-media/${name}`});
  }
  return reply({ok:false,error:'Үйлдэл танигдсангүй.'},400);
}
