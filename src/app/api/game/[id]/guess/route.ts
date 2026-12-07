import { NextResponse } from "next/server";
import { getUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const user = await getUser();
  if (!user)
    return NextResponse.json({ error: "Sign in to play" }, { status: 401 });
  const { id } = await params;
  const body = await req.json().catch(() => ({}));
  const guess =
    typeof body.guess === "string" ? body.guess.trim().slice(0, 120) : "";
  if (!guess)
    return NextResponse.json({ error: "Enter a guess" }, { status: 400 });
  const db = await createClient();
  const { data, error } = await db.rpc("submit_person_guess", {
    p_daily_game_id: id,
    p_guess: guess,
  });
  if (error)
    return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json(data);
}
