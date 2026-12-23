import Link from "next/link";
import type { CertificateStatus } from "@prisma/client";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/session";

export const metadata = { title: "My certificates" };

export default async function Page({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const user = await requireUser();
  const s = (await searchParams).status?.toUpperCase();
  const status = ["DRAFT", "PUBLISHED", "UNPUBLISHED"].includes(s ?? "") ? (s as CertificateStatus) : undefined;
  const rows = await db.certificate.findMany({ where: { ownerId: user.id, status }, orderBy: { updatedAt: "desc" } });
  return (
    <>
      <h1>My certificates</h1>
      <p className="row my-4">
        <Link href="?">All</Link><Link href="?status=draft">Drafts</Link><Link href="?status=published">Published</Link><Link href="?status=unpublished">Unpublished</Link>
      </p>
      {rows.length === 0 && <p>Nothing here yet. <Link className="gold" href="/dashboard/create">Award something.</Link></p>}
      <ul className="ledger">
        {rows.map((c) => (
          <li key={c.id}>
            <span><Link href={`/dashboard/certificates/${c.id}`} className="gold">{c.title}</Link> — {c.recipientName}</span>
            <span className="badge">{c.removedAt ? "removed" : c.status.toLowerCase()}</span>
          </li>
        ))}
      </ul>
    </>
  );
}
