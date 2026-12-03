"use client";

import { useRef, useEffect, useState, useCallback } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import ProceduralAstronaut, { type AstronautRefs } from "./ProceduralAstronaut";
import MountainEnvironment, { LEDGE_POSITION } from "./MountainEnvironment";

gsap.registerPlugin(ScrollTrigger);

// ── Animation state machine ────────────────────────────────────────────────
type AstronautState =
  | "idle"
  | "floating"
  | "walking"
  | "jumping"
  | "flying"
  | "landing"
  | "sitting";

// ── Scroll positions (normalized 0-1 across the full page) ────────────────
// These map to actual section scroll positions.
// Adjust if section order changes.
const SCROLL_TIMELINE = [
  { progress: 0.00, state: "idle"     as AstronautState, pos: [1.8, -0.5, 0],  rot: [0, -0.3, 0]  },
  { progress: 0.08, state: "floating" as AstronautState, pos: [1.4, 0.2, 0],   rot: [0, -0.2, 0]  },
  { progress: 0.18, state: "walking"  as AstronautState, pos: [1.2, -0.3, 0],  rot: [0, 0.1, 0]   },
  { progress: 0.30, state: "jumping"  as AstronautState, pos: [1.0, 0.5, 0],   rot: [0.1, 0.2, 0] },
  { progress: 0.42, state: "flying"   as AstronautState, pos: [0.8, 0.8, 0],   rot: [-0.2, 0.3, 0]},
  { progress: 0.60, state: "floating" as AstronautState, pos: [0.6, 0.2, 0],   rot: [0, 0.1, 0]   },
  { progress: 0.75, state: "landing"  as AstronautState, pos: [0.3, -0.1, 0],  rot: [0, 0, 0]     },
  { progress: 0.88, state: "sitting"  as AstronautState, pos: [0.4, 0.3, 0.2], rot: [0, -0.2, 0]  },
  { progress: 1.00, state: "sitting"  as AstronautState, pos: [0.4, 0.3, 0.2], rot: [0, -0.2, 0]  },
];

// ── Cursor-driven head tracking ────────────────────────────────────────────
function HeadTracker({ helmetRef, enabled }: { helmetRef: React.RefObject<THREE.Group>; enabled: boolean }) {
  const { camera } = useThree();
  const targetRot = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      if (!enabled) return;
      const nx = (e.clientX / window.innerWidth - 0.5) * 2;
      const ny = (e.clientY / window.innerHeight - 0.5) * 2;
      targetRot.current = { x: ny * -0.3, y: nx * 0.4 };
    };
    window.addEventListener("mousemove", onMove, { passive: true });
    return () => window.removeEventListener("mousemove", onMove);
  }, [enabled]);

  useFrame(() => {
    if (!helmetRef.current || !enabled) return;
    helmetRef.current.rotation.x += (targetRot.current.x - helmetRef.current.rotation.x) * 0.08;
    helmetRef.current.rotation.y += (targetRot.current.y - helmetRef.current.rotation.y) * 0.08;
  });

  return null;
}

// ── Walking/flying procedural animation ───────────────────────────────────
function AnimationDriver({
  refs,
  stateRef,
}: {
  refs: AstronautRefs;
  stateRef: React.RefObject<AstronautState>;
}) {
  const t = useRef(0);

  useFrame((_, delta) => {
    t.current += delta;
    const state = stateRef.current ?? "idle";
    const time = t.current;

    // Leg swing
    const legSwing = state === "walking" ? Math.sin(time * 5) * 0.4
                   : state === "flying"  ? Math.sin(time * 3) * 0.1
                   : state === "sitting" ? 0.1 + Math.sin(time * 1.2) * 0.08
                   : 0;

    if (refs.leftLegRef.current)  refs.leftLegRef.current.rotation.x  =  legSwing;
    if (refs.rightLegRef.current) refs.rightLegRef.current.rotation.x  = -legSwing;

    // Arm swing
    const armSwing = state === "walking" ? Math.sin(time * 5) * 0.3
                   : state === "flying"  ? -0.4
                   : 0;
    if (refs.leftArmRef.current)  refs.leftArmRef.current.rotation.x  = -armSwing;
    if (refs.rightArmRef.current) refs.rightArmRef.current.rotation.x  =  armSwing;

    // Sitting leg angle
    if (state === "sitting") {
      if (refs.leftLegRef.current)  refs.leftLegRef.current.rotation.x  = 1.4 + Math.sin(time * 1.2) * 0.08;
      if (refs.rightLegRef.current) refs.rightLegRef.current.rotation.x = 1.4 + Math.sin(time * 1.2 + 0.5) * 0.08;
    }

    // Flying tilt — torso leans forward
    if (refs.torsoRef.current) {
      const targetTilt = state === "flying" ? -0.3 : 0;
      refs.torsoRef.current.rotation.x += (targetTilt - refs.torsoRef.current.rotation.x) * 0.05;
    }

    // Jetpack exhaust glow (via backpack emissive — toggled by state)
    if (refs.backpackRef.current) {
      const mat = (refs.backpackRef.current as THREE.Mesh).material as THREE.MeshStandardMaterial;
      const targetEmissive = state === "flying" ? 0.4 : 0;
      mat.emissiveIntensity += (targetEmissive - mat.emissiveIntensity) * 0.08;
      mat.emissive.set("#4488FF");
    }
  });

  return null;
}

