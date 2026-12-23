// Runs the business rules against a real Postgres. Use a throwaway database.
import assert from "node:assert/strict";
import { after, test } from "node:test";
import { db } from "../src/lib/db";
import * as accounts from "../src/lib/services/accounts";
import * as certs from "../src/lib/services/certificates";
import { reviewPayment, submitPayment } from "../src/lib/services/payments";
import { rateLimit } from "../src/lib/ratelimit";

process.env.AUTH_SECRET ||= "test-secret";
const run = Date.now().toString(36);
const input = { recipientName: "Zed", title: "Doctor of Unnecessary Research", description: "Read forty reviews of a spoon.", department: "Spoons", signatureName: "Prof. Ladle", awardDate: "2026-12-22", listed: true };
const pay = (trx: string) => ({ senderNumber: "01712345678", trxId: `${trx}${run}`.toUpperCase().slice(0, 20), acknowledged: true });
const user = (tag: string) => accounts.register({ name: tag, email: `${tag}-${run}@example.test`, password: "a-long-password" });

after(() => db.$disconnect());

test("publishing rules", async (t) => {
  const owner = await user("owner");
  const other = await user("other");
  const admin = await user("admin");
  const cert = await certs.createDraft(owner.id, input);

  await t.test("drafts are private", async () => {
    assert.equal(await certs.findPublic(cert.slug), null);
    await assert.rejects(certs.getOwned(other.id, cert.id), /not found/);
    await assert.rejects(certs.updateDraft(other.id, cert.id, input), /not found/);
    await assert.rejects(certs.deleteCertificate(other.id, cert.id), /not found/);
  });

  await t.test("unpaid certificates cannot be published", async () => {
    await assert.rejects(certs.republish(owner.id, cert.id), /not been verified/);
    await assert.rejects(db.certificate.update({ where: { id: cert.id }, data: { status: "PUBLISHED" } }));
  });

  await t.test("submitting payment does not publish, and seals the wording", async () => {
    await submitPayment(owner.id, cert.id, pay("TRXA"));
    assert.equal(await certs.findPublic(cert.slug), null);
    await assert.rejects(certs.updateDraft(owner.id, cert.id, input), /sealed/);
    await assert.rejects(submitPayment(owner.id, cert.id, pay("TRXB")), /awaiting review/);
  });

  await t.test("a transaction ID cannot be reused", async () => {
    const second = await certs.createDraft(owner.id, input);
    await assert.rejects(submitPayment(owner.id, second.id, pay("TRXA")), /has been used/);
  });

  await t.test("approval publishes once; unpublish and republish are free", async () => {
    const p = (await certs.latestPayment(cert.id))!;
    await reviewPayment(admin.id, p.id, true);
    await assert.rejects(reviewPayment(admin.id, p.id, true), /already been reviewed/);
    assert.ok(await certs.findPublic(cert.slug));
    await certs.unpublish(owner.id, cert.id);
    assert.equal(await certs.findPublic(cert.slug), null);
    await certs.republish(owner.id, cert.id);
    assert.ok(await certs.findPublic(cert.slug));
    assert.equal(await db.payment.count({ where: { certificateRef: cert.id } }), 1);
    await assert.rejects(certs.updateDraft(owner.id, cert.id, input), /sealed/);
  });

  await t.test("views count once per visitor per day", async () => {
    await certs.recordView(cert.slug, "1.2.3.4", "ua");
    await certs.recordView(cert.slug, "1.2.3.4", "ua");
    assert.equal((await certs.findPublic(cert.slug))!.viewCount, 1);
  });

  await t.test("rejection allows resubmission", async () => {
    const c = await certs.createDraft(owner.id, input);
    const first = await submitPayment(owner.id, c.id, pay("REJ1"));
    await reviewPayment(admin.id, first.id, false, "No such transaction");
    assert.equal(await certs.findPublic(c.slug), null);
    await submitPayment(owner.id, c.id, pay("REJ2"));
  });

  await t.test("deleting kills the URL, keeps the payment, and grants nothing", async () => {
    await certs.deleteCertificate(owner.id, cert.id);
    assert.equal(await certs.findPublic(cert.slug), null);
    const p = await db.payment.findFirst({ where: { certificateRef: cert.id } });
    assert.equal(p?.status, "APPROVED");
    const replacement = await certs.createDraft(owner.id, input);
    assert.equal(replacement.paidAt, null);
    assert.notEqual(replacement.slug, cert.slug);
  });

  await t.test("account deletion removes certificates but not payments", async () => {
    const before = await db.payment.count({ where: { userId: owner.id } });
    assert.ok(before > 0);
    const orphaned = await db.payment.findMany({ where: { userId: owner.id }, select: { id: true } });
    await assert.rejects(accounts.deleteAccount(owner.id, "wrong-password"), /not correct/);
    await accounts.deleteAccount(owner.id, "a-long-password");
    assert.equal(await db.certificate.count({ where: { ownerId: owner.id } }), 0);
    assert.equal(await db.payment.count({ where: { id: { in: orphaned.map((p) => p.id) }, userId: null } }), before);
  });

  await t.test("input validation and rate limiting", async () => {
    await assert.rejects(certs.createDraft(other.id, { ...input, awardDate: "2026-02-31" }));
    await assert.rejects(certs.createDraft(other.id, { ...input, recipientName: "x".repeat(41) }));
    await rateLimit(`t:${run}`, 2, 60);
    await rateLimit(`t:${run}`, 2, 60);
    await assert.rejects(rateLimit(`t:${run}`, 2, 60), /Too many/);
  });
});
