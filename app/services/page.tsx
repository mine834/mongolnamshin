// Business Areas overview (/services). The company filter comes from ?company=<id> (homepage cards), read on the
// server so the selected company's content is already in the first HTML (no flash of the full list).
import { Suspense } from "react";
import ServicesOverview from "./ServicesOverview";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

async function Resolved({ searchParams }: { searchParams: SearchParams }) {
  const sp = await searchParams;
  const company = typeof sp.company === "string" ? sp.company.toLowerCase().slice(0, 40) : "";
  return <ServicesOverview key={company || "all"} initial={company} />;
}

export default function ServicesPage({ searchParams }: { searchParams: SearchParams }) {
  return <Suspense fallback={<ServicesOverview initial="" />}><Resolved searchParams={searchParams} /></Suspense>;
}
