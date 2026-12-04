"use client";
import { useEffect, useState } from "react";
import bundledTours from "../data/tours.json";

type TourRow = { id:number; mn:string; itinerary?:string[] };
type CmsRecord = {kind:string;source:string;value:string};
const PREFIX="__MN_TOUR_ITINERARY_V1__:";
const fallbackTours:TourRow[]=(Array.isArray(bundledTours)?bundledTours:[])
  .filter(t=>typeof t?.id === "number" && typeof t?.mn === "string") as TourRow[];

export default function MnItineraryEditor({authenticated,onSaved}:{authenticated:boolean;onSaved:()=>void}) {
  const [tours,setTours]=useState<TourRow[]>(fallbackTours);
  const [saved,setSaved]=useState<Record<number,string[]>>({});
  const [tourId,setTourId]=useState<number|null>(fallbackTours[0]?.id??null);
  const [days,setDays]=useState("");
  const [busy,setBusy]=useState(false);
  const [loading,setLoading]=useState(true);
  const [open,setOpen]=useState(true);
  const [message,setMessage]=useState("Аяллаа сонгож өдрийн хөтөлбөрөө оруулна.");

  useEffect(()=>{
    let cancelled=false;
    const load=async()=>{
      // The published JSON is bundled with the site: no GitHub token needed
      // just to display the list of tours in the admin.
      const [tourResult,cmsResult]=await Promise.allSettled([
        fetch("/api/tours",{cache:"no-store"}).then(async r=>{if(!r.ok)throw new Error(`HTTP ${r.status}`);return r.json()}),
        fetch("/api/cms?route=%2Ftours&lang=mn",{cache:"no-store"}).then(async r=>{if(!r.ok)throw new Error(`HTTP ${r.status}`);return r.json()})
      ]);
      if(cancelled)return;
      const apiTours=tourResult.status==="fulfilled" && tourResult.value?.ok && Array.isArray(tourResult.value.tours)
        ? (tourResult.value.tours as TourRow[]).filter(t=>typeof t?.id==="number" && typeof t?.mn==="string") : [];
      const list=apiTours.length?apiTours:fallbackTours;
      const rows:CmsRecord[]=cmsResult.status==="fulfilled" && cmsResult.value?.ok && Array.isArray(cmsResult.value.records)
        ? cmsResult.value.records : [];
      const data:Record<number,string[]>={};
      for(const row of rows){
        if(row.kind!=="text"||!row.source.startsWith(PREFIX))continue;
        const id=Number(row.source.slice(PREFIX.length));
        if(!Number.isSafeInteger(id))continue;
        try{const parsed:unknown=JSON.parse(row.value);if(Array.isArray(parsed)&&parsed.every(v=>typeof v==="string"))data[id]=parsed as string[];}catch{}
      }
      setTours(list);setSaved(data);
      setTourId(current=>current!==null && list.some(v=>v.id===current)?current:(list[0]?.id??null));
      setLoading(false);
      if(!list.length){setMessage("Аяллын мэдээлэл олдсонгүй. data/tours.json файлыг шалга.");return;}
      if(tourResult.status==="rejected"||!apiTours.length){
        setMessage("Аяллуудыг сайтын data/tours.json-оос ачааллаа. API түр ажиллахгүй ч засах боломжтой.");
      }else if(cmsResult.status==="rejected"||!cmsResult.value?.ok){
        setMessage("Аялал ачааллаа. Харин өмнө хадгалсан өдрүүдийг уншиж чадсангүй. Хадгалахаас өмнө CMS холболтоо шалга.");
      }else setMessage("Аяллаа сонгоод өдрүүдээ оруулна.");
    };
    void load();return()=>{cancelled=true;};
  },[]);

  useEffect(()=>{
    if(tourId===null)return;
    const t=tours.find(t=>t.id===tourId);
    setDays((saved[tourId]??t?.itinerary??[]).join("\n"));
  },[tourId,tours,saved]);

  async function save(){
    if(!authenticated||tourId===null||busy)return;
    const entries=days.split(/\r?\n/).map(v=>v.trim()).filter(Boolean);
    if(entries.length>40){setMessage("Хамгийн ихдээ 40 мөр оруулна.");return;}
    const value=JSON.stringify(entries);
    if(value.length>29000){setMessage("Хөтөлбөрийн текст хэт урт байна.");return;}
    setBusy(true);
    try{
      const r=await fetch("/api/cms",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({action:"save",route:"/tours",lang:"mn",kind:"text",source:`${PREFIX}${tourId}`,value})});
      const body=await r.json();
      if(!r.ok||!body.ok)throw Error(body.error||`HTTP ${r.status}: хадгалж чадсангүй.`);
      setSaved(old=>({...old,[tourId]:entries}));
      setMessage("✓ Өдрийн хөтөлбөр хадгалагдлаа.");
      onSaved();
    }catch(e){setMessage(e instanceof Error?e.message:"Алдаа гарлаа.");}
    finally{setBusy(false);}
  }

  return <section className="mn-itinerary-editor" aria-label="Аяллын өдрийн хөтөлбөр">
    <button type="button" className="mn-itinerary-heading" onClick={()=>setOpen(v=>!v)} aria-expanded={open}>
      <span><strong>Өдрийн хөтөлбөр</strong><small>Аялал сонгох · Өдөр засах</small></span>
      <span aria-hidden="true">{open?"⌃":"⌄"}</span>
    </button>
    {open&&<div className="mn-itinerary-fields">
      <label htmlFor="mn-itinerary-tour">Аялал</label>
      <select id="mn-itinerary-tour" value={tourId??""} onChange={e=>setTourId(Number(e.target.value))} disabled={loading||!tours.length}>
        {tourId===null&&<option value="">Аялал олдсонгүй</option>}
        {tours.map(t=><option key={t.id} value={t.id}>{t.mn}</option>)}
      </select>
      <label htmlFor="mn-itinerary-days">Өдөр бүр нэг мөр</label>
      <textarea id="mn-itinerary-days" rows={6} value={days} onChange={e=>setDays(e.target.value)} placeholder={"1 дэх өдөр — ...\n2 дахь өдөр — ...\n3 дахь өдөр — ..."} disabled={!authenticated||tourId===null}/>
      <button className="mn-itinerary-save" type="button" onClick={()=>void save()} disabled={!authenticated||tourId===null||busy}>{busy?"Хадгалж байна…":"Өдрийн хөтөлбөр хадгалах"}</button>
      <small role="status" aria-live="polite">{message}</small>
    </div>}
  </section>;
}
