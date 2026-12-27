import { NextResponse } from "next/server";
import { getSession } from "@/lib/tekron/auth";
import { getAdminSupabase } from "@/lib/tekron/supabase-server";

const EVENT_SLUG = "throttle-x";

export async function GET() {
  const session = await getSession(EVENT_SLUG);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const db = getAdminSupabase();
  const { data } = await db
    .from("rfid_logs")
    .select("id, scan_id, uid, device_id, status, payload_mismatch, details, created_at")
    .eq("event_slug", EVENT_SLUG)
    .order("created_at", { ascending: false })
    .limit(50);

  return NextResponse.json({ logs: data ?? [] });
}
