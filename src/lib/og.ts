import "server-only";
import path from "node:path";
import { createHash } from "node:crypto";
import { Resvg } from "@resvg/resvg-js";

const HEADLINES = [
  (n: string) => `BREAKING: ${n} Has Received an Extraordinary Appointment.`,
  () => "EXTRAORDINARY DECREE: The Academy Recognises an Unusual Achievement.",
  () => "OFFICIAL NOTICE: A New Member Has Received a Rather Unnecessary Honour.",
  () => "SPECIAL EDITION: History Records Another Completely Unnecessary Achievement.",
];

export function headlineFor(c: { slug: string; recipientName: string; title: string }) {
  const pick = createHash("sha256").update(c.slug).digest()[0] % HEADLINES.length;
  if (pick === 0) return `BREAKING: ${c.recipientName} Has Been Officially Appointed ${c.title}.`;
  return HEADLINES[pick](c.recipientName);
}

/** Changes only if the content does, so social platforms can cache the image safely. */
export const ogVersion = (c: { slug: string; recipientName: string; title: string }) =>
  createHash("sha256").update(`v1|${c.slug}|${c.recipientName}|${c.title}`).digest("hex").slice(0, 10);

const esc = (s: string) => s.replace(/[&<>"']/g, (ch) => `&#${ch.charCodeAt(0)};`);

function wrap(text: string, perLine: number, maxLines: number) {
  const words = text.split(" ").flatMap((w) => w.match(new RegExp(`.{1,${perLine}}`, "gu")) ?? []);
  const lines: string[] = [];
  for (const w of words) {
    const last = lines[lines.length - 1];
    if (last !== undefined && `${last} ${w}`.length <= perLine) lines[lines.length - 1] = `${last} ${w}`;
    else lines.push(w);
  }
  if (lines.length > maxLines) return [...lines.slice(0, maxLines - 1), `${lines[maxLines - 1].slice(0, perLine - 1)}…`];
  return lines;
}

const fontDir = path.join(process.cwd(), "assets", "fonts");
const fontFiles = ["IMFellEnglish_400Regular", "IMFellEnglish_400Regular_Italic", "EBGaramond_400Regular", "EBGaramond_600SemiBold", "NotoSerifBengali_400Regular", "NotoSerifBengali_600SemiBold"]
  .map((f) => path.join(fontDir, `${f}.ttf`));

/** A promotional teaser styled as an institutional broadsheet. It is not the certificate. */
export function renderOg(c: { slug: string; recipientName: string; title: string }) {
  const headline = headlineFor(c);
  const [size, perLine] = headline.length > 95 ? [46, 48] : [58, 37];
  const lines = wrap(headline, perLine, 4);
  const display = "IM FELL English, Noto Serif Bengali";
  const text = (x: number, y: number, s: number, body: string, extra = "") =>
    `<text x="${x}" y="${y}" font-size="${s}" font-family="${display}" text-anchor="middle" fill="#1d2a24" ${extra}>${esc(body)}</text>`;
  const top = 258 - ((lines.length - 2) * size) / 2;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
  <rect width="1200" height="630" fill="#082a22"/>
  <rect x="24" y="24" width="1152" height="582" fill="#f3ead3"/>
  <rect x="40" y="40" width="1120" height="550" fill="none" stroke="#9c7d34" stroke-width="3"/>
  <g transform="translate(70 58) scale(1.05)" fill="none" stroke="#0f3d31" stroke-width="3" stroke-linecap="round">
    <circle cx="50" cy="50" r="46"/><path d="M57 62a15 15 0 1 1 8-13c0 6-5 10-10 10s-9-4-9-8.500 3-7 6.500-7 6 2.500 6 5.500-2 4-4 4"/>
    <path d="M22 67h38c8 0 12-4 13-11l1-8c1-4 7-4 7 1 0 12-6 24-20 24H30c-4 0-7-2-8-6zM75 45l-3-9M80 45l4-9"/>
    <path d="M50 16v10M45 21h10M31 24v8M27 28h8M69 24v8M65 28h8"/>
  </g>
  ${text(600, 105, 50, "The Academy Gazette")}
  ${text(600, 142, 22, "certifiedmuggles · The Institute of Extraordinary Nonsense · A work of fiction")}
  <path d="M70 172h1060M70 179h1060" stroke="#1d2a24" stroke-width="1.500"/>
  ${lines.map((l, i) => text(600, top + i * size * 1.08, size, l)).join("")}
  ${text(600, 462, 36, `Concerning ${c.recipientName}`, 'font-style="italic"')}
  ${text(600, 500, 24, "The full particulars remain under seal.")}
  <rect x="425" y="522" width="350" height="50" fill="#8e2a22"/>
  <text x="600" y="555" font-size="27" font-family="${display}" text-anchor="middle" fill="#f3ead3">Break the seal to read it</text>
</svg>`;
  return new Resvg(svg, { font: { fontFiles, loadSystemFonts: false, defaultFontFamily: "IM FELL English" } }).render().asPng();
}
