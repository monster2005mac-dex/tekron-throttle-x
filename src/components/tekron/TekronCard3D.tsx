"use client";

import { useRef, useState, type ReactNode, type MouseEvent, type CSSProperties } from "react";

interface Props {
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
  intensity?: number;
  glowColor?: string;
}

/**
 * Interactive 3D perspective tilt card with cursor-tracked specular sheen
 * and real depth lift — keeps inner dashboard panels feeling tactile & 3D.
 */
export function TekronCard3D({
  children,
  className = "",
  style,
  intensity = 8,
  glowColor = "rgba(34, 211, 238, 0.22)",
}: Props) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [transform, setTransform] = useState("perspective(900px) rotateX(0deg) rotateY(0deg) translateZ(0px)");
  const [sheen, setSheen] = useState({ x: 50, y: 50, opacity: 0 });

  const handleMove = (e: MouseEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const rx = (0.5 - py) * intensity;
    const ry = (px - 0.5) * intensity;
    setTransform(
      `perspective(900px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateZ(8px)`
    );
    setSheen({ x: Math.round(px * 100), y: Math.round(py * 100), opacity: 1 });
  };

  const handleLeave = () => {
    setTransform("perspective(900px) rotateX(0deg) rotateY(0deg) translateZ(0px)");
    setSheen((s) => ({ ...s, opacity: 0 }));
  };

  return (
    <div
      ref={ref}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      style={{
        ...style,
        transform,
        transformStyle: "preserve-3d",
        transition: sheen.opacity ? "transform 90ms ease-out" : "transform 360ms cubic-bezier(0.22,1,0.36,1)",
      }}
      className={`cyber-card tk-card-3d relative overflow-hidden ${className}`}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 z-10 transition-opacity duration-300"
        style={{
          opacity: sheen.opacity,
          background: `radial-gradient(circle 220px at ${sheen.x}% ${sheen.y}%, ${glowColor}, transparent 72%)`,
        }}
      />
      <div className="relative z-20" style={{ transform: "translateZ(14px)" }}>
        {children}
      </div>
    </div>
  );
}
