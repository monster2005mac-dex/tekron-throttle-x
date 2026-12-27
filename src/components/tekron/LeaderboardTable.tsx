"use client";

import { useState } from "react";
import type { EventSlug, PublicLeaderboardRow } from "@/lib/tekron/types";
import { formatMs, sortLeaderboard } from "@/lib/tekron/ranking";

interface Props {
  eventSlug: EventSlug;
  rows: PublicLeaderboardRow[];
  compact?: boolean;
}

export function LeaderboardTable({ eventSlug, rows, compact = false }: Props) {
  const [showPending, setShowPending] = useState(false);
  const { ranked, pending } = sortLeaderboard(eventSlug, rows);
  const visible = compact ? ranked.slice(0, 5) : ranked;

  const rankBadge = (i: number) => {
    if (i === 0) return "bg-amber-400/20 text-amber-300 border-amber-400/50 shadow-[0_0_12px_rgba(251,191,36,0.28)]";
    if (i === 1) return "bg-slate-300/15 text-slate-200 border-slate-300/40";
    if (i === 2) return "bg-orange-400/15 text-orange-300 border-orange-400/40";
    return "bg-slate-800/80 text-slate-400 border-slate-700/60";
  };

  return (
    <div className="cyber-card overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-900/90 font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400 border-b border-slate-800">
            <tr>
              <th className="px-3 py-3 w-14">Rank</th>
              <th className="px-3 py-3">Team</th>
              {eventSlug === "robo-soccer" && (
                <>
                  <th className="px-3 py-3 text-right">Pts</th>
                  <th className="px-3 py-3 text-right">W/L</th>
                  <th className="px-3 py-3 text-right">GD</th>
                  {!compact && <th className="px-3 py-3 text-right">GF/GA</th>}
                </>
              )}
              {eventSlug === "line-follower" && (
                <>
                  <th className="px-3 py-3 text-right">Net</th>
                  {!compact && <th className="px-3 py-3 text-right">Raw</th>}
                  <th className="px-3 py-3 text-right">Pen</th>
                </>
              )}
              {eventSlug === "drone-havoc" && (
                <>
                  <th className="px-3 py-3 text-right">Gates</th>
                  <th className="px-3 py-3 text-right">Net</th>
                  {!compact && <th className="px-3 py-3 text-right">Pen</th>}
                </>
              )}
              {eventSlug === "throttle-x" && (
                <>
                  <th className="px-3 py-3 text-right">Best Lap</th>
                  {!compact && <th className="px-3 py-3 text-right">Total</th>}
                </>
              )}
              {eventSlug === "hardware-hack" && (
                <>
                  <th className="px-3 py-3 text-right">Score</th>
                  {!compact && <th className="px-3 py-3 text-right">Gate</th>}
                </>
              )}
            </tr>
          </thead>
          <tbody className="tabular-nums">
            {visible.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center font-mono text-xs uppercase tracking-widest text-slate-500">
                  Awaiting first completed run…
                </td>
              </tr>
            ) : (
              visible.map((r, i) => (
                <tr
                  key={r.enrollment_id}
                  className="border-t border-slate-800/70 transition hover:bg-slate-800/40"
                >
                  <td className="px-3 py-2.5">
                    <span className={`inline-flex h-7 w-7 items-center justify-center rounded-md border font-mono text-xs font-black ${rankBadge(i)}`}>
                      {i + 1}
                    </span>
                  </td>
                  <td className="px-3 py-2.5">
                    <div className="font-bold leading-tight text-white">{r.team_name}</div>
                    <div className="font-mono text-[10px] tracking-wider text-slate-400">{r.team_code}</div>
                  </td>
                  {eventSlug === "robo-soccer" && (
                    <>
                      <td className="px-3 py-2.5 text-right font-mono text-base font-black text-emerald-300">{r.points}</td>
                      <td className="px-3 py-2.5 text-right font-mono text-xs">{r.wins}/{r.losses}</td>
                      <td className="px-3 py-2.5 text-right font-mono text-xs">{r.goal_diff >= 0 ? `+${r.goal_diff}` : r.goal_diff}</td>
                      {!compact && (
                        <td className="px-3 py-2.5 text-right font-mono text-xs text-slate-400">
                          {r.goals_for}/{r.goals_against}
                        </td>
                      )}
                    </>
                  )}
                  {eventSlug === "line-follower" && (
                    <>
                      <td className="px-3 py-2.5 text-right font-mono text-base font-black text-sky-300">{formatMs(r.net_time_ms)}</td>
                      {!compact && <td className="px-3 py-2.5 text-right font-mono text-xs text-slate-400">{formatMs(r.best_time_ms)}</td>}
                      <td className="px-3 py-2.5 text-right font-mono text-xs text-amber-300">+{Number(r.penalty_s).toFixed(1)}s</td>
                    </>
                  )}
                  {eventSlug === "drone-havoc" && (
                    <>
                      <td className="px-3 py-2.5 text-right font-mono text-base font-black text-violet-300">{r.gates_cleared}</td>
                      <td className="px-3 py-2.5 text-right font-mono text-xs">{formatMs(r.net_time_ms)}</td>
                      {!compact && <td className="px-3 py-2.5 text-right font-mono text-xs text-amber-300">+{Number(r.penalty_s).toFixed(1)}s</td>}
                    </>
                  )}
                  {eventSlug === "throttle-x" && (
                    <>
                      <td className="px-3 py-2.5 text-right font-mono text-base font-black text-amber-300">{formatMs(r.best_lap_ms)}</td>
                      {!compact && <td className="px-3 py-2.5 text-right font-mono text-xs text-slate-400">{formatMs(r.total_time_ms)}</td>}
                    </>
                  )}
                  {eventSlug === "hardware-hack" && (
                    <>
                      <td className="px-3 py-2.5 text-right font-mono text-base font-black text-rose-300">{Number(r.score).toFixed(1)}</td>
                      {!compact && (
                        <td className="px-3 py-2.5 text-right font-mono text-[10px] uppercase tracking-wider">
                          <span className={r.checked_in ? "text-emerald-300" : "text-slate-500"}>
                            {r.checked_in ? "IN" : "WAIT"}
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
        <div className="border-t border-slate-800/80 px-3 py-2.5 bg-slate-950/40">
          <button
            type="button"
            onClick={() => setShowPending((v) => !v)}
            className="font-mono text-[11px] font-bold uppercase tracking-wider text-slate-400 hover:text-white transition"
          >
            {showPending ? "▾ Hide" : "▸ Show"} Pending Queue ({pending.length})
          </button>
          {showPending && (
            <div className="mt-2 grid grid-cols-2 sm:grid-cols-3 gap-1.5">
              {pending.map((p) => (
                <div key={p.enrollment_id} className="rounded border border-slate-800 bg-slate-900/70 px-2.5 py-1.5 text-xs">
                  <span className="font-mono text-[10px] text-slate-400">{p.team_code}</span>{" "}
                  <span className="font-semibold text-slate-200">{p.team_name}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
