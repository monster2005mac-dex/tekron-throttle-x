"use client";

import { useState, useEffect, useCallback } from "react";
import { PinGate } from "@/components/tekron/PinGate";
import { ConnectionPill } from "@/components/tekron/ConnectionPill";
import { LeaderboardTable } from "@/components/tekron/LeaderboardTable";
import { CyberHero3D } from "@/components/tekron/CyberHero3D";
import { getBrowserSupabase } from "@/lib/tekron/supabase-browser";
import type { PublicLeaderboardRow } from "@/lib/tekron/types";

const EVENT_SLUG = "throttle-x";
const SPEC_FIELDS = ["powertrain","chassis_type","kill_switch_ok","wheel_diameter_mm"];

interface ScanLog {
  id: string;
  uid: string;
  device_id: string;
  status: string;
  payload_mismatch: boolean;
  details: { team_name?: string; leader_name?: string };
  created_at: string;
}

export function GamePortalClient({ initialAuthenticated }: { initialAuthenticated: boolean }) {
  const [authed, setAuthed] = useState(initialAuthenticated);
  const [tab, setTab] = useState<"leaderboard" | "scans" | "specs">("leaderboard");
  const [rows, setRows] = useState<PublicLeaderboardRow[]>([]);
  const [logs, setLogs] = useState<ScanLog[]>([]);
  const [status, setStatus] = useState<"live" | "connecting" | "offline">("connecting");

  const [teamCode, setTeamCode] = useState("");
  const [specValues, setSpecValues] = useState<Record<string, string>>({});
  const [specNotice, setSpecNotice] = useState<string | null>(null);

  const loadLeaderboard = useCallback(async () => {
    const sb = getBrowserSupabase();
    const { data } = await sb
      .from("public_leaderboard")
      .select("*")
      .eq("event_slug", EVENT_SLUG);
    if (data) setRows(data as PublicLeaderboardRow[]);
  }, []);

  const loadLogs = useCallback(async () => {
    const res = await fetch("/api/logs");
    if (res.status === 401) {
      setAuthed(false);
      return;
    }
    if (res.ok) setLogs((await res.json()).logs ?? []);
  }, []);

  useEffect(() => {
    if (!authed) return;
    loadLeaderboard();
    loadLogs();
    const sb = getBrowserSupabase();
    const ch = sb
      .channel(`game-${EVENT_SLUG}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "event_enrollments" }, loadLeaderboard)
      .subscribe((s) => {
        if (s === "SUBSCRIBED") setStatus("live");
        else if (s === "CHANNEL_ERROR" || s === "TIMED_OUT") setStatus("offline");
      });
    const timer = setInterval(loadLeaderboard, 30_000);
    return () => {
      clearInterval(timer);
      sb.removeChannel(ch);
    };
  }, [authed, loadLeaderboard, loadLogs]);

  if (!authed) {
    return (
      <PinGate
        title="Throttle X"
        subtitle="Best Lap • Total Race Time • Powertrain, chassis & kill-switch check"
        accentClass="bg-orange-500 hover:bg-orange-400 text-slate-950"
        accentHex="#ff6b00"
        modelKind="circuit"
        badgeText="TEKRON 3.0 • THROTTLE-X"
        onSuccess={() => setAuthed(true)}
      />
    );
  }

  async function saveSpecs() {
    setSpecNotice(null);
    const res = await fetch("/api/specs", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ team_code: teamCode, specs: specValues }),
    });
    const data = await res.json();
    setSpecNotice(res.ok ? "SPEC SHEET SAVED ✓" : data.error ?? "Failed to save specs");
  }

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    setAuthed(false);
  }

  return (
    <div
      className="cyber-bg min-h-screen text-slate-100"
      style={{ "--tk-accent": "#ff6b00", "--tk-accent-glow": "rgba(255,107,0,0.24)" } as React.CSSProperties}
    >
      <header className="border-b border-orange-500/30 bg-slate-950/75 backdrop-blur-md px-6 py-4 flex flex-wrap items-center justify-between gap-3 sticky top-0 z-20">
        <div>
          <div className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-orange-300">
            TEKRON 3.0 &bull; THROTTLE-X ARENA
          </div>
          <h1 className="text-xl font-black tracking-tight text-white">Throttle X</h1>
        </div>
        <div className="flex items-center gap-2">
          <ConnectionPill status={status} />
          <button onClick={logout} className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 font-mono text-xs font-bold hover:bg-slate-800 transition">
            LOCK
          </button>
        </div>
      </header>

      <nav className="border-b border-slate-800/80 bg-slate-900/50 backdrop-blur px-6 flex gap-1 overflow-x-auto">
        {(["leaderboard", "scans", "specs"] as const).map((t) => (
          <button
            key={t}
            onClick={() => {
              setTab(t);
              if (t === "scans") loadLogs();
            }}
            className={`px-4 py-3 font-mono text-xs font-bold uppercase tracking-wider border-b-2 transition whitespace-nowrap ${
              tab === t ? "border-[var(--tk-accent)] text-orange-300" : "border-transparent text-slate-400 hover:text-slate-200"
            }`}
          >
            {t === "leaderboard" ? "Live Leaderboard" : t === "scans" ? "Gate Scan Log" : "Tech Specs"}
          </button>
        ))}
      </nav>

      <main className="mx-auto max-w-6xl p-6 space-y-6">
        {tab === "leaderboard" && (
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 items-start">
            <div className="lg:col-span-3">
              <LeaderboardTable eventSlug={EVENT_SLUG} rows={rows} />
            </div>
            <div className="lg:col-span-2 space-y-4">
              <CyberHero3D
                kind="circuit"
                accent="#ff6b00"
                secondary="#00f0ff"
                label="3D CIRCUIT ELEVATION & PIT-ZONE VIEWER"
                sublabel="GATE & SENSOR NODE ONLINE"
                height={230}
              />
              <div className="cyber-card p-4 space-y-2 text-xs text-slate-300">
                <div className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-orange-300">
                  Active Endpoints
                </div>
                <div className="font-mono text-[11px] text-slate-400">
                  SCAN: <span className="text-slate-200">POST /api/rfid/scan</span>
                </div>
                <div className="font-mono text-[11px] text-slate-400">
                  SENSOR: <span className="text-slate-200">POST /api/telemetry</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {tab === "scans" && (
          <div className="cyber-card overflow-hidden">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-900/90 font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400 border-b border-slate-800">
                <tr>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Team</th>
                  <th className="px-4 py-3">UID</th>
                  <th className="px-4 py-3">Device</th>
                  <th className="px-4 py-3 text-right">Time</th>
                </tr>
              </thead>
              <tbody>
                {logs.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center font-mono text-xs uppercase tracking-widest text-slate-500">
                      No gate scans recorded yet.
                    </td>
                  </tr>
                ) : (
                  logs.map((l) => (
                    <tr key={l.id} className="border-t border-slate-800/70">
                      <td className="px-4 py-2.5 font-mono text-xs font-bold">
                        <span className={l.status === "OK" ? "text-emerald-300" : l.status === "UNREGISTERED" || l.status === "WRONG_EVENT" ? "text-red-400" : "text-amber-300"}>
                          {l.status}
                        </span>
                        {l.payload_mismatch && <span className="ml-2 text-red-400">(MISMATCH)</span>}
                      </td>
                      <td className="px-4 py-2.5 text-xs font-medium">{l.details?.team_name ?? "—"}</td>
                      <td className="px-4 py-2.5 font-mono text-xs text-slate-400">{l.uid}</td>
                      <td className="px-4 py-2.5 font-mono text-xs text-slate-400">{l.device_id}</td>
                      <td className="px-4 py-2.5 text-right font-mono text-xs text-slate-400">{new Date(l.created_at).toLocaleTimeString()}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        {tab === "specs" && (
          <div className="cyber-card p-6 space-y-4 max-w-xl">
            <h2 className="text-lg font-black uppercase tracking-tight">Submit Team Spec Sheet</h2>
            <input
              value={teamCode}
              onChange={(e) => setTeamCode(e.target.value.toUpperCase())}
              placeholder="TEAM CODE (E.G. TK3-A4K2)"
              className="cyber-input w-full rounded-lg px-3 py-2.5 text-sm font-mono"
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {SPEC_FIELDS.map((field) => (
                <div key={field}>
                  <label className="block font-mono text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                    {field.replace(/_/g, " ")}
                  </label>
                  <input
                    value={specValues[field] ?? ""}
                    onChange={(e) => setSpecValues((prev) => ({ ...prev, [field]: e.target.value }))}
                    className="cyber-input w-full rounded-lg px-3 py-2 text-sm"
                  />
                </div>
              ))}
            </div>
            <button onClick={saveSpecs} className="rounded-lg px-5 py-2.5 font-mono text-xs font-black uppercase tracking-wider transition bg-orange-500 hover:bg-orange-400 text-slate-950">
              Save Spec Sheet
            </button>
            {specNotice && <div className="font-mono text-xs text-orange-300">{specNotice}</div>}
          </div>
        )}
      </main>
    </div>
  );
}
