import "server-only";
import bcrypt from "bcryptjs";
import { Prisma } from "@prisma/client";
import { db } from "../db";
import { UserError } from "../errors";
import { registerSchema } from "../validation";

export async function register(input: unknown) {
  const { name, email, password } = registerSchema.parse(input);
  try {
    return await db.user.create({ data: { name, email, passwordHash: await bcrypt.hash(password, 12) } });
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002")
      throw new UserError("That email is already registered. Try signing in.");
    throw e;
  }
}

async function checkPassword(userId: string, password: string) {
  const user = await db.user.findUniqueOrThrow({ where: { id: userId } });
  if (!(await bcrypt.compare(password, user.passwordHash))) throw new UserError("That password is not correct.");
}

export async function changePassword(userId: string, current: string, next: string) {
  await checkPassword(userId, current);
  const password = registerSchema.shape.password.parse(next);
  // Bumping sessionVersion signs out every existing session.
  await db.user.update({
    where: { id: userId },
    data: { passwordHash: await bcrypt.hash(password, 12), sessionVersion: { increment: 1 } },
  });
}

/** Certificates cascade away; payments stay, with their userId set to null. */
export async function deleteAccount(userId: string, password: string) {
  await checkPassword(userId, password);
  const ids = (await db.certificate.findMany({ where: { ownerId: userId }, select: { id: true } })).map((c) => c.id);
  await db.$transaction([
    db.certificatePublication.updateMany({ where: { certificateRef: { in: ids }, endedAt: null }, data: { endedAt: new Date() } }),
    db.user.delete({ where: { id: userId } }),
  ]);
}
