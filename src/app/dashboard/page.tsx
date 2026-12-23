import Link from "next/link";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/session";

export const metadata = { title: "My desk" };

export default async function Page() {
  const user = await requireUser();
  const [drafts, published, unpublished, pending] = await Promise.all([
    db.certificate.count({ where: { ownerId: user.id, status: "DRAFT" } }),
    db.certificate.count({ where: { ownerId: user.id, status: "PUBLISHED" } }),
    db.certificate.count({ where: { ownerId: user.id, status: "UNPUBLISHED" } }),
    db.payment.count({ where: { userId: user.id, status: "PENDING" } }),
  ]);
  return (
    <>
      <h1>Good day, {user.name}.</h1>
      <div className="grid-cards mt-6">
        {([["Drafts", drafts, "draft"], ["Published", published, "published"], ["Unpublished", unpublished, "unpublished"]] as const).map(([label, n, f]) => (
          <Link key={f} href={`/dashboard/certificates?status=${f}`} className="panel no-underline">
            <p className="gold text-4xl">{n}</p><p>{label}</p>
          </Link>
        ))}
        <div className="panel"><p className="gold text-4xl">{pending}</p><p>Payments awaiting verification</p></div>
      </div>
    </>
  );
}
