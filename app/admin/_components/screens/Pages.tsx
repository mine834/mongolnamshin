'use client';
import PageEditor from '../PageEditor';
import { PAGES } from '../../../../lib/cms-shared';

const scopeFor = (p: { path: string }) => `page:${p.path}`;
const allow = (id: string) => !id.startsWith('site.'); // header/footer live under “Navigation & Footer”

export default function PagesAdmin() {
  return <PageEditor pages={PAGES} scopeFor={scopeFor} allow={allow} />;
}
