'use client';
import { useCallback, useEffect, useState } from 'react';

export type ApiResult = { ok: boolean; error?: string; message?: string; [key: string]: unknown };

/** JSON request helper: throws a readable Mongolian error for any failure. */
export async function api<T extends ApiResult = ApiResult>(url: string, body?: unknown): Promise<T> {
  let res: Response;
  try {
    res = await fetch(url, body === undefined
      ? { credentials: 'same-origin', cache: 'no-store' }
      : { method: 'POST', credentials: 'same-origin', cache: 'no-store', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  } catch { throw new Error('Сүлжээний алдаа. Интернэт холболтоо шалгана уу.'); }
  let data: T;
  try { data = await res.json() as T; } catch { throw new Error(`Серверийн хариу уншигдсангүй (HTTP ${res.status}).`); }
  if (res.status === 401) window.dispatchEvent(new Event('mna:unauthorized'));
  if (!res.ok || !data.ok) throw new Error(data.error || `Хүсэлт амжилтгүй (HTTP ${res.status}).`);
  return data;
}

export function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).split(',')[1] || '');
    reader.onerror = () => reject(new Error('Файлыг уншиж чадсангүй.'));
    reader.readAsDataURL(file);
  });
}

export function checkImageFile(file: File): string | null {
  if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) return 'Зөвхөн JPG, PNG, WEBP зураг оруулна.';
  if (file.size > 5 * 1024 * 1024) return 'Зураг 5MB-аас бага байх ёстой.';
  return null;
}

export async function uploadImage(file: File): Promise<{ url: string; name: string }> {
  const problem = checkImageFile(file);
  if (problem) throw new Error(problem);
  const base64 = await fileToBase64(file);
  const data = await api<ApiResult & { url: string; name: string }>('/api/cms-admin/media', { action: 'upload', name: file.name, base64 });
  return { url: data.url, name: data.name };
}

/** GitHub-stored JSON data file (tours, news) via the existing protected /api/admin route. */
export function useGithubFile<T>(file: 'data/tours.json' | 'data/news.json') {
  const [items, setItems] = useState<T[] | null>(null);
  const [sha, setSha] = useState('');
  const [error, setError] = useState('');
  const load = useCallback(async () => {
    setError('');
    try {
      const data = await api<ApiResult & { content: string; sha: string }>(`/api/admin?file=${encodeURIComponent(file)}`);
      const parsed: unknown = JSON.parse(data.content || '[]');
      if (!Array.isArray(parsed)) throw new Error('Өгөгдлийн бүтэц буруу байна.');
      setItems(parsed as T[]); setSha(data.sha);
      return parsed as T[];
    } catch (e) { setError(e instanceof Error ? e.message : 'Уншиж чадсангүй.'); return null; }
  }, [file]);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- initial fetch
  useEffect(() => { void load(); }, [load]);
  const save = useCallback(async (next: T[]) => {
    const data = await api<ApiResult & { sha: string }>('/api/admin', { action: 'save', file, sha, content: JSON.stringify(next, null, 2) + '\n' });
    setSha(data.sha || sha); setItems(next);
    return data;
  }, [file, sha]);
  return { items, setItems, sha, error, load, save };
}

export const fmtDate = (iso: string) => {
  if (!iso) return '';
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? iso : d.toLocaleString('mn-MN', { year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' });
};
export const fmtSize = (n: number) => n > 1048576 ? `${(n / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`;
