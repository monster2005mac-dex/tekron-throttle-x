import { NextResponse } from "next/server";
import { sha256Hex } from "@/lib/tekron/auth";
import { getAdminSupabase } from "@/lib/tekron/supabase-server";
import { TelemetryPacketSchema } from "@/lib/tekron/types";

const EVENT_SLUG = "throttle-x";

export async function POST(req: Request) {
  const deviceKey = req.headers.get("x-device-key");
  if (!deviceKey) {
    return NextResponse.json({ error: "Missing x-device-key" }, { status: 401 });
  }

  const body = await req.json();
  const parsed = TelemetryPacketSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid telemetry packet", issues: parsed.error.issues }, { status: 400 });
  }

  if (parsed.data.event_slug !== EVENT_SLUG) {
    return NextResponse.json({ error: "Event slug mismatch for this site." }, { status: 403 });
  }

  const db = getAdminSupabase();
  const keyHash = sha256Hex(deviceKey);

  const { data: dev } = await db
    .from("iot_devices")
    .select("device_id, role, event_slug, active")
    .eq("device_id", parsed.data.device_id)
    .eq("key_hash", keyHash)
    .maybeSingle();

  if (!dev?.active || dev.role !== "telemetry" || dev.event_slug !== EVENT_SLUG) {
    return NextResponse.json({ error: "Device unauthorized for telemetry." }, { status: 403 });
  }

  await db
    .from("iot_devices")
    .update({ last_seen_at: new Date().toISOString() })
    .eq("device_id", dev.device_id);

  const { error: insErr } = await db.from("telemetry_events").insert({
    reading_id: parsed.data.reading_id,
    device_id: parsed.data.device_id,
    event_slug: EVENT_SLUG,
    match_id: "match_id" in parsed.data ? parsed.data.match_id ?? null : null,
    metric_type: parsed.data.metric_type,
    data: parsed.data.data,
  });

  // Catch Postgres unique violation (23505) for idempotency
  if (insErr) {
    if (insErr.code === "23505") {
      return NextResponse.json({ ok: true, duplicate: true });
    }
    return NextResponse.json({ error: insErr.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true, reading_id: parsed.data.reading_id });
}
