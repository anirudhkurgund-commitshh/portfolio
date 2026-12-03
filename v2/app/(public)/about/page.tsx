import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "About",
  description:
    "Anirudh Kurgund — a curious mind exploring technology, product development, and entrepreneurship. Computer Science student shipping real products.",
  openGraph: {
    title: "About — Anirudh Kurgund",
    description:
      "Anirudh Kurgund — a curious mind exploring technology, product development, and entrepreneurship. Computer Science student shipping real products.",
    url: "https://anirudhkurgund.dpdns.org/about",
    type: "website",
    images: [
      {
        url: "/og-default.svg",
        width: 1200,
        height: 630,
        alt: "Anirudh Kurgund — Building ideas into products.",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "About — Anirudh Kurgund",
    description:
      "Anirudh Kurgund — a curious mind exploring technology, product development, and entrepreneurship. Computer Science student shipping real products.",
  },
  alternates: {
    canonical: "https://anirudhkurgund.dpdns.org/about",
  },
};

export default function AboutPage() {
  return (
    <main className="min-h-screen">
      <h1>About Me</h1>
      <p>
        I&apos;m Anirudha — a curious mind exploring technology, product
        development, entrepreneurship and everything in between. I enjoy
        turning ideas into practical digital experiences.
      </p>
    </main>
  );
}
