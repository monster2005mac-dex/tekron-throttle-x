"use client";

import { useEffect, useRef, useState } from "react";

export type CyberModelKind =
  | "core"
  | "nfc"
  | "podium"
  | "pitch"
  | "track"
  | "gate"
  | "circuit"
  | "workbench";

interface Props {
  kind: CyberModelKind;
  accent?: string;
  secondary?: string;
  label?: string;
  sublabel?: string;
  height?: number;
}

type Vec3 = [number, number, number];
type Edge = [number, number];
type Face = number[];

interface Mesh {
  vertices: Vec3[];
  edges: Edge[];
  faces: Face[];
}

function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace("#", "");
  const num = parseInt(clean.length === 3 ? clean.split("").map((c) => c + c).join("") : clean, 16);
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function buildModel(kind: CyberModelKind): Mesh {
  const vertices: Vec3[] = [];
  const edges: Edge[] = [];
  const faces: Face[] = [];

  const addBox = (cx: number, cy: number, cz: number, sx: number, sy: number, sz: number) => {
    const o = vertices.length;
    const x = sx / 2;
    const y = sy / 2;
    const z = sz / 2;
    vertices.push(
      [cx - x, cy - y, cz - z],
      [cx + x, cy - y, cz - z],
      [cx + x, cy + y, cz - z],
      [cx - x, cy + y, cz - z],
      [cx - x, cy - y, cz + z],
      [cx + x, cy - y, cz + z],
      [cx + x, cy + y, cz + z],
      [cx - x, cy + y, cz + z]
    );
    faces.push(
      [o + 0, o + 1, o + 2, o + 3],
      [o + 4, o + 5, o + 6, o + 7],
      [o + 0, o + 1, o + 5, o + 4],
      [o + 2, o + 3, o + 7, o + 6],
      [o + 0, o + 3, o + 7, o + 4],
      [o + 1, o + 2, o + 6, o + 5]
    );
    edges.push(
      [o + 0, o + 1], [o + 1, o + 2], [o + 2, o + 3], [o + 3, o + 0],
      [o + 4, o + 5], [o + 5, o + 6], [o + 6, o + 7], [o + 7, o + 4],
      [o + 0, o + 4], [o + 1, o + 5], [o + 2, o + 6], [o + 3, o + 7]
    );
  };

  const addRing = (radius: number, y: number, segs: number, tiltX = 0, tiltZ = 0) => {
    const o = vertices.length;
    const cx = Math.cos(tiltX);
    const sx = Math.sin(tiltX);
    const cz = Math.cos(tiltZ);
    const sz = Math.sin(tiltZ);
    for (let i = 0; i < segs; i++) {
      const a = (i / segs) * Math.PI * 2;
      const x0 = Math.cos(a) * radius;
      const y0 = y;
      const z0 = Math.sin(a) * radius;
      const y1 = y0 * cx - z0 * sx;
      const z1 = y0 * sx + z0 * cx;
      const x2 = x0 * cz - y1 * sz;
      const y2 = x0 * sz + y1 * cz;
      vertices.push([x2, y2, z1]);
      edges.push([o + i, o + ((i + 1) % segs)]);
    }
  };

  switch (kind) {
    case "core":
      addBox(0, 0, 0, 1.15, 1.15, 1.15);
      addBox(0, 0, 0, 0.58, 0.58, 0.58);
      addRing(1.55, 0, 28, 0.35, 0.25);
      addRing(1.38, 0, 24, -0.55, 0.45);
      addRing(1.22, 0.62, 20);
      addRing(1.22, -0.62, 20);
      break;
    case "nfc":
      addBox(0, -0.35, 0, 2.2, 0.26, 1.5);
      addBox(0, 0.04, 0, 1.25, 0.14, 1.25);
      addRing(0.52, 0.45, 22);
      addRing(0.88, 0.72, 24);
      addRing(1.22, 0.96, 26);
      break;
    case "podium":
      addBox(0, 0.18, 0, 0.92, 1.52, 0.92);
      addBox(-1.08, -0.14, 0, 0.86, 0.92, 0.86);
      addBox(1.08, -0.28, 0, 0.86, 0.64, 0.86);
      addRing(1.82, -0.64, 30);
      addRing(1.45, 0.95, 24, 0.22, -0.18);
      break;
    case "pitch":
      addBox(0, -0.25, 0, 2.55, 0.14, 1.62);
      addBox(-1.28, 0.18, 0, 0.28, 0.72, 0.76);
      addBox(1.28, 0.18, 0, 0.28, 0.72, 0.76);
      addRing(0.46, -0.15, 22);
      addRing(1.75, 0.12, 26, 0.3, 0);
      break;
    case "track": {
      const segs = 28;
      const o1 = vertices.length;
      for (let i = 0; i < segs; i++) {
        const t = (i / segs) * Math.PI * 2;
        const r = 1.22 + 0.32 * Math.sin(2 * t);
        vertices.push([Math.cos(t) * r, -0.1 + 0.2 * Math.sin(3 * t), Math.sin(t) * r]);
        edges.push([o1 + i, o1 + ((i + 1) % segs)]);
      }
      const o2 = vertices.length;
      for (let i = 0; i < segs; i++) {
        const t = (i / segs) * Math.PI * 2;
        const r = 0.84 + 0.32 * Math.sin(2 * t);
        vertices.push([Math.cos(t) * r, -0.1 + 0.2 * Math.sin(3 * t), Math.sin(t) * r]);
        edges.push([o2 + i, o2 + ((i + 1) % segs)]);
        if (i % 2 === 0) edges.push([o1 + i, o2 + i]);
        faces.push([o1 + i, o1 + ((i + 1) % segs), o2 + ((i + 1) % segs), o2 + i]);
      }
      break;
    }
    case "gate": {
      const segs = 22;
      const o1 = vertices.length;
      for (let i = 0; i < segs; i++) {
        const a = (i / segs) * Math.PI * 2;
        vertices.push([Math.cos(a) * 1.08, Math.sin(a) * 1.08, -0.14]);
        edges.push([o1 + i, o1 + ((i + 1) % segs)]);
      }
      const o2 = vertices.length;
      for (let i = 0; i < segs; i++) {
        const a = (i / segs) * Math.PI * 2;
        vertices.push([Math.cos(a) * 1.32, Math.sin(a) * 1.32, 0.2]);
        edges.push([o2 + i, o2 + ((i + 1) % segs)]);
        if (i % 2 === 0) edges.push([o1 + i, o2 + i]);
        faces.push([o1 + i, o1 + ((i + 1) % segs), o2 + ((i + 1) % segs), o2 + i]);
      }
      addBox(0, -1.24, 0.04, 1.5, 0.2, 0.72);
      break;
    }
    case "circuit": {
      const segs = 32;
      const o1 = vertices.length;
      for (let i = 0; i < segs; i++) {
        const t = (i / segs) * Math.PI * 2;
        vertices.push([Math.cos(t) * 1.48, Math.sin(2 * t) * 0.28, Math.sin(t) * 0.96]);
        edges.push([o1 + i, o1 + ((i + 1) % segs)]);
      }
      const o2 = vertices.length;
      for (let i = 0; i < segs; i++) {
        const t = (i / segs) * Math.PI * 2;
        vertices.push([Math.cos(t) * 1.24, Math.sin(2 * t) * 0.28, Math.sin(t) * 0.74]);
        edges.push([o2 + i, o2 + ((i + 1) % segs)]);
        faces.push([o1 + i, o1 + ((i + 1) % segs), o2 + ((i + 1) % segs), o2 + i]);
      }
      addBox(-1.42, 0.22, 0, 0.24, 0.78, 0.92);
      addBox(1.42, 0.22, 0, 0.24, 0.78, 0.92);
      break;
    }
    case "workbench":
      addBox(0, -0.34, 0, 2.24, 0.16, 1.42);
      addBox(-0.96, -0.78, -0.56, 0.14, 0.72, 0.14);
      addBox(0.96, -0.78, -0.56, 0.14, 0.72, 0.14);
      addBox(-0.96, -0.78, 0.56, 0.14, 0.72, 0.14);
      addBox(0.96, -0.78, 0.56, 0.14, 0.72, 0.14);
      addBox(0, 0.16, 0, 0.92, 0.56, 0.92);
      addRing(1.05, 0.65, 22, 0.35, -0.25);
      break;
  }

  return { vertices, edges, faces };
}

