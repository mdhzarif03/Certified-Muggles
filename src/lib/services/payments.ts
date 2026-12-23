import "server-only";
import { Prisma } from "@prisma/client";
import { db } from "../db";
import { UserError } from "../errors";
import { FEE_TAKA } from "../shared";
import { paymentSchema } from "../validation";
import { getOwned } from "./certificates";

export async function submitPayment(userId: string, certificateId: string, input: unknown) {
  const cert = await getOwned(userId, certificateId);
  if (cert.paidAt) throw new UserError("This certificate is already paid for.");
  if (cert.removedAt) throw new UserError("This certificate was removed by a moderator.");
  const { senderNumber, trxId } = paymentSchema.parse(input);
  try {
    return await db.payment.create({
      data: {
        userId,
        certificateRef: cert.id,
        certificateTitle: `${cert.title} (${cert.recipientName})`,
        amountTaka: FEE_TAKA,
        senderNumber,
        trxId,
      },
    });
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002")
      throw new UserError("A payment is already awaiting review, or that transaction ID has been used.");
    throw e;
  }
}

/** Approval and publication happen together or not at all. */
export async function reviewPayment(adminId: string, paymentId: string, approve: boolean, note?: string) {
  await db.$transaction(async (tx) => {
    const now = new Date();
    const claimed = await tx.payment.updateMany({
      where: { id: paymentId, status: "PENDING" },
      data: { status: approve ? "APPROVED" : "REJECTED", reviewedById: adminId, reviewedAt: now, note: note?.slice(0, 200) || null },
    });
    if (!claimed.count) throw new UserError("That payment has already been reviewed.");
    const payment = await tx.payment.findUniqueOrThrow({ where: { id: paymentId } });

    if (approve) {
      const cert = await tx.certificate.findUnique({ where: { id: payment.certificateRef } });
      // Never take money for a certificate a moderator has blocked.
      if (cert?.removedAt) throw new UserError("That certificate was removed. Restore it first, or reject the payment.");
      // The owner may have deleted it while waiting; the payment record still stands.
      if (cert) {
        await tx.certificate.update({
          where: { id: cert.id },
          data: { paidAt: now, status: "PUBLISHED", publishedAt: now },
        });
        await tx.certificatePublication.create({ data: { certificateRef: cert.id, slug: cert.slug } });
      }
    }
    await tx.adminAuditLog.create({
      data: { adminId, action: approve ? "payment.approve" : "payment.reject", targetId: paymentId, detail: note?.slice(0, 200) },
    });
  });
}
