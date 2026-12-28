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
 * Minecraft-inspired Game HUD Shell linking every page/tab across Tekron 3.0.
 * Features top HUD bar with green XP bar, bottom square Inventory Hotbar, and [M] Biome Map.
 */
export function GameHudShell({
  siteName,
  subtitle,
  accentHex = "#70c945",
  badge = "TEKRON 3.0",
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
      className="cyber-bg min-h-screen text-white flex flex-col"
      style={{ "--tk-accent": accentHex } as React.CSSProperties}
    >
      {/* Top Minecraft Stone HUD Bar */}
      <header className="sticky top-0 z-30 border-b-4 border-[#0e0f14] bg-[#25272f]/95 backdrop-blur-sm px-3 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-3 shadow-[0_4px_16px_rgba(0,0,0,0.5)]">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMapOpen(true)}
            className="mc-stone-btn px-3 py-2 font-pixel text-[9px] uppercase cursor-pointer text-amber-300"
            title="Open Biome World Map (M)"
          >
            [M] MAP
          </button>
          <div>
            <div className="font-terminal text-[10px] uppercase tracking-[0.18em]" style={{ color: accentHex }}>
              {badge}
            </div>
            <h1 className="font-pixel text-xs sm:text-sm text-white leading-tight drop-shadow-[2px_2px_0_#000]">
              {siteName}
            </h1>
          </div>
        </div>

        {/* Classic Minecraft XP Level Bar */}
        <div className="hidden lg:flex flex-col items-center gap-1 min-w-[240px]">
          <div className="flex items-center justify-between w-full font-pixel text-[8px] text-lime-300">
            <span>LVL 3.0</span>
            <span className="text-slate-300 truncate max-w-[170px]">{subtitle}</span>
          </div>
          <div className="h-2.5 w-full mc-xp-track overflow-hidden">
            <div className="h-full mc-xp-fill w-[82%]" />
          </div>
        </div>

        <div className="flex items-center gap-2">{headerRight}</div>
      </header>

      {/* Main Voxel Viewport */}
      <div className="flex-1 pb-24">{children}</div>

      {/* Bottom Minecraft Inventory Hotbar */}
      <nav
        aria-label="Minecraft Inventory Hotbar"
        className="fixed bottom-3 left-1/2 -translate-x-1/2 z-30 max-w-[96vw] overflow-x-auto mc-panel px-2 py-2 flex items-center gap-1.5"
      >
        {hotbar.map((item, idx) => {
          const inner = (
            <div
              className={`px-2.5 sm:px-3 py-2 flex items-center gap-2 transition whitespace-nowrap cursor-pointer ${
                item.active ? "mc-slot-active text-white" : "mc-slot text-slate-300 hover:text-white"
              }`}
            >
              <span className="font-pixel text-[8px] text-slate-400 hidden sm:inline">{idx + 1}</span>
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
          className="px-3 py-2 flex items-center gap-1.5 mc-stone-btn text-amber-300 whitespace-nowrap cursor-pointer"
        >
          <span className="text-sm">⌖</span>
          <span className="font-pixel text-[8px] sm:text-[9px]">PORTALS</span>
        </button>
      </nav>

      <GameWorldMap
        open={mapOpen}
        onClose={() => setMapOpen(false)}
        currentSite={siteName}
        localItems={hotbar}
      />
    </div>
  );
}
