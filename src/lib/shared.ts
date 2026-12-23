// Safe to import from both server and client code.
export const FEE_TAKA = 20;

export const FEE_NOTICE =
  "Publishing fee: ৳20. This is a one-time, non-refundable publishing fee. Deleting your certificate will not generate a refund. Previously paid certificates can be unpublished and republished without additional charges.";

export const LIMITS = {
  recipientName: 40,
  title: 70,
  description: 220,
  department: 60,
  signatureName: 40,
} as const;

export type CertificateData = {
  recipientName: string;
  title: string;
  description: string;
  department: string;
  signatureName: string;
  awardDate: string; // YYYY-MM-DD
  serial: string;
  verification: string;
};

export function formatDate(iso: string) {
  const d = new Date(`${iso}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
}

export const toData = (c: {
  recipientName: string; title: string; description: string; department: string;
  signatureName: string; awardDate: Date; serial: string; verification: string;
}): CertificateData => ({
  recipientName: c.recipientName,
  title: c.title,
  description: c.description,
  department: c.department,
  signatureName: c.signatureName,
  awardDate: c.awardDate.toISOString().slice(0, 10),
  serial: c.serial,
  verification: c.verification,
});

export const SPECIMENS: CertificateData[] = [
  {
    recipientName: "A. Specimen",
    title: "Grandmaster of Overthinking",
    description: "For analysing a two-word text message for eleven consecutive hours and arriving at seven incompatible conclusions.",
    department: "Department of Needless Deliberation",
    signatureName: "Prof. Q. Fretwell",
    awardDate: "2026-04-01",
    serial: "CM-SPECIMEN-01",
    verification: "SPEC-IMEN",
  },
  {
    recipientName: "N. Example",
    title: "Minister of Sleeping Through Alarms",
    description: "For defeating nine alarms, two relatives and one determined rooster in a single morning.",
    department: "Ministry of Horizontal Affairs",
    signatureName: "Dame Ada Snooze",
    awardDate: "2026-02-14",
    serial: "CM-SPECIMEN-02",
    verification: "SPEC-IMEN",
  },
  {
    recipientName: "R. Sample",
    title: "Supreme Snack Inspector",
    description: "For selflessly testing every biscuit in the house to make sure none of them posed a danger to others.",
    department: "Bureau of Crumbs",
    signatureName: "Sir Dunk Digestive",
    awardDate: "2026-09-09",
    serial: "CM-SPECIMEN-03",
    verification: "SPEC-IMEN",
  },
];
