import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import AdminShell from './_components/AdminShell';

// The admin renders its pages only after the client-side session check, so navigations are not instant by design.
export const instant = false;

export const metadata: Metadata = { title: 'CMS · Mongol Namshin', robots: { index: false, follow: false } };

export default function AdminLayout({ children }: { children: ReactNode }) {
  return <AdminShell>{children}</AdminShell>;
}
