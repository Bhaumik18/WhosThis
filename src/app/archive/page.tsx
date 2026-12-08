import { createClient } from "@/lib/supabase/server";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Person Archive",
  description:
    "Browse past completed Who's This? challenges and learn about each mystery person.",
  alternates: { canonical: "/archive" },
};

export default async function Archive() {
  const db = await createClient();
  const today = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
  }).format(new Date());
  const { data } = await db
    .from("daily_games")
    .select("id,game_date,people(name,description,profession)")
    .eq("status", "completed")
    .lt("game_date", today)
    .order("game_date", { ascending: false })
    .limit(60);

  return (
    <main className="shell">
      <h1>Game archive</h1>
      <p className="muted">Past daily challenges.</p>
      <div
        className="grid"
        style={{ gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))" }}
      >
        {(data || []).map((g) => {
          const person = Array.isArray(g.people) ? g.people[0] : g.people;

          return (
            <div className="panel" key={g.id}>
              <span className="tag">{g.game_date}</span>
              <h3>{person?.name || "Unknown person"}</h3>
              {person?.description && <p>{person.description}</p>}
              {person?.profession && (
                <span className="muted">{person.profession}</span>
              )}
            </div>
          );
        })}
      </div>
      {!data?.length && <p className="muted">No past games yet.</p>}
    </main>
  );
}
