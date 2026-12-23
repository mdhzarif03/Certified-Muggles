import Link from "next/link";
import { redirect } from "next/navigation";
import { ActionForm } from "@/components/ActionForm";
import { Site } from "@/components/Site";
import { registerAction } from "@/lib/actions";
import { currentUser } from "@/lib/session";

export const metadata = { title: "Register" };

export default async function Page() {
  if (await currentUser()) redirect("/dashboard");
  return (
    <Site>
      <section className="section mx-auto max-w-sm">
        <h1>Enrol, free</h1>
        <ActionForm action={registerAction} className="stack mt-4">
          <label className="field">Your name<input name="name" autoComplete="name" maxLength={60} required /></label>
          <label className="field">Email<input type="email" name="email" autoComplete="email" required /></label>
          <label className="field">Password (10 characters or more)<input type="password" name="password" autoComplete="new-password" minLength={10} maxLength={72} required /></label>
          <button className="btn btn-primary">Create account</button>
        </ActionForm>
        <p>Already enrolled? <Link href="/login" className="gold">Sign in</Link></p>
      </section>
    </Site>
  );
}
