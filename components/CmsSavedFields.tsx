"use client";
import {useEffect, useMemo, useState} from "react";

type Language = "mn" | "en" | "ko";
type CmsRow = {kind:string;source:string;value:string;updated_at?:string};
const HIDDEN="__MN_CMS_HIDDEN_V1__";
const RICH="__MN_RICH_HTML_V1__:";
const ROUTES=["/", "/about", "/contact", "/tours", "/services", "/history"];
const norm=(s:string)=>s.replace(/\s+/g," ").trim();
const allowedSources=[
  "shared.contact.address",
  "Улаанбаатар, Монгол",
  "Ulaanbaatar, Mongolia",
  "몽골 울란바토르",
  "Улаанбаатар, Монгол (нарийвчилсан хаяг баталгаажаагүй)",
  "Ulaanbaatar, Mongolia (exact address pending confirmation)",
  "몽골 울란바토르 (상세 주소 확인 필요)",
];
let cache=new Map<string,Promise<CmsRow[]>>();
async function loadAll(lang:Language):Promise<CmsRow[]>{
  if(!cache.has(lang)){
    const result=Promise.allSettled(ROUTES.map(async route=>{
      const res=await fetch(`/api/cms?${new URLSearchParams({route,lang})}`,{cache:"no-store"});
      if(!res.ok)throw new Error(`CMS ${res.status}`);
      const data=await res.json();
      if(!data.ok||!Array.isArray(data.records))throw new Error("CMS error");
      return data.records as CmsRow[];
    })).then(results=>results.flatMap(r=>r.status==="fulfilled"?r.value:[]));
    cache.set(lang,result);
  }
  return cache.get(lang)!;
}
function newest(rows:CmsRow[],kind:string,sources:string[]):CmsRow|undefined{
  const wanted=new Set(sources.map(norm));
  return rows.filter(r=>r.kind===kind&&wanted.has(norm(r.source)))
    .sort((a,b)=>Date.parse(b.updated_at||"")-Date.parse(a.updated_at||""))[0];
}
function useSaved(kind:string,lang:Language,sources:string[],fallback:string){
  const [value,setValue]=useState<string|null>(null);
  const key=sources.join("\u0001");
  useEffect(()=>{
    let active=true;
    // Present the source fallback until an exact keyed/legacy record resolves.
    setValue(null);
    void loadAll(lang).then(rows=>{
      if(!active)return;
      const record=newest(rows,kind,sources);
      setValue(record?record.value:fallback);
    }).catch(()=>{if(active)setValue(fallback);});
    return()=>{active=false;};
  },[kind,lang,key,fallback]);
  return value;
}
function content(value:string){
  // Render only actual line breaks; never inject saved HTML into the document.
  const plain=value.startsWith(RICH)?value.slice(RICH.length):value;
  const chunks=plain.replace(/<br\s*\/?\s*>/gi,"\n").replace(/<\/?(?:p|div)>/gi,"\n");
  return chunks.replace(/<[^>]*>/g,"");
}
export function CmsSavedAddress({lang,fallback}:{lang:Language;fallback:string}){
  const sources=useMemo(()=>allowedSources,[]);
  const value=useSaved("text",lang,sources,fallback);
  if(value===null)return <span data-cms-ignore="1"/>;
  if(value===HIDDEN)return null;
  return <span data-cms-ignore="1" style={{whiteSpace:"pre-line"}}>{content(value)}</span>;
}
export function CmsSavedAboutText({lang,source}:{lang:Language;source:string}){
  const sources=useMemo(()=>[source],[source]);
  const value=useSaved("text",lang,sources,"");
  if(!value||value===HIDDEN)return null;
  return <span data-cms-ignore="1" style={{whiteSpace:"pre-line"}}>{content(value)}</span>;
}
export function CmsDirectorPortrait({lang}:{lang:Language}){
  const sources=useMemo(()=>["/director.jpg"],[]);
  const value=useSaved("image",lang,sources,"/director.jpg");
  if(value===null)return <div className="mn-director-photo-frame" data-cms-ignore="1"/>;
  if(value===HIDDEN)return null;
  const valid=value==="/director.jpg"||(/^https:\/\//.test(value)&&!value.includes(" "));
  const src=valid?value:"/director.jpg";
  return <div className="mn-director-photo-frame" data-cms-ignore="1">
    {/* Existing original has printed text on its far-left edge; a modest visual crop. */}
    <img className="nm-about-portrait mn-director-photo" src={src} alt="Компанийн танилцуулгад ирүүлсэн захирлын зураг" />
  </div>;
}
