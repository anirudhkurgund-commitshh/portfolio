"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

export const LEDGE_POSITION = new THREE.Vector3(0.4, 1.8, 0.2);

// Smooth noise function
function smoothNoise(x: number, z: number): number {
  const ix = Math.floor(x), iz = Math.floor(z);
  const fx = x - ix, fz = z - iz;
  const ux = fx * fx * (3 - 2 * fx);
  const uz = fz * fz * (3 - 2 * fz);

  const h = (a: number, b: number) => Math.sin(a * 127.1 + b * 311.7) * 0.5 + 0.5;
  return (
    h(ix, iz)     * (1-ux) * (1-uz) +
    h(ix+1, iz)   *    ux  * (1-uz) +
    h(ix, iz+1)   * (1-ux) *    uz  +
    h(ix+1, iz+1) *    ux  *    uz
  );
}

function fbm(x: number, z: number, octaves = 5): number {
  let val = 0, amp = 0.5, freq = 1, max = 0;
  for (let i = 0; i < octaves; i++) {
    val += smoothNoise(x * freq, z * freq) * amp;
    max += amp;
    amp *= 0.5;
    freq *= 2.1;
  }
  return val / max;
}

function buildMountain(size: number, segs: number): THREE.BufferGeometry {
  const geo = new THREE.BufferGeometry();
  const verts: number[] = [];
  const idxs: number[] = [];
  const uvs: number[] = [];
  const colors: number[] = [];

  for (let i = 0; i <= segs; i++) {
    for (let j = 0; j <= segs; j++) {
      const u = i / segs, v = j / segs;
      const x = (u - 0.5) * size;
      const z = (v - 0.5) * size;
      const dist = Math.sqrt(x * x + z * z);

      // Mountain profile — sharp peak
      const profile = Math.max(0, 1 - dist / (size * 0.42));
      const peak = Math.pow(profile, 1.6) * 3.2;

      // Layered noise for realism
      const n1 = fbm(x * 0.4 + 10, z * 0.4 + 10) * 0.6;
      const n2 = fbm(x * 1.2 + 5,  z * 1.2 + 5)  * 0.2;
      const n3 = fbm(x * 3.0,       z * 3.0)       * 0.08;
      const y = peak > 0.05 ? peak + (n1 + n2 + n3) * peak * 0.35 : (n1 + n2) * 0.1;

      verts.push(x, y, z);
      uvs.push(u, v);

      // Vertex colors — rock to snow gradient
      const snowLine = 0.72;
      const rockLine = 0.3;
      const h = peak > 0 ? y / 3.2 : 0;
      let r, g, b;
      if (h > snowLine) {
        const t = Math.min(1, (h - snowLine) / 0.2);
        r = 0.55 + t * 0.4; g = 0.62 + t * 0.33; b = 0.7 + t * 0.28;
      } else if (h > rockLine) {
        const t = (h - rockLine) / (snowLine - rockLine);
        r = 0.22 + t * 0.33; g = 0.26 + t * 0.36; b = 0.3 + t * 0.4;
      } else {
        r = 0.12 + h * 0.4; g = 0.15 + h * 0.4; b = 0.2 + h * 0.4;
      }
      colors.push(r, g, b);
    }
  }

  for (let i = 0; i < segs; i++) {
    for (let j = 0; j < segs; j++) {
      const a = i * (segs+1) + j;
      const b = a + 1, c = a + (segs+1), d = c + 1;
      idxs.push(a, c, b, b, c, d);
    }
  }

  geo.setAttribute("position", new THREE.Float32BufferAttribute(verts, 3));
  geo.setAttribute("uv",       new THREE.Float32BufferAttribute(uvs, 2));
  geo.setAttribute("color",    new THREE.Float32BufferAttribute(colors, 3));
  geo.setIndex(idxs);
  geo.computeVertexNormals();
  return geo;
}

export default function MountainEnvironment() {
  const mainGeo = useMemo(() => buildMountain(7, 72), []);
  const fogRef  = useRef<THREE.Mesh>(null);

  // Atmospheric fog shimmer
  useFrame(({ clock }) => {
    if (fogRef.current) {
      const mat = fogRef.current.material as THREE.MeshStandardMaterial;
      mat.opacity = 0.12 + Math.sin(clock.elapsedTime * 0.4) * 0.03;
    }
  });

  return (
    <group position={[0, -1.6, -0.5]}>
      {/* Main mountain with vertex colors */}
      <mesh geometry={mainGeo} receiveShadow castShadow>
        <meshStandardMaterial
          vertexColors
          roughness={0.88}
          metalness={0.04}
          side={THREE.FrontSide}
        />
      </mesh>

      {/* Atmospheric haze layers */}
      {[0.5, 1.0, 1.5].map((y, i) => (
        <mesh key={i} ref={i === 0 ? fogRef : undefined}
          rotation={[-Math.PI/2, 0, 0]} position={[0, y, 0]}>
          <planeGeometry args={[12, 12]} />
          <meshStandardMaterial
            color={new THREE.Color(0.04, 0.08, 0.14)}
            transparent opacity={0.1 - i * 0.02}
            depthWrite={false} side={THREE.DoubleSide}
          />
        </mesh>
      ))}

      {/* Ground */}
      <mesh rotation={[-Math.PI/2, 0, 0]} position={[0, -0.05, 0]} receiveShadow>
        <planeGeometry args={[22, 22]} />
        <meshStandardMaterial color="#0A1118" roughness={1} metalness={0} />
      </mesh>

      {/* Background ridges */}
      {[
        { p: [-4,  -0.4, -3], s: [0.55, 0.45, 0.55] },
        { p: [ 4,  -0.5, -3.5], s: [0.5, 0.4, 0.5] },
        { p: [-1.5,-0.6, -4.5], s: [0.4, 0.35, 0.4] },
        { p: [ 2.5,-0.4, -4.0], s: [0.45, 0.38, 0.45] },
      ].map(({ p, s }, i) => (
        <mesh key={i} geometry={mainGeo}
          position={p as [number,number,number]}
          scale={s as [number,number,number]}>
          <meshStandardMaterial
            color={new THREE.Color(0.06, 0.09, 0.14)}
            roughness={0.95} metalness={0}
          />
        </mesh>
      ))}

      {/* Rim light on peak */}
      <pointLight position={[0, 2.8, 0.5]} intensity={0.8} color="#6699CC" distance={5} />
    </group>
  );
}
