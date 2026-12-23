CREATE TYPE "Role" AS ENUM ('USER', 'ADMIN');
CREATE TYPE "CertificateStatus" AS ENUM ('DRAFT', 'PUBLISHED', 'UNPUBLISHED');
CREATE TYPE "PaymentStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED');

CREATE TABLE "User" (
  "id" TEXT PRIMARY KEY,
  "email" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "passwordHash" TEXT NOT NULL,
  "sessionVersion" INTEGER NOT NULL DEFAULT 0,
  "role" "Role" NOT NULL DEFAULT 'USER',
  "suspendedAt" TIMESTAMP(3),
  "showNamePublic" BOOLEAN NOT NULL DEFAULT false,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

CREATE TABLE "Certificate" (
  "id" TEXT PRIMARY KEY,
  "slug" TEXT NOT NULL,
  "serial" TEXT NOT NULL,
  "verification" TEXT NOT NULL,
  "ownerId" TEXT NOT NULL REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  "recipientName" TEXT NOT NULL,
  "title" TEXT NOT NULL,
  "description" TEXT NOT NULL,
  "department" TEXT NOT NULL,
  "signatureName" TEXT NOT NULL,
  "awardDate" DATE NOT NULL,
  "status" "CertificateStatus" NOT NULL DEFAULT 'DRAFT',
  "listed" BOOLEAN NOT NULL DEFAULT true,
  "paidAt" TIMESTAMP(3),
  "publishedAt" TIMESTAMP(3),
  "removedAt" TIMESTAMP(3),
  "viewCount" INTEGER NOT NULL DEFAULT 0,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  -- the database itself refuses an unpaid or removed certificate going public
  CONSTRAINT "published_requires_payment" CHECK ("status" <> 'PUBLISHED' OR ("paidAt" IS NOT NULL AND "removedAt" IS NULL))
);
CREATE UNIQUE INDEX "Certificate_slug_key" ON "Certificate"("slug");
CREATE UNIQUE INDEX "Certificate_serial_key" ON "Certificate"("serial");
CREATE UNIQUE INDEX "Certificate_verification_key" ON "Certificate"("verification");
CREATE INDEX "Certificate_ownerId_idx" ON "Certificate"("ownerId");
CREATE INDEX "Certificate_status_listed_publishedAt_idx" ON "Certificate"("status", "listed", "publishedAt");

CREATE TABLE "Payment" (
  "id" TEXT PRIMARY KEY,
  "userId" TEXT REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE,
  "certificateRef" TEXT NOT NULL,
  "certificateTitle" TEXT NOT NULL,
  "amountTaka" INTEGER NOT NULL CHECK ("amountTaka" > 0),
  "senderNumber" TEXT NOT NULL,
  "trxId" TEXT NOT NULL,
  "status" "PaymentStatus" NOT NULL DEFAULT 'PENDING',
  "note" TEXT,
  "reviewedById" TEXT,
  "reviewedAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX "Payment_certificateRef_idx" ON "Payment"("certificateRef");
CREATE INDEX "Payment_status_createdAt_idx" ON "Payment"("status", "createdAt");
-- one live payment per certificate, and a transaction ID can only be used once
CREATE UNIQUE INDEX "Payment_one_live_per_certificate" ON "Payment"("certificateRef") WHERE "status" <> 'REJECTED';
CREATE UNIQUE INDEX "Payment_trx_once" ON "Payment"("trxId") WHERE "status" <> 'REJECTED';

CREATE TABLE "CertificatePublication" (
  "id" TEXT PRIMARY KEY,
  "certificateRef" TEXT NOT NULL,
  "slug" TEXT NOT NULL,
  "publishedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "endedAt" TIMESTAMP(3)
);
CREATE INDEX "CertificatePublication_certificateRef_idx" ON "CertificatePublication"("certificateRef");
CREATE INDEX "CertificatePublication_slug_idx" ON "CertificatePublication"("slug");

CREATE TABLE "CertificateView" (
  "certificateId" TEXT NOT NULL REFERENCES "Certificate"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  "visitorHash" TEXT NOT NULL,
  "day" TEXT NOT NULL,
  PRIMARY KEY ("certificateId", "visitorHash", "day")
);

CREATE TABLE "Report" (
  "id" TEXT PRIMARY KEY,
  "certificateId" TEXT NOT NULL REFERENCES "Certificate"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  "reason" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "resolvedAt" TIMESTAMP(3)
);

CREATE TABLE "AdminAuditLog" (
  "id" TEXT PRIMARY KEY,
  "adminId" TEXT NOT NULL,
  "action" TEXT NOT NULL,
  "targetId" TEXT NOT NULL,
  "detail" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE "RateLimit" (
  "key" TEXT PRIMARY KEY,
  "count" INTEGER NOT NULL,
  "resetAt" TIMESTAMP(3) NOT NULL
);
