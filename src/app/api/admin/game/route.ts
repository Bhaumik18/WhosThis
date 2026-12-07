import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
export async function POST(req: Request) {
  const { user, admin } = await requireAdmin();
  if (!user)
    return NextResponse.json({ error: "Sign in required" }, { status: 401 });
  if (!admin)
    return NextResponse.json(
      { error: "Admin access required" },
      { status: 403 },
    );
  const fd = await req.formData();
  const name = String(fd.get("name") || "").trim();
  const answer = String(fd.get("answer") || name).trim();
  const normalizeAnswer = (value: string) =>
    value.toLowerCase().replace(/\s+/g, " ").trim();
  const acceptedAnswers = Array.from(
    new Set(
      (answer
        ? answer.split(/[,\n;]+/)
        : [name]
      )
        .map(normalizeAnswer)
        .filter(Boolean),
    ),
  );
  const date = String(fd.get("game_date") || "");
  const hints = JSON.parse(String(fd.get("hints") || "[]"));
  if (
    !name ||
    !acceptedAnswers.length ||
    !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
    !Array.isArray(hints) ||
    hints.length !== 7 ||
    hints.some((h: any) => typeof h !== "string" || !h.trim())
  )
    return NextResponse.json(
      { error: "Provide a name, date, answer and all seven hints" },
      { status: 400 },
    );
  const db = createAdminClient();
  let image_path: string | null = null;
  const image = fd.get("image");
  if (image !== null && typeof image === "string" && image) {
    return NextResponse.json(
      { error: "Invalid image upload" },
      { status: 400 },
    );
  }
  if (image !== null && typeof image !== "string" && image.size > 0) {
    const extensions: Record<string, string> = {
      "image/avif": "avif",
      "image/gif": "gif",
      "image/jpeg": "jpg",
      "image/png": "png",
      "image/webp": "webp",
    };
    const extension = extensions[image.type];
    if (!extension) {
      return NextResponse.json(
        { error: "Upload a JPEG, PNG, GIF, WebP, or AVIF image" },
        { status: 400 },
      );
    }
    if (image.size > 5 * 1024 * 1024)
      return NextResponse.json(
        { error: "Image must be 5MB or smaller" },
        { status: 400 },
      );
    const path = `people/${crypto.randomUUID()}.${extension}`;
    const { error: upErr } = await db.storage
      .from("person-images")
      .upload(path, image, { contentType: image.type, upsert: false });
    if (upErr)
      return NextResponse.json({ error: upErr.message }, { status: 400 });
    image_path = path;
  }
  const { data: person, error: pErr } = await db
    .from("people")
    .insert({
      name,
      accepted_answers: acceptedAnswers,
      description: String(fd.get("description") || ""),
      image_path,
      created_by: user.id,
    })
    .select("id")
    .single();
  if (pErr) return NextResponse.json({ error: pErr.message }, { status: 400 });
  const { data: game, error: gErr } = await db
    .from("daily_games")
    .insert({
      person_id: person.id,
      game_date: date,
      title: String(fd.get("title") || "Person of the Day"),
      status: "scheduled",
      created_by: user.id,
    })
    .select("id")
    .single();
  if (gErr){
    console.error("Supabase insert error:");
  console.error("Message:", gErr.message);
  console.error("Code:", gErr.code);
  console.error("Details:", gErr.details);
  console.error("Hint:", gErr.hint);
    return NextResponse.json({ error: gErr.message }, { status: 400 });
  } 
  const rows = hints.map((hint: string, i: number) => ({
    daily_game_id: game.id,
    hint_number: i + 1,
    hint_text: hint.trim(),
  }));
  const { error: hErr } = await db.from("game_hints").insert(rows);
  if (hErr){
console.error("Supabase insert error:");
  console.error("Message:", hErr.message);
  console.error("Code:", hErr.code);
  console.error("Details:", hErr.details);
  console.error("Hint:", hErr.hint);
    return NextResponse.json({ error: hErr.message }, { status: 400 });
  } 
  return NextResponse.json({ ok: true, game_id: game.id, image_path });
}
