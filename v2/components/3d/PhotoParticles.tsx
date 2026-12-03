"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

const ACCENT_R = 167 / 255;
const ACCENT_G = 139 / 255;
const ACCENT_B = 250 / 255;

const vertexShader = `
attribute float size;
attribute vec3 color;
varying vec3 vColor;
uniform float uTime;
uniform vec2 uMouse;
uniform float uRepelRadius;
uniform float uRepelStrength;
uniform bool uReducedMotion;

void main() {
  vColor = color;
  vec3 displaced = position;

  if (!uReducedMotion) {
    // Subtle float
    displaced.y += sin(uTime * 0.5 + position.x * 0.01) * 2.0;
    displaced.x += cos(uTime * 0.4 + position.y * 0.01) * 1.0;

    // Mouse repulsion
    vec2 diff = displaced.xy - uMouse;
    float dist = length(diff);
    if (dist < uRepelRadius && dist > 0.001) {
      float force = (uRepelRadius - dist) / uRepelRadius;
      displaced.xy += normalize(diff) * force * uRepelStrength;
    }
  }

  vec4 mvPosition = modelViewMatrix * vec4(displaced, 1.0);
  gl_PointSize = size * (500.0 / -mvPosition.z);
  gl_Position = projectionMatrix * mvPosition;
}
`;

const fragmentShader = `
varying vec3 vColor;
uniform float uOpacity;

void main() {
  vec2 xy = gl_PointCoord - vec2(0.5);
  float r = length(xy);
  if (r > 0.5) discard;
  float alpha = smoothstep(0.5, 0.2, r) * uOpacity;
  gl_FragColor = vec4(vColor, alpha);
}
`;

export default function PhotoParticles() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const reducedMotion =
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isMobile = window.innerWidth < 768;
    const sampleStep = isMobile ? 2 : 1;
    const maxParticles = isMobile ? 40000 : 120000;

    // Three.js setup
    const W = container.offsetWidth || 400;
    const H = container.offsetHeight || 500;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(50, W / H, 0.1, 2000);
    camera.position.z = 600;

    const renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: false,
      powerPreference: "high-performance",
    });
    renderer.setSize(W, H);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";

    // Uniforms
    const uniforms = {
      uTime: { value: 0 },
      uOpacity: { value: reducedMotion ? 1 : 0 },
      uMouse: { value: new THREE.Vector2(-9999, -9999) },
      uRepelRadius: { value: 60.0 },
      uRepelStrength: { value: 30.0 },
      uReducedMotion: { value: reducedMotion },
    };

    let geometry: THREE.BufferGeometry | null = null;
    let points: THREE.Points | null = null;
    let animId: number;
    let targetOpacity = reducedMotion ? 1 : 0;

    // Load image and build particles
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.src = "/anirudh.jpeg";

    img.onload = () => {
      const SAMPLE_W = 400;
      const SAMPLE_H = 500;

      const offscreen = document.createElement("canvas");
      offscreen.width = SAMPLE_W;
      offscreen.height = SAMPLE_H;
      const offCtx = offscreen.getContext("2d");
      if (!offCtx) return;
      offCtx.drawImage(img, 0, 0, SAMPLE_W, SAMPLE_H);
      const imageData = offCtx.getImageData(0, 0, SAMPLE_W, SAMPLE_H);
      const data = imageData.data;

      const positions: number[] = [];
      const colors: number[] = [];
      const sizes: number[] = [];

      const cW = container.offsetWidth || 400;
      const cH = container.offsetHeight || 500;

      for (let py = 0; py < SAMPLE_H; py += sampleStep) {
        for (let px = 0; px < SAMPLE_W; px += sampleStep) {
          const idx = (py * SAMPLE_W + px) * 4;
          const r = data[idx] / 255;
          const g = data[idx + 1] / 255;
          const b = data[idx + 2] / 255;
          const brightness = r * 0.299 + g * 0.587 + b * 0.114;

          if (brightness < 0.12) continue;
          if (positions.length / 3 >= maxParticles) break;

          // Map to world space
          const x = (px / SAMPLE_W - 0.5) * cW;
          const y = -(py / SAMPLE_H - 0.5) * cH;

          positions.push(x, y, 0);

          // Tint toward accent
          const tr = r * 0.65 + ACCENT_R * 0.35;
          const tg = g * 0.65 + ACCENT_G * 0.35;
          const tb = b * 0.65 + ACCENT_B * 0.35;
          colors.push(tr, tg, tb);

          sizes.push(1.0 + brightness * 1.5);
        }
      }

      geometry = new THREE.BufferGeometry();
      geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
      geometry.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
      geometry.setAttribute("size", new THREE.Float32BufferAttribute(sizes, 1));

      const material = new THREE.ShaderMaterial({
        vertexShader,
        fragmentShader,
        uniforms,
        transparent: true,
        depthWrite: false,
        blending: THREE.NormalBlending,
      });

      points = new THREE.Points(geometry, material);
      scene.add(points);

      targetOpacity = 1;
    };

    // Mouse tracking
    const onMouseMove = (e: MouseEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      const mx = e.clientX - rect.left;
      const my = e.clientY - rect.top;
      const cW = container.offsetWidth || 400;
      const cH = container.offsetHeight || 500;
      uniforms.uMouse.value.set(
        (mx / cW - 0.5) * cW,
        -(my / cH - 0.5) * cH
      );
    };
    const onMouseLeave = () => {
      uniforms.uMouse.value.set(-9999, -9999);
    };
    renderer.domElement.addEventListener("mousemove", onMouseMove, { passive: true });
    renderer.domElement.addEventListener("mouseleave", onMouseLeave);

    // Animation loop
    function animate() {
      animId = requestAnimationFrame(animate);
      if (!reducedMotion) {
        uniforms.uTime.value += 0.016;
        uniforms.uOpacity.value += (targetOpacity - uniforms.uOpacity.value) * 0.015;
      }
      renderer.render(scene, camera);
    }
    animate();

    // IntersectionObserver
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          targetOpacity = entry.isIntersecting ? 1 : 0;
        }
      },
      { threshold: 0.05 }
    );
    observer.observe(container);

    // ResizeObserver
    const resizeObserver = new ResizeObserver(() => {
      const nW = container.offsetWidth;
      const nH = container.offsetHeight;
      camera.aspect = nW / nH;
      camera.updateProjectionMatrix();
      renderer.setSize(nW, nH);
    });
    resizeObserver.observe(container);

    return () => {
      cancelAnimationFrame(animId);
      observer.disconnect();
      resizeObserver.disconnect();
      renderer.domElement.removeEventListener("mousemove", onMouseMove);
      renderer.domElement.removeEventListener("mouseleave", onMouseLeave);
      geometry?.dispose();
      if (points) {
        (points.material as THREE.ShaderMaterial).dispose();
      }
      renderer.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}
    />
  );
}
