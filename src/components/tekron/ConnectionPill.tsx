"use client";

export function ConnectionPill({ status }: { status: "live" | "connecting" | "offline" }) {
  const styles =
    status === "live"
      ? "bg-emerald-500/15 text-emerald-300 border-emerald-400/50 shadow-[0_0_16px_rgba(16,185,129,0.3)]"
      : status === "connecting"
        ? "bg-amber-500/15 text-amber-300 border-amber-400/40"
        : "bg-red-500/15 text-red-300 border-red-400/40";
  const label = status === "live" ? "SYS.LIVE" : status === "connecting" ? "SYNCING" : "RETRYING";
  const dot =
    status === "live"
      ? "bg-emerald-400 animate-pulse"
      : status === "connecting"
        ? "bg-amber-400 animate-pulse"
        : "bg-red-400";

  return (
    <span className={`inline-flex items-center gap-2 rounded-md border px-2.5 py-1 font-terminal text-[11px] font-bold tracking-[0.14em] ${styles}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${dot}`} />
      {label}
    </span>
  );
}
