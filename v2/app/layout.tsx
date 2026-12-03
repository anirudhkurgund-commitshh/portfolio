import type { Metadata, Viewport } from "next";
import { Space_Grotesk, Playfair_Display, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { CursorClientWrapper } from "@/components/cursor/CursorClientWrapper";
import { LoadingScreen } from "@/components/animations/LoadingScreen";
import SiteNav from "@/components/ui/SiteNav";
import NoteFromMe from "@/components/ui/NoteFromMe";
import TransitionInit from "@/components/animations/TransitionInit";

const spacegrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const playfairDisplay = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: "#101C1A",
};

export const metadata: Metadata = {
  metadataBase: new URL("https://anirudhkurgund.dpdns.org"),
  title: {
    default: "Anirudh Kurgund — Building ideas into products.",
    template: "%s — Anirudh Kurgund",
  },
  description:
    "Portfolio of Anirudh Kurgund — a curious mind exploring technology, product development, and entrepreneurship.",
  openGraph: {
    title: "Anirudh Kurgund — Building ideas into products.",
    description:
      "Portfolio of Anirudh Kurgund — a curious mind exploring technology, product development, and entrepreneurship.",
    url: "https://anirudhkurgund.dpdns.org",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${spacegrotesk.variable} ${playfairDisplay.variable} ${jetbrainsMono.variable}`}
    >
      <body>
        <LoadingScreen />
        <CursorClientWrapper />
        <SiteNav />
        <NoteFromMe />
        <TransitionInit />
        {children}
      </body>
    </html>
  );
}
