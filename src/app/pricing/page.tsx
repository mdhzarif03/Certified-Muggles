import { Site } from "@/components/Site";
import { FEE_NOTICE } from "@/lib/shared";

export const metadata = { title: "Pricing" };

const ROWS = [
  ["Registration", "Free"], ["Certificate creation", "Free"], ["Customisation", "Free"], ["Saving drafts", "Free"],
  ["Browsing public certificates", "Free"], ["Publishing each certificate", "৳20"], ["Sharing public URLs", "Free"],
  ["Unpublishing", "Free"], ["Republishing previously paid certificates", "Free"],
];

export default function Page() {
  return (
    <Site>
      <section className="section max-w-2xl">
        <h1>Pricing</h1>
        <p>Create as much nonsense as you like. Pay only to publish.</p>
        <ul className="ledger my-6">{ROWS.map(([a, b]) => <li key={a}><span>{a}</span><strong className={b === "Free" ? "" : "gold"}>{b}</strong></li>)}</ul>
        <p className="notice">{FEE_NOTICE}</p>
      </section>
    </Site>
  );
}
