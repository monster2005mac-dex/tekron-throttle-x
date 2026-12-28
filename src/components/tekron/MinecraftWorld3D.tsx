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

/**
 * Crisp 16x16 nearest-neighbor pixel-art texture generator (zero external downloads).
 */
function makePixelTexture(base: string, noise: string[], grid = 16): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = grid;
  c.height = grid;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, grid, grid);
  for (let y = 0; y < grid; y++) {
    for (let x = 0; x < grid; x++) {
      const h = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
      const r = h - Math.floor(h);
      if (r > 0.56) {
        ctx.fillStyle = noise[Math.floor(r * 100) % noise.length];
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeGrassSideTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 16;
  c.height = 16;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#866043";
  ctx.fillRect(0, 0, 16, 16);
  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < 16; x++) {
      const r = (Math.sin(x * 91.7 + y * 213.3) * 43758.5453) % 1;
      if (Math.abs(r) > 0.52) {
        ctx.fillStyle = Math.abs(r) > 0.76 ? "#6e4b32" : "#9c704e";
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }
  ctx.fillStyle = "#5aa038";
  ctx.fillRect(0, 0, 16, 4);
  for (let x = 0; x < 16; x++) {
    const drop = (x * 7) % 3;
    ctx.fillStyle = x % 2 === 0 ? "#4e8e30" : "#67b342";
    ctx.fillRect(x, 3, 1, 1 + drop);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function terrainHeight(x: number, z: number): number {
  const dist = Math.hypot(x, z);
  // Flat central valley basin with shimmering lake in the middle
  const valley =
    Math.sin(x * 0.14) * Math.cos(z * 0.12) * 2.2 +
    Math.sin(x * 0.06 + z * 0.08) * 3.1;
  const ridge = dist > 18 ? Math.min(12, (dist - 18) * 0.52) : 0;
  const raw = Math.floor(valley + ridge - (dist < 10 ? 2.4 : 0));
  return raw;
}

function buildFullscreenWorld(
  scene: THREE.Scene,
  camera: THREE.PerspectiveCamera,
  accentHex: string
) {
  scene.background = new THREE.Color("#0f172a");
  scene.fog = new THREE.FogExp2("#141e38", 0.0175);

  // 1. Rich Twilight-to-Horizon Sky Dome Shader
  const skyGeo = new THREE.SphereGeometry(120, 32, 20);
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      cTop: { value: new THREE.Color("#060918") },
      cMid: { value: new THREE.Color("#132046") },
      cHorizon: { value: new THREE.Color("#2b4f6e") },
      cWarm: { value: new THREE.Color("#6b3f5e") },
    },
    vertexShader: `
      varying vec3 vDir;
      void main() {
        vDir = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform vec3 cTop, cMid, cHorizon, cWarm;
      varying vec3 vDir;
      void main() {
        float h = clamp(vDir.y * 0.5 + 0.5, 0.0, 1.0);
        vec3 col = mix(cHorizon, cMid, smoothstep(0.46, 0.68, h));
        col = mix(col, cTop, smoothstep(0.66, 0.96, h));
        float glow = smoothstep(0.56, 0.42, h) * smoothstep(0.28, 0.48, h);
        col = mix(col, cWarm, glow * 0.55);
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  scene.add(new THREE.Mesh(skyGeo, skyMat));

  // Blocky Minecraft Moon
  const moon = new THREE.Mesh(
    new THREE.BoxGeometry(7.5, 7.5, 0.6),
    new THREE.MeshBasicMaterial({ color: "#f8fafc" })
  );
  moon.position.set(-28, 34, -68);
  moon.lookAt(0, 0, 0);
  scene.add(moon);
  const moonHalo = new THREE.Mesh(
    new THREE.PlaneGeometry(18, 18),
    new THREE.MeshBasicMaterial({
      color: "#93c5fd",
      transparent: true,
      opacity: 0.14,
      depthWrite: false,
    })
  );
  moonHalo.position.set(-28, 34, -69);
  moonHalo.lookAt(0, 0, 0);
  scene.add(moonHalo);

  // Crisp square Starfield
  const starCount = 480;
  const starPos = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    const a = Math.random() * Math.PI * 2;
    const elev = Math.random() * 0.72 + 0.14;
    const r = 82 + Math.random() * 14;
    starPos[i * 3] = Math.cos(a) * Math.cos(elev) * r;
    starPos[i * 3 + 1] = Math.sin(elev) * r;
    starPos[i * 3 + 2] = Math.sin(a) * Math.cos(elev) * r;
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute("position", new THREE.BufferAttribute(starPos, 3));
  const stars = new THREE.Points(
    starGeo,
    new THREE.PointsMaterial({ color: "#e2e8f0", size: 0.55, sizeAttenuation: true })
  );
  scene.add(stars);

  // 2. Three-Point Real Game Lighting
  scene.add(new THREE.HemisphereLight("#93c5fd", "#292018", 1.1));
  const moonLight = new THREE.DirectionalLight("#c7e0ff", 1.6);
  moonLight.position.set(-26, 38, -32);
  scene.add(moonLight);
  const rimLight = new THREE.DirectionalLight("#fbbf24", 0.55);
  rimLight.position.set(22, 14, 18);
  scene.add(rimLight);
  const centerGlow = new THREE.PointLight(accentHex, 14, 34, 1.4);
  centerGlow.position.set(0, 6, 0);
  scene.add(centerGlow);

  // 3. Instanced Voxel Terrain & Mountains (fast single-draw-call per material!)
  const boxGeo = new THREE.BoxGeometry(1, 1, 1);
  const grassMat = new THREE.MeshLambertMaterial({
    map: makePixelTexture("#5da83c", ["#4f9432", "#6fbb49", "#46822b"]),
  });
  const dirtMat = new THREE.MeshLambertMaterial({
    map: makePixelTexture("#7f5a3e", ["#69472e", "#946a49"]),
  });
  const stoneMat = new THREE.MeshLambertMaterial({
    map: makePixelTexture("#6b7280", ["#525866", "#828a99", "#4b515c"]),
  });
  const snowMat = new THREE.MeshLambertMaterial({
    map: makePixelTexture("#e2e8f0", ["#cbd5e1", "#f8fafc"]),
  });
  const leafMat = new THREE.MeshLambertMaterial({
    map: makePixelTexture("#2f7024", ["#255a1c", "#3e8a2e", "#1e4b16"]),
  });
  const pineMat = new THREE.MeshLambertMaterial({
    map: makePixelTexture("#1f4e3d", ["#183d30", "#29634e"]),
  });
  const woodMat = new THREE.MeshLambertMaterial({
    map: makePixelTexture("#63472d", ["#4e3621", "#785738"]),
  });
  const lanternMat = new THREE.MeshBasicMaterial({ color: "#fde047" });

  const grassPos: THREE.Vector3[] = [];
  const dirtPos: THREE.Vector3[] = [];
  const stonePos: THREE.Vector3[] = [];
  const snowPos: THREE.Vector3[] = [];
  const leafPos: THREE.Vector3[] = [];
  const pinePos: THREE.Vector3[] = [];
  const woodPos: THREE.Vector3[] = [];
  const lanternPos: THREE.Vector3[] = [];

  const R = 30;
  for (let x = -R; x <= R; x++) {
    for (let z = -R; z <= R; z++) {
      const dist = Math.hypot(x, z);
      if (dist > R + 1.5) continue;
      const h = terrainHeight(x, z);
      const isWater = h < -1;

      if (h >= 7) snowPos.push(new THREE.Vector3(x, h, z));
      else if (h >= 4) stonePos.push(new THREE.Vector3(x, h, z));
      else if (!isWater) grassPos.push(new THREE.Vector3(x, h, z));

      // Sub-surface layers so hills never look hollow from the side
      const fillDepth = isWater ? 1 : h >= 3 ? 2 : 1;
      for (let d = 1; d <= fillDepth; d++) {
        if (h - d < -3) continue;
        if (h >= 4) stonePos.push(new THREE.Vector3(x, h - d, z));
        else dirtPos.push(new THREE.Vector3(x, h - d, z));
      }

      // Scattered pine & oak forests on outer ridges
      if (!isWater && dist > 11 && dist < 27 && h >= -1 && h <= 5) {
        const hash = Math.abs(Math.sin(x * 19.73 + z * 43.19) * 43758.5453) % 1;
        if (hash > 0.942) {
          const isPine = h >= 1 || ((x + z) & 1) === 0;
          const th = isPine ? 4 + (Math.abs(x * z) % 2) : 3;
          for (let ty = 1; ty <= th; ty++) woodPos.push(new THREE.Vector3(x, h + ty, z));
          if (isPine) {
            for (let ly = -1; ly <= 2; ly++) {
              const rad = ly === 2 ? 0 : ly === 1 ? 1 : 2;
              for (let lx = -rad; lx <= rad; lx++) {
                for (let lz = -rad; lz <= rad; lz++) {
                  if (Math.abs(lx) + Math.abs(lz) <= rad + 1) {
                    pinePos.push(new THREE.Vector3(x + lx, h + th + ly, z + lz));
                  }
                }
              }
            }
          } else {
            for (let lx = -1; lx <= 1; lx++) {
              for (let lz = -1; lz <= 1; lz++) {
                leafPos.push(new THREE.Vector3(x + lx, h + th, z + lz));
                if (Math.abs(lx) + Math.abs(lz) <= 1) {
                  leafPos.push(new THREE.Vector3(x + lx, h + th + 1, z + lz));
                }
              }
            }
          }
        }
      }
    }
  }

  // 4. Shimmering Sunken Valley Lake
  const waterMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(54, 54),
    new THREE.MeshPhongMaterial({
      color: "#0ea5e9",
      emissive: "#0c4a6e",
      emissiveIntensity: 0.45,
      shininess: 90,
      transparent: true,
      opacity: 0.72,
    })
  );
  waterMesh.rotation.x = -Math.PI / 2;
  waterMesh.position.y = -0.6;
  scene.add(waterMesh);

  // 5. Left Ridge Stone Watchtower / Castle Keep with Glowing Windows
  const tx = -15;
  const tz = -11;
  const thBase = terrainHeight(tx, tz);
  for (let y = 0; y < 9; y++) {
    for (let dx = -2; dx <= 2; dx++) {
      for (let dz = -2; dz <= 2; dz++) {
        const edge = Math.abs(dx) === 2 || Math.abs(dz) === 2;
        if (!edge) continue;
        if (y === 8 && (dx + dz) % 2 !== 0) continue; // battlements
        if ((y === 3 || y === 6) && (dx === 0 || dz === 0)) {
          lanternPos.push(new THREE.Vector3(tx + dx, thBase + y, tz + dz));
        } else {
          stonePos.push(new THREE.Vector3(tx + dx, thBase + y, tz + dz));
        }
      }
    }
  }
  const towerLight = new THREE.PointLight("#fde047", 12, 22, 1.4);
  towerLight.position.set(tx, thBase + 6, tz);
  scene.add(towerLight);

  // Right Ridge Wooden Beacon Arch / Gatehouse
  const gx = 16;
  const gz = -10;
  const ghBase = terrainHeight(gx, gz);
  for (let y = 0; y < 7; y++) {
    stonePos.push(new THREE.Vector3(gx - 2, ghBase + y, gz));
    stonePos.push(new THREE.Vector3(gx + 2, ghBase + y, gz));
  }
  for (let dx = -2; dx <= 2; dx++) {
    stonePos.push(new THREE.Vector3(gx + dx, ghBase + 7, gz));
  }
  lanternPos.push(new THREE.Vector3(gx, ghBase + 6, gz));
  const gateLight = new THREE.PointLight("#38e8ff", 10, 20, 1.4);
  gateLight.position.set(gx, ghBase + 5, gz);
  scene.add(gateLight);

  // Wooden Dock & Lanterns extending into the central lake
  for (let dz = -2; dz <= 7; dz++) {
    woodPos.push(new THREE.Vector3(-1, -0.2, dz));
    woodPos.push(new THREE.Vector3(0, -0.2, dz));
    woodPos.push(new THREE.Vector3(1, -0.2, dz));
    if (dz === 7 || dz === 2) {
      woodPos.push(new THREE.Vector3(-1, 0.8, dz));
      woodPos.push(new THREE.Vector3(1, 0.8, dz));
      lanternPos.push(new THREE.Vector3(-1, 1.8, dz));
      lanternPos.push(new THREE.Vector3(1, 1.8, dz));
    }
  }

  const dummy = new THREE.Object3D();
  const buildInstanced = (positions: THREE.Vector3[], mat: THREE.Material) => {
    if (positions.length === 0) return;
    const im = new THREE.InstancedMesh(boxGeo, mat, positions.length);
    positions.forEach((p, i) => {
      dummy.position.copy(p);
      dummy.updateMatrix();
      im.setMatrixAt(i, dummy.matrix);
    });
    im.instanceMatrix.needsUpdate = true;
    scene.add(im);
  };

  buildInstanced(grassPos, grassMat);
  buildInstanced(dirtPos, dirtMat);
  buildInstanced(stonePos, stoneMat);
  buildInstanced(snowPos, snowMat);
  buildInstanced(leafPos, leafMat);
  buildInstanced(pinePos, pineMat);
  buildInstanced(woodPos, woodMat);
  buildInstanced(lanternPos, lanternMat);

  // 6. 5 Orbiting Sky-Islands with Glowing Competition Beacons
  const arenaColors = ["#4ade80", "#38bdf8", "#c084fc", "#fb923c", "#fb7185"];
  const skyIslands: Array<{ group: THREE.Group; angle: number; r: number; baseY: number }> = [];
  for (let i = 0; i < 5; i++) {
    const g = new THREE.Group();
    const angle = (i / 5) * Math.PI * 2 + 0.35;
    const r = 18.5;
    const baseY = 8.5 + (i % 2) * 2.2;
    const c = arenaColors[i];

    // Mini 3x3 grass + stone voxel island
    for (let ix = -1; ix <= 1; ix++) {
      for (let iz = -1; iz <= 1; iz++) {
        const blk = new THREE.Mesh(boxGeo, grassMat);
        blk.position.set(ix, 0, iz);
        g.add(blk);
        if (Math.abs(ix) + Math.abs(iz) <= 1) {
          const under = new THREE.Mesh(boxGeo, stoneMat);
          under.position.set(ix, -1, iz);
          g.add(under);
        }
      }
    }
    const core = new THREE.Mesh(boxGeo, new THREE.MeshBasicMaterial({ color: c }));
    core.scale.set(0.65, 0.65, 0.65);
    core.position.set(0, 1.0, 0);
    g.add(core);

    const beam = new THREE.Mesh(
      new THREE.BoxGeometry(0.28, 28, 0.28),
      new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.24, depthWrite: false })
    );
    beam.position.set(0, 15, 0);
    g.add(beam);

    g.position.set(Math.cos(angle) * r, baseY, Math.sin(angle) * r);
    scene.add(g);
    skyIslands.push({ group: g, angle, r, baseY });
  }

  // 7. Layered Blocky Minecraft Volumetric Clouds
  const cloudMat = new THREE.MeshBasicMaterial({
    color: "#e2e8f0",
    transparent: true,
    opacity: 0.32,
  });
  const clouds: THREE.Group[] = [];
  for (let i = 0; i < 16; i++) {
    const cg = new THREE.Group();
    const len = 2 + (i % 4);
    for (let b = 0; b < len; b++) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.9, 3.0), cloudMat);
      m.position.set(b * 2.8, (b % 2) * 0.4, (b % 2) * 1.1);
      cg.add(m);
    }
    cg.position.set(
      (Math.random() - 0.5) * 90,
      19 + Math.random() * 8,
      (Math.random() - 0.5) * 80
    );
    scene.add(cg);
    clouds.push(cg);
  }

  // 8. Rising Atmospheric Fireflies & Embers
  const fCount = 110;
  const fPos = new Float32Array(fCount * 3);
  for (let i = 0; i < fCount; i++) {
    fPos[i * 3] = (Math.random() - 0.5) * 48;
    fPos[i * 3 + 1] = Math.random() * 14 - 0.5;
    fPos[i * 3 + 2] = (Math.random() - 0.5) * 48;
  }
  const fGeo = new THREE.BufferGeometry();
  fGeo.setAttribute("position", new THREE.BufferAttribute(fPos, 3));
  const fireflies = new THREE.Points(
    fGeo,
    new THREE.PointsMaterial({ color: "#a3e635", size: 0.28, transparent: true, opacity: 0.85 })
  );
  scene.add(fireflies);

  // Subtle Minecraft panoramic slow orbit
  return (t: number) => {
    const camAngle = t * 0.085;
    camera.position.set(Math.sin(camAngle) * 26, 8.8 + Math.sin(t * 0.25) * 1.2, Math.cos(camAngle) * 26);
    camera.lookAt(0, 2.2, 0);

    waterMesh.position.y = -0.6 + Math.sin(t * 1.2) * 0.06;
    stars.rotation.y = t * 0.008;
    fireflies.rotation.y = t * 0.04;
    fireflies.position.y = Math.sin(t * 0.7) * 0.45;

    skyIslands.forEach((si, idx) => {
      const a = si.angle + t * 0.04;
      si.group.position.set(Math.cos(a) * si.r, si.baseY + Math.sin(t * 0.9 + idx * 1.3) * 0.75, Math.sin(a) * si.r);
      si.group.rotation.y = t * 0.35 + idx;
    });

    clouds.forEach((c, idx) => {
      c.position.x += 0.025 + (idx % 3) * 0.01;
      if (c.position.x > 52) c.position.x = -52;
    });
  };
}

export function MinecraftWorld3D({
  biome = "hub",
  accentHex = "#4ade80",
  fullscreen = false,
  height = 240,
  label = "VOXEL_WORLD.MC",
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
    const camera = new THREE.PerspectiveCamera(fullscreen ? 52 : 45, w / h, 0.1, 200);

    let tickFullscreen: ((t: number) => void) | null = null;
    let tickMini: ((t: number) => void) | null = null;
    let cleanupDrag: (() => void) | null = null;

    if (fullscreen) {
      tickFullscreen = buildFullscreenWorld(scene, camera, accentHex);
    } else {
      camera.position.set(10.5, 7.5, 11.5);
      camera.lookAt(0, 0.8, 0);

      const hemi = new THREE.HemisphereLight("#b7e4ff", "#4a3b2c", 1.25);
      scene.add(hemi);
      const sun = new THREE.DirectionalLight("#fff2cc", 2.2);
      sun.position.set(14, 22, 12);
      scene.add(sun);
      const beaconLight = new THREE.PointLight(accentHex, 7, 16, 1.5);
      beaconLight.position.set(0, 3.2, 0);
      scene.add(beaconLight);

      const grassTopMat = new THREE.MeshLambertMaterial({
        map: makePixelTexture("#5da83c", ["#4f9432", "#6fbb49", "#46822b"]),
      });
      const dirtMat = new THREE.MeshLambertMaterial({
        map: makePixelTexture("#866043", ["#6e4b32", "#9c704e", "#5b3e28"]),
      });
      const grassSideMat = new THREE.MeshLambertMaterial({ map: makeGrassSideTexture() });
      const grassBlockMats = [grassSideMat, grassSideMat, grassTopMat, dirtMat, grassSideMat, grassSideMat];
      const stoneMat = new THREE.MeshLambertMaterial({
        map: makePixelTexture("#7f7f7f", ["#6b6b6b", "#949494", "#595959"]),
      });
      const deepslateMat = new THREE.MeshLambertMaterial({
        map: makePixelTexture("#3f3f46", ["#2f2f35", "#52525b", "#27272a"]),
      });
      const woodMat = new THREE.MeshLambertMaterial({
        map: makePixelTexture("#6b4f35", ["#523b26", "#806040"]),
      });
      const leafMat = new THREE.MeshLambertMaterial({
        map: makePixelTexture("#3c8527", ["#2f6b1e", "#4ba132", "#255717"]),
      });
      const waterMat = new THREE.MeshLambertMaterial({ color: "#38bdf8", transparent: true, opacity: 0.78 });
      const goldMat = new THREE.MeshLambertMaterial({
        map: makePixelTexture("#facc15", ["#eab308", "#fde047", "#ca8a04"]),
      });
      const obsidianMat = new THREE.MeshLambertMaterial({
        map: makePixelTexture("#1e1633", ["#2e224f", "#140f24", "#3b2c63"]),
      });
      const glowMat = new THREE.MeshBasicMaterial({ color: accentHex });
      const oreMat = new THREE.MeshLambertMaterial({
        map: makePixelTexture("#64748b", [accentHex, "#475569", accentHex]),
        emissive: new THREE.Color(accentHex),
        emissiveIntensity: 0.35,
      });

      const boxGeo = new THREE.BoxGeometry(1, 1, 1);
      const root = new THREE.Group();
      scene.add(root);

      const addBlock = (x: number, y: number, z: number, mat: THREE.Material | THREE.Material[]) => {
        const m = new THREE.Mesh(boxGeo, mat);
        m.position.set(x, y, z);
        root.add(m);
        return m;
      };

      const size = 3;
      for (let x = -size; x <= size; x++) {
        for (let z = -size; z <= size; z++) {
          const dist = Math.abs(x) + Math.abs(z);
          if (dist > 5) continue;
          const isPond = x >= 1 && x <= 2 && z >= 1 && z <= 2;
          if (isPond) {
            addBlock(x, 0, z, waterMat);
            addBlock(x, -1, z, dirtMat);
          } else {
            addBlock(x, 0, z, grassBlockMats);
          }
          const depth = Math.max(1, 4 - Math.floor(dist * 0.7) + (Math.abs(x * 3 + z * 5) % 2));
          for (let d = 1; d <= depth; d++) {
            let mat: THREE.Material = stoneMat;
            if (d === 1) mat = dirtMat;
            else if (d >= 3) mat = deepslateMat;
            else if ((x + z + d) % 5 === 0) mat = oreMat;
            addBlock(x, -d, z, mat);
          }
        }
      }

      for (let y = 1; y <= 3; y++) addBlock(-2, y, -2, woodMat);
      for (let lx = -1; lx <= 1; lx++) {
        for (let lz = -1; lz <= 1; lz++) {
          addBlock(-2 + lx, 3, -2 + lz, leafMat);
          if (Math.abs(lx) + Math.abs(lz) <= 1) addBlock(-2 + lx, 4, -2 + lz, leafMat);
        }
      }
      addBlock(-2, 5, -2, leafMat);

      if (biome === "trophy") {
        for (let px = -1; px <= 1; px++) for (let pz = -1; pz <= 1; pz++) addBlock(px, 1, pz, goldMat);
        addBlock(0, 2, 0, glowMat);
      } else if (biome === "nfc") {
        addBlock(0, 1, 0, obsidianMat);
        addBlock(1, 1, 0, obsidianMat);
        addBlock(-1, 1, 0, obsidianMat);
        addBlock(0, 2, 0, oreMat);
        addBlock(0, 3, 0, glowMat);
      } else {
        for (let px = -1; px <= 1; px++) {
          for (let pz = -1; pz <= 1; pz++) if (Math.abs(px) + Math.abs(pz) <= 1) addBlock(px, 1, pz, obsidianMat);
        }
        addBlock(0, 1, 0, stoneMat);
        addBlock(0, 2, 0, glowMat);
      }

      const beam = new THREE.Mesh(
        new THREE.BoxGeometry(0.42, 14, 0.42),
        new THREE.MeshBasicMaterial({ color: accentHex, transparent: true, opacity: 0.34, depthWrite: false })
      );
      beam.position.set(0, 8.5, 0);
      root.add(beam);

      const xpCube = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.55, 0.55), glowMat);
      xpCube.position.set(0, 3.6, 0);
      root.add(xpCube);

      let dragging = false;
      let lastX = 0;
      let lastY = 0;
      let rotY = 0.65;
      let rotX = 0.08;
      let velY = 0.005;

      const onDown = (e: PointerEvent) => { dragging = true; lastX = e.clientX; lastY = e.clientY; };
      const onMove = (e: PointerEvent) => {
        if (!dragging) return;
        velY = (e.clientX - lastX) * 0.008;
        rotY += velY;
        rotX = Math.max(-0.35, Math.min(0.45, rotX + (e.clientY - lastY) * 0.005));
        lastX = e.clientX;
        lastY = e.clientY;
      };
      const onUp = () => { dragging = false; };
      const dom = renderer.domElement;
      dom.addEventListener("pointerdown", onDown);
      window.addEventListener("pointermove", onMove);
      window.addEventListener("pointerup", onUp);
      cleanupDrag = () => {
        dom.removeEventListener("pointerdown", onDown);
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("pointerup", onUp);
      };

      tickMini = (t: number) => {
        if (!dragging) {
          velY += (0.0045 - velY) * 0.04;
          rotY += velY;
        }
        root.rotation.y = rotY;
        root.rotation.x = rotX;
        root.position.y = Math.sin(t * 1.1) * 0.22;
        xpCube.rotation.y = t * 1.8;
        xpCube.rotation.x = t * 0.9;
        xpCube.position.y = 3.5 + Math.sin(t * 2.2) * 0.25;
        beam.rotation.y = t * 0.8;
      };
    }

    const onResize = () => {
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
      const t = clock.getElapsedTime();
      if (tickFullscreen) tickFullscreen(t);
      if (tickMini) tickMini(t);
      renderer.render(scene, camera);
      raf = requestAnimationFrame(animate);
    };
    raf = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(raf);
      if (cleanupDrag) cleanupDrag();
      window.removeEventListener("resize", onResize);
      renderer.dispose();
      if (renderer.domElement.parentNode === container) container.removeChild(renderer.domElement);
    };
  }, [biome, accentHex, fullscreen, height]);

  if (fullscreen) {
    return (
      <div className="fixed inset-0 z-0 pointer-events-none bg-[#0f172a]">
        {!fallback && <div ref={containerRef} className="w-full h-full" />}
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(circle at 50% 45%, rgba(6,9,24,0.08) 0%, rgba(6,9,24,0.34) 72%, rgba(6,9,24,0.68) 100%)",
          }}
        />
      </div>
    );
  }

  return (
    <div className="mc-panel p-3 select-none">
      <div className="flex items-center justify-between font-terminal text-[10px] uppercase tracking-[0.16em] text-lime-300 border-b-2 border-[#3f3f46] pb-1.5 mb-1">
        <span className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 border border-black" style={{ backgroundColor: accentHex }} />
          {label}
        </span>
        <span className="text-slate-300">VOXEL 3D</span>
      </div>
      {fallback ? (
        <div style={{ height }} className="flex items-center justify-center font-pixel text-[10px] text-lime-300">
          MINECRAFT WORLD
        </div>
      ) : (
        <div ref={containerRef} style={{ height }} className="w-full cursor-grab active:cursor-grabbing" />
      )}
      <div className="mt-1 flex items-center justify-between font-terminal text-[10px] text-slate-300 border-t-2 border-[#3f3f46] pt-1.5">
        <span>BEACON ONLINE</span>
        <span style={{ color: accentHex }}>{sublabel}</span>
      </div>
    </div>
  );
}
