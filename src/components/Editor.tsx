"use client";
import { useState } from "react";
import { saveCertificate } from "@/lib/actions";
import { CertificateData, LIMITS } from "@/lib/shared";
import { ActionForm } from "./ActionForm";
import { Certificate } from "./Certificate";

const FIELDS = [
  ["recipientName", "Recipient's name", "Who deserves this?"],
  ["title", "Certificate title", "Grandmaster of Overthinking"],
  ["description", "Achievement description", "For services to…"],
  ["department", "Issuing department", "Department of Needless Deliberation"],
  ["signatureName", "Signature name", "Prof. Q. Fretwell"],
] as const;

export function Editor({ initial, id, listed = true }: { initial: CertificateData; id?: string; listed?: boolean }) {
  const [data, setData] = useState(initial);
  const set = (k: keyof CertificateData, v: string) => setData((d) => ({ ...d, [k]: v }));
  return (
    <div className="editor">
      <ActionForm action={saveCertificate} className="stack">
        {id && <input type="hidden" name="id" value={id} />}
        {FIELDS.map(([k, label, placeholder]) => (
          <label key={k} className="field">
            <span>{label} <small>{data[k].length}/{LIMITS[k]}</small></span>
            {k === "description" ? (
              <textarea name={k} rows={3} required maxLength={LIMITS[k]} placeholder={placeholder} value={data[k]} onChange={(e) => set(k, e.target.value)} />
            ) : (
              <input name={k} required maxLength={LIMITS[k]} placeholder={placeholder} value={data[k]} onChange={(e) => set(k, e.target.value)} />
            )}
          </label>
        ))}
        <label className="field">
          <span>Award date</span>
          <input type="date" name="awardDate" required value={data.awardDate} onChange={(e) => set("awardDate", e.target.value)} />
        </label>
        <label className="check"><input type="checkbox" name="listed" defaultChecked={listed} /> Show in the public gallery once published</label>
        <button className="btn btn-primary">Save draft</button>
      </ActionForm>
      <aside aria-label="Live preview">
        <Certificate data={data} />
      </aside>
    </div>
  );
}
