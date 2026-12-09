'use client';
import type { ReactNode } from 'react';
import type { CmsInitialData } from '../app/cms-initial';
import { useCmsData } from './MnCmsRender';

// Kept for compatibility: the snapshot is now the same context as the CMS renderer,
// so saved fields also follow the admin's live draft preview.
export function MnCmsSnapshotProvider({ children }: { data?: CmsInitialData; children: ReactNode }) {
  return <>{children}</>;
}
export function useMnCmsSnapshot() { return useCmsData(); }
