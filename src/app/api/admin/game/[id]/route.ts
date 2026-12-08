import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";

type RouteContext = { params: Promise<{ id: string }> };

async function authorize() {
  const { user, admin } = await requireAdmin();
  if (!user) {
    return NextResponse.json({ error: "Sign in required" }, { status: 401 });
  }
  if (!admin) {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }
  return null;
}

export async function PATCH(request: Request, { params }: RouteContext) {
  const authError = await authorize();
  if (authError) return authError;

  const body: unknown = await request.json();
  if (
    typeof body !== "object" ||
    body === null ||
    !("status" in body) ||
    (body.status !== "active" &&
      body.status !== "completed" &&
      body.status !== "scheduled")
  ) {
    return NextResponse.json(
      { error: "Status must be active, completed or scheduled" },
      { status: 400 },
    );
  }

  const { id } = await params;
  const db = createAdminClient();
  const { data, error } = await db
    .from("daily_games")
    .update({ status: body.status })
    .eq("id", id)
    .select("id")
    .maybeSingle();

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  if (!data) return NextResponse.json({ error: "Game not found" }, { status: 404 });
  return NextResponse.json({ ok: true });
}

export async function DELETE(_: Request, { params }: RouteContext) {
  const authError = await authorize();
  if (authError) return authError;

  const { id } = await params;
  const db = createAdminClient();
  const { data, error } = await db
    .from("daily_games")
    .delete()
    .eq("id", id)
    .select("id")
    .maybeSingle();

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  if (!data) return NextResponse.json({ error: "Game not found" }, { status: 404 });
  return NextResponse.json({ ok: true });
}
