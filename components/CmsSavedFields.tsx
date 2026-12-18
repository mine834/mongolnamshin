'use client';
import {useMemo} from 'react';
import type React from 'react';
import {IMAGE_POS,IMAGE_POS_CLASS,imagePosVars,readImagePos} from '../lib/cms-shared';
import {useMnCmsSnapshot} from './MnCmsSnapshot';
import type {PublicCmsRecord} from '../app/cms-initial';

type Language = 'mn' | 'en' | 'ko';
const HIDDEN='__MN_CMS_HIDDEN_V1__';
const RICH='__MN_RICH_HTML_V1__:';
const norm=(s:string)=>s.replace(/\s+/g,' ').trim();
const allowedSources=[
  'shared.contact.address','Улаанбаатар, Монгол','Ulaanbaatar, Mongolia',
  '몽골 울란바토르','Улаанбаатар, Монгол (нарийвчилсан хаяг баталгаажаагүй)',
  'Ulaanbaatar, Mongolia (exact address pending confirmation)',
  '몽골 울란바토르 (상세 주소 확인 필요)',
];
function newest(rows:PublicCmsRecord[],kind:string,sources:string[]):PublicCmsRecord|undefined{
  const wanted=new Set(sources.map(norm));
  const matched = rows.filter(r=>r.kind===kind && wanted.has(norm(r.source)));
  // The explicit shared address is authoritative. Older, page-specific
  // address edits must not override it merely because their timestamp is newer.
  const shared = kind === 'text' && sources.includes('shared.contact.address')
    ? matched.filter(r=>norm(r.source)==='shared.contact.address') : [];
  return (shared.length ? shared : matched)
    .sort((a,b)=>(b.updated_at||'').localeCompare(a.updated_at||''))[0];
}
function useSaved(kind:string,lang:Language,sources:string[],fallback:string){
  const snapshot=useMnCmsSnapshot();
  return useMemo(()=>{
    const all=snapshot[lang] || [];
    const rec=newest(all,kind,sources);
    return rec ? rec.value : fallback;
  },[snapshot,kind,lang,sources.join('\u0001'),fallback]);
}
function content(value:string){
  const plain=value.startsWith(RICH)?value.slice(RICH.length):value;
  const chunks=plain.replace(/<br\s*\/?\s*>/gi,'\n').replace(/<\/?(?:p|div)>/gi,'\n');
  return chunks.replace(/<[^>]*>/g,'');
}
export function CmsSavedAddress({lang,fallback}:{lang:Language;fallback:string}){
  const sources=useMemo(()=>allowedSources,[]);
  const value=useSaved('text',lang,sources,fallback);
  if(value===HIDDEN)return null;
  return <span data-cms-ignore="1" style={{whiteSpace:'pre-line'}}>{content(value)}</span>;
}
export function CmsSavedAboutText({lang,source}:{lang:Language;source:string}){
  const sources=useMemo(()=>[source],[source]);
  const value=useSaved('text',lang,sources,'');
  if(!value||value===HIDDEN)return null;
  return <span data-cms-ignore="1" style={{whiteSpace:'pre-line'}}>{content(value)}</span>;
}
export function CmsDirectorPortrait({lang}:{lang:Language}){
  const sources=useMemo(()=>['/director.jpg'],[]);
  const posSources=useMemo(()=>[IMAGE_POS+'/director.jpg'],[]);
  const value=useSaved('image',lang,sources,'/director.jpg');
  // Framing chosen in Admin → Хуудсууд (position, zoom, fit); none saved = the frame's own CSS.
  const pos=readImagePos(useSaved('format',lang,posSources,''));
  if(value===HIDDEN)return null;
  const valid=value==='/director.jpg'||(/^https:\/\//.test(value)&&!value.includes(' '));
  const src=valid?value:'/director.jpg';
  return <div className="mn-director-photo-frame" data-cms-ignore="1">
    <img className={`nm-about-portrait mn-director-photo${pos?` ${IMAGE_POS_CLASS}`:''}`} style={pos?imagePosVars(pos) as React.CSSProperties:undefined} data-mn-cms-image="/director.jpg" src={src} loading="eager" fetchPriority="high" decoding="sync" alt="Компанийн танилцуулгад ирүүлсэн захирлын зураг" />
  </div>;
}
