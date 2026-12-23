import "server-only";
import { randomInt, createHmac } from "node:crypto";
import type { Certificate } from "@prisma/client";
import { db } from "../db";
import { UserError } from "../errors";
import { certificateSchema } from "../validation";

const ALPHABET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz";
const code = (n: number, set = ALPHABET) => Array.from({ length: n }, () => set[randomInt(set.length)]).join("");

async function newSlug() {
  for (let i = 0; i < 5; i++) {
    const slug = code(6);
    const used =
      (await db.certificate.count({ where: { slug } })) + (await db.certificatePublication.count({ where: { slug } }));
    if (!used) return slug;
  }
  throw new Error("Could not allocate a slug");
}

/** Every owner action goes through this, so nobody can touch another person's certificate. */
export async function getOwned(ownerId: string, id: string) {
  const cert = await db.certificate.findFirst({ where: { id, ownerId } });
  if (!cert) throw new UserError("Certificate not found.");
  return cert;
}

export async function latestPayment(certificateId: string) {
  return db.payment.findFirst({ where: { certificateRef: certificateId }, orderBy: { createdAt: "desc" } });
}

/** Text is frozen once money is involved: one fee buys one certificate, and admins approve what goes live. */
export async function isLocked(cert: Certificate) {
  if (cert.paidAt) return true;
  return (await db.payment.count({ where: { certificateRef: cert.id, status: "PENDING" } })) > 0;
}

export async function createDraft(ownerId: string, input: unknown) {
  const { awardDate, ...data } = certificateSchema.parse(input);
  if ((await db.certificate.count({ where: { ownerId } })) >= 100)
    throw new UserError("You have reached the limit of 100 certificates.");
  const upper = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
  return db.certificate.create({
    data: {
      ...data,
      awardDate: new Date(`${awardDate}T00:00:00Z`),
      ownerId,
      slug: await newSlug(),
      serial: `CM-${new Date().getUTCFullYear()}-${code(8, upper)}`,
      verification: `${code(4, upper)}-${code(4, upper)}`,
    },
  });
}

export async function updateDraft(ownerId: string, id: string, input: unknown) {
  const cert = await getOwned(ownerId, id);
  if (await isLocked(cert)) throw new UserError("This certificate is sealed. Its wording can no longer be changed.");
  const { awardDate, ...data } = certificateSchema.parse(input);
  // The paidAt condition guards against an approval landing between the check and the write.
  const res = await db.certificate.updateMany({
    where: { id, ownerId, paidAt: null },
    data: { ...data, awardDate: new Date(`${awardDate}T00:00:00Z`) },
  });
  if (!res.count) throw new UserError("This certificate is sealed.");
}

export async function setListed(ownerId: string, id: string, listed: boolean) {
  await getOwned(ownerId, id);
  await db.certificate.update({ where: { id }, data: { listed } });
}

export async function unpublish(ownerId: string, id: string) {
  await getOwned(ownerId, id);
  await db.$transaction([
    db.certificate.updateMany({ where: { id, ownerId, status: "PUBLISHED" }, data: { status: "UNPUBLISHED" } }),
    db.certificatePublication.updateMany({ where: { certificateRef: id, endedAt: null }, data: { endedAt: new Date() } }),
  ]);
}

export async function republish(ownerId: string, id: string) {
  const cert = await getOwned(ownerId, id);
  if (!cert.paidAt) throw new UserError("The ৳20 publishing fee has not been verified for this certificate.");
  if (cert.removedAt) throw new UserError("A moderator removed this certificate. It cannot be republished.");
  await db.$transaction(async (tx) => {
    const res = await tx.certificate.updateMany({
      where: { id, ownerId, status: "UNPUBLISHED", paidAt: { not: null }, removedAt: null },
      data: { status: "PUBLISHED", publishedAt: new Date() },
    });
    if (res.count) await tx.certificatePublication.create({ data: { certificateRef: id, slug: cert.slug } });
  });
}

/** Removes the certificate and its public URL. Payment rows are left untouched; no refund is created. */
export async function deleteCertificate(ownerId: string, id: string) {
  await getOwned(ownerId, id);
  await db.$transaction([
    db.certificatePublication.updateMany({ where: { certificateRef: id, endedAt: null }, data: { endedAt: new Date() } }),
    db.certificate.delete({ where: { id } }),
  ]);
}

/** The only lookup public pages use. Drafts, unpublished and removed certificates never match. */
export function findPublic(slug: string) {
  return db.certificate.findFirst({
    where: { slug, status: "PUBLISHED", removedAt: null },
    include: { owner: { select: { name: true, showNamePublic: true } } },
  });
}

export function listPublic(opts: { q?: string; sort?: "recent" | "popular"; take?: number; skip?: number } = {}) {
  const q = opts.q?.trim().slice(0, 60);
  return db.certificate.findMany({
    where: {
      status: "PUBLISHED",
      removedAt: null,
      listed: true,
      ...(q && {
        OR: (["recipientName", "title", "department"] as const).map((f) => ({
          [f]: { contains: q, mode: "insensitive" as const },
        })),
      }),
    },
    orderBy: opts.sort === "popular" ? [{ viewCount: "desc" }, { publishedAt: "desc" }] : { publishedAt: "desc" },
    take: opts.take ?? 24,
    skip: opts.skip ?? 0,
    select: { slug: true, recipientName: true, title: true, department: true, viewCount: true },
  });
}

/** One counted opening per visitor per certificate per day. No raw IP is stored. */
export async function recordView(slug: string, ip: string, agent: string) {
  const cert = await findPublic(slug);
  if (!cert) return;
  const day = new Date().toISOString().slice(0, 10);
  const visitorHash = createHmac("sha256", process.env.AUTH_SECRET!).update(`${day}|${ip}|${agent}`).digest("hex");
  const res = await db.certificateView.createMany({
    data: [{ certificateId: cert.id, visitorHash, day }],
    skipDuplicates: true,
  });
  if (res.count) await db.$executeRaw`UPDATE "Certificate" SET "viewCount" = "viewCount" + 1 WHERE "id" = ${cert.id}`;
}
