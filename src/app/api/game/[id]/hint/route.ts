import { NextResponse } from "next/server";
import { getUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
export async function POST(
  _: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const user = await getUser();
  if (!user)
    return NextResponse.json({ error: "Sign in to play" }, { status: 401 });
  const { id } = await params;
  const userDb = await createClient();
  const { data, error } = await userDb.rpc("reveal_next_hint", {
    p_daily_game_id: id,
  });
  if (error)
    return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ progress: data });
}
