'use client';
import { createContext, useContext, type ReactNode } from 'react';
import type { CmsInitialData } from '../app/cms-initial';

const SnapshotContext = createContext<CmsInitialData>({});
export function MnCmsSnapshotProvider({data, children}: {data: CmsInitialData; children: ReactNode}) {
  return <SnapshotContext.Provider value={data}>{children}</SnapshotContext.Provider>;
}
export function useMnCmsSnapshot() { return useContext(SnapshotContext); }
