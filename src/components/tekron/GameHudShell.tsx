"use client";

import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { GameWorldMap, type MapDestination } from "./GameWorldMap";

interface Props {
  siteName: string;
  subtitle: string;
  accentHex?: string;
  badge?: string;
  hotbar: MapDestination[];
  headerRight?: ReactNode;
  children: ReactNode;
}

/**
 * Persistent RPG Game-HUD shell linking every page/tab across Tekron 3.0.
 * Features top HUD bar, bottom numbered action hotbar, and [M] World Map overlay.
 */
export function GameHudShell({
  siteName,
  subtitle,
  accentHex = "#8b5cf6",
  badge = "SYSTEM_VERSION_3.0",
  hotbar,
  headerRight,
  children,
}: Props) {
  const [mapOpen, setMapOpen] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName?.toLowerCase();
      if (tag === "input" || tag === "textarea" || tag === "select" || target?.isContentEditable) {
        return;
      }
      if (e.key === "m" || e.key === "M") {
        e.preventDefault();
        setMapOpen((v) => !v);
        return;
      }
      const num = Number(e.key);
      if (num >= 1 && num <= hotbar.length && !e.metaKey && !e.ctrlKey && !e.altKey) {
        const dest = hotbar[num - 1];
        if (dest?.onSelect) {
          e.preventDefault();
          dest.onSelect();
        } else if (dest?.href) {
          window.location.href = dest.href;
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [hotbar]);

  return (
    <div
      className="tk-scanlines cyber-bg min-h-screen text-[#f5f2ff] flex flex-col"
      style={{ "--tk-accent": accentHex, "--tk-accent-glow": `${accentHex}55` } as React.CSSProperties}
    >
      {/* Top Game HUD Status Bar */}
      <header className="sticky top-0 z-30 border-b-2 border-purple-500/50 bg-[#0d0a24]/92 backdrop-blur-md px-3 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMapOpen(true)}
            className="tk-explore-btn rounded px-2.5 py-1.5 font-pixel text-[9px] uppercase cursor-pointer"
            title="Open World Map (M)"
          >
            [M] MAP
          </button>
          <div>
            <div className="font-terminal text-[10px] uppercase tracking-[0.2em]" style={{ color: accentHex }}>
              &gt; {badge} &lt;
            </div>
            <h1 className="font-pixel text-xs sm:text-base text-white mt-0.5 leading-tight">
              {siteName}
            </h1>
          </div>
        </div>

        <div className="hidden lg:flex items-center gap-3 tk-brand-pill rounded-full px-4 py-1 font-terminal text-[11px] text-violet-200">
          <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
          <span>{subtitle}</span>
        </div>

        <div className="flex items-center gap-2">{headerRight}</div>
      </header>

      {/* Main Game Viewport */}
      <div className="flex-1 pb-24">{children}</div>

      {/* Bottom RPG Action Hotbar (links every page/tab cleanly) */}
      <nav
        aria-label="Game Hotbar Navigation"
        className="fixed bottom-3 left-1/2 -translate-x-1/2 z-30 max-w-[96vw] overflow-x-auto rounded-xl border-2 border-purple-400/60 bg-[#0b0720]/94 backdrop-blur-md px-2 py-2 shadow-[0_10px_34px_rgba(0,0,0,0.75),0_0_24px_rgba(123,63,228,0.4)] flex items-center gap-1.5"
      >
        {hotbar.map((item, idx) => {
          const inner = (
            <div
              className={`rounded-lg px-2.5 sm:px-3.5 py-2 flex items-center gap-2 transition whitespace-nowrap cursor-pointer border ${
                item.active
                  ? "bg-purple-700/80 border-cyan-300 text-white shadow-[0_0_16px_rgba(34,211,238,0.35)]"
                  : "bg-[#130d2e]/80 border-purple-500/30 text-violet-200 hover:border-purple-300 hover:text-white"
              }`}
            >
              <span className="font-pixel text-[8px] text-cyan-300 hidden sm:inline">[{idx + 1}]</span>
              <span className="text-sm" style={{ color: item.color }}>{item.icon}</span>
              <span className="font-pixel text-[8px] sm:text-[9px] uppercase">{item.label}</span>
            </div>
          );

          if (item.href) {
            return (
              <Link key={item.id} href={item.href}>
                {inner}
              </Link>
            );
          }
          return (
            <button key={item.id} type="button" onClick={item.onSelect}>
              {inner}
            </button>
          );
        })}
        <button
          type="button"
          onClick={() => setMapOpen(true)}
          className="rounded-lg px-2.5 sm:px-3 py-2 flex items-center gap-1.5 bg-[#09061a] border border-amber-400/60 text-amber-300 hover:bg-amber-950/50 transition whitespace-nowrap cursor-pointer"
        >
          <span className="text-sm">⌖</span>
          <span className="font-pixel text-[8px] sm:text-[9px]">WORLD</span>
        </button>
      </nav>

      {/* Full-Screen World Map Overlay */}
      <GameWorldMap
        open={mapOpen}
        onClose={() => setMapOpen(false)}
        currentSite={siteName}
        localItems={hotbar}
      />
    </div>
  );
}
