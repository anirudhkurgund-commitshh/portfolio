"use client";

import { useRef, useEffect, useMemo, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import ProceduralAstronaut, { type AstronautRefs } from "./ProceduralAstronaut";
import MountainEnvironment from "./MountainEnvironment";

gsap.registerPlugin(ScrollTrigger);

type AstronautState = "idle" | "floating" | "walking" | "jumping" | "flying" | "landing" | "sitting";

// Scroll keyframes — tuned to 9-section portfolio
const KF = [
  { p: 0.00, state: "idle"     , x:  1.6, y: -0.3, z: 0, rx: 0,     ry: -0.4, rz: 0 },
  { p: 0.10, state: "floating" , x:  1.3, y:  0.3, z: 0, rx: 0,     ry: -0.2, rz: 0 },
  { p: 0.22, state: "walking"  , x:  1.1, y: -0.2, z: 0, rx: 0,     ry:  0.1, rz: 0 },
  { p: 0.35, state: "jumping"  , x:  0.9, y:  0.6, z: 0, rx:  0.1,  ry:  0.2, rz: 0 },
  { p: 0.50, state: "flying"   , x:  0.7, y:  0.9, z: 0, rx: -0.25, ry:  0.3, rz: 0 },
  { p: 0.65, state: "floating" , x:  0.5, y:  0.3, z: 0, rx: 0,     ry:  0.1, rz: 0 },
  { p: 0.78, state: "landing"  , x:  0.3, y:  0.0, z: 0, rx: 0.05,  ry:  0.0, rz: 0 },
  { p: 0.90, state: "sitting"  , x:  0.3, y:  0.3, z: 0, rx: 0,     ry: -0.2, rz: 0 },
  { p: 1.00, state: "sitting"  , x:  0.3, y:  0.3, z: 0, rx: 0,     ry: -0.2, rz: 0 },
];

// ── Cursor head tracker ───────────────────────────────────────────────────
function HeadTracker({ helmetRef, stateRef }: { helmetRef: React.RefObject<THREE.Group>; stateRef: React.MutableRefObject<AstronautState> }) {
  const target = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const fn = (e: MouseEvent) => {
      target.current = {
        x: (e.clientY / window.innerHeight - 0.5) * -0.5,
        y: (e.clientX / window.innerWidth  - 0.5) *  0.6,
      };
    };
    window.addEventListener("mousemove", fn, { passive: true });
    return () => window.removeEventListener("mousemove", fn);
  }, []);

  useFrame(() => {
    if (!helmetRef.current) return;
    const r = helmetRef.current.rotation;
    // Always track, but stronger when sitting
    const factor = stateRef.current === "sitting" ? 0.1 : 0.04;
    r.x += (target.current.x - r.x) * factor;
    r.y += (target.current.y - r.y) * factor;
  });

  return null;
}

// ── Procedural animation driver ───────────────────────────────────────────
function AnimDriver({ refs, stateRef }: { refs: AstronautRefs; stateRef: React.MutableRefObject<AstronautState> }) {
  const t = useRef(0);

  useFrame((_, dt) => {
    t.current += dt;
    const s = stateRef.current;
    const time = t.current;

    // Leg swing
    let legSwing = 0;
    if (s === "walking")  legSwing = Math.sin(time * 5)   * 0.45;
    if (s === "flying")   legSwing = Math.sin(time * 2.5) * 0.12;
    if (s === "jumping")  legSwing = Math.sin(time * 3)   * 0.25;
    if (s === "sitting") {
      if (refs.leftLegRef.current)  refs.leftLegRef.current.rotation.x  = 1.5 + Math.sin(time * 1.1)       * 0.09;
      if (refs.rightLegRef.current) refs.rightLegRef.current.rotation.x = 1.5 + Math.sin(time * 1.1 + 0.6) * 0.09;
    } else {
      if (refs.leftLegRef.current)  refs.leftLegRef.current.rotation.x  =  legSwing;
      if (refs.rightLegRef.current) refs.rightLegRef.current.rotation.x = -legSwing;
    }

    // Arm swing
    let armSwing = 0;
    if (s === "walking") armSwing = Math.sin(time * 5) * 0.35;
    if (s === "flying") {
      if (refs.leftArmRef.current)  refs.leftArmRef.current.rotation.x  = -0.5;
      if (refs.rightArmRef.current) refs.rightArmRef.current.rotation.x = -0.5;
    } else {
      if (refs.leftArmRef.current)  refs.leftArmRef.current.rotation.x  = -armSwing;
      if (refs.rightArmRef.current) refs.rightArmRef.current.rotation.x  = armSwing;
    }

    // Torso lean
    if (refs.torsoRef.current) {
      const target = s === "flying" ? -0.35 : s === "jumping" ? -0.15 : 0;
      refs.torsoRef.current.rotation.x += (target - refs.torsoRef.current.rotation.x) * 0.06;
    }

    // Jetpack glow
    if (refs.backpackRef.current) {
      const mat = (refs.backpackRef.current as THREE.Mesh).material as THREE.MeshStandardMaterial;
      if (mat && mat.emissive) {
        mat.emissive.set("#3366FF");
        mat.emissiveIntensity += ((s === "flying" ? 0.6 : 0) - mat.emissiveIntensity) * 0.07;
      }
    }

    // Idle floating bob (only on group if not scroll-controlled)
    if (s === "idle" || s === "floating") {
      if (refs.groupRef.current) {
        refs.groupRef.current.position.y += (Math.sin(time * 1.5) * 0.04 - refs.groupRef.current.position.y % 0.1) * 0.01;
      }
    }
  });

  return null;
}

