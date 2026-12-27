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
 * Generates crisp 16x16 pixel-art Minecraft-style canvas textures
 * so zero external image downloads are required.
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
      if (r > 0.62) {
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
      if (Math.abs(r) > 0.55) {
        ctx.fillStyle = Math.abs(r) > 0.78 ? "#6e4b32" : "#9c704e";
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }
  // Grass overhang pixels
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
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    if (fullscreen) {
      scene.background = new THREE.Color("#1b264f");
      scene.fog = new THREE.Fog("#1b264f", 26, 72);
    }

    const camera = new THREE.PerspectiveCamera(45, w / h, 0.1, 150);
    camera.position.set(fullscreen ? 14 : 10.5, fullscreen ? 10 : 7.5, fullscreen ? 18 : 11.5);
    camera.lookAt(0, 0.8, 0);

    // Classic Minecraft warm sunlight + sky/earth hemisphere bounce
    const hemi = new THREE.HemisphereLight("#b7e4ff", "#4a3b2c", 1.2);
    scene.add(hemi);
    const sun = new THREE.DirectionalLight("#fff2cc", 2.2);
    sun.position.set(14, 22, 12);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    scene.add(sun);

    const beaconLight = new THREE.PointLight(accentHex, 7, 16, 1.5);
    beaconLight.position.set(0, 3.2, 0);
    scene.add(beaconLight);

    // Procedural 16x16 pixel block materials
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
    const waterMat = new THREE.MeshLambertMaterial({
      color: "#38bdf8",
      transparent: true,
      opacity: 0.78,
    });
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
      m.castShadow = true;
      m.receiveShadow = true;
      root.add(m);
      return m;
    };

    // Build a 7x7 floating Minecraft voxel island with natural stepped underside
    const size = 3;
    for (let x = -size; x <= size; x++) {
      for (let z = -size; z <= size; z++) {
        const dist = Math.abs(x) + Math.abs(z);
        if (dist > 5) continue;

        // Water pond corner
        const isPond = x >= 1 && x <= 2 && z >= 1 && z <= 2;
        if (isPond) {
          addBlock(x, 0, z, waterMat);
          addBlock(x, -1, z, dirtMat);
        } else {
          addBlock(x, 0, z, grassBlockMats);
        }

        // Layered dirt / stone / deepslate underside
        const depth = Math.max(1, 4 - Math.floor(dist * 0.7) + ((Math.abs(x * 3 + z * 5) % 2)));
        for (let d = 1; d <= depth; d++) {
          let mat: THREE.Material = stoneMat;
          if (d === 1) mat = dirtMat;
          else if (d >= 3) mat = deepslateMat;
          else if ((x + z + d) % 5 === 0) mat = oreMat;
          addBlock(x, -d, z, mat);
        }
      }
    }

    // Add a classic blocky Minecraft oak tree on the island corner
    const treeX = -2;
    const treeZ = -2;
    for (let y = 1; y <= 3; y++) addBlock(treeX, y, treeZ, woodMat);
    for (let lx = -1; lx <= 1; lx++) {
      for (let lz = -1; lz <= 1; lz++) {
        addBlock(treeX + lx, 3, treeZ + lz, leafMat);
        if (Math.abs(lx) + Math.abs(lz) <= 1) {
          addBlock(treeX + lx, 4, treeZ + lz, leafMat);
        }
      }
    }
    addBlock(treeX, 5, treeZ, leafMat);

    // Centerpiece Minecraft monument based on biome
    if (biome === "trophy") {
      // Gold Beacon Pyramid
      for (let px = -1; px <= 1; px++) {
        for (let pz = -1; pz <= 1; pz++) {
          addBlock(px, 1, pz, goldMat);
        }
      }
      addBlock(0, 2, 0, glowMat);
    } else if (biome === "nfc") {
      // Obsidian & Emerald Enchanting / Trading Pedestal
      addBlock(0, 1, 0, obsidianMat);
      addBlock(1, 1, 0, obsidianMat);
      addBlock(-1, 1, 0, obsidianMat);
      addBlock(0, 2, 0, oreMat);
      addBlock(0, 3, 0, glowMat);
    } else {
      // Hub / Arena Beacon Pedestal
      for (let px = -1; px <= 1; px++) {
        for (let pz = -1; pz <= 1; pz++) {
          if (Math.abs(px) + Math.abs(pz) <= 1) addBlock(px, 1, pz, obsidianMat);
        }
      }
      addBlock(0, 1, 0, stoneMat);
      addBlock(0, 2, 0, glowMat);
    }

    // Glowing vertical Minecraft Beacon Beam
    const beam = new THREE.Mesh(
      new THREE.BoxGeometry(0.42, fullscreen ? 32 : 14, 0.42),
      new THREE.MeshBasicMaterial({
        color: accentHex,
        transparent: true,
        opacity: 0.34,
        depthWrite: false,
      })
    );
    beam.position.set(0, fullscreen ? 17 : 8.5, 0);
    root.add(beam);

    // Floating rotating glowing XP crystal above monument
    const xpCube = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.55, 0.55), glowMat);
    xpCube.position.set(0, 3.6, 0);
    root.add(xpCube);

    // Classic blocky white drifting Minecraft clouds
    const cloudMat = new THREE.MeshBasicMaterial({
      color: fullscreen ? "#cbd5e1" : "#f8fafc",
      transparent: true,
      opacity: fullscreen ? 0.42 : 0.7,
    });
    const clouds: THREE.Group[] = [];
    for (let i = 0; i < (fullscreen ? 10 : 4); i++) {
      const cg = new THREE.Group();
      const cw = 2 + (i % 3);
      for (let b = 0; b < cw; b++) {
        const cm = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.45, 1.4), cloudMat);
        cm.position.set(b * 1.4, (b % 2) * 0.25, (b % 2) * 0.5);
        cg.add(cm);
      }
      cg.position.set(
        (Math.random() - 0.5) * (fullscreen ? 42 : 18),
        fullscreen ? 9 + Math.random() * 5 : 6.2 + (i % 2) * 0.8,
        (Math.random() - 0.5) * (fullscreen ? 32 : 14) - (fullscreen ? 4 : 1)
      );
      scene.add(cg);
      clouds.push(cg);
    }

    // Floating voxel fireflies / XP particles
    const xpCount = fullscreen ? 70 : 30;
    const xpPos = new Float32Array(xpCount * 3);
    for (let i = 0; i < xpCount; i++) {
      xpPos[i * 3] = (Math.random() - 0.5) * (fullscreen ? 28 : 11);
      xpPos[i * 3 + 1] = Math.random() * 6 + 0.5;
      xpPos[i * 3 + 2] = (Math.random() - 0.5) * (fullscreen ? 24 : 11);
    }
    const xpGeo = new THREE.BufferGeometry();
    xpGeo.setAttribute("position", new THREE.BufferAttribute(xpPos, 3));
    const xpPoints = new THREE.Points(
      xpGeo,
      new THREE.PointsMaterial({ color: "#a3e635", size: fullscreen ? 0.28 : 0.2, transparent: true, opacity: 0.9 })
    );
    scene.add(xpPoints);

    // Drag to orbit
    let dragging = false;
    let lastX = 0;
    let lastY = 0;
    let rotY = 0.65;
    let rotX = 0.08;
    let velY = 0.005;

    const onDown = (e: PointerEvent) => {
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
    };
    const onMove = (e: PointerEvent) => {
      if (!dragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      velY = dx * 0.008;
      rotY += velY;
      rotX = Math.max(-0.35, Math.min(0.45, rotX + dy * 0.005));
      lastX = e.clientX;
      lastY = e.clientY;
    };
    const onUp = () => {
      dragging = false;
    };

    const dom = renderer.domElement;
    if (!fullscreen) {
      dom.addEventListener("pointerdown", onDown);
      window.addEventListener("pointermove", onMove);
      window.addEventListener("pointerup", onUp);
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

      clouds.forEach((c, idx) => {
        c.position.x += 0.012 + (idx % 2) * 0.006;
        if (c.position.x > (fullscreen ? 24 : 11)) c.position.x = fullscreen ? -24 : -11;
      });

      xpPoints.rotation.y = t * 0.06;

      renderer.render(scene, camera);
      raf = requestAnimationFrame(animate);
    };
    raf = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(raf);
      if (!fullscreen) {
        dom.removeEventListener("pointerdown", onDown);
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("pointerup", onUp);
      }
      window.removeEventListener("resize", onResize);
      renderer.dispose();
      if (dom.parentNode === container) container.removeChild(dom);
    };
  }, [biome, accentHex, fullscreen, height]);

  if (fullscreen) {
    return (
      <div className="fixed inset-0 z-0 pointer-events-none bg-[#1b264f]">
        {!fallback && <div ref={containerRef} className="w-full h-full" />}
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(circle at 50% 45%, rgba(15,23,42,0.12) 0%, rgba(15,23,42,0.52) 72%, rgba(9,13,26,0.82) 100%)",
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
