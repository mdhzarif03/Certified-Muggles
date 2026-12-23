import Link from "next/link";
import { Certificate } from "@/components/Certificate";
import { Decree } from "@/components/Decree";
import { Site } from "@/components/Site";
import { listPublic } from "@/lib/services/certificates";
import { FEE_NOTICE, SPECIMENS } from "@/lib/shared";

export const dynamic = "force-dynamic";

export default async function Home() {
  const recent = await listPublic({ take: 6 });
  return (
    <Site>
      <section className="section grid items-center gap-10 md:grid-cols-[1.25fr_1fr]">
        <div className="stack">
          <p className="eyebrow">The Institute of Extraordinary Nonsense</p>
          <h1>Some achievements deserve recognition. Even the completely unnecessary ones.</h1>
          <p>Welcome to the Institute of Extraordinary Nonsense. Create your own official-looking recognition for unofficial achievements.</p>
          <div className="row">
            <Link href="/dashboard/create" className="btn btn-primary">Create Your Certificate</Link>
            <Link href="#academy" className="btn">Explore the Academy</Link>
          </div>
          <p><Link href="/specimen" className="gold">Open a specimen letter and watch the reveal →</Link></p>
        </div>
        <div className="mx-auto w-full max-w-sm rotate-2"><Certificate data={SPECIMENS[0]} /></div>
      </section>

      <section className="section">
        <h2>How it works</h2>
        <ol className="mt-6 grid list-none gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {[
            ["Create", "Name your recipient and the achievement. It takes about a minute."],
            ["Customise", "Six details are yours. The crest and design stay gloriously official."],
            ["Publish for ৳20", "Pay once by bKash. We verify it by hand."],
            ["Share the magic", "Send the link. Your friend receives a sealed letter, not a picture."],
          ].map(([t, d], i) => (
            <li key={t} className="panel"><p className="gold text-3xl font-(family-name:--display)">{["I", "II", "III", "IV"][i]}</p><h3>{t}</h3><p className="muted">{d}</p></li>
          ))}
        </ol>
      </section>

      <section className="section">
        <h2>Specimen honours</h2>
        <p className="muted">Invented examples from the Academy archive.</p>
        <div className="grid-cards mt-6">
          {SPECIMENS.map((s, i) => <Decree key={s.serial} {...s} href={`/specimen?n=${i}`} />)}
        </div>
      </section>

      <section className="section">
        <h2>Recently decreed</h2>
        {recent.length ? (
          <div className="grid-cards mt-6">{recent.map((c) => <Decree key={c.slug} {...c} href={`/c/${c.slug}`} />)}</div>
        ) : (
          <p className="mt-3">No decrees have been published yet. History awaits its first overthinker.</p>
        )}
        <p className="mt-6"><Link href="/explore" className="btn">See the whole gallery</Link></p>
      </section>

      <section className="section">
        <h2>One fee, once</h2>
        <p>Accounts, drafts and sharing are free. Publishing each certificate costs <strong className="gold">৳20</strong>. No subscription.</p>
        <p className="notice mt-4">{FEE_NOTICE}</p>
      </section>

      <section id="academy" className="section">
        <h2>About the Academy</h2>
        <p className="max-w-2xl">Founded by nobody in particular, at a time nobody wrote down, the Institute exists to take completely unserious achievements extremely seriously. Our motto is <em>Festina Nihil</em>: hurry at nothing. Our crest is a snail, who has never once been early.</p>
        <p className="mt-4"><Link href="/about" className="gold">Read more about us →</Link></p>
      </section>
    </Site>
  );
}
