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
  { label: "MAIN HUB", code: "NODE_06", icon: "⬢", color: "#38e8ff", url: "https://tekron3-main-controller.vercel.app" },
  { label: "TAG FEEDER", code: "NODE_08", icon: "◈", color: "#2dd4bf", url: "https://tekron-tag-feeder.vercel.app" },
  { label: "LIVE HUB", code: "NODE_07", icon: "★", color: "#facc15", url: "https://tekron-leaderboard.vercel.app" },
  { label: "ROBO SOCCER", code: "BIOME_01", icon: "⚽", color: "#4ade80", url: "https://tekron-robo-soccer.vercel.app" },
  { label: "LINE FOLLOWER", code: "BIOME_02", icon: "⚡", color: "#38bdf8", url: "https://tekron-line-follower.vercel.app" },
  { label: "DRONE HAVOC", code: "BIOME_03", icon: "✦", color: "#c084fc", url: "https://tekron-drone-havoc.vercel.app" },
  { label: "THROTTLE X", code: "BIOME_04", icon: "◉", color: "#fb923c", url: "https://tekron-throttle-x.vercel.app" },
  { label: "HW HACKATHON", code: "BIOME_05", icon: "⌘", color: "#fb7185", url: "https://tekron-hardware-hack.vercel.app" },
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
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Tekron 3.0 Biome World Map"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl max-h-[90vh] overflow-y-auto mc-panel p-5 sm:p-6 space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-[#121318] pb-3">
          <div>
            <div className="font-terminal text-[11px] uppercase tracking-[0.2em] text-lime-300">
              FAST TRAVEL // {currentSite.toUpperCase()}
            </div>
            <h2 className="font-pixel text-base sm:text-lg text-white mt-1 drop-shadow-[2px_2px_0_#000]">
              WORLD <span className="text-lime-400">BIOME MAP</span>
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="mc-stone-btn px-3 py-1.5 font-pixel text-[9px] text-white cursor-pointer"
          >
            [ESC] CLOSE
          </button>
        </div>

        {localItems.length > 0 && (
          <div className="space-y-2.5">
            <div className="font-pixel text-[9px] text-amber-300 uppercase">
              LOCAL INVENTORY SLOTS ({localItems.length})
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              {localItems.map((item, idx) => {
                const body = (
                  <div
                    className={`p-3 text-left transition h-full flex flex-col justify-between gap-2 cursor-pointer ${
                      item.active ? "mc-slot-active" : "mc-slot hover:border-lime-400"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-lg" style={{ color: item.color }}>{item.icon}</span>
                      <span className="font-pixel text-[8px] text-slate-400">[{idx + 1}]</span>
                    </div>
                    <div>
                      <div className="font-pixel text-[9px] text-white">{item.label}</div>
                      <div className="font-terminal text-[10px] text-slate-400 mt-0.5">{item.meta ?? item.code}</div>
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

        <div className="cyber-divider" />

        <div className="space-y-2.5">
          <div className="font-pixel text-[9px] text-cyan-300 uppercase">
            NETHER PORTAL NETWORK (8 SERVERS)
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
                  className={`p-3 transition flex flex-col gap-1.5 ${
                    isHere ? "mc-slot-active" : "mc-slot hover:border-lime-400"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-base" style={{ color: node.color }}>{node.icon}</span>
                    <span className="font-terminal text-[9px]" style={{ color: isHere ? "#facc15" : "#94a3b8" }}>
                      {isHere ? "SPAWN" : node.code}
                    </span>
                  </div>
                  <div className="font-pixel text-[9px] text-white">{node.label}</div>
                </a>
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] font-terminal text-slate-300 pt-1">
          <span>[M] Toggle Map • [1-9] Select Hotbar Slot</span>
          <span className="text-lime-400">● 8/8 BIOMES LINKED</span>
        </div>
      </div>
    </div>
  );
}
