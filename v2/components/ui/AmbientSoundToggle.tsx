"use client";

import { useEffect, useRef, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";

const STORAGE_KEY = "ambient-sound-enabled";
const FADE_DURATION = 0.5; // seconds

/**
 * AmbientSoundToggle
 *
 * Fixed bottom-right button that plays a subtle ambient drone via Web Audio API.
 * - Layered sine waves at 40 Hz, 80 Hz, 120 Hz
 * - Filtered white noise (low-pass at 400 Hz)
 * - Master gain 0.05
 * - 0.5 s fade in/out (skipped when prefers-reduced-motion)
 * - State persisted in localStorage; starts muted by default
 */
export default function AmbientSoundToggle() {
  const [active, setActive] = useState(false);
  const [mounted, setMounted] = useState(false);

  const ctxRef = useRef<AudioContext | null>(null);
  const masterRef = useRef<GainNode | null>(null);
  const nodesRef = useRef<AudioNode[]>([]);
  const startedRef = useRef(false);

  // Hydration guard: read localStorage only on client
  useEffect(() => {
    setMounted(true);
    const stored = localStorage.getItem(STORAGE_KEY);
    // Default muted — only activate if explicitly saved as "true"
    if (stored === "true") {
      setActive(true);
    }
  }, []);

  // Respect prefers-reduced-motion for fade
  const prefersReduced =
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const buildAudio = () => {
    if (ctxRef.current) return; // already built

    const ctx = new AudioContext();
    ctxRef.current = ctx;

    const master = ctx.createGain();
    master.gain.setValueAtTime(0, ctx.currentTime);
    master.connect(ctx.destination);
    masterRef.current = master;

    const nodes: AudioNode[] = [];

    // Layered sine drones
    for (const freq of [40, 80, 120]) {
      const osc = ctx.createOscillator();
      const oscGain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = freq;
      // Slight detuning per layer for warmth
      osc.detune.value = (freq / 40 - 1) * 3;
      oscGain.gain.value = freq === 40 ? 0.6 : freq === 80 ? 0.3 : 0.15;
      osc.connect(oscGain);
      oscGain.connect(master);
      osc.start();
      nodes.push(osc, oscGain);
    }

    // Filtered white noise
    const bufferSize = ctx.sampleRate * 2; // 2 s loop
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 400;
    filter.Q.value = 0.5;

    const noiseGain = ctx.createGain();
    noiseGain.gain.value = 0.08;

    noise.connect(filter);
    filter.connect(noiseGain);
    noiseGain.connect(master);
    noise.start();
    nodes.push(noise, filter, noiseGain);

    nodesRef.current = nodes;
  };

  const fadeIn = () => {
    const ctx = ctxRef.current;
    const master = masterRef.current;
    if (!ctx || !master) return;
    if (prefersReduced) {
      master.gain.setValueAtTime(0.05, ctx.currentTime);
    } else {
      master.gain.cancelScheduledValues(ctx.currentTime);
      master.gain.setValueAtTime(master.gain.value, ctx.currentTime);
      master.gain.linearRampToValueAtTime(0.05, ctx.currentTime + FADE_DURATION);
    }
  };

  const fadeOut = () => {
    const ctx = ctxRef.current;
    const master = masterRef.current;
    if (!ctx || !master) return;
    if (prefersReduced) {
      master.gain.setValueAtTime(0, ctx.currentTime);
    } else {
      master.gain.cancelScheduledValues(ctx.currentTime);
      master.gain.setValueAtTime(master.gain.value, ctx.currentTime);
      master.gain.linearRampToValueAtTime(0, ctx.currentTime + FADE_DURATION);
    }
  };

  // React to active state changes
  useEffect(() => {
    if (!mounted) return;

    if (active) {
      buildAudio();
      // Resume suspended context (browser autoplay policy)
      if (ctxRef.current && ctxRef.current.state === "suspended") {
        ctxRef.current.resume();
      }
      if (!startedRef.current) {
        startedRef.current = true;
      }
      fadeIn();
    } else {
      if (startedRef.current) {
        fadeOut();
      }
    }

    localStorage.setItem(STORAGE_KEY, String(active));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, mounted]);

  const toggle = () => setActive((prev) => !prev);

  // Don't render until client hydrated (avoids SSR mismatch)
  if (!mounted) return null;

  return (
    <div
      style={{
        position: "fixed",
        bottom: "1.5rem",
        right: "1.5rem",
        zIndex: 90,
      }}
    >
      <button
        onClick={toggle}
        aria-label={active ? "Mute ambient sound" : "Enable ambient sound"}
        title="Ambient sound"
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          width: "40px",
          height: "40px",
          borderRadius: "50%",
          border: "1px solid rgba(241,240,232,0.08)",
          backgroundColor: "rgba(17,19,21,0.6)",
          backdropFilter: "blur(8px)",
          color: active ? "rgba(182,240,156,0.8)" : "rgba(241,240,232,0.3)",
          cursor: "pointer",
          transition: "color 0.2s, border-color 0.2s",
          outline: "none",
        }}
      >
        {active ? (
          <Volume2 size={16} strokeWidth={1.5} aria-hidden="true" />
        ) : (
          <VolumeX size={16} strokeWidth={1.5} aria-hidden="true" />
        )}
      </button>
    </div>
  );
}
