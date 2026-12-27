import type { EventSlug, PublicLeaderboardRow } from "./types";

function numMetric(row: PublicLeaderboardRow, key: string): number {
  const v = row.metrics?.[key];
  return typeof v === "number" && Number.isFinite(v) ? v : 0;
}

function cmpAscNullLast(a: number | null, b: number | null): number {
  if (a === null && b === null) return 0;
  if (a === null) return 1;
  if (b === null) return -1;
  return a - b;
}

export function hasCompletedRun(row: PublicLeaderboardRow): boolean {
  switch (row.event_slug) {
    case "robo-soccer":
      return row.wins > 0 || row.losses > 0 || row.points > 0 || row.goals_for > 0 || row.goals_against > 0;
    case "line-follower":
      return row.net_time_ms !== null || row.best_time_ms !== null;
    case "drone-havoc":
      return row.gates_cleared > 0 || row.net_time_ms !== null;
    case "throttle-x":
      return row.best_lap_ms !== null || row.total_time_ms !== null;
    case "hardware-hack":
      return row.score > 0;
  }
}

export function compareByEvent(
  eventSlug: EventSlug,
  a: PublicLeaderboardRow,
  b: PublicLeaderboardRow
): number {
  switch (eventSlug) {
    case "robo-soccer":
      return (
        b.points - a.points ||
        b.goal_diff - a.goal_diff ||
        b.goals_for - a.goals_for ||
        b.wins - a.wins ||
        a.team_code.localeCompare(b.team_code)
      );

    case "line-follower":
      return (
        cmpAscNullLast(a.net_time_ms, b.net_time_ms) ||
        a.penalty_s - b.penalty_s ||
        cmpAscNullLast(a.best_time_ms, b.best_time_ms) ||
        a.team_code.localeCompare(b.team_code)
      );

    case "drone-havoc":
      return (
        b.gates_cleared - a.gates_cleared ||
        cmpAscNullLast(a.net_time_ms, b.net_time_ms) ||
        a.penalty_s - b.penalty_s ||
        a.team_code.localeCompare(b.team_code)
      );

    case "throttle-x":
      return (
        cmpAscNullLast(a.best_lap_ms, b.best_lap_ms) ||
        cmpAscNullLast(a.total_time_ms, b.total_time_ms) ||
        numMetric(b, "laps_done") - numMetric(a, "laps_done") ||
        a.team_code.localeCompare(b.team_code)
      );

    case "hardware-hack":
      return (
        b.score - a.score ||
        numMetric(b, "innovation") - numMetric(a, "innovation") ||
        numMetric(b, "demo") - numMetric(a, "demo") ||
        a.team_code.localeCompare(b.team_code)
      );
  }
}

export function sortLeaderboard(
  eventSlug: EventSlug,
  rows: PublicLeaderboardRow[]
): { ranked: PublicLeaderboardRow[]; pending: PublicLeaderboardRow[] } {
  const ranked: PublicLeaderboardRow[] = [];
  const pending: PublicLeaderboardRow[] = [];
  for (const row of rows) {
    if (hasCompletedRun(row)) ranked.push(row);
    else pending.push(row);
  }
  ranked.sort((a, b) => compareByEvent(eventSlug, a, b));
  pending.sort((a, b) => a.team_code.localeCompare(b.team_code));
  return { ranked, pending };
}

export const CHAMPIONSHIP_POINTS = [25, 18, 15, 12, 10, 8, 6, 4, 2, 1];

export interface OverallStandingRow {
  team_code: string;
  team_name: string;
  total_points: number;
  events_played: number;
  breakdown: Partial<Record<EventSlug, { rank: number; pts: number }>>;
}

export function computeOverallStandings(
  allRows: PublicLeaderboardRow[]
): OverallStandingRow[] {
  const byEvent = new Map<EventSlug, PublicLeaderboardRow[]>();
  for (const r of allRows) {
    const list = byEvent.get(r.event_slug) ?? [];
    list.push(r);
    byEvent.set(r.event_slug, list);
  }

  const totals = new Map<string, OverallStandingRow>();

  for (const [slug, rows] of byEvent.entries()) {
    const { ranked } = sortLeaderboard(slug, rows);
    ranked.forEach((row, idx) => {
      const pts = CHAMPIONSHIP_POINTS[idx] ?? 0;
      const existing = totals.get(row.team_code) ?? {
        team_code: row.team_code,
        team_name: row.team_name,
        total_points: 0,
        events_played: 0,
        breakdown: {},
      };
      existing.total_points += pts;
      existing.events_played += 1;
      existing.breakdown[slug] = { rank: idx + 1, pts };
      totals.set(row.team_code, existing);
    });
  }

  return Array.from(totals.values()).sort(
    (a, b) =>
      b.total_points - a.total_points ||
      b.events_played - a.events_played ||
      a.team_code.localeCompare(b.team_code)
  );
}

export function formatMs(ms: number | null | undefined): string {
  if (ms === null || ms === undefined || !Number.isFinite(ms)) return "—";
  const seconds = ms / 1000;
  if (seconds < 60) return `${seconds.toFixed(2)}s`;
  const mins = Math.floor(seconds / 60);
  const rem = seconds - mins * 60;
  return `${mins}:${rem.toFixed(2).padStart(5, "0")}`;
}

export function formatPrimaryMetric(row: PublicLeaderboardRow): string {
  switch (row.event_slug) {
    case "robo-soccer":
      return `${row.points} pts (${row.goal_diff >= 0 ? "+" : ""}${row.goal_diff})`;
    case "line-follower":
      return formatMs(row.net_time_ms);
    case "drone-havoc":
      return `${row.gates_cleared} gates • ${formatMs(row.net_time_ms)}`;
    case "throttle-x":
      return `${formatMs(row.best_lap_ms)} lap`;
    case "hardware-hack":
      return `${Number(row.score).toFixed(1)} / 100`;
  }
}
