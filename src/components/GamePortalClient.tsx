"use client";

import { useState, useEffect, useCallback } from "react";
import { PinGate } from "@/components/tekron/PinGate";
import { ConnectionPill } from "@/components/tekron/ConnectionPill";
import { LeaderboardTable } from "@/components/tekron/LeaderboardTable";
import { PixelGuideWidget } from "@/components/tekron/PixelGuideWidget";
import { TekronCard3D } from "@/components/tekron/TekronCard3D";
import { TekronCoreScene3D } from "@/components/tekron/TekronCoreScene3D";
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
        subtitle="Arena gate entry, live telemetry scoring & team tech spec terminal."
        accentHex="#ff6b00"
        modelKind="arena"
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

  const checkedInCount = rows.filter((r) => r.checked_in).length;
  const passedCount = rows.filter((r) => r.inspection === "passed").length;

  return (
    <div className="tk-scanlines cyber-bg min-h-screen text-[#f5f2ff]">
      <header className="border-b-2 border-purple-500/50 bg-[#0d0a24]/92 backdrop-blur-md px-6 py-4 flex flex-wrap items-center justify-between gap-3 sticky top-0 z-20">
        <div>
          <div className="font-terminal text-[10px] uppercase tracking-[0.22em]" style={{ color: "#ff6b00" }}>
            &gt; TEKRON 3.0 // ARENA: THROTTLE-X &lt;
          </div>
          <h1 className="font-pixel text-base sm:text-lg text-white mt-1">Throttle X</h1>
        </div>
        <div className="flex items-center gap-2">
          <ConnectionPill status={status} />
          <button onClick={logout} className="rounded border-2 border-slate-500/60 bg-slate-900/80 px-3 py-1.5 font-pixel text-[9px] text-slate-200 hover:bg-slate-800 cursor-pointer">
            LOCK
          </button>
        </div>
      </header>

      <nav className="border-b-2 border-purple-500/30 bg-[#09061a]/85 backdrop-blur px-6 flex gap-1 overflow-x-auto">
        {(["leaderboard", "scans", "specs"] as const).map((t) => (
          <button
            key={t}
            onClick={() => {
              setTab(t);
              if (t === "scans") loadLogs();
            }}
            className={`px-4 py-3 font-terminal text-xs uppercase tracking-[0.16em] border-b-2 transition whitespace-nowrap cursor-pointer ${
              tab === t ? "border-[#8b5cf6] text-cyan-300 bg-purple-950/35" : "border-transparent text-violet-300/70 hover:text-white"
            }`}
          >
            {t === "leaderboard" ? "Leaderboard" : t === "scans" ? "Gate Scans" : "Tech Specs"}
          </button>
        ))}
      </nav>

      <main className="mx-auto max-w-6xl p-6 pb-24 space-y-6">
        {tab === "leaderboard" && (
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-5 items-start">
            <div className="lg:col-span-3">
              <LeaderboardTable eventSlug={EVENT_SLUG} rows={rows} />
            </div>
            <div className="lg:col-span-2 space-y-4 tk-perspective">
              <TekronCoreScene3D
                kind="arena"
                accentHex="#ff6b00"
                label="THROTTLE-X.3D"
                sublabel="DRAG TO ORBIT"
                height={195}
              />
              <TekronCard3D className="p-5 space-y-3" intensity={8} glowColor="#ff6b0033">
                <div className="font-terminal text-[11px] uppercase tracking-[0.2em] text-cyan-300 border-b border-purple-500/35 pb-1.5">
                  // ARENA_NODE.SYS
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded border border-purple-500/30 bg-[#09061a]/80 p-3">
                    <div className="font-terminal text-[10px] text-purple-300">CHECKED IN</div>
                    <div className="font-pixel text-lg text-emerald-300 mt-1">{String(checkedInCount).padStart(2, "0")}</div>
                  </div>
                  <div className="rounded border border-purple-500/30 bg-[#09061a]/80 p-3">
                    <div className="font-terminal text-[10px] text-purple-300">INSPECTED</div>
                    <div className="font-pixel text-lg text-cyan-300 mt-1">{String(passedCount).padStart(2, "0")}</div>
                  </div>
                </div>
                <div className="space-y-1.5 pt-2 border-t border-purple-500/25 font-terminal text-[11px] text-violet-200/85">
                  <div>SCAN: <span className="text-white">POST /api/rfid/scan</span></div>
                  <div>TELEMETRY: <span className="text-white">POST /api/telemetry</span></div>
                </div>
              </TekronCard3D>
            </div>
          </div>
        )}

        {tab === "scans" && (
          <div className="cyber-card overflow-hidden">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#130d2e] font-terminal text-[11px] uppercase tracking-[0.16em] text-cyan-300 border-b border-purple-500/35">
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
                    <td colSpan={5} className="px-4 py-8 text-center font-terminal text-xs uppercase tracking-[0.2em] text-violet-300/60">
                      &gt; NO_SCANS_RECORDED_YET
                    </td>
                  </tr>
                ) : (
                  logs.map((l) => (
                    <tr key={l.id} className="border-t border-purple-500/20">
                      <td className="px-4 py-2.5 font-terminal text-xs font-bold">
                        <span className={l.status === "OK" ? "text-emerald-300" : l.status === "UNREGISTERED" || l.status === "WRONG_EVENT" ? "text-red-400" : "text-amber-300"}>
                          {l.status}
                        </span>
                        {l.payload_mismatch && <span className="ml-2 text-red-400">(MISMATCH)</span>}
                      </td>
                      <td className="px-4 py-2.5 text-xs">{l.details?.team_name ?? "—"}</td>
                      <td className="px-4 py-2.5 font-terminal text-xs text-violet-300">{l.uid}</td>
                      <td className="px-4 py-2.5 font-terminal text-xs text-violet-300">{l.device_id}</td>
                      <td className="px-4 py-2.5 text-right font-terminal text-xs text-violet-300">{new Date(l.created_at).toLocaleTimeString()}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        {tab === "specs" && (
          <div className="cyber-card p-6 space-y-4 max-w-xl">
            <h2 className="font-pixel text-sm text-white">TECH_SPECS.EXE</h2>
            <input
              value={teamCode}
              onChange={(e) => setTeamCode(e.target.value.toUpperCase())}
              placeholder="TEAM CODE (E.G. TK3-A4K2)"
              className="cyber-input w-full rounded px-3 py-2.5 text-sm font-terminal"
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {SPEC_FIELDS.map((field) => (
                <div key={field}>
                  <label className="block font-terminal text-[10px] uppercase tracking-wider text-purple-300 mb-1">
                    {field.replace(/_/g, " ")}
                  </label>
                  <input
                    value={specValues[field] ?? ""}
                    onChange={(e) => setSpecValues((prev) => ({ ...prev, [field]: e.target.value }))}
                    className="cyber-input w-full rounded px-3 py-2 text-sm"
                  />
                </div>
              ))}
            </div>
            <button onClick={saveSpecs} className="tk-explore-btn rounded px-5 py-2.5 font-pixel text-[10px] uppercase cursor-pointer">
              SAVE SPECS
            </button>
            {specNotice && <div className="font-terminal text-xs text-emerald-300">&gt; {specNotice}</div>}
          </div>
        )}
      </main>
      <PixelGuideWidget
        slides={[
          "Throttle X arena terminal is active. Use Gate Scans to monitor RFID taps.",
          "Submit team technical specs under the Tech Specs tab.",
        ]}
      />
    </div>
  );
}
