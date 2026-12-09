import { redirect } from 'next/navigation';

// The old separate editors are now part of the unified dashboard.
export default function LegacyAdminRedirect() {
  redirect('/admin/pages');
}
