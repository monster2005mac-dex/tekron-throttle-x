"use client";

import Link from "next/link";
import { useEffect } from "react";

export interface MapDestination {
  id: string;
  label: string;
  code: string;
  icon: string;
  color: string;
  href?: string;
  onSelect?: () => void;
  active?: boolean;
  meta?: string;
}

interface Props {
  open: boolean;
  onClose: () => void;
  currentSite: string;
  localItems: MapDestination[];
}

const PORTAL_NODES = [
  { label: "MAIN HUB", code: "NODE_06", icon: "⬢", color: "#22d3ee", url: "https://tekron3-main-controller.vercel.app" },
  { label: "TAG FEEDER", code: "NODE_08", icon: "◈", color: "#2dd4bf", url: "https://tekron-tag-feeder.vercel.app" },
  { label: "LIVE HUB", code: "NODE_07", icon: "★", color: "#facc15", url: "https://tekron-leaderboard.vercel.app" },
  { label: "ROBO SOCCER", code: "ISLAND_01", icon: "⚽", color: "#10b981", url: "https://tekron-robo-soccer.vercel.app" },
  { label: "LINE FOLLOWER", code: "ISLAND_02", icon: "⚡", color: "#38bdf8", url: "https://tekron-line-follower.vercel.app" },
  { label: "DRONE HAVOC", code: "ISLAND_03", icon: "✦", color: "#a855f7", url: "https://tekron-drone-havoc.vercel.app" },
  { label: "THROTTLE X", code: "ISLAND_04", icon: "◉", color: "#ff6b00", url: "https://tekron-throttle-x.vercel.app" },
  { label: "HW HACKATHON", code: "ISLAND_05", icon: "⌘", color: "#f43f5e", url: "https://tekron-hardware-hack.vercel.app" },
];

export function GameWorldMap({ open, onClose, currentSite, localItems }: Props) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#070414]/88 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label="Tekron 3.0 World Map"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl max-h-[90vh] overflow-y-auto cyber-card p-5 sm:p-7 space-y-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-purple-500/40 pb-3">
          <div>
            <div className="font-terminal text-[11px] uppercase tracking-[0.22em] text-cyan-300">
              // WORLD_MAP.SYS — {currentSite.toUpperCase()}
            </div>
            <h2 className="font-pixel text-base sm:text-xl text-white mt-1">
              TEKRON <span className="text-[#8b5cf6]">3.0</span> ARCHIPELAGO
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded border-2 border-purple-400/70 bg-purple-950/70 px-3 py-1.5 font-pixel text-[9px] text-white hover:bg-purple-800 cursor-pointer"
          >
            [ESC] CLOSE
          </button>
        </div>

        {/* Local Pages / Tabs inside this site */}
        {localItems.length > 0 && (
          <div className="space-y-3">
            <div className="font-terminal text-[11px] uppercase tracking-[0.2em] text-amber-300">
              &gt; CURRENT_ISLAND_ZONES ({localItems.length})
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              {localItems.map((item, idx) => {
                const body = (
                  <div
                    className={`rounded-lg border-2 p-3 text-left transition h-full flex flex-col justify-between gap-2 cursor-pointer ${
                      item.active
                        ? "bg-purple-900/55 border-cyan-300 shadow-[0_0_20px_rgba(34,211,238,0.3)]"
                        : "bg-[#0b0720]/90 border-purple-500/40 hover:border-cyan-300"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-lg" style={{ color: item.color }}>{item.icon}</span>
                      <span className="font-pixel text-[8px] text-purple-300">[{idx + 1}]</span>
                    </div>
                    <div>
                      <div className="font-pixel text-[9px] text-white leading-snug">{item.label}</div>
                      <div className="font-terminal text-[10px] text-violet-300/75 mt-0.5">{item.meta ?? item.code}</div>
                    </div>
                  </div>
                );

                if (item.href) {
                  return (
                    <Link key={item.id} href={item.href} onClick={onClose}>
                      {body}
                    </Link>
                  );
                }
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      item.onSelect?.();
                      onClose();
                    }}
                    className="text-left"
                  >
                    {body}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Cross-Site 8-Island Portal Network */}
        <div className="space-y-3 pt-2 border-t border-purple-500/25">
          <div className="font-terminal text-[11px] uppercase tracking-[0.2em] text-cyan-300">
            &gt; GLOBAL_PORTAL_NETWORK (8 NODES)
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {PORTAL_NODES.map((node) => {
              const isHere = node.label.toLowerCase() === currentSite.toLowerCase();
              return (
                <a
                  key={node.code}
                  href={node.url}
                  target={isHere ? undefined : "_blank"}
                  rel={isHere ? undefined : "noreferrer"}
                  className={`rounded-lg border-2 p-3 transition flex flex-col gap-1.5 ${
                    isHere
                      ? "bg-purple-950/80 border-amber-300 shadow-[0_0_18px_rgba(250,204,21,0.28)]"
                      : "bg-[#09061a]/90 border-purple-500/35 hover:border-cyan-300"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-base" style={{ color: node.color }}>{node.icon}</span>
                    <span className="font-terminal text-[9px]" style={{ color: isHere ? "#facc15" : "#a78bfa" }}>
                      {isHere ? "YOU ARE HERE" : node.code}
                    </span>
                  </div>
                  <div className="font-pixel text-[9px] text-white leading-snug">{node.label}</div>
                </a>
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] font-terminal text-violet-300/75 pt-1">
          <span>TIP: Press [M] anywhere to toggle World Map • [1-9] to switch zones</span>
          <span className="text-emerald-300">● ALL PORTALS LINKED</span>
        </div>
      </div>
    </div>
  );
}
