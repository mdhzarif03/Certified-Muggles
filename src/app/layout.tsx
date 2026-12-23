import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { Analytics } from "@vercel/analytics/next";

const display = localFont({
  variable: "--f-display",
  src: [
    {
      path: "../../assets/fonts/IMFellEnglish_400Regular.ttf",
      weight: "400",
      style: "normal",
    },
    {
      path: "../../assets/fonts/IMFellEnglish_400Regular_Italic.ttf",
      weight: "400",
      style: "italic",
    },
  ],
});
const body = localFont({
  variable: "--f-body",
  src: [
    {
      path: "../../assets/fonts/EBGaramond_400Regular.ttf",
      weight: "400",
      style: "normal",
    },
    {
      path: "../../assets/fonts/EBGaramond_400Regular_Italic.ttf",
      weight: "400",
      style: "italic",
    },
    {
      path: "../../assets/fonts/EBGaramond_600SemiBold.ttf",
      weight: "600",
      style: "normal",
    },
  ],
});
const bangla = localFont({
  variable: "--f-bangla",
  preload: false,
  src: "../../assets/fonts/NotoSerifBengali_400Regular.ttf",
});
const script = localFont({
  variable: "--f-script",
  src: "../../assets/fonts/PinyonScript_400Regular.ttf",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.SITE_URL || "http://localhost:3000"),
  title: {
    default:
      "certifiedmuggles — Official Recognition for Unofficial Achievements",
    template: "%s · certifiedmuggles",
  },
  description:
    "The Institute of Extraordinary Nonsense. Fictional certificates for completely unnecessary achievements.",
};
export const viewport: Viewport = { themeColor: "#082a22" };

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${display.variable} ${body.variable} ${bangla.variable} ${script.variable}`}
    >
      <body>{children}</body>
    </html>
  );
}
