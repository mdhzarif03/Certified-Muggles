import Link from "next/link";
import { logoutAction } from "@/lib/actions";
import { currentUser } from "@/lib/session";
import { Emblem } from "./Emblem";

export async function Site({ children }: { children: React.ReactNode }) {
  const user = await currentUser();
  return (
    <>
      <header className="site-header">
        <nav className="shell">
          <Link href="/" className="brand"><Emblem size={36} /> certifiedmuggles</Link>
          <Link href="/explore">Explore</Link>
          <Link href="/how-it-works">How it works</Link>
          <Link href="/pricing">Pricing</Link>
          <Link href="/about">About</Link>
          {user ? (
            <>
              <Link href="/dashboard">My desk</Link>
              {user.role === "ADMIN" && <Link href="/admin">Admin</Link>}
              <form action={logoutAction}><button className="cursor-pointer">Sign out</button></form>
            </>
          ) : (
            <Link href="/login">Sign in</Link>
          )}
        </nav>
      </header>
      <main className="shell">{children}</main>
      <footer className="shell section muted text-center text-base">
        <p>certifiedmuggles is an independent entertainment project. Its awards are fictional novelties and are not academic, professional or official credentials.</p>
        <p>Not affiliated with any school, news organisation, film or book franchise. · <Link href="/verify">Check a verification reference</Link></p>
      </footer>
    </>
  );
}
