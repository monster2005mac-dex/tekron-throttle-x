"use client";

import { useEffect, useRef } from "react";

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

function buildModel(kind: CyberModelKind): { vertices: Vec3[]; edges: Edge[] } {
  const box = (cx: number, cy: number, cz: number, sx: number, sy: number, sz: number, offset: number) => {
    const x = sx / 2;
    const y = sy / 2;
    const z = sz / 2;
    const v: Vec3[] = [
      [cx - x, cy - y, cz - z],
      [cx + x, cy - y, cz - z],
      [cx + x, cy + y, cz - z],
      [cx - x, cy + y, cz - z],
      [cx - x, cy - y, cz + z],
      [cx + x, cy - y, cz + z],
      [cx + x, cy + y, cz + z],
      [cx - x, cy + y, cz + z],
    ];
    const e: Edge[] = [
      [0, 1], [1, 2], [2, 3], [3, 0],
      [4, 5], [5, 6], [6, 7], [7, 4],
      [0, 4], [1, 5], [2, 6], [3, 7],
    ].map(([a, b]) => [a + offset, b + offset]);
    return { v, e };
  };

  const ring = (radius: number, y: number, segs: number, offset: number) => {
    const v: Vec3[] = [];
    const e: Edge[] = [];
    for (let i = 0; i < segs; i++) {
      const a = (i / segs) * Math.PI * 2;
      v.push([Math.cos(a) * radius, y, Math.sin(a) * radius]);
      e.push([offset + i, offset + ((i + 1) % segs)]);
    }
    return { v, e };
  };

  const vertices: Vec3[] = [];
  const edges: Edge[] = [];
  const add = (part: { v: Vec3[]; e: Edge[] }) => {
    vertices.push(...part.v);
    edges.push(...part.e);
  };

  switch (kind) {
    case "core": {
      add(box(0, 0, 0, 1.35, 1.35, 1.35, vertices.length));
      add(box(0, 0, 0, 0.72, 0.72, 0.72, vertices.length));
      add(ring(1.45, 0, 16, vertices.length));
      add(ring(1.15, 0.55, 12, vertices.length));
      add(ring(1.15, -0.55, 12, vertices.length));
      break;
    }
    case "nfc": {
      add(box(0, -0.35, 0, 2.2, 0.28, 1.5, vertices.length));
      add(box(0, 0.08, 0, 1.2, 0.12, 1.2, vertices.length));
      add(ring(0.55, 0.5, 18, vertices.length));
      add(ring(0.95, 0.8, 18, vertices.length));
      break;
    }
    case "podium": {
      add(box(0, 0.15, 0, 0.9, 1.45, 0.9, vertices.length));
      add(box(-1.05, -0.15, 0, 0.85, 0.9, 0.85, vertices.length));
      add(box(1.05, -0.3, 0, 0.85, 0.62, 0.85, vertices.length));
      add(ring(1.75, -0.62, 20, vertices.length));
      break;
    }
    case "pitch": {
      add(box(0, -0.25, 0, 2.6, 0.12, 1.65, vertices.length));
      add(box(-1.3, 0.15, 0, 0.28, 0.68, 0.72, vertices.length));
      add(box(1.3, 0.15, 0, 0.28, 0.68, 0.72, vertices.length));
      add(ring(0.45, -0.18, 16, vertices.length));
      break;
    }
    case "track": {
      const segs = 24;
      const o1 = vertices.length;
      for (let i = 0; i < segs; i++) {
        const t = (i / segs) * Math.PI * 2;
        const r = 1.15 + 0.35 * Math.sin(2 * t);
        vertices.push([Math.cos(t) * r, -0.12 + 0.18 * Math.sin(3 * t), Math.sin(t) * r]);
        edges.push([o1 + i, o1 + ((i + 1) % segs)]);
      }
      const o2 = vertices.length;
      for (let i = 0; i < segs; i++) {
        const t = (i / segs) * Math.PI * 2;
        const r = 0.82 + 0.35 * Math.sin(2 * t);
        vertices.push([Math.cos(t) * r, -0.12 + 0.18 * Math.sin(3 * t), Math.sin(t) * r]);
        edges.push([o2 + i, o2 + ((i + 1) % segs)]);
        if (i % 3 === 0) edges.push([o1 + i, o2 + i]);
      }
      break;
    }
    case "gate": {
      const o1 = vertices.length;
      const segs = 18;
      for (let i = 0; i < segs; i++) {
        const a = (i / segs) * Math.PI * 2;
        vertices.push([Math.cos(a) * 1.1, Math.sin(a) * 1.1, 0]);
        edges.push([o1 + i, o1 + ((i + 1) % segs)]);
      }
      const o2 = vertices.length;
      for (let i = 0; i < segs; i++) {
        const a = (i / segs) * Math.PI * 2;
        vertices.push([Math.cos(a) * 1.32, Math.sin(a) * 1.32, 0.25]);
        edges.push([o2 + i, o2 + ((i + 1) % segs)]);
        if (i % 2 === 0) edges.push([o1 + i, o2 + i]);
      }
      add(box(0, -1.2, 0.12, 1.5, 0.18, 0.7, vertices.length));
      break;
    }
    case "circuit": {
      const segs = 28;
      const o1 = vertices.length;
      for (let i = 0; i < segs; i++) {
        const t = (i / segs) * Math.PI * 2;
        vertices.push([Math.cos(t) * 1.45, Math.sin(2 * t) * 0.28, Math.sin(t) * 0.95]);
        edges.push([o1 + i, o1 + ((i + 1) % segs)]);
      }
      add(box(-1.45, 0.2, 0, 0.2, 0.75, 0.9, vertices.length));
      add(box(1.45, 0.2, 0, 0.2, 0.75, 0.9, vertices.length));
      break;
    }
    case "workbench": {
      add(box(0, -0.35, 0, 2.2, 0.14, 1.4, vertices.length));
      add(box(-0.95, -0.78, -0.55, 0.12, 0.72, 0.12, vertices.length));
      add(box(0.95, -0.78, -0.55, 0.12, 0.72, 0.12, vertices.length));
      add(box(-0.95, -0.78, 0.55, 0.12, 0.72, 0.12, vertices.length));
      add(box(0.95, -0.78, 0.55, 0.12, 0.72, 0.12, vertices.length));
      add(box(0, 0.15, 0, 0.9, 0.55, 0.9, vertices.length));
      add(ring(0.9, 0.65, 16, vertices.length));
      break;
    }
  }

  return { vertices, edges };
}

