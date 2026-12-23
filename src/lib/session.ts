import "server-only";
import { cache } from "react";
import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { auth } from "./auth";
import { db } from "./db";

/** The database, not the token, decides whether a session is still good. */
export const currentUser = cache(async () => {
  const session = (await auth()) as null | { uid?: string; sv?: number };
  if (!session?.uid) return null;
  const user = await db.user.findUnique({
    where: { id: session.uid },
    select: { id: true, name: true, email: true, role: true, sessionVersion: true, suspendedAt: true, showNamePublic: true },
  });
  if (!user || user.suspendedAt || user.sessionVersion !== session.sv) return null;
  return user;
});

export async function requireUser() {
  return (await currentUser()) ?? redirect("/login");
}

export async function requireAdmin() {
  const user = await requireUser();
  if (user.role !== "ADMIN") notFound();
  return user;
}

/** Depends on your host overwriting x-forwarded-for; see README. */
export async function clientIp() {
  return (await headers()).get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
}
