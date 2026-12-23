import Link from "next/link";
import { redirect } from "next/navigation";
import { ActionForm } from "@/components/ActionForm";
import { Site } from "@/components/Site";
import { loginAction } from "@/lib/actions";
import { currentUser } from "@/lib/session";

export const metadata = { title: "Sign in" };

export default async function Page() {
  if (await currentUser()) redirect("/dashboard");
  return (
    <Site>
      <section className="section mx-auto max-w-sm">
        <h1>Sign in</h1>
        <ActionForm action={loginAction} className="stack mt-4">
          <label className="field">Email<input type="email" name="email" autoComplete="email" required /></label>
          <label className="field">Password<input type="password" name="password" autoComplete="current-password" required /></label>
          <button className="btn btn-primary">Enter the Academy</button>
        </ActionForm>
        <p>New here? <Link href="/register" className="gold">Register free</Link></p>
      </section>
    </Site>
  );
}
