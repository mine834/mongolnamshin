'use client';
// Reusable image framing editor: drag the picture inside a frame of the real frame's shape, zoom with the slider,
// choose Cover / Contain, reset. The frame never changes size; only the picture inside it moves.
// Value = ImagePos (lib/cms-shared.ts); null = no framing saved (the site's own CSS, shown as `baseline`).
import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { IMAGE_SCALE, imagePosCss, sanitizeImagePos, type ImageFit, type ImagePos } from '../../../lib/cms-shared';
import { Field } from './ui';

export function ImagePositionEditor({ src, value, baseline, aspect, onChange }: {
  src: string;
  value: ImagePos | null;
  /** How the image looks without saved framing (read from the live preview), used as the starting point. */
  baseline: ImagePos;
  /** Width / height of the image's frame on the page. */
  aspect: number;
  onChange: (v: ImagePos | null) => void;
}) {
  const cur = value ?? baseline;
  const frame = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; y: number; px: number; py: number; id: number } | null>(null);
  const [dragging, setDragging] = useState(false);
  // Pointer moves are coalesced to one change per frame, so the live preview follows smoothly.
  const pending = useRef<ImagePos | null>(null);
  const raf = useRef(0);
  useEffect(() => () => cancelAnimationFrame(raf.current), []);
  const push = (next: ImagePos) => {
    pending.current = sanitizeImagePos(next);
    if (raf.current) return;
    raf.current = requestAnimationFrame(() => { raf.current = 0; if (pending.current) onChange(pending.current); });
  };
  const set = (patch: Partial<ImagePos>) => onChange(sanitizeImagePos({ ...cur, ...patch }));

  const down = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { x: e.clientX, y: e.clientY, px: cur.imagePositionX, py: cur.imagePositionY, id: e.pointerId };
    setDragging(true);
  };
  const move = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current, box = frame.current?.getBoundingClientRect();
    if (!d || d.id !== e.pointerId || !box) return;
    // Dragging the picture right shows more of its left side (the focus point moves left), and so on.
    const k = 100 / cur.imageScale;
    push({ ...cur, imagePositionX: d.px - ((e.clientX - d.x) / box.width) * k, imagePositionY: d.py - ((e.clientY - d.y) / box.height) * k });
  };
  const up = (e: PointerEvent<HTMLDivElement>) => {
    if (drag.current?.id !== e.pointerId) return;
    drag.current = null;
    setDragging(false);
  };
  const key = (e: KeyboardEvent<HTMLDivElement>) => {
    const step = e.shiftKey ? 5 : 1;
    const dx = e.key === 'ArrowLeft' ? step : e.key === 'ArrowRight' ? -step : 0;
    const dy = e.key === 'ArrowUp' ? step : e.key === 'ArrowDown' ? -step : 0;
    if (!dx && !dy) return;
    e.preventDefault();
    set({ imagePositionX: cur.imagePositionX + dx, imagePositionY: cur.imagePositionY + dy });
  };

  const css = imagePosCss(cur);
  const ratio = Number.isFinite(aspect) && aspect > 0 ? Math.min(3, Math.max(0.33, aspect)) : 4 / 5;
  return <div className="mna-stack" style={{ gap: 10 }}>
    <div ref={frame} role="slider" tabIndex={0} aria-label="Зургийн байрлал: чирэх эсвэл сумаар хөдөлгөх"
      aria-valuetext={`X ${cur.imagePositionX}%, Y ${cur.imagePositionY}%`}
      onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onKeyDown={key}
      style={{ position: 'relative', width: '100%', maxWidth: ratio < 1 ? 220 * ratio / 0.8 : 320, aspectRatio: String(ratio), overflow: 'hidden', borderRadius: 10, border: '1px solid var(--mna-line, #d8dee8)', background: 'repeating-conic-gradient(#eef1f5 0% 25%, #fff 0% 50%) 0 0 / 16px 16px', cursor: dragging ? 'grabbing' : 'grab', touchAction: 'none', userSelect: 'none', alignSelf: 'flex-start' }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt="" draggable={false} style={{ display: 'block', width: '100%', height: '100%', pointerEvents: 'none', ...css }} />
    </div>
    <p className="mna-small mna-muted" style={{ margin: 0 }}>Зургийг хулганаар чирж (эсвэл сумаар, Shift+сум = 5%) хөдөлгөнө. Хүрээний хэмжээ өөрчлөгдөхгүй.</p>
    <Field label={`Томруулах: ${Math.round(cur.imageScale * 100)}%`}>
      <input type="range" min={IMAGE_SCALE[0]} max={IMAGE_SCALE[1]} step={0.01} value={cur.imageScale} onChange={e => set({ imageScale: Number(e.target.value) })} aria-label="Томруулах" />
    </Field>
    <Field label="Хүрээнд багтаах">
      <select value={cur.imageFit} onChange={e => set({ imageFit: e.target.value as ImageFit })}>
        <option value="cover">Cover — хүрээг дүүргэнэ (илүү хэсэг нь харагдахгүй)</option>
        <option value="contain">Contain — зургийг бүтнээр нь харуулна</option>
      </select>
    </Field>
    <div className="mna-row" style={{ gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
      <span className="mna-small mna-muted">X {cur.imagePositionX}% · Y {cur.imagePositionY}% · {cur.imageFit}</span>
      <button type="button" className="mna-btn small" disabled={!value} onClick={() => onChange(null)} title="Хадгалсан байрлалыг арилгаж, сайтын анхны харагдацад буцаана">Анхны байрлал</button>
    </div>
  </div>;
}
