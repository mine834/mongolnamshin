import type { Metadata } from 'next';
import CompanyDetail from '../../../components/CompanyDetail';

export const metadata: Metadata = { title: 'Good Morning Tour | Mongol Namshin' };

export default function Page() {
  return <CompanyDetail id="gmt" />;
}
