import { CertificateData, formatDate } from "@/lib/shared";
import { Emblem } from "./Emblem";

const fit = (s: string, base: number, comfortable: number) =>
  `${Math.max(base * 0.62, base * Math.min(1, Math.sqrt(comfortable / Math.max(1, s.length))))}cqw`;

function Corner({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 80 80" className={`cert-corner ${className}`} aria-hidden>
      <g fill="none" stroke="currentColor" strokeWidth="1.5">
        <path d="M4 76V4h72M10 62V10h52" />
        <path d="M10 34c18 0 24-6 24-24M10 24c10 0 14-4 14-14" />
        <circle cx="19" cy="19" r="3.500" fill="currentColor" />
      </g>
    </svg>
  );
}

/** The one and only certificate design. It sizes itself from its container. */
export function Certificate({ data }: { data: CertificateData }) {
  const or = (v: string, placeholder: string) => v.trim() || placeholder;
  return (
    <div className="cert-wrap">
      <article className="cert">
        <Corner className="tl" /><Corner className="tr" /><Corner className="bl" /><Corner className="br" />
        <header>
          <Emblem size="15cqw" className="cert-emblem" />
          <p className="cert-brand">certifiedmuggles</p>
          <p className="cert-descriptor">The Institute of Extraordinary Nonsense</p>
        </header>
        <div className="cert-body">
          <p className="cert-lead">hereby certifies, with a perfectly straight face, that</p>
          <h2 className="cert-name" style={{ fontSize: fit(data.recipientName, 8.6, 18) }}>{or(data.recipientName, "Recipient's Name")}</h2>
          <p className="cert-lead">is recognised as</p>
          <h3 className="cert-title" style={{ fontSize: fit(data.title, 6, 30) }}>{or(data.title, "Certificate Title")}</h3>
          <p className="cert-desc" style={{ fontSize: fit(data.description, 3.5, 140) }}>{or(data.description, "A description of the achievement, however unnecessary.")}</p>
          <p className="cert-dept">{or(data.department, "Issuing Department")}</p>
        </div>
        <footer className="cert-signing">
          <div>
            <p className="cert-value">{formatDate(data.awardDate)}</p>
            <p className="cert-label">Date of award</p>
          </div>
          <div className="cert-seal"><Emblem size="11cqw" /></div>
          <div>
            <p className="cert-signature" style={{ fontSize: fit(data.signatureName, 5, 12) }}>{or(data.signatureName, "Signature")}</p>
            <p className="cert-label">{or(data.signatureName, "Signatory")}</p>
          </div>
        </footer>
        <p className="cert-ids">No. {data.serial} · Verification {data.verification}</p>
        <p className="cert-fiction">A fictional novelty award for entertainment. Not a qualification.</p>
      </article>
    </div>
  );
}
