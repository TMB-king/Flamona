import type { Metadata } from "next";
import { Fraunces, Montserrat, DM_Mono } from "next/font/google";
import "./globals.css";
import { VocabProvider } from "@/lib/store";
import Pomo from "@/components/Pomo";
import OwlPlea from "@/components/OwlPlea";
import RadioProvider from "@/components/radio/RadioProvider";

const display = Fraunces({ subsets: ["latin"], weight: ["400", "500", "600", "700"], style: ["normal", "italic"], variable: "--font-display", display: "swap" });
const sans = Montserrat({ subsets: ["latin"], weight: ["300", "400", "500", "600", "700", "800"], style: ["normal", "italic"], variable: "--font-sans", display: "swap" });
const mono = DM_Mono({ subsets: ["latin"], weight: ["300", "400", "500"], variable: "--font-mono", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL("https://flamona.app"),
  title: "Flamona · Lifelong Learning",
  description: "Learn English one stop at a time. A road of lessons and games, an AI tutor in every lesson, IELTS speaking mocks, and a clock that keeps you honest. Made in Uzbekistan.",
  keywords: ["Flamona", "learn English", "ingliz tili", "IELTS speaking mock", "AI tutor", "Lifelong Learning", "O'zbekiston"],
  icons: { icon: "/favicon.png", apple: "/favicon.png" },
  openGraph: {
    type: "website", siteName: "Flamona", url: "https://flamona.app",
    title: "Flamona · Lifelong Learning",
    description: "A calm place to learn English, one stop at a time. AI tutor, speaking mocks, and a road you can see.",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "Flamona · Lifelong Learning" }],
    locale: "en_US", alternateLocale: ["uz_UZ"],
  },
  twitter: { card: "summary_large_image", title: "Flamona · Lifelong Learning", description: "Learn English one stop at a time.", images: ["/og.png"] },
  alternates: { canonical: "https://flamona.app" },
};

const themeScript = `(function(){try{var t=localStorage.getItem('vw_theme');if(t==='dark')document.documentElement.classList.add('dark');var f=localStorage.getItem('vw_font'),M={inter:"'Montserrat',system-ui,sans-serif",system:"system-ui,-apple-system,'Segoe UI',Roboto,sans-serif",serif:"var(--font-display),Georgia,serif",mono:"var(--font-mono),ui-monospace,monospace"};if(f&&f!=='default'&&M[f]){document.body&&(document.body.style.fontFamily=M[f]);document.documentElement.style.setProperty('--font-heading',M[f]);document.documentElement.style.setProperty('--font-display',M[f]);}}catch(e){}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${sans.variable} ${mono.variable}`} suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: themeScript }} /></head>
      <body>
        {/* RadioProvider wraps EVERYTHING, not just the (app) group: /clock,
            /lesson, /intro and /placement live outside it, and having the
            player mounted only inside (app) meant walking into the Clock tore
            the audio element down and the station went silent. */}
        <VocabProvider><RadioProvider>{children}</RadioProvider><Pomo /><OwlPlea /></VocabProvider>
        {/* Vercel Web Analytics — collects only when the toggle is on in the
            project settings; harmless (a 404 for the script) when it is off. */}
        <script defer src="/_vercel/insights/script.js" />
      </body>
    </html>
  );
}