// ── Jetpack particles ─────────────────────────────────────────────────────
function JetParticles({ stateRef }: { stateRef: React.MutableRefObject<AstronautState> }) {
  const pts = useRef<THREE.Points>(null);
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const count = 80;
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i*3]   = (Math.random()-0.5)*0.14;
      pos[i*3+1] = -Math.random()*0.6;
      pos[i*3+2] = -0.28 + (Math.random()-0.5)*0.08;
    }
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    return g;
  }, []);

  useFrame((_, dt) => {
    if (!pts.current) return;
    const flying = stateRef.current === "flying";
    pts.current.visible = flying;
    if (!flying) return;
    const pos = pts.current.geometry.attributes.position.array as Float32Array;
    for (let i = 0; i < 80; i++) {
      pos[i*3+1] -= dt * 2.2;
      if (pos[i*3+1] < -0.9) pos[i*3+1] = 0;
    }
    pts.current.geometry.attributes.position.needsUpdate = true;
  });

  return (
    <points ref={pts} geometry={geo} visible={false}>
      <pointsMaterial color="#4488FF" size={0.022} transparent opacity={0.65} depthWrite={false} />
    </points>
  );
}

// ── Space bg particles ────────────────────────────────────────────────────
function SpaceBg() {
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const count = 400;
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i*3]   = (Math.random()-0.5)*14;
      pos[i*3+1] = (Math.random()-0.5)*10;
      pos[i*3+2] = (Math.random()-0.5)*6 - 2;
    }
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    return g;
  }, []);

  return (
    <points geometry={geo}>
      <pointsMaterial color="#A0C0E0" size={0.014} transparent opacity={0.45} depthWrite={false} />
    </points>
  );
}

// ── Scene content (inside Canvas) ────────────────────────────────────────
function Scene({ refs, stateRef, showMountain }: { refs: AstronautRefs; stateRef: React.MutableRefObject<AstronautState>; showMountain: boolean }) {
  return (
    <>
      <ambientLight intensity={0.5} />
      <directionalLight position={[3, 5, 2]} intensity={1.3} castShadow color="#E8F0FF" />
      <directionalLight position={[-2, 2, -1]} intensity={0.35} color="#3355AA" />
      <pointLight position={[0, 2, 1]} intensity={0.6} color="#6688CC" distance={6} />
      <SpaceBg />
      {showMountain && <MountainEnvironment />}
      <group ref={refs.groupRef}>
        <ProceduralAstronaut refs={refs} idleEnabled />
        <JetParticles stateRef={stateRef} />
      </group>
      <AnimDriver refs={refs} stateRef={stateRef} />
      <HeadTracker helmetRef={refs.helmetRef} stateRef={stateRef} />
    </>
  );
}

// ── Root overlay component ────────────────────────────────────────────────
export default function AstronautOverlay() {
  const groupRef    = useRef<THREE.Group>(null!);
  const helmetRef   = useRef<THREE.Group>(null!);
  const torsoRef    = useRef<THREE.Group>(null!);
  const backpackRef = useRef<THREE.Mesh>(null!);
  const leftArmRef  = useRef<THREE.Group>(null!);
  const rightArmRef = useRef<THREE.Group>(null!);
  const leftLegRef  = useRef<THREE.Group>(null!);
  const rightLegRef = useRef<THREE.Group>(null!);
  const stateRef      = useRef<AstronautState>("idle");
  const showMtnRef    = useRef(false);
  const [showMountain, setShowMountain] = useImperativeState(false);

  const refs: AstronautRefs = {
    groupRef, helmetRef, torsoRef, backpackRef,
    leftArmRef, rightArmRef, leftLegRef, rightLegRef,
  };

  // Master scroll timeline
  useEffect(() => {
    const init = () => {
      if (!groupRef.current) { setTimeout(init, 200); return; }

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: document.body,
          start: "top top",
          end:   "bottom bottom",
          scrub: 1.8,
          onUpdate(self) {
            const p = self.progress;
            for (let i = KF.length - 1; i >= 0; i--) {
              if (p >= KF[i].p) {
                stateRef.current = KF[i].state as AstronautState;
                break;
              }
            }
            const shouldShow = p > 0.82;
            if (showMtnRef.current !== shouldShow) {
              showMtnRef.current = shouldShow;
              setShowMountain(shouldShow);
            }
          },
        },
      });

      KF.forEach((kf, i) => {
        if (i === 0) {
          gsap.set(groupRef.current!, { x: kf.x, y: kf.y, z: kf.z });
          return;
        }
        const prev = KF[i - 1];
        tl.to(groupRef.current!, {
          x: kf.x, y: kf.y, z: kf.z,
          duration: kf.p - prev.p,
          ease: "power2.inOut",
        }, prev.p);
      });
    };
    setTimeout(init, 500);
    return () => ScrollTrigger.getAll().forEach(t => t.kill());
  }, [setShowMountain]);

  return (
    <div
      aria-hidden="true"
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 40,
        pointerEvents: "none",
      }}
    >
      <Canvas
        camera={{ position: [0, 0.5, 3.8], fov: 48 }}
        shadows
        gl={{ alpha: true, antialias: true }}
        style={{ width: "100%", height: "100%", background: "transparent" }}
      >
        <Scene refs={refs} stateRef={stateRef} showMountain={showMountain} />
      </Canvas>
    </div>
  );
}

// Simple state helper
function useImperativeState<T>(initial: T): [T, (v: T) => void] {
  const [state, setState] = useState(initial);
  return [state, setState];
}
