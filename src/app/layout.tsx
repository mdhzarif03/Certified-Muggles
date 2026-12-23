import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import Script from "next/script";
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
      <head>
        <Script
          id="facebook-pixel"
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: `
              !function(f,b,e,v,n,t,s)
              {if(f.fbq)return;n=f.fbq=function(){
              n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};
              if(!f._fbq)f._fbq=n;
              n.push=n;n.loaded=!0;n.version='2.0';
              n.queue=[];t=b.createElement(e);t.async=!0;
              t.src=v;s=b.getElementsByTagName(e)[0];
              s.parentNode.insertBefore(t,s)}
              (window, document,'script',
              'https://connect.facebook.net/en_US/fbevents.js');
              fbq('init', '1198818779757155');
              fbq('track', 'PageView');
            `,
          }}
        />
      </head>
      <body>
        {children}
        <Analytics />
      </body>
    </html>
  );
}
