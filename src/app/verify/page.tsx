import { redirect } from "next/navigation";
import { Site } from "@/components/Site";
import { db } from "@/lib/db";

export const metadata = { title: "Verify a reference" };

export default async function Page({ searchParams }: { searchParams: Promise<{ ref?: string }> }) {
  const ref = (await searchParams).ref?.trim().toUpperCase().slice(0, 20);
  if (ref) {
    const hit = await db.certificate.findFirst({
      where: { verification: ref, status: "PUBLISHED", removedAt: null },
      select: { slug: true },
    });
    if (hit) redirect(`/c/${hit.slug}`);
  }
  return (
    <Site>
      <section className="section stack max-w-md">
        <h1>Verify a reference</h1>
        <p>Enter the reference printed at the foot of a certificate. A match proves only that our fictional institute published it.</p>
        <form className="stack">
          <input name="ref" required maxLength={20} placeholder="XXXX-XXXX" aria-label="Verification reference" defaultValue={ref} />
          <button className="btn btn-primary">Consult the records</button>
        </form>
        {ref && <p className="msg-error">No published certificate carries that reference.</p>}
      </section>
    </Site>
  );
}
