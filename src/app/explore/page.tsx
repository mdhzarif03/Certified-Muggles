import Link from "next/link";
import { Decree } from "@/components/Decree";
import { Site } from "@/components/Site";
import { listPublic } from "@/lib/services/certificates";

export const metadata = { title: "Explore certificates" };

export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const p = await searchParams;
  const q = p.q ?? "";
  const sort = p.sort === "popular" ? "popular" : "recent";
  const page = Math.min(500, Math.max(1, Number.parseInt(p.page ?? "1", 10) || 1));
  const rows = await listPublic({ q, sort, take: 25, skip: (page - 1) * 24 });
  const href = (n: number) => `/explore?${new URLSearchParams({ q, sort, page: String(n) })}`;
  return (
    <Site>
      <section className="section">
        <h1>The public record</h1>
        <form className="row my-6">
          <input name="q" defaultValue={q} maxLength={60} placeholder="Search names, titles, departments" aria-label="Search" className="max-w-sm" />
          <select name="sort" defaultValue={sort} aria-label="Sort" style={{ width: "auto" }}>
            <option value="recent">Recently published</option>
            <option value="popular">Most opened</option>
          </select>
          <button className="btn">Search</button>
        </form>
        {rows.length ? (
          <div className="grid-cards">
            {rows.slice(0, 24).map((c) => (
              <Decree key={c.slug} {...c} href={`/c/${c.slug}`} note={sort === "popular" ? `Opened by ${c.viewCount} visitor-days` : undefined} />
            ))}
          </div>
        ) : (
          <p>Nothing matches. Perhaps you should be the one to award it.</p>
        )}
        <div className="row mt-8">
          {page > 1 && <Link className="btn" href={href(page - 1)}>Previous</Link>}
          {rows.length > 24 && <Link className="btn" href={href(page + 1)}>Next</Link>}
        </div>
      </section>
    </Site>
  );
}
