"use client";

import dynamic from "next/dynamic";

const ParticleField = dynamic(() => import("./ParticleField"), {
  ssr: false,
  loading: () => null,
});

export default function HeroScene() {
  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden", filter: "contrast(1.1) brightness(1.05)" }}>
      <ParticleField />
    </div>
  );
}
