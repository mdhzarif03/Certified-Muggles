import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";
import { ActionForm } from "@/components/ActionForm";
import { Reveal } from "@/components/reveal/Reveal";
import { reportAction } from "@/lib/actions";
import { headlineFor, ogVersion } from "@/lib/og";
import { findPublic } from "@/lib/services/certificates";
import { toData } from "@/lib/shared";
import { siteUrl } from "@/lib/url";

type Props = { params: Promise<{ slug: string }> };
const load = cache(findPublic);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const cert = await load((await params).slug);
  if (!cert) return { title: "Decree not found", robots: { index: false } };
  const title = headlineFor(cert);
  const description = "A fictional award from the Institute of Extraordinary Nonsense. Break the seal to read it.";
  const url = `${siteUrl()}/c/${cert.slug}`;
  const image = { url: `${url}/og?v=${ogVersion(cert)}`, width: 1200, height: 630, alt: title };
  return {
    title,
    description,
    alternates: { canonical: url },
    robots: { index: cert.listed },
    openGraph: { type: "website", url, siteName: "certifiedmuggles", title, description, images: [image] },
    twitter: { card: "summary_large_image", title, description, images: [image.url] },
  };
}

export default async function Page({ params }: Props) {
  const cert = await load((await params).slug);
  if (!cert) notFound();
  return (
    <main>
      <Reveal
        data={toData(cert)}
        slug={cert.slug}
        url={`${siteUrl()}/c/${cert.slug}`}
        footer={
          <div className="mx-auto mt-8 max-w-sm text-base">
            {cert.owner.showNamePublic && <p className="muted">Submitted to the Academy by {cert.owner.name}</p>}
            <details className="mt-3">
              <summary className="muted cursor-pointer">Report this certificate</summary>
              <ActionForm action={reportAction} className="stack mt-3">
                <input type="hidden" name="slug" value={cert.slug} />
                <textarea name="reason" required maxLength={300} rows={3} aria-label="Reason" placeholder="What is wrong with it?" />
                <button className="btn">Send report</button>
              </ActionForm>
            </details>
          </div>
        }
      />
    </main>
  );
}
