"use client";

import { useState, FormEvent } from "react";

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
  accentClass = "bg-cyan-400 hover:bg-cyan-300 text-slate-950",
  accentHex = "#7be8ff",
  badgeText = "TEKRON 3.0 • EDITION III",
  onSuccess,
}: Props) {
  const [pin, setPin] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(true);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!/^\d{6}$/.test(pin)) {
      setError("Enter a valid 6-digit PIN.");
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
        setError(data.error ?? "Invalid PIN or locked out.");
        return;
      }
      onSuccess();
    } catch {
      setError("Network error. Please retry.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      className="relative min-h-screen w-full overflow-hidden text-white flex flex-col"
      style={{ "--tk-accent": accentHex, "--tk-accent-glow": `${accentHex}55` } as React.CSSProperties}
    >
      {/* Full-bleed Techfest-style atmospheric hero background */}
      <div className="tf-hero-backdrop">
        <img src="/hero-bg.jpg" alt="Tekron 3.0 Arena" className="tf-hero-img" />
        <div className="tf-hero-vignette" />
        <div className="tf-ambient-orb" style={{ top: "18%", left: "34%" }} />
      </div>

      {/* Top chamfered HUD navigation bar */}
      <header className="relative z-20 flex items-start justify-between px-4 sm:px-8 pt-0">
        <div className="pt-4 font-black text-2xl italic tracking-tighter text-white drop-shadow-[0_2px_12px_rgba(0,0,0,0.85)]">
          TK<span style={{ color: accentHex }}>3</span>
          <sup className="text-[9px] not-italic ml-0.5 text-slate-300">™</sup>
        </div>

        <nav className="tf-topbar hidden md:flex items-center gap-8 px-12 py-3 text-[11px] font-bold uppercase tracking-[0.2em] text-slate-100">
          <span className="opacity-90">Arenas</span>
          <span className="opacity-90">Live Telemetry</span>
          <span className="opacity-90">Competitions</span>
        </nav>

        <button
          type="button"
          onClick={() => setShowModal(true)}
          className="mt-3 rounded-md border border-slate-300/35 bg-slate-900/65 backdrop-blur px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-white hover:bg-slate-800/80 transition cursor-pointer"
        >
          {showModal ? "PIN GATE" : "SIGN IN"}
        </button>
      </header>

      {/* Left floating translucent icon dock */}
      <aside className="hidden lg:flex fixed left-4 top-1/2 -translate-y-1/2 z-20 tf-dock rounded-2xl py-4 px-2.5 flex-col items-center gap-5 text-[10px] text-slate-300">
        <div className="flex flex-col items-center gap-1 opacity-100">
          <span className="text-base">⌂</span>
          <span>Home</span>
        </div>
        <div className="flex flex-col items-center gap-1 opacity-75">
          <span className="text-base">◈</span>
          <span>Events</span>
        </div>
        <div className="flex flex-col items-center gap-1 opacity-75">
          <span className="text-base">◎</span>
          <span>RFID</span>
        </div>
        <div className="flex flex-col items-center gap-1 opacity-75">
          <span className="text-base">⚡</span>
          <span>Live</span>
        </div>
      </aside>

      {/* Right floating translucent badge dock */}
      <aside className="hidden lg:flex fixed right-4 top-1/2 -translate-y-1/2 z-20 tf-dock rounded-2xl py-4 px-3 flex-col items-center gap-4 text-[10px] font-mono font-bold text-slate-300">
        <span title="Robo Soccer">RS</span>
        <span title="Line Follower">LF</span>
        <span title="Drone Havoc">DH</span>
        <span title="Throttle X">TX</span>
        <span title="Hardware Hackathon">HH</span>
      </aside>

      {/* Centerpiece hero title + sleek translucent PIN card */}
      <main className="relative z-10 flex-1 flex flex-col items-center justify-center px-4 py-8 text-center">
        <div className="font-mono text-[11px] uppercase tracking-[0.34em] text-amber-200/90 drop-shadow-[0_2px_10px_rgba(0,0,0,0.85)]">
          {badgeText}
        </div>
        <h1 className="tf-title-chrome mt-2 text-5xl sm:text-7xl font-black tracking-tight leading-none">
          Tekron 3.0
        </h1>
        <div className="mt-2 font-serif text-lg sm:text-2xl tracking-[0.14em] uppercase text-slate-100/95 drop-shadow-[0_2px_14px_rgba(0,0,0,0.9)]">
          {title}
        </div>
        <p className="mt-2 max-w-lg text-xs sm:text-sm text-slate-200/80 drop-shadow-[0_2px_10px_rgba(0,0,0,0.9)]">
          {subtitle}
        </p>

        {showModal && (
          <form
            onSubmit={handleSubmit}
            className="mt-7 w-full max-w-sm rounded-2xl border border-slate-200/25 bg-slate-950/62 backdrop-blur-xl p-6 shadow-[0_24px_70px_rgba(0,0,0,0.72)] space-y-4"
          >
            <div>
              <label
                htmlFor="tekron-pin"
                className="block font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-slate-300"
              >
                Enter 6-Digit Access PIN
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
                className="cyber-input mt-2 w-full rounded-xl px-4 py-3 text-center font-mono text-2xl font-bold tracking-[0.55em]"
              />
              <div className="mt-2.5 flex justify-center gap-2">
                {Array.from({ length: 6 }).map((_, idx) => (
                  <span
                    key={idx}
                    className="h-1 w-8 rounded-full transition-all"
                    style={{
                      backgroundColor: idx < pin.length ? accentHex : "rgba(226,232,240,0.22)",
                      boxShadow: idx < pin.length ? `0 0 12px ${accentHex}` : "none",
                    }}
                  />
                ))}
              </div>
            </div>

            {error && (
              <div className="rounded-lg border border-red-400/40 bg-red-950/60 px-3 py-2 font-mono text-xs text-red-200">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading || pin.length !== 6}
              className={`w-full rounded-xl py-3 font-mono text-xs font-black uppercase tracking-[0.22em] transition disabled:opacity-40 cursor-pointer ${accentClass}`}
            >
              {loading ? "VERIFYING…" : "ENTER ARENA →"}
            </button>
          </form>
        )}
      </main>

      {/* Bottom Techfest-style scroll indicator */}
      <footer className="relative z-10 pb-5 flex flex-col items-center gap-1.5 text-[10px] font-mono uppercase tracking-[0.3em] text-slate-300/80">
        <span>Explore</span>
        <div className="tf-scroll-line" />
      </footer>
    </div>
  );
}
