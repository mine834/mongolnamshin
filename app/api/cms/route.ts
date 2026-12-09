import { NextRequest, NextResponse } from 'next/server';

const NO_CACHE = { 'Cache-Control': 'no-store' };
const API = (process.env.MN_SUPABASE_URL || '').replace(/\/$/, '');
const KEY = process.env.MN_SUPABASE_SERVICE_ROLE_KEY || '';
const ready = () => /^https:\/\/.+\.supabase\.co$/.test(API) && KEY.length > 30;
const reply = (data: Record<string,unknown>,status=200) => NextResponse.json(data,{status,headers:NO_CACHE});
function headers(extra:Record<string,string>={}) {return {apikey:KEY,Authorization:`Bearer ${KEY}`, ...extra};}
function validRoute(p:unknown):p is string {return typeof p==='string' && /^\/(?:|tours|about|services|history|contact)$/.test(p);}
function validLang(l:unknown):l is string {return l==='mn'||l==='en'||l==='ko';}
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
// Writes moved to /api/cms-admin/* (validated, drafted, versioned). This legacy endpoint is read-only.
export async function POST() {
  return reply({ok:false,error:'Энэ API хуучирсан. /admin удирдлагыг ашиглана уу.'},410);
}
