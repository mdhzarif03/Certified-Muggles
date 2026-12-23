"use client";
import { useEffect, useState } from "react";

export function ShareBar({ url, text }: { url: string; text: string }) {
  const [copied, setCopied] = useState("");
  const [can, setCan] = useState({ native: false, messenger: false });
  useEffect(() => setCan({ native: "share" in navigator, messenger: /Android|iPhone|iPad/i.test(navigator.userAgent) }), []);
  const u = encodeURIComponent(url);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied("Link copied");
    } catch {
      setCopied(url);
    }
  };
  return (
    <div className="row justify-center">
      <button type="button" className="btn" onClick={copy}>Share link</button>
      <a className="btn" target="_blank" rel="noopener noreferrer" href={`https://www.facebook.com/sharer/sharer.php?u=${u}`}>Facebook</a>
      <a className="btn" target="_blank" rel="noopener noreferrer" href={`https://wa.me/?text=${encodeURIComponent(`${text} ${url}`)}`}>WhatsApp</a>
      {/* The Messenger app link only works on phones that have Messenger installed. */}
      {can.messenger && <a className="btn" href={`fb-messenger://share/?link=${u}`}>Messenger</a>}
      {can.native && <button type="button" className="btn" onClick={() => navigator.share({ url, text }).catch(() => {})}>More…</button>}
      <span role="status" className="gold w-full text-base">{copied}</span>
    </div>
  );
}