export function CyberHero3D({
  kind,
  accent = "#00f0ff",
  secondary = "#8b5cf6",
  label,
  sublabel,
  height = 240,
}: Props) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const model = buildModel(kind);
    let rotY = 0.6;
    let rotX = 0.42;
    let dragging = false;
    let lastX = 0;
    let lastY = 0;
    let raf = 0;

    const onDown = (e: PointerEvent) => {
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
    };
    const onMove = (e: PointerEvent) => {
      if (!dragging) return;
      rotY += (e.clientX - lastX) * 0.01;
      rotX += (e.clientY - lastY) * 0.01;
      rotX = Math.max(-1.1, Math.min(1.1, rotX));
      lastX = e.clientX;
      lastY = e.clientY;
    };
    const onUp = () => {
      dragging = false;
    };

    canvas.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);

    const particles: Array<{ x: number; y: number; z: number; s: number }> = Array.from(
      { length: 28 },
      (_, i) => ({
        x: Math.sin(i * 12.98) * 2.1,
        y: Math.cos(i * 7.23) * 1.3,
        z: Math.sin(i * 3.71) * 2.1,
        s: (i % 3) * 0.6 + 1,
      })
    );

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
      if (!dragging) rotY += 0.008;
      const w = canvas.getBoundingClientRect().width;
      const h = canvas.getBoundingClientRect().height;
      ctx.clearRect(0, 0, w, h);

      const cx = w / 2;
      const cy = h / 2;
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
        const persp = 4.2 / (4.2 + z2);
        return { px: cx + x1 * scale * persp, py: cy + y2 * scale * persp, depth: z2 };
      };

      // Ambient particles
      for (const p of particles) {
        const pr = project([p.x, p.y, p.z]);
        ctx.fillStyle = secondary;
        ctx.globalAlpha = Math.max(0.12, 0.45 - pr.depth * 0.12);
        ctx.beginPath();
        ctx.arc(pr.px, pr.py, p.s, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      const pts = model.vertices.map(project);

      // Glowing outer edges
      ctx.save();
      ctx.strokeStyle = accent;
      ctx.shadowColor = accent;
      ctx.shadowBlur = 12;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      for (const [a, b] of model.edges) {
        ctx.moveTo(pts[a].px, pts[a].py);
        ctx.lineTo(pts[b].px, pts[b].py);
      }
      ctx.stroke();
      ctx.restore();

      // Vertex nodes
      ctx.fillStyle = "#ffffff";
      for (const pt of pts) {
        ctx.globalAlpha = Math.max(0.35, 0.9 - pt.depth * 0.2);
        ctx.beginPath();
        ctx.arc(pt.px, pt.py, 1.9, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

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
      <div className="flex items-center justify-between text-[11px] font-mono uppercase tracking-[0.18em] text-slate-400">
        <span className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full animate-pulse" style={{ backgroundColor: accent }} />
          {label ?? "3D CAD Viewport"}
        </span>
        <span className="text-slate-500">DRAG TO ORBIT</span>
      </div>
      <canvas
        ref={canvasRef}
        style={{ height }}
        className="w-full cursor-grab active:cursor-grabbing block mt-1"
      />
      {sublabel && (
        <div className="mt-1 flex items-center justify-between text-[11px] font-mono text-slate-400 border-t border-slate-800/80 pt-2">
          <span>{sublabel}</span>
          <span style={{ color: accent }}>FUSION SLOT READY</span>
        </div>
      )}
    </div>
  );
}
