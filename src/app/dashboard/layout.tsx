import Link from "next/link";
import { Site } from "@/components/Site";
import { requireUser } from "@/lib/session";

export const metadata = { robots: { index: false } };

export default async function Layout({ children }: { children: React.ReactNode }) {
  await requireUser();
  return (
    <Site>
      <nav className="row pt-6" aria-label="Dashboard">
        <Link className="btn" href="/dashboard">Overview</Link>
        <Link className="btn" href="/dashboard/certificates">My certificates</Link>
        <Link className="btn btn-primary" href="/dashboard/create">Create certificate</Link>
        <Link className="btn" href="/dashboard/settings">Account and privacy</Link>
      </nav>
      <div className="py-8">{children}</div>
    </Site>
  );
}