// ── Jetpack exhaust particles ──────────────────────────────────────────────
function JetpackParticles({ active }: { active: boolean }) {
  const meshRef = useRef<THREE.Points>(null);
  const posArr = useMemo(() => {
    const arr = new Float32Array(60 * 3);
    for (let i = 0; i < 60; i++) {
      arr[i * 3]     = (Math.random() - 0.5) * 0.15;
      arr[i * 3 + 1] = -Math.random() * 0.5;
      arr[i * 3 + 2] = -0.3 + (Math.random() - 0.5) * 0.1;
    }
    return arr;
  }, []);

  useFrame((_, delta) => {
    if (!meshRef.current || !active) return;
    const pos = meshRef.current.geometry.attributes.position.array as Float32Array;
    for (let i = 0; i < 60; i++) {
      pos[i * 3 + 1] -= delta * 1.5;
      if (pos[i * 3 + 1] < -0.8) pos[i * 3 + 1] = 0;
    }
    meshRef.current.geometry.attributes.position.needsUpdate = true;
    meshRef.current.visible = active;
  });

  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(posArr, 3));
    return g;
  }, [posArr]);

  return (
    <points ref={meshRef} geometry={geo} visible={active}>
      <pointsMaterial color="#4488FF" size={0.025} transparent opacity={0.6} depthWrite={false} />
    </points>
  );
}

// ── Background space particles ─────────────────────────────────────────────
function SpaceParticles() {
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const count = 300;
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3]     = (Math.random() - 0.5) * 12;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 10;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 8 - 2;
    }
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    return g;
  }, []);

  return (
    <points geometry={geo}>
      <pointsMaterial color="#B6D0F0" size={0.015} transparent opacity={0.5} depthWrite={false} />
    </points>
  );
}

// ── Main scene component (inside Canvas) ──────────────────────────────────
import { useMemo } from "react";

function SceneContent({
  refs,
  stateRef,
  showMountain,
}: {
  refs: AstronautRefs;
  stateRef: React.RefObject<AstronautState>;
  showMountain: boolean;
}) {
  const isFlying = stateRef.current === "flying";
  const isSitting = stateRef.current === "sitting";

  return (
    <>
      {/* Lighting */}
      <ambientLight intensity={0.4} />
      <directionalLight position={[3, 5, 2]} intensity={1.2} castShadow color="#E8F0FF" />
      <directionalLight position={[-2, 2, -1]} intensity={0.3} color="#4466AA" />
      <pointLight position={[0, 2, 1]} intensity={0.5} color="#6688CC" distance={6} />

      <SpaceParticles />

      {showMountain && <MountainEnvironment />}

      <ProceduralAstronaut refs={refs} idleEnabled />

      <AnimationDriver refs={refs} stateRef={stateRef} />

      <HeadTracker helmetRef={refs.helmetRef} enabled={isSitting} />

      {/* Jetpack particles — attached to astronaut position */}
      <group ref={refs.groupRef}>
        <JetpackParticles active={isFlying} />
      </group>
    </>
  );
}

// ── Root AstronautScene ────────────────────────────────────────────────────
export default function AstronautScene({ showMountain = false }: { showMountain?: boolean }) {
  const groupRef    = useRef<THREE.Group>(null);
  const helmetRef   = useRef<THREE.Group>(null);
  const torsoRef    = useRef<THREE.Group>(null);
  const backpackRef = useRef<THREE.Mesh>(null);
  const leftArmRef  = useRef<THREE.Group>(null);
  const rightArmRef = useRef<THREE.Group>(null);
  const leftLegRef  = useRef<THREE.Group>(null);
  const rightLegRef = useRef<THREE.Group>(null);
  const stateRef    = useRef<AstronautState>("idle");

  const refs: AstronautRefs = {
    groupRef, helmetRef, torsoRef, backpackRef,
    leftArmRef, rightArmRef, leftLegRef, rightLegRef,
  };

  // ── Master scroll timeline ───────────────────────────────────────────────
  useEffect(() => {
    if (!groupRef.current) return;

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: "body",
        start: "top top",
        end: "bottom bottom",
        scrub: 1.5,
        onUpdate: (self) => {
          const p = self.progress;
          // Find current state
          for (let i = SCROLL_TIMELINE.length - 1; i >= 0; i--) {
            if (p >= SCROLL_TIMELINE[i].progress) {
              stateRef.current = SCROLL_TIMELINE[i].state;
              break;
            }
          }
        },
      },
    });

    // Animate position and rotation through keyframes
    SCROLL_TIMELINE.forEach((kf, i) => {
      if (i === 0) {
        tl.set(groupRef.current!, {
          x: kf.pos[0], y: kf.pos[1], z: kf.pos[2],
          rotationX: kf.rot[0], rotationY: kf.rot[1], rotationZ: kf.rot[2],
        });
      } else {
        const prev = SCROLL_TIMELINE[i - 1];
        tl.to(groupRef.current!, {
          x: kf.pos[0], y: kf.pos[1], z: kf.pos[2],
          rotationX: kf.rot[0], rotationY: kf.rot[1], rotationZ: kf.rot[2],
          duration: kf.progress - prev.progress,
          ease: "power2.inOut",
        }, prev.progress);
      }
    });

    return () => { tl.kill(); };
  }, []);

  return (
    <Canvas
      camera={{ position: [0, 0.5, 3.5], fov: 50 }}
      shadows
      style={{
        position: "absolute",
        inset: 0,
        pointerEvents: "none",
        background: "transparent",
      }}
      gl={{ alpha: true, antialias: true }}
    >
      <SceneContent refs={refs} stateRef={stateRef} showMountain={showMountain} />
    </Canvas>
  );
}
