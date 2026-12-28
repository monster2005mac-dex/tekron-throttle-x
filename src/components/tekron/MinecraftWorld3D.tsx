"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

export type MinecraftBiome = "hub" | "nfc" | "trophy" | "arena";

interface Props {
  biome?: MinecraftBiome;
  accentHex?: string;
  fullscreen?: boolean;
  height?: number;
  label?: string;
  sublabel?: string;
}

const ARENA_COLORS = ["#10b981", "#06b6d4", "#a855f7", "#f59e0b", "#f43f5e"];

function createGlowTexture(inner: string, outer: string): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext("2d")!;
  const grad = ctx.createRadialGradient(32, 32, 1, 32, 32, 32);
  grad.addColorStop(0, inner);
  grad.addColorStop(0.35, outer);
  grad.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
}

/**
 * Unique Tekron 3.0 3D World:
 * "OBSIDIAN CIRCUIT ARCHIPELAGO"
 * - Custom GLSL atmospheric aurora sky dome (no generic starfield / no Minecraft voxels)
 * - Sculpted hexagonal obsidian-basalt monolith field with subtle kinetic breathing
 * - Central 3-axis precision gyroscope reactor over a reflective plasma basin
 * - 5 orbiting arena pylon spires connected by curved fiber-optic telemetry arcs
 * - Traveling light-pulse data packets along radial circuit buses
 */
