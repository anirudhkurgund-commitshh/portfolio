import type { Metadata } from "next";
import ContactSection from "@/components/sections/ContactSection";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Get in touch with Anirudh Kurgund — available for collaborations, project discussions, or just a conversation.",
  openGraph: {
    title: "Contact — Anirudh Kurgund",
    description:
      "Get in touch with Anirudh Kurgund — available for collaborations, project discussions, or just a conversation.",
    url: "https://anirudhkurgund.dpdns.org/contact",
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
    title: "Contact — Anirudh Kurgund",
    description:
      "Get in touch with Anirudh Kurgund — available for collaborations, project discussions, or just a conversation.",
  },
  alternates: {
    canonical: "https://anirudhkurgund.dpdns.org/contact",
  },
};

export default function ContactPage() {
  return (
    <main className="min-h-screen">
      <ContactSection />
    </main>
  );
}
