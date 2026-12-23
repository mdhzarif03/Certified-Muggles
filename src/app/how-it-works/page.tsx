import Link from "next/link";
import { Site } from "@/components/Site";

export const metadata = { title: "How it works" };

export default function Page() {
  return (
    <Site>
      <section className="section stack max-w-2xl">
        <h1>How it works</h1>
        <h2>1. Create a certificate</h2><p>Register free and start a draft. Drafts are private to you.</p>
        <h2>2. Customise it</h2><p>Set the recipient, title, achievement, department, date and signature. The preview changes as you type.</p>
        <h2>3. Publish for ৳20</h2><p>Send ৳20 by bKash and give us the transaction ID. An administrator checks it by hand, so publication is not instant. Once you submit payment, the wording is sealed.</p>
        <h2>4. Share its magical reveal link</h2><p>Your friend opens the link, flies into the Academy, breaks a wax seal and finds their honour inside. Certificates live only on the web.</p>
        <p><Link href="/dashboard/create" className="btn btn-primary">Create Your Certificate</Link></p>
      </section>
    </Site>
  );
}
