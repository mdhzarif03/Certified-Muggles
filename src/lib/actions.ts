"use server";
import { AuthError } from "next-auth";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { signIn, signOut } from "./auth";
import { db } from "./db";
import { UserError } from "./errors";
import { rateLimit } from "./ratelimit";
import { clientIp, currentUser, requireAdmin, requireUser } from "./session";
import * as accounts from "./services/accounts";
import * as certs from "./services/certificates";
import * as payments from "./services/payments";
import { reportSchema } from "./validation";

export type State = { error?: string; ok?: string };

const s = (f: FormData, k: string) => String(f.get(k) ?? "");

/** Turns expected failures into messages; lets redirects and real bugs propagate. */
async function guard(fn: () => Promise<string | void>): Promise<State> {
  try {
    const ok = await fn();
    revalidatePath("/", "layout");
    return { ok: ok ?? undefined };
  } catch (e) {
    if (e instanceof UserError) return { error: e.message };
    if (e instanceof z.ZodError) return { error: e.issues[0].message };
    throw e;
  }
}

async function login(email: string, password: string) {
  try {
    await signIn("credentials", { email, password, redirectTo: "/dashboard" });
  } catch (e) {
    if (e instanceof AuthError) throw new UserError("Sign-in failed. Check your details, or wait a while if you have tried many times.");
    throw e;
  }
}

export async function registerAction(_: State, f: FormData) {
  return guard(async () => {
    await rateLimit(`register:${await clientIp()}`, 5, 3600);
    await accounts.register({ name: s(f, "name"), email: s(f, "email"), password: s(f, "password") });
    await login(s(f, "email"), s(f, "password"));
  });
}

export async function loginAction(_: State, f: FormData) {
  return guard(async () => {
    await rateLimit(`login-ip:${await clientIp()}`, 30, 900);
    await login(s(f, "email"), s(f, "password"));
  });
}

export async function logoutAction() {
  await signOut({ redirectTo: "/" });
}

export async function saveCertificate(_: State, f: FormData) {
  const user = await requireUser();
  return guard(async () => {
    await rateLimit(`save:${user.id}`, 60, 600);
    const input = {
      recipientName: s(f, "recipientName"),
      title: s(f, "title"),
      description: s(f, "description"),
      department: s(f, "department"),
      signatureName: s(f, "signatureName"),
      awardDate: s(f, "awardDate"),
      listed: f.get("listed") === "on",
    };
    const id = s(f, "id");
    if (!id) redirect(`/dashboard/certificates/${(await certs.createDraft(user.id, input)).id}?saved=1`);
    await certs.updateDraft(user.id, id, input);
    return "Draft saved.";
  });
}

export async function certificateAction(_: State, f: FormData) {
  const user = await requireUser();
  return guard(async () => {
    const id = s(f, "id");
    const intent = s(f, "intent");
    if (intent === "unpublish") {
      await certs.unpublish(user.id, id);
      return "Unpublished. The public page is now closed.";
    }
    if (intent === "republish") {
      await certs.republish(user.id, id);
      return "Published again, free of charge.";
    }
    if (intent === "listed") {
      await certs.setListed(user.id, id, f.get("listed") === "on");
      return "Gallery setting saved.";
    }
    if (intent === "delete") {
      if (f.get("confirm") !== "on") throw new UserError("Tick the box to confirm deletion.");
      await certs.deleteCertificate(user.id, id);
      redirect("/dashboard/certificates");
    }
    throw new UserError("Unknown action.");
  });
}

export async function paymentAction(_: State, f: FormData) {
  const user = await requireUser();
  return guard(async () => {
    await rateLimit(`pay:${user.id}`, 10, 3600);
    await payments.submitPayment(user.id, s(f, "id"), {
      senderNumber: s(f, "senderNumber"),
      trxId: s(f, "trxId"),
      acknowledged: f.get("acknowledged") === "on",
    });
    return "Payment details submitted. Your certificate goes live once an administrator verifies them.";
  });
}

export async function profileAction(_: State, f: FormData) {
  const user = await requireUser();
  return guard(async () => {
    const name = s(f, "name").trim();
    if (!name || name.length > 60) throw new UserError("Name must be 1 to 60 characters.");
    await db.user.update({ where: { id: user.id }, data: { name } });
    return "Saved.";
  });
}

export async function privacyAction(_: State, f: FormData) {
  const user = await requireUser();
  return guard(async () => {
    await db.user.update({ where: { id: user.id }, data: { showNamePublic: f.get("showNamePublic") === "on" } });
    return "Privacy settings saved.";
  });
}

export async function passwordAction(_: State, f: FormData) {
  const user = await requireUser();
  return guard(async () => {
    await rateLimit(`pw:${user.id}`, 5, 900);
    await accounts.changePassword(user.id, s(f, "current"), s(f, "next"));
    await signOut({ redirectTo: "/login" });
  });
}

export async function deleteAccountAction(_: State, f: FormData) {
  const user = await requireUser();
  return guard(async () => {
    await rateLimit(`pw:${user.id}`, 5, 900);
    if (f.get("confirm") !== "on") throw new UserError("Tick the box to confirm.");
    await accounts.deleteAccount(user.id, s(f, "password"));
    await signOut({ redirectTo: "/" });
  });
}

export async function reportAction(_: State, f: FormData) {
  return guard(async () => {
    const viewer = await currentUser();
    await rateLimit(`report:${viewer?.id ?? (await clientIp())}`, 5, 3600);
    const cert = await certs.findPublic(s(f, "slug"));
    if (!cert) throw new UserError("Certificate not found.");
    await db.report.create({ data: { certificateId: cert.id, reason: reportSchema.parse(s(f, "reason")) } });
    return "Thank you. A moderator will look at it.";
  });
}

export async function adminAction(_: State, f: FormData) {
  const admin = await requireAdmin();
  return guard(async () => {
    const id = s(f, "id");
    const intent = s(f, "intent");
    const log = (action: string) => db.adminAuditLog.create({ data: { adminId: admin.id, action, targetId: id } });
    if (intent === "approve" || intent === "reject") {
      await payments.reviewPayment(admin.id, id, intent === "approve", s(f, "note"));
      return intent === "approve" ? "Approved and published." : "Rejected.";
    }
    if (intent === "remove") {
      await db.certificate.update({ where: { id }, data: { removedAt: new Date(), status: "UNPUBLISHED" } });
      await db.certificatePublication.updateMany({ where: { certificateRef: id, endedAt: null }, data: { endedAt: new Date() } });
      await db.report.updateMany({ where: { certificateId: id, resolvedAt: null }, data: { resolvedAt: new Date() } });
    } else if (intent === "restore") {
      await db.certificate.update({ where: { id }, data: { removedAt: null } });
    } else if (intent === "suspend" || intent === "unsuspend") {
      if (id === admin.id) throw new UserError("You cannot suspend yourself.");
      await db.user.update({ where: { id }, data: { suspendedAt: intent === "suspend" ? new Date() : null } });
      if (intent === "suspend")
        await db.certificate.updateMany({ where: { ownerId: id, status: "PUBLISHED" }, data: { status: "UNPUBLISHED" } });
    } else if (intent === "dismiss") {
      await db.report.update({ where: { id }, data: { resolvedAt: new Date() } });
    } else throw new UserError("Unknown action.");
    await log(intent);
    return "Done.";
  });
}
