"use client";

import { useState, useEffect, useCallback } from "react";
import { PinGate } from "@/components/tekron/PinGate";
import { ConnectionPill } from "@/components/tekron/ConnectionPill";
import { LeaderboardTable } from "@/components/tekron/LeaderboardTable";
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
    setSpecNotice(res.ok ? "Spec sheet saved ✓" : data.error ?? "Failed to save specs");
  }

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    setAuthed(false);
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <header className="border-b border-slate-800 bg-slate-900 px-6 py-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-xs font-bold uppercase tracking-widest text-blue-400">
            Tekron 3.0 &bull; throttle-x
          </div>
          <h1 className="text-xl font-bold">Throttle X</h1>
        </div>
        <div className="flex items-center gap-2">
          <ConnectionPill status={status} />
          <button onClick={logout} className="rounded-lg bg-slate-800 px-3 py-1.5 text-xs hover:bg-slate-700">
            Lock
          </button>
        </div>
      </header>

      <nav className="border-b border-slate-800 bg-slate-900/40 px-6 flex gap-1">
        {(["leaderboard", "scans", "specs"] as const).map((t) => (
          <button
            key={t}
            onClick={() => {
              setTab(t);
              if (t === "scans") loadLogs();
            }}
            className={`px-4 py-3 text-sm font-medium border-b-2 transition capitalize ${
              tab === t ? "border-blue-500 text-white" : "border-transparent text-slate-400 hover:text-slate-200"
            }`}
          >
            {t === "leaderboard" ? "Live Leaderboard" : t === "scans" ? "Gate Scan Log" : "Tech Specs"}
          </button>
        ))}
      </nav>

      <main className="mx-auto max-w-5xl p-6 space-y-6">
        {tab === "leaderboard" && (
          <div className="space-y-4">
            <LeaderboardTable eventSlug={EVENT_SLUG} rows={rows} />
            <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 text-xs text-slate-400">
              3D Module Slot: <strong>3D Circuit Elevation & Pit-Zone Viewer</strong> (load dynamically with <code>ssr: false</code> when 3D scene assets are added).
            </div>
          </div>
        )}

        {tab === "scans" && (
          <div className="rounded-xl border border-slate-800 bg-slate-900 overflow-hidden">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-800/80 text-xs uppercase text-slate-400">
                <tr>
                  <th className="px-4 py-2.5">Status</th>
                  <th className="px-4 py-2.5">Team</th>
                  <th className="px-4 py-2.5">UID</th>
                  <th className="px-4 py-2.5">Device</th>
                  <th className="px-4 py-2.5 text-right">Time</th>
                </tr>
              </thead>
              <tbody>
                {logs.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-6 text-center text-xs text-slate-400">No gate scans yet.</td>
                  </tr>
                ) : (
                  logs.map((l) => (
                    <tr key={l.id} className="border-t border-slate-800">
                      <td className="px-4 py-2 font-mono text-xs font-bold">
                        <span className={l.status === "OK" ? "text-emerald-400" : l.status === "UNREGISTERED" || l.status === "WRONG_EVENT" ? "text-red-400" : "text-amber-400"}>
                          {l.status}
                        </span>
                        {l.payload_mismatch && <span className="ml-2 text-red-400">(MISMATCH)</span>}
                      </td>
                      <td className="px-4 py-2 text-xs">{l.details?.team_name ?? "—"}</td>
                      <td className="px-4 py-2 font-mono text-xs text-slate-400">{l.uid}</td>
                      <td className="px-4 py-2 font-mono text-xs text-slate-400">{l.device_id}</td>
                      <td className="px-4 py-2 text-right text-xs text-slate-400">{new Date(l.created_at).toLocaleTimeString()}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        {tab === "specs" && (
          <div className="rounded-xl border border-slate-800 bg-slate-900 p-6 space-y-4 max-w-xl">
            <h2 className="text-lg font-bold">Submit Team Spec Sheet</h2>
            <input
              value={teamCode}
              onChange={(e) => setTeamCode(e.target.value.toUpperCase())}
              placeholder="Team Code (e.g. TK3-A4K2)"
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm font-mono"
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {SPEC_FIELDS.map((field) => (
                <div key={field}>
                  <label className="block text-xs uppercase text-slate-400 mb-1">{field.replace(/_/g, " ")}</label>
                  <input
                    value={specValues[field] ?? ""}
                    onChange={(e) => setSpecValues((prev) => ({ ...prev, [field]: e.target.value }))}
                    className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm"
                  />
                </div>
              ))}
            </div>
            <button onClick={saveSpecs} className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-500">
              Save Spec Sheet
            </button>
            {specNotice && <div className="text-xs text-emerald-300">{specNotice}</div>}
          </div>
        )}
      </main>
    </div>
  );
}
