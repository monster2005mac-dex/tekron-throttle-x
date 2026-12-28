import { NextResponse } from "next/server";
import { clearSessionCookie, getSession } from "@/lib/tekron/auth";
import { getAdminSupabase } from "@/lib/tekron/supabase-server";

const SITE_SLUG = "throttle-x";

export async function POST() {
  try {
    const session = await getSession(SITE_SLUG);
    if (session) {
      const db = getAdminSupabase();
      await db.from("audit_logs").insert({
        actor: session.operator_name ?? SITE_SLUG,
        action: "arena_logout",
        entity: `arena:${SITE_SLUG}`,
        diff: { site_slug: SITE_SLUG },
      });
    }
  } catch (err) {
    console.error("logout audit error:", err);
  }
  await clearSessionCookie();
  return NextResponse.json({ ok: true });
}
