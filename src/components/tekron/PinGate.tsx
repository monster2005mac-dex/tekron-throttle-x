"use client";

import { useState, FormEvent } from "react";
import { TekronIslandWorld3D } from "./TekronIslandWorld3D";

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
  accentHex = "#8b5cf6",
  badgeText = "SYSTEM_VERSION_3.0",
  onSuccess,
}: Props) {
  const [pin, setPin] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!/^\d{6}$/.test(pin)) {
      setError("ERR: PIN must be exactly 6 digits.");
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
        setError(data.error ?? "ACCESS DENIED: Invalid PIN or locked out.");
        return;
      }
      onSuccess();
    } catch {
      setError("NETWORK_ERR: Please retry.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      className="tk-scanlines relative min-h-screen w-full overflow-hidden text-white flex flex-col justify-between"
      style={{ "--tk-accent": accentHex, "--tk-accent-glow": `${accentHex}55` } as React.CSSProperties}
    >
      {/* Advanced 3D Floating-Island Archipelago World */}
      <TekronIslandWorld3D accentHex={accentHex} />

      {/* Official NST × ADYPU Co-Branding Pill */}
      <header className="relative z-20 flex justify-center pt-5 px-4">
        <div className="tk-brand-pill rounded-full px-5 py-2 flex items-center gap-3 text-[11px] font-display font-bold tracking-[0.14em] text-slate-100">
          <span>NEWTON SCHOOL OF TECH</span>
          <span style={{ color: accentHex }} className="font-black">×</span>
          <span>ADYPU</span>
        </div>
      </header>

      {/* Center Tekron 3.0 Hero + Terminal PIN Console */}
      <main className="relative z-10 flex-1 flex flex-col items-center justify-center px-4 py-8 text-center">
        <div className="font-terminal text-xs uppercase tracking-[0.26em] text-cyan-300/95">
          &gt; {badgeText} &lt;<span className="tk-cursor" />
        </div>

        <h1 className="font-pixel mt-4 text-3xl sm:text-5xl tracking-wider leading-tight text-violet-50 cyber-text-glow">
          TEKRON <span style={{ color: accentHex }}>3.0</span>
        </h1>

        <div className="font-display mt-3 text-lg sm:text-2xl font-bold uppercase tracking-[0.18em] text-white">
          {title}
        </div>
        <p className="mt-2 max-w-lg text-xs sm:text-sm text-violet-200/80">
          {subtitle}
        </p>

        <form
          onSubmit={handleSubmit}
          className="mt-7 w-full max-w-sm cyber-card p-6 space-y-4 text-left"
        >
          <div className="flex items-center justify-between text-[10px] font-terminal uppercase tracking-[0.18em] text-cyan-300 border-b border-violet-500/25 pb-2">
            <span>// PIN.AUTH_V3</span>
            <span className="flex items-center gap-1.5 text-emerald-300">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
              LOCKED
            </span>
          </div>

          <div>
            <label
              htmlFor="tekron-pin"
              className="block font-terminal text-[11px] uppercase tracking-[0.18em] text-violet-200/85"
            >
              &gt; INPUT_6_DIGIT_PIN:
            </label>
            <input
              id="tekron-pin"
              type="password"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              value={pin}
              onChange={(e) => setPin(e.target.value.replace(/\D/g, "").slice(0, 6))}
              placeholder="000000"
              className="cyber-input mt-2 w-full rounded-lg px-4 py-3 text-center font-pixel text-lg sm:text-xl tracking-[0.45em]"
            />
            <div className="mt-3 flex justify-center gap-2">
              {Array.from({ length: 6 }).map((_, idx) => (
                <span
                  key={idx}
                  className="h-1.5 w-8 rounded-sm transition-all"
                  style={{
                    backgroundColor: idx < pin.length ? "#22d3ee" : "rgba(139,92,246,0.25)",
                    boxShadow: idx < pin.length ? "0 0 10px #22d3ee" : "none",
                  }}
                />
              ))}
            </div>
          </div>

          {error && (
            <div className="rounded border border-red-400/50 bg-red-950/60 px-3 py-2 font-terminal text-xs text-red-200">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading || pin.length !== 6}
            className="tk-pixel-btn w-full rounded-md py-3 font-pixel text-[11px] uppercase tracking-wider disabled:opacity-45 cursor-pointer"
          >
            {loading ? "VERIFYING..." : "INITIALIZE →"}
          </button>
        </form>
      </main>

      {/* Bottom RPG System Status Bar */}
      <footer className="relative z-10 flex flex-wrap items-center justify-center gap-3 px-4 pb-5 text-[10px] font-terminal uppercase tracking-[0.18em] text-violet-200/75">
        <span className="tk-brand-pill rounded px-3 py-1">
          &gt; WELCOME_TO_TEKRON_3.0
        </span>
        <span className="tk-brand-pill rounded px-3 py-1 text-amber-300">
          5 ARENAS • 8 NODES
        </span>
        <span className="tk-brand-pill rounded px-3 py-1 text-cyan-300">
          // SYSTEM_VERSION_3.0
        </span>
      </footer>
    </div>
  );
}
