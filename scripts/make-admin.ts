import { db } from "../src/lib/db";

const email = process.argv[2]?.trim().toLowerCase();
if (!email) throw new Error("Usage: npm run make-admin -- you@example.com");
await db.user.update({ where: { email }, data: { role: "ADMIN" } });
console.log(`${email} is now an administrator.`);
await db.$disconnect();
