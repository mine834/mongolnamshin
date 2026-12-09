'use client';
import PageEditor from '../PageEditor';
import type { PageDef } from '../../../../lib/cms-shared';

// The header is shared by every page; its edits are stored once (route "/").
// The footer has its own form screen (Footer & Social Links).
const SITE: PageDef[] = [{ path: '/', record: '/', label: 'Толгой цэс', sections: [
  { id: 'site.header', label: 'Толгой цэс (бүх хуудсанд)' },
] }];
const scopeFor = () => 'site:navigation';
const allow = (id: string) => id === 'site.header';

export default function NavigationAdmin() {
  return <PageEditor pages={SITE} scopeFor={scopeFor} allow={allow} emptyHint="Цэс ачааллаж байна…" />;
}
