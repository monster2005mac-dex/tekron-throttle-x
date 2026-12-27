"use client";

import { useState, FormEvent } from "react";
import { CyberHero3D, type CyberModelKind } from "./CyberHero3D";

interface Props {
  title: string;
  subtitle: string;
  accentClass?: string;
  accentHex?: string;
  modelKind?: CyberModelKind;
  badgeText?: string;
  onSuccess: () => void;
}

export function PinGate({
  title,
  subtitle,
  accentClass = "bg-cyan-500 hover:bg-cyan-400 text-slate-950",
  accentHex = "#00f0ff",
  modelKind = "core",
  badgeText = "TEKRON 3.0 • ACCESS GATE",
  onSuccess,
}: Props) {
  const [pin, setPin] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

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
    <div className="cyber-bg min-h-screen flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-4xl grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
        <div className="hidden md:block">
          <CyberHero3D
            kind={modelKind}
            accent={accentHex}
            label="TEKRON 3.0 • 3D ARENA"
            sublabel="REAL-TIME TELEMETRY NODE"
            height={300}
          />
        </div>

        <form onSubmit={handleSubmit} className="cyber-card p-8 space-y-5">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-slate-700/80 bg-slate-900/70 px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.18em]" style={{ color: accentHex }}>
              <span className="h-1.5 w-1.5 rounded-full animate-pulse" style={{ backgroundColor: accentHex }} />
              {badgeText}
            </div>
            <h1 className="mt-4 text-3xl font-black tracking-tight text-white cyber-text-glow">
              {title}
            </h1>
            <p className="mt-1.5 text-sm text-slate-400 leading-relaxed">{subtitle}</p>
          </div>

          <div className="cyber-divider" />

          <div>
            <label htmlFor="tekron-pin" className="block font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-slate-400">
              6-Digit Security PIN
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
              className="cyber-input mt-2 w-full rounded-xl px-4 py-3.5 text-center font-mono text-3xl font-bold tracking-[0.55em]"
            />
            <div className="mt-2 flex justify-center gap-2">
              {Array.from({ length: 6 }).map((_, idx) => (
                <span
                  key={idx}
                  className="h-1 w-8 rounded-full transition-all"
                  style={{
                    backgroundColor: idx < pin.length ? accentHex : "rgba(148,163,184,0.2)",
                    boxShadow: idx < pin.length ? `0 0 10px ${accentHex}` : "none",
                  }}
                />
              ))}
            </div>
          </div>

          {error && (
            <div className="rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 font-mono text-xs text-red-300">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading || pin.length !== 6}
            className={`w-full rounded-xl py-3.5 font-mono text-sm font-black uppercase tracking-[0.18em] transition disabled:opacity-40 cursor-pointer ${accentClass}`}
          >
            {loading ? "VERIFYING…" : "UNLOCK SYSTEM →"}
          </button>

          <div className="text-center font-mono text-[10px] uppercase tracking-[0.16em] text-slate-500">
            Rate-limited • Server-side Scrypt Verification
          </div>
        </form>
      </div>
    </div>
  );
}
