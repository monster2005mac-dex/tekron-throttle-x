"use client";

import { useState } from "react";
import type { EventSlug, PublicLeaderboardRow } from "@/lib/tekron/types";
import { formatMs, sortLeaderboard } from "@/lib/tekron/ranking";

interface Props {
  eventSlug: EventSlug;
  rows: PublicLeaderboardRow[];
  compact?: boolean;
  dark?: boolean;
}

export function LeaderboardTable({ eventSlug, rows, compact = false, dark = true }: Props) {
  const [showPending, setShowPending] = useState(false);
  const { ranked, pending } = sortLeaderboard(eventSlug, rows);
  const visible = compact ? ranked.slice(0, 5) : ranked;

  const surface = dark ? "bg-slate-900/70 border-slate-800 text-slate-100" : "bg-white border-slate-200 text-slate-900";
  const headBg = dark ? "bg-slate-800/80 text-slate-400" : "bg-slate-50 text-slate-600";
  const rowBorder = dark ? "border-slate-800/80" : "border-slate-100";

  return (
    <div className={`rounded-xl border overflow-hidden ${surface}`}>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className={`text-xs uppercase tracking-wider ${headBg}`}>
            <tr>
              <th className="px-3 py-2.5 w-12">#</th>
              <th className="px-3 py-2.5">Team</th>
              {eventSlug === "robo-soccer" && (
                <>
                  <th className="px-3 py-2.5 text-right">Pts</th>
                  <th className="px-3 py-2.5 text-right">W/L</th>
                  <th className="px-3 py-2.5 text-right">GD</th>
                  {!compact && <th className="px-3 py-2.5 text-right">GF/GA</th>}
                </>
              )}
              {eventSlug === "line-follower" && (
                <>
                  <th className="px-3 py-2.5 text-right">Net Time</th>
                  {!compact && <th className="px-3 py-2.5 text-right">Raw</th>}
                  <th className="px-3 py-2.5 text-right">Pen</th>
                </>
              )}
              {eventSlug === "drone-havoc" && (
                <>
                  <th className="px-3 py-2.5 text-right">Gates</th>
                  <th className="px-3 py-2.5 text-right">Net Time</th>
                  {!compact && <th className="px-3 py-2.5 text-right">Pen</th>}
                </>
              )}
              {eventSlug === "throttle-x" && (
                <>
                  <th className="px-3 py-2.5 text-right">Best Lap</th>
                  {!compact && <th className="px-3 py-2.5 text-right">Total</th>}
                </>
              )}
              {eventSlug === "hardware-hack" && (
                <>
                  <th className="px-3 py-2.5 text-right">Score</th>
                  {!compact && <th className="px-3 py-2.5 text-right">Status</th>}
                </>
              )}
            </tr>
          </thead>
          <tbody>
            {visible.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-6 text-center text-xs text-slate-400">
                  No completed runs yet.
                </td>
              </tr>
            ) : (
              visible.map((r, i) => (
                <tr key={r.enrollment_id} className={`border-t ${rowBorder}`}>
                  <td className="px-3 py-2 font-mono font-bold">
                    {i === 0 ? "🥇" : i === 1 ? "🥈" : i === 2 ? "🥉" : i + 1}
                  </td>
                  <td className="px-3 py-2">
                    <div className="font-semibold leading-tight">{r.team_name}</div>
                    <div className="font-mono text-[11px] text-slate-400">{r.team_code}</div>
                  </td>
                  {eventSlug === "robo-soccer" && (
                    <>
                      <td className="px-3 py-2 text-right font-mono font-bold">{r.points}</td>
                      <td className="px-3 py-2 text-right font-mono">{r.wins}/{r.losses}</td>
                      <td className="px-3 py-2 text-right font-mono">{r.goal_diff >= 0 ? `+${r.goal_diff}` : r.goal_diff}</td>
                      {!compact && (
                        <td className="px-3 py-2 text-right font-mono text-slate-400">
                          {r.goals_for}/{r.goals_against}
                        </td>
                      )}
                    </>
                  )}
                  {eventSlug === "line-follower" && (
                    <>
                      <td className="px-3 py-2 text-right font-mono font-bold">{formatMs(r.net_time_ms)}</td>
                      {!compact && <td className="px-3 py-2 text-right font-mono text-slate-400">{formatMs(r.best_time_ms)}</td>}
                      <td className="px-3 py-2 text-right font-mono text-amber-400">+{Number(r.penalty_s).toFixed(1)}s</td>
                    </>
                  )}
                  {eventSlug === "drone-havoc" && (
                    <>
                      <td className="px-3 py-2 text-right font-mono font-bold">{r.gates_cleared}</td>
                      <td className="px-3 py-2 text-right font-mono">{formatMs(r.net_time_ms)}</td>
                      {!compact && <td className="px-3 py-2 text-right font-mono text-amber-400">+{Number(r.penalty_s).toFixed(1)}s</td>}
                    </>
                  )}
                  {eventSlug === "throttle-x" && (
                    <>
                      <td className="px-3 py-2 text-right font-mono font-bold">{formatMs(r.best_lap_ms)}</td>
                      {!compact && <td className="px-3 py-2 text-right font-mono text-slate-400">{formatMs(r.total_time_ms)}</td>}
                    </>
                  )}
                  {eventSlug === "hardware-hack" && (
                    <>
                      <td className="px-3 py-2 text-right font-mono font-bold">{Number(r.score).toFixed(1)}</td>
                      {!compact && (
                        <td className="px-3 py-2 text-right text-xs">
                          <span className={r.checked_in ? "text-emerald-400" : "text-slate-400"}>
                            {r.checked_in ? "Checked In" : "Pending"}
                          </span>
                        </td>
                      )}
                    </>
                  )}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {!compact && pending.length > 0 && (
        <div className={`border-t px-3 py-2 ${rowBorder}`}>
          <button
            type="button"
            onClick={() => setShowPending((v) => !v)}
            className="text-xs font-medium text-slate-400 hover:text-slate-200 transition"
          >
            {showPending ? "Hide" : "Show"} Pending Runs ({pending.length})
          </button>
          {showPending && (
            <div className="mt-2 grid grid-cols-2 sm:grid-cols-3 gap-1.5">
              {pending.map((p) => (
                <div key={p.enrollment_id} className="rounded bg-slate-800/60 px-2 py-1 text-xs">
                  <span className="font-mono text-slate-400">{p.team_code}</span>{" "}
                  <span className="font-medium">{p.team_name}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
