import type { Metadata } from 'next';
import CompanyDetail from '../../../components/CompanyDetail';

export const metadata: Metadata = { title: 'OGCT LLC | Mongol Namshin' };

export default function Page() {
  return <CompanyDetail id="ogct" />;
}
