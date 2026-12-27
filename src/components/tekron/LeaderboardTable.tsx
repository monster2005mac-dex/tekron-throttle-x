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
    if (i === 0) return "bg-amber-400/20 text-amber-300 border-amber-300/60 shadow-[0_0_12px_rgba(250,204,21,0.35)]";
    if (i === 1) return "bg-slate-200/15 text-slate-100 border-slate-300/50";
    if (i === 2) return "bg-orange-400/15 text-orange-300 border-orange-400/50";
    return "bg-violet-950/70 text-violet-300 border-violet-500/35";
  };

  return (
    <div className="cyber-card overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-[#130d2e] font-terminal text-[11px] uppercase tracking-[0.16em] text-cyan-300 border-b border-violet-500/35">
            <tr>
              <th className="px-3 py-2.5 w-14">#</th>
              <th className="px-3 py-2.5">Squad</th>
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
                  <th className="px-3 py-2.5 text-right">Net</th>
                  {!compact && <th className="px-3 py-2.5 text-right">Raw</th>}
                  <th className="px-3 py-2.5 text-right">Pen</th>
                </>
              )}
              {eventSlug === "drone-havoc" && (
                <>
                  <th className="px-3 py-2.5 text-right">Gates</th>
                  <th className="px-3 py-2.5 text-right">Net</th>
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
                  {!compact && <th className="px-3 py-2.5 text-right">Gate</th>}
                </>
              )}
            </tr>
          </thead>
          <tbody className="tabular-nums">
            {visible.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center font-terminal text-xs uppercase tracking-[0.2em] text-violet-300/60">
                  &gt; AWAITING_FIRST_RUN...
                </td>
              </tr>
            ) : (
              visible.map((r, i) => (
                <tr
                  key={r.enrollment_id}
                  className="border-t border-violet-500/20 transition hover:bg-violet-500/10"
                >
                  <td className="px-3 py-2.5">
                    <span className={`inline-flex h-7 w-7 items-center justify-center rounded border font-pixel text-[10px] ${rankBadge(i)}`}>
                      {i + 1}
                    </span>
                  </td>
                  <td className="px-3 py-2.5">
                    <div className="font-display text-xs sm:text-sm font-bold text-white leading-tight">{r.team_name}</div>
                    <div className="font-terminal text-[11px] tracking-wider text-violet-300/75">{r.team_code}</div>
                  </td>
                  {eventSlug === "robo-soccer" && (
                    <>
                      <td className="px-3 py-2.5 text-right font-display text-base font-black text-amber-300">{r.points}</td>
                      <td className="px-3 py-2.5 text-right font-terminal text-xs">{r.wins}/{r.losses}</td>
                      <td className="px-3 py-2.5 text-right font-terminal text-xs">{r.goal_diff >= 0 ? `+${r.goal_diff}` : r.goal_diff}</td>
                      {!compact && (
                        <td className="px-3 py-2.5 text-right font-terminal text-xs text-violet-300/75">
                          {r.goals_for}/{r.goals_against}
                        </td>
                      )}
                    </>
                  )}
                  {eventSlug === "line-follower" && (
                    <>
                      <td className="px-3 py-2.5 text-right font-display text-base font-black text-cyan-300">{formatMs(r.net_time_ms)}</td>
                      {!compact && <td className="px-3 py-2.5 text-right font-terminal text-xs text-violet-300/75">{formatMs(r.best_time_ms)}</td>}
                      <td className="px-3 py-2.5 text-right font-terminal text-xs text-amber-300">+{Number(r.penalty_s).toFixed(1)}s</td>
                    </>
                  )}
                  {eventSlug === "drone-havoc" && (
                    <>
                      <td className="px-3 py-2.5 text-right font-display text-base font-black text-violet-300">{r.gates_cleared}</td>
                      <td className="px-3 py-2.5 text-right font-terminal text-xs">{formatMs(r.net_time_ms)}</td>
                      {!compact && <td className="px-3 py-2.5 text-right font-terminal text-xs text-amber-300">+{Number(r.penalty_s).toFixed(1)}s</td>}
                    </>
                  )}
                  {eventSlug === "throttle-x" && (
                    <>
                      <td className="px-3 py-2.5 text-right font-display text-base font-black text-orange-300">{formatMs(r.best_lap_ms)}</td>
                      {!compact && <td className="px-3 py-2.5 text-right font-terminal text-xs text-violet-300/75">{formatMs(r.total_time_ms)}</td>}
                    </>
                  )}
                  {eventSlug === "hardware-hack" && (
                    <>
                      <td className="px-3 py-2.5 text-right font-display text-base font-black text-rose-300">{Number(r.score).toFixed(1)}</td>
                      {!compact && (
                        <td className="px-3 py-2.5 text-right font-terminal text-[11px] uppercase tracking-wider">
                          <span className={r.checked_in ? "text-emerald-300" : "text-violet-400"}>
                            {r.checked_in ? "ONLINE" : "QUEUE"}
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
        <div className="border-t border-violet-500/25 px-3 py-2.5 bg-[#09061a]/60">
          <button
            type="button"
            onClick={() => setShowPending((v) => !v)}
            className="font-terminal text-[11px] uppercase tracking-[0.16em] text-cyan-300 hover:text-white transition"
          >
            {showPending ? "▾ HIDE_QUEUE" : "▸ SHOW_QUEUE"} ({pending.length})
          </button>
          {showPending && (
            <div className="mt-2 grid grid-cols-2 sm:grid-cols-3 gap-1.5">
              {pending.map((p) => (
                <div key={p.enrollment_id} className="rounded border border-violet-500/30 bg-[#130d2e]/80 px-2.5 py-1.5 text-xs">
                  <span className="font-terminal text-[10px] text-cyan-300">{p.team_code}</span>{" "}
                  <span className="font-display text-xs text-violet-50">{p.team_name}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