function buildFullscreenCitadel(
  scene: THREE.Scene,
  camera: THREE.PerspectiveCamera,
  accentHex: string
) {
  const accent = new THREE.Color(accentHex);
  const bgCol = new THREE.Color("#0b1529");
  scene.background = bgCol;
  scene.fog = new THREE.FogExp2("#0d1a33", 0.0145);

  // 1. Vibrant Atmospheric Aurora Sky Dome (visible on every GPU, never black)
  const skyGeo = new THREE.SphereGeometry(140, 48, 32);
  const skyUniforms = {
    uTime: { value: 0 },
    uAccent: { value: accent.clone() },
    uTop: { value: new THREE.Color("#060c1f") },
    uMid: { value: new THREE.Color("#10254a") },
    uHorizon: { value: new THREE.Color("#1f4e70") },
    uCopper: { value: new THREE.Color("#6b324e") },
  };
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: skyUniforms,
    vertexShader: `
      varying vec3 vDir;
      void main() {
        vDir = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform vec3 uAccent, uTop, uMid, uHorizon, uCopper;
      varying vec3 vDir;
      void main() {
        float h = clamp(vDir.y, -0.35, 1.0);
        vec3 col = mix(uHorizon, uMid, smoothstep(-0.04, 0.36, h));
        col = mix(col, uTop, smoothstep(0.30, 0.90, h));

        // Warm copper-magenta horizon glow (use x*x, never pow(neg, 2.0) to avoid GLSL NaN blackouts)
        float d = (h - 0.02) * 5.2;
        float dusk = exp(-(d * d));
        col = mix(col, uCopper, dusk * 0.58);

        // Sweeping signal-aurora ribbons in the upper atmosphere
        float angle = atan(vDir.z, vDir.x);
        float w1 = sin(angle * 3.0 + uTime * 0.25 + vDir.y * 5.5);
        float w2 = cos(angle * 5.0 - uTime * 0.18 + vDir.y * 8.0);
        float b = (h - 0.24 - w1 * 0.06) * 6.0;
        float band = exp(-(b * b));
        float aurora = band * (0.55 + 0.45 * smoothstep(-0.3, 0.9, w2));
        col += uAccent * aurora * 0.48;

        // Crisp luminous horizon rim
        float rm = h * 11.0;
        float rim = exp(-(rm * rm));
        col += mix(uAccent, vec3(0.3, 0.85, 1.0), 0.45) * rim * 0.36;

        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  scene.add(new THREE.Mesh(skyGeo, skyMat));

  // 2. Strong, Balanced Architectural Lighting (NO unlit metalness blackouts)
  const hemi = new THREE.HemisphereLight("#7dd3fc", "#1e293b", 1.35);
  scene.add(hemi);

  const keyLight = new THREE.DirectionalLight("#e0f2fe", 2.4);
  keyLight.position.set(22, 34, 18);
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(accent, 1.9);
  rimLight.position.set(-28, 16, -22);
  scene.add(rimLight);

  const fillLight = new THREE.DirectionalLight("#f472b6", 0.75);
  fillLight.position.set(0, 10, -30);
  scene.add(fillLight);

  const coreLight = new THREE.PointLight(accent, 28, 60, 1.2);
  coreLight.position.set(0, 5.2, 0);
  scene.add(coreLight);

  const basinLight = new THREE.PointLight("#38bdf8", 14, 34, 1.3);
  basinLight.position.set(0, 1.2, 0);
  scene.add(basinLight);

  // 3. Luminous Circuit Basin Floor
  const floorGeo = new THREE.CircleGeometry(78, 72);
  floorGeo.rotateX(-Math.PI / 2);
  const floorUniforms = {
    uTime: { value: 0 },
    uAccent: { value: accent.clone() },
  };
  const floorMat = new THREE.ShaderMaterial({
    uniforms: floorUniforms,
    transparent: true,
    depthWrite: true,
    vertexShader: `
      varying vec3 vPos;
      void main() {
        vPos = position;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform vec3 uAccent;
      varying vec3 vPos;
      void main() {
        float r = length(vPos.xz);
        float ring = sin(r * 1.05 - uTime * 1.6);
        float pulse = smoothstep(0.86, 1.0, ring) * exp(-r * 0.028);

        float gx = smoothstep(0.955, 1.0, abs(sin(vPos.x * 0.78)));
        float gz = smoothstep(0.955, 1.0, abs(sin(vPos.z * 0.78)));
        float grid = max(gx, gz) * smoothstep(62.0, 4.0, r) * 0.34;

        float coreGlow = exp(-r * 0.13) * 0.65;

        vec3 base = vec3(0.055, 0.10, 0.19);
        vec3 col = base + mix(uAccent, vec3(0.22, 0.78, 1.0), 0.3) * (pulse * 0.72 + grid * 0.85 + coreGlow * 0.65);
        float alpha = smoothstep(78.0, 38.0, r);
        gl_FragColor = vec4(col, alpha);
      }
    `,
  });
  const floor = new THREE.Mesh(floorGeo, floorMat);
  floor.position.y = -0.35;
  scene.add(floor);

  // 4. Sculpted Hexagonal Basalt & Titanium Monolith Archipelago (InstancedMesh)
  const hexGeo = new THREE.CylinderGeometry(1.18, 1.24, 1, 6);
  const hexCapGeo = new THREE.CylinderGeometry(1.06, 1.06, 0.09, 6);

  const hexMat = new THREE.MeshStandardMaterial({
    color: "#1e2d47",
    metalness: 0.28,
    roughness: 0.58,
  });
  const capMat = new THREE.MeshStandardMaterial({
    color: "#334c70",
    metalness: 0.22,
    roughness: 0.42,
    emissive: accent,
    emissiveIntensity: 0.28,
  });

  interface HexMeta {
    x: number;
    z: number;
    baseH: number;
    dist: number;
    phase: number;
    amp: number;
    lit: boolean;
  }

  const hexList: HexMeta[] = [];
  const hexSpacingX = 2.65;
  const hexSpacingZ = 2.3;
  const rings = 16;

  for (let row = -rings; row <= rings; row++) {
    for (let col = -rings; col <= rings; col++) {
      const x = col * hexSpacingX + (row % 2 !== 0 ? hexSpacingX * 0.5 : 0);
      const z = row * hexSpacingZ;
      const dist = Math.hypot(x, z);

      // Keep the central reactor amphitheater open, sculpt terraced canyons outside
      if (dist < 6.8 || dist > 44) continue;
      // Leave clean radial circuit boulevards along 6 directions
      const angle = Math.atan2(z, x);
      const spoke = Math.abs(Math.sin(angle * 3));
      if (spoke < 0.095 && dist < 24) continue;

      const wave = Math.sin(x * 0.18) * Math.cos(z * 0.16);
      const rise = Math.pow(Math.max(0, (dist - 7) / 34), 1.45) * 8.5;
      const baseH = Math.max(0.5, 0.9 + rise + wave * 1.4 + Math.sin(dist * 0.45) * 0.7);
      const lit = dist < 22 && ((Math.abs(row * 7 + col * 13) % 9) === 0);

      hexList.push({
        x,
        z,
        baseH,
        dist,
        phase: dist * 0.35 + angle * 2.0,
        amp: lit ? 0.35 : 0.16,
        lit,
      });
    }
  }

  const hexMesh = new THREE.InstancedMesh(hexGeo, hexMat, hexList.length);
  const capMesh = new THREE.InstancedMesh(hexCapGeo, capMat, hexList.length);
  const dummy = new THREE.Object3D();
  const capColor = new THREE.Color();

  hexList.forEach((h, i) => {
    dummy.position.set(h.x, h.baseH * 0.5 - 0.35, h.z);
    dummy.scale.set(1, h.baseH, 1);
    dummy.rotation.set(0, 0, 0);
    dummy.updateMatrix();
    hexMesh.setMatrixAt(i, dummy.matrix);

    dummy.position.set(h.x, h.baseH - 0.32, h.z);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    capMesh.setMatrixAt(i, dummy.matrix);

    if (h.lit) {
      capColor.copy(accent).lerp(new THREE.Color("#ffffff"), 0.35);
    } else {
      capColor.set("#36507a").lerp(accent, 0.18);
    }
    capMesh.setColorAt(i, capColor);
  });
  hexMesh.instanceMatrix.needsUpdate = true;
  capMesh.instanceMatrix.needsUpdate = true;
  if (capMesh.instanceColor) capMesh.instanceColor.needsUpdate = true;
  scene.add(hexMesh);
  scene.add(capMesh);

  // 5. Colossal Central Kinetic Gyroscope Reactor
  const coreGroup = new THREE.Group();
  coreGroup.position.set(0, 4.4, 0);
  scene.add(coreGroup);

  const ringMatA = new THREE.MeshStandardMaterial({
    color: "#334155",
    metalness: 0.35,
    roughness: 0.35,
    emissive: accent,
    emissiveIntensity: 0.55,
  });
  const ringMatB = new THREE.MeshStandardMaterial({
    color: "#1e3a5f",
    metalness: 0.3,
    roughness: 0.38,
    emissive: "#38bdf8",
    emissiveIntensity: 0.5,
  });

  const outerRing = new THREE.Mesh(new THREE.TorusGeometry(3.4, 0.11, 12, 72), ringMatA);
  const midRing = new THREE.Mesh(new THREE.TorusGeometry(2.55, 0.09, 12, 64), ringMatB);
  const innerRing = new THREE.Mesh(new THREE.TorusGeometry(1.75, 0.07, 10, 48), ringMatA);
  coreGroup.add(outerRing, midRing, innerRing);

  // Segmented energy arc ticks around outer ring
  const tickGeo = new THREE.BoxGeometry(0.14, 0.36, 0.14);
  const tickMat = new THREE.MeshBasicMaterial({ color: accent });
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const tick = new THREE.Mesh(tickGeo, tickMat);
    tick.position.set(Math.cos(a) * 3.72, Math.sin(a) * 3.72, 0);
    tick.rotation.z = a + Math.PI / 2;
    outerRing.add(tick);
  }

  // Faceted Icosahedral Prism Core + crisp wireframe shell
  const prismCore = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.95, 0),
    new THREE.MeshStandardMaterial({
      color: accent,
      emissive: accent,
      emissiveIntensity: 1.4,
      metalness: 0.3,
      roughness: 0.1,
    })
  );
  const prismWire = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(1.25, 0)),
    new THREE.LineBasicMaterial({ color: "#e0f2fe", transparent: true, opacity: 0.65 })
  );
  coreGroup.add(prismCore, prismWire);

  // Core pedestal base rings on the floor
  const baseRing1 = new THREE.Mesh(
    new THREE.RingGeometry(4.2, 4.42, 6),
    new THREE.MeshBasicMaterial({ color: accent, side: THREE.DoubleSide, transparent: true, opacity: 0.6 })
  );
  baseRing1.rotation.x = -Math.PI / 2;
  baseRing1.position.y = -0.32;
  scene.add(baseRing1);

  const baseRing2 = new THREE.Mesh(
    new THREE.RingGeometry(5.6, 5.72, 64),
    new THREE.MeshBasicMaterial({ color: "#38bdf8", side: THREE.DoubleSide, transparent: true, opacity: 0.35 })
  );
  baseRing2.rotation.x = -Math.PI / 2;
  baseRing2.position.y = -0.31;
  scene.add(baseRing2);

  // 6. Five Orbiting Arena Pylon Spires + Curved Fiber-Optic Data Arcs
  const pylons: { group: THREE.Group; baseAngle: number; r: number; y: number }[] = [];
  const packets: { mesh: THREE.Mesh; curve: THREE.QuadraticBezierCurve3; speed: number; offset: number }[] = [];
  const packetGeo = new THREE.SphereGeometry(0.14, 8, 8);
  const glowTex = createGlowTexture("rgba(255,255,255,0.95)", "rgba(56,189,248,0.0)");

  ARENA_COLORS.forEach((hex, idx) => {
    const col = new THREE.Color(hex);
    const angle = (idx / ARENA_COLORS.length) * Math.PI * 2 + 0.35;
    const radius = 16.5;
    const px = Math.cos(angle) * radius;
    const pz = Math.sin(angle) * radius;
    const py = 5.4 + (idx % 2) * 1.4;

    const pGroup = new THREE.Group();
    pGroup.position.set(px, py, pz);

    const spireMat = new THREE.MeshStandardMaterial({
      color: "#1e293b",
      metalness: 0.35,
      roughness: 0.35,
      emissive: col,
      emissiveIntensity: 0.95,
    });
    const topSpire = new THREE.Mesh(new THREE.OctahedronGeometry(0.75, 0), spireMat);
    topSpire.scale.set(0.65, 2.3, 0.65);
    const halo = new THREE.Mesh(
      new THREE.TorusGeometry(1.15, 0.045, 8, 32),
      new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.8 })
    );
    halo.rotation.x = Math.PI / 2;

    const glowSprite = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: glowTex,
        color: col,
        transparent: true,
        opacity: 0.65,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    glowSprite.scale.set(4.5, 4.5, 1);

    pGroup.add(topSpire, halo, glowSprite);
    scene.add(pGroup);
    pylons.push({ group: pGroup, baseAngle: angle, r: radius, y: py });

    // Curved fiber-optic arc connecting pylon to central reactor
    const start = new THREE.Vector3(px, py, pz);
    const end = new THREE.Vector3(0, 4.4, 0);
    const mid = new THREE.Vector3(px * 0.5, Math.max(py, 4.4) + 3.2, pz * 0.5);
    const curve = new THREE.QuadraticBezierCurve3(start, mid, end);
    const arcGeo = new THREE.BufferGeometry().setFromPoints(curve.getPoints(36));
    const arcLine = new THREE.Line(
      arcGeo,
      new THREE.LineBasicMaterial({ color: col, transparent: true, opacity: 0.65 })
    );
    scene.add(arcLine);

    // 2 traveling telemetry sparks per arc
    for (let k = 0; k < 2; k++) {
      const pMesh = new THREE.Mesh(packetGeo, new THREE.MeshBasicMaterial({ color: col }));
      scene.add(pMesh);
      packets.push({ mesh: pMesh, curve, speed: 0.16 + idx * 0.025, offset: k * 0.5 + idx * 0.17 });
    }
  });

  // 7. Sparse Rising Ambient Micro-Embers (refined, crisp, subtle)
  const emberCount = 140;
  const emberPos = new Float32Array(emberCount * 3);
  const emberSpeeds = new Float32Array(emberCount);
  for (let i = 0; i < emberCount; i++) {
    const r = 4 + Math.random() * 34;
    const a = Math.random() * Math.PI * 2;
    emberPos[i * 3] = Math.cos(a) * r;
    emberPos[i * 3 + 1] = Math.random() * 18;
    emberPos[i * 3 + 2] = Math.sin(a) * r;
    emberSpeeds[i] = 0.008 + Math.random() * 0.016;
  }
  const emberGeo = new THREE.BufferGeometry();
  emberGeo.setAttribute("position", new THREE.BufferAttribute(emberPos, 3));
  const emberMat = new THREE.PointsMaterial({
    size: 0.18,
    color: accent,
    transparent: true,
    opacity: 0.6,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const embers = new THREE.Points(emberGeo, emberMat);
  scene.add(embers);

  // Pointer parallax state
  let targetMX = 0;
  let targetMY = 0;
  let smoothMX = 0;
  let smoothMY = 0;
  const onMove = (e: PointerEvent) => {
    targetMX = (e.clientX / Math.max(window.innerWidth, 1) - 0.5) * 2;
    targetMY = (e.clientY / Math.max(window.innerHeight, 1) - 0.5) * 2;
  };
  window.addEventListener("pointermove", onMove, { passive: true });

  camera.position.set(0, 12.2, 27.5);
  camera.lookAt(0, 3.6, 0);

  return {
    tick: (t: number) => {
      skyUniforms.uTime.value = t;
      floorUniforms.uTime.value = t;

      // Smooth cinematic camera drift + subtle mouse parallax
      smoothMX += (targetMX - smoothMX) * 0.04;
      smoothMY += (targetMY - smoothMY) * 0.04;
      const orbitA = Math.sin(t * 0.055) * 0.42 + smoothMX * 0.22;
      const camR = 26.8 + Math.cos(t * 0.08) * 1.4;
      const camY = 11.4 + Math.sin(t * 0.11) * 1.1 - smoothMY * 1.6;
      camera.position.set(Math.sin(orbitA) * camR, camY, Math.cos(orbitA) * camR);
      camera.lookAt(smoothMX * 1.2, 3.8 - smoothMY * 0.5, 0);

      // Kinetic gyroscope rotation
      coreGroup.position.y = 4.4 + Math.sin(t * 0.9) * 0.35;
      outerRing.rotation.set(t * 0.28, t * 0.19, 0);
      midRing.rotation.set(-t * 0.42, t * 0.31, t * 0.12);
      innerRing.rotation.set(t * 0.55, -t * 0.68, t * 0.25);
      prismCore.rotation.set(t * 0.65, t * 0.85, 0);
      prismWire.rotation.set(-t * 0.35, -t * 0.48, 0);
      const pulseScale = 1 + Math.sin(t * 2.4) * 0.06;
      prismCore.scale.setScalar(pulseScale);
      baseRing1.rotation.z = t * 0.08;

      // Subtle living monolith wave
      for (let i = 0; i < hexList.length; i++) {
        const h = hexList[i];
        if (!h.lit && i % 3 !== 0) continue; // update subset for buttery 60fps
        const curH = Math.max(0.35, h.baseH + Math.sin(t * 1.15 + h.phase) * h.amp);
        dummy.position.set(h.x, curH * 0.5 - 0.35, h.z);
        dummy.scale.set(1, curH, 1);
        dummy.rotation.set(0, 0, 0);
        dummy.updateMatrix();
        hexMesh.setMatrixAt(i, dummy.matrix);

        dummy.position.set(h.x, curH - 0.32, h.z);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        capMesh.setMatrixAt(i, dummy.matrix);
      }
      hexMesh.instanceMatrix.needsUpdate = true;
      capMesh.instanceMatrix.needsUpdate = true;

      // Orbiting pylon bobbing
      pylons.forEach((p, idx) => {
        p.group.position.y = p.y + Math.sin(t * 1.1 + idx * 1.4) * 0.45;
        p.group.rotation.y = t * 0.45 + idx;
      });

      // Data packets gliding along fiber arcs
      packets.forEach((pk) => {
        const u = (t * pk.speed + pk.offset) % 1;
        pk.curve.getPoint(u, pk.mesh.position);
      });

      // Rising micro-embers
      const posArr = emberGeo.attributes.position.array as Float32Array;
      for (let i = 0; i < emberCount; i++) {
        posArr[i * 3 + 1] += emberSpeeds[i];
        if (posArr[i * 3 + 1] > 18) posArr[i * 3 + 1] = 0.2;
      }
      emberGeo.attributes.position.needsUpdate = true;
    },
    cleanup: () => {
      window.removeEventListener("pointermove", onMove);
    },
  };
}

export function MinecraftWorld3D({
  accentHex = "#4ade80",
  fullscreen = false,
  height = 240,
  label = "TEKRON_CORE.3D",
  sublabel = "DRAG TO ORBIT",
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
        alpha: !fullscreen,
        powerPreference: "high-performance",
      });
    } catch {
      setFallback(true);
      return;
    }

    const w = container.clientWidth || (fullscreen ? window.innerWidth : 340);
    const h = container.clientHeight || (fullscreen ? window.innerHeight : height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, h);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(fullscreen ? 48 : 44, w / h, 0.1, 220);

    let tickFullscreen: ((t: number) => void) | null = null;
    let tickMini: ((t: number) => void) | null = null;
    let cleanupExtra: (() => void) | null = null;

    if (fullscreen) {
      const built = buildFullscreenCitadel(scene, camera, accentHex);
      tickFullscreen = built.tick;
      cleanupExtra = built.cleanup;
    } else {
      const accent = new THREE.Color(accentHex);
      camera.position.set(0, 2.6, 8.8);
      camera.lookAt(0, 0, 0);

      scene.add(new THREE.HemisphereLight("#bae6fd", "#090d16", 0.9));
      const key = new THREE.DirectionalLight("#e0f2fe", 2.1);
      key.position.set(8, 10, 6);
      scene.add(key);
      scene.add(new THREE.PointLight(accent, 9, 18, 1.5));

      const group = new THREE.Group();
      const ringA = new THREE.Mesh(
        new THREE.TorusGeometry(2.1, 0.08, 10, 48),
        new THREE.MeshStandardMaterial({
          color: "#1e293b",
          metalness: 0.9,
          roughness: 0.2,
          emissive: accent,
          emissiveIntensity: 0.4,
        })
      );
      const ringB = new THREE.Mesh(
        new THREE.TorusGeometry(1.5, 0.06, 10, 40),
        new THREE.MeshStandardMaterial({
          color: "#0f172a",
          metalness: 0.9,
          roughness: 0.2,
          emissive: "#38bdf8",
          emissiveIntensity: 0.35,
        })
      );
      const core = new THREE.Mesh(
        new THREE.IcosahedronGeometry(0.75, 0),
        new THREE.MeshStandardMaterial({
          color: accent,
          emissive: accent,
          emissiveIntensity: 1.2,
        })
      );
      const wire = new THREE.LineSegments(
        new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(0.98, 0)),
        new THREE.LineBasicMaterial({ color: "#e0f2fe", transparent: true, opacity: 0.65 })
      );
      group.add(ringA, ringB, core, wire);
      scene.add(group);

      let dragging = false;
      let lastX = 0;
      let rotY = 0.4;
      const el = renderer.domElement;
      const onDown = (e: PointerEvent) => { dragging = true; lastX = e.clientX; };
      const onMove = (e: PointerEvent) => {
        if (!dragging) return;
        rotY += (e.clientX - lastX) * 0.012;
        lastX = e.clientX;
      };
      const onUp = () => { dragging = false; };
      el.addEventListener("pointerdown", onDown);
      window.addEventListener("pointermove", onMove);
      window.addEventListener("pointerup", onUp);
      cleanupExtra = () => {
        el.removeEventListener("pointerdown", onDown);
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("pointerup", onUp);
      };

      tickMini = (t: number) => {
        if (!dragging) rotY += 0.008;
        group.rotation.y = rotY;
        group.position.y = Math.sin(t * 1.4) * 0.16;
        ringA.rotation.x = t * 0.5;
        ringB.rotation.set(-t * 0.65, t * 0.35, 0);
        core.rotation.set(t * 0.7, t * 0.9, 0);
        wire.rotation.set(-t * 0.4, -t * 0.5, 0);
      };
    }

    const onResize = () => {
      if (!container) return;
      const nw = container.clientWidth || (fullscreen ? window.innerWidth : 340);
      const nh = container.clientHeight || (fullscreen ? window.innerHeight : height);
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    };
    window.addEventListener("resize", onResize);

    let raf = 0;
    const clock = new THREE.Clock();
    const animate = () => {
      raf = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();
      if (tickFullscreen) tickFullscreen(t);
      if (tickMini) tickMini(t);
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
      if (cleanupExtra) cleanupExtra();
      renderer.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [accentHex, fullscreen, height]);

  if (fallback) {
    return (
      <div
        className={fullscreen ? "fixed inset-0 -z-10" : "mc-panel relative w-full overflow-hidden"}
        style={{
          height: fullscreen ? "100%" : height,
          background:
            "radial-gradient(ellipse at 50% 42%, #112a40 0%, #060b18 56%, #02040a 100%)",
        }}
      />
    );
  }

  if (fullscreen) {
    return (
      <div
        ref={containerRef}
        className="fixed inset-0 z-0 h-full w-full pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse at 50% 42%, #183b5c 0%, #0d1a33 52%, #060c1f 100%)",
        }}
        aria-hidden="true"
      />
    );
  }

  return (
    <div className="mc-panel relative w-full overflow-hidden p-3">
      <div className="mb-1 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.18em]">
        <span className="flex items-center gap-2 text-amber-300">
          <span
            className="inline-block h-2.5 w-2.5 border border-black"
            style={{ backgroundColor: accentHex }}
          />
          {label}
        </span>
        <span className="text-slate-400">CITADEL 3D</span>
      </div>
      <div
        ref={containerRef}
        className="w-full cursor-grab active:cursor-grabbing"
        style={{ height }}
      />
      <div className="mt-1 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.18em]">
        <span className="text-slate-400">REACTOR ONLINE</span>
        <span style={{ color: accentHex }}>{sublabel}</span>
      </div>
    </div>
  );
}
