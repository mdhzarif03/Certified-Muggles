import { z } from "zod";
import { LIMITS } from "./shared";

// Strip control and text-direction override characters, collapse whitespace.
const clean = (s: string) =>
  s.replace(/[\u0000-\u001F\u007F\u200B\u202A-\u202E\u2066-\u2069]/g, " ").replace(/\s+/g, " ").trim();

const text = (label: string, max: number) =>
  z.string().transform(clean).pipe(
    z.string().min(1, `${label} is required.`).max(max, `${label} must be ${max} characters or fewer.`),
  );

export const certificateSchema = z.object({
  recipientName: text("Recipient's name", LIMITS.recipientName),
  title: text("Certificate title", LIMITS.title),
  description: text("Achievement description", LIMITS.description),
  department: text("Issuing department", LIMITS.department),
  signatureName: text("Signature name", LIMITS.signatureName),
  awardDate: z.string().regex(/^(19|20)\d\d-\d\d-\d\d$/, "Choose a valid award date.")
    .refine((s) => {
      const d = new Date(`${s}T00:00:00Z`);
      return !Number.isNaN(d.getTime()) && d.toISOString().startsWith(s);
    }, "Choose a valid award date."),
  listed: z.boolean().default(true),
});

export const registerSchema = z.object({
  name: text("Name", 60),
  email: z.string().trim().toLowerCase().email("Enter a valid email address.").max(200),
  password: z.string().min(10, "Use at least 10 characters.").max(72, "Use at most 72 characters.")
    .refine((p) => new TextEncoder().encode(p).length <= 72, "That password is too long."),
});

export const paymentSchema = z.object({
  senderNumber: z.string().trim().regex(/^01[3-9]\d{8}$/, "Enter the 11-digit bKash number you paid from."),
  trxId: z.string().trim().toUpperCase().regex(/^[A-Z0-9]{8,20}$/, "Enter the transaction ID from your bKash message."),
  acknowledged: z.literal(true, { message: "Please confirm you have read the fee notice." }),
});

export const reportSchema = text("Reason", 300);
