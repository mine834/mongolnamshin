import { NextResponse } from 'next/server';
import initial from '../../../data/news.json';
export async function GET(){
  const owner=process.env.MN_GITHUB_OWNER||'mine834';
  const repo=process.env.MN_GITHUB_REPO||'mongolnamshin';
  const branch=process.env.MN_GITHUB_BRANCH||'main';
  const token=process.env.MN_GITHUB_TOKEN;
  try{
    if(!token)return NextResponse.json({ok:true,news:initial},{headers:{'Cache-Control':'no-store'}});
    const url=`https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/contents/data/news.json?ref=${encodeURIComponent(branch)}`;
    const res=await fetch(url,{headers:{Authorization:`Bearer ${token}`,Accept:'application/vnd.github+json'},cache:'no-store'});
    if(!res.ok)return NextResponse.json({ok:true,news:initial},{headers:{'Cache-Control':'no-store'}});
    const file=await res.json();
    const parsed:unknown=JSON.parse(Buffer.from(String(file.content||'').replace(/\s/g,''),'base64').toString('utf8'));
    if(!Array.isArray(parsed))throw new Error('Invalid news data');
    return NextResponse.json({ok:true,news:parsed},{headers:{'Cache-Control':'no-store'}});
  }catch{return NextResponse.json({ok:true,news:initial},{headers:{'Cache-Control':'no-store'}});}
}
