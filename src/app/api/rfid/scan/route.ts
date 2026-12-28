import { NextResponse } from "next/server";
import { sha256Hex } from "@/lib/tekron/auth";
import { getAdminSupabase } from "@/lib/tekron/supabase-server";
import { RfidScanSchema, type RfidStatus } from "@/lib/tekron/types";

const EVENT_SLUG = "throttle-x";

export async function POST(req: Request) {
  const deviceKey = req.headers.get("x-device-key");
  if (!deviceKey) {
    return NextResponse.json({ error: "Missing x-device-key" }, { status: 401 });
  }

  const body = await req.json();
  const parsed = RfidScanSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid scan payload", issues: parsed.error.issues }, { status: 400 });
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

  if (!dev?.active || dev.role !== "rfid_gate" || dev.event_slug !== EVENT_SLUG) {
    return NextResponse.json({ error: "Device unauthorized for gate scan." }, { status: 403 });
  }

  await db
    .from("iot_devices")
    .update({ last_seen_at: new Date().toISOString() })
    .eq("device_id", dev.device_id);

  // Idempotency check on scan_id
  const { data: existingLog } = await db
    .from("rfid_logs")
    .select("status, details")
    .eq("scan_id", parsed.data.scan_id)
    .maybeSingle();
  if (existingLog) {
    return NextResponse.json({ status: existingLog.status, duplicate: true, ...existingLog.details });
  }

  const { data: tag } = await db
    .from("rfid_tags")
    .select("uid, team_id, written_team_name, written_leader_name, active")
    .eq("uid", parsed.data.uid)
    .eq("active", true)
    .maybeSingle();

  let status: RfidStatus = "OK";
  let payloadMismatch = false;
  let teamInfo: Record<string, unknown> = {};

  if (!tag) {
    status = "UNREGISTERED";
  } else {
    if (
      parsed.data.tag_payload?.team_name &&
      parsed.data.tag_payload.team_name.trim() !== tag.written_team_name.trim()
    ) {
      payloadMismatch = true;
    }

    const { data: enrollment } = await db
      .from("event_enrollments")
      .select("id, checked_in, inspection")
      .eq("team_id", tag.team_id)
      .eq("event_slug", EVENT_SLUG)
      .maybeSingle();

    teamInfo = { team_name: tag.written_team_name, leader_name: tag.written_leader_name };

    if (!enrollment) {
      status = "WRONG_EVENT";
    } else if (enrollment.inspection !== "passed") {
      status = "INSPECTION_PENDING";
    } else if (enrollment.checked_in) {
      status = "ALREADY_IN";
    } else {
      await db
        .from("event_enrollments")
        .update({ checked_in: true, checked_in_at: new Date().toISOString() })
        .eq("id", enrollment.id);
      status = "OK";
    }
  }

  await db.from("rfid_logs").insert({
    scan_id: parsed.data.scan_id,
    uid: parsed.data.uid,
    device_id: parsed.data.device_id,
    event_slug: EVENT_SLUG,
    status,
    payload_mismatch: payloadMismatch,
    details: teamInfo,
  });

  return NextResponse.json({ status, payload_mismatch: payloadMismatch, ...teamInfo });
}
