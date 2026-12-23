import Link from "next/link";
import { ActionForm } from "@/components/ActionForm";
import { Site } from "@/components/Site";
import { adminAction } from "@/lib/actions";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/session";

export const metadata = { title: "Admin", robots: { index: false } };

const TABS = ["overview", "payments", "certificates", "users", "reports"] as const;
const when = (d: Date) => d.toLocaleString("en-GB", { timeZone: "Asia/Dhaka", dateStyle: "medium", timeStyle: "short" });

function Act({ id, intent, label, note, danger }: { id: string; intent: string; label: string; note?: boolean; danger?: boolean }) {
  return (
    <ActionForm action={adminAction} className="row">
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="intent" value={intent} />
      {note && <input name="note" placeholder="Reason (shown to user)" maxLength={200} aria-label="Reason" style={{ width: "14rem" }} />}
      <button className={`btn ${danger ? "btn-danger" : ""}`}>{label}</button>
    </ActionForm>
  );
}

export default async function Page({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  await requireAdmin();
  const wanted = (await searchParams).tab;
  const tab = TABS.find((t) => t === wanted) ?? "overview";

  return (
    <Site>
      <div className="section">
        <h1>Registrar&apos;s office</h1>
        <nav className="row my-6">{TABS.map((t) => <Link key={t} className={`btn ${t === tab ? "btn-primary" : ""}`} href={`/admin?tab=${t}`}>{t}</Link>)}</nav>
        {tab === "overview" && <Overview />}
        {tab === "payments" && <Payments />}
        {tab === "certificates" && <Certificates />}
        {tab === "users" && <Users />}
        {tab === "reports" && <Reports />}
      </div>
    </Site>
  );
}

async function Overview() {
  const weekAgo = new Date(Date.now() - 7 * 86400_000);
  const [users, newUsers, certs, live, pending, approved, opens, reports] = await Promise.all([
    db.user.count(), db.user.count({ where: { createdAt: { gte: weekAgo } } }),
    db.certificate.count(), db.certificate.count({ where: { status: "PUBLISHED" } }),
    db.payment.count({ where: { status: "PENDING" } }),
    db.payment.aggregate({ where: { status: "APPROVED" }, _sum: { amountTaka: true } }),
    db.certificate.aggregate({ _sum: { viewCount: true } }),
    db.report.count({ where: { resolvedAt: null } }),
  ]);
  const stats = [["Users", users], ["New this week", newUsers], ["Certificates", certs], ["Published now", live], ["Payments pending", pending], ["Verified revenue", `৳${approved._sum.amountTaka ?? 0}`], ["Reveal openings", opens._sum.viewCount ?? 0], ["Open reports", reports]];
  return <div className="grid-cards">{stats.map(([l, v]) => <div key={l} className="panel"><p className="gold text-4xl">{v}</p><p>{l}</p></div>)}</div>;
}

async function Payments() {
  const rows = await db.payment.findMany({ orderBy: [{ status: "asc" }, { createdAt: "desc" }], take: 100, include: { user: { select: { email: true } } } });
  return (
    <>
      <p className="notice">Before approving, find the transaction ID in your bKash statement and check the amount and sender number match.</p>
      <ul className="ledger">
        {rows.map((p) => (
          <li key={p.id}>
            <span><strong>{p.trxId}</strong> · ৳{p.amountTaka} from {p.senderNumber}<br />{p.certificateTitle}<br /><small className="muted">{p.user?.email ?? "deleted account"} · {when(p.createdAt)}</small></span>
            {p.status === "PENDING" ? (
              <span className="row">
                <Link href={`/admin?tab=certificates#${p.certificateRef}`}>Read wording</Link>
                <Act id={p.id} intent="approve" label="Approve" />
                <Act id={p.id} intent="reject" label="Reject" note danger />
              </span>
            ) : <span className="badge">{p.status.toLowerCase()}</span>}
          </li>
        ))}
      </ul>
      {rows.length === 0 && <p>No payments yet.</p>}
    </>
  );
}

async function Certificates() {
  const rows = await db.certificate.findMany({
    // Drafts stay private, including from admins, until their owner submits them for payment or publication.
    where: { OR: [{ status: { not: "DRAFT" } }, { id: { in: (await db.payment.findMany({ where: { status: "PENDING" }, select: { certificateRef: true } })).map((p) => p.certificateRef) } }] },
    orderBy: { updatedAt: "desc" }, take: 100, include: { owner: { select: { email: true } } },
  });
  return (
    <ul className="ledger">
      {rows.map((c) => (
        <li key={c.id} id={c.id}>
          <span><strong className="gold">{c.title}</strong> — {c.recipientName}<br />{c.description}<br /><small className="muted">{c.department} · signed {c.signatureName} · {c.owner.email} · /c/{c.slug}</small></span>
          <span className="row">
            <span className="badge">{c.removedAt ? "removed" : c.status.toLowerCase()}</span>
            {c.removedAt ? <Act id={c.id} intent="restore" label="Restore" /> : <Act id={c.id} intent="remove" label="Remove" danger />}
          </span>
        </li>
      ))}
    </ul>
  );
}

async function Users() {
  const rows = await db.user.findMany({ orderBy: { createdAt: "desc" }, take: 100, select: { id: true, email: true, name: true, role: true, suspendedAt: true, _count: { select: { certificates: true } } } });
  return (
    <ul className="ledger">
      {rows.map((u) => (
        <li key={u.id}>
          <span>{u.name} · {u.email}<br /><small className="muted">{u.role.toLowerCase()} · {u._count.certificates} certificates</small></span>
          {u.role !== "ADMIN" && <Act id={u.id} intent={u.suspendedAt ? "unsuspend" : "suspend"} label={u.suspendedAt ? "Unsuspend" : "Suspend"} danger={!u.suspendedAt} />}
        </li>
      ))}
    </ul>
  );
}

async function Reports() {
  const rows = await db.report.findMany({ where: { resolvedAt: null }, orderBy: { createdAt: "asc" }, take: 100, include: { certificate: true } });
  if (!rows.length) return <p>No open reports.</p>;
  return (
    <ul className="ledger">
      {rows.map((r) => (
        <li key={r.id}>
          <span>{r.reason}<br /><small className="muted">{r.certificate.title} — {r.certificate.recipientName} · {when(r.createdAt)}</small></span>
          <span className="row"><Link href={`/c/${r.certificate.slug}`}>View</Link><Act id={r.certificateId} intent="remove" label="Remove" danger /><Act id={r.id} intent="dismiss" label="Dismiss" /></span>
        </li>
      ))}
    </ul>
  );
}
