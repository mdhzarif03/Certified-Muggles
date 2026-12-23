import { Editor } from "@/components/Editor";
import { requireUser } from "@/lib/session";

export const metadata = { title: "Create certificate" };

export default async function Page() {
  await requireUser();
  const today = new Date(Date.now() + 6 * 3600_000).toISOString().slice(0, 10); // Dhaka
  return (
    <>
      <h1 className="mb-6">Draft a new honour</h1>
      <Editor initial={{ recipientName: "", title: "", description: "", department: "", signatureName: "", awardDate: today, serial: "CM-assigned-on-save", verification: "pending" }} />
    </>
  );
}
