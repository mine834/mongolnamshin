'use client';
import PageEditor from '../PageEditor';
import type { PageDef } from '../../../../lib/cms-shared';

// Header and footer are shared by every page; their edits are stored once (route "/").
const SITE: PageDef[] = [{ path: '/', record: '/', label: 'Цэс ба Footer', sections: [
  { id: 'site.header', label: 'Толгой цэс (бүх хуудсанд)' },
  { id: 'site.footer', label: 'Footer (бүх хуудсанд)' },
] }];
const scopeFor = () => 'site:navigation';
const allow = (id: string) => id.startsWith('site.');

export default function NavigationAdmin() {
  return <PageEditor pages={SITE} scopeFor={scopeFor} allow={allow} emptyHint="Цэс, footer ачааллаж байна…" />;
}
