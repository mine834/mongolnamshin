import type { Metadata } from 'next';
import CompanyDetail from '../../../components/CompanyDetail';

export const metadata: Metadata = { title: 'EZ-VISA & TOUR | Mongol Namshin' };

export default function Page() {
  return <CompanyDetail id="ezvisa" />;
}
