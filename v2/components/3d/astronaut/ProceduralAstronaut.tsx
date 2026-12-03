"use client";

import { useRef, useEffect } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

/**
 * ProceduralAstronaut — geometric placeholder astronaut.
 *
 * Parts: helmet, visor, torso, backpack, left/right arm, left/right leg.
 * Each part is exposed as a ref so the scroll controller can animate them.
 *
 * GLB REPLACEMENT INTERFACE:
 * To swap in a real GLB, replace this component with <AstronautGLB> that
 * accepts the same `ref` and exposes the same boneRefs structure.
 * The scroll controller (AstronautScrollTimeline) only reads:
 *   - groupRef (root position/rotation/scale)
 *   - helmetRef (head tracking)
 *   - leftArmRef / rightArmRef (arm swing)
 *   - leftLegRef / rightLegRef (leg swing)
 */

export interface AstronautRefs {
  groupRef:    React.RefObject<THREE.Group>;
  helmetRef:   React.RefObject<THREE.Group>;
  torsoRef:    React.RefObject<THREE.Group>;
  backpackRef: React.RefObject<THREE.Mesh>;
  leftArmRef:  React.RefObject<THREE.Group>;
  rightArmRef: React.RefObject<THREE.Group>;
  leftLegRef:  React.RefObject<THREE.Group>;
  rightLegRef: React.RefObject<THREE.Group>;
}

interface Props {
  refs: AstronautRefs;
  idleEnabled?: boolean;
}

// Colors
const SUIT_COLOR   = new THREE.Color("#C8D8E8");
const HELMET_COLOR = new THREE.Color("#B0C4D8");
const VISOR_COLOR  = new THREE.Color("#1A3A5C");
const DETAIL_COLOR = new THREE.Color("#8899AA");
const BACKPACK_COL = new THREE.Color("#9AAABB");

