import { NextResponse } from "next/server";
import { PinLoginSchema } from "@/lib/tekron/types";
import { createSessionToken, getRequestIp, setSessionCookie, verifyPinHash } from "@/lib/tekron/auth";
import { getAdminSupabase } from "@/lib/tekron/supabase-server";

const SITE_SLUG = "throttle-x";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = PinLoginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "PIN must be exactly 6 digits." }, { status: 400 });
    }

    const db = getAdminSupabase();
    const scopeKey = `${SITE_SLUG}:${getRequestIp(req)}`;
    const since = new Date(Date.now() - 60_000).toISOString();
    const { count } = await db
      .from("pin_attempts")
      .select("id", { count: "exact", head: true })
      .eq("scope_key", scopeKey)
      .eq("success", false)
      .gte("attempted_at", since);

    if ((count ?? 0) >= 5) {
      return NextResponse.json({ error: "Too many failed attempts. Locked for 1 minute." }, { status: 429 });
    }

    const { data: row, error } = await db
      .from("site_pins")
      .select("pin_hash")
      .eq("site_slug", SITE_SLUG)
      .maybeSingle();

    if (error || !row) {
      return NextResponse.json({ error: `PIN not configured for ${SITE_SLUG}.` }, { status: 500 });
    }

    const ok = verifyPinHash(parsed.data.pin, row.pin_hash);
    await db.from("pin_attempts").insert({ scope_key: scopeKey, success: ok });
    if (!ok) {
      return NextResponse.json({ error: "Incorrect 6-digit PIN." }, { status: 401 });
    }

    const token = createSessionToken({ scope: SITE_SLUG, role: "site_pin", operator_name: "Throttle X Desk" });
    await setSessionCookie(token);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("PIN error:", err);
    return NextResponse.json({ error: "Authentication error." }, { status: 500 });
  }
}
