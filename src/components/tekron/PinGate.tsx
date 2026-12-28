"use client";

import { useState, FormEvent } from "react";
import { MinecraftWorld3D, type MinecraftBiome } from "./MinecraftWorld3D";
import { PixelGuideWidget } from "./PixelGuideWidget";

interface Props {
  title: string;
  subtitle: string;
  accentClass?: string;
  accentHex?: string;
  modelKind?: string;
  badgeText?: string;
  onSuccess: () => void;
}

export function PinGate({
  title,
  subtitle,
  accentHex = "#55a630",
  modelKind = "hub",
  onSuccess,
}: Props) {
  const [pin, setPin] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const biome: MinecraftBiome =
    modelKind === "nfc" ? "nfc" : modelKind === "trophy" ? "trophy" : modelKind === "hub" || modelKind === "core" ? "hub" : "arena";

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!/^\d{6}$/.test(pin)) {
      setError("ERR: Enter a 6-digit PIN.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/pin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pin }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error ?? "ACCESS DENIED.");
        return;
      }
      onSuccess();
    } catch {
      setError("NETWORK ERROR. Retry.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="relative min-h-screen w-full overflow-hidden flex flex-col justify-between text-white">
      {/* Live Fullscreen 3D Minecraft Voxel Island World */}
      <MinecraftWorld3D biome={biome} accentHex={accentHex} fullscreen />

      {/* Top Co-Branding Stone Bar */}
      <header className="relative z-20 flex justify-center pt-5 px-4">
        <div className="tk-brand-pill px-5 py-2 flex items-center gap-3 text-[10px] sm:text-xs font-pixel text-slate-100">
          <span>NST</span>
          <span className="text-lime-400">×</span>
          <span>ADYPU</span>
          <span className="text-amber-300 hidden sm:inline">• TEKRON 3.0</span>
        </div>
      </header>

      {/* Center Minecraft World Launcher */}
      <main className="relative z-10 flex-1 flex flex-col items-center justify-center px-4 py-8 text-center">
        <h1 className="font-pixel text-3xl sm:text-6xl tracking-wide leading-tight tk-title-3d">
          TEKRON <span className="text-lime-400">3.0</span>
        </h1>
        <div className="mt-3 font-pixel text-[10px] sm:text-xs uppercase tracking-widest text-amber-300 drop-shadow-[2px_2px_0_#000]">
          {title}
        </div>
        <p className="mt-2.5 max-w-md font-terminal text-sm text-slate-100/95 leading-relaxed drop-shadow-[1px_1px_0_#000]">
          {subtitle}
        </p>

        {/* Beveled Stone PIN Unlock Panel */}
        <form
          onSubmit={handleSubmit}
          className="mt-7 w-full max-w-sm mc-panel p-6 space-y-4 text-left"
        >
          <div className="flex items-center justify-between font-pixel text-[9px] text-lime-300 border-b-2 border-[#121318] pb-2">
            <span>SERVER LOGIN</span>
            <span className="text-amber-300">LVL 3.0</span>
          </div>

          <div>
            <label htmlFor="tekron-pin" className="block font-terminal text-xs uppercase text-slate-200 mb-1.5">
              &gt; ENTER 6-DIGIT ACCESS PIN:
            </label>
            <input
              id="tekron-pin"
              type="password"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              value={pin}
              onChange={(e) => setPin(e.target.value.replace(/\D/g, "").slice(0, 6))}
              placeholder="••••••"
              className="cyber-input w-full px-4 py-3 text-center font-pixel text-lg tracking-[0.45em]"
            />
            <div className="mt-3 h-2.5 w-full mc-xp-track overflow-hidden">
              <div
                className="h-full mc-xp-fill transition-all duration-150"
                style={{ width: `${(pin.length / 6) * 100}%` }}
              />
            </div>
          </div>

          {error && (
            <div className="border-2 border-red-500 bg-red-950/90 px-3 py-2 font-terminal text-xs text-red-200">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading || pin.length !== 6}
            className="tk-explore-btn w-full py-3.5 font-pixel text-xs uppercase tracking-widest disabled:opacity-50 cursor-pointer"
          >
            {loading ? "SPAWNING..." : "ENTER WORLD"}
          </button>
        </form>
      </main>

      {/* Bottom Minecraft Status */}
      <footer className="relative z-10 flex justify-center sm:justify-start pb-4 px-4 sm:px-6">
        <div className="tk-brand-pill px-4 py-1.5 font-terminal text-xs text-lime-300 flex items-center gap-2">
          <span className="h-2 w-2 bg-lime-400 border border-black mc-beacon-dot" />
          <span>ONLINE &bull; 8 LINKED WORLDS</span>
        </div>
      </footer>

      <PixelGuideWidget
        flushBottom
        slides={[
          `Welcome to ${title}! Enter your 6-digit PIN and hit ENTER WORLD.`,
          "Every arena is a live 3D voxel island linked via the [M] World Map!",
        ]}
      />
    </div>
  );
}
