import Link from "next/link";
import { notFound } from "next/navigation";
import { ActionForm } from "@/components/ActionForm";
import { Certificate } from "@/components/Certificate";
import { Editor } from "@/components/Editor";
import { ShareBar } from "@/components/ShareBar";
import { certificateAction, paymentAction } from "@/lib/actions";
import { db } from "@/lib/db";
import { latestPayment } from "@/lib/services/certificates";
import { requireUser } from "@/lib/session";
import { FEE_NOTICE, toData } from "@/lib/shared";
import { siteUrl } from "@/lib/url";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  const { id } = await params;
  const cert = await db.certificate.findFirst({ where: { id, ownerId: user.id } });
  if (!cert) notFound();
  const payment = await latestPayment(cert.id);
  const pending = payment?.status === "PENDING";
  const locked = Boolean(cert.paidAt) || pending;
  const url = `${siteUrl()}/c/${cert.slug}`;
  const bkash = process.env.BKASH_NUMBER;

  const hidden = (intent: string) => (
    <>
      <input type="hidden" name="id" value={cert.id} />
      <input type="hidden" name="intent" value={intent} />
    </>
  );

  return (
    <div className="stack">
      <h1>{cert.title}</h1>
      <p><span className="badge">{cert.removedAt ? "removed by a moderator" : pending ? "payment awaiting verification" : cert.status.toLowerCase()}</span></p>

      {cert.status === "PUBLISHED" && (
        <section className="panel stack">
          <h2>It is live</h2>
          <p><Link href={`/c/${cert.slug}`} className="gold">{url}</Link></p>
          <ShareBar url={url} text={`An official notice concerning ${cert.recipientName}.`} />
          <ActionForm action={certificateAction}>{hidden("unpublish")}<button className="btn">Unpublish</button></ActionForm>
        </section>
      )}

      {cert.status === "UNPUBLISHED" && cert.paidAt && !cert.removedAt && (
        <section className="panel">
          <p>Already paid for. Publishing again is free.</p>
          <ActionForm action={certificateAction}>{hidden("republish")}<button className="btn btn-primary">Republish</button></ActionForm>
        </section>
      )}

      {!cert.paidAt && !cert.removedAt && (
        <section className="panel stack">
          <h2>Publish this certificate</h2>
          <p className="notice">{FEE_NOTICE}</p>
          {pending ? (
            <p>We have your transaction <strong>{payment!.trxId}</strong>. It goes live after an administrator verifies it. Until then the wording is sealed.</p>
          ) : !bkash ? (
            <p className="msg-error">Payments are not configured yet. Please try again later.</p>
          ) : (
            <>
              {payment?.status === "REJECTED" && <p className="msg-error">Your last submission ({payment.trxId}) was rejected{payment.note ? `: ${payment.note}` : "."}</p>}
              <p>1. In bKash, use <strong>Send Money</strong> to send exactly <strong>৳20</strong> to <strong className="gold">{bkash}</strong>.<br />2. Enter the details below. Check your wording first: submitting seals it.</p>
              <ActionForm action={paymentAction} className="stack max-w-sm">
                <input type="hidden" name="id" value={cert.id} />
                <label className="field">Number you paid from<input name="senderNumber" inputMode="numeric" placeholder="01XXXXXXXXX" maxLength={11} required /></label>
                <label className="field">bKash transaction ID<input name="trxId" autoCapitalize="characters" maxLength={20} required /></label>
                <label className="check"><input type="checkbox" name="acknowledged" required /> I understand the fee is non-refundable.</label>
                <button className="btn btn-primary">Submit for verification</button>
              </ActionForm>
            </>
          )}
        </section>
      )}

      {locked ? <Certificate data={toData(cert)} /> : <Editor id={cert.id} listed={cert.listed} initial={toData(cert)} />}

      {locked && (
        <ActionForm action={certificateAction}>
          {hidden("listed")}
          <label className="check"><input type="checkbox" name="listed" defaultChecked={cert.listed} /> Show in the public gallery</label>
          <button className="btn mt-2">Save gallery setting</button>
        </ActionForm>
      )}

      <section className="panel">
        <h2>Delete</h2>
        <p>This permanently kills the public link. {locked && "No refund is given, and a replacement needs a new ৳20 payment."}</p>
        <ActionForm action={certificateAction} className="stack">
          {hidden("delete")}
          <label className="check"><input type="checkbox" name="confirm" required /> Yes, delete it permanently.</label>
          <button className="btn btn-danger self-start">Delete certificate</button>
        </ActionForm>
      </section>
    </div>
  );
}