export default function ProceduralAstronaut({ refs, idleEnabled = true }: Props) {
  const timeRef = useRef(0);

  useFrame((_, delta) => {
    if (!idleEnabled) return;
    timeRef.current += delta;
    const t = timeRef.current;

    // Subtle breathing — torso scale
    if (refs.torsoRef.current) {
      refs.torsoRef.current.scale.y = 1 + Math.sin(t * 1.2) * 0.012;
    }
    // Helmet micro-movement (idle look-around override only when no cursor)
    if (refs.helmetRef.current) {
      refs.helmetRef.current.rotation.y += (Math.sin(t * 0.3) * 0.05 - refs.helmetRef.current.rotation.y) * 0.02;
    }
  });

  return (
    <group ref={refs.groupRef} position={[0, 0, 0]}>
      {/* ── Torso ────────────────────────────────────────────────────── */}
      <group ref={refs.torsoRef} position={[0, 0, 0]}>
        <mesh castShadow>
          <capsuleGeometry args={[0.22, 0.38, 8, 16]} />
          <meshStandardMaterial color={SUIT_COLOR} roughness={0.6} metalness={0.1} />
        </mesh>

        {/* Chest detail — panel lines */}
        <mesh position={[0, 0.05, 0.22]}>
          <boxGeometry args={[0.28, 0.22, 0.02]} />
          <meshStandardMaterial color={DETAIL_COLOR} roughness={0.5} metalness={0.2} />
        </mesh>

        {/* Backpack */}
        <mesh ref={refs.backpackRef} position={[0, 0.05, -0.24]} castShadow>
          <boxGeometry args={[0.26, 0.32, 0.12]} />
          <meshStandardMaterial color={BACKPACK_COL} roughness={0.5} metalness={0.15} />
        </mesh>
        {/* Jetpack nozzles */}
        {[-0.08, 0.08].map((x, i) => (
          <mesh key={i} position={[x, -0.12, -0.3]}>
            <cylinderGeometry args={[0.025, 0.035, 0.1, 8]} />
            <meshStandardMaterial color={DETAIL_COLOR} roughness={0.4} metalness={0.4} />
          </mesh>
        ))}
      </group>

      {/* ── Helmet ───────────────────────────────────────────────────── */}
      <group ref={refs.helmetRef} position={[0, 0.52, 0]}>
        {/* Outer helmet */}
        <mesh castShadow>
          <sphereGeometry args={[0.26, 24, 24]} />
          <meshStandardMaterial color={HELMET_COLOR} roughness={0.3} metalness={0.2} />
        </mesh>
        {/* Visor */}
        <mesh position={[0, -0.02, 0.14]}>
          <sphereGeometry args={[0.21, 20, 20, 0, Math.PI * 2, 0, Math.PI * 0.6]} />
          <meshStandardMaterial
            color={VISOR_COLOR}
            roughness={0.0}
            metalness={0.9}
            transparent
            opacity={0.75}
            side={THREE.DoubleSide}
          />
        </mesh>
        {/* Helmet ring */}
        <mesh position={[0, -0.2, 0]}>
          <torusGeometry args={[0.24, 0.025, 8, 32]} />
          <meshStandardMaterial color={DETAIL_COLOR} roughness={0.4} metalness={0.3} />
        </mesh>
      </group>

      {/* ── Left Arm ─────────────────────────────────────────────────── */}
      <group ref={refs.leftArmRef} position={[-0.3, 0.12, 0]}>
        {/* Upper arm */}
        <mesh castShadow position={[0, -0.12, 0]}>
          <capsuleGeometry args={[0.07, 0.2, 6, 10]} />
          <meshStandardMaterial color={SUIT_COLOR} roughness={0.6} metalness={0.1} />
        </mesh>
        {/* Forearm */}
        <mesh castShadow position={[0, -0.35, 0]}>
          <capsuleGeometry args={[0.06, 0.18, 6, 10]} />
          <meshStandardMaterial color={SUIT_COLOR} roughness={0.6} metalness={0.1} />
        </mesh>
        {/* Glove */}
        <mesh position={[0, -0.52, 0]}>
          <sphereGeometry args={[0.07, 10, 10]} />
          <meshStandardMaterial color={DETAIL_COLOR} roughness={0.5} metalness={0.1} />
        </mesh>
      </group>

      {/* ── Right Arm ────────────────────────────────────────────────── */}
      <group ref={refs.rightArmRef} position={[0.3, 0.12, 0]}>
        <mesh castShadow position={[0, -0.12, 0]}>
          <capsuleGeometry args={[0.07, 0.2, 6, 10]} />
          <meshStandardMaterial color={SUIT_COLOR} roughness={0.6} metalness={0.1} />
        </mesh>
        <mesh castShadow position={[0, -0.35, 0]}>
          <capsuleGeometry args={[0.06, 0.18, 6, 10]} />
          <meshStandardMaterial color={SUIT_COLOR} roughness={0.6} metalness={0.1} />
        </mesh>
        <mesh position={[0, -0.52, 0]}>
          <sphereGeometry args={[0.07, 10, 10]} />
          <meshStandardMaterial color={DETAIL_COLOR} roughness={0.5} metalness={0.1} />
        </mesh>
      </group>

      {/* ── Left Leg ─────────────────────────────────────────────────── */}
      <group ref={refs.leftLegRef} position={[-0.13, -0.42, 0]}>
        <mesh castShadow position={[0, -0.18, 0]}>
          <capsuleGeometry args={[0.09, 0.28, 6, 10]} />
          <meshStandardMaterial color={SUIT_COLOR} roughness={0.6} metalness={0.1} />
        </mesh>
        {/* Lower leg */}
        <mesh castShadow position={[0, -0.48, 0]}>
          <capsuleGeometry args={[0.08, 0.24, 6, 10]} />
          <meshStandardMaterial color={SUIT_COLOR} roughness={0.6} metalness={0.1} />
        </mesh>
        {/* Boot */}
        <mesh position={[0, -0.68, 0.04]}>
          <boxGeometry args={[0.14, 0.1, 0.22]} />
          <meshStandardMaterial color={DETAIL_COLOR} roughness={0.5} metalness={0.15} />
        </mesh>
      </group>

      {/* ── Right Leg ────────────────────────────────────────────────── */}
      <group ref={refs.rightLegRef} position={[0.13, -0.42, 0]}>
        <mesh castShadow position={[0, -0.18, 0]}>
          <capsuleGeometry args={[0.09, 0.28, 6, 10]} />
          <meshStandardMaterial color={SUIT_COLOR} roughness={0.6} metalness={0.1} />
        </mesh>
        <mesh castShadow position={[0, -0.48, 0]}>
          <capsuleGeometry args={[0.08, 0.24, 6, 10]} />
          <meshStandardMaterial color={SUIT_COLOR} roughness={0.6} metalness={0.1} />
        </mesh>
        <mesh position={[0, -0.68, 0.04]}>
          <boxGeometry args={[0.14, 0.1, 0.22]} />
          <meshStandardMaterial color={DETAIL_COLOR} roughness={0.5} metalness={0.15} />
        </mesh>
      </group>
    </group>
  );
}
