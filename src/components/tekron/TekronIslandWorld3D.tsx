"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

interface Props {
  accentHex?: string;
}

/**
 * Tekron 3.0 — Advanced 3D Floating-Island Archipelago World
 * Evolves tekronfest.com's 2D isometric floating islands into a real-time
 * WebGL space nebula scene with 1 central Command Island + 5 orbiting Arena Islands.
 */
export function TekronIslandWorld3D({ accentHex = "#8b5cf6" }: Props) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
    } catch {
      setFallback(true);
      return;
    }

    const w = container.clientWidth || window.innerWidth;
    const h = container.clientHeight || window.innerHeight;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, h);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#09061a");
    scene.fog = new THREE.FogExp2("#0d0a24", 0.014);

    const camera = new THREE.PerspectiveCamera(52, w / h, 0.1, 220);
    camera.position.set(0, 12, 34);
    camera.lookAt(0, 0.5, 0);

    // Space nebula dome shader (deep indigo -> violet -> subtle cyan rim)
    const sky = new THREE.Mesh(
      new THREE.SphereGeometry(140, 28, 20),
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        uniforms: {
          cTop: { value: new THREE.Color("#070414") },
          cMid: { value: new THREE.Color("#180f3c") },
          cBot: { value: new THREE.Color("#2a1954") },
          cGlow: { value: new THREE.Color(accentHex) },
        },
        vertexShader: `
          varying vec3 vPos;
          void main() {
            vPos = position;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: `
          uniform vec3 cTop, cMid, cBot, cGlow;
          varying vec3 vPos;
          void main() {
            float y = clamp(normalize(vPos).y * 0.5 + 0.5, 0.0, 1.0);
            vec3 col = mix(cBot, cMid, smoothstep(0.0, 0.5, y));
            col = mix(col, cTop, smoothstep(0.45, 1.0, y));
            float band = exp(-pow((y - 0.42) * 5.0, 2.0));
            col += cGlow * band * 0.14;
            gl_FragColor = vec4(col, 1.0);
          }
        `,
      })
    );
    scene.add(sky);

    // Lights
    scene.add(new THREE.HemisphereLight("#c4b5fd", "#1e1b4b", 1.15));
    const keyLight = new THREE.DirectionalLight("#e0e7ff", 1.9);
    keyLight.position.set(16, 26, 20);
    scene.add(keyLight);
    const rimLight = new THREE.PointLight("#22d3ee", 9, 60, 1.5);
    rimLight.position.set(-14, 10, -8);
    scene.add(rimLight);
    const coreLight = new THREE.PointLight(accentHex, 12, 48, 1.4);
    coreLight.position.set(0, 6, 0);
    scene.add(coreLight);

    // Helper: create a stylized low-poly floating island
    const rockMat = new THREE.MeshStandardMaterial({
      color: "#1a1438",
      roughness: 0.85,
      metalness: 0.25,
      flatShading: true,
    });
    const topMat = new THREE.MeshStandardMaterial({
      color: "#2b2058",
      roughness: 0.7,
      metalness: 0.35,
      flatShading: true,
    });

    function createIsland(radius: number, depth: number, glowColor: string, monumentHeight: number) {
      const group = new THREE.Group();

      // Underside rocky crystal cone
      const base = new THREE.Mesh(new THREE.ConeGeometry(radius, depth, 7), rockMat);
      base.rotation.x = Math.PI;
      base.position.y = -depth / 2;
      group.add(base);

      // Top hex deck
      const deck = new THREE.Mesh(new THREE.CylinderGeometry(radius * 1.03, radius * 0.96, 0.55, 7), topMat);
      deck.position.y = 0.28;
      group.add(deck);

      // Glowing edge ring
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(radius * 1.05, 0.06, 8, 28),
        new THREE.MeshBasicMaterial({ color: glowColor, transparent: true, opacity: 0.85 })
      );
      ring.rotation.x = Math.PI / 2;
      ring.position.y = 0.55;
      group.add(ring);

      // Monument / arena spire
      const spire = new THREE.Mesh(
        new THREE.OctahedronGeometry(radius * 0.28, 0),
        new THREE.MeshStandardMaterial({
          color: glowColor,
          emissive: glowColor,
          emissiveIntensity: 1.4,
          roughness: 0.15,
          metalness: 0.8,
        })
      );
      spire.position.y = monumentHeight;
      spire.name = "spire";
      group.add(spire);

      // Vertical arena beacon beam
      const beam = new THREE.Mesh(
        new THREE.CylinderGeometry(0.06, 0.28, monumentHeight * 4.2, 8, 1, true),
        new THREE.MeshBasicMaterial({
          color: glowColor,
          transparent: true,
          opacity: 0.18,
          side: THREE.DoubleSide,
          depthWrite: false,
        })
      );
      beam.position.y = monumentHeight * 2.2;
      group.add(beam);

      return group;
    }

    // Central Home / Command Island
    const mainIsland = createIsland(4.6, 5.8, accentHex, 3.8);
    mainIsland.position.set(0, -1.2, 0);
    // Add holographic gyro rings around central monument
    const gyro1 = new THREE.Mesh(
      new THREE.TorusGeometry(3.2, 0.05, 10, 64),
      new THREE.MeshBasicMaterial({ color: "#22d3ee", transparent: true, opacity: 0.72 })
    );
    gyro1.position.y = 3.8;
    const gyro2 = new THREE.Mesh(
      new THREE.TorusGeometry(4.1, 0.04, 10, 64),
      new THREE.MeshBasicMaterial({ color: "#facc15", transparent: true, opacity: 0.48 })
    );
    gyro2.position.y = 3.8;
    gyro2.rotation.x = Math.PI / 2.4;
    mainIsland.add(gyro1, gyro2);
    scene.add(mainIsland);

    // 5 Orbiting Competition Arena Islands
    const arenaColors = ["#10b981", "#38bdf8", "#a855f7", "#ff6b00", "#f43f5e"];
    const miniIslands: Array<{ group: THREE.Group; angle: number; radius: number; baseY: number; line: THREE.Line }> = [];

    for (let i = 0; i < 5; i++) {
      const angle = (i / 5) * Math.PI * 2;
      const radius = 12.8;
      const baseY = Math.sin(i * 1.3) * 1.6 + 0.2;
      const isl = createIsland(1.9, 2.7, arenaColors[i], 2.1);
      isl.position.set(Math.cos(angle) * radius, baseY, Math.sin(angle) * radius);
      scene.add(isl);

      // Glowing energy tether connecting each arena island to the central hub
      const lineGeo = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(0, 1.8, 0),
        isl.position.clone().add(new THREE.Vector3(0, 0.6, 0)),
      ]);
      const line = new THREE.Line(
        lineGeo,
        new THREE.LineBasicMaterial({ color: arenaColors[i], transparent: true, opacity: 0.4 })
      );
      scene.add(line);

      miniIslands.push({ group: isl, angle, radius, baseY, line });
    }

    // Crisp space starfield + floating pixel dust
    const count = 650;
    const starPos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      starPos[i * 3] = (Math.random() - 0.5) * 140;
      starPos[i * 3 + 1] = (Math.random() - 0.5) * 80;
      starPos[i * 3 + 2] = (Math.random() - 0.5) * 120 - 10;
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute("position", new THREE.BufferAttribute(starPos, 3));
    const stars = new THREE.Points(
      starGeo,
      new THREE.PointsMaterial({
        color: "#e9d5ff",
        size: 0.34,
        transparent: true,
        opacity: 0.85,
        depthWrite: false,
      })
    );
    scene.add(stars);

    // Subtle pointer parallax
    let px = 0;
    let py = 0;
    const onMove = (e: PointerEvent) => {
      px = (e.clientX / window.innerWidth - 0.5) * 2;
      py = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener("pointermove", onMove);

    const onResize = () => {
      const nw = container.clientWidth || window.innerWidth;
      const nh = container.clientHeight || window.innerHeight;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    };
    window.addEventListener("resize", onResize);

    let raf = 0;
    const clock = new THREE.Clock();
    const tick = () => {
      const t = clock.getElapsedTime();

      mainIsland.position.y = -1.2 + Math.sin(t * 0.7) * 0.4;
      mainIsland.rotation.y = t * 0.08;
      gyro1.rotation.z = t * 0.55;
      gyro1.rotation.x = Math.sin(t * 0.4) * 0.5;
      gyro2.rotation.z = -t * 0.4;

      miniIslands.forEach((m, idx) => {
        const a = m.angle + t * 0.11;
        const x = Math.cos(a) * m.radius;
        const z = Math.sin(a) * m.radius;
        const y = m.baseY + Math.sin(t * 1.1 + idx * 1.4) * 0.65;
        m.group.position.set(x, y, z);
        const spire = m.group.getObjectByName("spire");
        if (spire) spire.rotation.y = t * 1.2 + idx;

        const attr = m.line.geometry.attributes.position as THREE.BufferAttribute;
        attr.setXYZ(0, 0, mainIsland.position.y + 3.4, 0);
        attr.setXYZ(1, x, y + 0.6, z);
        attr.needsUpdate = true;
      });

      stars.rotation.y = t * 0.012;

      camera.position.x += (px * 7.5 - camera.position.x) * 0.04;
      camera.position.y += (12 - py * 3.5 - camera.position.y) * 0.04;
      camera.lookAt(0, 0.8, 0);

      renderer.render(scene, camera);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("resize", onResize);
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [accentHex]);

  if (fallback) return <div className="tk-world-container" />;

  return (
    <div className="tk-world-container">
      <div ref={containerRef} className="absolute inset-0 w-full h-full" />
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at 50% 44%, rgba(9,6,26,0.12) 0%, rgba(9,6,26,0.52) 70%, rgba(7,4,20,0.82) 100%)",
        }}
      />
    </div>
  );
}
