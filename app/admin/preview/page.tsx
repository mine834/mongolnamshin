'use client';

import { useState } from 'react';

const pages = [
  { name: 'Нүүр хуудас', url: '/', editor: '/admin', hint: 'Hero, танилцуулга, онцлох хэсгүүд' },
  { name: 'Аяллууд', url: '/tours', editor: '/admin/tours', hint: 'Аяллын нэр, зураг, хөтөлбөр, үнэ' },
  { name: 'Бидний тухай', url: '/about', editor: '/admin', hint: 'Захирлын мэндчилгээ, компанийн танилцуулга' },
  { name: 'Үйлчилгээ', url: '/services', editor: '/admin', hint: 'Үйлчилгээний тайлбар ба зураг' },
  { name: 'Түүх', url: '/history', editor: '/admin', hint: 'Компанийн түүхэн замнал' },
  { name: 'Холбоо барих', url: '/contact', editor: '/admin', hint: 'Хаяг, утас, имэйл' },
];

export default function AdminPreviewPage() {
  const [selected, setSelected] = useState(0);
  const [mobile, setMobile] = useState(false);
  const item = pages[selected];
  return (
    <main style={{ minHeight: '100vh', background: '#f4f5f7', color: '#172033', fontFamily: 'Arial, sans-serif', padding: '20px' }}>
      <header style={{ display: 'flex', flexWrap: 'wrap', gap: 12, justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
        <div><h1 style={{ fontSize: 23, margin: 0 }}>Сайтын бодит харагдац</h1><p style={{ margin: '6px 0', color: '#526071' }}>Аль хуудсыг засахаа сонгоод, баруун талын холбоосоор редакторт орно.</p></div>
        <a href="/admin" style={{ padding: '10px 16px', background: '#172033', color: 'white', borderRadius: 8, textDecoration: 'none' }}>← Admin</a>
      </header>
      <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
        <aside style={{ flex: '1 1 240px', maxWidth: 340, display: 'flex', flexDirection: 'column', gap: 8 }}>
          {pages.map((page, i) => <button key={page.url} onClick={() => setSelected(i)} style={{ textAlign: 'left', border: i===selected ? '2px solid #1f4db1' : '1px solid #d7dce3', background: 'white', color: '#172033', padding: 13, borderRadius: 10, cursor: 'pointer' }}>
            <strong>{page.name}</strong><div style={{ marginTop: 5, fontSize: 12, color: '#617083' }}>{page.hint}</div>
          </button>)}
          <div style={{ padding: 14, border: '1px solid #d7dce3', borderRadius: 10, background: 'white' }}>
            <strong>Сонгосон хуудас</strong>
            <p style={{ fontSize: 13, color: '#526071' }}>{item.url} — {item.hint}</p>
            <a href={item.editor} style={{ display: 'block', padding: '12px 14px', textAlign: 'center', borderRadius: 8, background: '#1f4db1', color: '#fff', textDecoration: 'none' }}>Энэ хуудсыг засах →</a>
            {item.editor === '/admin' && <p style={{ fontSize: 12, color: '#935313' }}>Энэ хуудасны редактор одоогоор код/агуулга засварлах хэлбэртэй. Аяллын CMS шиг бүрэн талбаржуулаагүй.</p>}
            <a href={item.url} target="_blank" rel="noreferrer" style={{ display: 'block', marginTop: 12, fontSize: 13 }}>Сайтыг тусдаа цонхонд нээх ↗</a>
          </div>
        </aside>
        <section style={{ flex: '3 1 550px', minWidth: 280 }}>
          <div style={{ padding: 12, background: 'white', border: '1px solid #d7dce3', borderRadius: '10px 10px 0 0', display: 'flex', justifyContent: 'space-between' }}>
            <strong>{item.name} — бодит сайт</strong>
            <button onClick={() => setMobile(!mobile)} style={{ border: '1px solid #d7dce3', background: 'white', color: '#172033', borderRadius: 6, cursor: 'pointer' }}>{mobile ? 'Desktop харагдац' : 'Mobile харагдац'}</button>
          </div>
          <div style={{ display: 'flex', justifyContent: 'center', background: '#dce1e8', padding: mobile ? '12px' : 0, overflow: 'hidden', borderRadius: '0 0 10px 10px' }}>
            <iframe key={item.url} src={item.url} title={`${item.name} preview`} style={{ width: mobile ? '390px' : '100%', maxWidth: '100%', height: '78vh', border: 'none', background: 'white' }} />
          </div>
        </section>
      </div>
    </main>
  );
}
