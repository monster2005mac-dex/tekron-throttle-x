"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

export type DioramaKind = "hub" | "nfc" | "arena" | "trophy";

interface Props {
  kind: DioramaKind;
  accentHex?: string;
  label?: string;
  sublabel?: string;
  height?: number;
}

/**
 * Real PBR-lit Three.js 3D floating-island diorama matching the Tekron 3.0
 * indigo-purple pixel-art theme. Supports interactive drag-to-orbit.
 */
export function TekronCoreScene3D({
  kind,
  accentHex = "#22d3ee",
  label = "ISLAND_NODE.3D",
  sublabel = "DRAG TO ORBIT",
  height = 240,
}: Props) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      setFallback(true);
      return;
    }

    const w = container.clientWidth || 320;
    const h = container.clientHeight || height;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, h);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, w / h, 0.1, 100);
    camera.position.set(0, 4.4, 9.6);
    camera.lookAt(0, 0.2, 0);

    const accent = new THREE.Color(accentHex);
    const purple = new THREE.Color("#8b5cf6");

    // Rich studio 3-point + hemisphere lighting for real 3D form
    scene.add(new THREE.HemisphereLight("#d8b4fe", "#1e1040", 1.3));
    const keyLight = new THREE.DirectionalLight("#f5f3ff", 2.4);
    keyLight.position.set(6, 10, 7);
    scene.add(keyLight);
    const rimLight = new THREE.DirectionalLight(accentHex, 1.8);
    rimLight.position.set(-7, 4, -6);
    scene.add(rimLight);
    const coreLight = new THREE.PointLight(accentHex, 8, 18, 1.4);
    coreLight.position.set(0, 2.2, 1.2);
    scene.add(coreLight);

    const root = new THREE.Group();
    scene.add(root);

    // Floating rocky crystal island base (solid shaded low-poly PBR)
    const rockMat = new THREE.MeshStandardMaterial({
      color: "#1e1440",
      roughness: 0.78,
      metalness: 0.22,
      flatShading: true,
    });
    const deckMat = new THREE.MeshStandardMaterial({
      color: "#312066",
      roughness: 0.55,
      metalness: 0.38,
      flatShading: true,
    });
    const accentMat = new THREE.MeshStandardMaterial({
      color: accent,
      emissive: accent,
      emissiveIntensity: 0.85,
      roughness: 0.18,
      metalness: 0.82,
    });
    const metalMat = new THREE.MeshStandardMaterial({
      color: "#433875",
      roughness: 0.3,
      metalness: 0.85,
    });
    const goldMat = new THREE.MeshStandardMaterial({
      color: "#facc15",
      emissive: "#a16207",
      emissiveIntensity: 0.35,
      roughness: 0.22,
      metalness: 0.92,
    });

    const islandBottom = new THREE.Mesh(new THREE.ConeGeometry(2.75, 2.6, 8), rockMat);
    islandBottom.rotation.x = Math.PI;
    islandBottom.position.y = -1.65;
    root.add(islandBottom);

    const islandDeck = new THREE.Mesh(new THREE.CylinderGeometry(2.85, 2.68, 0.5, 8), deckMat);
    islandDeck.position.y = -0.15;
    root.add(islandDeck);

    // Glowing bevel rim ring around deck
    const deckRim = new THREE.Mesh(
      new THREE.TorusGeometry(2.86, 0.06, 12, 40),
      new THREE.MeshBasicMaterial({ color: accent, transparent: true, opacity: 0.9 })
    );
    deckRim.rotation.x = Math.PI / 2;
    deckRim.position.y = 0.1;
    root.add(deckRim);

    // Orbiting energy ring
    const haloRing = new THREE.Mesh(
      new THREE.TorusGeometry(2.05, 0.045, 12, 48),
      new THREE.MeshBasicMaterial({ color: purple, transparent: true, opacity: 0.78 })
    );
    haloRing.position.y = 1.65;
    haloRing.rotation.x = Math.PI / 2.6;
    root.add(haloRing);

    const haloRing2 = new THREE.Mesh(
      new THREE.TorusGeometry(1.55, 0.035, 10, 44),
      new THREE.MeshBasicMaterial({ color: accent, transparent: true, opacity: 0.65 })
    );
    haloRing2.position.y = 1.65;
    haloRing2.rotation.y = Math.PI / 3;
    root.add(haloRing2);

    // Small glowing purple crystal clusters on island rim
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + 0.3;
      const r = 2.05;
      const shard = new THREE.Mesh(
        new THREE.ConeGeometry(0.18 + (i % 2) * 0.06, 0.7 + (i % 3) * 0.25, 5),
        i % 2 === 0 ? accentMat : new THREE.MeshStandardMaterial({
          color: "#a78bfa",
          emissive: "#6d28d9",
          emissiveIntensity: 0.65,
          roughness: 0.2,
          metalness: 0.7,
          flatShading: true,
        })
      );
      shard.position.set(Math.cos(a) * r, 0.35, Math.sin(a) * r);
      shard.rotation.z = Math.cos(a) * -0.22;
      shard.rotation.x = Math.sin(a) * 0.22;
      root.add(shard);
    }

    // Centerpiece hero object per site kind
    const centerObj = new THREE.Group();
    centerObj.position.y = 1.5;
    if (kind === "hub") {
      const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.95, 0), accentMat);
      const collar = new THREE.Mesh(new THREE.TorusGeometry(1.22, 0.08, 12, 6), metalMat);
      collar.rotation.x = Math.PI / 2;
      const plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.25, 0.7, 6), metalMat);
      plinth.position.y = -1.05;
      centerObj.add(core, collar, plinth);
    } else if (kind === "nfc") {
      const card = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.16, 1.35), metalMat);
      card.rotation.x = -0.35;
      const chip = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.19, 0.55), goldMat);
      chip.rotation.x = -0.35;
      chip.position.set(-0.45, 0.02, 0);
      const wave1 = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.035, 10, 32), accentMat);
      wave1.position.set(0.35, 0.75, 0);
      wave1.rotation.x = Math.PI / 2;
      const wave2 = new THREE.Mesh(new THREE.TorusGeometry(0.82, 0.025, 10, 32), accentMat);
      wave2.position.set(0.35, 1.15, 0);
      wave2.rotation.x = Math.PI / 2;
      centerObj.add(card, chip, wave1, wave2);
    } else if (kind === "trophy") {
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.95, 0.5, 6), metalMat);
      base.position.y = -1.05;
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.28, 0.85, 8), goldMat);
      stem.position.y = -0.45;
      const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.38, 1.15, 8), goldMat);
      cup.position.y = 0.45;
      const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.42, 0), accentMat);
      gem.position.y = 1.45;
      centerObj.add(base, stem, cup, gem);
    } else {
      const arch = new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.16, 12, 32, Math.PI), metalMat);
      arch.position.y = -1.35;
      const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.1, 0.25, 8), metalMat);
      pad.position.y = -1.2;
      const beacon = new THREE.Mesh(new THREE.DodecahedronGeometry(0.58, 0), accentMat);
      beacon.position.y = 0.15;
      centerObj.add(arch, pad, beacon);
    }
    root.add(centerObj);

    // Subtle rising holographic dust particles
    const pCount = 80;
    const pPos = new Float32Array(pCount * 3);
    for (let i = 0; i < pCount; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = 0.8 + Math.random() * 2.9;
      pPos[i * 3] = Math.cos(a) * r;
      pPos[i * 3 + 1] = Math.random() * 3.8 - 0.5;
      pPos[i * 3 + 2] = Math.sin(a) * r;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute("position", new THREE.BufferAttribute(pPos, 3));
    const particles = new THREE.Points(
      pGeo,
      new THREE.PointsMaterial({
        color: accentHex,
        size: 0.12,
        transparent: true,
        opacity: 0.85,
        depthWrite: false,
      })
    );
    root.add(particles);

    // Drag to orbit + inertia
    let dragging = false;
    let lastX = 0;
    let lastY = 0;
    let rotY = 0.45;
    let rotX = 0.08;
    let velY = 0.008;

    const onDown = (e: PointerEvent) => {
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
    };
    const onMove = (e: PointerEvent) => {
      if (!dragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      velY = dx * 0.01;
      rotY += velY;
      rotX = Math.max(-0.45, Math.min(0.45, rotX + dy * 0.006));
      lastX = e.clientX;
      lastY = e.clientY;
    };
    const onUp = () => {
      dragging = false;
    };

    const dom = renderer.domElement;
    dom.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);

    const onResize = () => {
      const nw = container.clientWidth || 320;
      const nh = container.clientHeight || height;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    };
    window.addEventListener("resize", onResize);

    let raf = 0;
    const clock = new THREE.Clock();
    const animate = () => {
      const t = clock.getElapsedTime();
      if (!dragging) {
        velY += (0.006 - velY) * 0.04;
        rotY += velY;
      }
      root.rotation.y = rotY;
      root.rotation.x = rotX;
      root.position.y = Math.sin(t * 1.15) * 0.18;
      centerObj.rotation.y = t * 0.65;
      haloRing.rotation.z = t * 0.7;
      haloRing2.rotation.x = t * 0.5;
      particles.rotation.y = -t * 0.22;

      renderer.render(scene, camera);
      raf = requestAnimationFrame(animate);
    };
    raf = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(raf);
      dom.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("resize", onResize);
      renderer.dispose();
      if (dom.parentNode === container) container.removeChild(dom);
    };
  }, [kind, accentHex, height]);

  return (
    <div className="cyber-card tk-card-3d p-3.5 select-none">
      <div className="flex items-center justify-between font-terminal text-[10px] uppercase tracking-[0.18em] text-cyan-300 border-b border-purple-500/35 pb-1.5 mb-1">
        <span className="flex items-center gap-2">
          <span
            className="h-2 w-2 rounded-full animate-pulse"
            style={{ backgroundColor: accentHex, boxShadow: `0 0 10px ${accentHex}` }}
          />
          // {label}
        </span>
        <span className="text-violet-300/75">WEBGL 3D</span>
      </div>
      {fallback ? (
        <div
          style={{ height }}
          className="flex items-center justify-center font-terminal text-xs text-violet-300"
        >
          3D ISLAND ACTIVE
        </div>
      ) : (
        <div
          ref={containerRef}
          style={{ height }}
          className="w-full cursor-grab active:cursor-grabbing rounded-lg"
        />
      )}
      <div className="mt-1 flex items-center justify-between font-terminal text-[10px] text-violet-300/80 border-t border-purple-500/25 pt-1.5">
        <span>TEKRON 3.0 DIORAMA</span>
        <span style={{ color: accentHex }}>{sublabel}</span>
      </div>
    </div>
  );
}
