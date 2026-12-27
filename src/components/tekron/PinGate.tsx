"use client";

import { useState, FormEvent } from "react";
import { PixelGuideWidget } from "./PixelGuideWidget";
import { TekronCard3D } from "./TekronCard3D";
import { TekronCoreScene3D, type DioramaKind } from "./TekronCoreScene3D";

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
  accentHex = "#22d3ee",
  modelKind = "hub",
  onSuccess,
}: Props) {
  const dioramaKind: DioramaKind =
    modelKind === "nfc" ? "nfc" : modelKind === "trophy" ? "trophy" : modelKind === "hub" || modelKind === "core" ? "hub" : "arena";
  const [pin, setPin] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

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
    <div className="tk-scanlines relative min-h-screen w-full overflow-hidden flex flex-col justify-between text-[#f5f2ff]">
      {/* Exact tekronfest.com style layered pixel-art night sky + violet clouds */}
      <div className="tk-pixel-sky" />
      <div className="tk-pixel-sky-shade" />

      {/* Top NST × ADYPU Branding Pill */}
      <header className="relative z-20 flex justify-center pt-5 px-4">
        <div className="tk-brand-pill rounded-full px-5 py-2 flex items-center gap-3 text-[10px] sm:text-xs font-display font-bold tracking-[0.14em] text-violet-50">
          <span>NEWTON SCHOOL OF TECHNOLOGY</span>
          <span className="text-purple-400 font-black">X</span>
          <span>ADYPU</span>
        </div>
      </header>

      {/* Center Hero + Real 3D Diorama + 3D Tilt PIN Console */}
      <main className="relative z-10 flex-1 flex flex-col items-center justify-center px-4 py-6 text-center tk-perspective">
        <h1 className="font-pixel text-3xl sm:text-6xl tracking-wide leading-tight tk-title-3d">
          <span className="text-[#f5f2ff]">TEKRON</span>{" "}
          <span className="text-[#8b5cf6]">3.0</span>
        </h1>

        <div className="font-terminal mt-3 text-sm sm:text-base tracking-[0.22em] text-violet-100">
          &gt; NEWTON SCHOOL OF TECHNOLOGY &lt;
        </div>

        <div className="mt-2 font-display text-xs sm:text-sm font-bold uppercase tracking-[0.2em] text-cyan-300">
          {title}
        </div>

        {/* 4-box Tekron countdown frame with 3D tilt */}
        <TekronCard3D intensity={10} className="mt-5 inline-flex items-center gap-2 sm:gap-3 px-3 py-2.5 !rounded-lg">
          {[
            { v: "00", l: "DAYS" },
            { v: "00", l: "HRS" },
            { v: "00", l: "MIN" },
            { v: "00", l: "SEC" },
          ].map((u) => (
            <div key={u.l} className="tk-digit-box rounded px-2.5 sm:px-3 py-1.5 min-w-[46px] sm:min-w-[54px]">
              <div className="font-pixel text-sm sm:text-base text-white">{u.v}</div>
              <div className="font-terminal text-[9px] text-purple-300 mt-0.5">{u.l}</div>
            </div>
          ))}
        </TekronCard3D>

        <p className="mt-4 max-w-xl font-terminal text-xs sm:text-sm text-violet-100/85 leading-relaxed">
          {subtitle}
        </p>

        {/* Side-by-side 3D Floating Island Diorama + 3D Tilt Terminal PIN Console */}
        <div className="mt-6 w-full max-w-3xl grid grid-cols-1 md:grid-cols-2 gap-5 items-center">
          <div className="hidden md:block">
            <TekronCoreScene3D
              kind={dioramaKind}
              accentHex={accentHex}
              label={`${title.toUpperCase().slice(0, 14)}.3D`}
              sublabel="DRAG TO ORBIT"
              height={215}
            />
          </div>

          <TekronCard3D intensity={9} className="w-full p-5 text-left">
            <form onSubmit={handleSubmit} className="space-y-3.5">
              <div className="flex items-center justify-between text-[10px] font-terminal uppercase tracking-[0.18em] text-cyan-300 border-b border-purple-500/35 pb-1.5">
                <span>// SYSTEM_AUTH_V3.0</span>
                <span className="text-amber-300">6-DIGIT PIN</span>
              </div>

              <input
                id="tekron-pin"
                type="password"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={6}
                value={pin}
                onChange={(e) => setPin(e.target.value.replace(/\D/g, "").slice(0, 6))}
                placeholder="••••••"
                className="cyber-input w-full rounded px-4 py-2.5 text-center font-pixel text-lg tracking-[0.45em]"
              />

              {error && (
                <div className="rounded border border-red-400/60 bg-red-950/70 px-3 py-2 font-terminal text-xs text-red-200">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading || pin.length !== 6}
                className="tk-explore-btn w-full rounded py-3 font-pixel text-xs uppercase tracking-widest disabled:opacity-50 cursor-pointer"
              >
                {loading ? "LOADING..." : "EXPLORE"}
              </button>
            </form>
          </TekronCard3D>
        </div>
      </main>

      {/* Bottom status bar */}
      <footer className="relative z-10 flex justify-center pb-4 px-4">
        <div className="font-terminal text-[11px] tracking-[0.18em] text-violet-200/75">
          &gt; WELCOME TO TEKRON 3.0<span className="tk-cursor" />
        </div>
      </footer>

      {/* Bottom-right pixel-art guide sprite + RPG dialogue box */}
      <PixelGuideWidget
        slides={[
          `Welcome to ${title}! Enter your 6-digit access PIN to unlock this arena terminal.`,
          "Use the EXPLORE button after typing your PIN to access live controls & scoreboards.",
        ]}
      />
    </div>
  );
}
