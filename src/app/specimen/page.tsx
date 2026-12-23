import { Reveal } from "@/components/reveal/Reveal";
import { SPECIMENS } from "@/lib/shared";
import { siteUrl } from "@/lib/url";

export const metadata = { title: "Specimen letter" };

export default async function Page({ searchParams }: { searchParams: Promise<{ n?: string }> }) {
  const n = Number((await searchParams).n) || 0;
  const data = SPECIMENS[n] ?? SPECIMENS[0];
  return <main><Reveal key={data.serial} data={data} url={`${siteUrl()}/specimen?n=${n}`} footer={<p className="muted mt-6">This is an invented specimen.</p>} /></main>;
}
