"use client";

import { useState, FormEvent } from "react";

interface Props {
  title: string;
  subtitle: string;
  accentClass?: string;
  onSuccess: () => void;
}

export function PinGate({
  title,
  subtitle,
  accentClass = "bg-blue-600 hover:bg-blue-500",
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
    <div className="min-h-screen flex items-center justify-center bg-slate-950 px-4">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-sm rounded-2xl border border-slate-800 bg-slate-900 p-7 shadow-2xl"
      >
        <div className="mb-1 text-xs font-bold uppercase tracking-widest text-slate-400">
          Tekron 3.0 &bull; Access Gate
        </div>
        <h1 className="text-2xl font-bold text-white">{title}</h1>
        <p className="mt-1 text-sm text-slate-400">{subtitle}</p>

        <div className="mt-6">
          <label htmlFor="tekron-pin" className="block text-xs font-semibold uppercase tracking-wide text-slate-400">
            6-Digit PIN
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
            className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-center font-mono text-2xl tracking-[0.5em] text-white outline-none focus:border-blue-500"
          />
        </div>

        {error && (
          <div className="mt-3 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-300">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={loading || pin.length !== 6}
          className={`mt-5 w-full rounded-xl py-3 text-sm font-semibold text-white transition disabled:opacity-50 ${accentClass}`}
        >
          {loading ? "Verifying…" : "Unlock Portal"}
        </button>
      </form>
    </div>
  );
}
