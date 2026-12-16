'use client';
import PageEditor from '../PageEditor';
import { HistoryEditor } from '../HistoryEditor';
import { PAGES } from '../../../../lib/cms-shared';

const scopeFor = (p: { path: string }) => `page:${p.path}`;
const allow = (id: string) => !id.startsWith('site.'); // header/footer live under “Navigation & Footer”

export default function PagesAdmin() {
  return <PageEditor pages={PAGES} scopeFor={scopeFor} allow={allow}
    sectionPanel={(id, draft, lang) => (id === 'history.timeline' ? <HistoryEditor draft={draft} lang={lang} /> : null)} />;
}
