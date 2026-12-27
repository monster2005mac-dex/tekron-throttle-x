import { NextResponse } from "next/server";
import { getSession } from "@/lib/tekron/auth";
import { getAdminSupabase } from "@/lib/tekron/supabase-server";

const EVENT_SLUG = "throttle-x";

export async function POST(req: Request) {
  const session = await getSession(EVENT_SLUG);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const teamCode = String(body.team_code ?? "").trim().toUpperCase();
  const specs = typeof body.specs === "object" && body.specs ? body.specs : {};
  if (!teamCode) return NextResponse.json({ error: "team_code required" }, { status: 400 });

  const db = getAdminSupabase();
  const { data: team } = await db
    .from("teams")
    .select("id")
    .eq("team_code", teamCode)
    .maybeSingle();

  if (!team) return NextResponse.json({ error: "Team code not found." }, { status: 404 });

  const { error } = await db.from("spec_sheets").upsert(
    {
      team_id: team.id,
      event_slug: EVENT_SLUG,
      specs,
      rf_channel: specs.rf_channel ? String(specs.rf_channel) : null,
      prototype_url: specs.cad_url ? String(specs.cad_url) : null,
    },
    { onConflict: "team_id,event_slug" }
  );

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