export function CyberHero3D({
  kind,
  accent = "#00f0ff",
  secondary = "#8b5cf6",
  label,
  sublabel,
  height = 250,
}: Props) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [angles, setAngles] = useState({ rx: 24, ry: 35 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const mesh = buildModel(kind);
    let rotY = 0.62;
    let rotX = 0.42;
    let velY = 0.009;
    let velX = 0;
    let dragging = false;
    let lastX = 0;
    let lastY = 0;
    let t = 0;
    let raf = 0;
    let frameCount = 0;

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
      velX = dy * 0.008;
      rotY += velY;
      rotX = Math.max(-1.05, Math.min(1.05, rotX + velX));
      lastX = e.clientX;
      lastY = e.clientY;
    };
    const onUp = () => {
      dragging = false;
    };

    canvas.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);

    const particles = Array.from({ length: 42 }, (_, i) => ({
      x: (Math.sin(i * 19.3) * 2.2),
      y: ((i % 10) / 10) * 2.8 - 1.4,
      z: (Math.cos(i * 7.7) * 2.2),
      speed: 0.005 + (i % 4) * 0.0025,
      size: 1 + (i % 3) * 0.7,
    }));

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    const render = () => {
      t += 0.025;
      frameCount++;
      if (!dragging) {
        velY += (0.009 - velY) * 0.04;
        velX *= 0.92;
        rotY += velY;
        rotX = Math.max(-1.05, Math.min(1.05, rotX + velX));
      }

      if (frameCount % 12 === 0) {
        setAngles({
          rx: Math.round((rotX * 180) / Math.PI),
          ry: Math.round((((rotY * 180) / Math.PI) % 360 + 360) % 360),
        });
      }

      const w = canvas.getBoundingClientRect().width;
      const h = canvas.getBoundingClientRect().height;
      ctx.clearRect(0, 0, w, h);

      // Soft radial core glow behind model
      const bgGlow = ctx.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, Math.min(w, h) * 0.52);
      bgGlow.addColorStop(0, hexToRgba(accent, 0.24));
      bgGlow.addColorStop(0.55, hexToRgba(secondary, 0.1));
      bgGlow.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = bgGlow;
      ctx.fillRect(0, 0, w, h);

      const cx = w / 2;
      const cy = h / 2 + Math.sin(t) * 4;
      const scale = Math.min(w, h) * 0.34;
      const cosY = Math.cos(rotY);
      const sinY = Math.sin(rotY);
      const cosX = Math.cos(rotX);
      const sinX = Math.sin(rotX);

      const project = ([x, y, z]: Vec3) => {
        const x1 = x * cosY - z * sinY;
        const z1 = x * sinY + z * cosY;
        const y2 = y * cosX - z1 * sinX;
        const z2 = y * sinX + z1 * cosX;
        const persp = 4.4 / (4.4 + z2);
        return { px: cx + x1 * scale * persp, py: cy + y2 * scale * persp, depth: z2 };
      };

      // Perspective floor grid beneath model
      ctx.save();
      ctx.strokeStyle = hexToRgba(accent, 0.14);
      ctx.lineWidth = 0.8;
      for (let g = -3; g <= 3; g++) {
        const p1 = project([g * 0.72, -1.25, -2.1]);
        const p2 = project([g * 0.72, -1.25, 2.1]);
        ctx.beginPath();
        ctx.moveTo(p1.px, p1.py);
        ctx.lineTo(p2.px, p2.py);
        ctx.stroke();

        const p3 = project([-2.1, -1.25, g * 0.72]);
        const p4 = project([2.1, -1.25, g * 0.72]);
        ctx.beginPath();
        ctx.moveTo(p3.px, p3.py);
        ctx.lineTo(p4.px, p4.py);
        ctx.stroke();
      }
      ctx.restore();

      // Rising holographic particles
      for (const p of particles) {
        p.y -= p.speed;
        if (p.y < -1.5) p.y = 1.5;
        const pr = project([p.x, p.y, p.z]);
        ctx.fillStyle = pr.depth > 0 ? secondary : accent;
        ctx.globalAlpha = Math.max(0.1, 0.55 - pr.depth * 0.15);
        ctx.beginPath();
        ctx.arc(pr.px, pr.py, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      const pts = mesh.vertices.map(project);

      // Depth-sorted translucent shaded faces
      const sortedFaces = mesh.faces
        .map((f) => ({
          f,
          depth: f.reduce((acc, idx) => acc + pts[idx].depth, 0) / f.length,
        }))
        .sort((a, b) => b.depth - a.depth);

      for (const { f, depth } of sortedFaces) {
        const shade = Math.max(0.06, Math.min(0.24, 0.17 - depth * 0.06));
        ctx.beginPath();
        ctx.moveTo(pts[f[0]].px, pts[f[0]].py);
        for (let i = 1; i < f.length; i++) ctx.lineTo(pts[f[i]].px, pts[f[i]].py);
        ctx.closePath();
        ctx.fillStyle = hexToRgba(accent, shade);
        ctx.fill();
      }

      // Outer glowing neon wireframe edges
      ctx.save();
      ctx.strokeStyle = accent;
      ctx.shadowColor = accent;
      ctx.shadowBlur = 16;
      ctx.lineWidth = 1.7;
      ctx.beginPath();
      for (const [a, b] of mesh.edges) {
        ctx.moveTo(pts[a].px, pts[a].py);
        ctx.lineTo(pts[b].px, pts[b].py);
      }
      ctx.stroke();
      ctx.restore();

      // Travelling energy pulse bead along orbit
      const pulseAngle = t * 1.8;
      const bead = project([
        Math.cos(pulseAngle) * 1.62,
        Math.sin(pulseAngle * 0.7) * 0.45,
        Math.sin(pulseAngle) * 1.62,
      ]);
      ctx.save();
      ctx.fillStyle = "#ffffff";
      ctx.shadowColor = accent;
      ctx.shadowBlur = 22;
      ctx.beginPath();
      ctx.arc(bead.px, bead.py, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Specular vertex nodes
      ctx.fillStyle = "#ffffff";
      for (const pt of pts) {
        ctx.globalAlpha = Math.max(0.3, 0.92 - pt.depth * 0.2);
        ctx.beginPath();
        ctx.arc(pt.px, pt.py, 1.8, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // Sweeping holographic scan line
      const scanY = ((Math.sin(t * 0.9) + 1) / 2) * h;
      const scanGrad = ctx.createLinearGradient(0, scanY - 12, 0, scanY + 12);
      scanGrad.addColorStop(0, "rgba(0,0,0,0)");
      scanGrad.addColorStop(0.5, hexToRgba(accent, 0.22));
      scanGrad.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = scanGrad;
      ctx.fillRect(0, scanY - 12, w, 24);

      raf = requestAnimationFrame(render);
    };

    raf = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointerdown", onDown);
    };
  }, [kind, accent, secondary]);

  return (
    <div className="cyber-card relative overflow-hidden p-4 select-none">
      <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-[0.18em] text-slate-300">
        <span className="flex items-center gap-2">
          <span
            className="h-2 w-2 rounded-full animate-pulse"
            style={{ backgroundColor: accent, boxShadow: `0 0 12px ${accent}` }}
          />
          {label ?? "3D HOLOGRAPHIC ARENA"}
        </span>
        <span className="text-slate-400">
          X:{angles.rx}° Y:{angles.ry}°
        </span>
      </div>
      <canvas
        ref={canvasRef}
        style={{ height }}
        className="w-full cursor-grab active:cursor-grabbing block mt-1"
      />
      {sublabel && (
        <div className="mt-1 flex items-center justify-between text-[10px] font-mono text-slate-400 border-t border-slate-800/80 pt-2 tracking-wider">
          <span>{sublabel}</span>
          <span style={{ color: accent }} className="font-bold">
            DRAG • INTERACTIVE 3D
          </span>
        </div>
      )}
    </div>
  );
}
