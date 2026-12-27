"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

interface Props {
  accentHex?: string;
  secondaryHex?: string;
}

export function TekronWorld3D({ accentHex = "#7be8ff", secondaryHex = "#f59e0b" }: Props) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: "high-performance" });
    } catch {
      setWebglFailed(true);
      return;
    }

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#0b0714");
    scene.fog = new THREE.FogExp2("#140b1d", 0.0115);

    const camera = new THREE.PerspectiveCamera(56, width / height, 0.1, 260);
    camera.position.set(0, 11.5, 34);
    camera.lookAt(0, 5.5, -18);

    const accent = new THREE.Color(accentHex);
    const secondary = new THREE.Color(secondaryHex);

    // 1. Twilight Sunset Gradient Sky Dome
    const skyGeo = new THREE.SphereGeometry(180, 32, 24);
    const skyMat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        topColor: { value: new THREE.Color("#090616") },
        midColor: { value: new THREE.Color("#2b193d") },
        horizonColor: { value: new THREE.Color("#d97736") },
        glowColor: { value: accent },
      },
      vertexShader: `
        varying vec3 vWorldPos;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldPos = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform vec3 topColor;
        uniform vec3 midColor;
        uniform vec3 horizonColor;
        uniform vec3 glowColor;
        varying vec3 vWorldPos;
        void main() {
          vec3 dir = normalize(vWorldPos);
          float h = clamp(dir.y * 0.5 + 0.5, 0.0, 1.0);
          vec3 col = mix(horizonColor, midColor, smoothstep(0.45, 0.65, h));
          col = mix(col, topColor, smoothstep(0.62, 0.92, h));
          // Subtle glowing sun disc toward the back-left horizon
          vec3 sunDir = normalize(vec3(-0.38, 0.08, -0.92));
          float sunAmt = max(dot(dir, sunDir), 0.0);
          col += horizonColor * pow(sunAmt, 14.0) * 0.85;
          col += vec3(1.0, 0.92, 0.72) * pow(sunAmt, 160.0) * 1.4;
          col += glowColor * smoothstep(0.35, 0.0, abs(dir.y + 0.02)) * 0.08;
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
    scene.add(new THREE.Mesh(skyGeo, skyMat));

    // 2. Lighting
    const hemi = new THREE.HemisphereLight("#ffbe85", "#1c1230", 1.1);
    scene.add(hemi);
    const sunLight = new THREE.DirectionalLight("#ffb36b", 2.2);
    sunLight.position.set(-30, 18, -50);
    scene.add(sunLight);
    const coreLight = new THREE.PointLight(accentHex, 8, 55, 1.4);
    coreLight.position.set(0, 10, -14);
    scene.add(coreLight);

    // 3. Procedural Terrain & Mountain Valley
    const terrainGeo = new THREE.PlaneGeometry(220, 220, 68, 68);
    terrainGeo.rotateX(-Math.PI / 2);
    const pos = terrainGeo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const distValley = Math.abs(x);
      const ridge =
        Math.max(0, distValley - 14) * 0.32 +
        Math.sin(x * 0.11) * Math.cos(z * 0.09) * 3.4 +
        Math.sin(x * 0.23 + z * 0.19) * 1.4;
      const backRange = z < -45 ? Math.min(28, (-45 - z) * 0.48) : 0;
      pos.setY(i, Math.max(-1, ridge * (z < 20 ? 1 : 0.4) + backRange) - 2.5);
    }
    terrainGeo.computeVertexNormals();
    const terrainMat = new THREE.MeshStandardMaterial({
      color: "#151020",
      roughness: 0.92,
      metalness: 0.18,
      flatShading: true,
    });
    scene.add(new THREE.Mesh(terrainGeo, terrainMat));

    // Glowing cyber valley floor grid
    const gridHelper = new THREE.GridHelper(160, 52, accentHex, "#3c285e");
    gridHelper.position.y = -1.6;
    const gridMat = gridHelper.material as THREE.Material;
    gridMat.transparent = true;
    gridMat.opacity = 0.26;
    scene.add(gridHelper);

    // 4. Futuristic Arena City Towers + 5 Competition Beacon Pillars
    const cityGroup = new THREE.Group();
    const towerMat = new THREE.MeshStandardMaterial({
      color: "#12101f",
      roughness: 0.45,
      metalness: 0.72,
    });
    const stripGeo = new THREE.BoxGeometry(0.16, 1, 0.16);
    const beaconColors = ["#10b981", "#38bdf8", "#8b5cf6", "#ff6b00", "#f43f5e"];

    for (let i = 0; i < 42; i++) {
      const angle = (i / 42) * Math.PI * 2;
      const radius = 22 + (i % 5) * 6.5;
      const tx = Math.cos(angle) * radius;
      const tz = Math.sin(angle) * radius - 22;
      if (tz > 14) continue;
      const h = 4 + ((i * 7) % 15);
      const w = 1.6 + (i % 3) * 0.9;
      const tower = new THREE.Mesh(new THREE.BoxGeometry(w, h, w), towerMat);
      tower.position.set(tx, h / 2 - 2.2, tz);
      cityGroup.add(tower);

      const isBeacon = i % 8 === 0;
      const stripColor = isBeacon ? beaconColors[(i / 8) % beaconColors.length] : i % 2 === 0 ? accentHex : secondaryHex;
      const stripMat = new THREE.MeshBasicMaterial({ color: stripColor });
      const strip = new THREE.Mesh(stripGeo, stripMat);
      strip.scale.set(1, h * 0.92, 1);
      strip.position.set(tx, h / 2 - 2.2, tz + w / 2 + 0.04);
      cityGroup.add(strip);

      // Vertical sky light beam on the 5 competition arena towers
      if (isBeacon) {
        const beamGeo = new THREE.CylinderGeometry(0.08, 0.45, 36, 10, 1, true);
        const beamMat = new THREE.MeshBasicMaterial({
          color: stripColor,
          transparent: true,
          opacity: 0.22,
          side: THREE.DoubleSide,
          depthWrite: false,
        });
        const beam = new THREE.Mesh(beamGeo, beamMat);
        beam.position.set(tx, 16, tz);
        cityGroup.add(beam);
      }
    }
    scene.add(cityGroup);

    // 5. Centerpiece Floating Holographic Core & Gyro Rings
    const coreGroup = new THREE.Group();
    coreGroup.position.set(0, 11.5, -14);

    const innerGeo = new THREE.OctahedronGeometry(2.3, 0);
    const innerMat = new THREE.MeshStandardMaterial({
      color: accent,
      emissive: accent,
      emissiveIntensity: 1.5,
      metalness: 0.85,
      roughness: 0.12,
      wireframe: false,
    });
    const innerCore = new THREE.Mesh(innerGeo, innerMat);
    coreGroup.add(innerCore);

    const cageGeo = new THREE.IcosahedronGeometry(3.4, 1);
    const cageMat = new THREE.MeshBasicMaterial({
      color: accent,
      wireframe: true,
      transparent: true,
      opacity: 0.48,
    });
    const cage = new THREE.Mesh(cageGeo, cageMat);
    coreGroup.add(cage);

    const ring1 = new THREE.Mesh(
      new THREE.TorusGeometry(5.2, 0.08, 12, 80),
      new THREE.MeshBasicMaterial({ color: accent, transparent: true, opacity: 0.82 })
    );
    const ring2 = new THREE.Mesh(
      new THREE.TorusGeometry(6.6, 0.06, 12, 80),
      new THREE.MeshBasicMaterial({ color: secondary, transparent: true, opacity: 0.72 })
    );
    ring2.rotation.x = Math.PI / 2.6;
    const ring3 = new THREE.Mesh(
      new THREE.TorusGeometry(8.1, 0.04, 12, 80),
      new THREE.MeshBasicMaterial({ color: "#e2e8f0", transparent: true, opacity: 0.35 })
    );
    ring3.rotation.y = Math.PI / 3;
    coreGroup.add(ring1, ring2, ring3);
    scene.add(coreGroup);

    // 6. Floating Drone / Energy Particle Swarm
    const starCount = 420;
    const starPositions = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      starPositions[i * 3] = (Math.random() - 0.5) * 120;
      starPositions[i * 3 + 1] = Math.random() * 36 + 1;
      starPositions[i * 3 + 2] = (Math.random() - 0.5) * 110 - 15;
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute("position", new THREE.BufferAttribute(starPositions, 3));
    const starMat = new THREE.PointsMaterial({
      color: accent,
      size: 0.36,
      transparent: true,
      opacity: 0.8,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const stars = new THREE.Points(starGeo, starMat);
    scene.add(stars);

    // 7. Smooth Mouse Parallax & Orbit
    let targetX = 0;
    let targetY = 0;
    const onPointerMove = (e: PointerEvent) => {
      targetX = (e.clientX / window.innerWidth - 0.5) * 2;
      targetY = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener("pointermove", onPointerMove);

    const onResize = () => {
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", onResize);

    // 8. Animation Loop
    let raf = 0;
    const clock = new THREE.Clock();
    const animate = () => {
      const t = clock.getElapsedTime();

      innerCore.rotation.y = t * 0.65;
      innerCore.rotation.x = t * 0.32;
      cage.rotation.y = -t * 0.28;
      ring1.rotation.z = t * 0.45;
      ring1.rotation.x = Math.sin(t * 0.35) * 0.35;
      ring2.rotation.z = -t * 0.32;
      ring3.rotation.x = t * 0.2;
      coreGroup.position.y = 11.5 + Math.sin(t * 0.9) * 0.9;

      // Scroll valley grid smoothly toward viewer
      gridHelper.position.z = (t * 2.4) % (160 / 52);

      // Gentle drifting energy swarm
      stars.rotation.y = t * 0.018;
      stars.position.y = Math.sin(t * 0.4) * 0.6;

      // Smooth cinematic camera glide
      const desiredX = targetX * 6.5 + Math.sin(t * 0.14) * 2.2;
      const desiredY = 11.5 - targetY * 2.8;
      camera.position.x += (desiredX - camera.position.x) * 0.035;
      camera.position.y += (desiredY - camera.position.y) * 0.035;
      camera.lookAt(0, 6.2, -16);

      renderer.render(scene, camera);
      raf = requestAnimationFrame(animate);
    };
    raf = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("resize", onResize);
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [accentHex, secondaryHex]);

  if (webglFailed) {
    return (
      <div className="tf-hero-backdrop">
        <img src="/hero-bg.jpg" alt="Tekron 3.0 Arena" className="tf-hero-img" />
        <div className="tf-hero-vignette" />
      </div>
    );
  }

  return (
    <div className="tf-hero-backdrop">
      <div ref={containerRef} className="absolute inset-0 w-full h-full" />
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at 50% 45%, rgba(8,5,16,0.08) 0%, rgba(5,4,10,0.42) 72%, rgba(5,4,10,0.78) 100%)",
        }}
      />
    </div>
  );
}
