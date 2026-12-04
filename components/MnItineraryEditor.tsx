"use client";
import { useEffect, useState } from "react";

type TourRow = { id:number; mn:string; itinerary?:string[] };
type CmsRecord = {kind:string;source:string;value:string};
const PREFIX="__MN_TOUR_ITINERARY_V1__:";

export default function MnItineraryEditor({authenticated,onSaved}:{authenticated:boolean;onSaved:()=>void}) {
  const [tours,setTours]=useState<TourRow[]>([]);
  const [saved,setSaved]=useState<Record<number,string[]>>({});
  const [tourId,setTourId]=useState<number|null>(null);
  const [days,setDays]=useState("");
  const [busy,setBusy]=useState(false);
  const [message,setMessage]=useState("Аяллаа сонгож өдрийн хөтөлбөрөө оруулна.");

  useEffect(()=>{
    let cancelled=false;
    const load=async()=>{
      const [tourResult,cmsResult]=await Promise.allSettled([
        fetch("/api/tours",{cache:"no-store"}).then(r=>r.json()),
        fetch("/api/cms?route=%2Ftours&lang=mn",{cache:"no-store"}).then(r=>r.json())
      ]);
      if(cancelled)return;
      const t=tourResult.status==="fulfilled" && tourResult.value?.ok && Array.isArray(tourResult.value.tours)
        ? (tourResult.value.tours as TourRow[]).filter(t=>typeof t.id==="number") : [];
      const rows: CmsRecord[]=cmsResult.status==="fulfilled" && cmsResult.value?.ok && Array.isArray(cmsResult.value.records)
        ? cmsResult.value.records : [];
      const data:Record<number,string[]>={};
      for(const row of rows){
        if(row.kind!=="text"||!row.source.startsWith(PREFIX))continue;
        const id=Number(row.source.slice(PREFIX.length));
        if(!Number.isSafeInteger(id))continue;
        try{const parsed=JSON.parse(row.value);if(Array.isArray(parsed)&&parsed.every(v=>typeof v==="string"))data[id]=parsed;}catch{}
      }
      setTours(t);setSaved(data);
      if(t.length){
        setTourId(current=>current!==null && t.some(v=>v.id===current)?current:t[0].id);
        setMessage("Аяллын өдрүүдийг засах боломжтой.");
      }else setMessage("Аяллын мэдээллийг уншиж чадсангүй. /api/tours-г шалгана уу.");
    };
    void load();return()=>{cancelled=true;};
  },[]);

  function choose(id:number){
    setTourId(id);
    const t=tours.find(t=>t.id===id);
    setDays((saved[id]??t?.itinerary??[]).join("\n"));
  }
  useEffect(()=>{
    if(tourId===null)return;
    const t=tours.find(t=>t.id===tourId);
    if(t)setDays((saved[tourId]??t.itinerary??[]).join("\n"));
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
      if(!r.ok||!body.ok)throw Error(body.error||"Хадгалж чадсангүй.");
      setSaved(old=>({...old,[tourId]:entries}));
      setMessage("✓ Өдрийн хөтөлбөр Supabase-д хадгалагдлаа.");
      onSaved();
    }catch(e){setMessage(e instanceof Error?e.message:"Алдаа гарлаа.");}
    finally{setBusy(false);}
  }
  return <section className="mn-itinerary-editor" aria-label="Аяллын өдрийн хөтөлбөр">
    <h3>Өдрийн хөтөлбөр</h3>
    <p>Аяллаа сонгоод өдөр бүрийн хөтөлбөрийг нэг мөрөөр бичнэ. “Хөтөлбөр үзэх” товч дээр харагдана.</p>
    <label htmlFor="mn-itinerary-tour">Аялал</label>
    <select id="mn-itinerary-tour" value={tourId??""} onChange={e=>choose(Number(e.target.value))} disabled={!tours.length}>
      {tours.map(t=><option key={t.id} value={t.id}>{t.mn||`Аялал ${t.id}`}</option>)}
    </select>
    <label htmlFor="mn-itinerary-days">Өдөр бүр нэг мөр</label>
    <textarea id="mn-itinerary-days" rows={8} value={days} onChange={e=>setDays(e.target.value)} placeholder={"1 дэх өдөр — ...\n2 дахь өдөр — ...\n3 дахь өдөр — ..."} disabled={!authenticated||tourId===null}/>
    <button type="button" onClick={()=>void save()} disabled={!authenticated||tourId===null||busy}>{busy?"Хадгалж байна…":"Өдрийн хөтөлбөр хадгалах"}</button>
    <small role="status">{message}</small>
  </section>;
}
