// Development previews only. Refuses to run in production.
import bcrypt from "bcryptjs";
import { db } from "../src/lib/db";
import { SPECIMENS } from "../src/lib/shared";

if (process.env.NODE_ENV === "production") throw new Error("Do not seed production.");

const owner = await db.user.upsert({
  where: { email: "sample@example.test" },
  update: {},
  create: { email: "sample@example.test", name: "Sample Owner", passwordHash: await bcrypt.hash(crypto.randomUUID(), 12) },
});

for (const [i, s] of SPECIMENS.entries()) {
  const { serial, verification, awardDate, ...rest } = s;
  await db.certificate.upsert({
    where: { slug: `demo0${i}` },
    update: {},
    create: { ...rest, serial, verification: `DEMO-000${i}`, awardDate: new Date(awardDate), slug: `demo0${i}`, ownerId: owner.id, status: "PUBLISHED", paidAt: new Date(), publishedAt: new Date() },
  });
}
console.log("Sample certificates at /c/demo00, /c/demo01, /c/demo02");
await db.$disconnect();
