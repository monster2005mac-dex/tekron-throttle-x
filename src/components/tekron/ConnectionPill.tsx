"use client";

export function ConnectionPill({ status }: { status: "live" | "connecting" | "offline" }) {
  const styles =
    status === "live"
      ? "bg-emerald-500/15 text-emerald-400 border-emerald-500/30"
      : status === "connecting"
        ? "bg-amber-500/15 text-amber-400 border-amber-500/30"
        : "bg-red-500/15 text-red-400 border-red-500/30";
  const label = status === "live" ? "LIVE" : status === "connecting" ? "Connecting…" : "Reconnecting";
  const dot =
    status === "live"
      ? "bg-emerald-400 animate-pulse"
      : status === "connecting"
        ? "bg-amber-400"
        : "bg-red-400";

  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold tracking-wide ${styles}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${dot}`} />
      {label}
    </span>
  );
}
