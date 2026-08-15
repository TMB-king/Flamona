import type { Metadata } from "next";
import { Fraunces, Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { VocabProvider } from "@/lib/store";

const display = Fraunces({ subsets: ["latin"], weight: ["400", "500", "600", "700"], style: ["normal", "italic"], variable: "--font-display", display: "swap" });
const sans = Inter({ subsets: ["latin"], weight: ["300", "400", "500", "600", "700"], variable: "--font-sans", display: "swap" });
const mono = JetBrains_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-mono", display: "swap" });

export const metadata: Metadata = {
  title: "Flamona — Learn English, word by word",
  description: "A quiet, beautiful place to master advanced English vocabulary — audio, flashcards, quizzes and spaced review.",
};

const themeScript = `(function(){try{var t=localStorage.getItem('vw_theme');if(t==='dark')document.documentElement.classList.add('dark');var f=localStorage.getItem('vw_font'),M={inter:"'Inter',system-ui,sans-serif",system:"system-ui,-apple-system,'Segoe UI',Roboto,sans-serif",serif:"var(--font-display),Georgia,serif",mono:"var(--font-mono),ui-monospace,monospace"};if(f&&M[f])document.body&&(document.body.style.fontFamily=M[f]);}catch(e){}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${sans.variable} ${mono.variable}`} suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: themeScript }} /></head>
      <body>
        <VocabProvider>{children}</VocabProvider>
      </body>
    </html>
  );
}
